import { GoogleGenerativeAI } from '@google/generative-ai';

const PRIMARY_MODEL = process.env.GEMINI_MODEL || 'gemini-2.5-pro';
const FALLBACK_MODEL = 'gemini-2.5-flash';

function getGenAI() {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured on the server.');
  }

  return new GoogleGenerativeAI(apiKey);
}

function createLineMap(code) {
  return code.split(/\r?\n/).map((content, index) => ({
    line: index + 1,
    content,
  }));
}

function createNumberedCode(code) {
  return createLineMap(code)
    .map(({ line, content }) => `${String(line).padStart(4, ' ')} | ${content}`)
    .join('\n');
}

function extractJson(text) {
  const trimmed = text.trim();

  if (trimmed.startsWith('{') && trimmed.endsWith('}')) {
    return trimmed;
  }

  const fencedMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fencedMatch) {
    return fencedMatch[1].trim();
  }

  const start = trimmed.indexOf('{');
  const end = trimmed.lastIndexOf('}');
  if (start >= 0 && end > start) {
    return trimmed.slice(start, end + 1);
  }

  throw new Error('Model did not return valid JSON.');
}

function findLineBySnippet(lines, snippet) {
  if (!snippet) {
    return null;
  }

  const normalizedSnippet = snippet.trim();
  if (!normalizedSnippet) {
    return null;
  }

  const exactMatch = lines.find((entry) => entry.content.trim() === normalizedSnippet);
  if (exactMatch) {
    return exactMatch;
  }

  return lines.find((entry) => entry.content.includes(normalizedSnippet)) || null;
}

function normalizeErrorLocation(location, lines) {
  const safeLocation = location && typeof location === 'object' ? location : {};
  const lineValue = Number.parseInt(String(safeLocation.line ?? ''), 10);
  const mappedByLine = Number.isInteger(lineValue) ? lines.find((entry) => entry.line === lineValue) : null;
  const mappedBySnippet = findLineBySnippet(lines, safeLocation.snippet);
  const resolvedLine = mappedByLine || mappedBySnippet;

  return {
    file: typeof safeLocation.file === 'string' && safeLocation.file.trim() ? safeLocation.file : 'unknown',
    line: resolvedLine?.line ?? (Number.isInteger(lineValue) ? lineValue : 'unknown'),
    snippet: resolvedLine?.content ?? safeLocation.snippet ?? '',
  };
}

function normalizeAnalysis(rawAnalysis, code) {
  const lines = createLineMap(code);
  const rawErrors = Array.isArray(rawAnalysis?.errors) ? rawAnalysis.errors : [];
  const normalizedErrors = rawErrors.map((error, index) => ({
    type: error?.type || 'UnknownIssue',
    summary: error?.summary || `Issue ${index + 1}`,
    location: normalizeErrorLocation(error?.location, lines),
    rootCause: error?.rootCause || 'No root cause provided.',
  }));

  const steps = Array.isArray(rawAnalysis?.solution?.steps) ? rawAnalysis.solution.steps.filter(Boolean) : [];

  return {
    errors: normalizedErrors,
    solution: {
      steps: steps.length > 0 ? steps : ['Review each reported issue and apply the corrected code.'],
      fixedCode: rawAnalysis?.solution?.fixedCode || code,
    },
  };
}

function detectJavaScriptSyntaxIssues(code) {
  try {
    new Function(code);
    return [];
  } catch (error) {
    const message = error?.message || 'JavaScript syntax error';
    const lines = createLineMap(code);
    const lineMatch = message.match(/<anonymous>:(\d+)/);
    const lineNumber = lineMatch ? Number.parseInt(lineMatch[1], 10) : null;
    const entry = lineNumber ? lines.find((line) => line.line === lineNumber) : null;

    return [
      {
        type: 'SyntaxError',
        summary: message,
        location: {
          file: 'unknown',
          line: entry?.line ?? 'unknown',
          snippet: entry?.content ?? '',
        },
        rootCause: 'The code cannot be parsed successfully, so execution stops before runtime validation can continue.',
      },
    ];
  }
}

function mergeErrors(aiErrors, derivedErrors) {
  const merged = [...aiErrors];

  for (const derivedError of derivedErrors) {
    const duplicate = merged.some((existingError) => {
      const sameType = existingError.type === derivedError.type;
      const sameLine = String(existingError.location?.line) === String(derivedError.location?.line);
      const sameSnippet = (existingError.location?.snippet || '').trim() === (derivedError.location?.snippet || '').trim();
      const sameSyntaxClass =
        existingError.type.toLowerCase().includes('syntax') &&
        derivedError.type.toLowerCase().includes('syntax');
      const weakDerivedLocation =
        String(derivedError.location?.line) === 'unknown' &&
        !(derivedError.location?.snippet || '').trim();

      if (sameType && sameLine && sameSnippet) {
        return true;
      }

      if (sameSyntaxClass && weakDerivedLocation) {
        return true;
      }

      return false;
    });

    if (!duplicate) {
      merged.unshift(derivedError);
    }
  }

  return merged;
}

async function runModel(prompt, modelName) {
  const model = getGenAI().getGenerativeModel({
    model: modelName,
    generationConfig: {
      responseMimeType: 'application/json',
      temperature: 0.1,
    },
  });

  console.log(`[AI_SERVICE] Calling ${modelName}...`);
  const result = await model.generateContent(prompt);
  const response = await result.response;
  return response.text();
}

export const analyzeCode = async (code, errorMessage, language = 'JavaScript') => {
  try {
    const numberedCode = createNumberedCode(code);
    const prompt = `You are a senior debugging system. Inspect the full code, not only the supplied error message.

Return strict JSON matching this shape:
{
  "errors": [
    {
      "type": "string",
      "summary": "string",
      "location": {
        "file": "string",
        "line": "number",
        "snippet": "string"
      },
      "rootCause": "string"
    }
  ],
  "solution": {
    "steps": ["string"],
    "fixedCode": "string"
  }
}

Rules:
1. Find every distinct issue you can justify from the code.
2. Use the numbered code block to report exact line numbers from the original snippet.
3. The errors array must include all discovered issues, not just the first blocking one.
4. fixedCode must resolve every listed issue.
5. Do not wrap the JSON in markdown.

Language: ${language}
Error Message: ${errorMessage || 'No error message provided. Perform a full code audit.'}

Code with line numbers:
${numberedCode}`;

    let responseText;

    try {
      responseText = await runModel(prompt, PRIMARY_MODEL);
    } catch (primaryError) {
      console.warn(`[AI_SERVICE] Primary model failed: ${primaryError.message}. Falling back to ${FALLBACK_MODEL}.`);
      responseText = await runModel(prompt, FALLBACK_MODEL);
    }

    const rawAnalysis = JSON.parse(extractJson(responseText));
    const normalizedAnalysis = normalizeAnalysis(rawAnalysis, code);
    const syntaxErrors = language.toLowerCase().includes('javascript') ? detectJavaScriptSyntaxIssues(code) : [];

    return {
      ...normalizedAnalysis,
      errors: mergeErrors(normalizedAnalysis.errors, syntaxErrors),
      meta: {
        model: PRIMARY_MODEL,
        fallbackModel: FALLBACK_MODEL,
      },
    };
  } catch (error) {
    console.error('[AI_SERVICE_ERROR] Full error:', error);
    throw new Error(`Failed to analyze code: ${error.message}`);
  }
};

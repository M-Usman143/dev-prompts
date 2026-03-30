export const frontendPromptCatalog = [
  {
    title: 'The State "One Step Behind" Bug',
    description: 'Explain stale state reads after updates and fix them with functional updates or effect-driven reactions.',
    category: 'frontend',
    level: 'Simple',
    whenToUse: ['UI shows the old state value right after an update', 'console.log prints stale state unexpectedly'],
    userInputs: ['Component code', 'State update logic', 'Observed UI behavior'],
    expectedOutput: 'Why the stale read happens and a corrected React state-update pattern.',
    fullText: `[Paste Error Here]

Prompt: I am updating my state, but the UI or the console.log is showing the old value immediately after the update. Analyze my component's lifecycle/hooks and explain why the state isn't reflecting the update in real-time. Provide a fix using useEffect or functional updates.`,
    unlocked: true,
  },
  {
    title: 'CSS Layout/Flexbox Alignment',
    description: 'Fix responsive layout breakage, overlap, and centering issues caused by CSS or Tailwind utility combinations.',
    category: 'frontend',
    level: 'Simple',
    whenToUse: ['Elements overlap on some screen sizes', 'Flexbox or layout alignment breaks responsively'],
    userInputs: ['Relevant markup', 'CSS or Tailwind classes', 'Problematic viewport sizes'],
    expectedOutput: 'The layout property causing the issue and a responsive fix.',
    fullText: `[Paste Error Here]

Prompt: My layout is breaking on specific screen sizes. The elements are overlapping or not centering as expected. Review my CSS/Tailwind classes and tell me which property is causing the overflow or alignment shift. Fix it for responsive design.`,
    unlocked: true,
  },
  {
    title: 'API Data "Undefined" or "Null"',
    description: 'Make async UI rendering safe by handling missing API data with loading states, optional chaining, and fallback content.',
    category: 'frontend',
    level: 'Simple',
    whenToUse: ['Rendering crashes on undefined API data', 'The UI tries to read nested properties before data loads'],
    userInputs: ['Component render code', 'API response shape', 'Current loading logic'],
    expectedOutput: 'A safer render flow with guards, loading state, and fallback UI.',
    fullText: `[Paste Error Here]

Prompt: I am fetching data from an API, but I keep getting "Cannot read property of undefined" when trying to render it. Help me implement proper optional chaining, loading states, and a fallback UI to handle this asynchronous data safely.`,
    unlocked: true,
  },
  {
    title: 'Component Re-rendering Loops',
    description: 'Find dependency-array mistakes and unstable references that cause infinite React re-renders.',
    category: 'frontend',
    level: 'Intermediate',
    whenToUse: ['Component re-renders infinitely', 'Effects or memoization hooks loop because of changing references'],
    userInputs: ['Component code', 'Hook dependencies', 'Lag or crash symptoms'],
    expectedOutput: 'The unstable dependency causing the loop and a safer hook setup.',
    fullText: `[Paste Error Here]

Prompt: My component is re-rendering infinitely, causing the browser to lag or crash. Check my dependency arrays in useEffect, useMemo, or useCallback to identify the object or function reference causing the loop.`,
    unlocked: false,
  },
  {
    title: 'Form Validation & Input Binding',
    description: 'Fix controlled form inputs, validation timing, and state updates that interfere with user typing.',
    category: 'frontend',
    level: 'Intermediate',
    whenToUse: ['Controlled inputs behave incorrectly', 'Validation wipes input or does not fire as expected'],
    userInputs: ['Form component code', 'Validation logic', 'Problematic inputs'],
    expectedOutput: 'A clean controlled-form implementation with non-destructive validation handling.',
    fullText: `[Paste Error Here]

Prompt: My controlled form inputs are not updating correctly, or the validation logic is failing to trigger. Review my onChange handlers and state binding. Provide a clean version that handles validation errors without wiping user input.`,
    unlocked: false,
  },
  {
    title: 'Module Not Found / Import Errors',
    description: 'Resolve frontend build failures caused by wrong imports, moved files, or mismatched module/export syntax.',
    category: 'frontend',
    level: 'Intermediate',
    whenToUse: ['Module not found errors appear after moving files', 'Default vs named export mismatches break the build'],
    userInputs: ['Import statements', 'File locations', 'Build error output'],
    expectedOutput: 'The incorrect path or export usage and the corrected import structure.',
    fullText: `[Paste Error Here]

Prompt: I'm getting a "Module not found" or "Default export not found" error after installing a new package or moving files. Check my import syntax and file paths to ensure everything aligns with my build tool (Vite/Webpack).`,
    unlocked: false,
  },
  {
    title: 'Z-Index & Stacking Context',
    description: 'Fix modals and dropdowns hidden behind other elements by addressing stacking contexts instead of inflating z-index blindly.',
    category: 'frontend',
    level: 'Advanced',
    whenToUse: ['Modal or dropdown appears behind other UI', 'High z-index still does not bring the element forward'],
    userInputs: ['Relevant component structure', 'CSS styles', 'Overlay behavior details'],
    expectedOutput: 'The stacking-context cause and a structural fix that avoids extreme z-index values.',
    fullText: `[Paste Error Here]

Prompt: My modal/dropdown is appearing behind another element even though the z-index is set very high. Explain the stacking context issue here and show me how to fix it without using z-index: 99999.`,
    unlocked: false,
  },
  {
    title: 'Memory Leaks & Uncleaned Listeners',
    description: 'Identify leaked listeners, timers, and subscriptions that degrade frontend performance over time.',
    category: 'frontend',
    level: 'Advanced',
    whenToUse: ['Memory leak warnings appear', 'Performance degrades the longer the UI stays open'],
    userInputs: ['Component lifecycle code', 'Listener/subscription setup', 'Console warnings'],
    expectedOutput: 'The missing cleanup path and the correct unmount cleanup implementation.',
    fullText: `[Paste Error Here]

Prompt: I am seeing a "Memory leak" warning in the console or noticing performance degradation over time. Find where I have failed to clean up event listeners, timers, or subscriptions in my component's unmount phase.`,
    unlocked: false,
  },
  {
    title: 'Hydration Mismatch (SSR/Next.js)',
    description: 'Fix server-client markup mismatches caused by dynamic values, browser-only logic, or unstable IDs during hydration.',
    category: 'frontend',
    level: 'Advanced',
    whenToUse: ['Hydration failed errors appear in SSR apps', 'Server-rendered HTML differs from client render'],
    userInputs: ['SSR component code', 'Dynamic data usage', 'Hydration error output'],
    expectedOutput: 'The dynamic mismatch source and a client-only or deterministic rendering fix.',
    fullText: `[Paste Error Here]

Prompt: I am getting a "Hydration failed" error because the server-rendered HTML doesn't match the client. Identify the dynamic content (dates, random IDs, or window-dependent logic) causing the mismatch and provide a client-only rendering solution.`,
    unlocked: false,
  },
  {
    title: 'CORS Policy Blockage',
    description: 'Diagnose frontend CORS failures by separating browser-side limits from the backend or proxy configuration that must change.',
    category: 'frontend',
    level: 'Advanced',
    whenToUse: ['Frontend works on localhost but production requests fail with CORS', 'Cross-origin browser requests are blocked'],
    userInputs: ['Frontend request details', 'API URL', 'Current backend/proxy config'],
    expectedOutput: 'Whether the fix belongs in proxy setup, response headers, or backend CORS configuration.',
    fullText: `[Paste Error Here]

Prompt: My frontend is being blocked by a CORS policy when trying to hit the production API. Even though it works on localhost, it fails here. Diagnose if this needs a proxy setup, specific headers, or a backend configuration change.`,
    unlocked: false,
  },
];

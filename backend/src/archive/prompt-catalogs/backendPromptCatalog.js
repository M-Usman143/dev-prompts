export const backendPromptCatalog = [
  {
    title: 'The "Headers Already Sent" Error',
    description: 'Find duplicated `res.send()` or `next()` calls in Express control flow and stop the response from being sent twice.',
    category: 'backend',
    level: 'Simple',
    whenToUse: ['Express says headers were already sent', 'Middleware continues running after a response'],
    userInputs: ['Error output', 'Middleware or route handler code'],
    expectedOutput: 'The double-send path, corrected return flow, and a safe Express handler.',
    fullText: `[Paste Error Here]

Prompt: I am getting a "Cannot set headers after they are sent to the client" error in my Express/Node.js middleware. Analyze my control flow and identify where I am calling res.send() or next() twice. Provide a version with proper return statements to stop execution.`,
    unlocked: true,
  },
  {
    title: 'JWT/Auth Middleware Failure',
    description: 'Debug token parsing, secret verification, and decoded-user handoff in backend auth middleware.',
    category: 'backend',
    level: 'Simple',
    whenToUse: ['Valid tokens are rejected', 'Decoded user never reaches the next route'],
    userInputs: ['Auth middleware code', 'Authorization header example', 'JWT error output'],
    expectedOutput: 'A corrected middleware flow for parsing, verifying, and forwarding the authenticated user.',
    fullText: `[Paste Error Here]

Prompt: My authentication middleware is rejecting valid tokens or failing to pass the decoded user object to the next route. Debug my Authorization header parsing and secret key verification logic.`,
    unlocked: true,
  },
  {
    title: 'Asynchronous "Race Condition" or Unhandled Promise',
    description: 'Fix backend flows that return too early, skip awaits, or throw unhandled promise rejections.',
    category: 'backend',
    level: 'Simple',
    whenToUse: ['Response returns before DB work finishes', 'UnhandledPromiseRejectionWarning appears in logs'],
    userInputs: ['Async function code', 'Logs', 'Expected request lifecycle'],
    expectedOutput: 'A correctly awaited async flow wrapped with proper error handling.',
    fullText: `[Paste Error Here]

Prompt: My backend is returning a response before the database operation finishes, or I’m getting an "UnhandledPromiseRejectionWarning." Review my async/await blocks and ensure all promises are properly awaited and wrapped in try/catch.`,
    unlocked: true,
  },
  {
    title: 'Environment Variable/Config Load Failure',
    description: 'Diagnose missing `.env` values, bad init order, and config naming mismatches in backend services.',
    category: 'backend',
    level: 'Simple',
    whenToUse: ['Server cannot read env vars', 'External service credentials appear undefined'],
    userInputs: ['Startup code', '.env loading method', 'Relevant variable names'],
    expectedOutput: 'The config loading issue and the correct initialization sequence.',
    fullText: `[Paste Error Here]

Prompt: My server is failing to connect to external services because it can't find the .env variables. Check my initialization sequence and tell me if the issue is with the file path, the library (dotenv/config), or the variable naming convention.`,
    unlocked: true,
  },
  {
    title: 'JSON Parsing & Request Body Issues',
    description: 'Fix `req.body` being empty by checking JSON middleware registration and request headers.',
    category: 'backend',
    level: 'Intermediate',
    whenToUse: ['req.body is undefined', 'POST payload arrives empty on the server'],
    userInputs: ['Route code', 'Middleware setup', 'Client request headers'],
    expectedOutput: 'The missing parser or header issue and the corrected request handling setup.',
    fullText: `[Paste Error Here]

Prompt: req.body is coming up as undefined or empty even though I'm sending a POST request. Review my middleware configuration (like body-parser or express.json()) and the Content-Type headers I'm sending from the client.`,
    unlocked: false,
  },
  {
    title: 'File Upload & Multipart Form Handling',
    description: 'Debug multipart upload failures related to temporary storage, limits, buffers, and permissions.',
    category: 'backend',
    level: 'Intermediate',
    whenToUse: ['Uploads fail to save files', 'Multipart routes break in local or cloud storage flows'],
    userInputs: ['Upload route code', 'Multer/formidable config', 'Error output'],
    expectedOutput: 'A corrected multipart handling setup and the exact upload failure point.',
    fullText: `[Paste Error Here]

Prompt: My file upload route is failing to save images/files to the temporary directory or cloud storage. Debug my Multer/formidable configuration and identify if the issue is with the buffer, file size limits, or storage permissions.`,
    unlocked: false,
  },
  {
    title: 'Recursive Function/Stack Overflow',
    description: 'Track down missing base cases and infinite recursion in backend utility functions.',
    category: 'backend',
    level: 'Intermediate',
    whenToUse: ['Maximum call stack size exceeded appears', 'Recursive helper never terminates'],
    userInputs: ['Recursive function code', 'Input data', 'Stack trace'],
    expectedOutput: 'The recursion loop, the missing base case, and a corrected implementation.',
    fullText: `[Paste Error Here]

Prompt: I’m hitting a "Maximum call stack size exceeded" error in my recursive utility function. Help me find the missing base case or identify where the recursion is looping indefinitely.`,
    unlocked: false,
  },
  {
    title: 'Memory Leaks & Heap Out of Memory',
    description: 'Investigate Node.js memory leaks, runaway caches, unclosed streams, and heap exhaustion.',
    category: 'backend',
    level: 'Advanced',
    whenToUse: ['Node process crashes with heap OOM', 'Memory usage grows until restart'],
    userInputs: ['Crash logs', 'Heap details', 'Suspicious code paths'],
    expectedOutput: 'Likely leak sources, a fix strategy, and safer memory management guidance.',
    fullText: `[Paste Error Here]

Prompt: My backend process is crashing with a "FATAL ERROR: Ineffective mark-compacts near heap limit Allocation failed - JavaScript heap out of memory." Help me find the memory leak (e.g., massive global arrays, unclosed streams, or heavy caching) and suggest a fix.`,
    unlocked: false,
  },
  {
    title: 'N+1 Query Problem & Slow API Response',
    description: 'Optimize backend endpoints that trigger repeated database queries inside loops.',
    category: 'backend',
    level: 'Advanced',
    whenToUse: ['API response times are very slow', 'ORM logic appears to query inside loops'],
    userInputs: ['Endpoint code', 'ORM/query code', 'Slow request context'],
    expectedOutput: 'A rewritten query strategy using joins, eager loading, or batch fetching.',
    fullText: `[Paste Error Here]

Prompt: My API endpoint is taking several seconds to respond. I suspect an N+1 query problem where I'm hitting the database inside a loop. Analyze my ORM/Query logic and show me how to use eager loading or joins to optimize this to a single query.`,
    unlocked: false,
  },
  {
    title: 'Rate Limiting & DoS Protection Failure',
    description: 'Strengthen backend rate limiting so traffic spikes and scripted abuse do not exhaust the service.',
    category: 'backend',
    level: 'Advanced',
    whenToUse: ['Server buckles under high traffic', 'Basic request floods bypass current protection'],
    userInputs: ['Rate-limit middleware config', 'Traffic pattern details', 'Infra context'],
    expectedOutput: 'A more robust rate-limiting and abuse-protection configuration.',
    fullText: `[Paste Error Here]

Prompt: My server is buckling under high traffic or a basic script-based attack. Review my rate-limiting middleware and suggest a more robust configuration to prevent service exhaustion while allowing legitimate traffic through.`,
    unlocked: false,
  },
];

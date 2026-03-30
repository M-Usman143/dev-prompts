export const securityPromptCatalog = [
  {
    title: 'Vulnerable Dependency (SCA) Fix',
    description: 'Respond to dependency CVEs by choosing the safest remediation path: upgrade, patch, or replace.',
    category: 'security',
    level: 'Simple',
    whenToUse: ['A scanner flags a high-severity CVE', 'A third-party package is known vulnerable'],
    userInputs: ['Scanner output', 'Package/version info', 'Project constraints'],
    expectedOutput: 'A practical remediation plan covering upgrade, patch, or replacement options.',
    fullText: `[Paste Error Here]

Prompt: My security scanner found a high-severity vulnerability (CVE) in one of my third-party packages. Help me find the "remediation path"—should I update the package, use a patch, or find an alternative library?`,
    unlocked: true,
  },
  {
    title: 'Hardcoded Secrets/Keys Detection',
    description: 'Remove hardcoded credentials from code, relocate them to secure secret storage, and clean git history safely.',
    category: 'security',
    level: 'Simple',
    whenToUse: ['A scanner finds an API key in code', 'Credentials were accidentally committed to git'],
    userInputs: ['Flagged code', 'Secret type', 'Current secret-loading approach'],
    expectedOutput: 'A secure replacement using env vars or secret managers plus git-history cleanup guidance.',
    fullText: `[Paste Error Here]

Prompt: A pre-commit hook or scanner flagged a hardcoded API key or password in my code. Show me how to properly move this to an environment variable or a Secret Manager and how to scrub the git history to remove the trace.`,
    unlocked: true,
  },
  {
    title: 'Insecure CORS Configuration',
    description: 'Replace wildcard CORS policies with a restricted allowlist for trusted production and staging domains.',
    category: 'security',
    level: 'Simple',
    whenToUse: ['Access-Control-Allow-Origin is set to *', 'CORS policy needs tightening for known frontends'],
    userInputs: ['Current CORS config', 'Production domain', 'Staging domain'],
    expectedOutput: 'A safer explicit CORS policy and the risk explanation behind wildcard access.',
    fullText: `[Paste Error Here]

Prompt: My application is using Access-Control-Allow-Origin: *. Explain the risk of this "wildcard" setup and help me write a restricted CORS policy that only allows my specific production and staging domains.`,
    unlocked: true,
  },
  {
    title: 'SSL/TLS Handshake Failure',
    description: 'Diagnose certificate, CA bundle, and load-balancer issues causing service-to-service TLS failures.',
    category: 'security',
    level: 'Simple',
    whenToUse: ['Certificate expired errors appear', 'Self-signed or CA-chain issues break service communication'],
    userInputs: ['TLS error output', 'Certificate details', 'Load balancer or proxy setup'],
    expectedOutput: 'The likely certificate-chain issue and the next safe fix to restore secure communication.',
    fullText: `[Paste Error Here]

Prompt: I’m getting an "SSL Certificate Expired" or "Self-signed certificate in chain" error when my services try to communicate. Diagnose if I need to update the cert, fix the CA bundle, or adjust my load balancer settings.`,
    unlocked: true,
  },
  {
    title: 'SQL Injection Vulnerability',
    description: 'Rewrite risky SQL construction using parameterized queries or ORM patterns that never execute user input directly.',
    category: 'security',
    level: 'Intermediate',
    whenToUse: ['SAST flags SQL injection', 'Raw query construction includes user-supplied values'],
    userInputs: ['Current query code', 'User input path', 'Database library/ORM'],
    expectedOutput: 'A secure parameterized query or ORM rewrite that removes injection risk.',
    fullText: `[Paste Error Here]

Prompt: My static analysis tool (SAST) flagged a potential SQL injection in this query. Rewrite the code using parameterized queries or an ORM to ensure user input is never executed as code.`,
    unlocked: false,
  },
  {
    title: 'Excessive Permission (Least Privilege) Audit',
    description: 'Reduce overbroad IAM or service-account permissions to the minimum actions actually required.',
    category: 'security',
    level: 'Intermediate',
    whenToUse: ['A role has AdministratorAccess', 'Wildcard actions or resources appear in IAM policy'],
    userInputs: ['Current IAM policy', 'Real service tasks', 'Cloud provider context'],
    expectedOutput: 'A narrower least-privilege policy based on the exact actions the service performs.',
    fullText: `[Paste Error Here]

Prompt: This service account or IAM role has AdministratorAccess or * permissions. Review the actual tasks this service performs and suggest a "Least Privilege" policy that only grants the specific actions needed.`,
    unlocked: false,
  },
  {
    title: 'Missing Security Headers',
    description: 'Add baseline browser security headers such as CSP and X-Frame-Options to harden web responses.',
    category: 'security',
    level: 'Advanced',
    whenToUse: ['Security audit flags missing headers', 'Web server responses need stronger browser protections'],
    userInputs: ['Current server config', 'App asset/script behavior', 'Hosting stack'],
    expectedOutput: 'A secure default header configuration for Express or Nginx with practical notes.',
    fullText: `[Paste Error Here]

Prompt: My site failed a security audit because it's missing headers like Content-Security-Policy (CSP) or X-Frame-Options. Provide a standard "Secure Headers" configuration for my web server (Nginx/Express).`,
    unlocked: false,
  },
  {
    title: 'Broken Authentication / Session Hijacking',
    description: 'Audit session cookies and invalidation behavior to prevent hijacked or lingering authenticated sessions.',
    category: 'security',
    level: 'Advanced',
    whenToUse: ['Sessions may be hijacked', 'Logout does not invalidate access reliably'],
    userInputs: ['Session config', 'Cookie settings', 'Logout flow'],
    expectedOutput: 'A hardened session setup using secure cookie flags and safer invalidation logic.',
    fullText: `[Paste Error Here]

Prompt: I suspect sessions are being hijacked or not properly invalidated after logout. Review my cookie settings (HttpOnly, Secure, SameSite) and session storage logic to prevent unauthorized access.`,
    unlocked: false,
  },
  {
    title: 'Insecure Direct Object Reference (IDOR)',
    description: 'Prevent users from accessing other users’ resources by enforcing ownership checks on every sensitive lookup.',
    category: 'security',
    level: 'Advanced',
    whenToUse: ['Changing a URL ID reveals another user’s data', 'Server relies only on the resource ID in the request'],
    userInputs: ['Route handler code', 'Authorization logic', 'Affected resource model'],
    expectedOutput: 'A server-side ownership validation pattern that blocks unauthorized resource access.',
    fullText: `[Paste Error Here]

Prompt: A user was able to access someone else's data by simply changing the ID in the URL. Help me implement a server-side ownership check to ensure the logged-in user actually has permission to view that specific resource ID.`,
    unlocked: false,
  },
  {
    title: 'Data Leak in Error Messages',
    description: 'Hide internal stack traces and database details from users while keeping rich internal logs for debugging.',
    category: 'security',
    level: 'Advanced',
    whenToUse: ['Production errors expose stack traces', 'Users can see internal database or server details'],
    userInputs: ['Current error handler', 'Example leaked error response', 'Logging setup'],
    expectedOutput: 'A global error-handling pattern that logs details internally and returns a safe user-facing message.',
    fullText: `[Paste Error Here]

Prompt: My production environment is showing full stack traces and database internal details to the user when an error occurs. Help me set up a global error handler that logs the detail internally but shows a generic "Safe" message to the end user.`,
    unlocked: false,
  },
];

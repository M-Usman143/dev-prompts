export const debuggingPromptCatalog = [
  {
    title: 'The "Silent Failure" (No Error Message)',
    description: 'Trace backend or frontend logic that exits quietly without throwing while the expected side effect never happens.',
    category: 'debugging',
    level: 'Simple',
    whenToUse: ['No error is thrown', 'Expected save, update, or side effect never happens'],
    userInputs: ['Relevant code flow', 'Observed behavior', 'Expected outcome'],
    expectedOutput: 'The silent failure path, the failing condition, and a corrected execution flow.',
    fullText: `[Paste Error Here]

Prompt: My code is running without throwing an error, but the expected outcome (e.g., data saved, UI updated) is not happening. Walk through my execution flow and identify where the logic is silently exiting or failing a condition.`,
    unlocked: true,
  },
  {
    title: 'The "Heisenbug" (Disappears when Debugging)',
    description: 'Investigate timing bugs, race conditions, and environment-specific behavior that vanishes under observation.',
    category: 'debugging',
    level: 'Simple',
    whenToUse: ['Bug only appears in production', 'Bug disappears when the debugger or console is open'],
    userInputs: ['Problematic code', 'Environment differences', 'Production symptoms'],
    expectedOutput: 'Likely timing or environment causes and a safer deterministic fix.',
    fullText: `[Paste Error Here]

Prompt: This bug only happens in production or when I'm NOT looking at the console. Analyze my code for timing issues, race conditions, or environment-specific variables that change when a debugger is attached.`,
    unlocked: true,
  },
  {
    title: 'Cryptic Stack Trace Interpretation',
    description: 'Map deep library stack traces back to the original source input and the application code that triggered them.',
    category: 'debugging',
    level: 'Simple',
    whenToUse: ['Stack trace points into a library instead of app code', 'Crash origin is hidden behind bundled or internal files'],
    userInputs: ['Stack trace', 'Relevant source file', 'Crash input or payload'],
    expectedOutput: 'The app-level origin of the crash and the input path that triggered it.',
    fullText: `[Paste Error Here]

Prompt: I’m getting a very deep, cryptic stack trace that points to an internal library file instead of my code. Help me "map" this back to my original source file and identify which input triggered the crash.`,
    unlocked: true,
  },
  {
    title: 'Regex / String Matching Failure',
    description: 'Fix regexes that match too little, too much, or perform poorly due to catastrophic backtracking.',
    category: 'debugging',
    level: 'Intermediate',
    whenToUse: ['Regex misses expected strings', 'Regex overmatches or performs badly'],
    userInputs: ['Current regex', 'Sample inputs', 'Expected matches'],
    expectedOutput: 'A corrected regex and an explanation of the matching and performance issues.',
    fullText: `[Paste Error Here]

Prompt: My Regular Expression is not matching the strings I expect, or it's matching too much. Test my Regex against these examples and provide a version that is more precise and avoids "Catastrophic Backtracking."`,
    unlocked: false,
  },
  {
    title: 'Type Casting / "Object of Object" Confusion',
    description: 'Find bad serialization and incorrect type coercion causing `[object Object]`, `NaN`, or malformed output.',
    category: 'debugging',
    level: 'Intermediate',
    whenToUse: ['Output shows [object Object]', 'Number calculations produce NaN unexpectedly'],
    userInputs: ['Transformation code', 'Input data', 'Broken output'],
    expectedOutput: 'The bad cast or serialization step and the correct conversion strategy.',
    fullText: `[Paste Error Here]

Prompt: I’m getting [object Object] or NaN in my output. Identify where the data type is being converted incorrectly (e.g., string vs number) and show me how to properly serialize or cast it.`,
    unlocked: false,
  },
  {
    title: 'The "Broken Dependency" after Update',
    description: 'Diagnose breaking changes introduced by dependency upgrades and identify the rewrite needed.',
    category: 'debugging',
    level: 'Intermediate',
    whenToUse: ['App breaks after updating a package', 'Behavior changed between library versions'],
    userInputs: ['Updated package name/version', 'Error output', 'Affected code'],
    expectedOutput: 'The likely breaking change and the code adaptation required for the new version.',
    fullText: `[Paste Error Here]

Prompt: I just ran npm update or changed a library version, and now everything is broken. Compare the old documentation with the new version and find the "Breaking Change" that I need to rewrite my code for.`,
    unlocked: false,
  },
  {
    title: 'Logic Gate / Truthy-Falsy Bug',
    description: 'Rewrite ambiguous conditional logic so falsy edge cases like `0`, `""`, and `null` do not take the wrong branch.',
    category: 'debugging',
    level: 'Advanced',
    whenToUse: ['if/else chooses the wrong branch', 'Falsy values break business logic unexpectedly'],
    userInputs: ['Conditional code', 'Example inputs', 'Observed wrong behavior'],
    expectedOutput: 'Safer explicit condition checks and the reason the current logic fails.',
    fullText: `[Paste Error Here]

Prompt: My if/else logic is taking the wrong path. Review my conditional checks for "truthy/falsy" traps (like 0, "", or null) and rewrite them to be more explicit and safe.`,
    unlocked: false,
  },
  {
    title: 'Production "War Room" Triage',
    description: 'Triage live production outages by correlating logs with the last commits and proposing the fastest safe recovery path.',
    category: 'debugging',
    level: 'Advanced',
    whenToUse: ['Production site is down', 'A hotfix or rollback decision is needed immediately'],
    userInputs: ['Server logs', 'Last 3 commits', 'Current outage symptoms'],
    expectedOutput: 'The most likely smoking gun plus a practical hotfix or rollback plan.',
    fullText: `[Paste Error Here]

Prompt: The production site is down right now. Based on these server logs and the last 3 commits, identify the most likely "Smoking Gun" and provide an immediate hotfix or rollback strategy.`,
    unlocked: false,
  },
  {
    title: 'Regression Bug (The "Back from the Dead" Bug)',
    description: 'Track how a previously fixed bug was reintroduced by recent changes or feature work.',
    category: 'debugging',
    level: 'Advanced',
    whenToUse: ['Old fixed bug has reappeared', 'Recent changes may have bypassed a previous fix'],
    userInputs: ['Old fix context', 'Recent changes', 'Current broken behavior'],
    expectedOutput: 'The regression path and how the old fix was undone or bypassed.',
    fullText: `[Paste Error Here]

Prompt: A bug we fixed 3 months ago has reappeared. Analyze the recent changes to see how the previous fix was accidentally reverted or bypassed by a new feature.`,
    unlocked: false,
  },
  {
    title: 'The "Needle in a Haystack" (Large Codebase Search)',
    description: 'Hunt down unexpected global-state or database mutations across a large codebase with search and watcher strategies.',
    category: 'debugging',
    level: 'Advanced',
    whenToUse: ['A global variable changes unexpectedly', 'Database state mutates from an unknown location'],
    userInputs: ['Target variable or state', 'Observed mutation symptoms', 'Relevant codebase context'],
    expectedOutput: 'A search strategy or watcher setup to find every place the data is mutated.',
    fullText: `[Paste Error Here]

Prompt: Something in the codebase is changing a global variable or a database state unexpectedly, but I don't know which file is doing it. Help me write a "Global Watcher" or search query to find every place this specific data is being mutated.`,
    unlocked: false,
  },
];

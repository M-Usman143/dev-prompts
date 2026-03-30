export const testingPromptCatalog = [
  {
    title: 'The "Flaky Test" (Random Failure)',
    description: 'Make unstable tests deterministic by finding race conditions, shared state, and timing assumptions.',
    category: 'testing',
    level: 'Simple',
    whenToUse: ['A test passes locally but fails randomly in CI', 'The same test result changes between runs'],
    userInputs: ['Test code', 'CI logs', 'Relevant async or shared-state code'],
    expectedOutput: 'The source of flakiness and a deterministic testing strategy.',
    fullText: `[Paste Error Here]

Prompt: This test passes locally but fails randomly in CI. Analyze the code for "race conditions," hardcoded timeouts, or shared state between tests. Suggest a way to make it deterministic.`,
    unlocked: true,
  },
  {
    title: 'Mocking Failure (Dependency Not Called)',
    description: 'Fix mock setup issues where the real module still executes instead of the mocked dependency.',
    category: 'testing',
    level: 'Simple',
    whenToUse: ['jest.mock or vi.mock is ignored', 'Real API/module code still runs in tests'],
    userInputs: ['Test file', 'Mock setup', 'Imported module code'],
    expectedOutput: 'A corrected mock setup with the right hoisting/import order.',
    fullText: `[Paste Error Here]

Prompt: I’m trying to mock an API call or a module, but the real function is still being executed. Review my jest.mock or vi.mock syntax and ensure the mock is hoisted or defined before the import.`,
    unlocked: true,
  },
  {
    title: 'Asynchronous Test Timeout',
    description: 'Diagnose async tests that hang due to missing awaits, unresolved promises, or incorrect done-callback usage.',
    category: 'testing',
    level: 'Intermediate',
    whenToUse: ['Async callback timeout errors appear', 'Promises never seem to resolve during tests'],
    userInputs: ['Test code', 'Async function under test', 'Timeout error output'],
    expectedOutput: 'The blocking async issue and the corrected test/control flow.',
    fullText: `[Paste Error Here]

Prompt: My test is failing with a "Timeout - Async callback was not invoked within 5000ms" error. Check if I’m missing an await, a done() call, or if the promise is never resolving.`,
    unlocked: false,
  },
  {
    title: 'Snapshot Mismatch',
    description: 'Decide whether a snapshot diff is an intended UI change or a real regression that should be fixed.',
    category: 'testing',
    level: 'Intermediate',
    whenToUse: ['Snapshot tests fail after UI changes', 'A snapshot diff is hard to classify as expected or broken'],
    userInputs: ['Snapshot diff', 'Related UI code', 'Intended change context'],
    expectedOutput: 'A recommendation to either fix the regression or accept and update the snapshot.',
    fullText: `[Paste Error Here]

Prompt: My snapshot test failed after a small UI change. Review the diff and tell me if this is a "breaking change" I should fix, or if I should simply update the snapshot because the change was intentional.`,
    unlocked: false,
  },
  {
    title: '"Cannot Find Module" in Test Environment',
    description: 'Fix path alias and test-runner resolution issues when tests cannot find modules that work in the app.',
    category: 'testing',
    level: 'Intermediate',
    whenToUse: ['App runs but tests cannot resolve modules', 'Path aliases fail only in the test runner'],
    userInputs: ['Test config', 'tsconfig paths', 'Import statement causing failure'],
    expectedOutput: 'The missing test-runner path mapping and a working config fix.',
    fullText: `[Paste Error Here]

Prompt: My app runs fine, but the test runner can't find my files or components. Check my moduleNameMapper or tsconfig paths in the test config to ensure the runner knows where to look.`,
    unlocked: false,
  },
  {
    title: 'State Persistence Between Tests',
    description: 'Remove leaked database, storage, or global state that causes tests to depend on previous test runs.',
    category: 'testing',
    level: 'Advanced',
    whenToUse: ['A test only fails after another test runs first', 'State cleanup is inconsistent between test cases'],
    userInputs: ['Test hooks', 'Shared resources', 'Failing test sequence'],
    expectedOutput: 'The leaked state source and a proper beforeEach/afterEach cleanup strategy.',
    fullText: `[Paste Error Here]

Prompt: My second test fails only when run after the first test. Identify where I am failing to clear the database, local storage, or global state in the afterEach or beforeEach hooks.`,
    unlocked: false,
  },
  {
    title: 'E2E Selector Not Found (Cypress/Playwright)',
    description: 'Make end-to-end selectors more resilient and verify the target element is not hidden or blocked.',
    category: 'testing',
    level: 'Advanced',
    whenToUse: ['Visible element cannot be selected in E2E tests', 'Selectors break under loading or UI transitions'],
    userInputs: ['E2E test code', 'Rendered DOM context', 'Selector failure output'],
    expectedOutput: 'A more reliable selector strategy plus the UI condition blocking the element.',
    fullText: `[Paste Error Here]

Prompt: My E2E test can't find the button or input field even though it's visible. Help me write a more resilient selector (using data-testid) and check if the element is hidden behind a loading spinner.`,
    unlocked: false,
  },
  {
    title: 'Low Code Coverage on Critical Logic',
    description: 'Generate missing high-value test cases to cover untested branches and edge conditions in core logic.',
    category: 'testing',
    level: 'Advanced',
    whenToUse: ['Coverage misses business-critical branches', 'Core if/else paths are not covered by tests'],
    userInputs: ['Function code', 'Coverage report excerpt', 'Risky edge cases'],
    expectedOutput: 'Three to five concrete test cases that target the missing branches.',
    fullText: `[Paste Error Here]

Prompt: My coverage report shows that the core business logic/edge cases are not being hit. Based on this function code, write 3-5 test cases that would cover the missing branches and "if/else" conditions.`,
    unlocked: false,
  },
  {
    title: 'The "False Positive" (Passing but Broken)',
    description: 'Find tests that pass for the wrong reasons because their assertions or mocks do not reflect real behavior.',
    category: 'testing',
    level: 'Advanced',
    whenToUse: ['Feature is broken in browser but tests still pass', 'Mocks make the test environment unrealistically perfect'],
    userInputs: ['Test assertions', 'Mock implementations', 'Broken real-world behavior'],
    expectedOutput: 'The weak assertion or unrealistic mock and a stronger real-world-oriented test.',
    fullText: `[Paste Error Here]

Prompt: My tests are passing, but the feature is broken in the browser. Analyze my assertions (expect calls) to see if I’m testing the wrong thing or if my mocks are "too perfect" and not reflecting reality.`,
    unlocked: false,
  },
  {
    title: 'Global Setup/Teardown Crash',
    description: 'Fix test-suite boot failures caused by broken global setup, teardown, or test-environment initialization.',
    category: 'testing',
    level: 'Advanced',
    whenToUse: ['The suite crashes before any tests run', 'Global setup or DB container bootstrapping fails'],
    userInputs: ['globalSetup/globalTeardown code', 'Environment boot logs', 'Test runner config'],
    expectedOutput: 'The failing environment initialization step and a stable setup/teardown flow.',
    fullText: `[Paste Error Here]

Prompt: The entire test suite is failing before the first test even starts. Check my globalSetup or database container initialization logic to see why the test environment isn't booting up.`,
    unlocked: false,
  },
];

export const architecturePromptCatalog = [
  {
    title: 'Tight Coupling & "God Object" Cleanup',
    description: 'Break oversized classes or modules into smaller responsibilities using SRP and clearer service boundaries.',
    category: 'architecture',
    level: 'Simple',
    whenToUse: ['One class handles too many concerns', 'Auth, data, UI, and business logic are mixed together'],
    userInputs: ['Current class/module code', 'Pain points', 'Current responsibilities'],
    expectedOutput: 'A clean SRP-driven split into smaller, decoupled units with clearer responsibilities.',
    fullText: `[Paste Error Here]

Prompt: This class/module has grown too large and handles too many responsibilities (Auth, Data, UI, Logic). Help me apply the Single Responsibility Principle (SRP) to break this "God Object" into smaller, decoupled services.`,
    unlocked: true,
  },
  {
    title: 'Circular Dependency Loop',
    description: 'Resolve architecture-level import cycles by extracting shared concerns into a stable core module.',
    category: 'architecture',
    level: 'Simple',
    whenToUse: ['Module A imports B and B imports A', 'Circular dependency errors break builds or runtime init'],
    userInputs: ['Import graph', 'Affected modules', 'Shared logic details'],
    expectedOutput: 'A refactor path that extracts shared logic into a third module and removes the dependency cycle.',
    fullText: `[Paste Error Here]

Prompt: I’m getting a "Circular dependency" error where Module A imports B, and B imports A. Analyze my architecture and suggest a way to extract the shared logic into a third "Core" or "Utils" module to break the loop.`,
    unlocked: true,
  },
  {
    title: 'Inconsistent Folder Structure',
    description: 'Restructure a messy codebase into a feature-based or layered architecture that scales for larger teams.',
    category: 'architecture',
    level: 'Simple',
    whenToUse: ['Project structure is hard to navigate', 'The codebase no longer scales cleanly with team growth'],
    userInputs: ['Current file tree', 'Project type', 'Growth expectations'],
    expectedOutput: 'A proposed scalable folder strategy such as feature-based or Clean Architecture.',
    fullText: `[Paste Error Here]

Prompt: My project structure is becoming messy and hard to navigate. Based on my current file tree, suggest a "Feature-based" or "Layered" architecture (like Clean Architecture) that will scale as the team grows.`,
    unlocked: true,
  },
  {
    title: 'Props Drilling vs. Global State',
    description: 'Decide whether deep prop chains should be replaced with composition or shared/global state management.',
    category: 'architecture',
    level: 'Simple',
    whenToUse: ['Data passes through many component layers', 'State-sharing strategy feels brittle or noisy'],
    userInputs: ['Component tree', 'State ownership details', 'Data flow requirements'],
    expectedOutput: 'A clear recommendation between composition, context, or global state with reasoning.',
    fullText: `[Paste Error Here]

Prompt: I am passing data through 5 layers of components just to reach one child. Evaluate if I should move this to a Global State (Redux/Zustand/Context) or if I should use Component Composition to solve the drilling.`,
    unlocked: true,
  },
  {
    title: 'API Versioning Strategy',
    description: 'Design a safe versioning approach for breaking API changes while supporting active clients.',
    category: 'architecture',
    level: 'Intermediate',
    whenToUse: ['A breaking API change is required', 'Multiple API versions must coexist safely'],
    userInputs: ['Current API routes', 'Breaking-change details', 'Client usage expectations'],
    expectedOutput: 'A versioning strategy plus a maintainable folder structure for v1 and v2.',
    fullText: `[Paste Error Here]

Prompt: I need to make a breaking change to my API but I have active users. Help me design a versioning strategy (URL-based vs. Header-based) and show me how to structure the folders to support both v1 and v2.`,
    unlocked: false,
  },
  {
    title: 'The "Big Ball of Mud" Refactor',
    description: 'Introduce a service layer to centralize business logic and untangle scattered controller/helper/model code.',
    category: 'architecture',
    level: 'Intermediate',
    whenToUse: ['Business logic is spread everywhere', 'Controllers are too fat and hard to maintain'],
    userInputs: ['Current flow', 'Controller code', 'Helper/model relationships'],
    expectedOutput: 'A service-layer refactor plan with thinner controllers and clearer separation of concerns.',
    fullText: `[Paste Error Here]

Prompt: My code logic is scattered across controllers, helpers, and models with no clear flow. Help me implement a "Service Layer" to centralize my business logic and keep my controllers thin.`,
    unlocked: false,
  },
  {
    title: 'Incorrect Design Pattern Usage',
    description: 'Review awkward Singleton, Factory, or Observer usage and decide whether the pattern is wrong or unnecessary.',
    category: 'architecture',
    level: 'Intermediate',
    whenToUse: ['A design pattern made testing harder', 'The implementation feels over-engineered or clunky'],
    userInputs: ['Pattern implementation', 'Testing pain points', 'Desired outcome'],
    expectedOutput: 'A critique of the current pattern usage and a simpler or more appropriate alternative.',
    fullText: `[Paste Error Here]

Prompt: I tried to implement the [Singleton/Factory/Observer] pattern here, but it feels clunky and is making testing difficult. Review my implementation and tell me if I’m over-engineering or just using the wrong pattern.`,
    unlocked: false,
  },
  {
    title: 'Monolith to Microservices Transition',
    description: 'Plan the first domain extraction from a monolith and choose a sane cross-service communication model.',
    category: 'architecture',
    level: 'Advanced',
    whenToUse: ['Monolith is blocking deploys and scaling', 'A domain boundary is needed for service extraction'],
    userInputs: ['Current monolith boundaries', 'Deployment pain points', 'Domain candidates'],
    expectedOutput: 'The best first domain to extract and a communication strategy such as REST or Pub/Sub.',
    fullText: `[Paste Error Here]

Prompt: My monolithic application is becoming a bottleneck for deployment and scaling. Identify the most logical "Domain" to extract first into a microservice and explain how to handle the cross-service communication (REST vs. Pub/Sub).`,
    unlocked: false,
  },
  {
    title: 'Handling Distributed Transactions (Saga Pattern)',
    description: 'Design eventual-consistency flows for multi-service operations that cannot rely on direct rollbacks.',
    category: 'architecture',
    level: 'Advanced',
    whenToUse: ['A workflow spans multiple services', 'Failure in later steps leaves earlier writes inconsistent'],
    userInputs: ['Service workflow', 'Failure scenario', 'Current transaction behavior'],
    expectedOutput: 'A Saga or Outbox-based consistency design with compensating steps.',
    fullText: `[Paste Error Here]

Prompt: I have a process that spans three different services. If the third service fails, the first two don't roll back, leaving the data in an inconsistent state. Help me design a "Saga" or "Outbox" pattern to ensure eventual consistency.`,
    unlocked: false,
  },
  {
    title: 'Database Bottleneck & Read/Write Splitting',
    description: 'Reduce pressure on the primary database by introducing replicas, caching, or query-routing architecture.',
    category: 'architecture',
    level: 'Advanced',
    whenToUse: ['Primary database crashes during peak traffic', 'Read-heavy workloads overwhelm the main DB'],
    userInputs: ['Current DB usage pattern', 'Read query profile', 'Traffic characteristics'],
    expectedOutput: 'A read-replica or caching architecture to offload the primary database safely.',
    fullText: `[Paste Error Here]

Prompt: My primary database is crashing during peak traffic because of heavy read queries. Show me how to architect a "Read Replica" setup or implement a caching layer (Redis) to offload the pressure from the main DB.`,
    unlocked: false,
  },
];

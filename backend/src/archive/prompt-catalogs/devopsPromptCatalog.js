export const devopsPromptCatalog = [
  {
    title: 'CI/CD Pipeline Syntax Error',
    description: 'Find YAML syntax, indentation, key, and secret-reference mistakes that break CI/CD pipelines.',
    category: 'devops',
    level: 'Simple',
    whenToUse: ['Pipeline fails with YAML syntax errors', 'Invalid key or secret reference errors'],
    userInputs: ['CI/CD error output', 'YAML configuration'],
    expectedOutput: 'The broken line, the root cause, and the corrected pipeline syntax.',
    fullText: `[Paste Error Here]

Prompt: My YAML configuration (GitHub Actions/GitLab CI/Jenkins) is failing with a syntax error or "invalid key." Check my indentation, property names, and secret references to find the line breaking the build.`,
    unlocked: true,
  },
  {
    title: 'The "It Works on My Machine" Docker Failure',
    description: 'Debug Docker path, COPY, WORKDIR, and permission mismatches between local and container environments.',
    category: 'devops',
    level: 'Simple',
    whenToUse: ['Container says file not found', 'Container says permission denied'],
    userInputs: ['Docker error output', 'Dockerfile', 'Relevant file paths'],
    expectedOutput: 'A corrected Dockerfile path strategy and the reason the container fails.',
    fullText: `[Paste Error Here]

Prompt: My application runs locally but fails inside the Docker container with a "File not found" or "Permission denied" error. Review my Dockerfile COPY commands and the WORKDIR to ensure paths align correctly.`,
    unlocked: true,
  },
  {
    title: 'Failed Dependency Installation (npm/pip/go)',
    description: 'Resolve private registry authentication problems and dependency lockfile mismatches during builds.',
    category: 'devops',
    level: 'Simple',
    whenToUse: ['Private packages fail to install', 'Build lockfile is out of sync'],
    userInputs: ['Build logs', '.npmrc or package manager config', 'Dependency manifest'],
    expectedOutput: 'Authentication and lockfile fixes for a repeatable build.',
    fullText: `[Paste Error Here]

Prompt: My build step is failing because a private dependency cannot be fetched or a lockfile is out of sync. Help me configure the build environment's SSH keys or .npmrc to authenticate with private registries.`,
    unlocked: true,
  },
  {
    title: 'Terraform State Lock / Conflict',
    description: 'Safely diagnose and clear Terraform state-lock conflicts without damaging shared state.',
    category: 'devops',
    level: 'Intermediate',
    whenToUse: ['Terraform reports state lock errors', 'A previous Terraform run crashed'],
    userInputs: ['Terraform error output', 'Backend state details', 'Current team activity'],
    expectedOutput: 'A safe unlock plan and steps to prevent future lock conflicts.',
    fullText: `[Paste Error Here]

Prompt: I’m getting an "Error acquiring the state lock" in Terraform. Identify if a previous run crashed or if there is a concurrent user. Show me how to safely release the lock without corrupting the state file.`,
    unlocked: false,
  },
  {
    title: 'Shell Script "Command Not Found" in CI',
    description: 'Find missing binaries, bad PATH values, and CI-runner image mismatches in automation scripts.',
    category: 'devops',
    level: 'Intermediate',
    whenToUse: ['CI script works locally but not in the runner', 'Required CLIs are missing in CI'],
    userInputs: ['CI logs', 'Runner image details', 'Shell script'],
    expectedOutput: 'The missing runtime dependency and the CI-safe fix.',
    fullText: `[Paste Error Here]

Prompt: My automation script works in my terminal but fails in the CI runner. Check if the required binaries (like jq, aws-cli, or kubectl) are missing from the runner image or if the $PATH is not set correctly.`,
    unlocked: false,
  },
  {
    title: 'Git Merge Conflict / Rebase Disaster',
    description: 'Recover from merge and rebase conflict loops during pull requests and deployment branches.',
    category: 'devops',
    level: 'Intermediate',
    whenToUse: ['Merge conflicts block deploys', 'Rebase is stuck in a conflict loop'],
    userInputs: ['Git diff', 'Conflict markers', 'Current branch status'],
    expectedOutput: 'Conflict resolution guidance and safe Git commands to restore a clean branch.',
    fullText: `[Paste Error Here]

Prompt: I am stuck in a "Merge conflict" loop during a PR or automated deploy. Based on this diff, help me resolve the conflicts and suggest the git commands to get back to a clean state.`,
    unlocked: false,
  },
  {
    title: 'Artifact Upload/Download Failure',
    description: 'Fix broken artifact handoff between build and deploy stages in CI/CD pipelines.',
    category: 'devops',
    level: 'Intermediate',
    whenToUse: ['Deploy stage cannot find build artifacts', 'Artifact paths break between stages'],
    userInputs: ['Pipeline config', 'Artifact path settings', 'Build logs'],
    expectedOutput: 'The corrected artifact path configuration and preserved folder structure.',
    fullText: `[Paste Error Here]

Prompt: My "Build" stage finishes, but the "Deploy" stage cannot find the build artifacts. Check my artifacts or upload-artifact paths to ensure the folder structure is preserved between pipeline stages.`,
    unlocked: false,
  },
  {
    title: 'Leaked Secrets in Build Logs',
    description: 'Respond to accidentally exposed API keys or passwords in CI/CD logs and prevent future secret leaks.',
    category: 'devops',
    level: 'Advanced',
    whenToUse: ['Secrets were printed in CI logs', 'Sensitive values were exposed in public build output'],
    userInputs: ['Leaked log excerpt', 'Secret type', 'CI/CD platform details'],
    expectedOutput: 'A rotation checklist, containment steps, and a log-masking plan for future runs.',
    fullText: `[Paste Error Here]

Prompt: I accidentally printed a sensitive API key or password into the public CI/CD logs. Give me a checklist to rotate this secret immediately and a way to mask it in future logs using environment secrets.`,
    unlocked: false,
  },
  {
    title: 'Blue-Green / Canary Deployment Failure',
    description: 'Handle failed blue-green or canary releases, restore stable traffic routing, and inspect readiness failures.',
    category: 'devops',
    level: 'Advanced',
    whenToUse: ['Traffic shifted to a broken green deployment', 'Zero-downtime rollout failed halfway'],
    userInputs: ['Deployment logs', 'Health check logs', 'Traffic-routing setup'],
    expectedOutput: 'An immediate rollback plan and the health-check root cause behind the failed rollout.',
    fullText: `[Paste Error Here]

Prompt: My zero-downtime deployment failed halfway, and traffic is being routed to a broken "Green" version. Help me execute an immediate rollback and analyze the health check logs to see why the new version wasn't ready.`,
    unlocked: false,
  },
  {
    title: 'Infrastructure Drift (Code vs. Reality)',
    description: 'Reconcile manual infrastructure changes with Terraform or CloudFormation to remove configuration drift.',
    category: 'devops',
    level: 'Advanced',
    whenToUse: ['IaC plan shows unexpected changes', 'Someone changed infra manually in the cloud console'],
    userInputs: ['Plan output', 'Manual change details', 'IaC configuration'],
    expectedOutput: 'A drift-reconciliation plan and the code updates needed to match real infrastructure safely.',
    fullText: `[Paste Error Here]

Prompt: My Terraform/CloudFormation plan shows dozens of unexpected changes because someone modified the infrastructure manually via the console. Help me reconcile the "Drift" and bring the manual changes back into the code.`,
    unlocked: false,
  },
];

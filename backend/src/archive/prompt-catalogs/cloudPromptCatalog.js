export const cloudPromptCatalog = [
  {
    title: 'The "Access Denied" / IAM Permission Gap',
    description: 'Decode cloud access-denied errors and identify the exact IAM permission, policy, or boundary that is missing.',
    category: 'cloud',
    level: 'Simple',
    whenToUse: ['A cloud API returns AccessDenied', 'A role or user can see a resource but not use it'],
    userInputs: ['Error message', 'Affected resource', 'Current IAM role or user policy'],
    expectedOutput: 'The missing permission and the narrow IAM change needed to allow the action.',
    fullText: `[Paste Error Here]

Prompt: I am getting an "AccessDenied" error when trying to access a cloud resource (like S3, Lambda, or Storage). Analyze the error message and tell me exactly which IAM policy or Permission Boundary is missing for my user/role.`,
    unlocked: true,
  },
  {
    title: 'Serverless Function (Lambda/Cloud Functions) Timeout',
    description: 'Diagnose serverless timeouts caused by cold starts, low memory, or slow downstream dependencies.',
    category: 'cloud',
    level: 'Simple',
    whenToUse: ['Function times out before completion', 'Cold starts or external APIs may be delaying execution'],
    userInputs: ['Function logs', 'Current timeout and memory settings', 'External dependency context'],
    expectedOutput: 'The likely timeout cause and better timeout or memory tuning guidance.',
    fullText: `[Paste Error Here]

Prompt: My serverless function is timing out before finishing the task. Check if the issue is due to cold starts, insufficient memory allocation, or a slow external API call. Suggest the optimal timeout and memory settings.`,
    unlocked: true,
  },
  {
    title: 'VPC / Subnet Connectivity Issues',
    description: 'Trace cloud-networking failures across route tables, security groups, NAT gateways, and subnet design.',
    category: 'cloud',
    level: 'Intermediate',
    whenToUse: ['A resource cannot reach the internet', 'Internal services cannot communicate across the network'],
    userInputs: ['Network topology', 'Security Group rules', 'Route table and NAT details'],
    expectedOutput: 'The network bottleneck and the cloud-network configuration that needs correcting.',
    fullText: `[Paste Error Here]

Prompt: My cloud resource is running, but it cannot reach the internet or another internal service. Review my Security Group rules, Route Tables, and NAT Gateway configuration to find the network bottleneck.`,
    unlocked: false,
  },
  {
    title: 'Environment Variable Injection Failure',
    description: 'Fix deployments that cannot read secrets or env vars from the cloud secret-management layer.',
    category: 'cloud',
    level: 'Intermediate',
    whenToUse: ['Deployed app cannot find cloud-managed secrets', 'Execution role may lack decrypt or secret-read access'],
    userInputs: ['Deployment config', 'Secret mapping', 'Execution role permissions'],
    expectedOutput: 'The broken secret/env mapping and the permission or configuration fix needed.',
    fullText: `[Paste Error Here]

Prompt: My deployed application is failing because it cannot find the secrets or environment variables managed by the Cloud Secret Manager. Verify my mapping and the execution role's permission to decrypt these secrets.`,
    unlocked: false,
  },
  {
    title: 'Resource Limit / Quota Reached',
    description: 'Identify which cloud quota is exhausted and decide whether to optimize usage or request a service-limit increase.',
    category: 'cloud',
    level: 'Advanced',
    whenToUse: ['LimitExceededException appears', 'A cloud service quota is blocking deploys or scale-up'],
    userInputs: ['Quota error message', 'Current resource inventory', 'Scaling context'],
    expectedOutput: 'The exact quota ceiling plus the next step to optimize or request an increase.',
    fullText: `[Paste Error Here]

Prompt: I’m getting a "LimitExceededException" or "Quota exceeded." Identify which specific resource (e.g., number of instances, VPCs, or API requests) has hit its ceiling and suggest how to request an increase or optimize usage.`,
    unlocked: false,
  },
  {
    title: 'Invalid ARN or Resource Identifier',
    description: 'Fix deployment failures caused by malformed ARNs, wrong regions, wrong account IDs, or bad resource names.',
    category: 'cloud',
    level: 'Advanced',
    whenToUse: ['Invalid parameter or resource-not-found appears during deploy', 'The resource identifier may target the wrong account or region'],
    userInputs: ['Failing identifier', 'Deployment config', 'Target region/account details'],
    expectedOutput: 'The broken ARN or resource ID segment and the corrected identifier format.',
    fullText: `[Paste Error Here]

Prompt: My deployment is failing with an "Invalid Parameter" or "Resource Not Found" error. Check the ARN (Amazon Resource Name) or Resource ID I’m using to ensure the region, account ID, and naming syntax are correct.`,
    unlocked: false,
  },
  {
    title: 'SSH / RDP Connection Refused',
    description: 'Diagnose why a VM instance cannot be reached over SSH or RDP by checking keys, ports, and public routing.',
    category: 'cloud',
    level: 'Advanced',
    whenToUse: ['SSH or RDP to an instance fails', 'A VM appears healthy but is unreachable from outside'],
    userInputs: ['Instance networking details', 'Security Group/firewall config', 'Key or credential setup'],
    expectedOutput: 'The connectivity blocker and the cloud-network or key fix required.',
    fullText: `[Paste Error Here]

Prompt: I cannot SSH into my virtual instance (EC2/VM). Diagnose if the issue is a missing SSH key, an incorrectly configured Security Group (Port 22), or a missing Public IP/Elastic IP.`,
    unlocked: false,
  },
  {
    title: 'CloudFormation / Terraform "Deadly" Rollback',
    description: 'Recover stuck infrastructure rollbacks by identifying the resource that blocks cleanup or update completion.',
    category: 'cloud',
    level: 'Advanced',
    whenToUse: ['IaC stack is stuck in rollback or update-failed state', 'A resource cannot be cleaned up automatically'],
    userInputs: ['Stack events', 'Template or plan details', 'Blocked resource identifiers'],
    expectedOutput: 'The failing resource and a safe manual intervention or template fix path.',
    fullText: `[Paste Error Here]

Prompt: My Infrastructure as Code (IaC) stack is stuck in a ROLLBACK_FAILED or "Update failed" state. Find the specific resource that is preventing the stack from cleaning up and tell me how to manually intervene or fix the template.`,
    unlocked: false,
  },
  {
    title: 'Unexpected Cost Spike Analysis',
    description: 'Trace sudden cloud bill increases back to runaway resources, transfers, logging, or unused assets.',
    category: 'cloud',
    level: 'Advanced',
    whenToUse: ['Monthly cloud costs jumped unexpectedly', 'Usage reports suggest a hidden expensive resource'],
    userInputs: ['Billing or usage reports', 'Recent infra changes', 'Top cost categories'],
    expectedOutput: 'The most likely runaway cost driver and a concrete mitigation plan.',
    fullText: `[Paste Error Here]

Prompt: My cloud bill has spiked unexpectedly this month. Based on these usage logs/reports, identify the "runaway" resource (e.g., unattached volumes, NAT Gateway data transfer, or excessive logging) and provide a strategy to stop the leak.`,
    unlocked: false,
  },
  {
    title: 'Cross-Region / Availability Zone Outage',
    description: 'Separate provider-level regional issues from misconfigured Multi-AZ deployments and plan failover to healthy zones.',
    category: 'cloud',
    level: 'Advanced',
    whenToUse: ['App is down in one region or AZ', 'You need to know if the outage is provider-side or configuration-side'],
    userInputs: ['Outage symptoms', 'Multi-AZ or regional architecture', 'Failover readiness details'],
    expectedOutput: 'A diagnosis of provider outage vs config issue and a failover strategy to a healthy zone.',
    fullText: `[Paste Error Here]

Prompt: My application is down in a specific region. Analyze if this is a provider-level outage or a configuration error in my Multi-AZ (Availability Zone) setup. Help me implement a failover strategy to a healthy zone.`,
    unlocked: false,
  },
];

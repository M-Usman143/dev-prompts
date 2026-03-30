export const kubernetesPromptCatalog = [
  {
    title: 'The "CrashLoopBackOff" Mystery',
    description: 'Diagnose pods stuck in CrashLoopBackOff by tracing entrypoint failures, missing env vars, or app crashes.',
    category: 'kubernetes',
    level: 'Simple',
    whenToUse: ['Pod is repeatedly restarting', 'describe pod and logs point to an unclear startup failure'],
    userInputs: ['kubectl describe pod output', 'Container logs', 'Deployment manifest'],
    expectedOutput: 'The most likely crash source and the fix for the restart loop.',
    fullText: `[Paste Error Here]

Prompt: My pod is stuck in CrashLoopBackOff. Based on the describe pod and logs output, identify if the issue is a failing entrypoint script, a missing environment variable, or an application-level crash.`,
    unlocked: true,
  },
  {
    title: 'ImagePullBackOff / ErrImagePull',
    description: 'Fix image pull failures caused by wrong tags, private-registry auth issues, or registry connectivity problems.',
    category: 'kubernetes',
    level: 'Simple',
    whenToUse: ['Pod cannot pull its container image', 'ErrImagePull or ImagePullBackOff appears in events'],
    userInputs: ['Pod events', 'Image reference', 'Registry/auth configuration'],
    expectedOutput: 'The image pull root cause and the exact fix for tag, auth, or network issues.',
    fullText: `[Paste Error Here]

Prompt: My pod cannot pull the container image. Check if the issue is a typo in the image tag, a private registry authentication (ImagePullSecrets) failure, or a network issue reaching the registry.`,
    unlocked: true,
  },
  {
    title: 'Service Connectivity (Service vs. Pod)',
    description: 'Resolve cases where pods are reachable directly but Kubernetes Services fail due to selector or label mismatches.',
    category: 'kubernetes',
    level: 'Simple',
    whenToUse: ['Pod IP works but Service IP/DNS does not', 'Traffic does not route through the Service object'],
    userInputs: ['Service YAML', 'Pod labels', 'kubectl get endpoints output'],
    expectedOutput: 'A corrected Service-to-pod mapping and the selector mismatch causing the routing failure.',
    fullText: `[Paste Error Here]

Prompt: I can reach my app internally via the pod IP, but the Kubernetes Service IP/DNS is not routing traffic. Review my service selector and the pod labels to ensure they match exactly.`,
    unlocked: true,
  },
  {
    title: 'Pending Pods (Resource Constraints)',
    description: 'Investigate pods stuck in Pending due to cluster capacity, taints, selectors, or scheduling constraints.',
    category: 'kubernetes',
    level: 'Intermediate',
    whenToUse: ['Pod never schedules', 'Events hint at CPU, memory, taint, or node-selector issues'],
    userInputs: ['kubectl describe pod output', 'Deployment YAML', 'Cluster node details'],
    expectedOutput: 'The scheduling blocker and the change needed to place the pod successfully.',
    fullText: `[Paste Error Here]

Prompt: My pod is stuck in Pending state. Analyze the Events section of the describe output to see if the cluster lacks CPU/Memory, or if there is a NodeSelector / Taint preventing the pod from scheduling.`,
    unlocked: false,
  },
  {
    title: 'ConfigMap / Secret Mounting Failure',
    description: 'Fix startup failures caused by ConfigMap or Secret keys not mounting correctly into volumes or env vars.',
    category: 'kubernetes',
    level: 'Intermediate',
    whenToUse: ['App cannot read mounted config or secrets', 'Deployment references resources that appear missing'],
    userInputs: ['Deployment YAML', 'ConfigMap/Secret definitions', 'Namespace context'],
    expectedOutput: 'The exact mount/key mismatch and the corrected resource wiring.',
    fullText: `[Paste Error Here]

Prompt: My application is failing to start because a ConfigMap or Secret isn't mounting correctly as a volume or env var. Check the names and keys in my deployment YAML against the actual resources in the namespace.`,
    unlocked: false,
  },
  {
    title: 'Liveness / Readiness Probe Failure',
    description: 'Tune probe path, port, and timing so Kubernetes stops restarting pods that are healthy but slow to initialize.',
    category: 'kubernetes',
    level: 'Intermediate',
    whenToUse: ['Liveness or readiness probes fail repeatedly', 'Pods restart before the app is fully ready'],
    userInputs: ['Probe config', 'App startup timing', 'Health endpoint details'],
    expectedOutput: 'A corrected probe configuration and the reason the current checks fail.',
    fullText: `[Paste Error Here]

Prompt: Kubernetes keeps restarting my pod because the Liveness probe is failing. Review my probe settings (path, port, initialDelaySeconds) and tell me if the app is taking too long to start or if the health check endpoint is wrong.`,
    unlocked: false,
  },
  {
    title: 'Namespace / Context Confusion',
    description: 'Verify the active kube context and namespace when resources appear missing even though they were just created.',
    category: 'kubernetes',
    level: 'Advanced',
    whenToUse: ['kubectl says resource not found unexpectedly', 'Commands are running against the wrong namespace or cluster'],
    userInputs: ['Current command', 'kubectl config context info', 'Expected namespace'],
    expectedOutput: 'The active context/namespace mismatch and the correct command targeting.',
    fullText: `[Paste Error Here]

Prompt: I’m getting "Resource not found" even though I just created it. Help me verify which namespace and context I am currently in and show me how to target the correct one for this command.`,
    unlocked: false,
  },
  {
    title: 'OOMKilled (Out of Memory)',
    description: 'Determine whether pod OOM kills are caused by bad memory limits or an actual application memory leak.',
    category: 'kubernetes',
    level: 'Advanced',
    whenToUse: ['Pod terminated with OOMKilled', 'Memory requests/limits do not match real usage'],
    userInputs: ['Pod resource config', 'Usage patterns', 'Application memory symptoms'],
    expectedOutput: 'A recommendation on limits/requests tuning versus application-level leak investigation.',
    fullText: `[Paste Error Here]

Prompt: My pod was terminated with Reason: OOMKilled. Analyze my resource limits and requests. Suggest if I need to increase the memory limit or if the application has a memory leak that needs fixing.`,
    unlocked: false,
  },
  {
    title: 'Ingress Controller / 502 Bad Gateway',
    description: 'Trace 502/404 ingress failures through rules, service ports, and ingress-controller behavior.',
    category: 'kubernetes',
    level: 'Advanced',
    whenToUse: ['Ingress returns 502 or 404', 'External traffic never reaches the backend service'],
    userInputs: ['Ingress YAML', 'Service config', 'Ingress controller logs'],
    expectedOutput: 'The misconfiguration blocking external traffic and the corrected ingress/service routing.',
    fullText: `[Paste Error Here]

Prompt: I am getting a 502 or 404 error through my Ingress. Check my Ingress rules, service ports, and the Ingress Controller logs to identify why the external traffic isn't reaching the backend service.`,
    unlocked: false,
  },
  {
    title: 'Node NotReady / Cluster Pressure',
    description: 'Diagnose NotReady nodes by checking kubelet state, disk or PID pressure, and control-plane connectivity.',
    category: 'kubernetes',
    level: 'Advanced',
    whenToUse: ['A node turns NotReady', 'Cluster stability is affected by node-level pressure or isolation'],
    userInputs: ['Kubelet logs', 'Node events', 'System pressure signals'],
    expectedOutput: 'The likely node-health cause and the operational recovery direction.',
    fullText: `[Paste Error Here]

Prompt: One of my nodes is in NotReady state. Review the Kubelet logs and system events to diagnose if it's a disk pressure issue, PID pressure, or a network partition between the node and the control plane.`,
    unlocked: false,
  },
];

import type { Chapter } from '../types/curriculum';

export const k8sChapters: Chapter[] = [
  {
    id: 'k8s-mod1-basics',
    track: 'k8s',
    numberLabel: 'Module 1 (Basics)',
    title: 'Kubernetes Architecture, Pods & `kubectl`',
    tagline: 'From running 1 container on a laptop to orchestrating hundreds across servers',
    summary:
      'Understand why Kubernetes (K8s) exists, Control Plane vs. Worker Nodes, what a Pod really is, and the essential kubectl commands every CloudOps engineer uses daily.',
    topics: [
      {
        id: 'k8s-architecture-pods',
        title: 'Step 1: What Is Kubernetes? (Control Plane, Nodes & Pods)',
        subtitle: 'Plain-English K8s architecture and your first `kubectl` commands',
        readTimeMinutes: 8,
        storyHook:
          'Docker lets you run 1 container on 1 server. But what happens when you have 50 containers across 6 cloud servers, 1 server crashes at 3:00 AM, and traffic suddenly triples? You need an autopilot **harbor master** that moves containers to healthy servers and scales them automatically—that’s **Kubernetes (K8s)**!',
        sections: [
          {
            heading: 'Control Plane (The Brain) vs. Worker Nodes (The Muscle)',
            body: [
              '• **Control Plane (Master):** The brain of the cluster. **`kube-apiserver`** is the front door for all `kubectl` commands; **`etcd`** is the cluster’s memory database; **`kube-scheduler`** decides which server runs each new Pod; **`kube-controller-manager`** constantly watches and heals crashed Pods.',
              '• **Worker Nodes:** The actual Linux servers/VMs running your apps. Each node runs **`kubelet`** (the captain taking orders from the Control Plane), **`kube-proxy`** (network routing), and a **Container Runtime** (`containerd`).',
              '• **Pod:** The smallest deployable unit in Kubernetes—a thin wrapper around 1 (usually) or tightly coupled helper containers sharing the same IP address and storage.',
            ],
            tablePreview: {
              title: 'Kubernetes Cluster Components',
              columns: ['Component', 'Side', 'Plain-English Job'],
              rows: [
                ['kube-apiserver', 'Control Plane', 'Front-door REST API for kubectl and cluster components'],
                ['etcd', 'Control Plane', 'Key-value database storing desired cluster state'],
                ['kube-scheduler', 'Control Plane', 'Picks the best Node with free CPU/RAM for new Pods'],
                ['kubelet', 'Worker Node', 'Agent on every Node that starts/monitors Pods'],
                ['kube-proxy', 'Worker Node', 'Maintains network rules so Services reach Pods'],
              ],
            },
          },
          {
            heading: 'Essential `kubectl` Commands',
            body: [
              'Notice how `kubectl` mirrors `docker` commands (`get`, `logs`, `exec`, `describe`)—just across the whole cluster instead of one machine!',
            ],
            codeBlocks: [
              {
                title: 'Everyday `kubectl` Diagnostics',
                language: 'bash',
                code: `# List nodes and running Pods across namespaces
kubectl get nodes
kubectl get pods -A

# Apply a YAML manifest (declarative desired state!)
kubectl apply -f app.yaml

# Inspect why a Pod is stuck in Pending or CrashLoopBackOff
kubectl describe pod my-api-pod
kubectl logs -f my-api-pod

# Open an interactive shell inside a running Pod
kubectl exec -it my-api-pod -- sh`,
                explanation:
                  '`kubectl describe pod` is your #1 debugging tool—its **Events** section at the bottom tells you immediately if an image failed to pull, CPU/RAM ran out, or a health probe failed.',
              },
            ],
          },
        ],
        dumbQuestions: [
          {
            q: 'Why does Kubernetes wrap a container inside a "Pod" instead of running containers directly?',
            a: 'A Pod lets Kubernetes attach shared storage, networking (one IP), and optional sidecar helpers (like a log shipper or proxy) cleanly around your main container without changing the container image itself.',
          },
        ],
        exercise: {
          prompt:
            'A Pod is stuck in `Pending` or `CrashLoopBackOff`. Which `kubectl` command shows the exact scheduling/startup events at the bottom?',
          options: [
            'kubectl get nodes',
            'kubectl describe pod <pod-name>',
            'kubectl apply -f pod.yaml',
            'kubectl version',
          ],
          answer: 'kubectl describe pod <pod-name>',
          explanation:
            '`kubectl describe pod` prints detailed status conditions and the recent **Events** log showing why scheduling or container startup failed.',
        },
        toolbox: [
          'Control Plane = `apiserver`, `etcd`, `scheduler`, `controller-manager`; Worker Nodes = `kubelet`, `kube-proxy`, runtime.',
          'Pod = smallest deployable unit wrapping 1+ containers with shared IP & volumes.',
          '`kubectl get`, `describe`, `logs -f`, `exec -it`, and `apply -f` are your daily toolkit.',
        ],
      },
      {
        id: 'k8s-troubleshooting-playbook',
        title: 'Kubernetes Pod Triage: `Pending`, `ImagePullBackOff` & `CrashLoopBackOff`',
        subtitle: 'A systematic 3-step flowchart to diagnose any broken Pod in under 2 minutes',
        readTimeMinutes: 9,
        storyHook:
          'You run `kubectl get pods` and see red statuses: `Pending`, `ImagePullBackOff`, or `CrashLoopBackOff`. Junior engineers guess blindly and delete Pods; senior CloudOps engineers follow the **Pod Lifecycle Triage Order**—Scheduler -> Image Registry -> Container Process—and pinpoint the exact root cause in 60 seconds.',
        sections: [
          {
            heading: '1. The 3 Failure Buckets (Where Did the Pod Get Stuck?)',
            body: [
              'Every Pod moves through three gates: **(1) Scheduled onto a Node -> (2) Image pulled -> (3) Process stays healthy**. Matching the status to its gate tells you which command to run next.',
            ],
            tablePreview: {
              title: 'Pod Status Triage Cheat Sheet',
              columns: ['Status', 'Which Gate Failed?', 'First Command & Common Root Cause'],
              rows: [
                ['Pending', '1. Scheduler', '`kubectl describe pod` -> Insufficient CPU/RAM, PVC unbound, or nodeSelector mismatch.'],
                ['ImagePullBackOff', '2. Registry Pull', '`kubectl describe pod` -> Typo in image tag, private ECR auth missing (`imagePullSecrets`).'],
                ['CrashLoopBackOff', '3. App Startup', '`kubectl logs --previous` -> App crashed on boot (bad env var, DB unreachable, exit 1).'],
                ['OOMKilled (137)', '3. Runtime Memory', '`kubectl describe pod` -> Container exceeded `limits.memory`.'],
              ],
            },
          },
          {
            heading: '2. Exact Triage Commands (Especially `--previous`)',
            body: [
              'When a Pod is in `CrashLoopBackOff`, it keeps restarting every few seconds, so `kubectl logs my-pod` might show an empty screen for the brand-new attempt. Adding **`--previous`** (`-p`) prints the logs from the **crashed container right before it died**!',
            ],
            codeBlocks: [
              {
                title: '60-Second Pod Debugging Sequence',
                language: 'bash',
                code: `# Step 1: Spot the failing Pod and restart count
kubectl get pods -n prod -o wide

# Step 2: Read the Events table at the bottom (catches Pending & ImagePullBackOff)
kubectl describe pod api-7d9f8c-xyz -n prod

# Step 3: Read logs from the PREVIOUS crashed container instance
kubectl logs api-7d9f8c-xyz -n prod --previous

# Step 4: Check Node pressure (DiskPressure / MemoryPressure) if Pods are evicted
kubectl get nodes
kubectl top pods -n prod`,
                explanation:
                  'Notice `-o wide` shows which Worker Node the Pod landed on, and `kubectl top pods` (requires metrics-server) shows live CPU/RAM vs. limits.',
              },
            ],
            callout: {
              type: 'brain-tip',
              title: 'Always Check Events at the Bottom of `describe`',
              text: 'In `kubectl describe pod`, scroll all the way to the **Events:** section. Messages like `0/3 nodes are available: 3 Insufficient memory` or `Failed to pull image: pull access denied` tell you the exact answer immediately.',
            },
          },
        ],
        dumbQuestions: [
          {
            q: 'Why does `CrashLoopBackOff` wait longer and longer between restarts?',
            a: 'Kubernetes uses exponential backoff (10s, 20s, 40s, up to 5 minutes) so a broken Pod doesn’t burn 100% CPU restarting infinitely while you fix the bug.',
          },
        ],
        exercise: {
          prompt:
            'A Pod is in `CrashLoopBackOff` and `kubectl logs <pod>` is empty because the container just restarted. How do you see why the previous attempt crashed?',
          options: [
            'kubectl logs <pod> --previous',
            'kubectl delete pod <pod>',
            'kubectl get nodes -o wide',
            'kubectl scale deployment --replicas=0',
          ],
          answer: 'kubectl logs <pod> --previous',
          explanation:
            '`--previous` (`-p`) fetches stdout/stderr from the last terminated container instance before the restart.',
        },
        toolbox: [
          '`Pending` = scheduler issue (CPU/RAM/PVC); `ImagePullBackOff` = bad tag or registry auth.',
          '`CrashLoopBackOff` = app started and exited non-zero; inspect with `kubectl logs <pod> --previous`.',
          'Always read the **Events** table at the bottom of `kubectl describe pod`.',
        ],
      },
    ],
  },
  {
    id: 'k8s-mod2-deployments',
    track: 'k8s',
    numberLabel: 'Module 2 (Workloads)',
    title: 'Deployments, ReplicaSets & Zero-Downtime Rollouts',
    tagline: 'Self-healing replicas, rolling updates, and instant rollbacks',
    summary:
      'Learn why you never deploy bare Pods in production, how Deployments manage ReplicaSets for self-healing, and how to perform zero-downtime rolling updates and rollbacks.',
    topics: [
      {
        id: 'k8s-deployments-rollouts',
        title: 'Step 2: Deployments, Self-Healing & Instant Rollbacks',
        subtitle: 'Keeping 3+ healthy replicas online even during code deployments',
        readTimeMinutes: 7,
        storyHook:
          'If you create a single bare Pod and its server crashes, that Pod is gone forever. A **Deployment** tells Kubernetes: *"Always keep 3 healthy copies running—if one dies, start a replacement immediately; and when I ship `v2`, replace `v1` one Pod at a time with zero downtime!"*',
        sections: [
          {
            heading: 'Deployment -> ReplicaSet -> Pods',
            body: [
              '• **Deployment:** Manages **Rolling Updates** (`v1` -> `v2`) and keeps revision history for instant rollbacks.',
              '• **ReplicaSet:** Ensures the exact `replicas: 3` count stays alive 24/7.',
              '• **Zero-Downtime Updates:** By default, Kubernetes spins up new `v2` Pods *before* terminating old `v1` Pods, so users never see an outage.',
            ],
            codeBlocks: [
              {
                title: 'deployment.yaml + Rollout Commands',
                language: 'text',
                code: `apiVersion: apps/v1
kind: Deployment
metadata:
  name: cloudops-api
spec:
  replicas: 3
  selector:
    matchLabels:
      app: cloudops-api
  template:
    metadata:
      labels:
        app: cloudops-api
    spec:
      containers:
        - name: api
          image: 123456789012.dkr.ecr.us-east-1.amazonaws.com/cloudops-api:v1.4.2
          ports:
            - containerPort: 8000`,
                explanation:
                  'Notice how `selector.matchLabels` (`app: cloudops-api`) must match `template.metadata.labels`—that’s how the Deployment knows which Pods it owns!',
              },
              {
                title: 'Scaling, Checking Rollouts & Rolling Back',
                language: 'bash',
                code: `# Scale to 5 replicas during a traffic spike
kubectl scale deployment/cloudops-api --replicas=5

# Watch a live rolling update
kubectl rollout status deployment/cloudops-api

# Something broke in v2? Roll back to the previous working version in 1 second!
kubectl rollout undo deployment/cloudops-api`,
                explanation:
                  '`kubectl rollout undo` switches traffic right back to the previous ReplicaSet without rebuilding anything.',
              },
            ],
          },
        ],
        dumbQuestions: [
          {
            q: 'What is the difference between a Deployment and a ReplicaSet?',
            a: 'A **ReplicaSet** simply keeps N identical Pods alive. A **Deployment** sits one level above—creating a new ReplicaSet on each release so you get **rolling updates** and **rollback history**.',
          },
        ],
        exercise: {
          prompt:
            'You deployed `v2.0` of `cloudops-api` and error rates spiked. Which single command reverts the Deployment back to `v1.9` immediately?',
          options: [
            'kubectl rollout undo deployment/cloudops-api',
            'kubectl delete deployment/cloudops-api',
            'kubectl exec deployment/cloudops-api -- undo',
            'kubectl get pods --rollback',
          ],
          answer: 'kubectl rollout undo deployment/cloudops-api',
          explanation:
            '`kubectl rollout undo` reverts the Deployment to its previous ReplicaSet revision.',
        },
        toolbox: [
          'Never run bare Pods in production—always wrap them in a `Deployment` (or `StatefulSet`/`Job`).',
          'Deployments manage ReplicaSets for self-healing and zero-downtime rolling updates.',
          'Use `kubectl rollout status` and `kubectl rollout undo` for safe releases.',
        ],
      },
    ],
  },
  {
    id: 'k8s-mod3-networking-config',
    track: 'k8s',
    numberLabel: 'Module 3 (Networking & Config)',
    title: 'Services, Ingress, ConfigMaps & Secrets',
    tagline: 'Stable DNS for ephemeral Pods and clean separation of config from code',
    summary:
      'Connect Pods reliably using ClusterIP, NodePort, LoadBalancer, and Ingress, and inject environment settings and passwords cleanly with ConfigMaps and Secrets.',
    topics: [
      {
        id: 'k8s-services-ingress-config',
        title: 'Step 3: Services, Ingress, ConfigMaps & Secrets',
        subtitle: 'How traffic reaches your Pods—and how settings stay out of Docker images',
        readTimeMinutes: 8,
        storyHook:
          'Every time a Pod restarts, it gets a brand-new IP address! How can your frontend or database find `cloudops-api` reliably? A **Kubernetes Service** gives those changing Pods one permanent internal DNS name and virtual IP.',
        sections: [
          {
            heading: '1. Service Types & Ingress',
            body: [
              '• **`ClusterIP` (default):** Internal-only virtual IP + DNS (`cloudops-api.default.svc.cluster.local`). Use for backend APIs and databases.',
              '• **`NodePort`:** Opens a high port (`30000–32767`) on every Worker Node—mostly for local dev/testing.',
              '• **`LoadBalancer`:** Provisions a real Cloud Load Balancer (AWS ALB/NLB) with a public IP/DNS.',
              '• **`Ingress`:** Smart HTTP/HTTPS traffic router—routes `api.cloudopssolution.site` -> API Service and `www.cloudopssolution.site` -> Web Service behind **one** Load Balancer + TLS certificate!',
            ],
          },
          {
            heading: '2. ConfigMaps vs. Secrets',
            body: [
              '• **`ConfigMap`:** Stores non-sensitive settings (`LOG_LEVEL=INFO`, `DB_HOST=postgres-svc`) so the same Docker image runs in Dev, Staging, and Prod.',
              '• **`Secret`:** Stores sensitive values (`DB_PASSWORD`, `API_KEY`)—always enable **etcd encryption at rest** (e.g., AWS KMS on EKS) and restrict RBAC access, because plain Kubernetes Secrets are only base64-encoded by default!',
            ],
            codeBlocks: [
              {
                title: 'ClusterIP Service + ConfigMap & Secret Injection',
                language: 'text',
                code: `apiVersion: v1
kind: Service
metadata:
  name: cloudops-api-svc
spec:
  type: ClusterIP
  selector:
    app: cloudops-api
  ports:
    - port: 80
      targetPort: 8000`,
                explanation:
                  'Other Pods inside the cluster simply call `http://cloudops-api-svc` on port `80`, and `kube-proxy` load-balances traffic across all healthy `app: cloudops-api` Pods on port `8000`.',
              },
            ],
          },
        ],
        dumbQuestions: [
          {
            q: 'Are Kubernetes Secrets encrypted automatically?',
            a: 'By default in vanilla Kubernetes, Secrets are only **base64-encoded** (easily decoded!). In production (like AWS EKS), always enable **KMS envelope encryption for Secrets** or sync from **AWS Secrets Manager**.',
          },
        ],
        exercise: {
          prompt:
            'Which Kubernetes Service type gives internal microservices a stable cluster-only DNS name without exposing them to the public internet?',
          options: ['ClusterIP', 'LoadBalancer', 'NodePort', 'ExternalIP'],
          answer: 'ClusterIP',
          explanation:
            '`ClusterIP` is the default internal-only Service type reachable only from inside the cluster.',
        },
        toolbox: [
          '`ClusterIP` = internal DNS; `LoadBalancer` = cloud external LB; `Ingress` = HTTP/HTTPS path & host routing.',
          'Use `ConfigMap` for normal settings and `Secret` (backed by KMS/Secrets Manager) for credentials.',
        ],
      },
      {
        id: 'k8s-rbac-network-policies',
        title: 'Kubernetes RBAC, ServiceAccounts & NetworkPolicies (Zero-Trust Pods)',
        subtitle: 'Locking down who can touch the API server and which Pods can talk to your database',
        readTimeMinutes: 9,
        storyHook:
          'By default in Kubernetes, **every Pod can talk to every other Pod** across namespaces—meaning if a public-facing frontend Pod gets compromised, an attacker can scan your internal Postgres database! Meanwhile, giving apps the `cluster-admin` role is like handing every intern the master key. Let’s lock both down with **RBAC** and **NetworkPolicies**.',
        sections: [
          {
            heading: '1. RBAC: ServiceAccount + Role + RoleBinding',
            body: [
              '**RBAC (Role-Based Access Control)** answers: *"Which identity (`ServiceAccount` or user) can perform which verbs (`get`, `list`, `create`) on which resources (`pods`, `secrets`)?"*',
              '• **`Role` / `RoleBinding`**: Scoped to a **single namespace** (always prefer this for least privilege!).',
              '• **`ClusterRole` / `ClusterRoleBinding`**: Cluster-wide (use only for node/cluster tools like ingress controllers or monitoring agents).',
            ],
            codeBlocks: [
              {
                title: 'Least-Privilege ServiceAccount, Role & RoleBinding',
                language: 'text',
                code: `apiVersion: v1
kind: ServiceAccount
metadata:
  name: metrics-reader-sa
  namespace: prod
---
apiVersion: rbac.authorization.k8s.io/v1
kind: Role
metadata:
  name: pod-reader
  namespace: prod
rules:
  - apiGroups: [""]
    resources: ["pods"]
    verbs: ["get", "list", "watch"]
---
apiVersion: rbac.authorization.k8s.io/v1
kind: RoleBinding
metadata:
  name: bind-metrics-reader
  namespace: prod
subjects:
  - kind: ServiceAccount
    name: metrics-reader-sa
    namespace: prod
roleRef:
  kind: Role
  name: pod-reader
  apiGroup: rbac.authorization.k8s.io`,
                explanation:
                  'Attach `serviceAccountName: metrics-reader-sa` to your Deployment spec. Even if compromised, that Pod can only read Pods in `prod`—it cannot read `secrets` or touch other namespaces.',
              },
            ],
          },
          {
            heading: '2. NetworkPolicies: Firewall Rules Between Pods',
            body: [
              'A **`NetworkPolicy`** acts like an AWS Security Group at the Pod level. Once *any* NetworkPolicy selects a Pod, all traffic not explicitly allowed is **denied**!',
              'Note: Your cluster CNI plugin (Calico, Cilium, AWS VPC CNI with Network Policy enabled) must enforce NetworkPolicies.',
            ],
            codeBlocks: [
              {
                title: 'Allow Only `api` Pods to Reach `postgres` on Port 5432',
                language: 'text',
                code: `apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: allow-api-to-postgres
  namespace: prod
spec:
  podSelector:
    matchLabels:
      app: postgres
  policyTypes: ["Ingress"]
  ingress:
    - from:
        - podSelector:
            matchLabels:
              app: cloudops-api
      ports:
        - protocol: TCP
          port: 5432`,
                explanation:
                  'Now `frontend` or unknown Pods in `prod` are blocked from connecting to `postgres:5432`—only Pods labeled `app: cloudops-api` are allowed.',
              },
            ],
            callout: {
              type: 'cloud-bridge',
              title: 'Verify Permissions With `kubectl auth can-i`',
              text: 'Test RBAC without guessing: run `kubectl auth can-i list secrets --as=system:serviceaccount:prod:metrics-reader-sa -n prod` and confirm it returns `no`!',
            },
          },
        ],
        dumbQuestions: [
          {
            q: 'What is the difference between a `Role` and a `ClusterRole`?',
            a: 'A `Role` grants permissions inside **one specific namespace** (like `prod`). A `ClusterRole` grants permissions across **all namespaces** or cluster-level objects like `nodes` and `PersistentVolumes`.',
          },
        ],
        exercise: {
          prompt:
            'You want a Pod in namespace `payments` to read ConfigMaps in `payments` ONLY, with zero access to Secrets or other namespaces. Which RBAC objects do you create?',
          options: [
            'A ClusterRoleBinding to cluster-admin',
            'A ServiceAccount, a namespace-scoped Role (get/list configmaps), and a RoleBinding',
            'A NetworkPolicy allowing port 443',
            'An Ingress resource with TLS enabled',
          ],
          answer: 'A ServiceAccount, a namespace-scoped Role (get/list configmaps), and a RoleBinding',
          explanation:
            'A `Role` + `RoleBinding` in `payments` bound to a dedicated `ServiceAccount` enforces strict namespace-level least privilege.',
        },
        toolbox: [
          'Use `ServiceAccount` + `Role` + `RoleBinding` for namespace-scoped least-privilege RBAC.',
          'Test permissions anytime with `kubectl auth can-i <verb> <resource> --as=...`.',
          'Use `NetworkPolicy` to restrict Pod-to-Pod traffic (e.g., only `api` -> `postgres:5432`).',
        ],
      },
    ],
  },
  {
    id: 'k8s-mod4-resilience',
    track: 'k8s',
    numberLabel: 'Module 4 (Production)',
    title: 'Probes, Resource Limits, Autoscaling (HPA) & StatefulSets',
    tagline: 'Making Kubernetes clusters resilient under real production load',
    summary:
      'Configure Liveness/Readiness/Startup probes, CPU/Memory requests and limits, Horizontal Pod Autoscaler (HPA), and StatefulSets with PersistentVolumeClaims.',
    topics: [
      {
        id: 'k8s-probes-hpa-statefulsets',
        title: 'Step 4: Health Probes, Resource Limits, HPA & StatefulSets',
        subtitle: 'Zero dropped requests during startup, OOM prevention, and persistent databases',
        readTimeMinutes: 8,
        storyHook:
          'A Python worker takes 8 seconds to load ML models or database pools before it can serve requests. Without a **Readiness Probe**, Kubernetes sends user traffic immediately—causing 502 errors! And without **Memory Limits**, one leaky script can crash the whole node.',
        sections: [
          {
            heading: '1. The 3 Health Probes',
            body: [
              '• **`readinessProbe`:** *"Are you ready for traffic?"* If it fails, Kubernetes removes the Pod from the Service load balancer—**without** restarting it.',
              '• **`livenessProbe`:** *"Are you stuck/deadlocked?"* If it fails, Kubernetes **restarts** the container automatically.',
              '• **`startupProbe`:** Gives slow-starting legacy apps extra boot time before `livenessProbe` begins checking.',
            ],
          },
          {
            heading: '2. Requests, Limits, HPA & StatefulSets',
            body: [
              '• **`requests` vs. `limits`:** `requests` is the guaranteed minimum CPU/RAM the scheduler reserves; `limits` is the hard ceiling (`OOMKilled` if exceeded!).',
              '• **HPA (Horizontal Pod Autoscaler):** Automatically scales `replicas` from e.g. `2` up to `20` when average CPU crosses `70%`—and scales back down at night.',
              '• **`StatefulSet` + `PVC`:** Use **StatefulSets** (not Deployments) for databases/Kafka—gives each Pod a sticky name (`db-0`, `db-1`) and its own dedicated **PersistentVolumeClaim (PVC)**.',
            ],
            codeBlocks: [
              {
                title: 'Readiness/Liveness Probes & Resource Guardrails',
                language: 'text',
                code: `resources:
  requests:
    cpu: "250m"
    memory: "256Mi"
  limits:
    cpu: "500m"
    memory: "512Mi"
readinessProbe:
  httpGet:
    path: /health
    port: 8000
  initialDelaySeconds: 5
  periodSeconds: 5
livenessProbe:
  httpGet:
    path: /health
    port: 8000
  initialDelaySeconds: 15
  periodSeconds: 10`,
                explanation:
                  '`250m` means 0.25 of one CPU core (250 millicores). Always set `requests` and `limits` so HPA works and noisy neighbors can’t starve other Pods!',
              },
            ],
          },
        ],
        dumbQuestions: [
          {
            q: 'What does `OOMKilled` (Exit Code 137) mean on a Pod?',
            a: 'Out Of Memory Killed! Your container tried to use more RAM than its `resources.limits.memory` allowed, so the Linux kernel terminated it to protect the Node.',
          },
        ],
        exercise: {
          prompt:
            'A Pod is temporarily overloaded while warming a cache—you want Kubernetes to stop sending new HTTP traffic to it until it recovers, WITHOUT restarting the container. Which probe handles that?',
          options: ['readinessProbe', 'livenessProbe', 'startupProbe', 'StatefulSet'],
          answer: 'readinessProbe',
          explanation:
            '`readinessProbe` removes an unready Pod from Service endpoints without killing/restarting the container.',
        },
        toolbox: [
          '`readinessProbe` controls traffic routing; `livenessProbe` triggers container restarts.',
          'Always set `requests` and `limits` (`OOMKilled` = exceeded memory limit).',
          'Use `HPA` for auto-scaling stateless Deployments and `StatefulSet` + `PVC` for stateful databases.',
        ],
      },
      {
        id: 'k8s-jobs-cronjobs-init',
        title: 'Kubernetes Jobs, CronJobs & InitContainers for Batch & Data Workloads',
        subtitle: 'Running database migrations, nightly ETL pipelines, and run-to-completion tasks cleanly',
        readTimeMinutes: 8,
        storyHook:
          'A `Deployment` assumes your container should run **forever**—if a Python ETL script finishes and exits with `0`, a Deployment thinks it stopped unexpectedly and restarts it in an endless loop! For finite tasks, scheduled pipelines, and pre-boot DB migrations, Kubernetes gives you **`Job`**, **`CronJob`**, and **`initContainers`**.',
        sections: [
          {
            heading: '1. `Job` & `CronJob` (Run-to-Completion & Scheduled Batch)',
            body: [
              '• **`Job`**: Runs 1 or more Pods until they exit with code `0` (`Completed`), then stops cleanly. Great for one-off backfills, data exports, or schema migrations.',
              '• **`CronJob`**: Creates a `Job` on a 5-field cron schedule (e.g., `0 2 * * *`). Always set **`concurrencyPolicy: Forbid`** if overlapping runs would corrupt data!',
              '• **Key safety knobs**: `backoffLimit` (max retries on failure), `activeDeadlineSeconds` (kill hung jobs), and `ttlSecondsAfterFinished` (auto-clean old `Completed` Pods).',
            ],
            codeBlocks: [
              {
                title: 'Production ETL CronJob Manifest',
                language: 'text',
                code: `apiVersion: batch/v1
kind: CronJob
metadata:
  name: nightly-warehouse-etl
spec:
  schedule: "0 2 * * *"
  concurrencyPolicy: Forbid
  successfulJobsHistoryLimit: 3
  failedJobsHistoryLimit: 3
  jobTemplate:
    spec:
      backoffLimit: 2
      activeDeadlineSeconds: 1800
      template:
        spec:
          restartPolicy: OnFailure
          containers:
            - name: etl
              image: 123456789012.dkr.ecr.us-east-1.amazonaws.com/etl:v1.2.0
              command: ["python", "run_etl.py"]`,
                explanation:
                  '`concurrencyPolicy: Forbid` skips the next 2:00 AM trigger if yesterday’s ETL is still running, and `activeDeadlineSeconds: 1800` terminates any stuck job after 30 minutes.',
              },
            ],
          },
          {
            heading: '2. `initContainers`: Gatekeepers Before Your App Starts',
            body: [
              'An **`initContainer`** runs *before* the main app container in a Pod—and the main container will **not start** until every `initContainer` exits `0` in order.',
              'Use `initContainers` to wait for Postgres/Redis readiness or run Alembic/Flyway migrations before the API server boots.',
            ],
            codeBlocks: [
              {
                title: 'Waiting for Postgres With an `initContainer`',
                language: 'text',
                code: `initContainers:
  - name: wait-for-db
    image: busybox:1.36
    command: ["sh", "-c", "until nc -z postgres-svc 5432; do echo waiting for db; sleep 2; done"]
containers:
  - name: cloudops-api
    image: cloudops-api:v2.0.0`,
                explanation:
                  'Instead of crashing and entering `CrashLoopBackOff` while the database boots, the Pod cleanly waits in `Init:0/1` until `postgres-svc:5432` accepts connections.',
              },
            ],
            callout: {
              type: 'watch-out',
              title: 'Jobs Require `restartPolicy: Never` or `OnFailure`',
              text: 'Unlike Deployments (which require `restartPolicy: Always`), a `Job` or `CronJob` will be rejected by `kube-apiserver` unless `restartPolicy` is set to `OnFailure` or `Never`.',
            },
          },
        ],
        dumbQuestions: [
          {
            q: 'When should I use a `Job` instead of a `Deployment`?',
            a: 'Use a **Deployment** for long-running services (web APIs, workers listening to queues forever). Use a **Job** for tasks that have a clear finish line (ETL batch, DB migration, report generation) and should exit `0` when done.',
          },
        ],
        exercise: {
          prompt:
            'You schedule a nightly Kubernetes `CronJob` for a 45-minute data pipeline, and you must ensure a new run NEVER starts while the previous run is still executing. Which field prevents overlap?',
          options: [
            'concurrencyPolicy: Forbid',
            'restartPolicy: Always',
            'backoffLimit: 0',
            'replicas: 1',
          ],
          answer: 'concurrencyPolicy: Forbid',
          explanation:
            '`concurrencyPolicy: Forbid` tells the CronJob controller to skip the scheduled run if an earlier Job from the same CronJob is still active.',
        },
        toolbox: [
          'Use `Job` for run-to-completion tasks and `CronJob` for scheduled batch pipelines (`concurrencyPolicy: Forbid`).',
          'Set `backoffLimit`, `activeDeadlineSeconds`, and `restartPolicy: OnFailure` on Jobs.',
          'Use `initContainers` to wait for dependencies or run pre-flight setup before the main container starts.',
        ],
      },
    ],
  },
  {
    id: 'k8s-mod5-cicd-terraform',
    track: 'k8s',
    numberLabel: 'Module 5 (CI/CD & IaC)',
    title: 'CI/CD With GitHub Actions & Infrastructure as Code (Terraform)',
    tagline: 'Automating tests, Docker builds, cloud infra, and production deployments',
    summary:
      'Put everything together: build an automated GitHub Actions CI/CD pipeline (lint -> test -> Docker -> ECR -> deploy) and provision cloud infrastructure reproducibly with Terraform.',
    topics: [
      {
        id: 'cicd-github-actions-terraform',
        title: 'Step 5: End-to-End GitHub Actions CI/CD & Terraform Basics',
        subtitle: 'Zero-manual-click deployments from `git push` to production',
        readTimeMinutes: 9,
        storyHook:
          'You’ve mastered Linux, Python, SQL, AWS, Docker, and Kubernetes. In real CloudOps teams, nobody runs `docker build` or clicks AWS Console buttons by hand—every `git push` triggers an automated **CI/CD pipeline**, and every cloud resource lives in **Terraform** code!',
        sections: [
          {
            heading: '1. GitHub Actions CI/CD Pipeline',
            body: [
              '**Real-life analogy:** Think of CI/CD like an **automated car factory inspection line**: **CI (Continuous Integration)** runs lint + unit tests on every pull request so broken code never merges; **CD (Continuous Deployment)** builds the Docker image, pushes to AWS ECR, and updates ECS/Kubernetes automatically!',
            ],
            codeBlocks: [
              {
                title: '.github/workflows/deploy.yml (CI + Docker + Cloud Deploy)',
                language: 'text',
                code: `name: Build Test and Deploy
on:
  push:
    branches: [main]

jobs:
  ci-cd:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-python@v5
        with:
          python-version: "3.12"
      - run: pip install -r requirements.txt && pytest
      - name: Build and push Docker image
        run: |
          docker build -t cloudops-api:\${{ github.sha }} .
          # docker push <ecr-repo>:\${{ github.sha }}`,
                explanation:
                  'Using `${{ github.sha }}` tags every build with the exact Git commit hash—giving 100% traceability from production container back to code!',
              },
            ],
          },
          {
            heading: '2. Infrastructure as Code With Terraform',
            body: [
              '**Real-life analogy:** Instead of manually clicking 40 menus in AWS Console (and forgetting a setting in Staging), **Terraform** lets you write your S3 buckets, VPCs, RDS databases, and EKS clusters as version-controlled `.tf` files!',
              '• **Core Workflow:** `terraform init` (download AWS provider) -> `terraform plan` (dry-run preview of what will be created/changed) -> `terraform apply` (provision resources).',
              '• **Remote State:** Always store `terraform.tfstate` in an encrypted **S3 bucket** with state locking (so two teammates don’t overwrite each other’s changes at the same time!).',
            ],
            codeBlocks: [
              {
                title: 'main.tf — Provisioning an Encrypted S3 Data Lake Bucket',
                language: 'text',
                code: `provider "aws" {
  region = "us-east-1"
}

resource "aws_s3_bucket" "datalake_raw" {
  bucket = "cloudopssolution-datalake-raw"
}

resource "aws_s3_bucket_public_access_block" "block_public" {
  bucket                  = aws_s3_bucket.datalake_raw.id
  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}`,
                explanation:
                  'Run `terraform plan` to review exact changes safely before `terraform apply` touches live AWS infrastructure.',
              },
            ],
          },
        ],
        dumbQuestions: [
          {
            q: 'Why is `terraform plan` so important before `terraform apply`?',
            a: '`terraform plan` shows a color-coded diff (`+ create`, `~ update in-place`, `- destroy`) *before* touching AWS—catching accidental database replacements before they cause downtime!',
          },
        ],
        exercise: {
          prompt:
            'Which Terraform command previews exact infrastructure additions, modifications, or deletions without making any live cloud changes yet?',
          options: ['terraform plan', 'terraform apply', 'terraform destroy', 'terraform fmt'],
          answer: 'terraform plan',
          explanation:
            '`terraform plan` performs a dry-run comparison between your `.tf` files and current state.',
        },
        toolbox: [
          'GitHub Actions CI/CD automates testing, Docker builds (tagged by Git SHA), and cloud deploys on every push.',
          'Terraform workflow: `init` -> `plan` (preview!) -> `apply` with remote S3 state.',
        ],
      },
    ],
  },
];

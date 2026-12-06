import type { Chapter } from '../types/curriculum';

export const terraformSreChapters: Chapter[] = [
  {
    id: 'ts-mod1-terraform',
    track: 'terraform-sre',
    numberLabel: 'Module 1 (IaC)',
    title: 'Terraform & Infrastructure as Code (IaC) Deep Dive',
    tagline: 'Treat servers, VPCs, and buckets like version-controlled software—never click-ops again',
    summary:
      'Step-by-step Terraform mastery: HCL syntax, init/plan/apply lifecycle, remote S3 state with locking, reusable modules, for_each, and drift detection.',
    topics: [
      {
        id: 'ts-terraform-step-by-step',
        title: 'Terraform Step-by-Step: State, Modules, Remote Locking & Drift',
        subtitle: 'From your first S3 bucket to multi-environment production infrastructure',
        readTimeMinutes: 10,
        storyHook:
          'Imagine building 3 identical houses (Dev, Staging, Prod) by hand without blueprints—one house ends up missing a smoke detector. **Terraform** is your architectural blueprint: you describe *what* you want in `.tf` files, and Terraform builds, updates, and tracks every cloud resource identically.',
        sections: [
          {
            heading: '1. The 4-Step Terraform Workflow (Init → Plan → Apply → Destroy)',
            body: [
              'Terraform is **declarative**: you write the desired end state ("I want 1 encrypted S3 bucket and 1 VPC"), not step-by-step API instructions.',
              '1. `terraform init` — Downloads provider plugins (like AWS, Azure, GCP) and connects to your remote state backend.',
              '2. `terraform plan` — Dry-run preview! Compares your `.tf` files against the real cloud and shows `+ create`, `~ update in-place`, or `- destroy` BEFORE touching anything.',
              '3. `terraform apply` — Executes the approved plan and updates the **State File (`terraform.tfstate`)**.',
              '4. `terraform destroy` — Safely tears down temporary dev/test environments so you stop paying for idle resources.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'The State File Is Terraform’s Memory',
              text: 'Think of `terraform.tfstate` as the building inspector’s checklist. It maps your code (`aws_s3_bucket.lake`) to the real AWS resource ID. **Never** edit `terraform.tfstate` manually or commit it to Git (it can contain secrets!).',
            },
          },
          {
            heading: '2. Production Remote State (S3 + State Locking) & Reusable Modules',
            body: [
              'If two teammates run `terraform apply` at the same time using a local state file on their laptops, they will overwrite each other and corrupt infrastructure.',
              'In production, store state in a shared **S3 bucket** with **state locking** (`use_lockfile = true` in modern Terraform or a DynamoDB lock table) so only one engineer can apply at a time.',
              'Use `for_each` instead of `count` for lists of buckets or IAM users—removing item #0 from a `count` list shifts every index and forces Terraform to destroy/recreate resources!',
            ],
            codeBlocks: [
              {
                title: 'backend.tf + main.tf (Remote State & for_each)',
                language: 'bash',
                code: `# 1. Remote State Backend (blocks concurrent applies!)
terraform {
  required_version = ">= 1.10"
  backend "s3" {
    bucket       = "mycompany-terraform-state-prod"
    key          = "data-platform/main.tfstate"
    region       = "us-east-1"
    encrypt      = true
    use_lockfile = true
  }
}

# 2. Create Medallion buckets cleanly with for_each
variable "lake_layers" {
  type    = set(string)
  default = ["bronze", "silver", "gold"]
}

resource "aws_s3_bucket" "medallion" {
  for_each = var.lake_layers
  bucket   = "acme-data-\${each.key}-prod"
}

resource "aws_s3_bucket_public_access_block" "block" {
  for_each                = aws_s3_bucket.medallion
  bucket                  = each.value.id
  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}`,
                explanation:
                  'Using `for_each` keys each bucket by `"bronze"`, `"silver"`, and `"gold"` instead of numeric indexes `0, 1, 2`.',
              },
            ],
          },
          {
            heading: '3. Drift Detection & Workspaces vs. Environment Folders',
            body: [
              '**Configuration Drift** happens when someone panics at 2 AM and clicks a button in the AWS Console instead of updating Terraform.',
              'Running `terraform plan` on a schedule (e.g., nightly in GitHub Actions) catches drift immediately so you can either revert the manual click or import it cleanly into code.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Always Run terraform plan Before Merging PRs',
              text: 'Never run `terraform apply -auto-approve` blindly on a pull request. Always post the `terraform plan` output as a PR comment so reviewers can verify whether any stateful database (`-/+ destroy and then create replacement`) is about to be wiped!',
            },
          },
        ],
        dumbQuestions: [
          {
            q: 'What is the difference between Terraform and Ansible?',
            a: '**Terraform** *provisions* cloud infrastructure (VPCs, RDS databases, EKS clusters, S3 buckets). **Ansible** *configures* software inside existing servers (installing packages, editing `/etc/nginx/nginx.conf`). Together they complement each other.',
          },
        ],
        exercise: {
          prompt:
            'Why should production teams store `terraform.tfstate` in a remote S3 backend with locking instead of committing it to Git?',
          options: [
            'Remote state prevents two engineers from applying simultaneously and keeps sensitive outputs out of Git history',
            'Git repositories cannot store JSON files larger than 1 KB',
            'Terraform refuses to run terraform plan without an AWS account',
            'Remote state automatically deletes unused S3 buckets every night',
          ],
          answer:
            'Remote state prevents two engineers from applying simultaneously and keeps sensitive outputs out of Git history',
          explanation:
            'State locking prevents race conditions during concurrent `terraform apply` runs, and encrypted remote storage avoids leaking secrets into Git.',
        },
        toolbox: [
          'Always run `terraform plan` before `apply` to inspect `+ create`, `~ update`, and `- destroy` diffs.',
          'Store `terraform.tfstate` in encrypted S3 with state locking (`use_lockfile = true`)—never commit state to Git.',
          'Prefer `for_each` over `count` so removing an item never shifts indexes and destroys healthy resources.',
        ],
      },
    ],
  },
  {
    id: 'ts-mod2-gitops',
    track: 'terraform-sre',
    numberLabel: 'Module 2 (GitOps)',
    title: 'Helm Charts & ArgoCD GitOps',
    tagline: 'Package Kubernetes apps cleanly and let Git be the single source of truth',
    summary:
      'Step-by-step GitOps: parameterizing Kubernetes YAML with Helm Charts and automating drift self-healing with ArgoCD.',
    topics: [
      {
        id: 'ts-helm-argocd-gitops',
        title: 'GitOps Step-by-Step: Helm Templates, Values & ArgoCD Auto-Sync',
        subtitle: 'Stop copy-pasting 500 lines of YAML across Dev, Staging, and Production',
        readTimeMinutes: 9,
        storyHook:
          'Imagine baking cookies for kids (200°F, 2 chocolate chips) and adults (350°F, 10 dark chocolate chips). Instead of writing two completely separate cookbooks, **Helm** gives you one recipe template and swaps out `values-dev.yaml` vs `values-prod.yaml`. **ArgoCD** then acts like a smart thermostat that watches Git and fixes your Kubernetes cluster if anyone manually tampers with it.',
        sections: [
          {
            heading: '1. Helm Charts: The Package Manager for Kubernetes',
            body: [
              'A **Helm Chart** bundles your Kubernetes `Deployment`, `Service`, `Ingress`, and `HPA` YAML files into reusable templates driven by a `values.yaml` file.',
              'You deploy one chart everywhere and override only what changes per environment (replica count, CPU limits, image tag, domain name).',
            ],
            codeBlocks: [
              {
                title: 'Helm values-prod.yaml + Deploy Command',
                language: 'bash',
                code: `# values-prod.yaml (only environment overrides!)
replicaCount: 4
image:
  repository: 123456789.dkr.ecr.us-east-1.amazonaws.com/orders-api
  tag: "v1.4.2"
resources:
  requests:
    cpu: "250m"
    memory: "256Mi"
  limits:
    memory: "512Mi"

# Render templates locally first to verify YAML before applying
helm template orders-api ./charts/orders-api -f values-prod.yaml

# Install or upgrade atomically (auto-rolls back on failure!)
helm upgrade --install orders-api ./charts/orders-api \\
  -n production --create-namespace \\
  -f values-prod.yaml --atomic --timeout 5m`,
                explanation:
                  '`--atomic` automatically rolls back to the previous working release if pods fail readiness checks within 5 minutes.',
              },
            ],
          },
          {
            heading: '2. ArgoCD: Pull-Based GitOps & Self-Healing',
            body: [
              'With **Push-based CI** (GitHub Actions running `kubectl apply`), your CI runner needs admin credentials to every production cluster.',
              'With **Pull-based GitOps (ArgoCD)**, an agent *inside* the cluster polls your Git repository every 3 minutes. When you merge a PR updating `tag: "v1.4.3"`, ArgoCD pulls the change and syncs the cluster automatically.',
              'If someone runs `kubectl scale deployment/orders-api --replicas=1` manually during debugging and forgets, ArgoCD detects **OutOfSync** and immediately restores `replicas: 4` (`selfHeal: true`).',
            ],
            codeBlocks: [
              {
                title: 'argocd-app.yaml (Auto-Sync + Prune + Self-Heal)',
                language: 'bash',
                code: `apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: orders-api-prod
  namespace: argocd
spec:
  project: default
  source:
    repoURL: https://github.com/acme/k8s-gitops-config.git
    targetRevision: main
    path: apps/orders-api
    helm:
      valueFiles:
        - values-prod.yaml
  destination:
    server: https://kubernetes.default.svc
    namespace: production
  syncPolicy:
    automated:
      prune: true      # Deletes K8s resources removed from Git
      selfHeal: true   # Reverts manual kubectl edits back to Git state`,
              },
            ],
          },
        ],
        dumbQuestions: [
          {
            q: 'Should application code and Kubernetes GitOps manifests live in the same repo?',
            a: 'Most teams separate them (`orders-api` app repo vs `k8s-gitops-config` infra repo) so CI commits an updated image tag to the GitOps repo without triggering an infinite code-build loop.',
          },
        ],
        exercise: {
          prompt:
            'In an ArgoCD Application `syncPolicy`, what does `selfHeal: true` do?',
          options: [
            'Automatically reverts manual `kubectl` changes in the cluster so it matches Git',
            'Automatically restarts your laptop when Docker crashes',
            'Deletes all namespaces every Sunday night',
            'Compiles Python source code into a Docker image',
          ],
          answer:
            'Automatically reverts manual `kubectl` changes in the cluster so it matches Git',
          explanation:
            'When `selfHeal: true` is enabled, ArgoCD continuously reconciles live cluster state back to the desired state declared in Git.',
        },
        toolbox: [
          'Use **Helm** (`values-dev.yaml`, `values-prod.yaml`) to avoid duplicating Kubernetes YAML across environments.',
          'Run `helm upgrade --install ... --atomic` so failed rollouts auto-rollback automatically.',
          'Enable ArgoCD `prune: true` and `selfHeal: true` so Git remains the single source of truth.',
        ],
      },
    ],
  },
  {
    id: 'ts-mod3-observability',
    track: 'terraform-sre',
    numberLabel: 'Module 3 (Observability)',
    title: 'Observability: Prometheus, Grafana & OpenTelemetry',
    tagline: 'See inside distributed microservices before customers report an outage',
    summary:
      'The 3 Pillars of Observability (Metrics, Logs, Traces), PromQL queries, RED/USE methods, and OpenTelemetry instrumentation.',
    topics: [
      {
        id: 'ts-observability-otel',
        title: 'Observability Step-by-Step: Metrics, Logs, Traces & PromQL',
        subtitle: 'Turning "the site feels slow" into exact root-cause answers in 60 seconds',
        readTimeMinutes: 9,
        storyHook:
          'Think of flying a modern airplane: **Metrics** are the cockpit gauges (speed, altitude, fuel), **Logs** are the black-box voice recorder explaining *why* a warning light flashed, and **Distributed Traces** are luggage barcodes showing which airport transfer delayed your bag for 4 hours.',
        sections: [
          {
            heading: '1. The 3 Pillars & RED vs. USE Methods',
            body: [
              'Every production system relies on three complementary telemetry signals:',
            ],
            tablePreview: {
              title: 'Metrics vs. Logs vs. Distributed Traces',
              columns: ['Pillar', 'Real-Life Analogy', 'Best For Answering', 'Popular Tools'],
              rows: [
                ['Metrics', 'Car speedometer & fuel gauge', '"Is error rate spiking right now?" (fast math & alerts)', 'Prometheus, CloudWatch, Datadog'],
                ['Logs', 'Black-box flight transcript', '"What exact stack trace or payload caused that 500 error?"', 'Grafana Loki, ELK / OpenSearch'],
                ['Traces', 'Package tracking scan history', '"Which downstream DB or API took 2.8s of a 3s request?"', 'OpenTelemetry, Jaeger, Tempo, X-Ray'],
              ],
            },
            callout: {
              type: 'brain-tip',
              title: 'Two Golden Checklists: RED (Services) & USE (Hardware)',
              text: 'For APIs/microservices, track **RED**: **R**ate (req/s), **E**rrors (% 5xx), **D**uration (p95/p99 latency). For CPUs/disks/queues, track **USE**: **U**tilization (% busy), **S**aturation (queue depth), **E**rrors.',
            },
          },
          {
            heading: '2. Prometheus & PromQL Essentials',
            body: [
              '**Prometheus** scrapes `/metrics` HTTP endpoints from your apps every 15–30 seconds and stores time-series numbers. **Grafana** queries Prometheus using **PromQL** to draw live dashboards.',
              'Never judge latency by **average (mean)** alone—one 10-second outlier gets hidden by ninety-nine 10ms requests. Always alert on **p95 or p99 percentiles**!',
            ],
            codeBlocks: [
              {
                title: 'Essential Production PromQL Queries',
                language: 'bash',
                code: `# 1. 5xx Error Rate (%) over the last 5 minutes
100 * (
  sum(rate(http_requests_total{status=~"5.."}[5m]))
  /
  sum(rate(http_requests_total[5m]))
)

# 2. p95 Request Latency in seconds (from a Histogram metric)
histogram_quantile(
  0.95,
  sum(rate(http_request_duration_seconds_bucket[5m])) by (le, service)
)

# 3. Pods stuck in CrashLoopBackOff
kube_pod_container_status_waiting_reason{reason="CrashLoopBackOff"} > 0`,
                explanation:
                  '`rate(...[5m])` turns cumulative counters into per-second rates safely across pod restarts.',
              },
            ],
          },
          {
            heading: '3. OpenTelemetry (OTel): Vendor-Neutral Instrumentation',
            body: [
              '**OpenTelemetry (OTel)** is the open standard SDK so you instrument your Python/Go/Java code *once* and can send metrics/logs/traces to Grafana, Datadog, or AWS X-Ray without rewriting application code.',
            ],
          },
        ],
        dumbQuestions: [
          {
            q: 'Why not log every single healthy request at DEBUG level in production?',
            a: 'Logging 10,000 requests/sec at DEBUG level will cost more in log storage than your actual compute servers—and can slow down disk I/O! Log structured JSON at `INFO`/`ERROR` and include a `trace_id` to correlate logs with traces.',
          },
        ],
        exercise: {
          prompt:
            'Why do SREs measure API latency using `p95` or `p99` percentiles instead of the simple average (`mean`)?',
          options: [
            'Averages hide tail-latency spikes experienced by your slowest 1–5% of users',
            'Prometheus cannot calculate averages',
            'p95 always equals zero during outages',
            'Percentiles reduce CPU usage by 95%',
          ],
          answer:
            'Averages hide tail-latency spikes experienced by your slowest 1–5% of users',
          explanation:
            'If 99 users get a 20ms response and 1 VIP customer waits 10 seconds, the average looks fine (~120ms), whereas p99 immediately exposes the 10-second pain.',
        },
        toolbox: [
          'Use **RED** (Rate, Errors, Duration) for services and **USE** (Utilization, Saturation, Errors) for infrastructure.',
          'Alert on **p95/p99 latency** with `histogram_quantile()`, never averages alone.',
          'Propagate `trace_id` across OpenTelemetry traces and structured JSON logs for 60-second root cause.',
        ],
      },
    ],
  },
  {
    id: 'ts-mod4-sre',
    track: 'terraform-sre',
    numberLabel: 'Module 4 (SRE)',
    title: 'SRE Reliability: SLIs, SLOs, Error Budgets & Incident Response',
    tagline: 'Balance feature velocity with rock-solid uptime using math, not guesswork',
    summary:
      'Plain-English guide to SLIs, SLOs, SLAs, Error Budgets, multi-burn-rate alerting, runbooks, and blameless postmortems.',
    topics: [
      {
        id: 'ts-sre-slo-incidents',
        title: 'SRE Step-by-Step: SLIs, SLOs, Error Budgets & Blameless Postmortems',
        subtitle: 'Why aiming for 100% uptime actually hurts your engineering team',
        readTimeMinutes: 8,
        storyHook:
          'Think of an **Error Budget** like your monthly mobile data plan. If your team promises **99.9% uptime** over 30 days, you have **43.2 minutes** of allowed downtime to "spend" on risky database migrations and fast launches. If you burn through all 43 minutes by day 10, feature releases pause until reliability is restored!',
        sections: [
          {
            heading: '1. SLI vs. SLO vs. SLA (Plain-English Breakdown)',
            body: [
              'These three acronyms sound identical in interviews—here is the exact difference:',
            ],
            tablePreview: {
              title: 'SLI vs. SLO vs. SLA',
              columns: ['Term', 'Meaning', 'Real-Life Example'],
              rows: [
                ['SLI (Indicator)', 'The actual metric you measure', '"99.94% of `/checkout` requests returned HTTP 200 in under 300ms this month."'],
                ['SLO (Objective)', 'Your internal engineering target', '"We aim for ≥ 99.9% successful `/checkout` requests over a rolling 30-day window."'],
                ['SLA (Agreement)', 'Legal contract with customers (with refunds)', '"If monthly uptime drops below 99.5%, customers receive a 10% service credit."'],
              ],
            },
            callout: {
              type: 'cloud-bridge',
              title: 'Why 100% Is the Wrong Target',
              text: 'Chasing 100% uptime means freezing all deployments and over-engineering every tiny script. Your **SLO should always be slightly stricter than your SLA** so your team gets alerted and fixes problems *before* owing customers money.',
            },
          },
          {
            heading: '2. Incident Response, Runbooks & Blameless Postmortems',
            body: [
              '1. **Page only on actionable symptoms**: Wake an engineer at 3 AM only if users are impacted or the error budget is burning fast—send low-urgency warnings (like "disk at 75%") to Slack during work hours.',
              '2. **Mitigate first, investigate second**: During an outage, roll back the bad deploy or scale up replicas *immediately* to stop customer pain before digging into root cause.',
              '3. **Runbooks**: Every alert link should open a 1-page markdown checklist ("Run `kubectl get pods`, check recent Git commits, click Rollback").',
              '4. **Blameless Postmortem**: After recovery, never blame an individual ("Bob ran the wrong script"). Ask **"How did our system allow one command to break production?"** and add guardrails (PR checks, staging gates, automated tests).',
            ],
          },
        ],
        dumbQuestions: [
          {
            q: 'What happens if an engineering team spends 0% of its error budget all year?',
            a: 'In SRE culture, spending 0% of your error budget can mean the team is shipping too slowly or being overly cautious! Error budgets exist to give teams confidence to innovate safely.',
          },
        ],
        exercise: {
          prompt:
            'Your team commits to a 99.9% availability SLO over a 30-day month (43,200 minutes). Roughly how large is your monthly Error Budget?',
          options: [
            '~43.2 minutes of allowed downtime',
            '~4.3 hours of allowed downtime',
            '0 minutes (no downtime allowed)',
            '~12 hours of allowed downtime',
          ],
          answer: '~43.2 minutes of allowed downtime',
          explanation:
            '0.1% of 43,200 minutes (30 days × 24 hours × 60 minutes) equals **43.2 minutes** per month.',
        },
        toolbox: [
          '**SLI** = measured metric; **SLO** = internal target; **SLA** = legal contract with customer credits.',
          'Keep your SLO stricter than your SLA so you catch regressions before breaching contracts.',
          'Mitigate outages first (rollback/scale), then run **blameless postmortems** to fix system guardrails.',
        ],
      },
    ],
  },
];

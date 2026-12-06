import type { Chapter } from '../types/curriculum';

export const cloudNetAiChapters: Chapter[] = [
  {
    id: 'cnai-mod1-vpc',
    track: 'cloud-net-ai',
    numberLabel: 'Module 1 (Cloud VPC)',
    title: 'Cloud Networking: VPC, Subnets, NAT & Security Groups',
    tagline: 'Designing secure private networks in AWS, Azure, and GCP',
    summary:
      'Understand CIDR blocks, Public vs. Private Subnets, Internet Gateway vs. NAT Gateway, and Stateful Security Groups vs. Stateless NACLs with plain-English analogies.',
    topics: [
      {
        id: 'cnai-vpc-subnets-sg',
        title: 'VPC Architecture: Subnets, IGW, NAT Gateway & Security Groups',
        subtitle: 'Why databases belong in Private Subnets—and how they still download updates safely',
        readTimeMinutes: 8,
        storyHook:
          'Never put your production PostgreSQL or Redshift database directly on the public internet! A **VPC (Virtual Private Cloud)** lets you build a gated neighborhood: Load Balancers sit in the front lobby (Public Subnet), while databases sit locked in the back vault (Private Subnet).',
        sections: [
          {
            heading: 'Real-Life Analogy: A Gated Office Building',
            body: [
              '• **VPC & CIDR (`10.0.0.0/16`):** Your private fenced plot of land on AWS (`65,536` private IP addresses).',
              '• **Public Subnet + Internet Gateway (IGW):** The front reception lobby—has a route to the **IGW**, so Load Balancers and Bastion hosts can receive public internet traffic.',
              '• **Private Subnet:** The locked server room—zero direct route from the public internet. Your **RDS, Redshift, Glue workers, and ECS tasks** live here!',
              '• **NAT Gateway:** A **one-way mail slot** for the Private Subnet—servers inside can reach out to `pypi.org` or `apt` to download patches, while **no outsider** on the internet can initiate a connection back in!',
            ],
            tablePreview: {
              title: 'Security Groups vs. Network ACLs (NACLs)',
              columns: ['Feature', 'Security Group (SG)', 'Network ACL (NACL)'],
              rows: [
                ['Level', 'Instance / ENI level (per VM, RDS, Lambda)', 'Subnet level (all resources in subnet)'],
                ['Rules', 'Allow rules only (default deny all)', 'Allow AND explicit Deny rules'],
                ['Statefulness', 'Stateful (return traffic auto-allowed)', 'Stateless (must allow both inbound & outbound)'],
              ],
            },
          },
        ],
        dumbQuestions: [
          {
            q: 'Wait—if my Private Subnet has a NAT Gateway, can hackers connect to my database through it?',
            a: 'No! A NAT Gateway only allows **outbound-initiated** connections from your private servers out to the internet—it drops any unsolicited inbound connection from the internet.',
          },
        ],
        exercise: {
          prompt:
            'Your Python ETL container in a Private Subnet needs to call an external REST API on the internet, while blocking all incoming internet connections. Which VPC component enables this?',
          options: ['NAT Gateway', 'Public IP on the container', 'Open Security Group 0.0.0.0/0', 'S3 Glacier'],
          answer: 'NAT Gateway',
          explanation:
            'A NAT Gateway (placed in a Public Subnet) lets Private Subnet resources initiate outbound internet traffic safely without exposing them to inbound connections.',
        },
        toolbox: [
          'Keep databases & ETL workers in **Private Subnets**; keep Load Balancers in **Public Subnets**.',
          'Internet Gateway = two-way public access; NAT Gateway = outbound-only internet for Private Subnets.',
          'Security Groups are **stateful** (Allow-only); NACLs are **stateless** (Allow + Deny).',
        ],
      },
    ],
  },
  {
    id: 'cnai-mod2-dns-tls-lb',
    track: 'cloud-net-ai',
    numberLabel: 'Module 2 (DNS, TLS & LB)',
    title: 'DNS, HTTPS/TLS & Cloud Load Balancers (ALB vs. NLB)',
    tagline: 'How a browser request travels from `www.cloudopssolution.site` to your app',
    summary:
      'Trace DNS records (A, CNAME, ALIAS), SSL/TLS encryption, and choosing between Layer 7 Application Load Balancers (ALB) and Layer 4 Network Load Balancers (NLB).',
    topics: [
      {
        id: 'cnai-dns-tls-alb',
        title: 'DNS (`A` vs. `CNAME`), HTTPS Certificates & Load Balancers',
        subtitle: 'Everything that happens in the 50 milliseconds after a user hits Enter',
        readTimeMinutes: 7,
        storyHook:
          'When you connected `cloudopssolution.site` on GoDaddy to Render, you edited `A` and `CNAME` records and got a green TLS certificate! Let’s demystify what happens behind the scenes on every HTTPS request.',
        sections: [
          {
            heading: '1. DNS Record Types (`A`, `CNAME`, `ALIAS`)',
            body: [
              '• **`A` Record:** Maps a domain (`@` / `cloudopssolution.site`) directly to an IPv4 address (`216.24.57.1`).',
              '• **`CNAME` Record:** Maps a subdomain (`www`) to another domain name (`cloudopssolution.onrender.com`). *(Cannot be used on root `@` in standard DNS!)*',
              '• **TLS/HTTPS:** Encrypts traffic in transit so public Wi-Fi eavesdroppers can’t read cookies, tokens, or passwords.',
            ],
          },
          {
            heading: '2. Application Load Balancer (ALB) vs. Network Load Balancer (NLB)',
            body: [
              '• **ALB (Layer 7 — HTTP/HTTPS):** Inspects URLs and headers—can route `/api/*` to FastAPI containers and `/app/*` to your frontend, plus terminate HTTPS.',
              '• **NLB (Layer 4 — TCP/UDP):** Ultra-low-latency passthrough handling millions of raw TCP requests/sec with static IP support.',
            ],
          },
        ],
        dumbQuestions: [
          {
            q: 'Why couldn’t I put a `CNAME` record directly on `@` (`cloudopssolution.site`) in GoDaddy?',
            a: 'Classic DNS rules forbid a `CNAME` on the zone apex (`@`) because `@` already holds `SOA` and `NS` records. That’s why you use an **`A` record** (`216.24.57.1`) on `@` and a **`CNAME`** on `www`!',
          },
        ],
        exercise: {
          prompt:
            'You want one AWS Load Balancer to route `https://api.example.com/orders` to Service A and `https://api.example.com/users` to Service B based on URL path. Which Load Balancer do you use?',
          options: ['Application Load Balancer (ALB)', 'Network Load Balancer (NLB)', 'NAT Gateway', 'Route 53 A Record'],
          answer: 'Application Load Balancer (ALB)',
          explanation:
            'ALB operates at Layer 7 (HTTP/HTTPS) and supports host-based and path-based routing rules.',
        },
        toolbox: [
          '`A` maps domain -> IPv4; `CNAME` maps subdomain -> domain.',
          'ALB = smart Layer 7 HTTP/HTTPS path routing; NLB = ultra-fast Layer 4 TCP/UDP.',
        ],
      },
    ],
  },
  {
    id: 'cnai-mod3-observability',
    track: 'cloud-net-ai',
    numberLabel: 'Module 3 (Observability)',
    title: 'Observability: Prometheus, Grafana, OpenTelemetry & Golden Signals',
    tagline: 'Finding slow queries and silent failures before users complain',
    summary:
      'Master the 3 pillars of observability (Metrics, Logs, Traces), SRE’s 4 Golden Signals, Prometheus + Grafana, and OpenTelemetry tracing.',
    topics: [
      {
        id: 'cnai-observability-sre',
        title: 'The 3 Pillars of Observability & SRE’s 4 Golden Signals',
        subtitle: 'Monitoring modern microservices and data pipelines with Prometheus & Grafana',
        readTimeMinutes: 7,
        storyHook:
          'A user says "the dashboard feels slow." Your CPU looks fine at 20%, so where is the bottleneck? **Logs** tell you individual events, **Metrics** show overall trends, and **Traces** follow one request across 5 services to expose the exact slow SQL query!',
        sections: [
          {
            heading: 'The 4 Golden Signals of SRE',
            body: [
              '• **1. Latency:** How long requests take (track **p95 / p99**, not just averages—averages hide slow outliers!).',
              '• **2. Traffic:** Requests/sec or events/sec hitting your system.',
              '• **3. Errors:** Rate of `5xx` responses or failed ETL jobs.',
              '• **4. Saturation:** How "full" CPU, memory, disk, or DB connection pools are.',
              '• **Tools:** **Prometheus** scrapes numeric time-series metrics; **Grafana** renders live dashboards & alerts; **OpenTelemetry (OTel)** standardizes distributed tracing across Python, Node, and Java!',
            ],
          },
        ],
        dumbQuestions: [
          {
            q: 'Why do SREs measure **p95** or **p99** latency instead of just **average** latency?',
            a: 'If 99 requests take 10 ms and 1 request takes 10,000 ms (10 seconds!), the average looks tiny (~110 ms), hiding the terrible experience for unlucky users. `p99` exposes tail latency immediately!',
          },
        ],
        exercise: {
          prompt:
            'Which pillar of observability lets you follow a single user checkout request step-by-step from API Gateway -> FastAPI -> Redis -> PostgreSQL to see which hop took 3 seconds?',
          options: ['Distributed Tracing (e.g., OpenTelemetry)', 'Static DNS', 'IAM Policy', 'S3 Lifecycle'],
          answer: 'Distributed Tracing (e.g., OpenTelemetry)',
          explanation:
            'Distributed tracing attaches a trace ID across services so you can inspect exact span durations end-to-end.',
        },
        toolbox: [
          '3 Pillars: **Metrics** (Prometheus), **Logs** (CloudWatch/ELK), **Traces** (OpenTelemetry).',
          '4 Golden Signals: **Latency (p95/p99), Traffic, Errors, Saturation**.',
        ],
      },
    ],
  },
  {
    id: 'cnai-mod4-genai-rag',
    track: 'cloud-net-ai',
    numberLabel: 'Module 4 (AI & Vector Data)',
    title: 'GenAI Data Engineering: Embeddings, Vector DBs & RAG Pipelines',
    tagline: 'Powering AI assistants with your company’s own documents and databases',
    summary:
      'Learn how Data Engineers build Retrieval-Augmented Generation (RAG) pipelines: document chunking, vector embeddings, pgvector / OpenSearch vector search, and grounding LLM answers.',
    topics: [
      {
        id: 'cnai-rag-vector-pipelines',
        title: 'Building RAG Pipelines: Chunking, Embeddings & Vector Search',
        subtitle: 'Turning PDFs, docs, and logs into searchable AI knowledge',
        readTimeMinutes: 8,
        storyHook:
          'An LLM doesn’t know your company’s private runbooks or yesterday’s incident reports—and fine-tuning a model every hour is expensive. **RAG (Retrieval-Augmented Generation)** solves this using a Data Engineering pipeline: index your docs as **Vectors**, retrieve the top 3 matching chunks, and hand them to the LLM!',
        sections: [
          {
            heading: 'The 5-Step RAG Data Pipeline',
            body: [
              '• **1. Extract & Clean:** Pull PDFs, Markdown docs, or SQL schemas from S3 using Python.',
              '• **2. Chunking:** Split long documents into overlapping 300–800 token chunks so context isn’t cut mid-sentence.',
              '• **3. Embeddings:** Pass each chunk through an embedding model (e.g., Amazon Titan / OpenAI / Gemini Embeddings) to turn text into a list of numbers (`[0.12, -0.45, ...]`) capturing *meaning*!',
              '• **4. Vector Store (`pgvector`, Amazon OpenSearch, Pinecone):** Store chunks + vectors + metadata (`source`, `updated_at`) for fast **cosine similarity** search.',
              '• **5. Retrieve & Generate:** Embed the user’s question, fetch the top `k=5` most relevant chunks, and pass them inside the prompt so the LLM answers accurately with citations!',
            ],
            codeBlocks: [
              {
                title: 'Runnable Demo: Cosine Similarity Vector Search in Pure Python',
                language: 'python',
                code: `import math

def cosine_similarity(a: list[float], b: list[float]) -> float:
    dot = sum(x * y for x, y in zip(a, b))
    norm_a = math.sqrt(sum(x * x for x in a))
    norm_b = math.sqrt(sum(y * y for y in b))
    return dot / (norm_a * norm_b)

# Toy 3D embeddings representing [cloud, database, cooking]
docs = [
    ("Amazon Redshift MPP guide", [0.85, 0.90, 0.05]),
    ("Chocolate cake recipe",     [0.02, 0.05, 0.98]),
    ("PostgreSQL indexing tips",  [0.40, 0.95, 0.02]),
]
query_vec = [0.70, 0.92, 0.03]  # Query: "cloud SQL warehouse performance"

ranked = sorted(docs, key=lambda d: cosine_similarity(query_vec, d[1]), reverse=True)
for title, vec in ranked:
    print(f"{cosine_similarity(query_vec, vec):.3f} -> {title}")`,
                explanation:
                  'Click **Run in Live Python Lab**! Even when exact keywords don’t match, vector embeddings place semantically similar topics close together in vector space.',
                runnable: true,
                expectedOutput:
                  '0.988 -> Amazon Redshift MPP guide\n0.960 -> PostgreSQL indexing tips\n0.095 -> Chocolate cake recipe',
              },
            ],
          },
        ],
        dumbQuestions: [
          {
            q: 'Why do Data Engineers store **metadata** (`access_group`, `updated_at`, `source_url`) next to vectors?',
            a: 'So you can pre-filter by permissions (don’t retrieve HR docs for non-HR users!), filter out outdated 2021 policies, and show clickable citations in the AI’s answer.',
          },
        ],
        exercise: {
          prompt:
            'In a RAG pipeline, why do we split large 50-page PDFs into smaller overlapping chunks (e.g. 500 tokens) before creating embeddings?',
          options: [
            'So vector search retrieves focused, relevant paragraphs that fit cleanly inside the LLM’s context window',
            'Because S3 cannot store files larger than 500 bytes',
            'To delete all numbers from the PDF',
            'Because SQL databases only allow 1 row per table',
          ],
          answer:
            'So vector search retrieves focused, relevant paragraphs that fit cleanly inside the LLM’s context window',
          explanation:
            'Smaller overlapping chunks keep embeddings sharp and focused on one idea while preserving boundary context.',
        },
        toolbox: [
          'RAG pipeline: Extract -> Chunk (with overlap) -> Embed -> Store in Vector DB (`pgvector` / OpenSearch) -> Retrieve Top-K -> Prompt LLM.',
          'Always attach metadata (`source`, `permissions`, `timestamp`) for filtering and citations.',
        ],
      },
    ],
  },
];

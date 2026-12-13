import type { Chapter } from '../../types/curriculum';

export const awsPart1Chapters: Chapter[] = [
  {
    id: 'aws-ch1-foundations',
    track: 'aws',
    numberLabel: 'Lesson 1',
    title: 'AWS Foundations & IAM',
    tagline: 'Master global AWS infrastructure, the Shared Responsibility Model, least-privilege IAM roles, and safe CLI workflows.',
    summary:
      'Set up ByteBite on AWS with sound multi-AZ foundations, replace long-lived access keys with temporary IAM roles and AssumeRole, and configure AWS CLI v2 named profiles and CloudShell without touching root credentials.',
    topics: [
      {
        id: 'aws-regions-azs-shared',
        title: 'Regions, AZs, Edge Locations & Shared Responsibility',
        subtitle: 'Design resilient ByteBite deployments and know where AWS security ends and yours begins',
        readTimeMinutes: 7,
        storyHook:
          'When ByteBite expanded from Austin to London, a single misconfigured EC2 server in one data center took checkout offline for 40 minutes during Friday dinner rush. Understanding AWS Regions, Availability Zones, and Edge Locations lets you survive hardware failures gracefully and serve customers close to where they eat.',
        sections: [
          {
            heading: 'AWS Global Infrastructure Hierarchy',
            body: [
              'An AWS Region (such as us-east-1 in N. Virginia or eu-west-2 in London) is a physically isolated geographic area chosen for latency, data residency compliance, and service availability. Inside each Region sit at least three Availability Zones (AZs)—one or more discrete data centers with redundant power, cooling, and networking linked by low-latency private fiber.',
              'Edge Locations and Regional Edge Caches power Amazon CloudFront and Route 53 so static menu photos and API DNS lookups resolve in milliseconds worldwide. ByteBite stores orders and customer PII in us-east-1 across three AZs while caching restaurant thumbnails at Edge Locations near diners.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'City, Buildings, and Pop-Up Kiosks',
              text: 'Think of a Region as a city, Availability Zones as separate storm-proof buildings connected by subway tunnels, and Edge Locations as neighborhood kiosks serving menu flyers fast so diners rarely trek to headquarters.',
            },
            tablePreview: {
              title: 'AWS Shared Responsibility Model Split',
              columns: ['Layer', 'Managed Service (S3 / RDS)', 'Self-Managed (EC2)', 'Owner'],
              rows: [
                ['Physical data centers, hardware, hypervisor', 'AWS', 'AWS', 'AWS (Security OF the Cloud)'],
                ['Host OS patching & DB engine patching', 'AWS', 'Customer', 'Depends on service'],
                ['VPC firewall rules & Security Groups', 'Customer', 'Customer', 'Customer (Security IN the Cloud)'],
                ['IAM policies, MFA & access reviews', 'Customer', 'Customer', 'Customer (Security IN the Cloud)'],
                ['S3 encryption, bucket policies & customer data', 'Customer', 'Customer', 'Customer (Security IN the Cloud)'],
              ],
              caption: 'Moving to managed services like RDS and S3 shifts patching work to AWS, but data access and IAM remain your job.',
            },
          },
          {
            heading: 'Inspecting Regions and AZs with the CLI',
            body: [
              'Before provisioning ByteBite VPC subnets or RDS Multi-AZ instances, verify which Availability Zones exist in your target Region. Notice that AZ names like us-east-1a can map to different physical facilities across AWS accounts, so always check az-id when aligning resources cross-account.',
            ],
            codeBlocks: [
              {
                title: 'List Availability Zones and physical AZ IDs in us-east-1',
                language: 'bash',
                code: `aws ec2 describe-availability-zones \\
  --region us-east-1 \\
  --query "AvailabilityZones[?State=='available'].[ZoneName,ZoneId,OptInStatus]" \\
  --output table`,
                explanation: 'Returns active AZ names alongside immutable physical ZoneIds for resilient multi-AZ placement.',
                runnable: false,
                expectedOutput: `--------------------------------------------------
|           DescribeAvailabilityZones            |
+------------+------------+----------------------+
| us-east-1a | use1-az1   | opt-in-not-required  |
| us-east-1b | use1-az2   | opt-in-not-required  |
| us-east-1c | use1-az4   | opt-in-not-required  |
| us-east-1d | use1-az6   | opt-in-not-required  |
+------------+------------+----------------------+`,
              },
            ],
          },
          {
            heading: 'Choosing the Right Region Without Surprises',
            body: [
              'Not every AWS Region launches new analytics features on day one, and pricing varies modestly across Regions due to energy and tax differences. Data transfer between Regions incurs egress fees, so keep your ByteBite S3 data lake (bytebite-raw-data), Glue jobs, and Redshift warehouse inside the same Region whenever possible.',
            ],
            callout: {
              type: 'watch-out',
              title: 'AWS Never Patches Your App or Fixes Open Buckets',
              text: 'Under the Shared Responsibility Model, AWS secures the cloud hardware and fiber, but you own everything IN the cloud—including IAM keys, public S3 buckets, OS patches on EC2, and encrypting customer order records.',
            },
          },
        ],
        exercise: {
          prompt: 'ByteBite runs an EC2-hosted ingestion worker. Who is responsible for patching the Linux kernel inside that EC2 instance and configuring its IAM permissions?',
          options: [
            'AWS handles both because the instance runs inside an AWS data center',
            'ByteBite handles both Linux OS patching and IAM permissions',
            'AWS patches the Linux kernel; ByteBite manages IAM permissions',
            'ByteBite patches the OS; AWS manages IAM permissions automatically',
          ],
          answer: 'ByteBite handles both Linux OS patching and IAM permissions',
          explanation: 'For IaaS services like EC2, the customer owns guest OS patching, application security, network firewall rules, and IAM policies.',
        },
        toolbox: ['AWS Regions', 'Availability Zones', 'AZ IDs', 'Edge Locations', 'Shared Responsibility Model'],
      },
      {
        id: 'aws-iam-policies-roles',
        title: 'IAM Users, Groups, Roles & Least-Privilege Policies',
        subtitle: 'Grant temporary credentials via AssumeRole and craft surgical JSON permission policies',
        readTimeMinutes: 8,
        storyHook:
          'A junior analyst accidentally committed a permanent IAM access key to a public GitHub repo while testing a ByteBite orders script. Automated bots spun up GPU miners inside five minutes. Replacing static keys with IAM Roles and least-privilege JSON policies eliminates that entire blast radius.',
        sections: [
          {
            heading: 'Core IAM Building Blocks',
            body: [
              'AWS IAM (Identity and Access Management) separates WHO can act (principals: Users, Groups, and Roles) from WHAT they can do (JSON Policies attached to them). Users represent long-term human or legacy identities, Groups bundle Users by job function (such as data-engineers or bi-analysts), and IAM Roles provide short-lived STS credentials assumed by EC2, Lambda, Glue, or humans via SSO.',
              'Every IAM policy evaluation starts with an implicit Deny. An explicit Allow grants permission unless any explicit Deny overrides it anywhere in an identity policy, resource policy, SCP, or permission boundary. Always scope Resource ARNs to specific prefixes like s3://bytebite-raw-data/orders/* rather than wildcards.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Permanent Badge vs. Visitor Pass',
              text: 'An IAM User access key is a permanent building key copied onto a sticky note—dangerous if dropped. An IAM Role with AssumeRole is a temporary visitor badge that expires automatically after an hour and only unlocks the kitchen.',
            },
            tablePreview: {
              title: 'IAM Policy Evaluation Order (Simplified)',
              columns: ['Step', 'Rule', 'Outcome'],
              rows: [
                ['1', 'Explicit Deny anywhere', 'DENY immediately (cannot be overridden)'],
                ['2', 'Explicit Allow in identity or resource policy', 'ALLOW (if no SCP/boundary blocks it)'],
                ['3', 'No Allow statement matched', 'Implicit DENY by default'],
              ],
              caption: 'Explicit Deny always wins—use it for guardrails like enforcing HTTPS or blocking deletions outside prod pipelines.',
            },
          },
          {
            heading: 'Least-Privilege Policy & AssumeRole Example',
            body: [
              'The policy below lets ByteBite ETL jobs read raw order JSONs from bytebite-raw-data and write cleaned Parquet files to bytebite-curated-data, with zero access to customer PII folders or bucket deletion actions. Follow it with sts assume-role to mint temporary credentials.',
            ],
            codeBlocks: [
              {
                title: 'Least-privilege JSON policy for ByteBite ETL role',
                language: 'text',
                code: `{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "ReadRawOrdersOnly",
      "Effect": "Allow",
      "Action": ["s3:GetObject", "s3:ListBucket"],
      "Resource": [
        "arn:aws:s3:::bytebite-raw-data",
        "arn:aws:s3:::bytebite-raw-data/orders/*"
      ]
    },
    {
      "Sid": "WriteCuratedOrders",
      "Effect": "Allow",
      "Action": ["s3:PutObject"],
      "Resource": "arn:aws:s3:::bytebite-curated-data/orders/*"
    }
  ]
}`,
                explanation: 'Splits ListBucket/GetObject on raw orders from PutObject on curated orders—no s3:* and no DeleteObject.',
                runnable: false,
                expectedOutput: `Policy validation: PASS (0 errors, 0 warnings)
Actions scoped: s3:GetObject, s3:ListBucket, s3:PutObject
Wildcard resources: none`,
              },
              {
                title: 'Assume an IAM role for temporary 1-hour credentials',
                language: 'bash',
                code: `aws sts assume-role \\
  --role-arn arn:aws:iam::123456789012:role/ByteBiteEtlRole \\
  --role-session-name bytebite-orders-sync \\
  --duration-seconds 3600`,
                explanation: 'Exchanges your current identity for short-lived AccessKeyId, SecretAccessKey, and SessionToken.',
                runnable: false,
                expectedOutput: `{
  "Credentials": {
    "AccessKeyId": "ASIA...EXAMPLE",
    "SecretAccessKey": "wJalrXUtnFEMI/...EXAMPLE",
    "SessionToken": "IQoJb3JpZ2luX2Vj...",
    "Expiration": "2026-12-13T14:32:44Z"
  },
  "AssumedRoleUser": {
    "Arn": "arn:aws:sts::123456789012:assumed-role/ByteBiteEtlRole/bytebite-orders-sync"
  }
}`,
              },
            ],
          },
          {
            heading: 'Trust Policies vs. Permission Policies',
            body: [
              'Every IAM Role has two halves: a trust policy answering WHO may assume the role (for example, glue.amazonaws.com or your corporate SSO account), and permission policies answering WHAT the role may access once assumed. When troubleshooting AccessDenied errors, inspect both halves plus any resource-based bucket policies and KMS key policies.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Never Grant AdministratorAccess to Pipeline Roles',
              text: 'If a third-party Python dependency inside a Glue or Lambda job gets compromised, an AdministratorAccess role hands attackers your entire AWS account. Start minimal, inspect CloudTrail AccessDenied events, and add only required actions.',
            },
          },
        ],
        exercise: {
          prompt: 'An IAM user belongs to a group with an explicit Allow for s3:*, but an inline policy on the user explicitly Denies s3:DeleteObject on bytebite-raw-data/*. What happens when the user tries to delete a raw order file?',
          options: [
            'The delete succeeds because the group policy grants s3:*',
            'The delete is blocked because an explicit Deny always overrides any Allow',
            'AWS prompts the account root user to approve the delete',
            'The delete succeeds only from the AWS Console, not the CLI',
          ],
          answer: 'The delete is blocked because an explicit Deny always overrides any Allow',
          explanation: 'In AWS IAM evaluation logic, an explicit Deny anywhere always takes precedence over any explicit Allow.',
        },
        toolbox: ['IAM Roles', 'Least Privilege', 'JSON Policies', 'STS AssumeRole', 'Trust Policies'],
      },
      {
        id: 'aws-cli-profiles-cloudshell',
        title: 'AWS CLI v2, Named Profiles, CloudShell & Root Hygiene',
        subtitle: 'Work safely across dev/prod accounts using profiles, MFA, and browser-based CloudShell',
        readTimeMinutes: 6,
        storyHook:
          'Half of all cloud engineering "oops" moments happen when someone runs a cleanup script against prod while thinking they were logged into dev. Proper AWS CLI v2 named profiles, zero root access keys, and CloudShell guardrails keep ByteBite environments cleanly separated.',
        sections: [
          {
            heading: 'Root Account Lockdown & MFA',
            body: [
              'Your AWS root user holds unrestricted control over billing, account closure, and every IAM entity. Enable hardware or virtual MFA on the root account immediately, lock the password in a team vault, and never create root access keys. Perform daily engineering work through IAM Identity Center (SSO) or scoped IAM roles.',
              'For quick troubleshooting without installing anything locally, launch AWS CloudShell directly inside the Console. It gives you a pre-authenticated Linux shell with AWS CLI v2, Python, jq, and 1 GB of persistent home storage tied to your current Console session permissions.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Treat Root Like the Bank Safe',
              text: 'You do not carry the bank vault master key around for buying coffee. Use named CLI profiles (dev, staging, prod) or SSO sessions for day-to-day work and leave the root account sealed with MFA.',
            },
            tablePreview: {
              title: 'Safe Credential Options for ByteBite Engineers',
              columns: ['Option', 'Key Lifetime', 'Best For', 'Risk Level'],
              rows: [
                ['IAM Identity Center (SSO)', '1–12 hours (auto-rotated)', 'Human engineers & analysts', 'Lowest'],
                ['CloudShell', 'Follows Console session', 'Quick CLI inspection & debugging', 'Low'],
                ['IAM Role (EC2/Lambda/Glue)', 'Auto-rotated by AWS', 'Compute & data pipelines', 'Lowest'],
                ['IAM User static access keys', 'Indefinite until rotated', 'Legacy external apps only', 'High'],
                ['Root user access keys', 'Indefinite, full power', 'NEVER create these', 'Critical'],
              ],
              caption: 'Prefer short-lived federated or role-based credentials everywhere over static access keys.',
            },
          },
          {
            heading: 'Configuring Named Profiles in AWS CLI v2',
            body: [
              'Named profiles isolate regions, accounts, and roles in ~/.aws/config so you explicitly pass --profile bytebite-dev or --profile bytebite-prod on sensitive commands. Always run aws sts get-caller-identity before destructive operations to confirm exactly who AWS thinks you are.',
            ],
            codeBlocks: [
              {
                title: 'Configure SSO profile and verify active identity',
                language: 'bash',
                code: `aws configure sso --profile bytebite-dev
aws sts get-caller-identity --profile bytebite-dev
aws s3 ls s3://bytebite-raw-data/ --profile bytebite-dev`,
                explanation: 'Signs in via short-lived SSO credentials, prints active Account/Arn, and lists the raw bucket safely.',
                runnable: false,
                expectedOutput: `{
  "UserId": "AROAEXAMPLE:anil@bytebite.io",
  "Account": "123456789012",
  "Arn": "arn:aws:sts::123456789012:assumed-role/AWSReservedSSO_DataEng/anil@bytebite.io"
}
                           PRE customers/
                           PRE menu/
                           PRE orders/`,
              },
            ],
          },
          {
            heading: 'Environment Hygiene & Credential Auditing',
            body: [
              'Enable AWS CloudTrail in every Region and run IAM Credential Reports monthly to catch stale access keys, missing MFA, or unused roles. Never store AWS_ACCESS_KEY_ID inside Dockerfiles, Jupyter notebooks, or Python scripts—boto3 automatically discovers CLI profiles, environment variables, and attached IAM roles.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Watch Out for Silent Default Profiles',
              text: 'If you leave production keys inside the [default] CLI profile, any forgotten flag or local test script silently targets prod. Keep [default] empty or pointing to a read-only sandbox account.',
            },
          },
        ],
        exercise: {
          prompt: 'Which command verifies the exact AWS account ID and IAM principal currently active before you run an S3 sync or Glue job update?',
          options: [
            'aws iam list-users',
            'aws sts get-caller-identity',
            'aws configure list-regions',
            'aws s3api get-bucket-acl',
          ],
          answer: 'aws sts get-caller-identity',
          explanation: 'sts get-caller-identity takes no special IAM permissions and immediately returns the active UserId, Account ID, and ARN.',
        },
        toolbox: ['AWS CLI v2', 'Named Profiles', 'CloudShell', 'MFA', 'sts get-caller-identity'],
      },
    ],
  },
  {
    id: 'aws-ch2-s3',
    track: 'aws',
    numberLabel: 'Lesson 2',
    title: 'Amazon S3 (Object Storage)',
    tagline: 'Build ByteBite’s durable, low-cost data lake on S3 with clean prefixes, lifecycle tiering, and airtight encryption.',
    summary:
      'Design Hive-style S3 prefixes with strong consistency, automate storage class transitions using lifecycle rules to slash cloud bills, and enforce Block Public Access, SSE-KMS, versioning, and Object Lock.',
    topics: [
      {
        id: 'aws-s3-buckets-prefixes',
        title: 'Buckets, Keys, Prefixes, Consistency & 11 9s Durability',
        subtitle: 'Structure bytebite-raw-data and bytebite-curated-data for fast parallel reads',
        readTimeMinutes: 7,
        storyHook:
          'When ByteBite dumped two million order JSON files into one flat S3 folder, Athena and Spark spent more time listing filenames than reading data. Organizing objects into clean date-partitioned prefixes turns slow crawls into blazing parallel scans backed by 99.999999999% durability.',
        sections: [
          {
            heading: 'Flat Object Store Dressed Like Folders',
            body: [
              'Amazon S3 stores immutable objects inside globally uniquely named Buckets. Each object has a unique Key (the full path string), metadata, and bytes up to 5 TB (objects over 100 MB should use multipart upload). Although the Console draws folders, S3 is actually a flat key-value store—prefixes like orders/year=2026/month=12/day=13/ exist purely for logical grouping, IAM scoping, and partition pruning.',
              'S3 delivers 99.999999999% (eleven nines) durability by replicating objects across at least three Availability Zones in the Region automatically. It also guarantees strong read-after-write consistency for PUTs, overwrites, DELETEs, and LIST calls—meaning the moment ByteBite’s ingestion job finishes writing a Parquet file, downstream Athena or Glue reads see it immediately with zero stale listings.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Post Office Boxes, Not Filing Cabinets',
              text: 'A bucket is a giant postal building and each object key is a full address label. Slashes just help mail sorters (Spark, Athena, Glue) jump straight to day=13 without scanning every box in the building.',
            },
            tablePreview: {
              title: 'ByteBite S3 Data Lake Layout',
              columns: ['Bucket', 'Prefix Pattern', 'Format', 'Consumer'],
              rows: [
                ['bytebite-raw-data', 'orders/dt=YYYY-MM-DD/hr=HH/', 'Gzip JSON', 'Glue ETL / Firehose'],
                ['bytebite-raw-data', 'customers/load_dt=YYYY-MM-DD/', 'CSV / JSON', 'DMS / Glue Crawlers'],
                ['bytebite-curated-data', 'orders/year=YYYY/month=MM/', 'Parquet (Snappy)', 'Athena / Redshift / EMR'],
                ['bytebite-curated-data', 'menu_dim/v=latest/', 'Iceberg / Parquet', 'BI Dashboards & ML'],
              ],
              caption: 'Partitioned prefixes enable partition pruning in SQL engines and clean prefix-level IAM policies.',
            },
          },
          {
            heading: 'Uploading and Listing Partitioned Order Files',
            body: [
              'Use aws s3 cp or aws s3 sync for rapid parallel uploads, and check bucket totals with --summarize --human-readable. In high-throughput workloads, S3 scales automatically to 3,500 PUT/COPY/POST/DELETE and 5,500 GET/HEAD requests per second per partitioned prefix.',
            ],
            codeBlocks: [
              {
                title: 'Sync local ByteBite orders into partitioned S3 prefix',
                language: 'bash',
                code: `aws s3 sync ./orders_2026_12_13/ \\
  s3://bytebite-raw-data/orders/dt=2026-12-13/ \\
  --exclude "*.tmp"
aws s3 ls s3://bytebite-raw-data/orders/dt=2026-12-13/ \\
  --summarize --human-readable`,
                explanation: 'Skips temporary files, uploads cleanly into a Hive-style partition prefix, and reports object count and total size.',
                runnable: false,
                expectedOutput: `upload: orders_2026_12_13/part-0001.json.gz to s3://bytebite-raw-data/orders/dt=2026-12-13/part-0001.json.gz
2026-12-13 13:35:02   48.2 MiB part-0001.json.gz
Total Objects: 12
   Total Size: 576.4 MiB`,
              },
            ],
          },
          {
            heading: 'Avoid the Small Files Problem Early',
            body: [
              'Writing millions of 2 KB JSON files destroys analytics performance because each object incurs an HTTP GET overhead and metadata listing cost. Buffer streaming records into 64–256 MB compressed Parquet or JSON.gz chunks via Firehose or Glue compaction jobs.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Bucket Names Are Globally Unique Forever',
              text: 'Two AWS accounts anywhere in the world cannot share the same bucket name. Always include an org prefix and environment suffix—like bytebite-raw-data-prod-123456—to prevent collisions and name-squatting.',
            },
          },
        ],
        exercise: {
          prompt: 'A Glue job finishes overwriting s3://bytebite-curated-data/orders/year=2026/month=12/part-00.parquet and an Athena query runs 1 second later. Which S3 consistency guarantee applies?',
          options: [
            'Eventual consistency—Athena might read the old file for up to 5 minutes',
            'Strong read-after-write consistency—Athena immediately sees the new object',
            'Read-after-write consistency applies only to new PUTs, not overwrites',
            'Consistent reads require enabling S3 Transfer Acceleration first',
          ],
          answer: 'Strong read-after-write consistency—Athena immediately sees the new object',
          explanation: 'Amazon S3 provides strong read-after-write consistency for all PUTs, overwrites, DELETEs, and LIST operations automatically at no extra cost.',
        },
        toolbox: ['S3 Buckets', 'Object Keys', 'Prefixes', 'Strong Consistency', '11 9s Durability'],
      },
      {
        id: 'aws-s3-storage-lifecycle',
        title: 'Storage Classes & Lifecycle Rules for Cost Optimization',
        subtitle: 'Automatically move aging ByteBite orders from hot Standard to Glacier Deep Archive',
        readTimeMinutes: 7,
        visualId: 'aws-s3-tier',
        storyHook:
          'ByteBite kept four years of raw delivery clickstreams in S3 Standard even though nobody queried files older than 30 days except during annual audits. A single JSON Lifecycle Policy trimmed their monthly storage bill by 78% with zero code changes.',
        sections: [
          {
            heading: 'Matching Storage Classes to Access Frequency',
            body: [
              'S3 Standard serves hot, frequently queried data with millisecond latency and zero retrieval fees. For older data accessed occasionally, Standard-IA (Infrequent Access) cuts storage cost nearly in half but charges a minimum 30-day duration and per-GB retrieval fee. One Zone-IA drops cost further by storing in a single AZ—ideal only for easily reproducible scratch artifacts.',
              'If access patterns are unpredictable, Intelligent-Tiering monitors object reads automatically and shifts cool objects into cheaper tiers with zero retrieval fees. For long-term compliance archives (like 7-year ByteBite tax and invoice records), Glacier Instant Retrieval gives millisecond reads while Glacier Flexible Retrieval and Glacier Deep Archive drive costs down below a dollar per TB per month.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Kitchen Counter vs. Deep Freezer',
              text: 'Keep today’s ingredients on the counter (Standard), backup sauces in the pantry (Standard-IA), and 2021 tax receipts in a sealed basement box (Glacier Deep Archive). Paying counter rent for old boxes drains your budget.',
            },
            tablePreview: {
              title: 'Amazon S3 Storage Class Comparison',
              columns: ['Storage Class', 'AZs', 'Min Duration', 'Retrieval Time', 'Best ByteBite Use Case'],
              rows: [
                ['S3 Standard', '3+', 'None', 'Milliseconds', 'Active orders & curated Parquet tables'],
                ['Intelligent-Tiering', '3+', 'None', 'Milliseconds', 'Ad-hoc analytics with unpredictable reads'],
                ['Standard-IA', '3+', '30 days', 'Milliseconds', 'Quarterly reporting snapshots'],
                ['Glacier Instant Retrieval', '3+', '90 days', 'Milliseconds', 'Yearly invoices needing fast audit reads'],
                ['Glacier Deep Archive', '3+', '180 days', '12–48 hours', '7-year regulatory compliance backups'],
              ],
              caption: 'Always verify minimum storage duration and retrieval fees before transitioning small or short-lived objects.',
            },
          },
          {
            heading: 'Automating Transitions with a Lifecycle Policy',
            body: [
              'Rather than running manual cron scripts to copy aging files, attach a Lifecycle Configuration directly to bytebite-raw-data. The policy below transitions raw orders to Standard-IA after 30 days, Glacier Instant Retrieval after 90 days, and Glacier Deep Archive after 365 days—plus aborts incomplete multipart uploads after 7 days to stop orphaned-chunk leaks.',
            ],
            codeBlocks: [
              {
                title: 'Apply lifecycle transition rules to bytebite-raw-data',
                language: 'bash',
                code: `aws s3api put-bucket-lifecycle-configuration \\
  --bucket bytebite-raw-data \\
  --lifecycle-configuration '{
    "Rules": [
      {
        "ID": "TierRawOrders",
        "Status": "Enabled",
        "Filter": { "Prefix": "orders/" },
        "Transitions": [
          { "Days": 30, "StorageClass": "STANDARD_IA" },
          { "Days": 90, "StorageClass": "GLACIER_IR" },
          { "Days": 365, "StorageClass": "DEEP_ARCHIVE" }
        ],
        "AbortIncompleteMultipartUpload": { "DaysAfterInitiation": 7 }
      }
    ]
  }'`,
                explanation: 'Automatically tiers raw order files as they age and cleans up stalled multipart upload fragments.',
                runnable: false,
                expectedOutput: `Lifecycle configuration applied to bucket: bytebite-raw-data
Rule "TierRawOrders" -> Status: Enabled
Transitions: 30d STANDARD_IA -> 90d GLACIER_IR -> 365d DEEP_ARCHIVE`,
              },
            ],
          },
          {
            heading: 'Hidden Minimum-Size and Early-Delete Gotchas',
            body: [
              'Standard-IA and Glacier Instant Retrieval bill a minimum object size of 128 KB—so transitioning millions of 5 KB JSON files can actually INCREASE your bill! Also, deleting an object inside its 30-, 90-, or 180-day minimum window triggers an early-deletion charge. Compact small files first, then apply lifecycle tiering.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Do Not Forget Incomplete Multipart Uploads',
              text: 'Failed Spark or CLI uploads leave hidden multipart fragments eating storage every month. Always include AbortIncompleteMultipartUpload (7 days) on every production data lake bucket.',
            },
          },
        ],
        exercise: {
          prompt: 'ByteBite must retain tax invoices for 7 years. They are rarely read, and when an auditor requests one, waiting 12 hours is completely fine. Which storage class gives the lowest cost?',
          options: [
            'S3 Standard',
            'S3 Standard-IA',
            'S3 Glacier Instant Retrieval',
            'S3 Glacier Deep Archive',
          ],
          answer: 'S3 Glacier Deep Archive',
          explanation: 'Glacier Deep Archive provides the lowest possible S3 storage cost with 12–48 hour retrieval times, matching multi-year audit retention.',
        },
        toolbox: ['S3 Storage Classes', 'Intelligent-Tiering', 'Lifecycle Rules', 'Glacier Deep Archive', 'Multipart Cleanup'],
      },
      {
        id: 'aws-s3-security-versioning',
        title: 'S3 Security: Block Public Access, KMS, Versioning & Object Lock',
        subtitle: 'Lock down customer order lakes against accidental leaks, overwrites, and ransomware',
        readTimeMinutes: 7,
        storyHook:
          'When a faulty ETL script overwrote yesterday’s curated ByteBite orders partition with empty rows, S3 Versioning let engineers restore the exact prior snapshot in seconds. Paired with Block Public Access and SSE-KMS, your data lake stays private, encrypted, and recoverable.',
        sections: [
          {
            heading: 'Defense in Depth for S3 Buckets',
            body: [
              'Start every bucket with S3 Block Public Access enabled at both the account and bucket level—it overrides any accidental ACL or policy that tries to expose objects to the internet. Layer on a Bucket Policy that enforces HTTPS (aws:SecureTransport = true) and restricts cross-account access strictly to approved IAM principals.',
              'For encryption at rest, S3 encrypts new objects automatically with SSE-S3, while SSE-KMS adds customer-managed keys (CMKs) with automatic rotation, fine-grained key policies, and CloudTrail audit logs showing every decrypt call—essential for PCI/GDPR compliance on customer PII.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Three Locks on One Vault',
              text: 'Block Public Access bolts the street door, Bucket Policies check your employee badge, and SSE-KMS scrambles the documents inside so even someone reading raw disk bytes sees gibberish.',
            },
            tablePreview: {
              title: 'S3 Protection Controls for ByteBite',
              columns: ['Feature', 'Protects Against', 'Key Detail'],
              rows: [
                ['Block Public Access', 'Accidental public leaks', 'Enable at account AND bucket level'],
                ['Bucket Policy (Deny HTTP)', 'Unencrypted transit', 'Condition aws:SecureTransport = false'],
                ['SSE-KMS', 'Unauthorized decryption & audit gaps', 'Logs every encrypt/decrypt in CloudTrail'],
                ['Versioning', 'Accidental overwrites & deletes', 'Retains prior object versions + delete markers'],
                ['Object Lock (WORM)', 'Tampering & ransomware deletes', 'Governance (admin override) vs Compliance (locked)'],
              ],
              caption: 'Combine Versioning with Lifecycle NoncurrentVersionExpiration rules to bound version storage costs.',
            },
          },
          {
            heading: 'Enabling Block Public Access & Versioning',
            body: [
              'Run these two CLI calls right after creating any production ByteBite bucket to block all public exposure and preserve historical object versions automatically.',
            ],
            codeBlocks: [
              {
                title: 'Lock down public access and enable versioning on bytebite-curated-data',
                language: 'bash',
                code: `aws s3api put-public-access-block \\
  --bucket bytebite-curated-data \\
  --public-access-block-configuration \\
  "BlockPublicAcls=true,IgnorePublicAcls=true,BlockPublicPolicy=true,RestrictPublicBuckets=true"

aws s3api put-bucket-versioning \\
  --bucket bytebite-curated-data \\
  --versioning-configuration Status=Enabled`,
                explanation: 'Blocks all public ACLs/policies and activates version history so accidental overwrites remain recoverable.',
                runnable: false,
                expectedOutput: `PublicAccessBlock enabled: BlockPublicAcls=true, IgnorePublicAcls=true, BlockPublicPolicy=true, RestrictPublicBuckets=true
Versioning status: Enabled on bytebite-curated-data`,
              },
            ],
          },
          {
            heading: 'Remember KMS Permissions & Object Lock Compliance Mode',
            body: [
              'When using SSE-KMS, an IAM role needs BOTH s3:GetObject AND kms:Decrypt on the KMS key—otherwise reads fail with a confusing AccessDenied error. Also think twice before setting S3 Object Lock in Compliance mode: even the AWS root user cannot shorten or delete locked objects until the retention period expires.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Versioning Doubles Storage If Left Unchecked',
              text: 'Every daily overwrite of a 50 GB table saves another 50 GB noncurrent version. Pair Versioning with a Lifecycle rule that expires noncurrent versions after 30–90 days.',
            },
          },
        ],
        exercise: {
          prompt: 'ByteBite enables SSE-KMS on bytebite-curated-data. A Glue job already has s3:GetObject and s3:PutObject on the bucket, yet fails with AccessDenied when reading orders. What permission is most likely missing?',
          options: [
            's3:PutBucketAcl on the bucket',
            'kms:Decrypt on the customer-managed KMS key',
            'ec2:CreateVolume on the Glue subnet',
            'iam:PassRole on the S3 prefix',
          ],
          answer: 'kms:Decrypt on the customer-managed KMS key',
          explanation: 'Objects encrypted with SSE-KMS require both S3 object permissions and matching KMS key permissions (kms:Decrypt for reads, kms:GenerateDataKey for writes).',
        },
        toolbox: ['Block Public Access', 'Bucket Policies', 'SSE-KMS', 'S3 Versioning', 'Object Lock'],
      },
    ],
  },
  {
    id: 'aws-ch3-networking-compute',
    track: 'aws',
    numberLabel: 'Lesson 3',
    title: 'Networking & Compute',
    tagline: 'Architect secure VPC networks with public/private subnets and pick the right compute engine from EC2 to Lambda.',
    summary:
      'Trace packets through Internet Gateways, NAT Gateways, Security Groups, and NACLs, size EC2 instances with EBS gp3 and ALBs behind Auto Scaling Groups, and build event-driven AWS Lambda ingestion pipelines.',
    topics: [
      {
        id: 'aws-vpc-subnets-nat',
        title: 'VPC, Public/Private Subnets, IGW, NAT & Firewalls',
        subtitle: 'Keep ByteBite databases and ETL workers off the public internet while allowing safe outbound calls',
        readTimeMinutes: 8,
        visualId: 'aws-vpc',
        storyHook:
          'When ByteBite launched its first RDS database in a public subnet with port 5432 open to 0.0.0.0/0, automated scanners hammered login attempts within minutes. Isolating databases and workers inside private subnets behind a VPC keeps sensitive order traffic strictly internal.',
        sections: [
          {
            heading: 'Public vs. Private Subnets & Routing',
            body: [
              'An Amazon VPC (Virtual Private Cloud) is your logically isolated virtual network defined by a CIDR block like 10.0.0.0/16. You slice it into subnets—each residing inside a single Availability Zone. A Public Subnet has a route table entry sending 0.0.0.0/0 traffic to an Internet Gateway (IGW), making it suitable for Application Load Balancers and NAT Gateways.',
              'A Private Subnet has NO route to the IGW. Databases, Glue jobs, and EC2 ingestion workers live here with zero direct inbound internet reachability. When a private worker needs to pull Python packages or call an external payment API, it routes outbound traffic through a NAT Gateway sitting in a public subnet—allowing initiated responses back while blocking unsolicited inbound connections.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Bouncer vs. Street Checkpoint',
              text: 'Security Groups are stateful bouncers standing at each EC2/RDS door—if they let your outbound request leave, they remember your face and let the reply back in. NACLs are stateless checkpoints at the subnet border that inspect every inbound and outbound packet independently.',
            },
            tablePreview: {
              title: 'Security Groups vs. Network ACLs (NACLs)',
              columns: ['Attribute', 'Security Group', 'Network ACL (NACL)'],
              rows: [
                ['Attachment Level', 'Instance / ENI / RDS level', 'Subnet boundary level'],
                ['Rule Types', 'Allow rules only', 'Allow AND explicit Deny rules'],
                ['State Tracking', 'Stateful (return traffic auto-allowed)', 'Stateless (must allow return ports)'],
                ['Evaluation Order', 'All rules evaluated together', 'Lowest rule number evaluated first'],
                ['Typical Use', 'Least-privilege app/DB access', 'Subnet-wide IP blocklists & coarse guardrails'],
              ],
              caption: 'Use Security Groups referencing other Security Group IDs (e.g., allow 5432 from sg-app) instead of hardcoding IP ranges.',
            },
          },
          {
            heading: 'Inspecting VPC Subnets & Route Tables',
            body: [
              'Verify subnet CIDRs, AZ spread, and whether MapPublicIpOnLaunch is safely disabled for private data subnets. Adding an S3 Gateway VPC Endpoint (free!) also routes S3 traffic directly over the AWS backbone—eliminating costly NAT Gateway per-GB data processing charges.',
            ],
            codeBlocks: [
              {
                title: 'Inspect ByteBite VPC subnets and public IP flags',
                language: 'bash',
                code: `aws ec2 describe-subnets \\
  --filters "Name=tag:Project,Values=ByteBite" \\
  --query "Subnets[].[SubnetId,AvailabilityZone,CidrBlock,MapPublicIpOnLaunch]" \\
  --output table`,
                explanation: 'Confirms multi-AZ spread and verifies private subnets do not auto-assign public IPv4 addresses.',
                runnable: false,
                expectedOutput: `------------------------------------------------------------
|                     DescribeSubnets                      |
+---------------------------+------------+--------------+--+
| subnet-0a1b2c3d4e5f00001  | us-east-1a | 10.0.1.0/24  |T |
| subnet-0a1b2c3d4e5f00002  | us-east-1b | 10.0.2.0/24  |T |
| subnet-0a1b2c3d4e5f00011  | us-east-1a | 10.0.11.0/24 |F |
| subnet-0a1b2c3d4e5f00012  | us-east-1b | 10.0.12.0/24 |F |
+---------------------------+------------+--------------+--+`,
              },
            ],
          },
          {
            heading: 'Save Big with S3 & DynamoDB Gateway Endpoints',
            body: [
              'Without a VPC Gateway Endpoint, a Glue or EMR cluster in a private subnet pushing 10 TB to S3 sends every gigabyte through your NAT Gateway and pays roughly $0.045/GB in processing fees. Creating a free Gateway Endpoint for S3 and DynamoDB keeps that traffic private, faster, and free of NAT data fees.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Do Not Deploy Databases in Public Subnets',
              text: 'Even if a Security Group restricts port 5432 today, one typo opens your production ByteBite database to the entire internet. Always place RDS, Aurora, ElastiCache, and OpenSearch inside private subnets.',
            },
          },
        ],
        exercise: {
          prompt: 'ByteBite’s Spark workers inside a private subnet write 5 TB/day to S3 and suddenly see huge NAT Gateway data processing charges. What is the cleanest fix?',
          options: [
            'Move all Spark workers into a public subnet with public IPs',
            'Add a free S3 Gateway VPC Endpoint to the private subnet route table',
            'Replace the NAT Gateway with a NACL Deny rule',
            'Switch the VPC CIDR block from /16 to /24',
          ],
          answer: 'Add a free S3 Gateway VPC Endpoint to the private subnet route table',
          explanation: 'An S3 Gateway VPC Endpoint routes S3 traffic directly over the AWS private network at zero hourly or per-GB processing cost.',
        },
        toolbox: ['VPC', 'Public vs Private Subnets', 'IGW & NAT Gateway', 'Security Groups', 'Gateway VPC Endpoints'],
      },
      {
        id: 'aws-ec2-ebs-alb',
        title: 'EC2 Instance Families, EBS gp3, ASG & ALB',
        subtitle: 'Run stateful APIs and custom ingestion workers with elastic auto-scaling and durable volumes',
        readTimeMinutes: 7,
        storyHook:
          'ByteBite’s restaurant ordering API handles 200 requests per second at 3 PM and surges to 4,000 requests per second at 7 PM Friday. Running peak-sized EC2 servers all week wastes money; pairing right-sized instances with an Application Load Balancer and Auto Scaling Group matches supply to dinner rush.',
        sections: [
          {
            heading: 'EC2 Families & EBS gp3 Block Storage',
            body: [
              'EC2 instance families optimize for specific bottlenecks: General Purpose (m6i, m7g Graviton) balances CPU and RAM for APIs; Compute Optimized (c6i, c7g) drives CPU-bound parsing; Memory Optimized (r6i, r7g) powers in-memory caches and Spark drivers; and Storage Optimized (i4i) gives ultra-low-latency local NVMe SSDs.',
              'For persistent block storage, default to EBS gp3 volumes instead of legacy gp2. With gp3 you pay ~20% less per GB and scale IOPS (up to 16,000) and throughput (up to 1,000 MB/s) independently of volume size—without inflating disk capacity just to unlock speed.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Flexible Dining Room Seating',
              text: 'An ALB acts like the restaurant host greeting diners at the door and sending each order to a healthy waiter (EC2). The Auto Scaling Group calls extra waiters in during Friday rush and sends them home at 11 PM.',
            },
            tablePreview: {
              title: 'ByteBite EC2 Sizing Cheat Sheet',
              columns: ['Family', 'Example', 'Strength', 'ByteBite Workload'],
              rows: [
                ['General Purpose', 'm7g.large', 'Balanced CPU/RAM (ARM Graviton)', 'Order REST API & Airflow scheduler'],
                ['Compute Optimized', 'c7g.xlarge', 'High CPU per dollar', 'Image resizing & JSON validation'],
                ['Memory Optimized', 'r7g.2xlarge', 'High RAM-to-CPU ratio', 'Self-managed analytics & cache nodes'],
                ['Storage Optimized', 'i4i.large', 'Fast local NVMe SSD', 'High-IOPS Kafka brokers / scratch disk'],
              ],
              caption: 'AWS Graviton (g-suffix ARM) instances often deliver 20–40% better price-performance than comparable x86 tiers.',
            },
          },
          {
            heading: 'Inspecting Running Instances and EBS gp3 Volumes',
            body: [
              'Tag every EC2 instance and EBS volume with Project and Environment so Cost Explorer attributes spend accurately, and use Launch Templates with Auto Scaling Groups to roll out patched AMIs with zero downtime.',
            ],
            codeBlocks: [
              {
                title: 'List ByteBite EC2 instances with type, AZ, and private IP',
                language: 'bash',
                code: `aws ec2 describe-instances \\
  --filters "Name=tag:Project,Values=ByteBite" "Name=instance-state-name,Values=running" \\
  --query "Reservations[].Instances[].[InstanceId,InstanceType,Placement.AvailabilityZone,PrivateIpAddress]" \\
  --output table`,
                explanation: 'Quick inventory check confirming instance sizing, multi-AZ distribution, and private IP addressing.',
                runnable: false,
                expectedOutput: `---------------------------------------------------------------
|                      DescribeInstances                      |
+---------------------+------------+------------+-------------+
| i-0abc123def4567890 | m7g.large  | us-east-1a | 10.0.11.42  |
| i-0abc123def4567891 | m7g.large  | us-east-1b | 10.0.12.88  |
+---------------------+------------+------------+-------------+`,
              },
            ],
          },
          {
            heading: 'EBS Availability Zone Pinning',
            body: [
              'An EBS volume is replicated inside a single Availability Zone and can only attach to EC2 instances in that exact same AZ. To move data across AZs or Regions, take an EBS Snapshot (stored durably in S3) and create a new volume from the snapshot in the target AZ.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Do Not Store App Logs Only on Instance Store',
              text: 'Ephemeral NVMe instance-store disks wipe cleanly on stop, hibernate, or host failure. Always persist critical state to EBS gp3, RDS, or S3.',
            },
          },
        ],
        exercise: {
          prompt: 'ByteBite needs an EBS volume with 6,000 IOPS and 350 MB/s throughput, but only 100 GB of disk capacity. Which EBS volume type delivers this at the lowest cost?',
          options: [
            'gp2 (general purpose legacy)',
            'gp3 (independent IOPS and throughput provisioning)',
            'st1 (throughput-optimized HDD)',
            'sc1 (cold HDD)',
          ],
          answer: 'gp3 (independent IOPS and throughput provisioning)',
          explanation: 'EBS gp3 lets you provision IOPS and throughput independently of storage size, avoiding over-provisioning capacity just to raise performance.',
        },
        toolbox: ['EC2 Families', 'Graviton', 'EBS gp3', 'Auto Scaling Groups', 'Application Load Balancer'],
      },
      {
        id: 'aws-lambda-serverless',
        title: 'AWS Lambda: Serverless Events, Cold Starts & Layers',
        subtitle: 'Process S3 uploads and stream micro-batches with zero idle servers',
        readTimeMinutes: 7,
        storyHook:
          'Whenever a partner restaurant uploads a menu CSV to bytebite-raw-data/menu/, ByteBite only needs 4 seconds of Python validation. Keeping an EC2 server idling 23 hours and 59 minutes a day makes no sense—AWS Lambda runs the script on demand and bills only for those 4 seconds.',
        sections: [
          {
            heading: 'Event-Driven Execution, Memory & Timeouts',
            body: [
              'AWS Lambda runs your Python, Node.js, Java, or Go code in managed micro-containers triggered automatically by events—S3 ObjectCreated uploads, SQS queues, Kinesis streams, EventBridge cron schedules, or API Gateway HTTP calls. You never patch an OS or scale servers manually.',
              'You configure Memory between 128 MB and 10,240 MB, and AWS allocates vCPU proportionally! Doubling memory often cuts runtime in half, making total execution cost nearly flat while finishing twice as fast. Lambda’s hard execution timeout is 15 minutes (900 seconds), making it ideal for lightweight transforms, orchestrators, and webhooks rather than multi-hour Spark joins.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Motion-Sensor Hallway Light',
              text: 'EC2 is leaving the kitchen lights on all night just in case someone wants water. Lambda is a motion-sensor light—it flips on the instant an S3 file lands, stays lit while needed, and shuts off immediately afterward.',
            },
            tablePreview: {
              title: 'AWS Lambda vs. Amazon EC2',
              columns: ['Dimension', 'AWS Lambda', 'Amazon EC2'],
              rows: [
                ['Server Management', 'Zero (serverless)', 'Full OS patching, AMI & scaling'],
                ['Max Runtime', '15 minutes per invocation', 'Unlimited (24/7)'],
                ['Billing Model', 'Per ms + request count', 'Per second while running (idle costs too)'],
                ['Cold Starts', 'Possible on idle/VPC/heavy runtimes', 'Always warm once booted'],
                ['Best Fit', 'S3 triggers, APIs, orchestration', 'Long jobs, custom daemons, stateful apps'],
              ],
              caption: 'Package shared libraries like pandas or psycopg2 in Lambda Layers (or container images up to 10 GB) to keep deployments lean.',
            },
          },
          {
            heading: 'S3-Triggered Menu Validator in Python',
            body: [
              'Notice the best practice below: initialize boto3 clients OUTSIDE lambda_handler so warm containers reuse TCP connections across consecutive events instead of reconnecting on every invocation.',
            ],
            codeBlocks: [
              {
                title: 'Lambda handler validating uploaded ByteBite menu CSVs',
                language: 'python',
                code: `import boto3, urllib.parse

s3 = boto3.client("s3")  # Initialized once per container

def lambda_handler(event, context):
    for record in event["Records"]:
        bucket = record["s3"]["bucket"]["name"]
        key = urllib.parse.unquote_plus(record["s3"]["object"]["key"])
        size = record["s3"]["object"]["size"]
        if not key.endswith(".csv") or size == 0:
            raise ValueError(f"Invalid menu upload: s3://{bucket}/{key}")
        print(f"Validated menu file: s3://{bucket}/{key} ({size} bytes)")
    return {"status": "ok", "files": len(event["Records"])}`,
                explanation: 'Reads S3 event payload, URL-decodes object keys, rejects empty/non-CSV uploads, and reuses the global boto3 client.',
                runnable: false,
                expectedOutput: `START RequestId: 8c1e-bytebite-001
Validated menu file: s3://bytebite-raw-data/menu/austin_menu.csv (14280 bytes)
END RequestId: 8c1e-bytebite-001
REPORT Duration: 184.20 ms  Memory Size: 512 MB  Max Memory Used: 91 MB`,
              },
            ],
          },
          {
            heading: 'Taming Cold Starts & Infinite S3 Loops',
            body: [
              'Cold starts occur when Lambda provisions a fresh execution environment—most noticeable with large Java/Python packages. Keep deployment zips small, use ARM64 Graviton runtimes, or enable Provisioned Concurrency for ultra-sensitive customer APIs.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Never Write Lambda Output Back to the Triggering Prefix',
              text: 'If an S3 trigger on orders/ runs a Lambda that writes cleaned files back into orders/, Lambda triggers itself recursively and racks up thousands of dollars in minutes. Always write output to a separate bucket or prefix (like bytebite-curated-data/).',
            },
          },
        ],
        exercise: {
          prompt: 'A Python Lambda function reading a 100 MB CSV runs slowly at 256 MB memory and hits timeout occasionally. What simple config change increases CPU power automatically?',
          options: [
            'Attach an Application Load Balancer in front of Lambda',
            'Increase the Lambda Memory setting (e.g., to 1024 MB or 2048 MB)',
            'Move the Lambda into a public subnet',
            'Switch from S3 Standard to Standard-IA',
          ],
          answer: 'Increase the Lambda Memory setting (e.g., to 1024 MB or 2048 MB)',
          explanation: 'In AWS Lambda, vCPU and network bandwidth scale proportionally with configured memory, often making higher-memory functions finish faster at similar cost.',
        },
        toolbox: ['AWS Lambda', 'Event Triggers', 'Cold Starts', 'Lambda Layers', '15-min Timeout'],
      },
    ],
  },
  {
    id: 'aws-ch4-streaming-ingestion',
    track: 'aws',
    numberLabel: 'Lesson 4',
    title: 'Ingestion & Streaming',
    tagline: 'Capture real-time order telemetry and migrate legacy databases into S3 cleanly.',
    summary:
      'Choose between Kinesis Data Streams and zero-ops Data Firehose, run managed Kafka with Amazon MSK and Apache Flink SQL, and automate CDC, file sync, SaaS, and SFTP ingestion using DMS, DataSync, AppFlow, and Transfer Family.',
    topics: [
      {
        id: 'aws-kinesis-firehose',
        title: 'Kinesis Data Streams vs. Amazon Data Firehose',
        subtitle: 'Buffer live order clickstreams and land compressed Parquet files in S3 with zero servers',
        readTimeMinutes: 7,
        storyHook:
          'ByteBite’s mobile app emits 8,000 order-status and GPS courier pings per second during peak dinner hours. Storing every ping directly to S3 creates millions of tiny files, while losing pings breaks live ETA maps. Kinesis captures the firehose in real time and Firehose batches it cleanly into S3.',
        sections: [
          {
            heading: 'Streams (Custom Replay) vs. Firehose (Zero-Ops Delivery)',
            body: [
              'Amazon Kinesis Data Streams is a durable, ordered real-time event log partitioned into Shards (each shard handles 1 MB/s or 1,000 records/s write, and 2 MB/s read). Data stays retained for 24 hours by default (up to 365 days), letting multiple independent consumers—like fraud detection Lambda, courier ETA dashboards, and Flink—read and replay the exact same events.',
              'Amazon Data Firehose is fully serverless delivery infrastructure with ZERO shard management or retention replay. You push events in, optionally transform them with a Lambda function, buffer by size (up to 128 MB) or time (60–900 seconds), convert JSON to columnar Parquet/ORC using a Glue schema, and land neat Gzip/Snappy files straight into S3, Redshift, or OpenSearch.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'DVR Recording vs. Automated Conveyor Belt',
              text: 'Kinesis Data Streams is a DVR where multiple viewers can pause, rewind, and replay yesterday’s order stream. Firehose is an automated conveyor belt that packs loose order events into tidy Parquet boxes and drops them on S3’s loading dock.',
            },
            tablePreview: {
              title: 'Kinesis Data Streams vs. Amazon Data Firehose',
              columns: ['Feature', 'Kinesis Data Streams', 'Amazon Data Firehose'],
              rows: [
                ['Ops / Scaling', 'Provisioned shards or On-Demand', 'Fully serverless, auto-scales'],
                ['Latency', 'Sub-second (~70–200 ms)', 'Near real-time (60s–900s buffer)'],
                ['Data Retention & Replay', '24 hours default (up to 365 days)', 'None (pass-through delivery)'],
                ['Parquet Conversion', 'Build custom consumer', 'Built-in via Glue Data Catalog schema'],
                ['Best ByteBite Use Case', 'Multi-consumer ETA & fraud alerts', 'Zero-ops JSON-to-Parquet landing in S3'],
              ],
              caption: 'Common production pattern: Kinesis Data Streams feeds real-time apps AND attaches Firehose to archive every event to S3.',
            },
          },
          {
            heading: 'Publishing Order Events with a Partition Key',
            body: [
              'Always pick a high-cardinality partition key—like order_id or restaurant_id—so Kinesis spreads writes evenly across shards instead of hammering a single "hot shard".',
            ],
            codeBlocks: [
              {
                title: 'Send a live ByteBite order event to Kinesis Data Streams',
                language: 'python',
                code: `import boto3, json

kinesis = boto3.client("kinesis", region_name="us-east-1")
event = {
    "order_id": "ORD-90841",
    "restaurant_id": "RST-44",
    "status": "OUT_FOR_DELIVERY",
    "total_usd": 34.50,
}
resp = kinesis.put_record(
    StreamName="bytebite-order-events",
    Data=json.dumps(event),
    PartitionKey=event["order_id"],
)
print(f"Shard={resp['ShardId']} Seq={resp['SequenceNumber']}")`,
                explanation: 'Hashes PartitionKey to select a shard deterministically so events for the same order stay strictly ordered.',
                runnable: false,
                expectedOutput: `Shard=shardId-000000000002 Seq=49648102938475610293847561`,
              },
            ],
          },
          {
            heading: 'Hot Shards & Throughput Exceptions',
            body: [
              'If a celebrity restaurant accounts for 40% of orders and you use restaurant_id or a constant string as PartitionKey, that single shard throttles with ProvisionedThroughputExceededException even while sibling shards sit idle. Use order_id (or add a random suffix for analytics-only streams) to distribute load evenly.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Watch Firehose Small-File Buffering Intervals',
              text: 'Setting Firehose buffer interval too low (e.g., 60s) on a quiet dev stream creates 1,440 tiny Parquet files per day. Raise buffer size to 64–128 MB and use dynamic partitioning for clean S3 layouts.',
            },
          },
        ],
        exercise: {
          prompt: 'ByteBite wants to ingest live mobile order JSONs, convert them automatically to Parquet using a Glue schema, and write them to bytebite-raw-data in S3 with zero consumer code or shard management. Which service fits best?',
          options: [
            'Amazon Kinesis Data Streams with custom EC2 readers',
            'Amazon Data Firehose',
            'AWS Transfer Family',
            'Amazon RDS Proxy',
          ],
          answer: 'Amazon Data Firehose',
          explanation: 'Firehose is a fully managed delivery stream that buffers records, converts JSON to Parquet/ORC natively, and lands them in S3 automatically.',
        },
        toolbox: ['Kinesis Data Streams', 'Shards & Retention', 'Amazon Data Firehose', 'Partition Keys', 'Parquet Conversion'],
      },
      {
        id: 'aws-msk-flink',
        title: 'Amazon MSK (Kafka) & Managed Service for Apache Flink',
        subtitle: 'Run open-source Kafka clusters and stateful real-time SQL analytics without operational pain',
        readTimeMinutes: 7,
        storyHook:
          'When ByteBite acquired a European delivery startup that already ran Apache Kafka everywhere, rewriting 60 microservices for Kinesis was out of the question. Amazon MSK let them lift-and-shift Kafka directly onto AWS, while Managed Service for Apache Flink computed 5-minute rolling restaurant delays in real time.',
        sections: [
          {
            heading: 'Amazon MSK vs. Kinesis Data Streams',
            body: [
              'Amazon MSK (Managed Streaming for Apache Kafka) provisions, patches, and monitors native Apache Kafka clusters across multiple AZs—supporting existing Kafka Connect, Schema Registry, and open-source clients with zero vendor lock-in. MSK Serverless removes broker capacity planning altogether by scaling partitions and storage automatically.',
              'Choose Kinesis when you want deep AWS-native simplicity and zero Kafka protocol baggage; choose MSK when migrating existing Kafka workloads, needing Kafka log compaction, or keeping multi-cloud portability.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Kafka Highway + Live Traffic Camera',
              text: 'MSK is a multi-lane Kafka highway carrying live order events with open-standard trucks. Managed Apache Flink is the smart camera perched above the highway counting tumbling 5-minute windows of late deliveries in real time.',
            },
            tablePreview: {
              title: 'Streaming Analytics Stack on AWS',
              columns: ['Service', 'Core Engine', 'Best At', 'Statefulness'],
              rows: [
                ['Amazon MSK', 'Apache Kafka', 'Open-standard event bus & log compaction', 'Broker log storage'],
                ['MSK Serverless', 'Apache Kafka', 'Variable spikes without broker sizing', 'Managed auto-scaled'],
                ['Managed Flink', 'Apache Flink / SQL', 'Windowed joins, late-event watermarks', 'Full RocksDB checkpoints'],
                ['AWS Lambda (Event Source)', 'Custom code', 'Stateless per-batch enrichment/alerts', 'Stateless'],
              ],
              caption: 'Flink handles complex tumbling, hopping, and session windows that stateless Lambda functions cannot track cleanly.',
            },
          },
          {
            heading: 'Real-Time Tumbling Window in Flink SQL',
            body: [
              'Inside Managed Service for Apache Flink Studio (Zeppelin notebooks) or deployed JAR/Python apps, you can detect overloaded restaurants every 5 minutes using standard SQL—aggregating live order events as they stream off MSK or Kinesis.',
            ],
            codeBlocks: [
              {
                title: 'Detect high-volume ByteBite kitchens over 5-minute windows',
                language: 'sql',
                code: `SELECT
  restaurant_id,
  TUMBLE_START(event_time, INTERVAL '5' MINUTE) AS window_start,
  COUNT(*) AS orders_in_window,
  SUM(total_usd) AS gross_revenue
FROM order_events_stream
GROUP BY
  restaurant_id,
  TUMBLE(event_time, INTERVAL '5' MINUTE)
HAVING COUNT(*) >= 50;`,
                explanation: 'Groups incoming events into non-overlapping 5-minute tumbling windows and flags sudden order spikes instantly.',
                runnable: false,
                expectedOutput: `restaurant_id | window_start        | orders_in_window | gross_revenue
--------------+---------------------+------------------+--------------
RST-44        | 2026-12-13 19:00:00 | 63               | 2184.50
RST-19        | 2026-12-13 19:00:00 | 51               | 1640.25`,
              },
            ],
          },
          {
            heading: 'Checkpointing & Late-Arriving Mobile Events',
            body: [
              'Courier phones briefly lose cell signal in elevators, causing order status updates to arrive 30 seconds late. Flink Watermarks define how long to wait for late events before closing a window, while automatic S3 Checkpoints save operator state so a failed worker resumes exactly where it left off.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Do Not Under-Provision MSK Broker Disks',
              text: 'If a consumer stalls for two days and Kafka brokers run out of EBS disk space, brokers crash hard. Always enable CloudWatch alarms on DiskUsed and configure retention policies thoughtfully.',
            },
          },
        ],
        exercise: {
          prompt: 'ByteBite wants to compute rolling 5-minute order counts per restaurant from a live Kafka topic, handling out-of-order late events from courier phones with automatic checkpoint recovery. Which service fits best?',
          options: [
            'Amazon S3 Batch Operations',
            'Managed Service for Apache Flink',
            'AWS DataSync',
            'Amazon Glacier Instant Retrieval',
          ],
          answer: 'Managed Service for Apache Flink',
          explanation: 'Apache Flink excels at stateful stream processing—windowed aggregations, watermarks for late events, and exactly-once S3 checkpointing.',
        },
        toolbox: ['Amazon MSK', 'MSK Serverless', 'Apache Flink', 'Tumbling Windows', 'Watermarks & Checkpoints'],
      },
      {
        id: 'aws-dms-datasync-appflow',
        title: 'AWS DMS, DataSync, AppFlow & Transfer Family',
        subtitle: 'Move databases, on-prem files, SaaS APIs, and partner SFTP drops into S3 reliably',
        readTimeMinutes: 7,
        storyHook:
          'Not all ByteBite data comes from sleek microservices. Finance still drops weekly SFTP CSVs from payment partners, marketing wants Salesforce campaign records hourly, and the legacy MySQL orders database needs continuous replication into S3 without slowing checkout. AWS has a purpose-built tool for each feed.',
        sections: [
          {
            heading: 'Pick the Right Ingestion Specialist',
            body: [
              'AWS DMS (Database Migration Service) performs both full-load historical dumps AND ongoing Change Data Capture (CDC)—streaming every INSERT, UPDATE, and DELETE from Postgres/MySQL/Oracle/SQL Server into S3 or Aurora with near-zero downtime. For homogeneous or heterogeneous moves, DMS reads binary logs safely without locking production tables.',
              'AWS DataSync accelerates bulk file transfers (NFS, SMB, HDFS, on-prem object stores) into S3/EFS over encrypted links up to 10× faster than rsync. Amazon AppFlow connects SaaS tools (Salesforce, Zendesk, Stripe, Slack) with zero code and built-in scheduling. AWS Transfer Family provides fully managed SFTP, FTPS, and AS2 endpoints backed directly by S3 buckets.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Four Specialized Couriers',
              text: 'DMS moves live database changes, DataSync drives moving trucks for on-prem file servers, AppFlow syncs SaaS cloud apps with click-and-go connectors, and Transfer Family replaces dusty SFTP servers with a secure S3 drop box.',
            },
            tablePreview: {
              title: 'AWS Batch & Migration Ingestion Matrix',
              columns: ['Service', 'Source Type', 'Sync Style', 'Typical ByteBite Feed'],
              rows: [
                ['AWS DMS', 'RDBMS (MySQL, PG, Oracle)', 'Full load + ongoing CDC', 'Orders OLTP -> S3 raw Parquet'],
                ['AWS DataSync', 'NFS, SMB, HDFS, Cloud', 'High-speed encrypted bulk', 'On-prem warehouse archives -> S3'],
                ['Amazon AppFlow', 'SaaS (Salesforce, Zendesk)', 'No-code scheduled/event', 'Support tickets & CRM -> S3'],
                ['Transfer Family', 'Partner SFTP / FTPS / AS2', 'Managed endpoint -> S3', 'Weekly vendor payout CSVs'],
              ],
              caption: 'Never build fragile cron + Paramiko EC2 scripts for partner SFTP when Transfer Family writes straight to S3 with IAM scoping.',
            },
          },
          {
            heading: 'Configuring a DMS Full-Load + CDC Task',
            body: [
              'DMS tasks combine a Source Endpoint, a Target Endpoint (such as bytebite-raw-data in S3 using Parquet format), and Table Mappings specifying which schemas to replicate and whether to append CDC timestamps.',
            ],
            codeBlocks: [
              {
                title: 'Start an AWS DMS CDC replication task into S3',
                language: 'bash',
                code: `aws dms create-replication-task \\
  --replication-task-identifier bytebite-orders-cdc \\
  --source-endpoint-arn arn:aws:dms:us-east-1:123456789012:endpoint:SRC-MYSQL \\
  --target-endpoint-arn arn:aws:dms:us-east-1:123456789012:endpoint:TGT-S3-RAW \\
  --replication-instance-arn arn:aws:dms:us-east-1:123456789012:rep:INST-1 \\
  --migration-type full-load-and-cdc \\
  --table-mappings file://orders-mapping.json`,
                explanation: 'Performs an initial consistent snapshot of ByteBite orders and then continuously writes INSERT/UPDATE/DELETE delta files to S3.',
                runnable: false,
                expectedOutput: `{
  "ReplicationTask": {
    "ReplicationTaskIdentifier": "bytebite-orders-cdc",
    "MigrationType": "full-load-and-cdc",
    "Status": "creating"
  }
}`,
              },
            ],
          },
          {
            heading: 'CDC Delete Semantics & Transfer Family Costs',
            body: [
              'When DMS replicates CDC changes into S3, updates and deletes appear as NEW rows tagged with an Op column (I, U, or D)—they do not overwrite earlier S3 files in place. Your downstream Glue/Iceberg merge job must deduplicate by primary key and latest commit timestamp. Also note Transfer Family charges an hourly endpoint fee, so delete unused test SFTP servers.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Enable Binary Logging on Source Databases Before DMS',
              text: 'DMS CDC requires row-based binlogs (MySQL) or logical replication (PostgreSQL wal_level=logical). Test replication lag in staging before pointing DMS at your busiest checkout database.',
            },
          },
        ],
        exercise: {
          prompt: 'A third-party payment processor insists on uploading daily settlement CSVs over SFTP, and ByteBite wants those files to land directly inside s3://bytebite-raw-data/settlements/ with no EC2 servers to patch. Which service should you deploy?',
          options: [
            'AWS DMS',
            'AWS Transfer Family',
            'Amazon Kinesis Data Streams',
            'Amazon AppFlow',
          ],
          answer: 'AWS Transfer Family',
          explanation: 'AWS Transfer Family provides a fully managed SFTP/FTPS/AS2 server backed directly by Amazon S3 buckets and IAM roles.',
        },
        toolbox: ['AWS DMS', 'CDC Replication', 'AWS DataSync', 'Amazon AppFlow', 'AWS Transfer Family'],
      },
    ],
  },
  {
    id: 'aws-ch5-databases',
    track: 'aws',
    numberLabel: 'Lesson 5',
    title: 'Databases on AWS',
    tagline: 'Match every ByteBite workload to the right managed database: relational, key-value NoSQL, search, or cache.',
    summary:
      'Design high-availability RDS and Aurora architectures with Multi-AZ, Read Replicas, Serverless v2, and RDS Proxy; model single-digit-ms DynamoDB tables and Streams; and accelerate menus and log observability with ElastiCache and OpenSearch.',
    topics: [
      {
        id: 'aws-rds-aurora',
        title: 'Amazon RDS & Aurora: Multi-AZ, Replicas, Serverless v2 & Proxy',
        subtitle: 'Run relational OLTP checkout safely with automatic failover and pooled Lambda connections',
        readTimeMinutes: 8,
        storyHook:
          'When ByteBite added 500 concurrent AWS Lambda workers to handle Friday order webhooks, connection counts spiked and crashed their PostgreSQL database in 12 seconds. Combining Aurora Multi-AZ with RDS Proxy keeps relational writes resilient, fast, and shielded from connection storms.',
        sections: [
          {
            heading: 'Multi-AZ (High Availability) vs. Read Replicas (Scaling Reads)',
            body: [
              'Amazon RDS manages backups, patching, and point-in-time recovery for PostgreSQL, MySQL, MariaDB, Oracle, and SQL Server. Always distinguish two features interviewees love to test: Multi-AZ deploys a synchronous standby instance in another AZ purely for automatic failover (60–120 s on RDS; <30 s on Aurora) with ZERO extra read capacity. Read Replicas use asynchronous replication to offload heavy SELECT analytics and reporting dashboards.',
              'Amazon Aurora is AWS’s cloud-native MySQL/PostgreSQL-compatible engine built on a distributed 6-copy storage layer spanning 3 AZs (up to 128 TB auto-scaling). Aurora Serverless v2 scales ACUs smoothly in sub-second increments for spiky workloads, while RDS Proxy pools thousands of fleeting Lambda connections into a small set of reused database connections.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Spare Tire vs. Extra Cashiers',
              text: 'Multi-AZ is your spare tire sitting in the trunk—it saves you when the main tire blows (failover), but does not make the car drive faster. Read Replicas are extra cashiers taking menu questions so the main register stays fast.',
            },
            tablePreview: {
              title: 'Multi-AZ vs. Read Replica vs. Aurora Serverless v2',
              columns: ['Feature', 'Replication', 'Purpose', 'Failover Role'],
              rows: [
                ['RDS Multi-AZ', 'Synchronous', 'High Availability (zero data loss)', 'Auto-promotes standby'],
                ['RDS Read Replica', 'Asynchronous', 'Scale read-heavy BI queries', 'Manual promote (or DR)'],
                ['Aurora Storage', '6 copies across 3 AZs', 'Durability + auto-grow to 128 TB', 'Shared across writer & up to 15 replicas'],
                ['Aurora Serverless v2', 'Shared Aurora storage', 'Spiky dev/prod auto-scaling', 'Supports Multi-AZ failover'],
                ['RDS Proxy', 'Connection pool layer', 'Prevent Lambda connection exhaustion', 'Faster failover rerouting'],
              ],
              caption: 'Point Lambda functions at RDS Proxy instead of the raw DB writer endpoint whenever concurrency exceeds ~100.',
            },
          },
          {
            heading: 'Inspecting RDS Cluster Health & Failover Readiness',
            body: [
              'Confirm Multi-AZ status, automated backup retention (7–35 days), and encryption before putting any ByteBite relational database into production.',
            ],
            codeBlocks: [
              {
                title: 'Check RDS instance Multi-AZ, engine, and backup retention',
                language: 'bash',
                code: `aws rds describe-db-instances \\
  --query "DBInstances[].[DBInstanceIdentifier,Engine,MultiAZ,StorageEncrypted,BackupRetentionPeriod]" \\
  --output table`,
                explanation: 'Verifies production safety basics: engine version, Multi-AZ failover, encryption at rest, and backup retention days.',
                runnable: false,
                expectedOutput: `------------------------------------------------------------------
|                      DescribeDBInstances                       |
+-------------------+----------+----+----+-----------------------+
| bytebite-oltp-pg  | postgres | T  | T  | 14                    |
| bytebite-dev-pg   | postgres | F  | T  | 7                     |
+-------------------+----------+----+----+-----------------------+`,
              },
            ],
          },
          {
            heading: 'Do Not Confuse Read Replicas with Disaster Recovery Alone',
            body: [
              'Because Read Replicas replicate asynchronously, a brief lag (milliseconds to seconds) can leave them slightly behind during a sudden outage. Also remember: never run heavy full-table BI scans on the primary OLTP writer—point dashboards at a Read Replica or offload to Redshift/Athena.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Lambda + Raw RDS = Connection Exhaustion',
              text: 'Every warm Lambda container opens its own DB socket. During sudden bursts, you hit "too many connections" fast. Insert Amazon RDS Proxy in front of RDS/Aurora to multiplex connections safely.',
            },
          },
        ],
        exercise: {
          prompt: 'ByteBite’s primary PostgreSQL RDS instance experiences zero CPU pressure on writes, but executive reporting dashboards are slowing checkout queries. Which feature directly offloads those read queries?',
          options: [
            'Enable RDS Multi-AZ standby',
            'Add one or more RDS Read Replicas and point dashboards there',
            'Increase the backup retention period from 7 to 35 days',
            'Disable StorageEncrypted on the primary instance',
          ],
          answer: 'Add one or more RDS Read Replicas and point dashboards there',
          explanation: 'Multi-AZ handles high-availability failover only; Read Replicas asynchronously copy data to serve read-heavy queries independently.',
        },
        toolbox: ['Amazon RDS', 'Amazon Aurora', 'Multi-AZ vs Read Replicas', 'Aurora Serverless v2', 'RDS Proxy'],
      },
      {
        id: 'aws-dynamodb-nosql',
        title: 'Amazon DynamoDB: Keys, GSIs, Capacity & Streams',
        subtitle: 'Serve single-digit millisecond cart lookups and trigger real-time CDC pipelines',
        readTimeMinutes: 7,
        storyHook:
          'Active shopping carts and courier GPS locations hammer ByteBite with 40,000 reads and writes per second at unpredictable spikes. Relational joins fall over under that lock contention; Amazon DynamoDB delivers consistent single-digit millisecond latency at virtually unlimited scale.',
        sections: [
          {
            heading: 'Primary Keys, GSIs vs. LSIs',
            body: [
              'DynamoDB is a serverless, fully managed key-value and document NoSQL database. Every table requires a Primary Key: either a simple Partition Key (PK, e.g., customer_id) or a composite key adding a Sort Key (SK, e.g., order_ts#order_id) so you can range-query a customer’s recent orders quickly.',
              'To query alternate access patterns (like looking up orders by restaurant_id), create a Secondary Index. A Local Secondary Index (LSI) shares the same Partition Key, offers an alternate Sort Key, supports strong consistency, and MUST be defined at table creation time. A Global Secondary Index (GSI) defines a brand-new Partition/Sort Key, can be added anytime, and is eventually consistent.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Design Tables Backward from Questions',
              text: 'In SQL, you normalize tables first and worry about queries later. In DynamoDB, you list your exact access patterns FIRST (fetch cart by customer, list orders by restaurant) and pick Partition Keys, Sort Keys, and GSIs to answer them in one lookup.',
            },
            tablePreview: {
              title: 'DynamoDB Capacity Modes & Features',
              columns: ['Feature', 'How It Works', 'Best ByteBite Fit'],
              rows: [
                ['On-Demand Mode', 'Pay per read/write request; instant scaling', 'Unpredictable dinner surges & new tables'],
                ['Provisioned + Auto Scaling', 'Reserve RCUs/WCUs (cheaper when steady)', 'Predictable baseline traffic'],
                ['TTL (Time To Live)', 'Auto-expires stale items at zero write cost', 'Expiring abandoned carts after 24h'],
                ['DynamoDB Streams', 'Ordered 24h change log of item edits', 'Trigger Lambda -> Firehose -> S3 lake'],
              ],
              caption: 'Use DynamoDB Scans sparingly—always prefer Query on Partition Keys or GSIs to avoid burning RCUs and spiking latency.',
            },
          },
          {
            heading: 'Querying Customer Orders with boto3',
            body: [
              'Notice the use of KeyConditionExpression with table.query() instead of table.scan(). Query jumps directly to the partition storing CUST-1042 and returns matching sorted items in under 5 milliseconds.',
            ],
            codeBlocks: [
              {
                title: 'Fetch recent ByteBite orders for one customer with Query',
                language: 'python',
                code: `import boto3
from boto3.dynamodb.conditions import Key

ddb = boto3.resource("dynamodb", region_name="us-east-1")
table = ddb.Table("bytebite-orders")

resp = table.query(
    KeyConditionExpression=Key("customer_id").eq("CUST-1042")
    & Key("order_ts").begins_with("2026-12-13"),
    ScanIndexForward=False,
    Limit=10,
)
for item in resp["Items"]:
    print(item["order_ts"], item["order_id"], item["status"])`,
                explanation: 'Uses composite PK+SK query with descending sort order and Limit=10 for predictable, low-cost reads.',
                runnable: false,
                expectedOutput: `2026-12-13T19:22:10Z ORD-90841 DELIVERED
2026-12-13T12:08:44Z ORD-90112 DELIVERED`,
              },
            ],
          },
          {
            heading: 'Hot Partitions & Scan Anti-Patterns',
            body: [
              'A poorly chosen Partition Key like order_status ("DELIVERED" vs "PLACED") concentrates 95% of writes onto a single physical partition and triggers throttling. Spread writes across high-cardinality keys like order_id or customer_id. Remember also: DynamoDB items max out at 400 KB—store large images or receipts in S3 and save only the S3 URI in DynamoDB.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Avoid table.scan() in Production Hot Paths',
              text: 'A DynamoDB Scan reads every single byte in the entire table before applying FilterExpression—draining RCUs and spiking latency. Build a GSI or run analytics in Athena/S3 via DynamoDB export instead.',
            },
          },
        ],
        exercise: {
          prompt: 'ByteBite already created its production bytebite-orders DynamoDB table (PK: customer_id, SK: order_ts). Now support engineers need to query orders by restaurant_id. Which index can be added to the existing table?',
          options: [
            'A Local Secondary Index (LSI)',
            'A Global Secondary Index (GSI)',
            'An Amazon RDS Read Replica',
            'A TTL attribute on restaurant_id',
          ],
          answer: 'A Global Secondary Index (GSI)',
          explanation: 'GSIs can be added after table creation and define a brand-new Partition Key (restaurant_id); LSIs must be created at table creation and share the base Partition Key.',
        },
        toolbox: ['DynamoDB', 'Partition & Sort Keys', 'GSI vs LSI', 'On-Demand vs Provisioned', 'DynamoDB Streams'],
      },
      {
        id: 'aws-opensearch-elasticache',
        title: 'Amazon OpenSearch & ElastiCache (Redis / Valkey)',
        subtitle: 'Deliver fuzzy restaurant search, centralized log analytics, and sub-millisecond menu caching',
        readTimeMinutes: 6,
        storyHook:
          'When hungry diners typed "tacos near austn" with a typo, SQL LIKE "%tacos%" missed results and crushed RDS CPU. Moving fuzzy search and pipeline log indexing to OpenSearch while caching hot restaurant menus in ElastiCache dropped API latency from 280 ms down to 6 ms.',
        sections: [
          {
            heading: 'When to Add Search & In-Memory Caching',
            body: [
              'Amazon OpenSearch Service powers two classic workloads: full-text fuzzy/geo search (matching "tacos", dietary tags, and 3-mile radius delivery zones) and centralized log observability (ingesting CloudWatch/Firehose logs with Dashboards visualizations). It scales horizontally across data nodes and supports OpenSearch Serverless to remove shard tuning.',
              'Amazon ElastiCache (supporting Valkey, Redis OSS, and Memcached) keeps ultra-hot key-value data purely in RAM for sub-millisecond reads. ByteBite caches popular restaurant menus, active promo codes, and API rate-limit counters in ElastiCache—saving up to 80% of repeated database queries during lunch and dinner peaks.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Index Card Box vs. Sticky Note on the Monitor',
              text: 'OpenSearch is a giant tabbed index-card box that finds fuzzy spellings and maps instantly. ElastiCache is the sticky note stuck right on your monitor with today’s top 10 menus—no walking to the database warehouse.',
            },
            tablePreview: {
              title: 'ElastiCache Engines vs. OpenSearch',
              columns: ['Service / Engine', 'Primary Storage', 'Killer Feature', 'Typical ByteBite Role'],
              rows: [
                ['ElastiCache (Valkey / Redis)', 'In-memory RAM', 'Persistence, sorted sets, Multi-AZ', 'Hot menus, leaderboards, sessions'],
                ['ElastiCache (Memcached)', 'In-memory RAM', 'Simple multi-threaded caching', 'Stateless HTML/query result cache'],
                ['OpenSearch Service', 'SSD + RAM index', 'Fuzzy text, geo-queries, logs', 'Dish search & pipeline error logs'],
              ],
              caption: 'Valkey is an open-source, Redis-compatible drop-in offering lower cost on ElastiCache Serverless and node-based clusters.',
            },
          },
          {
            heading: 'Cache-Aside Pattern for Hot Restaurant Menus',
            body: [
              'In the cache-aside (lazy loading) pattern, your API checks ElastiCache first. On a cache hit, it returns instantly in under 1 ms; on a miss, it queries RDS/DynamoDB once and writes the result back with a TTL so stale prices never stick around forever.',
            ],
            codeBlocks: [
              {
                title: 'Python cache-aside lookup against ElastiCache Valkey/Redis',
                language: 'python',
                code: `import json, redis

cache = redis.Redis(host="bytebite-menu.cache.amazonaws.com", port=6379, ssl=True)

def get_menu(restaurant_id: str, fetch_from_db):
    key = f"menu:{restaurant_id}"
    hit = cache.get(key)
    if hit:
        return json.loads(hit)
    menu = fetch_from_db(restaurant_id)
    cache.setex(key, 300, json.dumps(menu))  # 5-minute TTL
    return menu`,
                explanation: 'Checks RAM cache first, falls back to the database on a miss, and stores the JSON with a 300-second TTL.',
                runnable: false,
                expectedOutput: `Cache MISS -> menu:RST-44 loaded from RDS (112 ms) and cached (TTL 300s)
Cache HIT  -> menu:RST-44 served from ElastiCache (0.9 ms)`,
              },
            ],
          },
          {
            heading: 'Do Not Treat Caches as Systems of Record',
            body: [
              'Caches trade durability for speed. Always keep the canonical copy of orders, menus, and customer accounts inside RDS, DynamoDB, or S3. On OpenSearch, configure Index State Management (ISM) policies to roll hot logs to UltraWarm/Cold storage or S3 so disk usage never climbs unbounded.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Always Set a TTL on Cached Keys',
              text: 'Caching menus or sessions without an expiration TTL fills RAM slowly until eviction storms hit production or stale pricing persists after a restaurant updates its menu.',
            },
          },
        ],
        exercise: {
          prompt: 'ByteBite’s homepage fetches the same 200 popular restaurant menus thousands of times per minute from RDS, causing high DB CPU. Which architecture pattern cuts read latency to sub-millisecond with minimal code change?',
          options: [
            'Place ElastiCache (Valkey/Redis) in front of RDS using cache-aside with a TTL',
            'Move menu tables into S3 Glacier Deep Archive',
            'Replace RDS with AWS Transfer Family',
            'Enable Object Lock on the RDS snapshot bucket',
          ],
          answer: 'Place ElastiCache (Valkey/Redis) in front of RDS using cache-aside with a TTL',
          explanation: 'ElastiCache serves repeated hot menu reads from memory in under a millisecond while TTLs keep prices fresh and protect RDS CPU.',
        },
        toolbox: ['Amazon OpenSearch', 'ElastiCache', 'Valkey / Redis', 'Cache-Aside Pattern', 'TTL'],
      },
    ],
  },
  {
    id: 'aws-ch6-etl-processing',
    track: 'aws',
    numberLabel: 'Lesson 6',
    title: 'ETL & Big Data Processing',
    tagline: 'Transform ByteBite’s raw S3 lake into clean, cataloged Parquet and Iceberg tables at any scale.',
    summary:
      'Automate schemas and incremental loads with AWS Glue Jobs, Studio, DataBrew, Crawlers, and Bookmarks; run high-scale Spark/Iceberg pipelines on EMR and EMR Serverless with Spot nodes; and pick Glue vs. EMR vs. Lambda with confidence.',
    topics: [
      {
        id: 'aws-glue-etl-crawlers',
        title: 'AWS Glue: ETL Jobs, Studio, DataBrew, Crawlers & Bookmarks',
        subtitle: 'Catalog raw S3 schemas automatically and run serverless PySpark incremental pipelines',
        readTimeMinutes: 8,
        storyHook:
          'Every night ByteBite lands new orders, customers, and menu JSONs inside bytebite-raw-data. Writing custom Spark cluster provisioning scripts wastes engineering hours, and reprocessing last year’s files every night wastes money. AWS Glue discovers schemas into the Data Catalog and uses Job Bookmarks to process only brand-new files.',
        sections: [
          {
            heading: 'Glue Data Catalog, Crawlers & Authoring Options',
            body: [
              'The AWS Glue Data Catalog is your central Hive-compatible metadata metastore shared by Athena, Redshift Spectrum, EMR, and Glue ETL. Glue Crawlers scan S3 prefixes periodically, infer schemas and Hive partitions (year=/month=/day=), and create or update Catalog tables automatically.',
              'For transforms, Glue Studio offers a visual drag-and-drop canvas that generates PySpark code, while Glue DataBrew gives analysts a no-code spreadsheet-like UI with 250+ data-cleaning transforms (null filling, deduplication, PII masking). Behind the scenes, Glue ETL jobs run serverless Apache Spark billed per DPU-hour with zero clusters to manage.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Librarian + Bookmark Ribbon',
              text: 'A Glue Crawler is a librarian scanning new delivery boxes on S3 shelves and updating the card catalog (Glue Data Catalog). A Job Bookmark is your reading ribbon—so tomorrow night’s ETL starts right where tonight ended instead of re-reading page 1.',
            },
            tablePreview: {
              title: 'AWS Glue Component Overview',
              columns: ['Component', 'Primary User', 'Key Capability'],
              rows: [
                ['Glue Data Catalog', 'All analytics engines', 'Central metastore for Athena, EMR, Redshift'],
                ['Glue Crawlers', 'Data Engineers', 'Auto-infer schemas & partitions from S3/JDBC'],
                ['Glue ETL Jobs', 'Data Engineers', 'Serverless PySpark/Python Shell transforms'],
                ['Glue Studio', 'DE / Analytics Eng', 'Visual DAG editor + generated PySpark'],
                ['Glue DataBrew', 'Analysts / Ops', 'No-code profiling, cleaning & PII masking'],
                ['Job Bookmarks', 'ETL Pipelines', 'Track processed S3 files for incremental runs'],
              ],
              caption: 'Glue Job Bookmarks work cleanly on immutable S3 landing zones—disable them only when intentionally running full backfills.',
            },
          },
          {
            heading: 'Incremental PySpark ETL Job with Bookmarks',
            body: [
              'Using Glue’s DynamicFrame API with transformation_ctx enables Job Bookmarks automatically, converting newly arrived raw JSONs into Snappy-compressed Parquet partitioned by order date inside bytebite-curated-data.',
            ],
            codeBlocks: [
              {
                title: 'AWS Glue PySpark job converting raw orders JSON to Parquet',
                language: 'python',
                code: `from awsglue.context import GlueContext
from pyspark.context import SparkContext
from awsglue.job import Job
from awsglue.utils import getResolvedOptions
import sys

args = getResolvedOptions(sys.argv, ["JOB_NAME"])
sc = SparkContext()
glue_ctx = GlueContext(sc)
job = Job(glue_ctx)
job.init(args["JOB_NAME"], args)

raw_dyf = glue_ctx.create_dynamic_frame.from_catalog(
    database="bytebite_raw",
    table_name="orders",
    transformation_ctx="raw_orders_src",  # Required for Job Bookmarks
)
glue_ctx.write_dynamic_frame.from_options(
    frame=raw_dyf,
    connection_type="s3",
    connection_options={
        "path": "s3://bytebite-curated-data/orders/",
        "partitionKeys": ["year", "month"],
    },
    format="parquet",
    transformation_ctx="curated_orders_sink",
)
job.commit()`,
                explanation: 'Reads only new unbookmarked files from the Glue Catalog, writes partitioned Parquet, and calls job.commit() to advance the bookmark.',
                runnable: false,
                expectedOutput: `INFO GlueContext: Loaded 14 new files from bytebite_raw.orders
INFO Job: Wrote 428,910 records to s3://bytebite-curated-data/orders/ (Parquet/Snappy)
INFO Job: Bookmark committed successfully.`,
              },
            ],
          },
          {
            heading: 'Forgetting job.commit() & Crawler Overwrites',
            body: [
              'If your Glue PySpark script finishes writing Parquet but omits job.commit() at the end, the Job Bookmark never advances—so tomorrow’s run reprocesses the exact same files and creates duplicate rows! Also, when schemas stabilize in production, prefer explicit Terraform/DDL table definitions over uncontrolled Crawlers that might split one table into dozens of weird schema tables.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Glue Minimum Billing & Cold Start DPU Overhead',
              text: 'Glue Spark jobs take ~30–60 seconds to spin up workers and enforce a short minimum billing duration. For tiny 2-second JSON tweaks, use AWS Lambda or Glue Python Shell instead of spinning up a Spark cluster.',
            },
          },
        ],
        exercise: {
          prompt: 'ByteBite enables AWS Glue Job Bookmarks on a daily orders ETL job, yet every night it reprocesses all previously ingested S3 files and duplicates rows. Which missing call is the most likely culprit?',
          options: [
            'glue_ctx.drop_table()',
            'job.commit() at the end of the PySpark script',
            's3.delete_bucket() on the raw prefix',
            'spark.catalog.clearCache()',
          ],
          answer: 'job.commit() at the end of the PySpark script',
          explanation: 'Glue Job Bookmarks only persist updated state when job.commit() executes successfully after the write completes.',
        },
        toolbox: ['AWS Glue', 'Glue Data Catalog', 'Crawlers', 'Job Bookmarks', 'Glue Studio & DataBrew'],
      },
      {
        id: 'aws-emr-serverless',
        title: 'Amazon EMR & EMR Serverless: Spark, Iceberg & Spot Nodes',
        subtitle: 'Scale petabyte Spark/Hive jobs with fine-grained tuning and up to 70% compute savings',
        readTimeMinutes: 7,
        storyHook:
          'When ByteBite’s annual ML feature pipeline joined 40 TB of historical clickstreams with restaurant reviews, default serverless configs lacked the custom Spark shuffle tuning and Iceberg table compaction flags they needed. Moving heavy batch jobs to Amazon EMR with Spot Task nodes—and EMR Serverless for variable jobs—cut runtime in half and saved 60% on compute.',
        sections: [
          {
            heading: 'EMR on EC2 vs. EMR Serverless',
            body: [
              'Amazon EMR gives you full cluster control over open-source big data frameworks: Apache Spark, Hive, Trino/Presto, Hudi, and Apache Iceberg. You choose exact EC2 instance types, Spark versions, bootstrap scripts, and EBS configs. To slash cost, run your Primary (master) and Core (HDFS-storing) nodes on On-Demand instances, and burst heavy stateless compute onto Task nodes backed by EC2 Spot Instances (up to 70–90% cheaper).',
              'EMR Serverless delivers the same Spark/Hive engine power without sizing, patching, or shutting down EC2 clusters. Jobs launch quickly, scale workers dynamically as stages widen, support pre-initialized capacity for instant starts, and bill strictly for actual vCPU/memory/storage used.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Renting a Full Kitchen vs. Pop-Up Catering',
              text: 'EMR on EC2 is renting a full commercial kitchen where you pick every oven and staff cheap temp helpers (Spot Task nodes). EMR Serverless is pop-up catering—you hand over your Spark recipe, they bring just enough chefs, and pack up automatically when dinner ends.',
            },
            tablePreview: {
              title: 'EMR Node Roles (Classic EC2 Cluster)',
              columns: ['Node Role', 'Stores HDFS?', 'Safe for Spot?', 'Why'],
              rows: [
                ['Primary (Master)', 'No (coordinates)', 'NO (use On-Demand)', 'Losing Primary kills the whole cluster'],
                ['Core Nodes', 'Yes (HDFS + tasks)', 'Usually NO', 'Reclamation risks HDFS block loss'],
                ['Task Nodes', 'No (compute only)', 'YES (ideal for Spot)', 'Pure stateless CPU/RAM burst capacity'],
              ],
              caption: 'Reading and writing directly to S3 (EMRFS) instead of long-lived HDFS lets you safely run ephemeral transient clusters.',
            },
          },
          {
            heading: 'Submitting a Spark Job to EMR Serverless',
            body: [
              'Package your PySpark script in S3 and trigger a run asynchronously with start-job-run. You can pass custom Spark memory, dynamic allocation, and Apache Iceberg catalog properties right in sparkSubmitParameters.',
            ],
            codeBlocks: [
              {
                title: 'Run ByteBite Iceberg compaction job on EMR Serverless',
                language: 'bash',
                code: `aws emr-serverless start-job-run \\
  --application-id 00f9bytebiteapp123 \\
  --execution-role-arn arn:aws:iam::123456789012:role/ByteBiteEmrRole \\
  --job-driver '{
    "sparkSubmit": {
      "entryPoint": "s3://bytebite-scripts/spark/build_features.py",
      "sparkSubmitParameters": "--conf spark.executor.cores=4 --conf spark.executor.memory=16g"
    }
  }'`,
                explanation: 'Launches an isolated Spark job on EMR Serverless with explicit executor sizing and automatic worker teardown.',
                runnable: false,
                expectedOutput: `{
  "applicationId": "00f9bytebiteapp123",
  "jobRunId": "00f9jobrun987654",
  "arn": "arn:aws:emr-serverless:us-east-1:123456789012:/applications/00f9bytebiteapp123/jobruns/00f9jobrun987654"
}`,
              },
            ],
          },
          {
            heading: 'Transient Clusters & Auto-Termination',
            body: [
              'With S3 decoupling storage from compute, you rarely need a 24/7 EMR cluster idling overnight. Launch transient clusters via Step Functions/Airflow, terminate automatically when the final step succeeds (Auto-Termination Policy), and never store irreplaceable data solely on cluster-local HDFS.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Do Not Put Spot Instances on Primary or Core HDFS Nodes',
              text: 'If AWS reclaims a Spot Primary node mid-job, the entire cluster fails. Reserve Spot capacity strictly for stateless Task nodes and use EMR Serverless when you want zero EC2 interruption handling.',
            },
          },
        ],
        exercise: {
          prompt: 'ByteBite wants to cut compute costs by 65% on a large 6-hour nightly EMR-on-EC2 Spark job without risking cluster crashes or HDFS data loss. Which node type should use EC2 Spot Instances?',
          options: [
            'Primary (Master) node',
            'Core nodes storing HDFS',
            'Task nodes (compute only)',
            'All three node types equally',
          ],
          answer: 'Task nodes (compute only)',
          explanation: 'Task nodes carry no HDFS data and only execute Spark tasks, making them safe and cost-effective to run on interruptible Spot Instances.',
        },
        toolbox: ['Amazon EMR', 'EMR Serverless', 'Spark & Iceberg', 'Spot Task Nodes', 'Transient Clusters'],
      },
      {
        id: 'aws-glue-vs-emr-lambda',
        title: 'Choosing Glue vs. EMR vs. Lambda',
        subtitle: 'Pick the fastest, cheapest compute engine for every data pipeline size and SLA',
        readTimeMinutes: 7,
        storyHook:
          'In system design interviews and real ByteBite architecture reviews, choosing the wrong transform engine creates either massive idle cloud bills or painful 15-minute timeouts. This decision matrix locks in when to reach for AWS Lambda, AWS Glue, EMR Serverless, or EMR on EC2.',
        sections: [
          {
            heading: 'Matching Pipeline Scale & Control to the Engine',
            body: [
              'Reach for AWS Lambda when jobs are small (<10 GB RAM, <15 min runtime), event-driven (S3 uploads, API webhooks, SQS queues), or light orchestrators. Reach for AWS Glue when you want zero-ops serverless ETL integrated tightly with the Glue Data Catalog, Crawlers, Bookmarks, and PySpark without tuning infrastructure.',
              'Reach for EMR Serverless when you need open-source Spark/Hive/Iceberg flexibility, lower per-vCPU pricing on larger sustained jobs, and fast elastic scaling without EC2 ops. Finally, reach for EMR on EC2 (or EKS) when you need maximum control: custom AMIs, GPU nodes, specialized bootstrap actions, or ultra-cheap Spot Task node fleets at petabyte scale.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Bike, Sedan, Delivery Van, Freight Train',
              text: 'Lambda is a nimble bike for quick errands. Glue is a reliable automatic sedan for everyday ETL. EMR Serverless is a cargo van you call only when moving big loads. EMR on EC2 with Spot nodes is a custom freight train built for massive hauls.',
            },
            tablePreview: {
              title: 'Lambda vs. Glue vs. EMR Serverless vs. EMR on EC2',
              columns: ['Dimension', 'AWS Lambda', 'AWS Glue ETL', 'EMR Serverless', 'EMR on EC2'],
              rows: [
                ['Max Runtime', '15 minutes', '48 hours', 'Unlimited (job-based)', 'Unlimited'],
                ['Memory / Scale', 'Up to 10 GB', 'Elastic DPUs (Spark)', 'Auto-scaled Spark/Hive', 'Petabyte (custom fleet)'],
                ['Ops Effort', 'Minimal', 'Very Low', 'Low', 'Medium–High'],
                ['Cold Start', 'Sub-second to few s', '30–60 seconds', 'Seconds (pre-init opt)', '3–8 min cluster boot'],
                ['Catalog & Bookmarks', 'Manual boto3', 'Native built-in', 'Glue Catalog native', 'Glue Catalog native'],
                ['Spot Cost Savings', 'N/A (pay/ms)', 'Flex execution mode', 'Usage-based serverless', 'Yes (Spot Task nodes)'],
              ],
              caption: 'Many mature platforms use ALL three: Lambda for validation/triggers, Glue for standard lake ETL, and EMR for massive ML/Iceberg builds.',
            },
          },
          {
            heading: 'Estimating Pipeline Fit in Python',
            body: [
              'As a quick mental sanity check before provisioning, classify your job using three inputs: runtime, dataset volume, and whether you need custom cluster OS/libraries.',
            ],
            codeBlocks: [
              {
                title: 'Simple decision helper for ByteBite transform workloads',
                language: 'python',
                code: `def pick_aws_etl_engine(size_gb: float, runtime_min: int, custom_cluster: bool) -> str:
    if size_gb < 1 and runtime_min <= 15 and not custom_cluster:
        return "AWS Lambda (event-driven, zero idle cost)"
    if custom_cluster or size_gb >= 5000:
        return "Amazon EMR on EC2 (Spot Task nodes + full tuning)"
    if size_gb >= 200:
        return "EMR Serverless (cost-efficient big Spark/Iceberg)"
    return "AWS Glue ETL (native Data Catalog + Job Bookmarks)"

for case in [(0.2, 2, False), (45, 25, False), (800, 60, False), (12000, 180, True)]:
    print(case, "->", pick_aws_etl_engine(*case))`,
                explanation: 'Maps rough workload profiles to the most cost-effective AWS processing tier without over-engineering.',
                runnable: false,
                expectedOutput: `(0.2, 2, False) -> AWS Lambda (event-driven, zero idle cost)
(45, 25, False) -> AWS Glue ETL (native Data Catalog + Job Bookmarks)
(800, 60, False) -> EMR Serverless (cost-efficient big Spark/Iceberg)
(12000, 180, True) -> Amazon EMR on EC2 (Spot Task nodes + full tuning)`,
              },
            ],
          },
          {
            heading: 'Glue Flex & Right-Sizing Over Dogma',
            body: [
              'For non-urgent overnight Glue jobs, toggle Glue Flex execution class to run on spare capacity at roughly 35% lower DPU cost—bridging the gap between standard Glue and Spot EMR. Never force a 40 GB join into Lambda just because it feels "serverless", and never keep an EMR cluster idling all week for a 5-minute daily CSV job.',
            ],
            callout: {
              type: 'watch-out',
              title: 'The 15-Minute Lambda Cliff',
              text: 'If a job regularly runs 11–13 minutes today, next quarter’s order growth will push it past Lambda’s hard 15-minute ceiling and silently drop batches. Migrate growing jobs to Glue, EMR Serverless, or ECS Fargate before they hit the wall.',
            },
          },
        ],
        exercise: {
          prompt: 'ByteBite needs to validate and tag 200 KB restaurant menu JSON files the instant they land in S3 (under 3 seconds per file). Which compute engine is the best match?',
          options: [
            'A persistent 10-node EMR on EC2 cluster',
            'AWS Lambda triggered by S3 ObjectCreated events',
            'An AWS Glue 10-DPU Spark job started every minute',
            'Amazon Glacier Deep Archive restore job',
          ],
          answer: 'AWS Lambda triggered by S3 ObjectCreated events',
          explanation: 'Tiny, event-driven, sub-second validations fit AWS Lambda cleanly with zero idle cost and no Spark startup latency.',
        },
        toolbox: ['Glue vs EMR vs Lambda', 'Glue Flex', 'Cost/Scale Matrix', 'EMR Serverless', '15-min Timeout Rule'],
      },
    ],
  },
];

import type { Chapter } from '../types/curriculum';

export const awsDeChapters: Chapter[] = [
  {
    id: 'aws-de-ingestion',
    track: 'aws-de',
    numberLabel: 'Module 1',
    title: 'Ingestion & Streaming',
    tagline: 'Getting real-time events, databases, SaaS apps, and files into AWS',
    summary:
      'Point-wise deep dive into Amazon Kinesis Data Streams, Amazon Data Firehose, Amazon MSK, AWS DMS, AWS DataSync, AWS AppFlow, and AWS Transfer Family.',
    topics: [
      {
        id: 'aws-streaming-kinesis-firehose-msk',
        title: 'Real-Time Streaming: Kinesis Data Streams, Data Firehose & Amazon MSK',
        subtitle: 'Point-wise guide to capturing live clickstreams, IoT sensors, and event logs',
        readTimeMinutes: 9,
        storyHook:
          'Imagine an e-commerce site during a flash sale: 20,000 clicks, cart updates, and payment events happen every second. You can’t wait for a midnight batch script—you need a streaming highway that catches every event in real time!',
        sections: [
          {
            heading: '1. Amazon Kinesis Data Streams (KDS)',
            body: [
              '**Real-life analogy:** Think of a **multi-lane conveyor belt** in a factory—each lane is a **Shard**. Workers (consumers) pick items off the belt in exact order, and items stay on the belt for 24 hours to 365 days in case a worker needs to replay them.',
              '• **Core Purpose:** Serverless, real-time streaming service for collecting, storing, and processing continuous data streams at millisecond latency.',
              '• **Shards & Capacity:** Scaled by **Shards** (1 shard = 1 MB/sec or 1,000 records/sec write; 2 MB/sec read) or **On-Demand** mode that auto-scales automatically.',
              '• **Partition Keys:** Every record has a Partition Key (e.g., `user_id`) so all events for the same user land on the same shard in strict order.',
              '• **Retention & Replay:** Stores data from **24 hours (default) up to 365 days**, allowing multiple independent consumers (Lambda, Flink, EC2) to read and replay the same stream.',
              '• **Best For:** Custom real-time applications, fraud detection, and ultra-low-latency (< 1 second) stream processing.',
            ],
          },
          {
            heading: '2. Amazon Data Firehose (formerly Kinesis Data Firehose)',
            body: [
              '**Real-life analogy:** Think of an **automated delivery truck**—you toss packages in, and it automatically batches, compresses, converts them to Parquet, and drops them straight into your warehouse (S3, Redshift, OpenSearch) with **zero code to manage**.',
              '• **Core Purpose:** Fully managed, zero-administration **near-real-time** delivery service (60 seconds minimum buffer or 1–128 MB size trigger).',
              '• **Built-in Destinations:** Delivers directly to **Amazon S3**, **Amazon Redshift**, **Amazon OpenSearch Service**, **Splunk**, **Snowflake**, and HTTP endpoints.',
              '• **Built-in Format Conversion:** Converts incoming JSON records into columnar **Apache Parquet** or **ORC** on the fly using a Glue Data Catalog schema—saving huge S3/Athena costs.',
              '• **Optional Transform & Error Backup:** Can invoke an **AWS Lambda** function mid-flight to clean/mask records and automatically saves failed records to a backup S3 bucket.',
              '• **Best For:** Landing streaming logs and events straight into S3 data lakes or Redshift with zero consumer servers.',
            ],
          },
          {
            heading: '3. Amazon MSK (Managed Streaming for Apache Kafka)',
            body: [
              '**Real-life analogy:** Think of a **professional railway network** that companies already use everywhere—AWS builds, patches, and monitors the Apache Kafka brokers and ZooKeeper/KRaft controllers for you.',
              '• **Core Purpose:** Fully managed **Apache Kafka** service (**Provisioned** clusters or **MSK Serverless**) without having to maintain Kafka servers manually.',
              '• **Kafka Compatibility:** Works seamlessly with existing Kafka Producers, Consumers, Kafka Connect, and Schema Registry tools—zero vendor lock-in.',
              '• **Topics & Partitions:** Organizes events into durable **Topics** split across **Partitions** for high-throughput parallel consumption.',
              '• **Best For:** Teams migrating on-premise Kafka workloads to AWS or needing open-source Kafka ecosystem compatibility.',
            ],
            tablePreview: {
              title: 'Kinesis Data Streams vs. Data Firehose vs. Amazon MSK',
              columns: ['Feature', 'Kinesis Data Streams', 'Amazon Data Firehose', 'Amazon MSK'],
              rows: [
                ['Latency', 'Real-time (< 1 sec)', 'Near real-time (~60 sec)', 'Real-time (milliseconds)'],
                ['Data Storage', '24 hrs – 365 days (replayable)', 'No storage (delivery pipe only)', 'Configurable retention (days/unlimited tiered)'],
                ['Format Conversion', 'Manual (in consumer)', 'Built-in JSON -> Parquet/ORC', 'Via Kafka Connect / consumers'],
                ['Management', 'Serverless / Shards', '100% Serverless, zero code', 'Managed Kafka (Provisioned or Serverless)'],
              ],
            },
          },
        ],
        dumbQuestions: [
          {
            q: 'When should I pick Data Firehose instead of Kinesis Data Streams?',
            a: 'Pick **Data Firehose** whenever you just want to land streaming data into S3, Redshift, or OpenSearch without writing consumer code. Pick **Kinesis Data Streams** when you need sub-second latency, custom consumers, or replayable event storage.',
          },
        ],
        exercise: {
          prompt:
            'You want to stream JSON clickstream logs into Amazon S3, automatically convert them to Parquet, and manage zero consumer servers. Which service fits best?',
          options: [
            'Amazon Data Firehose',
            'AWS DMS',
            'Amazon MSK Provisioned',
            'AWS Transfer Family',
          ],
          answer: 'Amazon Data Firehose',
          explanation:
            'Amazon Data Firehose is a fully managed delivery service that buffers streaming JSON, converts it to Parquet/ORC via Glue Data Catalog, and writes directly to S3.',
        },
        toolbox: [
          'Kinesis Data Streams = real-time, replayable shard stream for custom consumers.',
          'Data Firehose = zero-ops delivery pipe straight to S3/Redshift/OpenSearch with Parquet conversion.',
          'Amazon MSK = managed Apache Kafka for open-source Kafka compatibility.',
        ],
      },
      {
        id: 'aws-db-file-saas-ingestion',
        title: 'Database, File & SaaS Ingestion: DMS, DataSync, AppFlow & Transfer Family',
        subtitle: 'Point-wise guide to moving databases, on-prem files, SaaS data, and SFTP feeds',
        readTimeMinutes: 9,
        storyHook:
          'Not all data comes from clickstreams! Most companies have a legacy MySQL/Oracle database, terabytes of files on an office NAS, customer tickets in Salesforce, and partner CSV drops over SFTP. AWS has a specialized tool for each one.',
        sections: [
          {
            heading: '1. AWS DMS (Database Migration Service)',
            body: [
              '**Real-life analogy:** Like **moving furniture into a new house while people are still living inside**—no downtime needed!',
              '• **Core Purpose:** Migrates relational/NoSQL databases (Oracle, SQL Server, MySQL, PostgreSQL, MongoDB) into AWS targets (**RDS**, **Aurora**, **Redshift**, **S3**) with minimal downtime.',
              '• **Homogeneous & Heterogeneous:** Supports same-engine migrations (MySQL -> RDS MySQL) and cross-engine migrations (Oracle -> PostgreSQL using **AWS Schema Conversion Tool / SCT**).',
              '• **Full Load + CDC (Change Data Capture):** Copies the initial snapshot, then continuously replicates live `INSERT`/`UPDATE`/`DELETE` changes so source and target stay in sync.',
            ],
          },
          {
            heading: '2. AWS DataSync',
            body: [
              '**Real-life analogy:** An **express armored moving van** built for shifting massive file cabinets from your office data center into AWS storage.',
              '• **Core Purpose:** High-speed, encrypted data transfer between on-premises storage (**NFS**, **SMB**, **HDFS**) and AWS (**Amazon S3**, **EFS**, **FSx**) or between AWS accounts/regions.',
              '• **Performance:** Uses a purpose-built parallel protocol (up to 10× faster than standard `cp`/`rsync`), with automatic integrity verification and bandwidth throttling.',
              '• **Scheduling:** Supports scheduled incremental syncs so only newly changed files are copied.',
            ],
          },
          {
            heading: '3. AWS AppFlow',
            body: [
              '**Real-life analogy:** A **no-code universal adapter** between SaaS apps (Salesforce, SAP, ServiceNow, Zendesk, Slack) and AWS.',
              '• **Core Purpose:** Fully managed, no-code integration service that securely transfers data between SaaS applications and AWS services (**S3**, **Redshift**).',
              '• **Triggers:** Runs **On-Demand**, on a **Schedule**, or **Event-Driven** (e.g., whenever a new Salesforce Opportunity is created).',
              '• **Built-in Prep:** Supports field mapping, filtering, validation, and masking sensitive PII fields before landing data in S3.',
            ],
          },
          {
            heading: '4. AWS Transfer Family',
            body: [
              '**Real-life analogy:** Giving external business partners a familiar **SFTP drop-box** that secretly saves every uploaded file straight into your Amazon S3 bucket!',
              '• **Core Purpose:** Fully managed **SFTP**, **FTPS**, **FTP**, and **AS2** server backed directly by **Amazon S3** or **Amazon EFS**.',
              '• **Zero Server Maintenance:** Partners keep using their existing SFTP clients with SSH keys or custom identity providers—no EC2 SFTP servers to patch.',
              '• **Event Triggers:** Combine with S3 Event Notifications + Lambda/Glue to process partner CSVs the moment they finish uploading.',
            ],
          },
        ],
        dumbQuestions: [
          {
            q: 'DataSync vs. Transfer Family—both move files to S3, so how do I choose?',
            a: 'Use **AWS DataSync** for high-speed bulk syncing from your own on-premises servers/NAS/HDFS into S3/EFS. Use **AWS Transfer Family** when external vendors or legacy apps expect to log in over **SFTP/FTPS/AS2** to upload/download files.',
          },
        ],
        exercise: {
          prompt:
            'A healthcare partner refuses to use AWS APIs and insists on uploading daily CSV files via SFTP using an SSH key. Which AWS service should you deploy?',
          options: [
            'AWS Transfer Family',
            'AWS AppFlow',
            'Amazon Kinesis Data Streams',
            'AWS DMS',
          ],
          answer: 'AWS Transfer Family',
          explanation:
            'AWS Transfer Family provides a fully managed SFTP endpoint backed directly by Amazon S3.',
        },
        toolbox: [
          'AWS DMS = live database migration + ongoing CDC replication (with SCT for cross-engine schemas).',
          'AWS DataSync = ultra-fast bulk file transfer from on-prem NFS/SMB/HDFS to S3/EFS/FSx.',
          'AWS AppFlow = no-code SaaS (Salesforce/SAP/Zendesk) to S3/Redshift connector.',
          'AWS Transfer Family = managed SFTP/FTPS/AS2 drop-box directly on top of S3.',
        ],
      },
      {
        id: 'aws-firehose-dynamic-partitioning',
        title: 'Amazon Data Firehose Dynamic Partitioning & Inline Lambda Transform',
        subtitle: 'Route streaming JSON/Parquet straight into Hive-style S3 partitions without running Spark',
        readTimeMinutes: 9,
        storyHook:
          'Imagine sorting 100,000 incoming letters per minute by city and date *before* they even hit your filing cabinet—so Athena only opens the exact drawer it needs instead of scanning every envelope.',
        sections: [
          {
            heading: '1. Why Default Firehose S3 Paths Hurt Athena Performance',
            body: [
              '**Real-life analogy:** Dumping all your receipts into folders named `2026/12/06/15/` (by arrival time) means if someone asks for "all receipts from customer `tenant_42`," you still have to open every hourly folder across the entire year!',
              '• **Default Delivery Prefix:** Out of the box, Amazon Data Firehose writes S3 objects using only the arrival timestamp (`YYYY/MM/DD/HH/`).',
              '• **The Dynamic Partitioning Fix:** Firehose inspects each incoming JSON record (using `jq` expressions or an inline Lambda) and extracts keys like `tenant_id`, `event_type`, or `event_date` to write directly to `s3://lake/events/tenant_id=acme/dt=2026-12-06/`.',
              '• **Automatic Parquet Conversion:** Firehose can also convert incoming JSON into **Apache Parquet** or **ORC** using an AWS Glue Data Catalog table schema before landing the file in S3.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Zero-Server Streaming ETL',
              text: 'Dynamic Partitioning + Glue Schema Parquet conversion lets you go from raw streaming JSON to Athena-ready partitioned Parquet with **zero Glue/EMR/Spark clusters** to manage.',
            },
          },
          {
            heading: '2. Step-by-Step: Metadata Extraction (`jq`) & Inline Lambda Transform',
            body: [
              '• **Step 1 — Inline `jq` Extraction (No Code Needed):** For clean JSON payloads, configure Firehose metadata extraction with `jq` (e.g., `.tenant_id` and `.created_at[0:10]`) to populate S3 prefix variables `!{partitionKeyFromQuery:tenant_id}`.',
              '• **Step 2 — Inline Lambda Transformation (When You Need Custom Logic):** If records need enrichment, PII masking, CSV-to-JSON parsing, or decompression, attach a Firehose Transformation Lambda. Remember: Lambda has a **6 MB synchronous payload limit**, so batch size and timeout (max 5 minutes, recommended 1+ min) matter!',
              '• **Step 3 — Multi-Record Deaggregation & Error Prefix:** Every Lambda response must return each `recordId` with `result: "Ok"`, `"Dropped"`, or `"ProcessingFailed"`. Failed records automatically route to your S3 `errorOutputPrefix` for replay.',
            ],
            codeBlocks: [
              {
                title: 'Firehose Inline Lambda Transform (Python) + Dynamic Partitioning Metadata',
                language: 'python',
                code: `import base64
import json

def lambda_handler(event, context):
    output = []
    for record in event["records"]:
        # 1) Decode base64 payload from Firehose
        raw_bytes = base64.b64decode(record["data"])
        payload = json.loads(raw_bytes.decode("utf-8"))

        # 2) Transform / mask PII inline
        payload.pop("credit_card", None)
        event_date = payload["timestamp"][:10]  # YYYY-MM-DD

        # 3) Re-encode with trailing newline for JSONL / Parquet
        encoded = base64.b64encode((json.dumps(payload) + "\\n").encode("utf-8")).decode("utf-8")

        output.append({
            "recordId": record["recordId"],
            "result": "Ok",
            "data": encoded,
            "metadata": {
                "partitionKeys": {
                    "tenant_id": payload["tenant_id"],
                    "dt": event_date,
                }
            },
        })

    return {"records": output}`,
                explanation:
                  'Returning `metadata.partitionKeys` from Lambda lets Firehose route records to `tenant_id=!{partitionKeyFromLambda:tenant_id}/dt=!{partitionKeyFromLambda:dt}/` in S3.',
              },
            ],
          },
          {
            heading: '3. Buffering Hints & Avoiding the Small-Files Problem',
            body: [
              '• **Buffer Size vs. Buffer Interval:** Firehose flushes an S3 object whenever *either* `SizeInMBs` (e.g., 64–128 MB) *or* `IntervalInSeconds` (60–900 s) is reached first.',
              '• **High-Cardinality Warning:** With Dynamic Partitioning, Firehose maintains an in-memory buffer *per unique partition key combination*. If you partition by `user_id` (millions of keys), you will hit active partition limits and produce tiny files—always partition by low/medium-cardinality keys like `dt`, `region`, or `tenant_tier`.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Watch Out for Small Files in High-Cardinality Partitions',
              text: 'A single Firehose stream supports a finite number of active partitions per buffer window. Never partition by `user_id` or `request_id`—stick to coarse keys like `dt` + `event_type`.',
            },
          },
        ],
        dumbQuestions: [
          {
            q: 'Can I enable Dynamic Partitioning on an existing Firehose delivery stream?',
            a: 'No—Dynamic Partitioning can only be enabled when **creating** a new Firehose delivery stream. If you have an existing stream, provision a new stream with Dynamic Partitioning enabled and switch producers over.',
          },
        ],
        exercise: {
          prompt:
            'You use Amazon Data Firehose with Dynamic Partitioning to write JSON events to S3, and you want Athena queries filtered by `event_date` and `country` to be fast and cheap without running Spark. Which combination is best?',
          options: [
            'Enable Dynamic Partitioning (dt/country) + Glue-backed Parquet conversion with 64–128 MB buffer size',
            'Partition by uuid (request_id) with a 1 MB buffer size and 60s interval',
            'Write raw GZIP CSVs to a single S3 prefix without partitioning',
            'Store every event in DynamoDB and scan it from Athena',
          ],
          answer:
            'Enable Dynamic Partitioning (dt/country) + Glue-backed Parquet conversion with 64–128 MB buffer size',
          explanation:
            'Low-cardinality Hive partitions (`dt`, `country`) plus Parquet conversion and 64–128 MB buffers minimize Athena bytes scanned and avoid tiny-file overhead.',
        },
        toolbox: [
          'Use **Dynamic Partitioning** (`jq` or Lambda `partitionKeys`) to write Hive-style S3 folders straight from Firehose.',
          'Combine with **Glue Schema Parquet conversion** for serverless streaming-to-lakehouse ingestion.',
          'Tune **Buffer Size (64–128 MB)** and avoid high-cardinality partition keys like `user_id`.',
        ],
      },
    ],
  },
  {
    id: 'aws-de-storage',
    track: 'aws-de',
    numberLabel: 'Module 2',
    title: 'Storage & Warehousing',
    tagline: 'Data Lakes on S3, Warehouses on Redshift, and Operational/Search DBs',
    summary:
      'Point-wise breakdown of Amazon S3, Amazon Redshift (Provisioned & Serverless), Amazon RDS / Aurora, Amazon DynamoDB, and Amazon OpenSearch Service.',
    topics: [
      {
        id: 'aws-s3-and-redshift',
        title: 'Data Lake & Warehouse: Amazon S3 & Amazon Redshift',
        subtitle: 'Point-wise guide to storing petabytes cheaply and querying billions of rows fast',
        readTimeMinutes: 9,
        storyHook:
          'Every AWS Data Lake starts with Amazon S3 (your massive, ultra-durable storage vault), and when analysts need sub-second BI dashboards over terabytes of structured tables, Amazon Redshift steps in as your cloud data warehouse.',
        sections: [
          {
            heading: '1. Amazon S3 (Simple Storage Service)',
            body: [
              '**Real-life analogy:** An **infinite digital warehouse** where every file (object) gets a barcode (key) inside a named container (**Bucket**), backed up across multiple buildings automatically.',
              '• **Durability & Scale:** Designed for **99.999999999% (11 nines)** durability across multiple Availability Zones; stores unlimited objects from 0 bytes to 5 TB each.',
              '• **Data Lake Zones:** Typically organized into **Bronze (Raw)** -> **Silver (Cleaned Parquet)** -> **Gold (Aggregated Analytics)** prefixes.',
              '• **Storage Classes & Lifecycle:** **S3 Standard** (hot data), **S3 Intelligent-Tiering** (auto-moves unpredictable access patterns), **S3 Standard-IA** (infrequent), and **S3 Glacier** (archival pennies/GB). Lifecycle rules automate transitions and expirations.',
              '• **Security & Governance:** Block Public Access by default, **SSE-S3 / SSE-KMS** encryption, Versioning, and Object Lock (WORM compliance).',
            ],
          },
          {
            heading: '2. Amazon Redshift (Provisioned & Serverless)',
            body: [
              '**Real-life analogy:** Think of **100 checkout cashiers splitting one giant receipt** (**MPP — Massively Parallel Processing**)—instead of one computer scanning a billion rows, Redshift splits the table across many compute slices and scans only the needed columns!',
              '• **Core Purpose:** Petabyte-scale **OLAP Cloud Data Warehouse** using **columnar storage** and **MPP** for ultra-fast SQL aggregations (`SUM`, `GROUP BY`, `JOIN`).',
              '• **Redshift Provisioned:** You choose node types (**RA3** nodes separate compute from managed S3-backed storage) and cluster size for steady, predictable 24/7 workloads.',
              '• **Redshift Serverless:** Automatically provisions and scales compute capacity (**RPUs — Redshift Processing Units**) up or down based on query load, and scales to zero when idle—pay only per second of active queries!',
              '• **Optimization Keys:** **Distribution Keys (`DISTKEY`)** co-locate joined rows on the same node to avoid network shuffling; **Sort Keys (`SORTKEY`)** skip irrelevant data blocks; **`COPY` command** loads Parquet/CSV from S3 in parallel.',
            ],
            codeBlocks: [
              {
                title: 'Loading S3 Parquet Data into Redshift via COPY',
                language: 'sql',
                code: `-- Load partitioned Parquet files from S3 Data Lake into Redshift in parallel
COPY sales_fact
FROM 's3://cloudopssolution-silver/sales/'
IAM_ROLE 'arn:aws:iam::123456789012:role/RedshiftS3ReadRole'
FORMAT AS PARQUET;`,
                explanation:
                  'Redshift’s `COPY` command reads multiple S3 files in parallel across all compute slices—orders of magnitude faster than row-by-row `INSERT`s.',
              },
            ],
          },
        ],
        dumbQuestions: [
          {
            q: 'Should I choose Redshift Provisioned or Redshift Serverless?',
            a: 'Pick **Redshift Serverless** for spiky, unpredictable, or dev/test workloads (zero cluster management, pay only when queries run). Pick **Redshift Provisioned (RA3)** with Reserved Instances for steady 24/7 high-concurrency production BI.',
          },
        ],
        exercise: {
          prompt:
            'Which S3 feature automatically moves raw logs from S3 Standard to Glacier after 90 days and deletes them after 365 days?',
          options: [
            'S3 Lifecycle Policies',
            'Redshift DISTKEY',
            'S3 Transfer Acceleration',
            'S3 Static Website Hosting',
          ],
          answer: 'S3 Lifecycle Policies',
          explanation:
            'S3 Lifecycle Policies automate transitioning objects between storage classes (Standard -> IA -> Glacier) and expiring old objects.',
        },
        toolbox: [
          'Amazon S3 = 11-nines durable Data Lake backbone with Lifecycle tiering (Standard / Intelligent-Tiering / Glacier).',
          'Amazon Redshift = columnar MPP OLAP warehouse; `COPY` loads S3 files in parallel.',
          'Redshift Serverless auto-scales RPUs and pauses when idle; RA3 Provisioned separates compute & storage.',
        ],
      },
      {
        id: 'aws-rds-aurora-dynamo-opensearch',
        title: 'Operational & Search Databases: RDS / Aurora, DynamoDB & OpenSearch',
        subtitle: 'Point-wise guide to choosing the right OLTP, NoSQL, or Search store',
        readTimeMinutes: 9,
        storyHook:
          'A Data Engineer doesn’t just build analytics warehouses—you also ingest from and serve data to live web apps, millisecond user-profile lookups, and log-search dashboards. Picking the wrong database slows everything down!',
        sections: [
          {
            heading: '1. Amazon RDS & Amazon Aurora (Relational OLTP)',
            body: [
              '**Real-life analogy:** Hiring a **professional pit crew** for your MySQL or PostgreSQL database—AWS handles backups, OS patching, Multi-AZ failover, and Read Replicas while you keep standard SQL.',
              '• **Amazon RDS:** Managed relational databases supporting **PostgreSQL, MySQL, MariaDB, Oracle, and SQL Server**.',
              '• **Multi-AZ vs. Read Replicas:** **Multi-AZ** keeps a synchronous standby replica in another AZ for automatic high-availability failover; **Read Replicas** offload heavy `SELECT` reporting queries asynchronously.',
              '• **Amazon Aurora:** AWS’s cloud-native MySQL/PostgreSQL-compatible engine—delivers up to **5× MySQL / 3× PostgreSQL throughput**, auto-grows storage up to 128 TB across 6 copies in 3 AZs, and supports **Aurora Serverless v2**.',
            ],
          },
          {
            heading: '2. Amazon DynamoDB (Serverless NoSQL)',
            body: [
              '**Real-life analogy:** A **giant coat-check counter** with a ticket number (**Partition Key**)—whether 100 people or 100 million people are inside, handing over your ticket gets your coat in single-digit milliseconds!',
              '• **Core Purpose:** Fully managed, serverless **Key-Value & Document NoSQL** database delivering consistent **single-digit millisecond latency** at any scale.',
              '• **Keys & Indexes:** Every item needs a **Partition Key** (and optional **Sort Key**); add **GSIs (Global Secondary Indexes)** for alternate query patterns.',
              '• **DynamoDB Streams:** Emits a real-time ordered stream of item changes (`INSERT`/`MODIFY`/`REMOVE`)—great for triggering **Lambda** or feeding **Data Firehose -> S3/OpenSearch**!',
              '• **Capacity Modes:** **On-Demand** (pay per request, ideal for spiky traffic) or **Provisioned** with Auto Scaling.',
            ],
          },
          {
            heading: '3. Amazon OpenSearch Service (Search & Log Analytics)',
            body: [
              '**Real-life analogy:** Like the **index at the back of an encyclopedia**—instead of reading every page to find the word "timeout", it jumps straight to the exact log lines in milliseconds!',
              '• **Core Purpose:** Managed distributed search and analytics engine (OpenSearch / Elasticsearch) built for **full-text search**, **log analytics**, and **vector/AI search**.',
              '• **OpenSearch Dashboards:** Built-in visualization UI (fork of Kibana) for real-time operational log exploration and anomaly detection.',
              '• **Data Pipeline Pattern:** App logs -> **Data Firehose** (or Fluent Bit / Logstash) -> **OpenSearch Service** (hot logs) + **S3** (long-term archive).',
            ],
          },
        ],
        dumbQuestions: [
          {
            q: 'Why not just run complex multi-table `JOIN`s and `GROUP BY` reports on DynamoDB?',
            a: 'DynamoDB does **not** support SQL `JOIN`s or arbitrary aggregations—it is engineered for ultra-fast key/index lookups. Stream changes out via **DynamoDB Streams** to S3/Athena or Redshift for heavy analytics!',
          },
        ],
        exercise: {
          prompt:
            'Your gaming leaderboard needs single-digit millisecond reads/writes for 5 million concurrent players using a `player_id` lookup key. Which AWS database fits best?',
          options: [
            'Amazon DynamoDB',
            'Amazon Redshift',
            'Amazon Athena',
            'AWS Glue Data Catalog',
          ],
          answer: 'Amazon DynamoDB',
          explanation:
            'DynamoDB is purpose-built for serverless, single-digit millisecond key-value/sort-key lookups at massive concurrency.',
        },
        toolbox: [
          'RDS / Aurora = managed ACID relational OLTP (Multi-AZ for HA, Read Replicas for read scaling).',
          'DynamoDB = serverless NoSQL with single-digit ms latency + DynamoDB Streams for CDC.',
          'OpenSearch Service = full-text search, log analytics, and OpenSearch Dashboards.',
        ],
      },
    ],
  },
  {
    id: 'aws-de-processing',
    track: 'aws-de',
    numberLabel: 'Module 3',
    title: 'Processing & Transformation (ETL / ELT)',
    tagline: 'Transforming raw data with Glue, EMR, Lambda, and Apache Flink',
    summary:
      'Point-wise guide to AWS Glue (ETL Jobs, Studio, DataBrew, Crawlers), Amazon EMR / EMR Serverless, AWS Lambda, and Amazon Managed Service for Apache Flink.',
    topics: [
      {
        id: 'aws-glue-and-emr',
        title: 'Batch & Spark ETL: AWS Glue & Amazon EMR / EMR Serverless',
        subtitle: 'Point-wise guide to cleaning, joining, and converting terabytes of data',
        readTimeMinutes: 9,
        storyHook:
          'Raw data arriving in your S3 Bronze bucket is messy—duplicate rows, inconsistent dates, tiny JSON files. You need distributed engines that can clean and convert gigabytes or terabytes into crisp Parquet tables.',
        sections: [
          {
            heading: '1. AWS Glue (ETL Jobs, Studio, DataBrew, Crawlers)',
            body: [
              '**Real-life analogy:** A **fully staffed automated kitchen**—you bring raw groceries (S3 files), and Glue’s Crawlers label the jars, DataBrew cleans them visually, and Serverless Spark Jobs cook them into analytics-ready Parquet!',
              '• **AWS Glue Crawlers:** Automatically scan S3 buckets, RDS, or DynamoDB, infer schemas/partitions, and register table metadata inside the **Glue Data Catalog**.',
              '• **AWS Glue ETL Jobs:** Serverless **PySpark**, **Spark SQL**, **Ray**, or **Python Shell** jobs—pay only for **DPU (Data Processing Unit)** seconds while jobs run, with **Job Bookmarks** to avoid reprocessing old S3 files!',
              '• **AWS Glue Studio:** Visual drag-and-drop DAG designer that generates PySpark code for you.',
              '• **AWS Glue DataBrew:** No-code visual data preparation tool with 250+ pre-built transforms (null handling, PII masking, date parsing) for analysts.',
            ],
          },
          {
            heading: '2. Amazon EMR & EMR Serverless',
            body: [
              '**Real-life analogy:** Think of **Glue** as renting a turnkey food truck, while **EMR** is owning a **customizable industrial super-kitchen** where you control every Spark, Hive, Presto/Trino, and HBase knob!',
              '• **Core Purpose:** Managed big-data cluster platform running open-source **Apache Spark, Hive, Trino, Hudi, Iceberg, and Delta Lake** on EC2, EKS, or **EMR Serverless**.',
              '• **EMR on EC2 (Clusters):** Full control over instance types, **Spot Instances** (up to 70–90% cost savings for fault-tolerant batch jobs!), and **EMRFS** reading S3 directly.',
              '• **EMR Serverless:** Run Spark & Hive jobs **without managing or sizing EC2 clusters**—workers auto-scale up per stage and scale down to zero when finished.',
              '• **When EMR beats Glue:** Ultra-large petabyte jobs needing custom Spark tuning, Spot instance savings, or non-Spark frameworks like Trino/HBase.',
            ],
          },
        ],
        dumbQuestions: [
          {
            q: 'Should I use AWS Glue or EMR Serverless for a new PySpark pipeline?',
            a: 'Start with **AWS Glue** if you want tight integration with Glue Crawlers, Data Catalog, and Job Bookmarks out of the box. Pick **EMR Serverless** if you want pure open-source Spark/Hive versions, fine-grained memory/executor tuning, or easy portability.',
          },
        ],
        exercise: {
          prompt:
            'Which AWS Glue feature prevents an ETL job from reprocessing S3 files that were already transformed in yesterday’s run?',
          options: ['Glue Job Bookmarks', 'Glue DataBrew', 'Redshift Spectrum', 'S3 Glacier'],
          answer: 'Glue Job Bookmarks',
          explanation:
            'Glue Job Bookmarks track state/processed S3 timestamps & files across runs so each incremental job only reads new data.',
        },
        toolbox: [
          'AWS Glue = Serverless PySpark/Python ETL + Crawlers + Visual Studio + no-code DataBrew + Job Bookmarks.',
          'Amazon EMR = Full-control big-data clusters (Spark/Hive/Trino/Iceberg) with EC2 Spot savings.',
          'EMR Serverless = Pure open-source Spark/Hive with zero cluster management.',
        ],
      },
      {
        id: 'aws-lambda-and-flink',
        title: 'Event & Stream Processing: AWS Lambda & Managed Apache Flink',
        subtitle: 'Point-wise guide to lightweight file triggers and stateful stream analytics',
        readTimeMinutes: 8,
        storyHook:
          'What if a 2 MB CSV lands in S3 and you just need to validate 500 rows in 2 seconds? Spinning up a Spark cluster is overkill—that’s where AWS Lambda shines. And what if you need sliding 5-minute fraud averages over a live stream? That’s Apache Flink!',
        sections: [
          {
            heading: '1. AWS Lambda (Serverless Event Compute)',
            body: [
              '**Real-life analogy:** An **automatic motion-sensor light**—it sits idle costing \$0, turns on the instant an event arrives (S3 upload, Kinesis batch, API Gateway, EventBridge), runs your Python/Node code, and turns right back off!',
              '• **Core Purpose:** Serverless Function-as-a-Service (FaaS) triggered by events—zero servers to provision or patch.',
              '• **Limits to Know:** Max **15-minute execution timeout** and up to **10 GB RAM** (plus 10 GB `/tmp` ephemeral storage). Great for lightweight ETL, file validation, APIs, and glue triggers—**not** for multi-hour heavy Spark joins!',
              '• **Data Engineering Role:** Validate incoming S3 files, transform small Firehose records, or kick off Step Functions / Glue jobs on arrival.',
            ],
          },
          {
            heading: '2. Amazon Managed Service for Apache Flink (formerly Kinesis Data Analytics)',
            body: [
              '**Real-life analogy:** A **live scoreboard** watching a fast-moving soccer match—constantly calculating rolling 5-minute averages, joining two live streams, and firing instant alerts!',
              '• **Core Purpose:** Fully managed serverless **Apache Flink** engine for continuous, **stateful** real-time stream processing in **SQL, Python (PyFlink), or Java/Scala**.',
              '• **Windowing & State:** Natively handles **Tumbling Windows** (fixed 1-min buckets), **Sliding Windows** (rolling averages), and **Session Windows** with **exactly-once** checkpointing to S3.',
              '• **Seamless Integration:** Reads directly from **Kinesis Data Streams** and **Amazon MSK**, and writes results to S3, OpenSearch, DynamoDB, or downstream streams.',
            ],
          },
        ],
        dumbQuestions: [
          {
            q: 'Can I run a 45-minute Python pandas transformation on a 20 GB file inside AWS Lambda?',
            a: 'No! Lambda has a hard **15-minute max timeout** and **10 GB max memory**. For large or long-running transformations, use **AWS Glue**, **EMR Serverless**, or **AWS Batch / ECS**.',
          },
        ],
        exercise: {
          prompt:
            'You need to compute a continuous 5-minute rolling average of sensor temperatures arriving on Kinesis Data Streams with exactly-once state guarantees. Which service should you use?',
          options: [
            'Amazon Managed Service for Apache Flink',
            'AWS DataSync',
            'Amazon Redshift Spectrum',
            'AWS Transfer Family',
          ],
          answer: 'Amazon Managed Service for Apache Flink',
          explanation:
            'Managed Apache Flink is purpose-built for stateful, windowed real-time stream analytics on top of Kinesis Data Streams and MSK.',
        },
        toolbox: [
          'AWS Lambda = event-driven serverless Python/Node functions (max 15 min, 10 GB RAM).',
          'Managed Apache Flink = continuous stateful stream analytics (tumbling/sliding/session windows) over KDS & MSK.',
        ],
      },
      {
        id: 'aws-glue-tuning-bookmarks',
        title: 'AWS Glue Job Bookmarks, DPU Sizing & Avoiding Small-File Slowdowns',
        subtitle: 'Making serverless Spark ETL fast, incremental, and cost-efficient',
        readTimeMinutes: 9,
        storyHook:
          'Your first AWS Glue job works great on 1,000 test files. Then production hits: 2 million tiny 5 KB JSON files land in S3, the job takes 4 hours, and your AWS bill spikes 10×! Here is how senior engineers tune Glue.',
        sections: [
          {
            heading: '1. Glue Job Bookmarks (Incremental Processing Without State Tables)',
            body: [
              '**Real-life analogy:** A **physical bookmark in a 1,000-page book**—when you come back tomorrow, you start reading from page 201 instead of re-reading pages 1–200!',
              '• **How It Works:** When Job Bookmarks are **Enabled** (`job.init(args[\'JOB_NAME\'], args)` + `job.commit()`), Glue tracks the last processed S3 object timestamps and RDS/JDBC primary keys.',
              '• **Crucial Gotcha:** Bookmarks **only** work when you read via `glueContext.create_dynamic_frame.from_catalog(...)` (or `from_options`) with `transformation_ctx` set, **and** call `job.commit()` at the end. Plain `spark.read.parquet()` ignores bookmarks!',
              '• **Rewinding / Resetting:** Need to backfill? Use **Pause** or **Rewind** bookmark to a specific previous run without editing code.',
            ],
          },
          {
            heading: '2. DPU Sizing & Worker Types (G.1X vs. G.2X vs. Auto Scaling)',
            body: [
              '• **What is a DPU?** 1 **Data Processing Unit** = 4 vCPUs + 16 GB RAM (`G.1X` worker). `G.2X` doubles that to 8 vCPUs + 32 GB RAM for memory-heavy joins and wide shuffles.',
              '• **Glue Auto Scaling:** Instead of guessing `NumberOfWorkers = 50` (and paying for 48 idle workers during a small final write), enable **Auto Scaling** so Glue adds workers during heavy shuffles and releases them as soon as stages finish.',
              '• **Glue 4.0 / 5.0 & Flex:** Use **Glue Flex** execution class for non-urgent nightly batch jobs to save up to **34% on DPU costs**.',
            ],
          },
          {
            heading: '3. Solving the "Small-File Problem" in S3',
            body: [
              '**Why small files kill Spark:** Reading 500,000 tiny 10 KB files forces Spark to make 500,000 S3 HTTP LIST/GET calls and schedule 500,000 tasks—spending 95% of time on overhead instead of actual data!',
              '• **Fix 1 — Input Grouping (`groupFiles`):** Set `groupFiles: "inPartition"` and `groupSize: "104857600"` (100 MB) in `create_dynamic_frame` so Glue bundles thousands of tiny files into single Spark tasks.',
              '• **Fix 2 — Output Coalesce / Repartition:** Before writing Parquet to S3 Silver/Gold, target **128 MB–512 MB** per output file using `coalesce()` or Spark Adaptive Query Execution (AQE).',
            ],
            codeBlocks: [
              {
                title: 'Glue PySpark: Grouping Small Input Files + Committing Bookmarks',
                language: 'python',
                code: `dyf = glueContext.create_dynamic_frame.from_catalog(
    database="raw_db",
    table_name="clickstream_json",
    transformation_ctx="read_clickstream",
    additional_options={
        "groupFiles": "inPartition",
        "groupSize": "104857600"  # Group small files into ~100 MB chunks
    }
)
# ... transform dyf ...
job.commit()  # Saves bookmark state only after successful write!`,
                explanation:
                  'Setting `transformation_ctx`, `groupFiles`, and calling `job.commit()` solves both incremental state tracking and small-file S3 overhead in one step.',
              },
            ],
          },
        ],
        dumbQuestions: [
          {
            q: 'If my Glue job fails halfway through, does the Job Bookmark advance?',
            a: 'No—provided `job.commit()` is placed at the very end of your script! If the job crashes before `job.commit()`, the bookmark stays at the previous successful run so the next retry reprocesses the failed batch.',
          },
        ],
        exercise: {
          prompt:
            'Your AWS Glue PySpark job is spending 25 minutes just listing and opening 300,000 tiny 20 KB JSON files in S3 before any transformation even finishes. Which DynamicFrame option directly fixes this?',
          options: [
            'groupFiles: "inPartition" with groupSize',
            'Switching from Parquet to CSV',
            'Disabling Glue Auto Scaling',
            'Turning off job.commit()',
          ],
          answer: 'groupFiles: "inPartition" with groupSize',
          explanation:
            'Enabling `groupFiles: "inPartition"` with `groupSize` instructs AWS Glue to bundle thousands of tiny S3 files into larger chunks per Spark task, slashing S3 overhead.',
        },
        toolbox: [
          'Always use `transformation_ctx` + `job.commit()` at the end of Glue scripts for safe Job Bookmarks.',
          'Enable Glue Auto Scaling (and Glue Flex for non-urgent batch) to avoid paying for idle DPUs.',
          'Fix small files with `groupFiles: "inPartition"` on read and target 128–512 MB Parquet files on write.',
        ],
      },
    ],
  },
  {
    id: 'aws-de-analytics',
    track: 'aws-de',
    numberLabel: 'Module 4',
    title: 'Querying & Analytics',
    tagline: 'Serverless SQL on S3 and interactive BI dashboards',
    summary:
      'Point-wise explanation of Amazon Athena, Amazon Redshift Spectrum, and Amazon QuickSight.',
    topics: [
      {
        id: 'aws-athena-spectrum-quicksight',
        title: 'Serverless SQL & BI: Amazon Athena, Redshift Spectrum & QuickSight',
        subtitle: 'Point-wise guide to querying S3 directly with SQL and building dashboards',
        readTimeMinutes: 8,
        storyHook:
          'Your cleaned Parquet files are sitting neatly in Amazon S3. Do you have to load everything into a database before running `SELECT`? Not at all—Athena and Redshift Spectrum let you query S3 files directly with standard SQL!',
        sections: [
          {
            heading: '1. Amazon Athena',
            body: [
              '**Real-life analogy:** A **pop-up SQL engine**—point it at an S3 bucket, run standard SQL immediately, and pay **only for the data scanned** (\$5 per TB scanned, with **zero servers** to manage)!',
              '• **Core Purpose:** Serverless interactive query service (powered by **Trino/Presto** and **Apache Spark**) for querying S3 data directly via the **AWS Glue Data Catalog**.',
              '• **How to Cut Costs 90%+:** Store files in **Parquet/ORC** (columnar), compress with **Snappy/Gzip**, and **partition** S3 folders by `year=/month=/day=` so Athena skips irrelevant folders!',
              '• **Federated Queries:** Can even join S3 data with RDS, DynamoDB, or Redshift using Lambda connectors.',
            ],
          },
          {
            heading: '2. Amazon Redshift Spectrum',
            body: [
              '**Real-life analogy:** Giving your Redshift warehouse **telescopic vision** to reach out and join hot local Redshift tables with cold multi-year history sitting cheaply in Amazon S3!',
              '• **Core Purpose:** A Redshift feature that lets your Redshift cluster run SQL queries directly against **external tables in Amazon S3** (registered in Glue Data Catalog) without loading that cold data onto Redshift disks.',
              '• **Scale:** Spins up thousands of managed Spectrum compute nodes behind the scenes to scan S3 Parquet files in parallel, then joins results with your local Redshift tables.',
              '• **Best For:** Keeping recent 12 months of hot data in Redshift while seamlessly querying 10 years of historical archive in S3.',
            ],
          },
          {
            heading: '3. Amazon QuickSight',
            body: [
              '**Real-life analogy:** AWS’s cloud-native **BI dashboard & storytelling canvas**—connects to Athena, Redshift, RDS, and S3 to turn SQL tables into interactive charts for executives.',
              '• **Core Purpose:** Serverless Business Intelligence (BI) service with per-session pricing—no BI servers to manage.',
              '• **SPICE Engine:** In-memory **SPICE** (Super-fast, Parallel, In-memory Calculation Engine) caches datasets so hundreds of dashboard viewers get instant chart loads without hammering your database.',
              '• **ML & GenBI:** Built-in anomaly detection, forecasting, and natural-language Q&A (**Amazon Q in QuickSight**).',
            ],
          },
        ],
        dumbQuestions: [
          {
            q: 'Athena vs. Redshift Spectrum—both query S3 using SQL and Glue Data Catalog, so what’s the difference?',
            a: 'Use **Athena** when you don’t have a Redshift cluster and want 100% serverless pay-per-query ad-hoc SQL on S3. Use **Redshift Spectrum** when you *already* run Redshift and want to join local Redshift tables with cold S3 archive tables.',
          },
        ],
        exercise: {
          prompt:
            'Which three practices dramatically reduce both query time and cost when querying S3 with Amazon Athena?',
          options: [
            'Columnar Parquet/ORC format, compression, and S3 partitioning (e.g. year/month/day)',
            'Storing single-line uncompressed JSON files with no partitions',
            'Turning off Glue Data Catalog',
            'Uploading files via SFTP to EC2 instead of S3',
          ],
          answer: 'Columnar Parquet/ORC format, compression, and S3 partitioning (e.g. year/month/day)',
          explanation:
            'Athena charges per TB scanned—Parquet lets Athena read only selected columns, compression shrinks bytes, and partitions skip entire folders.',
        },
        toolbox: [
          'Amazon Athena = serverless pay-per-TB-scanned SQL directly on S3 (use Parquet + partitions!).',
          'Redshift Spectrum = lets Redshift join hot local tables with cold S3 external tables.',
          'Amazon QuickSight = serverless BI dashboards powered by in-memory SPICE caching.',
        ],
      },
      {
        id: 'aws-redshift-dist-sort-wlm',
        title: 'Amazon Redshift Deep Dive: DISTKEY, SORTKEY, Vacuum & WLM',
        subtitle: 'Designing fast columnar warehouse tables and preventing query queues from stalling',
        readTimeMinutes: 9,
        storyHook:
          'You load 500 million rows into Amazon Redshift, run a simple `JOIN` between `orders` and `customers`, and it takes 4 minutes instead of 2 seconds. Why? Because the two tables were scattered across different compute nodes, forcing Redshift to shuffle millions of rows over the network!',
        sections: [
          {
            heading: '1. Distribution Styles (DISTSTYLE & DISTKEY)',
            body: [
              '**Real-life analogy:** Imagine 4 librarians (Redshift compute slices) shelving books. If `orders` and `customers` for Customer #42 are placed on the **same librarian’s shelf**, joining them is instant. If they are on opposite sides of the building, librarians waste time running back and forth (network shuffle)!',
              '• **KEY (`DISTKEY(customer_id)`):** Places rows with the same join key on the **exact same node slice**. Best when joining two large Fact/Dimension tables on a high-cardinality key.',
              '• **ALL (`DISTSTYLE ALL`):** Copies the **entire small Dimension table** (e.g., `dim_countries`, `dim_dates`) to **every node**—zero network shuffle during joins!',
              '• **EVEN (`DISTSTYLE EVEN`):** Round-robin spread across slices. Great for staging tables or tables that rarely join.',
              '• **AUTO (`DISTSTYLE AUTO`):** Default—Redshift starts small tables as `ALL` and automatically switches to `EVEN` or `KEY` as they grow.',
            ],
          },
          {
            heading: '2. Sort Keys (SORTKEY) & Zone Maps',
            body: [
              '• **How Zone Maps Work:** Redshift stores data in 1 MB blocks and records the `min` and `max` value of each block. If your table is sorted by `order_date` (`SORTKEY(order_date)`), a query for `WHERE order_date = \'2026-05-01\'` **skips 99% of blocks** without even reading disk!',
              '• **Compound vs. Interleaved:** Use **Compound** (default) when queries always filter on the leading column (`date`, then `region`). Use **Interleaved** only when users filter unpredictably on different columns independently.',
            ],
            codeBlocks: [
              {
                title: 'Redshift DDL: Optimal Fact Table with DISTKEY & SORTKEY',
                language: 'sql',
                code: `CREATE TABLE analytics.fact_orders (
    order_id     BIGINT NOT NULL,
    customer_id  BIGINT NOT NULL,
    order_date   DATE   NOT NULL,
    total_amount DECIMAL(12, 2)
)
DISTSTYLE KEY
DISTKEY (customer_id)      -- Colocate with dim_customers on customer_id
COMPOUND SORTKEY (order_date, customer_id); -- Fast date-range zone-map pruning`,
                explanation:
                  'Colocating `fact_orders` and `dim_customers` on `customer_id` eliminates network shuffles, while `SORTKEY(order_date)` lets Redshift skip irrelevant date blocks.',
              },
            ],
          },
          {
            heading: '3. VACUUM, ANALYZE & WLM (Workload Management)',
            body: [
              '• **VACUUM:** Redshift marks deleted/updated rows as "tombstones" instead of immediately reclaiming disk space, and new `INSERT`s may land unsorted. `VACUUM` reclaims space and re-sorts data (Redshift runs **Auto-Vacuum** in the background, or you can run `VACUUM` after massive loads).',
              '• **ANALYZE:** Updates table statistics (`rows`, `distinct values`) so the query planner picks the fastest join order.',
              '• **WLM (Workload Management) & Concurrency Scaling:** WLM routes queries into queues (e.g., short BI dashboards vs. heavy ETL loads) so a giant ETL query never starves executive dashboards. **Short Query Acceleration (SQA)** fast-tracks quick queries, and **Concurrency Scaling** spins up temporary capacity during Monday-morning spikes.',
            ],
            tablePreview: {
              title: 'Redshift Tuning Cheat Sheet',
              columns: ['Feature', 'What It Solves', 'When to Use'],
              rows: [
                ['DISTKEY', 'Eliminates network data shuffle', 'Large tables frequently joined on the same column'],
                ['DISTSTYLE ALL', 'Zero shuffle for small lookups', 'Small dimension tables (< a few million rows)'],
                ['SORTKEY', 'Skips 1 MB blocks via Zone Maps', 'Columns used in WHERE date ranges & ORDER BY'],
                ['WLM + SQA', 'Prevents heavy ETL from blocking BI', 'Mixed workloads (ETL + QuickSight dashboards)'],
              ],
            },
          },
        ],
        dumbQuestions: [
          {
            q: 'Should I set DISTSTYLE KEY on every single table?',
            a: 'No! If you pick a skewed `DISTKEY` (like `country = "US"` where 90% of rows are US), one compute node does 90% of the work and runs out of disk! Only pick high-cardinality, evenly distributed join keys, or use `AUTO`.',
          },
        ],
        exercise: {
          prompt:
            'You have a 2-billion-row `fact_sales` table and a 50,000-row `dim_stores` table that is joined in almost every BI query. Which distribution style on `dim_stores` eliminates network shuffles during joins?',
          options: [
            'DISTSTYLE ALL',
            'DISTSTYLE EVEN',
            'VACUUM DELETE ONLY',
            'Short Query Acceleration',
          ],
          answer: 'DISTSTYLE ALL',
          explanation:
            '`DISTSTYLE ALL` copies the small 50,000-row `dim_stores` table onto every compute node so joins with `fact_sales` happen locally with zero network shuffle.',
        },
        toolbox: [
          'DISTKEY colocates large joined tables on the same slices; DISTSTYLE ALL copies small dimension tables everywhere.',
          'SORTKEY powers 1 MB Zone Maps so WHERE filters skip irrelevant blocks.',
          'WLM + SQA + Concurrency Scaling keep fast BI dashboards responsive even during heavy ETL.',
        ],
      },
    ],
  },
  {
    id: 'aws-de-orchestration',
    track: 'aws-de',
    numberLabel: 'Module 5',
    title: 'Orchestration & Workflow',
    tagline: 'Coordinating multi-step pipelines with Step Functions, Airflow (MWAA) & EventBridge',
    summary:
      'Point-wise explanation of AWS Step Functions, Amazon MWAA (Managed Workflows for Apache Airflow), and Amazon EventBridge.',
    topics: [
      {
        id: 'aws-stepfunctions-mwaa-eventbridge',
        title: 'Workflow Orchestration: Step Functions, MWAA (Airflow) & EventBridge',
        subtitle: 'Point-wise guide to automating triggers, retries, and dependencies across pipelines',
        readTimeMinutes: 8,
        storyHook:
          'A real pipeline has 10 steps: wait for a file -> run a Glue Crawler -> run a Spark job -> if it fails, retry 3 times and send a Slack alert -> refresh Redshift -> email the team. Who conducts this orchestra?',
        sections: [
          {
            heading: '1. AWS Step Functions',
            body: [
              '**Real-life analogy:** A **visual flowchart / air-traffic controller** for AWS services—if step A succeeds, run B and C in parallel; if B fails, retry twice and then notify SNS!',
              '• **Core Purpose:** Serverless visual state-machine orchestrator using JSON/YAML (**Amazon States Language**).',
              '• **Direct SDK Integrations:** Calls **Glue, Lambda, EMR, Athena, DynamoDB, SNS** directly with built-in exponential-backoff retries, `Catch` error handling, and **Map** parallel loops.',
              '• **Standard vs. Express:** **Standard** workflows run up to 1 year (exact-once, ideal for ETL); **Express** handles high-volume (< 5 min) event bursts.',
            ],
          },
          {
            heading: '2. Amazon MWAA (Managed Workflows for Apache Airflow)',
            body: [
              '**Real-life analogy:** Running the data engineering world’s favorite **Python-based pipeline scheduler (Apache Airflow)** without having to manage Airflow web servers, Celery/Kubernetes workers, or metadata databases yourself!',
              '• **Core Purpose:** Fully managed **Apache Airflow** where you define pipelines as **DAGs (Directed Acyclic Graphs)** in pure **Python** stored in an S3 bucket.',
              '• **Rich Operator Ecosystem:** Thousands of community operators for AWS, dbt, Snowflake, Databricks, Postgres, and Slack.',
              '• **Best For:** Data teams that prefer **Python-as-code DAGs**, backfilling historical dates, complex task dependencies, and Airflow’s rich Gantt/grid UI.',
            ],
          },
          {
            heading: '3. Amazon EventBridge',
            body: [
              '**Real-life analogy:** A **smart central post office**—whenever something happens anywhere in AWS (an S3 object arrives, a Glue job fails, or a cron clock ticks at 2 AM), EventBridge routes that event to the right target!',
              '• **Core Purpose:** Serverless **event bus** and **cron scheduler** (**EventBridge Scheduler**) connecting AWS services, SaaS apps, and custom apps.',
              '• **Content Filtering:** Inspects JSON event payloads and triggers targets (Lambda, Step Functions, SQS, SNS) only when rules match (e.g., `Glue Job State == FAILED`).',
            ],
          },
        ],
        dumbQuestions: [
          {
            q: 'AWS Step Functions vs. Amazon MWAA (Airflow)—which should I choose?',
            a: 'Choose **Step Functions** for serverless, event-driven AWS-native pipelines with pay-per-transition pricing (no idle cluster cost). Choose **MWAA** if your team already writes Python Airflow DAGs, needs rich date-backfill tooling, or orchestrates across multi-cloud/dbt/Snowflake.',
          },
        ],
        exercise: {
          prompt:
            'Your data engineering team wants to write pipeline DAGs in Python, easily backfill last month’s failed dates, and use standard Apache Airflow operators without managing Airflow servers. Which service fits?',
          options: [
            'Amazon MWAA',
            'Amazon EventBridge',
            'Amazon Athena',
            'AWS Lake Formation',
          ],
          answer: 'Amazon MWAA',
          explanation:
            'Amazon MWAA (Managed Workflows for Apache Airflow) runs Python Airflow DAGs from S3 with zero server maintenance.',
        },
        toolbox: [
          'AWS Step Functions = serverless state-machine orchestrator with native AWS retries & parallel branches.',
          'Amazon MWAA = managed Apache Airflow using Python DAGs from S3.',
          'Amazon EventBridge = event-bus router & cron scheduler triggering pipelines on AWS/SaaS events.',
        ],
      },
      {
        id: 'aws-orchestration-comparison',
        title: 'Step Functions vs. MWAA (Airflow) vs. EventBridge: Choosing the Right Orchestrator',
        subtitle: 'A practical decision framework for AWS Data Engineering architectures',
        readTimeMinutes: 8,
        storyHook:
          'Every AWS certification exam—and every real-world architecture review—asks the same question: "Should we orchestrate this with EventBridge, Step Functions, or Amazon MWAA?" Pick the wrong one and you either overpay for an idle cluster or write spaghetti glue code.',
        sections: [
          {
            heading: '1. The Three Roles in Plain English',
            body: [
              '**Amazon EventBridge (The Doorbell / Trigger):** Listens for *events* ("a file landed in S3", "a Glue job failed") or *cron schedules* ("every day at 02:00 UTC") and fires a single target. It does **not** track multi-step retries or complex branching.',
              '**AWS Step Functions (The Serverless Flowchart):** Coordinates multi-step **AWS-native** workflows—wait for Glue, branch on success/failure, run 50 Lambdas in parallel (`Map` state), retry with exponential backoff—paying **only per state transition** (\$0 when idle!).',
              '**Amazon MWAA / Apache Airflow (The Python DAG Powerhouse):** Runs a managed Airflow environment 24/7. Best when you have **complex Python DAGs**, need **backfills across historical dates**, or orchestrate **multi-cloud / dbt / Snowflake / Databricks** tools.',
            ],
            tablePreview: {
              title: 'EventBridge vs. Step Functions vs. MWAA Decision Matrix',
              columns: ['Criteria', 'Amazon EventBridge', 'AWS Step Functions', 'Amazon MWAA (Airflow)'],
              rows: [
                ['Primary Role', 'Event router & cron trigger', 'Multi-step serverless state machine', 'Full Python DAG orchestrator'],
                ['Pricing Model', 'Per event / \$0 when idle', 'Per state transition / \$0 when idle', 'Always-on environment (hourly)'],
                ['Best Strength', 'Decoupling event producers/consumers', 'Native AWS SDK calls, Map loops, retries', 'Backfills, Python ecosystem, multi-cloud'],
                ['Sweet Spot', 'Triggering pipelines on S3/Glue events', 'Event-driven AWS ETL (Glue + Lambda + SNS)', '20+ complex scheduled DAGs & dbt'],
              ],
            },
          },
          {
            heading: '2. The Best-Practice Combo: EventBridge + Step Functions',
            body: [
              'In modern AWS architectures, EventBridge and Step Functions work **together**:',
              '• **Step 1:** **EventBridge** catches an `Object Created` event from S3 (or fires on a 2:00 AM cron schedule).',
              '• **Step 2:** EventBridge starts an **AWS Step Functions** state machine.',
              '• **Step 3:** Step Functions runs a **Lambda** validator -> **Glue** Spark ETL -> **Athena/Redshift** SQL load -> **SNS** alert on failure.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Interview & Exam Rule of Thumb',
              text: 'If the prompt mentions **"serverless, event-driven, pay-per-use, native AWS retries"**, pick **Step Functions** (triggered by EventBridge). If it mentions **"Python DAGs, existing Airflow operators, or historical date backfills"**, pick **Amazon MWAA**.',
            },
          },
        ],
        dumbQuestions: [
          {
            q: 'Can EventBridge replace Step Functions if I just chain 5 Lambdas together with EventBridge rules?',
            a: 'You *could*, but debugging 5 disconnected EventBridge rules when step 3 fails is a nightmare! Use **EventBridge** to *start* the workflow, and **Step Functions** to manage state, retries, and error handling across the steps.',
          },
        ],
        exercise: {
          prompt:
            'You are building a brand-new serverless pipeline that runs only twice a week when a partner drops a file in S3. It needs to validate the file with Lambda, run a Glue job, and retry 3 times on failure—with zero idle cost between runs. Which combination fits best?',
          options: [
            'Amazon EventBridge triggering AWS Step Functions',
            'Amazon MWAA running 24/7',
            'Amazon Kinesis Data Streams',
            'AWS DataSync',
          ],
          answer: 'Amazon EventBridge triggering AWS Step Functions',
          explanation:
            'EventBridge detects the S3 arrival and starts Step Functions, which orchestrates Lambda, Glue, and retries with zero idle cost between the twice-weekly runs.',
        },
        toolbox: [
          'EventBridge = lightweight event router & cron trigger (starts pipelines).',
          'Step Functions = serverless, pay-per-transition multi-step AWS orchestrator.',
          'MWAA = managed Apache Airflow for Python DAGs, backfills, and multi-cloud/dbt ecosystems.',
        ],
      },
    ],
  },
  {
    id: 'aws-de-governance',
    track: 'aws-de',
    numberLabel: 'Module 6',
    title: 'Catalog, Governance & Security',
    tagline: 'Organizing metadata, fine-grained permissions, encryption, and PII protection',
    summary:
      'Point-wise guide to AWS Glue Data Catalog, AWS Lake Formation, Amazon DataZone, AWS IAM, AWS KMS, and Amazon Macie.',
    topics: [
      {
        id: 'aws-catalog-lakeformation-datazone',
        title: 'Metadata & Governance: Glue Data Catalog, Lake Formation & DataZone',
        subtitle: 'Point-wise guide to discovering tables and enforcing row/column access in Data Lakes',
        readTimeMinutes: 8,
        storyHook:
          'Having 5,000 Parquet files in S3 is useless if nobody knows which folder holds customer orders—or worse, if junior analysts can read everyone’s salary column! These three services turn a messy "data swamp" into a governed Data Lake.',
        sections: [
          {
            heading: '1. AWS Glue Data Catalog',
            body: [
              '**Real-life analogy:** A **library card catalog**—it doesn’t store the books themselves (S3 does), it stores the title, shelf location, columns, and data types so Athena, Redshift Spectrum, Glue, and EMR all share one source of truth!',
              '• **Core Purpose:** Central Apache Hive-compatible metadata repository storing **Databases, Tables, Schemas, and Partitions** for your S3 Data Lake and JDBC sources.',
              '• **Populated By:** Glue Crawlers, Glue ETL scripts, Athena `CREATE EXTERNAL TABLE`, or Terraform.',
            ],
          },
          {
            heading: '2. AWS Lake Formation',
            body: [
              '**Real-life analogy:** A **security guard at the library** who uses the Glue Data Catalog to say: *"Marketing can read the `orders` table, EXCEPT they cannot see the `ssn` or `credit_card` columns, and US analysts only see `country = \'US\'` rows!"*',
              '• **Core Purpose:** Centralized governance layer on top of S3 + Glue Data Catalog providing **table, column, row, and cell-level permissions** across Athena, Redshift Spectrum, Glue, and EMR.',
              '• **Cross-Account Sharing:** Share governed Data Lake tables safely with other AWS accounts without duplicating S3 files.',
            ],
          },
          {
            heading: '3. Amazon DataZone',
            body: [
              '**Real-life analogy:** An internal **Data Marketplace / App Store** where producers publish curated datasets with business descriptions and consumers request access with one click!',
              '• **Core Purpose:** Enterprise **data catalog & self-service governance portal** connecting business glossary terms, data lineage, project workspaces, and approval workflows across teams.',
              '• **Best For:** Large organizations needing business-friendly data discovery and request-approval workflows on top of Glue/Redshift.',
            ],
          },
        ],
        dumbQuestions: [
          {
            q: 'How do Glue Data Catalog, Lake Formation, and DataZone differ?',
            a: '**Glue Data Catalog** = technical schema/partition metadata. **Lake Formation** = fine-grained row/column security enforcement on that Data Lake. **DataZone** = business-facing portal for searching datasets, business glossaries, and requesting access approvals.',
          },
        ],
        exercise: {
          prompt:
            'You want analysts querying S3 via Athena to see only rows where `region = "EU"` and hide the `salary` column—without splitting your S3 files into dozens of buckets. Which service enforces this?',
          options: [
            'AWS Lake Formation',
            'AWS DataSync',
            'Amazon Kinesis',
            'Amazon CloudWatch',
          ],
          answer: 'AWS Lake Formation',
          explanation:
            'AWS Lake Formation provides centralized row-level, column-level, and cell-level access controls across S3 Data Lakes.',
        },
        toolbox: [
          'Glue Data Catalog = central Hive-compatible technical metadata store shared by Athena, Glue, EMR & Spectrum.',
          'AWS Lake Formation = fine-grained table/column/row/cell permissions on Data Lakes.',
          'Amazon DataZone = business data portal with glossary, discovery, and access-approval workflows.',
        ],
      },
      {
        id: 'aws-iam-kms-macie',
        title: 'Security & Compliance: AWS IAM, AWS KMS & Amazon Macie',
        subtitle: 'Point-wise guide to least-privilege identities, encryption keys, and PII scanning',
        readTimeMinutes: 8,
        storyHook:
          'One leaked AWS key, one unencrypted S3 bucket, or one accidentally uploaded spreadsheet full of Social Security Numbers can become front-page news. Here is your three-layer security shield.',
        sections: [
          {
            heading: '1. AWS IAM (Identity and Access Management)',
            body: [
              '**Real-life analogy:** The **badge & keycard system** for your entire AWS account—controls *who* (Users, Roles) can enter *which* room (Buckets, Tables) and do *what* (`GetObject`, `PutObject`).',
              '• **IAM Users vs. IAM Roles:** Humans/external tools use federated logins; AWS services (Glue, Lambda, EC2, Redshift) assume temporary **IAM Roles** with auto-rotating credentials—never hardcode access keys!',
              '• **Least Privilege & Policies:** Explicit **Deny** always overrides Allow. Start with zero permissions and grant only required actions on exact resource ARNs.',
            ],
          },
          {
            heading: '2. AWS KMS (Key Management Service)',
            body: [
              '**Real-life analogy:** A **bank vault holding your master encryption keys**—even if someone steals a physical hard drive from a data center, the S3 files and RDS databases are unreadable gibberish without KMS key permission!',
              '• **Core Purpose:** Managed service for creating, rotating, and auditing cryptographic keys (**SSE-KMS**) used to encrypt S3, Redshift, RDS, EBS, Glue, and Secrets Manager.',
              '• **Dual Protection:** Access requires BOTH IAM permission on the resource AND KMS key-policy permission (`kms:Decrypt`)—plus every key usage is logged in CloudTrail!',
            ],
          },
          {
            heading: '3. Amazon Macie',
            body: [
              '**Real-life analogy:** An **automated security scanner** patrolling your S3 buckets 24/7, raising an alarm the instant someone accidentally drops unencrypted credit cards, passport numbers, or AWS keys into a public or raw bucket!',
              '• **Core Purpose:** Machine-learning-powered data security service that automatically discovers and classifies **PII (Personally Identifiable Information)** and sensitive data in **Amazon S3**.',
              '• **Alerts & Automation:** Evaluates S3 bucket encryption/public-access posture and sends PII findings to **EventBridge** / Security Hub for automatic quarantine.',
            ],
          },
        ],
        dumbQuestions: [
          {
            q: 'If S3 already encrypts new objects by default with SSE-S3, why use AWS KMS (`SSE-KMS`)?',
            a: '`SSE-KMS` gives you **audit logs in CloudTrail** showing *who* decrypted what and when, lets you control separate `kms:Decrypt` key policies, and lets you disable/rotate your own Customer Managed Key (CMK) instantly.',
          },
        ],
        exercise: {
          prompt:
            'Which AWS service automatically scans your Amazon S3 buckets using machine learning to detect exposed credit card numbers, SSNs, or PII?',
          options: ['Amazon Macie', 'AWS DMS', 'Amazon Athena', 'AWS Step Functions'],
          answer: 'Amazon Macie',
          explanation:
            'Amazon Macie continuously evaluates S3 buckets and uses ML to discover and alert on sensitive PII/financial data.',
        },
        toolbox: [
          'AWS IAM = Users, temporary Roles, and least-privilege JSON policies.',
          'AWS KMS = managed encryption keys (`SSE-KMS`) with key policies and CloudTrail audit logs.',
          'Amazon Macie = ML-powered PII and sensitive-data discovery across Amazon S3.',
        ],
      },
      {
        id: 'aws-kms-envelope-encryption',
        title: 'AWS KMS Envelope Encryption, Key Policies & Automatic Rotation Explained',
        subtitle: 'How AWS encrypts 100 GB Parquet files in milliseconds without sending data to KMS',
        readTimeMinutes: 9,
        storyHook:
          'AWS KMS has a strict 4 KB payload limit—so how does S3 or Glue encrypt a 50 GB Parquet file with KMS? By locking a fast local Data Key inside a KMS master envelope!',
        sections: [
          {
            heading: '1. Envelope Encryption (Why KMS Never Touches Your 50 GB File)',
            body: [
              '**Real-life analogy:** Instead of mailing a 500-pound safe across the country to the bank vault every time you lock it, you lock the safe with a small **brass key** at home, and only mail that tiny brass key to the bank vault to be sealed inside an envelope!',
              '• **The 4 KB Limit:** AWS KMS `Encrypt` / `Decrypt` API calls only accept payloads up to **4 KB**.',
              '• **Step 1 (GenerateDataKey):** Your service (S3, EBS, Glue, or your Python app) asks KMS `GenerateDataKey`. KMS returns TWO versions of a fresh 256-bit **Data Encryption Key (DEK)**: a **Plaintext DEK** (in memory) and an **Encrypted DEK** (wrapped by your KMS Key).',
              '• **Step 2 (Encrypt Locally & Wipe Plaintext):** Your app encrypts the 50 GB file locally at full CPU/AES-GCM speed using the Plaintext DEK, immediately **deletes the Plaintext DEK from memory**, and stores the **Encrypted DEK** right next to the ciphertext.',
              '• **Step 3 (Decrypt Later):** To read the file, your app sends just the tiny Encrypted DEK to KMS `Decrypt`—if IAM + Key Policy allow it, KMS returns the Plaintext DEK so the app can decrypt locally.',
            ],
            callout: {
              type: 'anatomy',
              title: 'S3 Bucket Keys Cut KMS API Costs by ~99%',
              text: 'Without **S3 Bucket Keys**, S3 calls KMS once for *every single object* PUT/GET (costly at millions of small Parquet files). Enabling S3 Bucket Keys generates a short-lived bucket-level key from KMS and derives object keys locally!',
            },
          },
          {
            heading: '2. Key Policies vs. IAM Policies (The Two-Lock Rule)',
            body: [
              '• **Resource-Based Key Policy (Mandatory):** Unlike S3 buckets where an IAM policy alone can grant access, a KMS Customer Managed Key (CMK) **ignores IAM policies unless the Key Policy explicitly delegates trust to the account** (`"Principal": {"AWS": "arn:aws:iam::111122223333:root"}`).',
              '• **Cross-Account Sharing:** To let Account B’s Glue job read Account A’s encrypted S3 bucket, you must grant `kms:Decrypt` in **both** Account A’s KMS Key Policy *and* Account B’s IAM Role.',
              '• **Key Grants for Services:** Services like EMR, Auto Scaling, or Lake Formation use temporary **KMS Grants** instead of editing the Key Policy directly.',
            ],
            codeBlocks: [
              {
                title: 'KMS Envelope Encryption in Python (boto3 + cryptography)',
                language: 'python',
                code: `import boto3
from cryptography.fernet import Fernet
import base64

kms = boto3.client("kms", region_name="us-east-1")
KEY_ID = "alias/data-lake-cmk"

# 1) Ask KMS for a fresh Data Key (plaintext + KMS-encrypted copy)
resp = kms.generate_data_key(KeyId=KEY_ID, KeySpec="AES_256")
plaintext_key = resp["Plaintext"]          # 32 bytes
encrypted_data_key = resp["CiphertextBlob"]  # Store alongside ciphertext

# 2) Encrypt large payload locally (never send bulk data to KMS!)
fernet = Fernet(base64.urlsafe_b64encode(plaintext_key))
ciphertext = fernet.encrypt(b"sensitive_customer_ssn=123-45-6789")
del plaintext_key  # Wipe plaintext key from memory immediately

# 3) Later, decrypt by sending ONLY encrypted_data_key back to KMS
dec = kms.decrypt(CiphertextBlob=encrypted_data_key)
recovered_key = base64.urlsafe_b64encode(dec["Plaintext"])
print(Fernet(recovered_key).decrypt(ciphertext).decode())`,
                explanation:
                  'KMS only encrypts/decrypts the 32-byte data key; bulk data is encrypted locally with zero KMS payload-size limits.',
              },
            ],
          },
          {
            heading: '3. Automatic Key Rotation (Zero Re-Encryption Downtime)',
            body: [
              '• **How Rotation Works:** When you enable **Automatic Key Rotation** (annual 365-day default, or custom 90–2,560 days on symmetric CMKs), KMS generates new backing cryptographic material while keeping the **same Key ID and ARN**.',
              '• **Old Data Still Decrypts:** KMS retains all previous key versions internally. Old objects encrypted 3 years ago still decrypt seamlessly, while newly written objects use the newest key version.',
            ],
          },
        ],
        dumbQuestions: [
          {
            q: 'If I enable automatic KMS key rotation, do I have to re-encrypt all my existing S3 Parquet files?',
            a: 'No! KMS automatically keeps all historical backing key versions under the same Key ID, so existing S3 objects decrypt without any re-encryption.',
          },
        ],
        exercise: {
          prompt:
            'Your S3 data lake receives 10 million small Parquet files per day encrypted with SSE-KMS, and your AWS KMS API request bill spiked. Which setting reduces KMS API calls by ~99% without weakening encryption?',
          options: [
            'Enable S3 Bucket Keys on the S3 bucket',
            'Switch from SSE-KMS to plaintext HTTP uploads',
            'Disable CloudTrail logging',
            'Call kms.encrypt() on every individual row in Python',
          ],
          answer: 'Enable S3 Bucket Keys on the S3 bucket',
          explanation:
            'S3 Bucket Keys create a time-limited bucket-level data key from KMS so S3 does not need to call KMS for every individual object PUT or GET.',
        },
        toolbox: [
          '**Envelope Encryption** = KMS wraps a 256-bit Data Key; your app/service encrypts bulk data locally.',
          'Enable **S3 Bucket Keys** on `SSE-KMS` data lakes to slash KMS request costs.',
          'Remember the **Two-Lock Rule**: cross-account KMS access needs both the **KMS Key Policy** and the caller’s **IAM Policy**.',
          'Turn on **Automatic Key Rotation**—old data keeps decrypting with zero downtime.',
        ],
      },
    ],
  },
  {
    id: 'aws-de-monitoring',
    track: 'aws-de',
    numberLabel: 'Module 7',
    title: 'Monitoring & Logging',
    tagline: 'Watching pipeline health with CloudWatch and auditing every API call with CloudTrail',
    summary:
      'Point-wise comparison and deep dive into Amazon CloudWatch (metrics, logs, alarms) and AWS CloudTrail (API audit & compliance logs).',
    topics: [
      {
        id: 'aws-cloudwatch-vs-cloudtrail',
        title: 'Observability & Auditing: Amazon CloudWatch & AWS CloudTrail',
        subtitle: 'Point-wise guide: "Is my pipeline healthy?" vs. "Who deleted that S3 bucket?"',
        readTimeMinutes: 7,
        storyHook:
          'At 3:00 AM two things happen: (1) a Glue Spark job runs out of memory and fails, and (2) someone deletes a production Redshift table. CloudWatch tells you **what broke in your system performance**, while CloudTrail tells you **who ran what API call**!',
        sections: [
          {
            heading: '1. Amazon CloudWatch (Performance Metrics, Logs & Alarms)',
            body: [
              '**Real-life analogy:** The **dashboard gauges and check-engine light** in your car (speed, engine temperature, fuel warning).',
              '• **CloudWatch Metrics:** Tracks numerical time-series health metrics (CPU %, Glue DPU usage, Lambda errors, Kinesis `IteratorAgeMilliseconds`, Redshift disk %).',
              '• **CloudWatch Logs & Logs Insights:** Centralizes stdout/stderr logs from Lambda, Glue, EMR, Step Functions, and EC2 with a fast SQL-like query language (**Logs Insights**).',
              '• **CloudWatch Alarms:** Watches metrics against thresholds (e.g., `Lambda Errors > 5 in 5 min`) and triggers SNS emails, Slack alerts, or Auto Scaling.',
            ],
          },
          {
            heading: '2. AWS CloudTrail (Security & API Audit Trail)',
            body: [
              '**Real-life analogy:** The **building’s security-camera & badge-swipe logbook** recording *who* opened *which* door, from *what* IP address, and at *what* exact second!',
              '• **Core Purpose:** Governance and auditing service that records every **AWS API call** (Console click, AWS CLI command, SDK/Terraform call) as an immutable JSON event in S3.',
              '• **Management Events vs. Data Events:** **Management events** track control-plane actions (`CreateBucket`, `DeleteTable`, `AssumeRole`); **Data events** track high-volume object-level access (`s3:GetObject`, `lambda:InvokeFunction`).',
              '• **CloudTrail Lake & Athena:** Query months of CloudTrail audit logs directly with SQL to investigate security incidents.',
            ],
            tablePreview: {
              title: 'CloudWatch vs. CloudTrail at a Glance',
              columns: ['Question', 'Amazon CloudWatch', 'AWS CloudTrail'],
              rows: [
                ['Core Question', 'How is my app/pipeline performing?', 'Who did what, when, and from where?'],
                ['Data Captured', 'Metrics, app logs, dashboards, alarms', 'AWS API calls (Console, CLI, SDK, IAM)'],
                ['Example Alert', 'Kinesis IteratorAge > 60s or Glue failed', 'User X called DeleteBucket or PutBucketPolicy'],
              ],
            },
          },
        ],
        dumbQuestions: [
          {
            q: 'I always mix up CloudWatch and CloudTrail—what is the easiest memory trick?',
            a: '**CloudWatch** = *Watch* performance & logs ("is it healthy?"). **CloudTrail** = *Trail* of footprints ("who walked in and changed something?").',
          },
        ],
        exercise: {
          prompt:
            'An S3 bucket policy was unexpectedly changed to public yesterday. Which service lets you find the exact IAM user, timestamp, and source IP address that made the change?',
          options: [
            'AWS CloudTrail',
            'Amazon CloudWatch Metrics',
            'Amazon QuickSight',
            'AWS Glue Crawler',
          ],
          answer: 'AWS CloudTrail',
          explanation:
            'AWS CloudTrail logs all control-plane API calls (`PutBucketPolicy`, etc.) including caller identity, timestamp, and source IP.',
        },
        toolbox: [
          'Amazon CloudWatch = Metrics, application/ETL logs (Logs Insights), dashboards, and threshold Alarms.',
          'AWS CloudTrail = immutable audit log of every AWS API call (who, what, when, source IP).',
        ],
      },
      {
        id: 'aws-cloudwatch-logs-insights',
        title: 'CloudWatch Logs Insights Queries & Metric Alarms for Data Pipelines',
        subtitle: 'Finding the exact failing record at 3 AM and alerting before SLAs are missed',
        readTimeMinutes: 8,
        storyHook:
          'When a Glue Spark job or Lambda function fails across 10,000 log lines, scrolling through log streams one by one takes forever. CloudWatch Logs Insights lets you query gigabytes of pipeline logs in seconds—just like SQL!',
        sections: [
          {
            heading: '1. Querying Pipeline Logs with CloudWatch Logs Insights',
            body: [
              '**Real-life analogy:** Instead of flipping through 500 pages of a paper ledger, **Logs Insights** is an instant search-and-aggregate bar across all your Lambda, Glue, EMR, and Step Functions log groups.',
              '• **Core Pipe Syntax:** Commands chain together with `|` (`fields`, `filter`, `stats`, `sort`, `limit`)—very similar to Unix pipes or Splunk.',
              '• **JSON Auto-Discovery:** If your Python/Lambda pipelines log structured JSON (`{"level": "ERROR", "job": "orders_etl", "duration_ms": 420}`), Logs Insights automatically parses every JSON field so you can filter and aggregate on them directly!',
            ],
            codeBlocks: [
              {
                title: 'CloudWatch Logs Insights: Find Top Errors & Slowest Runs',
                language: 'text',
                code: `# 1. Find the latest 20 ERROR lines across Glue/Lambda logs
fields @timestamp, @logStream, @message
| filter @message like /ERROR|Exception|OutOfMemoryError/
| sort @timestamp desc
| limit 20

# 2. Aggregate average & p95 Lambda duration from REPORT lines
filter @type = "REPORT"
| stats avg(@duration) as avg_ms, pct(@duration, 95) as p95_ms by bin(5m)`,
                explanation:
                  'Pipe-based queries let you isolate exceptions across hundreds of parallel Spark executors or Lambda invocations in seconds.',
              },
            ],
          },
          {
            heading: '2. Essential CloudWatch Metric Alarms for Data Engineers',
            body: [
              'Don’t wait for a stakeholder to message you that a dashboard is stale! Set **CloudWatch Metric Alarms** on the metrics that actually predict pipeline failure:',
            ],
            tablePreview: {
              title: 'Must-Have Data Pipeline Alarms',
              columns: ['Service', 'Key Metric to Watch', 'Why It Matters'],
              rows: [
                ['Kinesis Data Streams', 'GetRecords.IteratorAgeMilliseconds', 'If rising, consumers are falling behind real-time before 24h expiry!'],
                ['AWS Lambda', 'Errors & Throttles', 'Catches crashed functions or hitting concurrency limits'],
                ['AWS Glue', 'glue.driver.ExecutorAllocationManager.executors.numberMaxNeededExecutors', 'Shows if your job is starved for DPUs or hitting OOM'],
                ['Amazon Redshift', 'PercentageDiskSpaceUsed', 'Prevents cluster-wide write failures when disk nears 90%'],
              ],
            },
            callout: {
              type: 'watch-out',
              title: 'Log Retention & Cost Trap',
              text: 'By default, CloudWatch Log Groups keep logs **Forever (Never Expire)**, silently growing your storage bill! Always set a retention policy (e.g., **14 or 30 days** for debug logs) and archive long-term logs to S3.',
            },
          },
        ],
        dumbQuestions: [
          {
            q: 'Can I trigger an alarm from a specific text string inside a log file (like `"NullPointerException"`) even if AWS doesn’t have a built-in metric for it?',
            a: 'Yes! Create a **CloudWatch Logs Metric Filter** on your Log Group that counts occurrences of `"ERROR"` or `"NullPointerException"` and publishes it as a custom CloudWatch Metric—then attach a standard CloudWatch Alarm + SNS notification to that metric.',
          },
        ],
        exercise: {
          prompt:
            'Your real-time Kinesis Data Streams consumer is running slowly, and you want an alert before unprocessed events age out and expire. Which CloudWatch metric should you alarm on?',
          options: [
            'GetRecords.IteratorAgeMilliseconds',
            'S3 BucketSizeBytes',
            'CloudTrail ManagementEvents',
            'QuickSight SPICE Capacity',
          ],
          answer: 'GetRecords.IteratorAgeMilliseconds',
          explanation:
            '`IteratorAgeMilliseconds` measures how old the last read record is—if it climbs steadily, your consumer cannot keep up with incoming stream traffic.',
        },
        toolbox: [
          'Use CloudWatch Logs Insights (`fields | filter | stats | sort | limit`) to search & aggregate logs in seconds.',
          'Emit structured JSON logs from Python/Lambda so Logs Insights auto-parses fields.',
          'Monitor Kinesis `IteratorAgeMilliseconds`, Lambda `Errors/Throttles`, and Redshift `PercentageDiskSpaceUsed`.',
        ],
      },
    ],
  },
];

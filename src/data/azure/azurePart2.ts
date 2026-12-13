import type { Chapter } from '../../types/curriculum';

export const azurePart2Chapters: Chapter[] = [
  {
    id: 'az-ch7-fabric',
    track: 'azure',
    numberLabel: 'Lesson 7',
    title: 'Microsoft Fabric (Unified Analytics)',
    tagline: 'One unified SaaS data platform with OneLake, zero-copy Shortcuts, and Direct Lake BI.',
    summary:
      'Consolidate ByteBite data engineering, warehousing, real-time analytics, and Power BI into Microsoft Fabric using OneLake, Lakehouse vs. Warehouse vs. Eventhouse, and Direct Lake semantic models on F-SKU capacities.',
    topics: [
      {
        id: 'az-fabric-onelake',
        title: 'OneLake Unified Storage & Zero-Copy Shortcuts',
        subtitle: 'One Copy of Data Across Fabric, ADLS Gen2, Amazon S3, and GCS',
        readTimeMinutes: 7,
        visualId: 'azure-fabric',
        storyHook:
          'Before Microsoft Fabric, ByteBite maintained separate storage copies for Synapse, Databricks, Power BI imports, and an S3 bucket owned by an acquired courier partner. Every team copied the same orders table and argued over whose version was freshest. OneLake ends data silos with a single tenant-wide lake and zero-copy Shortcuts.',
        sections: [
          {
            heading: 'OneLake: The OneDrive for Data',
            body: [
              'Every Microsoft Fabric tenant automatically gets one—and only one—OneLake. Under the hood, OneLake is built on top of Azure Data Lake Storage (ADLS) Gen2 and speaks the exact same ABFSS protocol (`abfss://workspace@onelake.dfs.fabric.microsoft.com/`). Every Lakehouse, Warehouse, and KQL Eventhouse stores its tables as open Delta Parquet files directly inside OneLake.',
              'Because the storage format is standardized on Delta Lake, ByteBite data engineers can write `silver.orders` using PySpark in a Fabric Notebook, query the exact same files with T-SQL in the SQL Analytics Endpoint, and visualize them in Power BI without moving a single byte. Data teams are organized into isolated Workspaces and business Domains (`Orders`, `Logistics`, `Finance`) while sharing one logical lake.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'One Tenant, One Lake, Many Engines',
              text: 'Think of OneLake as a shared enterprise OneDrive for analytics data. You do not provision separate storage accounts per project—you create Workspaces inside OneLake and control access with Workspace roles and OneLake security.',
            },
            tablePreview: {
              title: 'OneLake Concepts Mapped to Classic Azure',
              columns: ['OneLake / Fabric Concept', 'Classic Azure Equivalent', 'ByteBite Usage'],
              rows: [
                ['OneLake Tenant', 'Multiple ADLS Gen2 accounts', 'Single logical lake for all food-delivery data'],
                ['Workspace', 'Container + RBAC boundary', 'Isolated spaces: bytebite-dev, bytebite-prod'],
                ['Domain', 'Logical business grouping', 'Groups Orders, Menu, and Finance workspaces'],
                ['Delta Parquet', 'Parquet + manual metadata', 'Single open format shared by Spark, SQL & PBI'],
              ],
              caption: 'OneLake eliminates provisioning dozens of separate storage accounts and copying data between engines.',
            },
          },
          {
            heading: 'Zero-Copy Shortcuts Across ADLS Gen2, S3, and GCS',
            body: [
              'ByteBite still keeps historical raw logs in `bytebitedatalake/raw` (ADLS Gen2) and receives partner courier manifests in an Amazon S3 bucket. Instead of building nightly Azure Data Factory copy pipelines, Fabric lets you create a OneLake Shortcut—a lightweight metadata pointer that makes external folders appear as local Lakehouse tables or files.',
              'Shortcuts work seamlessly across ADLS Gen2, Amazon S3, Google Cloud Storage (GCS), Dataverse, and other OneLake workspaces. Queries read the remote bytes on demand (with intelligent OneLake caching for cross-cloud S3/GCS reads), so data stays in its source cloud with zero ETL duplication and zero stale copies.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Cross-Cloud Egress Fees Still Apply',
              text: 'A Shortcut avoids copying data at rest, but repeatedly scanning large unpartitioned S3 tables from Fabric triggers AWS egress charges. Enable OneLake shortcut caching and filter on partition columns whenever reading cross-cloud data.',
            },
            codeBlocks: [
              {
                title: 'Create a OneLake Shortcut via REST API / Python',
                language: 'python',
                code: `import requests

workspace_id = "bb-prod-ws-001"
lakehouse_id = "bb-gold-lh-001"
url = f"https://api.fabric.microsoft.com/v1/workspaces/{workspace_id}/items/{lakehouse_id}/shortcuts"

payload = {
    "path": "Tables",
    "name": "partner_courier_manifests",
    "target": {
        "adlsGen2": {
            "location": "https://bytebitedatalake.dfs.core.windows.net",
            "subpath": "/silver/courier_manifests",
            "connectionId": "conn-bytebite-adls-mi"
        }
    }
}

headers = {"Authorization": "Bearer <fabric_access_token>", "Content-Type": "application/json"}
resp = requests.post(url, json=payload, headers=headers)
print(resp.status_code, resp.json().get("name"))`,
                expectedOutput: `201 partner_courier_manifests`,
              },
            ],
          },
          {
            heading: 'Connecting External Tools to OneLake',
            body: [
              'OneLake is not a walled garden. Because it implements the ADLS Gen2 API surface, tools like Azure Databricks, Snowflake, Apache Spark, and the Windows OneLake File Explorer can read and write OneLake paths using Microsoft Entra ID authentication.',
              'For ByteBite, that means a machine learning engineer running a custom PyTorch container or a Databricks cluster can read `gold.customer_ltv` straight from OneLake and write prediction scores back into `Tables/churn_predictions` so Power BI picks them up immediately.',
            ],
            codeBlocks: [
              {
                title: 'Read a OneLake Delta Table from PySpark',
                language: 'python',
                code: `onelake_path = (
    "abfss://bytebite-prod@onelake.dfs.fabric.microsoft.com/"
    "bytebite_gold.Lakehouse/Tables/daily_orders_summary"
)

df = spark.read.format("delta").load(onelake_path)
df.filter("order_date >= '2026-12-01'").select("city", "order_count", "net_gmv").show(5)`,
                expectedOutput: `+-----------+-----------+----------+
|       city|order_count|   net_gmv|
+-----------+-----------+----------+
|    Seattle|       4821| 132450.80|
|     Austin|       5190| 141220.45|
|    Chicago|       6042| 168910.10|
|     Denver|       3110|  84320.00|
|      Miami|       4455| 122870.35|
+-----------+-----------+----------+`,
              },
            ],
          },
        ],
        dumbQuestions: [
          {
            q: 'Does deleting a Shortcut delete the underlying files in ADLS Gen2 or S3?',
            a: 'No. Deleting a Shortcut removes only the metadata pointer inside OneLake. The source data in `bytebitedatalake` or Amazon S3 remains untouched.',
          },
          {
            q: 'Can I have two separate OneLakes inside the same Microsoft Entra tenant?',
            a: 'No. Fabric enforces exactly one OneLake per tenant. Use Workspaces and Domains for logical isolation, billing boundaries, and RBAC.',
          },
        ],
        exercise: {
          prompt: 'ByteBite wants Power BI to analyze courier payout files stored in an AWS S3 bucket without building an ADF copy pipeline. Which Fabric feature solves this with zero storage duplication?',
          options: [
            'Fabric Dataflow Gen2 scheduled overwrite',
            'OneLake Shortcut pointing to Amazon S3',
            'Azure AzCopy nightly cron job',
            'Power BI CSV manual upload',
          ],
          answer: 'OneLake Shortcut pointing to Amazon S3',
          explanation: 'OneLake Shortcuts create a zero-copy metadata link to external ADLS Gen2, S3, or GCS paths so Fabric engines query them directly as local Delta tables or files.',
        },
        toolbox: ['OneLake', 'OneLake Shortcuts', 'Delta Parquet', 'ABFSS Protocol', 'Fabric Workspaces & Domains'],
      },
      {
        id: 'az-fabric-lakehouse-dw',
        title: 'Fabric Lakehouse vs. Warehouse vs. Eventhouse',
        subtitle: 'Choosing the Right Analytical Engine for ByteBite Workloads',
        readTimeMinutes: 7,
        storyHook:
          'When ByteBite migrated to Fabric, three teams opened three different items: data engineers wanted a Lakehouse for PySpark, BI developers wanted a Warehouse for full T-SQL DDL/DML, and the ops team wanted an Eventhouse for live courier GPS pings. Each exists for a specific workload—knowing which to pick saves months of rework.',
        sections: [
          {
            heading: 'Fabric Lakehouse: Spark-First Open Flexibility',
            body: [
              'A Fabric Lakehouse stores both unstructured files (`Files/`—raw JSON, CSV, images) and structured Delta tables (`Tables/`). Data engineers primarily transform data in PySpark, Scala, or Spark SQL using Fabric Notebooks, making it ideal for ByteBite `raw` and `silver` medallion layers where schemas evolve and semi-structured payloads need flattening.',
              'Every Lakehouse automatically provisions a read-only SQL Analytics Endpoint. That lets SQL analysts run T-SQL `SELECT` queries and build views over the Delta tables without spinning up a Spark cluster, though they cannot run `INSERT`, `UPDATE`, or `DELETE` through that SQL endpoint.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Quick Rule of Thumb',
              text: 'Spark developers & raw/silver pipelines → Lakehouse. SQL-first dimensional modeling & multi-table transactions → Warehouse. Sub-second streaming logs & GPS telemetry → Eventhouse (KQL).',
            },
            tablePreview: {
              title: 'Fabric Lakehouse vs. Warehouse vs. Eventhouse',
              columns: ['Dimension', 'Lakehouse', 'Warehouse', 'Eventhouse (KQL)'],
              rows: [
                ['Primary Persona', 'Data Engineer / DS', 'SQL / BI Developer', 'Real-Time Ops / IoT'],
                ['Primary Language', 'PySpark, Spark SQL, Python', 'Full T-SQL (DDL + DML)', 'KQL (Kusto Query Lang)'],
                ['Unstructured Files', 'Yes (Files/ folder)', 'No (Tables only)', 'Streaming JSON/events'],
                ['T-SQL Writes', 'Read-only SQL Endpoint', 'Full ACID Read/Write', 'Append-heavy ingest'],
                ['ByteBite Layer', 'Raw & Silver ingestion', 'Gold star schema & BI', 'Live rider GPS & alerts'],
              ],
              caption: 'All three store data inside OneLake and can be joined together via cross-database queries.',
            },
          },
          {
            heading: 'Fabric Warehouse: Full T-SQL & Multi-Table Transactions',
            body: [
              'A Fabric Warehouse is a cloud-native, MPP (Massively Parallel Processing) T-SQL data warehouse backed by Delta Parquet in OneLake. Unlike the Lakehouse SQL endpoint, it supports full `CREATE TABLE`, `INSERT`, `UPDATE`, `DELETE`, `MERGE`, stored procedures, and multi-table ACID transactions.',
              'For ByteBite’s `gold` finance layer, the Warehouse lets SQL developers migrate legacy SQL Server stored procedures cleanly, maintain SCD Type 2 customer dimensions, and enforce predictable enterprise star-schema modeling with zero Spark knowledge required.',
            ],
            codeBlocks: [
              {
                title: 'Cross-Query Lakehouse Silver Table from Fabric Warehouse T-SQL',
                language: 'sql',
                code: `-- Inside bytebite_gold_wh (Warehouse)
-- Join Warehouse dimension with Lakehouse silver Delta table
CREATE OR ALTER VIEW gold.v_city_daily_revenue AS
SELECT
    d.city_name,
    CAST(o.order_timestamp AS DATE) AS order_date,
    COUNT(DISTINCT o.order_id)      AS total_orders,
    SUM(o.total_amount)             AS gross_revenue
FROM bytebite_silver_lh.dbo.orders AS o
INNER JOIN gold.dim_restaurants AS d
    ON o.restaurant_id = d.restaurant_id
WHERE o.status = 'DELIVERED'
GROUP BY d.city_name, CAST(o.order_timestamp AS DATE);`,
                expectedOutput: `Commands completed successfully.
(View gold.v_city_daily_revenue created with zero data copy)`,
              },
            ],
          },
          {
            heading: 'Fabric Eventhouse: Real-Time Intelligence & KQL',
            body: [
              'ByteBite’s live dispatch map receives 15,000 courier GPS pings per second. Spark micro-batches and Warehouse merges introduce too much latency for detecting a stalled delivery in real time. Fabric Eventhouse (powered by Azure Data Explorer technology) ingests high-velocity JSON streams from Event Hubs and indexes them automatically for sub-second KQL queries.',
              'Even better, Eventhouse supports OneLake availability—flipping one toggle mirrors hot KQL tables as open Delta Parquet files in OneLake so the Warehouse and Power BI can blend live courier anomalies with historical order profitability.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Do Not Force Everything Into One Engine',
              text: 'Using a Fabric Warehouse to parse deeply nested raw webhook JSON wastes CU capacity. Parse and flatten nested JSON in a Lakehouse or Eventhouse, then expose clean Delta tables to the Warehouse.',
            },
            codeBlocks: [
              {
                title: 'Real-Time Stalled Delivery Check in Eventhouse KQL',
                language: 'sql',
                code: `CourierTelemetry
| where event_time > ago(10m)
| summarize latest_speed = arg_max(event_time, speed_kmh), pings = count()
    by courier_id, order_id
| where latest_speed == 0 and pings >= 5
| project courier_id, order_id, latest_speed, pings`,
                expectedOutput: `courier_id | order_id | latest_speed | pings
C-4091     | ORD-8812 | 0            | 8
C-2114     | ORD-8840 | 0            | 6`,
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Which Fabric item gives ByteBite full T-SQL read/write support (including INSERT, UPDATE, DELETE, and multi-table transactions) directly on top of OneLake Delta tables?',
          options: [
            'Lakehouse SQL Analytics Endpoint',
            'Fabric Warehouse',
            'Fabric Eventhouse',
            'OneLake File Explorer',
          ],
          answer: 'Fabric Warehouse',
          explanation: 'The Lakehouse SQL Analytics Endpoint is read-only. Fabric Warehouse provides full T-SQL DDL/DML and multi-table ACID transactions over OneLake Delta Parquet storage.',
        },
        toolbox: ['Fabric Lakehouse', 'SQL Analytics Endpoint', 'Fabric Warehouse', 'Fabric Eventhouse', 'Cross-Database T-SQL'],
      },
      {
        id: 'az-fabric-directlake-pbi',
        title: 'Direct Lake Mode, Semantic Models & F-SKUs',
        subtitle: 'Import Speed Without Refreshing Copies on Fabric Capacities',
        readTimeMinutes: 7,
        storyHook:
          'Historically, Power BI forced a painful choice: Import mode was blazing fast but required copying ByteBite’s 400M-row orders table every hour; DirectQuery stayed fresh but crawled when executives clicked city slicers. Direct Lake mode eliminates the trade-off by loading OneLake Delta Parquet columns straight into Power BI’s in-memory VertiPaq engine.',
        sections: [
          {
            heading: 'Import vs. DirectQuery vs. Direct Lake',
            body: [
              'In Import mode, Power BI compresses and stores a duplicate copy of your data inside the semantic model file. That consumes RAM, requires scheduled refreshes, and increases lag after an ETL job finishes. In DirectQuery mode, every visual sends live SQL queries down to the Warehouse, adding network round-trips and saturating compute under heavy concurrency.',
              'Direct Lake mode loads Delta Parquet files straight from OneLake into the VertiPaq memory cache on demand. Because Delta Parquet is columnar and Power BI understands Parquet dictionaries directly, dashboards feel just as snappy as Import mode while reflecting fresh ETL updates with zero scheduled data copy.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Think of Direct Lake as Zero-Copy Import',
              text: 'If your Delta files are V-Ordered (Fabric’s write-time columnar sort optimization), VertiPaq reads them straight into memory like a pre-built Import model—just without scheduling a duplicate data refresh.',
            },
            tablePreview: {
              title: 'Power BI Storage Modes Compared',
              columns: ['Mode', 'Query Speed', 'Data Freshness', 'Duplicates Data?'],
              rows: [
                ['Import', 'Fastest (in-memory VertiPaq)', 'Scheduled refresh lag', 'Yes (full copy)'],
                ['DirectQuery', 'Slower (live SQL per visual)', 'Real-time', 'No'],
                ['Direct Lake', 'Fast (Delta → VertiPaq on demand)', 'Near real-time (framing)', 'No (reads OneLake)'],
              ],
              caption: 'Direct Lake combines the speed of Import with the freshness and zero-copy efficiency of DirectQuery.',
            },
          },
          {
            heading: 'V-Order Optimization & Direct Lake Fallback',
            body: [
              'Not every table automatically stays in Direct Lake mode. Each Fabric capacity SKU enforces strict guardrails—such as maximum rows per table, maximum parquet files, and max memory per semantic model. If a query hits a table with a complex T-SQL view or exceeds the memory guardrail, Fabric silently falls back to DirectQuery mode and queries feel noticeably slower.',
              'To keep ByteBite dashboards locked in Direct Lake, run `OPTIMIZE` with V-Order on your `gold` Delta tables to compact small files into clean 128 MB–1 GB Parquet chunks, disable unnecessary views when modeling relationships directly, and keep semantic model guardrails in mind.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Watch for Silent DirectQuery Fallback',
              text: 'Always check the Direct Lake behavior setting and run DAX Studio / Performance Analyzer after deployment. Row-level security (RLS) on a SQL Warehouse view or too many small Delta files can trigger silent fallback to DirectQuery.',
            },
            codeBlocks: [
              {
                title: 'Enable V-Order and Compact Gold Delta Table for Direct Lake',
                language: 'sql',
                code: `-- Run in Fabric Spark SQL Notebook
SET spark.sql.parquet.vorder.enabled = true;

OPTIMIZE bytebite_gold.fact_orders
ZORDER BY (order_date, city_id);

-- Check file count & size after compaction
DESCRIBE DETAIL bytebite_gold.fact_orders;`,
                expectedOutput: `numFiles | sizeInBytes | tableFeatures
4        | 1610612736  | ["vorder", "deletionVectors"]`,
              },
            ],
          },
          {
            heading: 'Fabric Capacities (F-SKUs), Smoothing & Auto-Pause',
            body: [
              'Microsoft Fabric uses a single pooled compute model measured in Capacity Units (CUs). SKUs run from `F2` (tiny dev/test sandbox) up to `F64` (equivalent to Power BI P1, where free-license viewers can read reports) and beyond to `F2048`. Every workload—ADF Pipelines, Spark Notebooks, Warehouse queries, and Power BI visuals—draws from the same F-SKU CU pool.',
              'To avoid paying for bursty spikes, Fabric applies **Smoothing**: interactive spikes are averaged over 5 minutes and background ETL jobs over 24 hours. Unlike legacy Power BI Premium, F-SKUs run on Azure pay-as-you-go billing so ByteBite can pause its `F4` dev capacity automatically overnight and cut non-prod spend by over 65%.',
            ],
            codeBlocks: [
              {
                title: 'Pause & Resume a Dev Fabric F-SKU Capacity via Azure CLI',
                language: 'bash',
                code: `# Suspend overnight dev Fabric capacity (stops CU billing immediately)
az rest --method post \
  --url "https://management.azure.com/subscriptions/<sub-id>/resourceGroups/rg-bytebite-dev/providers/Microsoft.Fabric/capacities/capbytebitedev/suspend?api-version=2023-11-01"

# Resume in the morning before data engineers start
az rest --method post \
  --url "https://management.azure.com/subscriptions/<sub-id>/resourceGroups/rg-bytebite-dev/providers/Microsoft.Fabric/capacities/capbytebitedev/resume?api-version=2023-11-01"`,
                expectedOutput: `Status: Succeeded (Capacity state transitioned from Active to Paused)`,
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Which Fabric F-SKU threshold unlocks the ability for Power BI users with Free licenses (no Pro license) to consume shared reports?',
          options: ['F2', 'F16', 'F32', 'F64'],
          answer: 'F64',
          explanation: 'F64 is the Fabric equivalent of legacy Power BI Premium P1. At F64 and above, report consumers only need Free licenses instead of paid Power BI Pro licenses.',
        },
        toolbox: ['Direct Lake Mode', 'VertiPaq Engine', 'V-Order', 'Fabric F-SKUs (CUs)', 'Capacity Smoothing'],
      },
    ],
  },
  {
    id: 'az-ch8-orchestration',
    track: 'azure',
    numberLabel: 'Lesson 8',
    title: 'Orchestration, Messaging & CI/CD',
    tagline: 'Ship reliable ADF pipelines with Git, decouple services with queues, and automate alerts.',
    summary:
      'Implement enterprise Azure Data Factory Git CI/CD with parameterized Linked Services, choose accurately between Service Bus and Event Grid, and wire low-code operational workflows with Azure Logic Apps.',
    topics: [
      {
        id: 'az-adf-cicd-git',
        title: 'ADF Git Integration, adf_publish & Parameterized CI/CD',
        subtitle: 'Safe Dev → Test → Prod Deployments Without Hardcoded Endpoints',
        readTimeMinutes: 7,
        storyHook:
          'One Friday evening a junior engineer clicked "Publish" inside ByteBite’s production Azure Data Factory and accidentally pointed the orders copy job at the staging database. Connecting ADF to Git with feature branches, `adf_publish` ARM templates, and parameterized Linked Services ensures every pipeline change is code-reviewed and promoted safely across environments.',
        sections: [
          {
            heading: 'Collaboration Branch vs. adf_publish Branch',
            body: [
              'When you connect ADF to Azure DevOps Git or GitHub, you pick a **Collaboration branch** (usually `main`) where engineers merge pull requests from feature branches like `feat/orders-silver-retry`. Saving work in ADF writes clean JSON definitions for pipelines, datasets, triggers, and linked services into Git—without affecting the running factory.',
              'Clicking **Publish** in the ADF Studio generates compiled Azure Resource Manager (ARM) templates (`ARMTemplateForFactory.json` and `ARMTemplateParametersForFactory.json`) and commits them to the dedicated **`adf_publish`** branch. Your CI/CD release pipeline then takes those artifacts and deploys them to UAT and Production factories automatically.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Think Source Code vs. Compiled Artifact',
              text: '`main` holds your human-readable ADF JSON source files; `adf_publish` holds the compiled ARM deployment bundle. Never manually edit files inside `adf_publish`—and never click Publish directly inside Production ADF.',
            },
            tablePreview: {
              title: 'ADF Environment Promotion Workflow',
              columns: ['Stage', 'Branch / Artifact', 'Who Touches It', 'Purpose'],
              rows: [
                ['Feature Dev', 'feat/add-menu-pipeline', 'Data Engineer', 'Debug & test changes in Dev ADF'],
                ['Code Review', 'Pull Request → main', 'Tech Lead / CI', 'Review JSON diffs & validate syntax'],
                ['Build Artifact', 'adf_publish / npm validate', 'ADF Studio / Build CI', 'Generate ARMTemplateForFactory.json'],
                ['Deploy Prod', 'Override params per env', 'Release Pipeline', 'Deploy to UAT & Prod (auto-locked)'],
              ],
              caption: 'Disable interactive editing in Production ADF—Prod only accepts deployments from CI/CD.',
            },
          },
          {
            heading: 'Parameterized Linked Services & Global Parameters',
            body: [
              'If your Dev Linked Service hardcodes `https://bytebitedatalakedev.dfs.core.windows.net`, deploying it to Prod will silently write production orders into the dev lake! Parameterize every Linked Service (`StorageAccountUrl`, `KeyVaultUrl`, `SqlServerName`) so a single template works across Dev, Staging, and Prod.',
              'For modern CI/CD without relying on manual Publish clicks, Microsoft provides the `@microsoft/azure-data-factory-utilities` npm package. Your GitHub Actions or Azure DevOps pipeline runs `validate` and `export` directly from `main` to produce environment-ready ARM templates automatically.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Stop and Restart Triggers During Deployment',
              text: 'Azure refuses to overwrite an active ADF Schedule or Tumbling Window trigger during ARM deployment. Always run Microsoft’s pre-deployment script to stop active triggers before deploying, and re-start them right after.',
            },
            codeBlocks: [
              {
                title: 'Parameterized ADLS Gen2 Linked Service JSON',
                language: 'text',
                code: `{
  "name": "ls_bytebite_adls_gen2",
  "properties": {
    "type": "AzureBlobFS",
    "parameters": {
      "StorageAccountUrl": {
        "type": "string",
        "defaultValue": "https://bytebitedatalakedev.dfs.core.windows.net"
      }
    },
    "typeProperties": {
      "url": "@{linkedService().StorageAccountUrl}"
    }
  }
}`,
                expectedOutput: `ARMTemplateParametersForFactory.json exposes:
"ls_bytebite_adls_gen2_properties_typeProperties_url"
→ Dev:  https://bytebitedatalakedev.dfs.core.windows.net
→ Prod: https://bytebitedatalake.dfs.core.windows.net`,
              },
            ],
          },
          {
            heading: 'Overriding Environment Parameters in Deployment',
            body: [
              'During release, the CI/CD pipeline overrides only the environment-specific parameters—leaving pipeline logic, retry policies, and concurrency limits 100% identical between UAT and Prod. Storing secrets in Azure Key Vault means your parameter files only pass the Key Vault URL, never a raw password or connection string.',
            ],
            codeBlocks: [
              {
                title: 'Deploy ADF ARM Template with Environment Overrides',
                language: 'bash',
                code: `az deployment group create \
  --resource-group rg-bytebite-prod \
  --template-file ARMTemplateForFactory.json \
  --parameters ARMTemplateParametersForFactory.json \
  --parameters factoryName="adf-bytebite-prod" \
               ls_bytebite_adls_gen2_properties_typeProperties_url="https://bytebitedatalake.dfs.core.windows.net"`,
                expectedOutput: `"provisioningState": "Succeeded"
"factoryName": "adf-bytebite-prod"`,
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Which ADF Git branch automatically stores the compiled ARM templates generated when you click "Publish" in Azure Data Factory Studio?',
          options: ['main', 'adf_publish', 'develop', 'release/arm'],
          answer: 'adf_publish',
          explanation: 'ADF Studio commits compiled ARMTemplateForFactory.json and parameter files to the dedicated adf_publish branch, keeping raw source JSON clean inside your collaboration branch (main).',
        },
        toolbox: ['ADF Git Integration', 'adf_publish Branch', 'ARM Templates', 'Parameterized Linked Services', 'Trigger Pre/Post Scripts'],
      },
      {
        id: 'az-servicebus-eventgrid',
        title: 'Azure Service Bus vs. Azure Event Grid',
        subtitle: 'Reliable Commands & Dead-Letter Queues vs. Reactive Cloud Events',
        readTimeMinutes: 7,
        storyHook:
          'When a ByteBite customer places an order, two very different things happen: first, the payment & kitchen fulfillment workflow must process that exact order once and never lose it; second, when a partner drops a menu CSV into `bytebitedatalake/raw`, Azure should wake up an ingestion pipeline instantly. One needs Service Bus; the other needs Event Grid.',
        sections: [
          {
            heading: 'Service Bus: High-Value Messages, Queues, Topics & DLQ',
            body: [
              'Azure Service Bus is an enterprise message broker designed for **commands and high-value transactions** where order, durability, and delivery guarantees matter. It supports point-to-point **Queues** (one sender, one receiver) and publish/subscribe **Topics with Subscriptions** (one sender, multiple filtered receivers—like `KitchenSub`, `BillingSub`, and `EmailSub`).',
              'Service Bus gives you **FIFO ordering via Sessions**, duplicate detection, scheduled delivery, and a built-in **Dead-Letter Queue (DLQ)**. If a malformed ByteBite order message fails processing 10 times (`MaxDeliveryCount`), Service Bus safely parks it in the DLQ instead of dropping it—so engineers can inspect, fix, and replay it without losing a single dollar.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Messages vs. Events',
              text: 'Service Bus carries a **Message** (raw payload with a contract: "Charge $42 for Order #991"). Event Grid broadcasts an **Event** (lightweight fact: "A blob just landed at /raw/menu.csv").',
            },
            tablePreview: {
              title: 'Azure Service Bus vs. Event Grid vs. Event Hubs',
              columns: ['Feature', 'Service Bus', 'Event Grid', 'Event Hubs'],
              rows: [
                ['Purpose', 'Enterprise messaging / commands', 'Reactive event routing', 'Big-data streaming telemetry'],
                ['Delivery Model', 'Pull (long-polling consumer)', 'Push (webhook / trigger)', 'Pull (partitioned log)'],
                ['Ordering / FIFO', 'Yes (Sessions)', 'No', 'Yes (within partition)'],
                ['Dead-Lettering', 'Built-in DLQ per queue/sub', 'Configurable blob DLQ', 'Checkpoint/offset replay'],
                ['ByteBite Use Case', 'Order checkout & refunds', 'BlobCreated → start ADF', '15k/sec courier GPS pings'],
              ],
              caption: 'Memorize this 3-column comparison—it is one of the most frequently tested Azure architecture questions.',
            },
          },
          {
            heading: 'Event Grid: Instant Reactive Blob Events',
            body: [
              'Event Grid is a serverless pub/sub event router built for **reactive, event-driven architecture**. Instead of having an ADF pipeline poll `bytebitedatalake/raw` every 5 minutes and waste compute checking empty folders, ADLS Gen2 natively publishes a `Microsoft.Storage.BlobCreated` event to Event Grid the millisecond a file finishes uploading.',
              'Event Grid pushes that tiny JSON envelope directly to an Azure Function, Logic App, Webhook, or ADF Storage Event Trigger with sub-second latency and pay-per-million pricing (first 100k operations/month are free).',
            ],
            callout: {
              type: 'watch-out',
              title: 'Use BlobCreated Only After Rename on ADLS Gen2',
              text: 'On ADLS Gen2 (Hierarchical Namespace), writers often upload a temp file and atomically rename it into `/raw/orders/`. Subscribe your Event Grid trigger to `FlushWithClose` and `Rename` events—not just `Create`—so ADF never reads a half-written CSV.',
            },
            codeBlocks: [
              {
                title: 'Send & Inspect a Dead-Lettered Order in Service Bus (Python)',
                language: 'python',
                code: `from azure.servicebus import ServiceBusClient, ServiceBusMessage

conn_str = "<from-key-vault-via-managed-identity>"
queue_name = "bytebite-orders-queue"

with ServiceBusClient.from_connection_string(conn_str) as client:
    sender = client.get_queue_sender(queue_name=queue_name)
    with sender:
        msg = ServiceBusMessage(
            body='{"order_id": "ORD-9910", "total": 42.50}',
            message_id="ORD-9910",
            session_id="customer-4821",
        )
        sender.send_messages(msg)
        print("Sent Order ORD-9910 with duplicate detection + session FIFO")

    dlq_receiver = client.get_queue_receiver(
        queue_name=queue_name, sub_queue="deadletter"
    )
    with dlq_receiver:
        for bad_msg in dlq_receiver.receive_messages(max_message_count=5, max_wait_time=2):
            print("DLQ:", str(bad_msg), "Reason:", bad_msg.dead_letter_reason)`,
                expectedOutput: `Sent Order ORD-9910 with duplicate detection + session FIFO
DLQ: {"order_id": "ORD-9844", "total": -5.00} Reason: ValidationFailed`,
              },
            ],
          },
          {
            heading: 'Wiring Event Grid to Trigger ADLS Gen2 Ingestion',
            body: [
              'Filtering events directly inside the Event Grid subscription prevents noisy unrelated uploads from invoking your compute. For ByteBite, filtering `subject-begins-with` `/blobServices/default/containers/raw/blobs/orders/` guarantees only new order files wake up the ingestion pipeline.',
            ],
            codeBlocks: [
              {
                title: 'Create a Filtered Event Grid Subscription via Azure CLI',
                language: 'bash',
                code: `az eventgrid event-subscription create \
  --name evgs-raw-orders-ingest \
  --source-resource-id "/subscriptions/<sub-id>/resourceGroups/rg-bytebite-prod/providers/Microsoft.Storage/storageAccounts/bytebitedatalake" \
  --included-event-types Microsoft.Storage.BlobCreated \
  --subject-begins-with "/blobServices/default/containers/raw/blobs/orders/" \
  --endpoint-type storagequeue \
  --endpoint "/subscriptions/<sub-id>/resourceGroups/rg-bytebite-prod/providers/Microsoft.Storage/storageAccounts/bytebitedatalake/queueservices/default/queues/raw-orders-events"`,
                expectedOutput: `"provisioningState": "Succeeded"
"filter": { "subjectBeginsWith": "/blobServices/default/containers/raw/blobs/orders/" }`,
              },
            ],
          },
        ],
        exercise: {
          prompt: 'ByteBite needs to trigger an ingestion pipeline immediately whenever a new CSV file lands inside `bytebitedatalake/raw/menu/` without polling. Which service fits best?',
          options: [
            'Azure Service Bus Queue',
            'Azure Event Grid',
            'Azure VPN Gateway',
            'Azure Batch',
          ],
          answer: 'Azure Event Grid',
          explanation: 'Event Grid routes native Storage BlobCreated events reactively with sub-second push delivery and prefix filtering, eliminating wasteful polling.',
        },
        toolbox: ['Azure Service Bus', 'Queues & Topics', 'Dead-Letter Queue (DLQ)', 'Azure Event Grid', 'BlobCreated Triggers'],
      },
      {
        id: 'az-logic-apps-automation',
        title: 'Azure Logic Apps & Event-Driven Pipeline Alerts',
        subtitle: 'Low-Code Incident Routing to Teams, Slack, Email & ServiceNow',
        readTimeMinutes: 6,
        storyHook:
          'When ByteBite’s 3:00 AM `silver_orders` ADF pipeline fails because an upstream partner sent a corrupt file, an email buried in an inbox is useless. With Azure Logic Apps, you can turn any pipeline failure or SLA breach into a rich Microsoft Teams card, Jira/ServiceNow ticket, and retry workflow in minutes—with almost zero boilerplate code.',
        sections: [
          {
            heading: 'Why Use Logic Apps Alongside ADF?',
            body: [
              'Azure Data Factory excels at moving and transforming data, while Azure Logic Apps excels at **business workflow integration**. Out of the box, Logic Apps provides 1,000+ managed connectors for Office 365 Outlook, Microsoft Teams, Slack, ServiceNow, Jira, SharePoint, and HTTP webhooks.',
              'Whenever an ADF pipeline fails, a `Web Activity` on the **Upon Failure** path posts a lightweight JSON payload (`pipelineName`, `runId`, `errorMessage`, `environment`) to a Logic App HTTP trigger. The Logic App formats the alert, checks severity, posts an actionable card to the `#data-oncall` Teams channel, and logs an incident ticket automatically.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'ADF = Data Movement, Logic Apps = Glue & Alerts',
              text: 'Do not write custom Python SMTP or Slack SDK scripts inside Databricks just to send failure emails. Call a shared reusable Logic App endpoint from every ADF pipeline failure path.',
            },
            tablePreview: {
              title: 'Consumption vs. Standard Logic Apps',
              columns: ['Feature', 'Consumption Plan', 'Standard Plan'],
              rows: [
                ['Hosting', 'Multi-tenant serverless', 'Single-tenant (App Service / ACA)'],
                ['Pricing', 'Pay per action execution', 'Fixed hourly compute (predictable)'],
                ['VNet Integration', 'Requires ISE / workaround', 'Native Private Endpoint & VNet'],
                ['Local Dev & CI/CD', 'Portal / ARM template', 'VS Code local debug + Git workflow'],
                ['ByteBite Choice', 'Low-volume pipeline alerts', 'High-throughput internal ERP sync'],
              ],
              caption: 'Most data engineering alerting workflows run happily on the Consumption plan for pennies per month.',
            },
          },
          {
            heading: 'Sample ADF Failure Payload & Logic App Schema',
            body: [
              'Designing a standardized JSON contract lets dozens of ByteBite pipelines (`orders`, `customers`, `menu`, `payouts`) share a single alerting Logic App. Include the `runId` so on-call engineers can jump straight to the failing activity log inside ADF Monitor.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Never Commit Webhook SAS URLs to Git',
              text: 'Logic App HTTP trigger URLs include a secret `sig=` query token. Store the full trigger URL inside Azure Key Vault and read it dynamically or via a Managed Identity-secured API endpoint.',
            },
            codeBlocks: [
              {
                title: 'Standardized ADF Web Activity Failure Payload (JSON)',
                language: 'text',
                code: `{
  "environment": "@{pipeline().globalParameters.env}",
  "pipelineName": "@{pipeline().Pipeline}",
  "runId": "@{pipeline().RunId}",
  "factoryName": "@{pipeline().DataFactory}",
  "errorMessage": "@{activity('Copy_Raw_To_Silver').error.message}",
  "severity": "P1-SLA"
}`,
                expectedOutput: `Logic App parses JSON → Posts Adaptive Card to #bytebite-data-oncall:
"[P1-SLA] adf-bytebite-prod / pl_orders_silver FAILED
 RunId: 8a12f... | Error: Column count mismatch in raw/orders/2026-12-13.csv"`,
              },
            ],
          },
          {
            heading: 'Automating Recovery & Partner Notifications',
            body: [
              'Beyond sending alerts, Logic Apps can parse incoming partner emails with menu CSV attachments, save those attachments straight into `bytebitedatalake/raw/menu/`, and trigger Event Grid downstream. You can also wrap an automated retry with exponential backoff or wait for human approval in Teams before re-running a failed financial close job.',
            ],
            codeBlocks: [
              {
                title: 'Trigger the Logic App Alert Safely from Python / Databricks',
                language: 'python',
                code: `import os, requests

logic_app_url = os.environ["ALERT_LOGIC_APP_URL"]  # loaded from Key Vault secret

payload = {
    "environment": "prod",
    "pipelineName": "nb_silver_to_gold_orders",
    "runId": "dbx-run-44910",
    "factoryName": "dbw-bytebite-prod",
    "errorMessage": "DQ check failed: 412 negative order_total rows detected",
    "severity": "P1-DQ"
}

resp = requests.post(logic_app_url, json=payload, timeout=10)
print("Alert accepted:", resp.status_code)`,
                expectedOutput: `Alert accepted: 202`,
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Which Azure Logic Apps hosting tier is best when ByteBite needs native VNet integration, private endpoints, and local VS Code debugging?',
          options: ['Consumption Plan', 'Standard Plan', 'Basic Free Tier', 'Static Web Plan'],
          answer: 'Standard Plan',
          explanation: 'Logic Apps Standard runs single-tenant with built-in VNet integration, Private Endpoints, and full VS Code local authoring/debugging.',
        },
        toolbox: ['Azure Logic Apps', 'Consumption vs. Standard', 'HTTP Request Trigger', 'Teams & ServiceNow Connectors', 'ADF Web Activity'],
      },
    ],
  },
  {
    id: 'az-ch9-governance-security',
    track: 'azure',
    numberLabel: 'Lesson 9',
    title: 'Governance, Security & Compliance',
    tagline: 'Catalog every column, lock down every secret, and enforce guardrails automatically.',
    summary:
      'Protect ByteBite customer PII with Microsoft Purview scanning and lineage, eliminate hardcoded passwords using Azure Key Vault and Managed Identities, and enforce compliance across every subscription with Azure Policy, Defender for Cloud, and Resource Locks.',
    topics: [
      {
        id: 'az-purview-catalog',
        title: 'Microsoft Purview: Scanning, Catalog, Lineage & Labels',
        subtitle: 'Discovering PII and Tracing Every Order Column End-to-End',
        readTimeMinutes: 7,
        storyHook:
          'When a regulator asks ByteBite "Where does customer phone number flow after checkout, and which dashboards expose it?", grepping 400 notebooks takes days. Microsoft Purview automatically scans ADLS Gen2, Azure SQL, ADF, Databricks, and Power BI to give you a searchable data map, visual lineage graph, and automatic PII classification.',
        sections: [
          {
            heading: 'Automated Data Map, Scanning & Classification',
            body: [
              'Purview connects to your data estate using a Managed Identity and runs scheduled **Scans** across `bytebitedatalake` (`raw`, `silver`, `gold`), Azure SQL, Synapse, and Fabric. Instead of manually documenting table schemas in a stale wiki, Purview reads folder hierarchies, merges partitioned Parquet schemas into unified Resource Sets, and indexes technical metadata automatically.',
              'Built-in classification rules use regex and pattern matching to automatically tag sensitive columns—such as `CREDIT_CARD_NUMBER`, `EMAIL_ADDRESS`, `PHONE_NUMBER`, and custom ByteBite rules like `COURIER_LICENSE_ID`.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Data Catalog vs. Business Glossary',
              text: 'The **Data Map** stores technical schemas discovered by scans. The **Business Glossary** defines what terms mean ("Gross Merchandise Value includes tax & tip before refunds") so Finance and Marketing use the exact same KPI definition.',
            },
            tablePreview: {
              title: 'Core Microsoft Purview Capabilities',
              columns: ['Capability', 'What It Solves for ByteBite', 'Output'],
              rows: [
                ['Automated Scanning', 'Finds new tables in ADLS Gen2 & SQL', 'Up-to-date schema inventory'],
                ['Classifications', 'Auto-detects emails, phones, cards', 'Sensitive column tags'],
                ['Data Lineage', 'Traces raw → silver → gold → Power BI', 'Impact analysis graph'],
                ['Sensitivity Labels', 'Applies MIP labels (Confidential, PII)', 'Downstream encryption & audit'],
                ['Business Glossary', 'Standardizes GMV, Churn, Delivery SLA', 'Shared org definitions'],
              ],
              caption: 'Purview unifies governance across Azure, Fabric, AWS S3, Snowflake, and Power BI.',
            },
          },
          {
            heading: 'End-to-End Lineage & Impact Analysis',
            body: [
              'When you integrate ADF, Databricks, or Fabric with Purview, every pipeline run emits lineage metadata showing exactly which source columns fed each target table. If a data engineer plans to rename `restaurant_zip` inside `silver.restaurants`, Purview’s lineage graph immediately highlights the 3 gold tables and 5 executive Power BI reports that would break.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Lineage Is Only as Good as Your Integration',
              text: 'Custom Python scripts that bypass ADF or OpenLineage will leave gaps in the lineage graph. Register ADF/Synapse workspaces with Purview and emit OpenLineage events from custom Spark jobs for complete end-to-end visibility.',
            },
            codeBlocks: [
              {
                title: 'Query Purview Catalog Assets via REST API (Python)',
                language: 'python',
                code: `import requests

purview_account = "purview-bytebite-prod"
url = f"https://{purview_account}.purview.azure.com/datamap/api/search/query?api-version=2023-09-01"

payload = {
    "keywords": "orders",
    "limit": 5,
    "filter": {"assetType": "Azure Data Lake Storage Gen2 Resource Set"}
}

headers = {"Authorization": "Bearer <purview_token>", "Content-Type": "application/json"}
resp = requests.post(url, json=payload, headers=headers)
for item in resp.json().get("value", []):
    print(item["name"], "| Classifications:", item.get("classification", []))`,
                expectedOutput: `silver/orders/{dt} | Classifications: ['EMAIL_ADDRESS', 'PHONE_NUMBER']
gold/fact_orders/{dt} | Classifications: ['INTERNAL_FINANCIAL']`,
              },
            ],
          },
          {
            heading: 'Sensitivity Labels & Compliance Boundaries',
            body: [
              'Microsoft Information Protection (MIP) sensitivity labels applied inside Purview—such as `Highly Confidential – Customer PII`—flow automatically into Power BI reports and exported Excel spreadsheets. Even if an analyst downloads a CSV summary, the label and access encryption policy travel with the file.',
            ],
            codeBlocks: [
              {
                title: 'Grant Purview Managed Identity Reader Access to bytebitedatalake',
                language: 'bash',
                code: `az role assignment create \
  --assignee "<purview-managed-identity-object-id>" \
  --role "Storage Blob Data Reader" \
  --scope "/subscriptions/<sub-id>/resourceGroups/rg-bytebite-prod/providers/Microsoft.Storage/storageAccounts/bytebitedatalake"`,
                expectedOutput: `"roleDefinitionName": "Storage Blob Data Reader"
"principalType": "ServicePrincipal"`,
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Which Purview feature lets ByteBite engineers see which downstream Power BI reports will break before renaming a column in `silver.orders`?',
          options: ['Business Glossary', 'Data Lineage', 'Resource Locks', 'Diagnostic Settings'],
          answer: 'Data Lineage',
          explanation: 'Data Lineage maps upstream sources, transformation activities, and downstream tables/reports, enabling impact analysis before schema changes.',
        },
        toolbox: ['Microsoft Purview', 'Data Map & Scans', 'PII Classifications', 'Data Lineage', 'Sensitivity Labels'],
      },
      {
        id: 'az-key-vault-secrets',
        title: 'Azure Key Vault: Secrets, Keys, Certs & Managed Identity',
        subtitle: 'Zero Hardcoded Passwords with RBAC vs. Access Policies',
        readTimeMinutes: 7,
        storyHook:
          'A leaked Stripe API key committed to a public GitHub repo can cost a company hundreds of thousands of dollars in minutes. ByteBite keeps zero passwords in code, `.env` files, or ADF pipelines—every credential lives inside Azure Key Vault, accessed seamlessly via passwordless Managed Identities.',
        sections: [
          {
            heading: 'Secrets vs. Keys vs. Certificates',
            body: [
              'Azure Key Vault manages three distinct security object types backed by FIPS 140-2 Level 2/3 Hardware Security Modules (HSMs). **Secrets** store arbitrary strings under 25 KB (database passwords, API tokens, JDBC strings). **Keys** hold cryptographic RSA/EC keys used to encrypt data—the key material itself never leaves the HSM, making them perfect for Customer-Managed Keys (CMK) on ADLS Gen2 and Azure SQL. **Certificates** automate TLS/SSL lifecycle management and renewal.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'The Golden Rule of Azure Auth',
              text: 'Use **Managed Identity** to authenticate to Key Vault, and **Key Vault** to store secrets for external third-party systems (Stripe, Snowflake, partner SFTP). Never put an Azure storage account key inside Key Vault if Managed Identity can talk to ADLS directly!',
            },
            tablePreview: {
              title: 'Key Vault Permission Models: RBAC vs. Access Policies',
              columns: ['Feature', 'Azure RBAC (Recommended)', 'Vault Access Policy (Legacy)'],
              rows: [
                ['Scope Granularity', 'Vault, or individual secret/key', 'Whole vault only (all-or-nothing)'],
                ['Management Plane', 'Unified with Azure IAM / PIM', 'Separate vault-specific rules'],
                ['Role Examples', 'Key Vault Secrets User', 'Get, List permissions on vault'],
                ['Audit & Governance', 'Centralized Policy & Entra ID', 'Harder to audit at scale'],
                ['ByteBite Standard', 'Enabled on all new vaults', 'Disabled (legacy only)'],
              ],
              caption: 'Always choose Azure RBAC on new Key Vaults so ADF can read only the specific secrets it needs.',
            },
          },
          {
            heading: 'RBAC & Per-Secret Least Privilege',
            body: [
              'With legacy Access Policies, giving a pipeline permission to read `stripe-api-key` accidentally gave it permission to read `prod-sql-admin-password` too. Azure RBAC solves this by letting you assign `Key Vault Secrets User` scoped down to a single secret URI.',
              'Also turn on **Soft Delete** (enabled by default, 7–90 day retention) and **Purge Protection** on production vaults. If someone accidentally deletes a production encryption key, Purge Protection prevents irreversible data loss during the retention window.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Never Skip Purge Protection on CMK Vaults',
              text: 'If a Key Vault holds the Customer-Managed Key encrypting `bytebitedatalake` and the key is purged permanently, all encrypted data becomes cryptographically unrecoverable forever. Always enable Purge Protection on prod vaults.',
            },
            codeBlocks: [
              {
                title: 'Read a Secret Using Managed Identity (Zero Hardcoded Credentials)',
                language: 'python',
                code: `from azure.identity import DefaultAzureCredential
from azure.keyvault.secrets import SecretClient

vault_url = "https://kv-bytebite-prod.vault.azure.net/"
credential = DefaultAzureCredential()  # Uses Managed Identity in Azure, az login locally
client = SecretClient(vault_url=vault_url, credential=credential)

stripe_key = client.get_secret("stripe-live-api-key").value
print("Secret loaded securely (length:", len(stripe_key), ")")`,
                expectedOutput: `Secret loaded securely (length: 32)`,
              },
            ],
          },
          {
            heading: 'Setting Up Key Vault with RBAC & CLI',
            body: [
              'Combine `--enable-rbac-authorization` with `--enable-purge-protection` and `--network-acls` when provisioning production vaults so secrets are protected by both identity and network boundaries.',
            ],
            codeBlocks: [
              {
                title: 'Provision a Hardened Key Vault and Grant Least-Privilege Access',
                language: 'bash',
                code: `# Create RBAC-enabled Key Vault with purge protection
az keyvault create \
  --name kv-bytebite-prod \
  --resource-group rg-bytebite-prod \
  --location eastus \
  --enable-rbac-authorization true \
  --enable-purge-protection true

# Grant ADF Managed Identity read access to ONE specific secret
az role assignment create \
  --assignee "<adf-managed-identity-id>" \
  --role "Key Vault Secrets User" \
  --scope "/subscriptions/<sub-id>/resourceGroups/rg-bytebite-prod/providers/Microsoft.KeyVault/vaults/kv-bytebite-prod/secrets/stripe-live-api-key"`,
                expectedOutput: `"roleDefinitionName": "Key Vault Secrets User"
"scope": ".../vaults/kv-bytebite-prod/secrets/stripe-live-api-key"`,
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Which Key Vault permission model lets ByteBite grant an ADF pipeline read access to only ONE specific secret instead of every secret in the vault?',
          options: ['Vault Access Policies', 'Azure RBAC', 'Shared Access Signatures (SAS)', 'Service Principal Password'],
          answer: 'Azure RBAC',
          explanation: 'Azure RBAC supports fine-grained role assignments down to an individual secret, key, or certificate scope, unlike legacy Vault Access Policies which apply to the entire vault.',
        },
        toolbox: ['Azure Key Vault', 'Secrets / Keys / Certs', 'Azure RBAC', 'Managed Identity', 'Purge Protection'],
      },
      {
        id: 'az-policy-defender',
        title: 'Azure Policy, Defender for Cloud & Resource Locks',
        subtitle: 'Preventive Guardrails, Threat Detection & Accidental-Delete Protection',
        readTimeMinutes: 6,
        storyHook:
          'Even with RBAC locked down, an authorized engineer can accidentally deploy a public storage account, spin up a $12/hour GPU VM in the wrong region, or delete the production `bytebitedatalake` resource group. Azure Policy prevents non-compliant configs before creation, Resource Locks block accidental deletions, and Defender for Cloud watches for active attacks.',
        sections: [
          {
            heading: 'Azure Policy: Guardrails at Creation Time',
            body: [
              'While **RBAC** answers *"Who is allowed to do this?"*, **Azure Policy** answers *"Is this resource configuration allowed?"*. ByteBite assigns Policy Initiatives at the Management Group or Subscription level to enforce rules automatically: block public blob access on ADLS Gen2, allow deployments only in `eastus` and `westus2`, require `CostCenter` and `Owner` tags, and enforce TLS 1.2+.',
              'Effects include `Audit` (flag in compliance dashboard), `Deny` (block deployment immediately), `Modify` (auto-inject missing tags), and `DeployIfNotExists` (auto-enable Diagnostic Settings to Log Analytics).',
            ],
            callout: {
              type: 'brain-tip',
              title: 'RBAC vs. Azure Policy vs. Locks',
              text: 'RBAC controls **WHO** (permissions). Policy controls **WHAT** (compliant config). Resource Locks act as a **SAFETY SWITCH** preventing even Owners from accidentally deleting critical production resources.',
            },
            tablePreview: {
              title: 'Azure Governance Trio Compared',
              columns: ['Tool', 'Question Answered', 'ByteBite Production Example'],
              rows: [
                ['Azure RBAC', 'Who can act on this?', 'Only Data Eng group can trigger Prod ADF'],
                ['Azure Policy', 'Is this config compliant?', 'Deny any ADLS account with public access'],
                ['Resource Lock', 'Should delete be blocked?', 'CanNotDelete lock on bytebitedatalake'],
                ['Defender for Cloud', 'Are we under threat?', 'Alert on unusual mass blob download'],
              ],
              caption: 'Layer all four controls together for defense-in-depth across every subscription.',
            },
          },
          {
            heading: 'Microsoft Defender for Cloud: Posture & Threat Protection',
            body: [
              'Defender for Cloud continuously scores your environment with **Secure Score** (0–100%) and flags misconfigurations like unencrypted SQL servers, open port 22 SSH rules, or overly permissive storage keys. Enabling workload protection plans (Defender for Storage, Defender for SQL, Defender for Containers) adds real-time anomaly detection—alerting security immediately if a compromised token starts exfiltrating `silver/customers` to an unknown IP.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Resource Locks Block Owners Too',
              text: 'A `CanNotDelete` lock stops even Subscription Owners from deleting `bytebitedatalake` until the lock is explicitly removed first. Use `ReadOnly` locks sparingly—they break automated writes like ADF jobs!',
            },
            codeBlocks: [
              {
                title: 'Apply a CanNotDelete Lock & Assign a Region Azure Policy',
                language: 'bash',
                code: `# 1. Prevent accidental deletion of bytebitedatalake
az lock create \
  --name lock-protect-prod-lake \
  --resource-group rg-bytebite-prod \
  --resource-name bytebitedatalake \
  --resource-type Microsoft.Storage/storageAccounts \
  --lock-type CanNotDelete \
  --notes "Critical production lakehouse storage - contact Platform Eng before removing"

# 2. Enforce Allowed Locations policy on the resource group
az policy assignment create \
  --name deny-non-us-regions \
  --scope "/subscriptions/<sub-id>/resourceGroups/rg-bytebite-prod" \
  --policy "e56962a6-4747-49cd-b67b-bf8b01975c4c" \
  --params '{"listOfAllowedLocations": {"value": ["eastus", "westus2"]}}'`,
                expectedOutput: `"level": "CanNotDelete"
"name": "deny-non-us-regions" (provisioningState: Succeeded)`,
              },
            ],
          },
          {
            heading: 'Testing Compliance Without Breaking Releases',
            body: [
              'Always roll out a new custom Azure Policy in `Audit` mode first so you can measure how many existing ByteBite resources would violate it. Once teams remediate violations, flip the effect to `Deny` or `DeployIfNotExists` so non-compliant infrastructure can never slip into production again.',
            ],
            codeBlocks: [
              {
                title: 'Custom Azure Policy Rule: Require CostCenter Tag',
                language: 'text',
                code: `{
  "if": {
    "field": "tags['CostCenter']",
    "exists": "false"
  },
  "then": {
    "effect": "deny"
  }
}`,
                expectedOutput: `Any deployment missing tag "CostCenter" is rejected at ARM API validation time.`,
              },
            ],
          },
        ],
        exercise: {
          prompt: 'A ByteBite engineer accidentally runs `az group delete -n rg-bytebite-prod` despite having Owner permissions. Which feature blocks that deletion?',
          options: ['Azure Policy Audit mode', 'CanNotDelete Resource Lock', 'NSG outbound rule', 'Azure Cost Budget'],
          answer: 'CanNotDelete Resource Lock',
          explanation: 'CanNotDelete locks override RBAC permissions—even Subscription Owners must explicitly remove the lock before deleting the resource.',
        },
        toolbox: ['Azure Policy', 'Policy Initiatives', 'Defender for Cloud', 'Secure Score', 'Resource Locks (CanNotDelete)'],
      },
    ],
  },
  {
    id: 'az-ch10-monitoring-kql',
    track: 'azure',
    numberLabel: 'Lesson 10',
    title: 'Monitoring, Logging & KQL',
    tagline: 'Centralize telemetry, query billions of log rows with KQL, and catch pipeline failures early.',
    summary:
      'Build full-stack observability for ByteBite using Azure Monitor metrics and Action Groups, master essential Kusto Query Language (KQL) operators in Log Analytics, and trace distributed microservices and ADF failures with Application Insights.',
    topics: [
      {
        id: 'az-monitor-alerts',
        title: 'Azure Monitor: Metrics, Diagnostic Settings & Alerts',
        subtitle: 'Turning Raw Platform Telemetry Into Actionable Pager Alerts',
        readTimeMinutes: 7,
        storyHook:
          'ByteBite executives noticed their morning revenue dashboard was stuck showing yesterday’s numbers. Nobody knew `bytebitedatalake` was throttling requests and the ADF `orders` pipeline had been failing for 3 hours. Azure Monitor unifies metrics, diagnostic logs, alerts, and Action Groups so your team hears about trouble before users do.',
        sections: [
          {
            heading: 'Metrics vs. Logs & Diagnostic Settings',
            body: [
              'Azure Monitor splits telemetry into two pillars. **Metrics** are lightweight numerical time-series values stored automatically for 93 days (CPU %, DTU %, ADLS transactions, failed ADF runs). **Logs** are rich event records (who ran what query, exact error messages, HTTP status codes) routed into a **Log Analytics Workspace**.',
              'Platform resource metrics arrive automatically, but resource *logs* are **not** persisted permanently until you create a **Diagnostic Setting**. Route ADLS Gen2, ADF, Synapse, and Key Vault diagnostic logs to a central Log Analytics Workspace for querying, or archive them to a cold storage account for 7-year compliance retention.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Always Wire Diagnostic Settings via Policy',
              text: 'Use an Azure Policy `DeployIfNotExists` rule so every newly created ADF, Key Vault, or Storage Account automatically streams logs to `law-bytebite-prod` on day one—no manual clicking required.',
            },
            tablePreview: {
              title: 'Azure Monitor Alert Types',
              columns: ['Alert Type', 'Source', 'Best Used For', 'Cost / Speed'],
              rows: [
                ['Metric Alert', 'Azure Monitor Metrics', 'ADLS throttling, SQL CPU > 90%', 'Fastest, near real-time'],
                ['Log Search Alert', 'KQL in Log Analytics', 'Custom errors, SLA breaches, DLQ spikes', 'Flexible, 1–5 min eval'],
                ['Activity Log Alert', 'Control-plane events', 'Resource deleted, firewall changed', 'Free & instant'],
                ['Smart Detection', 'Application Insights', 'Abnormal latency or failure spikes', 'ML-driven zero config'],
              ],
              caption: 'Combine fast Metric Alerts for infrastructure health with KQL Log Search Alerts for business SLAs.',
            },
          },
          {
            heading: 'Alert Rules & Reusable Action Groups',
            body: [
              'An **Alert Rule** defines the *condition* (e.g., `PipelineFailedRuns > 0` over a 15-minute window). An **Action Group** defines *what happens when it fires*—sending an email, SMS, Microsoft Teams webhook, Azure Function auto-remediation, or calling a Logic App to open a ServiceNow ticket.',
              'Separate severity levels cleanly: route **Sev 0 / Sev 1** (production orders stalled) to PagerDuty/SMS on-call, and **Sev 3** (dev cluster idle warning) to a quiet Slack/Teams channel to eliminate alert fatigue.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Separate Operational Alerts From Alert Fatigue',
              text: 'Do not send transient single-retry network blips straight to on-call SMS. Alert on **sustained failure** or final pipeline failure after retries so engineers always trust every page.',
            },
            codeBlocks: [
              {
                title: 'Enable ADF Diagnostic Logs & Create Action Group via CLI',
                language: 'bash',
                code: `# 1. Create a reusable Action Group for ByteBite Data On-Call
az monitor action-group create \
  --name ag-bytebite-data-oncall \
  --resource-group rg-bytebite-prod \
  --short-name BBDataOnCall \
  --action email oncall-team data-oncall@bytebite.io

# 2. Stream ADF pipeline & activity logs into Log Analytics Workspace
az monitor diagnostic-settings create \
  --name diag-adf-to-law \
  --resource "/subscriptions/<sub-id>/resourceGroups/rg-bytebite-prod/providers/Microsoft.DataFactory/factories/adf-bytebite-prod" \
  --workspace "/subscriptions/<sub-id>/resourceGroups/rg-bytebite-prod/providers/Microsoft.OperationalInsights/workspaces/law-bytebite-prod" \
  --logs '[{"category":"PipelineRuns","enabled":true},{"category":"ActivityRuns","enabled":true},{"category":"TriggerRuns","enabled":true}]'`,
                expectedOutput: `"name": "ag-bytebite-data-oncall" (Succeeded)
"name": "diag-adf-to-law" (Logs streaming to law-bytebite-prod)`,
              },
            ],
          },
          {
            heading: 'Alert Processing Rules for Maintenance Windows',
            body: [
              'During a planned Sunday schema migration or database failover, configure an **Alert Processing Rule** to temporarily suppress notifications for that specific resource group—without disabling your alert definitions or forgetting to turn them back on afterwards.',
            ],
            codeBlocks: [
              {
                title: 'Create a Metric Alert on ADLS Gen2 Throttling (5xx / ServerBusy)',
                language: 'bash',
                code: `az monitor metrics alert create \
  --name alert-adls-high-errors \
  --resource-group rg-bytebite-prod \
  --scopes "/subscriptions/<sub-id>/resourceGroups/rg-bytebite-prod/providers/Microsoft.Storage/storageAccounts/bytebitedatalake" \
  --condition "avg Availability < 99.9" \
  --window-size 15m \
  --evaluation-frequency 5m \
  --severity 1 \
  --action ag-bytebite-data-oncall`,
                expectedOutput: `"name": "alert-adls-high-errors" | severity: 1 | enabled: true`,
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Which Azure Monitor component defines WHO gets notified (SMS, Email, Webhook, Logic App) when multiple different alert rules fire?',
          options: ['Diagnostic Setting', 'Action Group', 'Log Analytics Workspace', 'Resource Lock'],
          answer: 'Action Group',
          explanation: 'Action Groups encapsulate reusable notification and automation targets that can be attached to any number of Metric, Log, or Activity Log Alert Rules.',
        },
        toolbox: ['Azure Monitor', 'Metrics vs. Logs', 'Diagnostic Settings', 'Action Groups', 'Alert Processing Rules'],
      },
      {
        id: 'az-log-analytics-kql',
        title: 'Log Analytics & KQL (Kusto Query Language)',
        subtitle: 'Mastering where, summarize, project, bin(), and render',
        readTimeMinutes: 7,
        storyHook:
          'When you need to slice 500 million diagnostic log rows across ADF, Synapse, and Azure Kubernetes Service in two seconds, SQL feels verbose and slow. KQL (Kusto Query Language) uses a clean left-to-right pipe (`|`) syntax that powers Log Analytics, Microsoft Sentinel, Azure Data Explorer, and Fabric Eventhouse.',
        sections: [
          {
            heading: 'Thinking in Pipes: The Core KQL Operators',
            body: [
              'Every KQL query starts with a table name (`ADFPipelineRun`, `StorageBlobLogs`, `AppRequests`) followed by vertical pipe operators (`|`) that filter, transform, aggregate, and visualize data step by step—just like Unix shell pipes.',
              'Start with **`where`** to prune the time window (`TimeGenerated > ago(24h)`) and status first so the engine skips irrelevant shards. Use **`project`** to keep only needed columns (like `SELECT`), **`extend`** to add calculated columns, **`summarize`** to aggregate (like `GROUP BY`), **`bin()`** to bucket timestamps into 5-minute or 1-hour windows, and **`render`** to draw instant charts.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Always Put Time Filters First',
              text: 'In KQL, `where TimeGenerated > ago(1d)` is the #1 performance and cost rule. Putting `where` right after the table name narrows the scan before any string parsing or aggregation runs.',
            },
            tablePreview: {
              title: 'SQL to KQL Quick Translation',
              columns: ['SQL Clause', 'KQL Operator', 'Example'],
              rows: [
                ['FROM table', 'TableName', 'ADFPipelineRun'],
                ['WHERE cond', '| where cond', '| where Status == "Failed"'],
                ['SELECT col1, col2', '| project col1, col2', '| project PipelineName, Start'],
                ['GROUP BY col', '| summarize agg by col', '| summarize count() by PipelineName'],
                ['DATE_TRUNC(hour)', 'bin(TimeGenerated, 1h)', '| summarize count() by bin(TimeGenerated, 1h)'],
                ['(none)', '| render timechart', '| render timechart'],
              ],
              caption: 'Notice KQL uses double equals `==` for equality and is strictly case-sensitive on table/column names.',
            },
          },
          {
            heading: 'Diagnosing Failed ByteBite ADF Pipelines with KQL',
            body: [
              'The `ADFPipelineRun` table captures every run across `adf-bytebite-prod`. Using `summarize` with `count()` and `avg()` reveals flaky pipelines, runtime regressions, and peak failure hours in seconds.',
            ],
            callout: {
              type: 'watch-out',
              title: 'KQL Is Case-Sensitive',
              text: '`where status == "failed"` returns zero rows because the column is `Status` and the value is `"Failed"`. Use `=~` for case-insensitive string equality when unsure about casing.',
            },
            codeBlocks: [
              {
                title: 'KQL Query: Top Failing ADF Pipelines in the Last 7 Days',
                language: 'sql',
                code: `ADFPipelineRun
| where TimeGenerated > ago(7d)
| where Status == "Failed"
| extend DurationMin = datetime_diff('minute', End, Start)
| summarize
    FailedRuns = count(),
    AvgDurationMin = round(avg(DurationMin), 2),
    LatestFailure = max(TimeGenerated)
  by PipelineName
| sort by FailedRuns desc
| project PipelineName, FailedRuns, AvgDurationMin, LatestFailure`,
                expectedOutput: `PipelineName            | FailedRuns | AvgDurationMin | LatestFailure
pl_orders_raw_to_silver | 9          | 14.32          | 2026-12-13T04:12:00Z
pl_menu_partner_sync    | 4          | 3.85           | 2026-12-12T18:45:00Z
pl_customer_ltv_gold    | 1          | 22.10          | 2026-12-10T06:01:00Z`,
              },
            ],
          },
          {
            heading: 'Time Bucketing & Visualization with bin() and render',
            body: [
              'When investigating a sudden ADLS Gen2 latency spike, grouping raw timestamps directly creates millions of buckets. `bin(TimeGenerated, 15m)` rounds timestamps into tidy 15-minute intervals, and `render timechart` instantly plots an interactive graph inside Log Analytics.',
            ],
            codeBlocks: [
              {
                title: 'KQL Query: Plot Hourly ADLS Gen2 Request Volume & Failures',
                language: 'sql',
                code: `StorageBlobLogs
| where TimeGenerated > ago(24h)
| where AccountName == "bytebitedatalake"
| summarize
    TotalRequests = count(),
    Errors5xx = countif(StatusCode >= 500)
  by bin(TimeGenerated, 1h)
| render timechart`,
                expectedOutput: `Timechart rendered: 24 hourly buckets
Peak traffic: 2026-12-13T19:00Z (142,810 requests, 0 errors 5xx)`,
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Which KQL operator groups timestamps into fixed intervals (like 15-minute or 1-hour buckets) for time-series charts?',
          options: ['project()', 'bin()', 'extend()', 'render()'],
          answer: 'bin()',
          explanation: 'bin(TimeGenerated, 1h) rounds continuous timestamps down into uniform intervals so summarize can aggregate metrics cleanly over time.',
        },
        toolbox: ['Log Analytics Workspace', 'KQL', 'where / project / extend', 'summarize & countif()', 'bin() & render'],
      },
      {
        id: 'az-app-insights',
        title: 'Application Insights & Distributed Tracing',
        subtitle: 'Correlating Order Microservices, Functions & ADF Failure Alerts',
        readTimeMinutes: 6,
        storyHook:
          'A ByteBite customer taps "Place Order" and waits 9 seconds before getting a 500 error. Was the slowness in the Python Checkout API, the Service Bus trigger, Azure SQL, or a downstream restaurant webhook? Application Insights connects every hop into one visual Transaction Diagnostics waterfall.',
        sections: [
          {
            heading: 'What Application Insights Tracks Automatically',
            body: [
              'Application Insights is an APM (Application Performance Monitoring) service built on top of Log Analytics. Using the modern **OpenTelemetry** SDK (or Azure Monitor Distro), your ByteBite services automatically capture incoming requests, outbound dependencies (SQL queries, HTTP calls, ADLS reads), exceptions, custom business metrics, and live tail logs.',
              'Every request receives a W3C `traceparent` **Correlation ID** (`operation_Id`). As the order hops from API → Service Bus → Azure Function → SQL Database, that single ID lets you view the exact end-to-end latency breakdown in milliseconds.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Application Map = Instant Architecture Diagram',
              text: 'Open the **Application Map** in Application Insights to see a live topology of every service calling every database or external API—with red circles instantly highlighting failing dependencies and average latency.',
            },
            tablePreview: {
              title: 'Key Application Insights Features',
              columns: ['Feature', 'What It Shows ByteBite Engineers', 'Use Case'],
              rows: [
                ['Application Map', 'Visual node graph of calls & errors', 'Spot failing downstream APIs'],
                ['Live Metrics', 'Sub-second CPU, RPS, & failure stream', 'Watch deploys live in production'],
                ['End-to-End Trace', 'Waterfall across API, Queue & SQL', 'Find which query took 8.4 sec'],
                ['Availability Tests', 'Synthetic pings from global regions', 'Detect regional outage in 60s'],
                ['Smart Detection', 'ML anomaly alerts on failure spikes', 'Catch silent bug after release'],
              ],
              caption: 'Workspace-based App Insights stores all telemetry inside Log Analytics tables (AppRequests, AppDependencies, AppExceptions).',
            },
          },
          {
            heading: 'Instrumenting Python Services with OpenTelemetry',
            body: [
              'Always configure workspace-based Application Insights (classic standalone App Insights is retired). Store the `APPLICATIONINSIGHTS_CONNECTION_STRING` inside Azure Key Vault or App Settings—never hardcode it in source control.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Turn On Sampling for High-Traffic Endpoints',
              text: 'Logging 100% of successful 200 OK pings from 15,000 courier GPS requests/sec explodes Log Analytics ingestion bills. Enable adaptive sampling (e.g., 5–10% of normal requests, 100% of failed requests) to cut telemetry costs drastically.',
            },
            codeBlocks: [
              {
                title: 'Instrument a ByteBite Checkout Service with OpenTelemetry',
                language: 'python',
                code: `import logging
from azure.monitor.opentelemetry import configure_azure_monitor

# Reads APPLICATIONINSIGHTS_CONNECTION_STRING from environment
configure_azure_monitor(sampling_ratio=0.25)

logger = logging.getLogger("bytebite.checkout")
logger.setLevel(logging.INFO)

def process_order(order_id: str, total: float):
    logger.info("Processing order", extra={"order_id": order_id, "total": total})
    # Any outbound HTTP/SQL call is automatically correlated via operation_Id
    return {"status": "confirmed", "order_id": order_id}`,
                expectedOutput: `Telemetry exported to workspace-based App Insights (25% sampling on success, 100% on exceptions)`,
              },
            ],
          },
          {
            heading: 'Connecting ADF Pipeline Failure Alerts to App Insights KQL',
            body: [
              'Because workspace-based Application Insights shares the exact same Log Analytics Workspace as `ADFPipelineRun`, you can write a single unified KQL alert or Azure Workbook dashboard joining app exceptions (`AppExceptions`) with failing ADF ingestion jobs (`ADFPipelineRun`) to prove whether a checkout outage caused downstream revenue dips.',
            ],
            codeBlocks: [
              {
                title: 'Unified KQL Alert: Detect Checkout API Exceptions & ADF Failures Together',
                language: 'sql',
                code: `let api_errors = AppExceptions
| where TimeGenerated > ago(1h)
| summarize ApiExceptions = count() by bin(TimeGenerated, 15m);
let adf_errors = ADFPipelineRun
| where TimeGenerated > ago(1h) and Status == "Failed"
| summarize AdfFailures = count() by bin(TimeGenerated, 15m);
api_errors
| join kind=fullouter adf_errors on TimeGenerated
| project TimeGenerated = coalesce(TimeGenerated, TimeGenerated1),
          ApiExceptions = coalesce(ApiExceptions, 0),
          AdfFailures = coalesce(AdfFailures, 0)
| sort by TimeGenerated desc`,
                expectedOutput: `TimeGenerated        | ApiExceptions | AdfFailures
2026-12-13T13:15:00Z | 42            | 1
2026-12-13T13:00:00Z | 3             | 0`,
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Which Application Insights concept links an incoming HTTP request, a Service Bus message, and a downstream Azure SQL query into one single end-to-end transaction trace?',
          options: ['Action Group ID', 'Correlation ID (operation_Id)', 'Resource Lock Name', 'F-SKU Capacity ID'],
          answer: 'Correlation ID (operation_Id)',
          explanation: 'W3C distributed tracing propagates a shared operation_Id across service boundaries so you can inspect the complete latency waterfall in Transaction Diagnostics.',
        },
        toolbox: ['Application Insights', 'OpenTelemetry', 'Application Map', 'Distributed Tracing (operation_Id)', 'Sampling'],
      },
    ],
  },
  {
    id: 'az-ch11-containers-iac',
    track: 'azure',
    numberLabel: 'Lesson 11',
    title: 'Containers & Infrastructure as Code',
    tagline: 'Ship containers cleanly, automate cloud infrastructure with Bicep/Terraform, and deploy with OIDC.',
    summary:
      'Store private Docker images in Azure Container Registry, choose right-sized hosting between Azure Container Apps and AKS, compare Bicep vs. ARM vs. Terraform, and build passwordless CI/CD pipelines with Azure DevOps and GitHub Actions OIDC.',
    topics: [
      {
        id: 'az-acr-aca-aks',
        title: 'ACR, Azure Container Apps & AKS',
        subtitle: 'From Private Docker Images to Serverless Containers and Managed Kubernetes',
        readTimeMinutes: 7,
        storyHook:
          'ByteBite’s pricing engine and real-time ETA API are packaged as Docker containers. The platform team needs a private registry to store scanned images, a low-ops runtime for bursty APIs that scale to zero at 3:00 AM, and a full Kubernetes platform for stateful, multi-region microservices.',
        sections: [
          {
            heading: 'Azure Container Registry (ACR): Private & Geo-Replicated',
            body: [
              'ACR is Azure’s private managed Docker registry. Instead of pulling images over the public internet or managing Docker Hub passwords, ByteBite pushes tagged images (e.g., `acrbytebite.azurecr.io/eta-service:v2.4.1`) into ACR and grants Azure Container Apps or AKS pull access using **Managed Identity** (`AcrPull` role).',
              'Use **Premium SKU** in production for Private Endpoints, geo-replication across regions, and Defender for Containers vulnerability scanning on every push.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Start Simple: ACA Before AKS',
              text: 'If you do not need custom Kubernetes operators, DaemonSets, or fine-grained CNI networking, pick **Azure Container Apps (ACA)** first. You get serverless scale-to-zero, built-in KEDA autoscaling, and zero Kubernetes control-plane upgrades to babysit.',
            },
            tablePreview: {
              title: 'Azure Container Apps (ACA) vs. Azure Kubernetes Service (AKS)',
              columns: ['Dimension', 'Azure Container Apps (ACA)', 'AKS (Managed Kubernetes)'],
              rows: [
                ['Ops Overhead', 'Minimal (serverless PaaS)', 'Medium–High (node pools, upgrades)'],
                ['Scale to Zero', 'Yes (pay $0 when idle)', 'No (needs min nodes unless virtual)'],
                ['KEDA Autoscaling', 'Built-in (Service Bus / HTTP / cron)', 'Installable via add-on'],
                ['Kubernetes API Access', 'Abstracted away', 'Full native kubectl & Helm access'],
                ['ByteBite Workload', 'Menu API, ETA worker, DQ jobs', 'High-scale dispatch core & ML serving'],
              ],
              caption: 'Both pull seamlessly from ACR using passwordless Managed Identity (`AcrPull`).',
            },
          },
          {
            heading: 'Azure Container Apps (ACA) with KEDA Queue Scaling',
            body: [
              'ACA shines for event-driven ByteBite workers. Attach a KEDA scale rule pointing at `bytebite-orders-queue` in Service Bus: at 4:00 AM with zero orders, ACA scales to `0` replicas and costs nothing; at 7:00 PM Friday dinner rush, it bursts to `30` containers within seconds.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Never Use the :latest Tag in Production',
              text: 'Deploying `eta-service:latest` makes rollbacks impossible and hides which exact commit is running. Tag images with an immutable Git SHA or semantic version (`v2.4.1`) and enable ACR image locking.',
            },
            codeBlocks: [
              {
                title: 'Build in ACR and Deploy a Container App via Azure CLI',
                language: 'bash',
                code: `# 1. Build & push container image remotely inside ACR (no local Docker needed)
az acr build --registry acrbytebite --image eta-service:v2.4.1 .

# 2. Deploy serverless Container App with scale-to-zero (min 0, max 20)
az containerapp create \
  --name ca-bytebite-eta \
  --resource-group rg-bytebite-prod \
  --environment cae-bytebite-prod \
  --image acrbytebite.azurecr.io/eta-service:v2.4.1 \
  --target-port 8080 \
  --ingress external \
  --min-replicas 0 \
  --max-replicas 20 \
  --registry-server acrbytebite.azurecr.io`,
                expectedOutput: `"provisioningState": "Succeeded"
"fqdn": "ca-bytebite-eta.eastus.azurecontainerapps.io"`,
              },
            ],
          },
          {
            heading: 'AKS: When You Need Full Kubernetes Control',
            body: [
              'Choose AKS when ByteBite needs full Kubernetes ecosystem tooling (Helm, Istio/Linkerd service mesh, ArgoCD GitOps), GPU node pools for PyTorch routing models, or strict custom network policies. Separate system node pools (CoreDNS, kube-system) from user/Spot node pools so heavy batch jobs never starve cluster control workloads.',
            ],
            codeBlocks: [
              {
                title: 'Create an AKS Cluster Attached Directly to ACR',
                language: 'bash',
                code: `az aks create \
  --name aks-bytebite-prod \
  --resource-group rg-bytebite-prod \
  --node-count 3 \
  --node-vm-size Standard_D4s_v5 \
  --enable-managed-identity \
  --attach-acr acrbytebite \
  --generate-ssh-keys`,
                expectedOutput: `"provisioningState": "Succeeded"
"identity": { "type": "SystemAssigned" } (AcrPull role assigned automatically)`,
              },
            ],
          },
        ],
        exercise: {
          prompt: 'ByteBite has an event-driven order-receipt worker that sits completely idle overnight and spikes to 25 containers during dinner rush. Which service offers the lowest ops overhead and native scale-to-zero?',
          options: [
            'Azure Container Apps (ACA)',
            'AKS with dedicated GPUs',
            'Windows Virtual Machine Scale Set',
            'Azure Container Registry',
          ],
          answer: 'Azure Container Apps (ACA)',
          explanation: 'ACA is a serverless container platform built on Kubernetes + KEDA that supports scale-to-zero with minimal operational management.',
        },
        toolbox: ['Azure Container Registry (ACR)', 'Azure Container Apps (ACA)', 'AKS', 'KEDA Autoscaling', 'AcrPull Managed Identity'],
      },
      {
        id: 'az-bicep-arm-terraform',
        title: 'Infrastructure as Code: Bicep vs. ARM vs. Terraform',
        subtitle: 'Repeatable, Code-Reviewed ByteBite Environments Across Clouds',
        readTimeMinutes: 7,
        storyHook:
          'Clicking through the Azure Portal to build `bytebitedatalake`, Key Vault, ADF, and Private Endpoints works once—until someone asks you to rebuild the exact same stack for a new European region or staging environment. Infrastructure as Code (IaC) turns every resource into version-controlled, peer-reviewed files.',
        sections: [
          {
            heading: 'ARM JSON vs. Bicep vs. Terraform',
            body: [
              '**ARM Templates** are Azure’s native JSON deployment format—powerful, verbose, and painful for humans to read or review in pull requests. **Bicep** is Microsoft’s modern domain-specific language (DSL) that compiles cleanly down to ARM JSON behind the scenes, offering concise syntax, strong IDE autocomplete, modules, and zero state-file management.',
              '**Terraform** (HashiCorp HCL) is the multi-cloud industry standard. It uses a remote **state file** (stored safely in Azure Blob Storage with lease locking) to track deployed infrastructure, compute `terraform plan` diffs before applying, and manage Azure, AWS, Snowflake, and Databricks inside one unified workflow.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'How to Choose Bicep vs. Terraform',
              text: '100% Azure shop that wants day-zero Azure resource support and zero state files? Pick **Bicep**. Multi-cloud platform (Azure + AWS + Databricks + Snowflake)? Pick **Terraform**.',
            },
            tablePreview: {
              title: 'ARM Templates vs. Bicep vs. Terraform',
              columns: ['Feature', 'ARM Templates (JSON)', 'Bicep', 'Terraform (HCL)'],
              rows: [
                ['Cloud Scope', 'Azure only', 'Azure only', 'Multi-cloud (Azure, AWS, GCP, SaaS)'],
                ['Syntax Readability', 'Poor (verbose JSON)', 'Excellent (clean DSL)', 'Excellent (clean HCL)'],
                ['State Management', 'None (Azure tracks live)', 'None (compiles to ARM)', 'Remote state file required'],
                ['Day-0 Azure Support', 'Yes', 'Yes (100% parity)', 'Sometimes weeks behind'],
                ['Drift / Plan Preview', 'az deployment what-if', 'az deployment what-if', 'terraform plan (gold standard)'],
              ],
              caption: 'Never write raw ARM JSON by hand for new projects—use Bicep or Terraform instead.',
            },
          },
          {
            heading: 'Sample Bicep Template for bytebitedatalake',
            body: [
              'Notice how Bicep declares ADLS Gen2 (`isHnsEnabled: true`), TLS 1.2 enforcement, and disabled public blob access in ~20 crisp lines—no escaped quotes or nested brackets.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Never Store terraform.tfstate Locally or in Git',
              text: 'Terraform state files can contain sensitive outputs and get corrupted if two engineers run `apply` simultaneously. Always use an Azure Storage backend (`azurerm`) with blob state locking enabled.',
            },
            codeBlocks: [
              {
                title: 'Clean Bicep Definition for Hardened ADLS Gen2 Storage',
                language: 'text',
                code: `param location string = resourceGroup().location
param storageName string = 'bytebitedatalake'

resource lake 'Microsoft.Storage/storageAccounts@2023-05-01' = {
  name: storageName
  location: location
  sku: { name: 'Standard_ZRS' }
  kind: 'StorageV2'
  properties: {
    isHnsEnabled: true              // Enables ADLS Gen2 hierarchical namespace
    minimumTlsVersion: 'TLS1_2'
    allowBlobPublicAccess: false
    supportsHttpsTrafficOnly: true
  }
}

output lakeEndpoint string = lake.properties.primaryEndpoints.dfs`,
                expectedOutput: `az deployment group what-if --template-file storage.bicep
+ Microsoft.Storage/storageAccounts/bytebitedatalake [Create]`,
              },
            ],
          },
          {
            heading: 'Deploying Safely with What-If / Plan Before Apply',
            body: [
              'Always run a dry-run diff (`az deployment group what-if` for Bicep or `terraform plan` for Terraform) inside every pull request check. Reviewing the exact create/modify/delete plan catches accidental destructive changes—like replacing a production database—before merge.',
            ],
            codeBlocks: [
              {
                title: 'Preview & Deploy Bicep Template via Azure CLI',
                language: 'bash',
                code: `# Dry-run diff before touching production
az deployment group what-if \
  --resource-group rg-bytebite-prod \
  --template-file storage.bicep

# Apply after PR approval
az deployment group create \
  --resource-group rg-bytebite-prod \
  --template-file storage.bicep`,
                expectedOutput: `Resource and property changes are indicated with this symbol: + Create
"provisioningState": "Succeeded"`,
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Which IaC tool is Azure-native, compiles down to ARM JSON, offers clean concise syntax, and requires NO separate state file to manage?',
          options: ['Terraform', 'Bicep', 'Helm', 'Ansible'],
          answer: 'Bicep',
          explanation: 'Bicep is Microsoft’s native Azure IaC language. It compiles to ARM JSON and relies on Azure Resource Manager directly instead of managing an external state file.',
        },
        toolbox: ['Bicep', 'ARM Templates', 'Terraform (HCL)', 'What-If / Plan', 'Remote State Backend'],
      },
      {
        id: 'az-devops-gh-actions',
        title: 'Azure DevOps vs. GitHub Actions with OIDC Login',
        subtitle: 'Passwordless Federated Credentials for Enterprise CI/CD',
        readTimeMinutes: 7,
        storyHook:
          'For years, CI/CD pipelines authenticated to Azure using long-lived Service Principal client secrets stored in GitHub or Azure DevOps. Every 6 months they expired and broke Friday deployments—or worse, leaked. Workload Identity Federation (OIDC) eliminates stored secrets completely.',
        sections: [
          {
            heading: 'Azure DevOps Pipelines vs. GitHub Actions',
            body: [
              '**Azure DevOps** bundles Repos, Boards (Agile sprints), Pipelines, Artifacts, and Test Plans under one enterprise roof—deeply popular in large corporate enterprises with strict approval gates and legacy integration. **GitHub Actions** sits directly next to your GitHub pull requests with a massive community marketplace of reusable Actions and native GitHub Advanced Security.',
              'Both support YAML-as-code pipelines, reusable templates, matrix builds, self-hosted runners inside private VNets (essential when deploying to private ByteBite endpoints!), and environment approval gates.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Zero Stored Secrets With OIDC',
              text: 'With **OpenID Connect (OIDC) Federated Identity**, GitHub Actions hands Microsoft Entra ID a short-lived signed JWT token proving *"This is really the `main` branch of `bytebite/data-platform`."* Entra swaps it for a temporary Azure access token—no password or secret ever exists!',
            },
            tablePreview: {
              title: 'Azure DevOps Pipelines vs. GitHub Actions',
              columns: ['Feature', 'Azure DevOps Pipelines', 'GitHub Actions'],
              rows: [
                ['Best Fit', 'Enterprise Azure + Boards/Test Plans', 'Modern GitHub-centric dev teams'],
                ['YAML Definition', 'azure-pipelines.yml', '.github/workflows/*.yml'],
                ['Secretless Auth', 'Workload Identity Federation (OIDC)', 'OIDC Federated Credentials'],
                ['Private VNet Deploy', 'Self-hosted Agent Pools', 'Self-hosted Runners'],
                ['Ecosystem', 'Azure Marketplace Tasks', 'Massive GitHub Actions Marketplace'],
              ],
              caption: 'Both platforms support identical OIDC federated trust to eliminate rotating Azure client secrets.',
            },
          },
          {
            heading: 'How OIDC Federated Authentication Works',
            body: [
              'Setting up OIDC takes three steps: (1) create a User-Assigned Managed Identity or App Registration in Entra ID with least-privilege RBAC on `rg-bytebite-prod`; (2) add a **Federated Credential** trusting a specific repo, branch, or environment (`repo:bytebite/data-platform:environment:prod`); (3) set `permissions: id-token: write` inside your GitHub Actions YAML.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Scope Your Federated Credential Tightly',
              text: 'Always bind your production federated credential to a protected **Environment** (`environment:prod`) with required reviewer approvals—never allow any arbitrary feature branch or pull request to assume your production deploy identity.',
            },
            codeBlocks: [
              {
                title: 'GitHub Actions Workflow Using Passwordless OIDC Login',
                language: 'text',
                code: `name: Deploy ByteBite Bicep (OIDC)
on:
  push:
    branches: [main]

permissions:
  id-token: write   # Required to request JWT from GitHub OIDC provider
  contents: read

jobs:
  deploy-prod:
    runs-on: ubuntu-latest
    environment: prod
    steps:
      - uses: actions/checkout@v4

      - name: Azure Login via OIDC (Zero Secrets!)
        uses: azure/login@v2
        with:
          client-id: ` + '${{ vars.AZURE_CLIENT_ID }}' + `
          tenant-id: ` + '${{ vars.AZURE_TENANT_ID }}' + `
          subscription-id: ` + '${{ vars.AZURE_SUBSCRIPTION_ID }}' + `

      - name: Deploy Storage Bicep Template
        run: |
          az deployment group create -g rg-bytebite-prod -f infra/storage.bicep`,
                expectedOutput: `Azure/login@v2 succeeded using OIDC federated token (0 client secrets stored).
Deployment 'storage' -> Succeeded`,
              },
            ],
          },
          {
            heading: 'Registering the Federated Credential via CLI',
            body: [
              'Notice that `AZURE_CLIENT_ID`, `AZURE_TENANT_ID`, and `AZURE_SUBSCRIPTION_ID` are public identifiers (GitHub `vars`), not secrets. Even if someone reads your logs, they cannot mint a valid Entra token outside the trusted GitHub environment.',
            ],
            codeBlocks: [
              {
                title: 'Add a GitHub OIDC Federated Credential to a Managed Identity',
                language: 'bash',
                code: `az identity federated-credential create \
  --name fc-bytebite-gh-prod \
  --identity-name id-bytebite-deployer \
  --resource-group rg-bytebite-prod \
  --issuer https://token.actions.githubusercontent.com \
  --subject "repo:bytebite/data-platform:environment:prod" \
  --audiences api://AzureADTokenExchange`,
                expectedOutput: `"name": "fc-bytebite-gh-prod"
"subject": "repo:bytebite/data-platform:environment:prod"`,
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Why should teams replace Service Principal client secrets with OIDC Workload Identity Federation in GitHub Actions and Azure DevOps?',
          options: [
            'It makes Docker builds run 10x faster',
            'It eliminates long-lived stored passwords and secret-rotation outages',
            'It bypasses Azure RBAC completely',
            'It disables pull request code reviews',
          ],
          answer: 'It eliminates long-lived stored passwords and secret-rotation outages',
          explanation: 'OIDC exchanges a short-lived signed JWT from the CI/CD provider for a temporary Entra access token, removing static secrets that can leak or expire.',
        },
        toolbox: ['Azure DevOps Pipelines', 'GitHub Actions', 'OIDC Federation', 'Workload Identity', 'Environment Approvals'],
      },
    ],
  },
  {
    id: 'az-ch12-arch-finops',
    track: 'azure',
    numberLabel: 'Lesson 12',
    title: 'Architecture, Azure vs. AWS & FinOps',
    tagline: 'Design the full ByteBite Azure lakehouse, translate skills across clouds, and optimize every dollar.',
    summary:
      'Put every Azure building block together in the end-to-end ByteBite lakehouse blueprint, master the Azure-to-AWS service translation table for multi-cloud interviews, and cut cloud waste with FinOps reservations, savings plans, Spot VMs, auto-pause, and tag-based chargebacks.',
    topics: [
      {
        id: 'az-bytebite-lakehouse',
        title: 'End-to-End ByteBite Azure Lakehouse Blueprint',
        subtitle: 'Connecting Ingestion, Medallion Storage, Governance, CI/CD & BI',
        readTimeMinutes: 8,
        visualId: 'azure-lakehouse',
        storyHook:
          'When you walk into a Principal or Senior Azure Data Engineer interview, the prompt is rarely "define ADLS Gen2." It is: *"Design a secure, scalable food-delivery data platform on Azure from scratch."* Here is how every component from Lessons 1–11 snaps together into the production ByteBite Lakehouse.',
        sections: [
          {
            heading: 'End-to-End Data Flow: Sources → Medallion → Consumption',
            body: [
              'ByteBite ingests three distinct source patterns: (1) transactional **batch** tables (`orders`, `customers`, `restaurants`) pulled incrementally via **Azure Data Factory**; (2) partner **file drops** landing in `bytebitedatalake/raw` that fire **Event Grid** `BlobCreated` triggers; and (3) real-time **courier GPS streams** flowing through **Azure Event Hubs** at 15,000 events/sec.',
              'Inside **`bytebitedatalake` (ADLS Gen2)**, data progresses through the **Medallion Architecture**: **`raw`** (immutable source JSON/CSV), **`silver`** (cleaned, deduplicated, PII-masked Delta Parquet built by **Azure Databricks / Fabric Spark**), and **`gold`** (conformed star-schema fact/dim tables optimized with V-Order for **Power BI Direct Lake** & **Synapse/Fabric Warehouse**).',
            ],
            callout: {
              type: 'brain-tip',
              title: 'How to Present This in 60 Seconds',
              text: 'Walk left to right: **Ingest** (ADF + Event Hubs + Event Grid) → **Store** (ADLS Gen2 Raw/Silver/Gold Delta) → **Transform** (Databricks / Fabric Spark) → **Serve** (Fabric Warehouse + Power BI Direct Lake) → **Wrap** (Purview, Key Vault, Private Endpoints, Monitor/KQL, Git CI/CD).',
            },
            tablePreview: {
              title: 'ByteBite Azure Lakehouse Architecture Stack',
              columns: ['Layer', 'Primary Azure Service(s)', 'Key Production Practice'],
              rows: [
                ['Ingestion (Batch/Event)', 'ADF + Event Grid + Event Hubs', 'Incremental watermark + DLQ handling'],
                ['Storage (Medallion)', 'ADLS Gen2 / OneLake (Delta)', 'raw / silver / gold containers + HNS'],
                ['Compute / Transform', 'Databricks / Fabric Spark', 'Photon, Auto Loader, Z-Order/V-Order'],
                ['Serving / BI', 'Fabric Warehouse + Power BI', 'Direct Lake mode, star schema, RLS'],
                ['Security & Governance', 'Entra ID, Key Vault, Purview', 'Managed Identity, RBAC, Private Link'],
                ['Ops & CI/CD', 'Monitor/KQL, Bicep/TF, GH Actions', 'OIDC deploys, Logic App SLA alerts'],
              ],
              caption: 'Every single layer follows least-privilege identity, zero hardcoded secrets, and automated Git promotion.',
            },
          },
          {
            heading: 'Non-Functional Guardrails: Security, SLA & Recovery',
            body: [
              'A diagram without security and operations is only half an architecture. ByteBite disables public network access on `bytebitedatalake`, Key Vault, and SQL servers, routing traffic exclusively over **Private Endpoints**. Cross-service auth uses **Managed Identities**—zero passwords anywhere in code.',
              'For resilience, `bytebitedatalake` uses **ZRS (Zone-Redundant Storage)** with soft delete enabled, ADF triggers run automated retries with exponential backoff, and failures post structured payloads to **Log Analytics / Logic Apps** targeting a 15-minute MTTA (Mean Time to Acknowledge).',
            ],
            callout: {
              type: 'watch-out',
              title: 'Avoid the "Over-Engineered Soup" Trap',
              text: 'Do not stick Databricks, Synapse Dedicated Pools, HDInsight, *and* Fabric into the same diagram unless you clearly justify why each exists. Pick one cohesive compute core (e.g., **Fabric OneLake** OR **ADLS Gen2 + Databricks**) and explain the trade-off.',
            },
            codeBlocks: [
              {
                title: 'Medallion Container Structure on bytebitedatalake',
                language: 'text',
                code: `abfss://raw@bytebitedatalake.dfs.core.windows.net/
  ├── orders/ingest_date=2026-12-13/orders_001.json
  ├── menu/partner_csv/menu_2026-12-13.csv
  └── telemetry/courier_gps/2026/12/13/part-000.avro

abfss://silver@bytebitedatalake.dfs.core.windows.net/
  ├── orders/          (Delta Lake: deduplicated, UTC timestamps, schema enforced)
  ├── customers/       (Delta Lake: email/phone masked via Purview PII policy)
  └── menu_items/      (Delta Lake: SCD Type 2 price history)

abfss://gold@bytebitedatalake.dfs.core.windows.net/
  ├── fact_orders/     (Delta V-Order: partitioned by order_month)
  ├── dim_customers/   (Star schema dimension)
  └── dim_restaurants/ (Star schema dimension)`,
                expectedOutput: `All three containers isolated via Azure RBAC:
- ADF / Spark SPN: Storage Blob Data Contributor on raw/silver/gold
- Analysts / BI: Storage Blob Data Reader on gold ONLY`,
              },
            ],
          },
          {
            heading: 'Interview Defense: Handling Late-Arriving Orders',
            body: [
              'Senior interviewers always ask *"What happens when a courier uploads an offline order 12 hours late?"* Answer confidently: land the late event in `raw` via immutable append, merge it into `silver.orders` using Delta Lake **`MERGE INTO`** on `order_id` with watermark lookback, and let incremental gold refresh update yesterday’s revenue cleanly with full ACID guarantees and zero duplicates.',
            ],
            codeBlocks: [
              {
                title: 'Idempotent Silver Merge Handling Late-Arriving ByteBite Orders',
                language: 'sql',
                code: `MERGE INTO silver.orders AS tgt
USING staged_raw_orders AS src
ON tgt.order_id = src.order_id
WHEN MATCHED AND src.updated_at > tgt.updated_at THEN
  UPDATE SET *
WHEN NOT MATCHED THEN
  INSERT *;`,
                expectedOutput: `num_affected_rows: 1420 | num_updated_rows: 38 (late) | num_inserted_rows: 1382`,
              },
            ],
          },
        ],
        exercise: {
          prompt: 'In the ByteBite Azure Medallion Lakehouse, which container should BI analysts and reporting groups be granted read-only access to?',
          options: ['raw only', 'silver only', 'gold only', 'raw, silver, and gold with Contributor'],
          answer: 'gold only',
          explanation: 'Granting analysts read-only access solely to curated, PII-governed gold tables protects raw sensitive data and prevents queries against uncleaned staging files.',
        },
        toolbox: ['Medallion Architecture', 'ADLS Gen2 + Delta', 'Private Endpoints', 'Managed Identity', 'Idempotent MERGE'],
      },
      {
        id: 'az-vs-aws-mapping',
        title: 'Azure vs. AWS Service Translation & Multi-Cloud Guide',
        subtitle: 'Mapping Every Core Data, Security, Messaging & IaC Primitive',
        readTimeMinutes: 7,
        visualId: 'azure-vs-aws',
        storyHook:
          'Cloud architecture principles are universal—only the brand names change. Whether you are moving from AWS to Azure on a new job or fielding multi-cloud interview questions, translating `S3 ↔ ADLS Gen2` and `IAM ↔ Entra ID` instantly lets you reason at senior level on both clouds.',
        sections: [
          {
            heading: 'Storage, Analytics & Compute Equivalents',
            body: [
              'Most AWS data engineers feel at home on Azure within a week once they learn the core mapping. Amazon **S3** maps to **ADLS Gen2** (for analytics with hierarchical folders) or **Blob Storage**. **AWS Glue / Step Functions** map to **Azure Data Factory** (or Fabric Pipelines). **Amazon Redshift** maps to **Synapse / Fabric Warehouse**, while **Amazon QuickSight** maps to **Power BI**.',
              'For streaming, **Amazon Kinesis Data Streams** maps to **Azure Event Hubs**. For serverless compute, **AWS Lambda** maps directly to **Azure Functions**. And **Amazon EKS / Fargate** map to **AKS / Azure Container Apps**.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'The #1 Difference: Resource Groups & Entra ID',
              text: 'Unlike AWS (where resources sit directly inside an Account/Region), **every Azure resource lives inside a Resource Group**—a lifecycle folder that makes RBAC, policy scoping, and dev cleanup dramatically easier.',
            },
            tablePreview: {
              title: 'Complete Azure ↔ AWS Data Engineering Translation',
              columns: ['Category', 'Microsoft Azure', 'Amazon Web Services (AWS)'],
              rows: [
                ['Data Lake Storage', 'ADLS Gen2 / OneLake', 'Amazon S3'],
                ['ETL Orchestration', 'Azure Data Factory / Fabric', 'AWS Glue + Step Functions'],
                ['Streaming Ingest', 'Azure Event Hubs', 'Amazon Kinesis / MSK'],
                ['Message Queue / PubSub', 'Service Bus / Event Grid', 'Amazon SQS / SNS + EventBridge'],
                ['Data Warehouse', 'Fabric Warehouse / Synapse', 'Amazon Redshift'],
                ['BI & Dashboards', 'Power BI (Direct Lake)', 'Amazon QuickSight (SPICE)'],
                ['Data Governance', 'Microsoft Purview', 'AWS Glue Catalog + Lake Formation'],
                ['Identity & Secrets', 'Entra ID + Key Vault', 'AWS IAM + Secrets Manager / KMS'],
                ['Serverless / K8s', 'Functions / ACA / AKS', 'Lambda / ECS Fargate / EKS'],
                ['Monitoring / Logs', 'Azure Monitor + Log Analytics', 'Amazon CloudWatch + X-Ray'],
                ['Native IaC', 'Bicep / ARM Templates', 'AWS CloudFormation / CDK'],
              ],
              caption: 'Notice how Azure excels in unified Microsoft 365/Entra/Power BI ecosystems while AWS leads in raw granular service breadth.',
            },
          },
          {
            heading: 'Security, Networking & Identity Differences',
            body: [
              'Both clouds use private connectivity: **AWS PrivateLink** maps directly to **Azure Private Link / Private Endpoints**. **AWS Security Groups** map to **Azure Network Security Groups (NSGs)**, though Azure NSGs attach to subnets *or* NICs directly. **AWS IAM Roles for Service Accounts** correspond to **Azure Managed Identities & Workload Identity**.',
              'One subtle interview nuance: **Azure Storage access is split into Control Plane (`Contributor`) vs. Data Plane (`Storage Blob Data Reader/Contributor`)**. Even a Subscription Owner cannot read blobs via Entra ID unless explicitly granted a Data Plane role!',
            ],
            callout: {
              type: 'watch-out',
              title: 'Do Not Assume "Contributor" Means Data Access',
              text: 'In AWS, broad admin roles often read S3 directly. In Azure, **Contributor** lets you *delete* `bytebitedatalake` but does NOT grant permission to read files inside `silver/orders/` via Entra ID without `Storage Blob Data Contributor`.',
            },
            codeBlocks: [
              {
                title: 'Side-by-Side CLI Muscle Memory (Azure CLI vs. AWS CLI)',
                language: 'bash',
                code: `# List containers / buckets
az storage container list --account-name bytebitedatalake --auth-mode login
aws s3 ls

# Check current logged-in identity
az account show --query "{Sub:name, User:user.name}"
aws sts get-caller-identity

# Upload a file to raw/orders/
az storage blob upload --account-name bytebitedatalake -c raw -n orders/day1.csv -f day1.csv --auth-mode login
aws s3 cp day1.csv s3://bytebite-raw-data/orders/day1.csv`,
                expectedOutput: `Azure: Uploads to https://bytebitedatalake.blob.core.windows.net/raw/orders/day1.csv
AWS:   upload: ./day1.csv to s3://bytebite-raw-data/orders/day1.csv`,
              },
            ],
          },
          {
            heading: 'Multi-Cloud Interview Tip: Avoiding Lock-In Pragmatically',
            body: [
              'If ByteBite runs Azure for analytics and AWS for legacy checkout apps, avoid building fragile custom abstraction layers over every service. Instead, standardize on **open formats & protocols**: store tables in **Delta Parquet** (or Iceberg), write IaC in **Terraform**, package apps as **Docker containers**, and connect clouds cleanly using **OneLake Shortcuts** instead of expensive nightly cross-cloud copies.',
            ],
            codeBlocks: [
              {
                title: 'Open Standards That Keep ByteBite Portable Across Clouds',
                language: 'text',
                code: `Storage Format : Delta Parquet / Apache Iceberg (not proprietary binary)
Containers     : OCI Docker Images (run identically on ACA, AKS, ECS, EKS)
Infra as Code  : Terraform HCL (Azure + AWS providers in one workflow)
Observability  : OpenTelemetry SDK (exports to App Insights OR X-Ray/Datadog)
Cross-Cloud BI : Fabric OneLake Shortcuts (zero-copy over ADLS Gen2 & S3)`,
                expectedOutput: `Result: High developer velocity + minimal proprietary vendor lock-in.`,
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Which pair correctly maps Azure’s streaming ingestion service and reactive event router to their AWS equivalents?',
          options: [
            'Event Hubs ↔ Kinesis | Event Grid ↔ EventBridge',
            'Event Hubs ↔ SQS | Event Grid ↔ Redshift',
            'Service Bus ↔ S3 | Event Grid ↔ IAM',
            'Key Vault ↔ Kinesis | Purview ↔ EventBridge',
          ],
          answer: 'Event Hubs ↔ Kinesis | Event Grid ↔ EventBridge',
          explanation: 'Azure Event Hubs is a high-throughput streaming log like Amazon Kinesis, while Azure Event Grid is a serverless reactive event router like Amazon EventBridge.',
        },
        toolbox: ['Azure ↔ AWS Translation', 'Resource Groups', 'Control vs. Data Plane RBAC', 'Open Standards (Delta/OTel)', 'Multi-Cloud Terraform'],
      },
      {
        id: 'az-finops-cost',
        title: 'Azure Cost Management & FinOps Best Practices',
        subtitle: 'Reservations, Savings Plans, Spot VMs, Auto-Pause & Chargebacks',
        readTimeMinutes: 7,
        storyHook:
          'ByteBite’s monthly Azure bill quietly jumped from $42k to $79k after a big launch. Half of that jump came from idle dev Databricks clusters left running all weekend, Hot-tier `raw` logs nobody touched in a year, and pay-as-you-go prod VMs that could have been reserved at 55% off. FinOps turns cloud engineering into cost-aware engineering.',
        sections: [
          {
            heading: 'Visibility First: Tagging, Budgets & Chargebacks',
            body: [
              'You cannot optimize spend you cannot attribute. ByteBite enforces mandatory Azure Policy tags on every resource group and resource: `Environment` (`dev`, `prod`), `CostCenter` (`orders-eng`, `bi-finance`), `Owner`, and `Pipeline`. **Azure Cost Management + Billing** groups daily amortized spend by those tags so Finance can run accurate team **showback/chargeback** reports.',
              'Configure **Budget Alerts** at 50%, 80%, and 100% of forecasted monthly spend—firing directly into the `#finops-alerts` Teams channel via Action Group before a runaway loop drains the annual cloud budget.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'FinOps Golden Rule: Right-Size → Schedule → Commit',
              text: 'Do not buy a 3-year Reservation for an oversized idle VM! First **right-size** overprovisioned SKUs, then **auto-pause** non-prod resources nights/weekends, and *only then* buy **Reservations or Savings Plans** for steady 24/7 baselines.',
            },
            tablePreview: {
              title: 'Top Azure FinOps Discount Levers',
              columns: ['Lever', 'Typical Discount', 'Best Workload Fit', 'Key Trade-Off'],
              rows: [
                ['Reserved Instances (1–3 yr)', 'Up to 55–72% off', 'Steady 24/7 SQL, ADF, Fabric F-SKUs', 'Locked to specific SKU/region'],
                ['Azure Savings Plan', 'Up to 65% off', 'Flexible compute across VM/ACA/App', 'Hourly $/hr commit across services'],
                ['Spot VMs', 'Up to 90% off', 'Fault-tolerant Databricks worker nodes', 'Can be evicted with 30s notice'],
                ['Auto-Pause / Schedule', '60–70% off dev', 'Dev Fabric F-SKUs, Serverless SQL', 'Brief cold-start wake-up'],
                ['Lifecycle Storage Tiers', '50–80% off storage', 'Raw logs → Cool/Archive after 90d', 'Retrieval fee if read from Archive'],
              ],
              caption: 'Layering Spot workers + ADLS lifecycle rules + Reserved F-SKUs typically cuts data platform spend by 40–60%.',
            },
          },
          {
            heading: 'Compute Levers: Reservations, Savings Plans & Spot VMs',
            body: [
              'For predictable 24/7 baselines (production Fabric `F64`, Azure SQL Hyperscale, AKS system nodes), 1-year or 3-year **Reservations** and **Azure Savings Plans** deliver massive predictable discounts. For **batch Spark/Databricks ETL**, keep the *driver* node on-demand (so the job does not crash) and run *worker* nodes on **Azure Spot VMs** for up to 80–90% savings.',
              'Combine **Serverless auto-pause** on Azure SQL Serverless (pauses compute to $0 after 60 minutes idle) and scheduled **Fabric F-SKU suspend/resume** for dev/staging workspaces.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Never Run Your Spark Driver on a Spot VM',
              text: 'If Azure evicts a Spot *worker* node, Spark simply retries those tasks on another worker. If Azure evicts the *driver* node, the entire pipeline fails and restarts from scratch.',
            },
            codeBlocks: [
              {
                title: 'ADLS Gen2 Lifecycle Policy: Auto-Tier Old Raw Logs & Save 75%',
                language: 'text',
                code: `{
  "rules": [
    {
      "enabled": true,
      "name": "tier-raw-orders-lifecycle",
      "type": "Lifecycle",
      "definition": {
        "filters": { "blobTypes": ["blockBlob"], "prefixMatch": ["raw/orders/"] },
        "actions": {
          "baseBlob": {
            "tierToCool":    { "daysAfterModificationGreaterThan": 30 },
            "tierToArchive": { "daysAfterModificationGreaterThan": 180 },
            "delete":        { "daysAfterModificationGreaterThan": 2555 }
          }
        }
      }
    }
  ]
}`,
                expectedOutput: `raw/orders/ automatically moves: Hot (0–30d) → Cool (30–180d) → Archive (180d–7y) → Delete (>7y)`,
              },
            ],
          },
          {
            heading: 'Automating Budget Alerts & Finding Idle Waste',
            body: [
              'Pair **Azure Advisor** (Cost tab) with a weekly review of unattached Managed Disks, idle public IPs, oversized SQL tiers, and orphaned dev snapshots. Even a 15-minute monthly FinOps check routinely saves thousands of dollars in forgotten test resources.',
            ],
            codeBlocks: [
              {
                title: 'Create a Monthly Azure Budget Alert via CLI',
                language: 'bash',
                code: `az consumption budget create \
  --budget-name bytebite-data-prod-monthly \
  --resource-group rg-bytebite-prod \
  --amount 50000 \
  --category cost \
  --time-grain monthly \
  --start-date 2026-12-01 \
  --end-date 2027-12-01`,
                expectedOutput: `"name": "bytebite-data-prod-monthly" | amount: $50,000 USD | timeGrain: Monthly`,
              },
            ],
          },
        ],
        exercise: {
          prompt: 'ByteBite runs fault-tolerant nightly PySpark batch jobs on Databricks/AKS. Which pricing strategy gives up to 80–90% savings on worker nodes?',
          options: [
            'Hot storage tier',
            'Azure Spot VMs (with on-demand driver)',
            'Pay-as-you-go Premium SSD',
            'CanNotDelete Resource Lock',
          ],
          answer: 'Azure Spot VMs (with on-demand driver)',
          explanation: 'Spot VMs repurpose spare Azure capacity at huge discounts. Keeping the driver on-demand and workers on Spot lets Spark recover gracefully from rare evictions.',
        },
        toolbox: ['Azure Cost Management', 'Reservations & Savings Plans', 'Spot VMs', 'Serverless Auto-Pause', 'Lifecycle Tiering & Chargebacks'],
      },
    ],
  },
];


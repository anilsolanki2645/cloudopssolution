import type { PlatformTutorial } from '../platformTutorials';

export const AZURE_TUTORIALS: PlatformTutorial[] = [
  {
    id: 'azure-adls-synapse-pipeline',
    platform: 'Azure',
    category: 'Data Engineering',
    difficulty: 'Intermediate',
    durationMinutes: 25,
    title: 'Azure ADLS Gen2 -> Synapse PySpark -> Serverless SQL Analytics',
    summary: 'Ingest raw files into ADLS Gen2, clean with Synapse Spark, and query Parquet via Synapse Serverless SQL.',
    prerequisites: ['Azure Subscription', 'Synapse Workspace & ADLS Gen2 account'],
    outcome: 'Zero-cluster-idle Azure Lakehouse querying ADLS Gen2 with T-SQL.',
    steps: [
      {
        stepNumber: 1,
        title: 'Create ADLS Gen2 Container & Upload Raw Data',
        explanation: 'Upload raw JSON into the hierarchical `lakehouse` filesystem.',
        language: 'bash',
        code: `az storage fs create -n lakehouse --account-name acmelakegen2 --auth-mode login
az storage fs file upload -f lakehouse -s ./events.json -p bronze/events/2026-12-06/events.json --account-name acmelakegen2 --auth-mode login`,
      },
      {
        stepNumber: 2,
        title: 'Clean & Write Parquet in Synapse Spark',
        explanation: 'Deduplicate records and write Silver Parquet.',
        language: 'python',
        code: `df = spark.read.json("abfss://lakehouse@acmelakegen2.dfs.core.windows.net/bronze/events/*/*.json")
df.dropDuplicates(["event_id"]).filter("event_type IS NOT NULL").write.mode("overwrite").parquet("abfss://lakehouse@acmelakegen2.dfs.core.windows.net/silver/events/")`,
      },
      {
        stepNumber: 3,
        title: 'Query ADLS Parquet With `OPENROWSET`',
        explanation: 'Run serverless T-SQL directly on ADLS files.',
        language: 'sql',
        code: `SELECT event_type, COUNT(*) AS total_events
FROM OPENROWSET(BULK 'https://acmelakegen2.dfs.core.windows.net/lakehouse/silver/events/*.parquet', FORMAT = 'PARQUET') AS rows
GROUP BY event_type ORDER BY total_events DESC;`,
      },
    ],
  },
  {
    id: 'azure-fabric-onelake-medallion',
    platform: 'Azure',
    category: 'Lakehouse',
    difficulty: 'Intermediate',
    durationMinutes: 25,
    title: 'Microsoft Fabric OneLake Medallion Lakehouse (Delta Parquet)',
    summary: 'Organize Bronze, Silver, and Gold Delta tables in Microsoft Fabric OneLake with Direct Lake Power BI support.',
    prerequisites: ['Microsoft Fabric Trial or Capacity'],
    outcome: 'Unified OneLake Lakehouse with zero data duplication.',
    steps: [
      {
        stepNumber: 1,
        title: 'Load Raw CSV Into Fabric Bronze Lakehouse Files',
        explanation: 'Read raw files from `Files/bronze/` using Fabric PySpark.',
        language: 'python',
        code: `df = spark.read.format("csv").option("header", "true").load("Files/bronze/orders.csv")
df.write.format("delta").mode("overwrite").saveAsTable("bronze_orders")`,
      },
      {
        stepNumber: 2,
        title: 'Transform & Deduplicate Into Silver Delta Table',
        explanation: 'Cast types and persist as managed Delta table.',
        language: 'python',
        code: `from pyspark.sql import functions as F
silver = spark.table("bronze_orders").filter(F.col("order_id").isNotNull()).dropDuplicates(["order_id"])
silver.write.format("delta").mode("overwrite").saveAsTable("silver_orders")`,
      },
      {
        stepNumber: 3,
        title: 'Query Gold Aggregations in Fabric SQL Analytics Endpoint',
        explanation: 'Query OneLake Delta tables directly using T-SQL.',
        language: 'sql',
        code: `SELECT order_date, COUNT(*) AS orders, SUM(CAST(amount AS DECIMAL(10,2))) AS revenue
FROM silver_orders GROUP BY order_date ORDER BY order_date DESC;`,
      },
    ],
  },
  {
    id: 'azure-adf-copy-parameterized',
    platform: 'Azure',
    category: 'Orchestration & Ingestion',
    difficulty: 'Beginner',
    durationMinutes: 20,
    title: 'Metadata-Driven Ingestion With Azure Data Factory (ADF)',
    summary: 'Build one parameterized ADF Copy Activity pipeline that ingests 50+ SQL tables into ADLS Gen2 using ForEach.',
    prerequisites: ['Azure Data Factory + Control Table'],
    outcome: 'Reusable, low-maintenance ingestion framework.',
    steps: [
      {
        stepNumber: 1,
        title: 'Create Control Metadata Table in Azure SQL',
        explanation: 'Store source schemas, table names, and watermark columns.',
        language: 'sql',
        code: `CREATE TABLE dbo.etl_tables_config (table_schema VARCHAR(50), table_name VARCHAR(100), watermark_col VARCHAR(50), is_active BIT);
INSERT INTO dbo.etl_tables_config VALUES ('sales', 'orders', 'updated_at', 1), ('sales', 'customers', 'updated_at', 1);`,
      },
      {
        stepNumber: 2,
        title: 'Query Active Tables via ADF Lookup Activity',
        explanation: 'Pass the Lookup array into a ForEach loop.',
        language: 'sql',
        code: `SELECT table_schema, table_name, watermark_col FROM dbo.etl_tables_config WHERE is_active = 1;`,
      },
      {
        stepNumber: 3,
        title: 'Trigger ADF Pipeline Run via Azure CLI',
        explanation: 'Start and monitor pipeline runs from CI/CD.',
        language: 'bash',
        code: `az datafactory pipeline create-run --factory-name acme-adf-prod --resource-group rg-data --name pl_ingest_all_tables`,
      },
    ],
  },
  {
    id: 'azure-event-hubs-streaming',
    platform: 'Azure',
    category: 'Streaming & Ingestion',
    difficulty: 'Intermediate',
    durationMinutes: 20,
    title: 'Real-Time Ingestion With Azure Event Hubs & Capture to ADLS',
    summary: 'Stream telemetry into Kafka-compatible Azure Event Hubs and enable Event Hubs Capture to write Avro directly to ADLS.',
    prerequisites: ['Azure Event Hubs Namespace'],
    outcome: 'High-throughput event streaming with built-in archival.',
    steps: [
      {
        stepNumber: 1,
        title: 'Create Event Hub With Capture Enabled',
        explanation: 'Provision an Event Hub that auto-archives events to storage.',
        language: 'bash',
        code: `az eventhubs eventhub create --resource-group rg-data --namespace-name acme-eh-ns --name clickstream --partition-count 4 --enable-capture true`,
      },
      {
        stepNumber: 2,
        title: 'Send Events Using `azure-eventhub` Python SDK',
        explanation: 'Batch events asynchronously for high throughput.',
        language: 'python',
        code: `from azure.eventhub import EventHubProducerClient, EventData
producer = EventHubProducerClient.from_connection_string(conn_str="...", eventhub_name="clickstream")
with producer:
    batch = producer.create_batch()
    batch.add(EventData('{"user_id": "u42", "action": "add_to_cart"}'))
    producer.send_batch(batch)`,
      },
      {
        stepNumber: 3,
        title: 'Inspect Consumer Lag & Metrics',
        explanation: 'Monitor incoming messages per minute.',
        language: 'bash',
        code: `az monitor metrics list --resource /subscriptions/.../namespaces/acme-eh-ns --metric IncomingMessages`,
      },
    ],
  },
  {
    id: 'azure-key-vault-managed-identity',
    platform: 'Azure',
    category: 'Security & Governance',
    difficulty: 'Beginner',
    durationMinutes: 15,
    title: 'Passwordless Azure Auth With Managed Identity & Key Vault',
    summary: 'Access Azure Key Vault secrets and ADLS Gen2 from Python/Databricks without storing connection strings.',
    prerequisites: ['Azure Key Vault + Managed Identity'],
    outcome: 'Zero hardcoded secrets in Azure pipelines.',
    steps: [
      {
        stepNumber: 1,
        title: 'Store Secret in Azure Key Vault',
        explanation: 'Save API keys or SQL credentials securely.',
        language: 'bash',
        code: `az keyvault secret set --vault-name acme-kv-prod --name "SnowflakePwd" --value "SuperSecret123!"`,
      },
      {
        stepNumber: 2,
        title: 'Grant Managed Identity Secrets User Role',
        explanation: 'Assign RBAC least-privilege access.',
        language: 'bash',
        code: `az role assignment create --role "Key Vault Secrets User" --assignee <principal-id> --scope /subscriptions/.../vaults/acme-kv-prod`,
      },
      {
        stepNumber: 3,
        title: 'Read Secret in Python Using `DefaultAzureCredential`',
        explanation: 'Works seamlessly on local CLI and Azure VMs/Functions.',
        language: 'python',
        code: `from azure.identity import DefaultAzureCredential
from azure.keyvault.secrets import SecretClient
client = SecretClient(vault_url="https://acme-kv-prod.vault.azure.net/", credential=DefaultAzureCredential())
print("Fetched secret:", client.get_secret("SnowflakePwd").name)`,
      },
    ],
  },
  {
    id: 'azure-functions-blob-trigger',
    platform: 'Azure',
    category: 'Event-Driven ETL',
    difficulty: 'Beginner',
    durationMinutes: 20,
    title: 'Serverless File Validation With Azure Functions Blob Trigger',
    summary: 'Trigger Python serverless functions automatically whenever files upload to Azure Blob / ADLS Gen2.',
    prerequisites: ['Azure Functions Core Tools'],
    outcome: 'Event-driven serverless ETL on Azure.',
    steps: [
      {
        stepNumber: 1,
        title: 'Write Python v2 Blob Trigger Function',
        explanation: 'Inspect uploaded file size and validate headers.',
        language: 'python',
        code: `import azure.functions as func
import logging
app = func.FunctionApp()

@app.blob_trigger(arg_name="myblob", path="bronze/{name}", connection="AzureWebJobsStorage")
def validate_upload(myblob: func.InputStream):
    logging.info(f"Processed blob: {myblob.name}, Size: {myblob.length} bytes")`,
      },
      {
        stepNumber: 2,
        title: 'Deploy Function App via CLI',
        explanation: 'Publish Python code directly to Azure Functions.',
        language: 'bash',
        code: `func azure functionapp publish acme-etl-func-app`,
      },
      {
        stepNumber: 3,
        title: 'Stream Live Function Logs',
        explanation: 'Verify trigger execution in real time.',
        language: 'bash',
        code: `func azure functionapp logstream acme-etl-func-app`,
      },
    ],
  },
  {
    id: 'azure-sql-cdc-change-tracking',
    platform: 'Azure',
    category: 'CDC & Migration',
    difficulty: 'Intermediate',
    durationMinutes: 20,
    title: 'Incremental Sync From Azure SQL Using Change Data Capture (CDC)',
    summary: 'Enable native CDC on Azure SQL Database to stream only changed rows into ADLS/Fabric.',
    prerequisites: ['Azure SQL Database (S3 tier or higher)'],
    outcome: 'Lightweight incremental database extraction.',
    steps: [
      {
        stepNumber: 1,
        title: 'Enable CDC at Database & Table Level',
        explanation: 'Turn on CDC tracking for `dbo.orders`.',
        language: 'sql',
        code: `EXEC sys.sp_cdc_enable_db;
EXEC sys.sp_cdc_enable_table @source_schema = N'dbo', @source_name = N'orders', @role_name = NULL;`,
      },
      {
        stepNumber: 2,
        title: 'Query Incremental Changes Between LSN Windows',
        explanation: 'Fetch only inserts/updates/deletes since last run.',
        language: 'sql',
        code: `DECLARE @from_lsn BINARY(10) = sys.fn_cdc_get_min_lsn('dbo_orders');
DECLARE @to_lsn BINARY(10) = sys.fn_cdc_get_max_lsn();
SELECT * FROM cdc.fn_cdc_get_all_changes_dbo_orders(@from_lsn, @to_lsn, N'all');`,
      },
      {
        stepNumber: 3,
        title: 'Verify CDC Retention Job',
        explanation: 'Check CDC cleanup retention settings.',
        language: 'sql',
        code: `EXEC sys.sp_cdc_help_jobs;`,
      },
    ],
  },
  {
    id: 'azure-aks-acr-deployment',
    platform: 'Azure',
    category: 'CloudOps & Containers',
    difficulty: 'Intermediate',
    durationMinutes: 25,
    title: 'Build in Azure Container Registry (ACR) & Deploy to AKS',
    summary: 'Build Docker images remotely in ACR without local Docker daemon and deploy to Azure Kubernetes Service.',
    prerequisites: ['Azure CLI + AKS cluster'],
    outcome: 'Production Kubernetes deployment on Azure.',
    steps: [
      {
        stepNumber: 1,
        title: 'Build Image Remotely in ACR',
        explanation: 'Use `az acr build` to build and push in one command.',
        language: 'bash',
        code: `az acr build --registry acmeacrprod --image orders-api:v1.0 .`,
      },
      {
        stepNumber: 2,
        title: 'Connect kubectl to AKS & Deploy',
        explanation: 'Fetch cluster credentials and apply manifests.',
        language: 'bash',
        code: `az aks get-credentials --resource-group rg-ops --name acme-aks-prod
kubectl apply -f k8s/deployment.yaml`,
      },
      {
        stepNumber: 3,
        title: 'Verify Running Pods & Rollout',
        explanation: 'Confirm pods are Ready.',
        language: 'bash',
        code: `kubectl rollout status deployment/orders-api && kubectl get pods`,
      },
    ],
  },
  {
    id: 'azure-purview-governance',
    platform: 'Azure',
    category: 'Security & Governance',
    difficulty: 'Beginner',
    durationMinutes: 15,
    title: 'Data Catalog, PII Classification & Lineage With Microsoft Purview',
    summary: 'Scan ADLS Gen2 and Azure SQL automatically to classify PII and visualize end-to-end lineage.',
    prerequisites: ['Microsoft Purview Account'],
    outcome: 'Searchable enterprise data catalog with automated PII tagging.',
    steps: [
      {
        stepNumber: 1,
        title: 'Grant Purview Managed Identity Storage Blob Data Reader',
        explanation: 'Allow Purview to scan ADLS metadata.',
        language: 'bash',
        code: `az role assignment create --role "Storage Blob Data Reader" --assignee <purview-mi-id> --scope /subscriptions/.../storageAccounts/acmelakegen2`,
      },
      {
        stepNumber: 2,
        title: 'Register & Trigger ADLS Scan via CLI',
        explanation: 'Scan Parquet/CSV schemas and detect emails/credit cards.',
        language: 'bash',
        code: `az purview account show --name acme-purview --resource-group rg-gov`,
      },
      {
        stepNumber: 3,
        title: 'Link ADF Pipelines for Automatic Lineage',
        explanation: 'Connect Azure Data Factory to Purview so Copy/Spark lineage populates automatically.',
        language: 'sql',
        code: `-- In Purview Studio: Search "silver_orders" -> Lineage tab to trace ADLS Bronze -> ADF -> Synapse`,
      },
    ],
  },
  {
    id: 'azure-cosmosdb-analytical-store',
    platform: 'Azure',
    category: 'NoSQL & Analytics',
    difficulty: 'Intermediate',
    durationMinutes: 20,
    title: 'Zero-ETL Analytics on Azure Cosmos DB via Synapse Link',
    summary: 'Run Spark & SQL analytics on operational Cosmos DB JSON documents without consuming OLTP Request Units (RUs).',
    prerequisites: ['Cosmos DB account with Synapse Link enabled'],
    outcome: 'Real-time operational analytics with zero OLTP impact.',
    steps: [
      {
        stepNumber: 1,
        title: 'Enable Analytical Store on Cosmos DB Container',
        explanation: 'Turn on auto-synced columnar store alongside row store.',
        language: 'bash',
        code: `az cosmosdb sql container update --account-name acme-cosmos --database-name appdb --name orders --analytical-storage-ttl -1`,
      },
      {
        stepNumber: 2,
        title: 'Query Analytical Store With Synapse Spark',
        explanation: 'Use `cosmos.olap` format for zero-RU analytical reads.',
        language: 'python',
        code: `df = spark.read.format("cosmos.olap").option("spark.synapse.linkedService", "CosmosLink").option("spark.cosmos.container", "orders").load()
df.groupBy("status").count().show()`,
      },
      {
        stepNumber: 3,
        title: 'Verify Zero RU Spike on OLTP Metrics',
        explanation: 'Check Request Unit consumption remains flat during heavy queries.',
        language: 'bash',
        code: `az monitor metrics list --resource /subscriptions/.../databaseAccounts/acme-cosmos --metric TotalRequestUnits`,
      },
    ],
  },
  {
    id: 'azure-stream-analytics-windowing',
    platform: 'Azure',
    category: 'Streaming & Ingestion',
    difficulty: 'Intermediate',
    durationMinutes: 20,
    title: 'Real-Time Tumbling Window Aggregations in Azure Stream Analytics',
    summary: 'Compute 1-minute rolling fraud & sensor metrics using pure SQL in Azure Stream Analytics.',
    prerequisites: ['Event Hubs input + ADLS/SQL output'],
    outcome: 'Managed streaming SQL without writing Java/Scala Flink code.',
    steps: [
      {
        stepNumber: 1,
        title: 'Write TumblingWindow Streaming SQL Query',
        explanation: 'Aggregate transaction counts every 60 seconds.',
        language: 'sql',
        code: `SELECT
  System.Timestamp() AS window_end,
  card_id,
  COUNT(*) AS tx_count,
  SUM(amount) AS total_amt
INTO [AdlsSilverOutput]
FROM [EventHubInput] TIMESTAMP BY event_ts
GROUP BY card_id, TumblingWindow(second, 60)
HAVING COUNT(*) > 5;`,
      },
      {
        stepNumber: 2,
        title: 'Start Stream Analytics Job via CLI',
        explanation: 'Launch the streaming job with 3 Streaming Units.',
        language: 'bash',
        code: `az stream-analytics job start --resource-group rg-data --name asa-fraud-monitor --output-start-mode JobStartTime`,
      },
      {
        stepNumber: 3,
        title: 'Monitor Watermark Delay',
        explanation: 'Verify streaming latency stays under 5 seconds.',
        language: 'bash',
        code: `az stream-analytics job show --resource-group rg-data --name asa-fraud-monitor --query jobState`,
      },
    ],
  },
  {
    id: 'azure-bicep-iac-lakehouse',
    platform: 'Azure',
    category: 'CloudOps & IaC',
    difficulty: 'Intermediate',
    durationMinutes: 20,
    title: 'Provision ADLS Gen2 & Key Vault Using Azure Bicep IaC',
    summary: 'Deploy version-controlled, hierarchical-namespace storage and Key Vault cleanly with Bicep.',
    prerequisites: ['Azure CLI with Bicep'],
    outcome: 'Repeatable Azure infrastructure deployments.',
    steps: [
      {
        stepNumber: 1,
        title: 'Write `main.bicep` With ADLS Gen2 (`isHnsEnabled: true`)',
        explanation: 'Enable hierarchical namespace for true folder-level atomic renames.',
        language: 'bash',
        code: `resource stg 'Microsoft.Storage/storageAccounts@2023-05-01' = {
  name: 'acmelakegen2prod'
  location: resourceGroup().location
  sku: { name: 'Standard_LRS' }
  kind: 'StorageV2'
  properties: { isHnsEnabled: true, minimumTlsVersion: 'TLS1_2' }
}`,
      },
      {
        stepNumber: 2,
        title: 'Preview Changes With `what-if`',
        explanation: 'Dry-run before modifying cloud resources.',
        language: 'bash',
        code: `az deployment group what-if --resource-group rg-data --template-file main.bicep`,
      },
      {
        stepNumber: 3,
        title: 'Deploy Bicep Template',
        explanation: 'Apply the verified template.',
        language: 'bash',
        code: `az deployment group create --resource-group rg-data --template-file main.bicep`,
      },
    ],
  },
  {
    id: 'azure-logic-apps-alerts',
    platform: 'Azure',
    category: 'Observability & Alerts',
    difficulty: 'Beginner',
    durationMinutes: 15,
    title: 'Pipeline Failure Alerts to Teams/Slack With Azure Monitor',
    summary: 'Send rich failure alerts whenever an ADF pipeline or Synapse Spark job fails.',
    prerequisites: ['Azure Monitor Action Group'],
    outcome: 'Zero silent pipeline failures.',
    steps: [
      {
        stepNumber: 1,
        title: 'Create Alert Rule on Failed ADF Pipeline Runs',
        explanation: 'Trigger when `PipelineFailedRuns > 0`.',
        language: 'bash',
        code: `az monitor metrics alert create -n "ADF-Failure-Alert" -g rg-data \\
  --scopes /subscriptions/.../factories/acme-adf-prod \\
  --condition "total PipelineFailedRuns > 0" --window-size 5m --evaluation-frequency 1m`,
      },
      {
        stepNumber: 2,
        title: 'Query Pipeline Errors in Log Analytics (KQL)',
        explanation: 'Inspect exact error messages using Kusto Query Language.',
        language: 'sql',
        code: `ADFPipelineRun
| where Status == "Failed"
| project TimeGenerated, PipelineName, RunId, Message
| order by TimeGenerated desc`,
      },
      {
        stepNumber: 3,
        title: 'Verify Action Group Webhook',
        explanation: 'Test notification delivery.',
        language: 'bash',
        code: `az monitor action-group list -g rg-data`,
      },
    ],
  },
  {
    id: 'azure-synapse-finops-dw',
    platform: 'Azure',
    category: 'Performance & FinOps',
    difficulty: 'Beginner',
    durationMinutes: 15,
    title: 'Azure Synapse FinOps: Auto-Pause Pools & Storage Lifecycle',
    summary: 'Eliminate overnight Synapse Dedicated Pool billing and archive cold ADLS Bronze blobs automatically.',
    prerequisites: ['Azure Synapse + ADLS Gen2'],
    outcome: '40–70% Azure data platform cost savings.',
    steps: [
      {
        stepNumber: 1,
        title: 'Pause Dedicated SQL Pool Automatically After Hours',
        explanation: 'Schedule a CLI/Automation pause at 8 PM.',
        language: 'bash',
        code: `az synapse sql pool pause --name prod_dw --workspace-name acme-synapse --resource-group rg-data`,
      },
      {
        stepNumber: 2,
        title: 'Configure ADLS Lifecycle Rule to Cool/Archive Tier',
        explanation: 'Move raw Bronze files > 60 days to Cool storage.',
        language: 'bash',
        code: `az storage account management-policy create --account-name acmelakegen2 --resource-group rg-data --policy @lifecycle.json`,
      },
      {
        stepNumber: 3,
        title: 'Set Monthly Budget Alert',
        explanation: 'Trigger email at 80% of monthly Azure budget.',
        language: 'bash',
        code: `az consumption budget create --budget-name data-platform-monthly --amount 1000 --category cost --time-grain Monthly`,
      },
    ],
  },
  {
    id: 'azure-databricks-unity-catalog',
    platform: 'Azure',
    category: 'Lakehouse',
    difficulty: 'Intermediate',
    durationMinutes: 20,
    title: 'Connect Azure Databricks to ADLS Gen2 via Unity Catalog',
    summary: 'Replace legacy DBFS mounts with governed Unity Catalog External Locations using Azure Access Connector.',
    prerequisites: ['Azure Databricks + Access Connector'],
    outcome: 'Centralized column/row governance across Azure Databricks workspaces.',
    steps: [
      {
        stepNumber: 1,
        title: 'Create Storage Credential & External Location',
        explanation: 'Bind your Access Connector Managed Identity to ADLS.',
        language: 'sql',
        code: `CREATE EXTERNAL LOCATION IF NOT EXISTS silver_lake
URL 'abfss://lakehouse@acmelakegen2.dfs.core.windows.net/silver/'
WITH (STORAGE CREDENTIAL azure_access_connector);`,
      },
      {
        stepNumber: 2,
        title: 'Create Governed Catalog & Schema',
        explanation: 'Use 3-level namespace `catalog.schema.table`.',
        language: 'sql',
        code: `CREATE CATALOG IF NOT EXISTS retail_prod;
CREATE SCHEMA IF NOT EXISTS retail_prod.silver;`,
      },
      {
        stepNumber: 3,
        title: 'Grant SELECT to Analysts',
        explanation: 'Apply SQL RBAC cleanly.',
        language: 'sql',
        code: `GRANT USE CATALOG ON CATALOG retail_prod TO \`analysts-aad-group\`;
GRANT SELECT ON SCHEMA retail_prod.silver TO \`analysts-aad-group\`;`,
      },
    ],
  },
  {
    id: 'azure-adf-data-flows-scd2',
    platform: 'Azure',
    category: 'Data Integration',
    difficulty: 'Intermediate',
    durationMinutes: 25,
    title: 'No-Code SCD Type 2 Dimension Tables in ADF Mapping Data Flows',
    summary:
      'Build Slowly Changing Dimension Type 2 pipelines in Azure Data Factory Mapping Data Flows using Surrogate Key, Exists, Derived Column, and Alter Row transformations.',
    prerequisites: ['Azure Data Factory workspace', 'ADLS Gen2 + Azure SQL or Synapse sink table'],
    outcome: 'Automated historical tracking (effective_from, effective_to, is_current) without writing Spark code.',
    steps: [
      {
        stepNumber: 1,
        title: 'Prepare Target SCD2 Dimension Table',
        explanation: 'Create the dimension table with a surrogate key, business key, hash column, and validity window.',
        language: 'sql',
        code: `CREATE TABLE dbo.dim_customer_scd2 (
  customer_sk BIGINT IDENTITY(1,1) PRIMARY KEY,
  customer_id NVARCHAR(64) NOT NULL,
  tier NVARCHAR(32) NOT NULL,
  row_hash CHAR(64) NOT NULL,
  effective_from DATETIME2 NOT NULL,
  effective_to DATETIME2 NULL,
  is_current BIT NOT NULL
);`,
      },
      {
        stepNumber: 2,
        title: 'Compute Change Hash & Split New vs Updated Rows',
        explanation: 'In ADF Mapping Data Flow, compute sha2(256, tier) on source rows, Lookup current active rows (is_current == 1), and route via Conditional Split.',
        language: 'python',
        code: `# ADF Mapping Data Flow expressions (configure in UI expression builder):
# 1. DerivedColumn (srcHash): row_hash = sha2(256, toString(tier))
# 2. Exists / Lookup against dim_customer_scd2 where is_current == 1
# 3. ConditionalSplit streams:
#    - NewRows:      isNull(dim_customer_id)
#    - ChangedRows:  !isNull(dim_customer_id) && src_row_hash != dim_row_hash`,
        tip: 'Enable "Allow insert" and "Allow update" in the Sink settings and use Alter Row to mark expired rows.',
      },
      {
        stepNumber: 3,
        title: 'Expire Old Records & Insert New Versions',
        explanation: 'Use Alter Row (updateIf(true())) to close out old versions and Sink Insert for new/changed rows, then verify in SQL.',
        language: 'sql',
        code: `SELECT customer_id, tier, effective_from, effective_to, is_current
FROM dbo.dim_customer_scd2
WHERE customer_id = 'CUST-0042'
ORDER BY effective_from;`,
      },
    ],
  },
  {
    id: 'azure-event-grid-blob-events',
    platform: 'Azure',
    category: 'Event-Driven Architecture',
    difficulty: 'Intermediate',
    durationMinutes: 20,
    title: 'Route ADLS File-Created Events to Multiple Consumers via Event Grid',
    summary:
      'Subscribe Azure Functions, Storage Queues, and Logic Apps to ADLS Gen2 BlobCreated events with prefix/suffix filters using Azure Event Grid.',
    prerequisites: ['Azure CLI', 'ADLS Gen2 Storage Account'],
    outcome: 'Decoupled fan-out ingestion where one file landing triggers validation, cataloging, and alerting in parallel.',
    steps: [
      {
        stepNumber: 1,
        title: 'Register Event Grid Provider & Create Dead-Letter Storage',
        explanation: 'Ensure Microsoft.EventGrid is registered and provision a blob container for undelivered events.',
        language: 'bash',
        code: `az provider register --namespace Microsoft.EventGrid
az storage container create --name eventgrid-dlq --account-name acmelakegen2`,
      },
      {
        stepNumber: 2,
        title: 'Create Filtered Event Grid Subscription to Storage Queue',
        explanation: 'Filter for Microsoft.Storage.BlobCreated events only under /bronze/orders/ ending in .parquet.',
        language: 'bash',
        code: `STORAGE_ID=$(az storage account show -n acmelakegen2 -g rg-data --query id -o tsv)
QUEUE_ID="/subscriptions/00000000-0000-0000-0000-000000000000/resourceGroups/rg-data/providers/Microsoft.Storage/storageAccounts/acmelakegen2/queueservices/default/queues/bronze-ingest-queue"

az eventgrid event-subscription create \\
  --name sub-bronze-parquet \\
  --source-resource-id "$STORAGE_ID" \\
  --endpoint-type storagequeue \\
  --endpoint "$QUEUE_ID" \\
  --included-event-types Microsoft.Storage.BlobCreated \\
  --subject-begins-with /blobServices/default/containers/bronze/blobs/orders/ \\
  --subject-ends-with .parquet \\
  --deadletter-endpoint "$STORAGE_ID/blobServices/default/containers/eventgrid-dlq"`,
        tip: 'Use --advanced-filter with data.api StringIn PutBlob FlushWithClose for ADLS Gen2 HNS accounts.',
      },
      {
        stepNumber: 3,
        title: 'Upload a Test File & Inspect Queued Event',
        explanation: 'Verify Event Grid delivers the JSON CloudEvent/EventGrid payload to your queue.',
        language: 'bash',
        code: `az storage fs file upload -f bronze -p orders/test_2026.parquet -s ./sample.parquet --account-name acmelakegen2
az storage message peek --queue-name bronze-ingest-queue --account-name acmelakegen2`,
      },
    ],
  },
  {
    id: 'azure-openai-rag-ai-search',
    platform: 'Azure',
    category: 'AI & RAG',
    difficulty: 'Intermediate',
    durationMinutes: 25,
    title: 'Build Enterprise RAG With Azure AI Search & Azure OpenAI',
    summary:
      'Index enterprise PDFs/Markdown into Azure AI Search with vector embeddings and ground Azure OpenAI GPT responses using hybrid semantic retrieval.',
    prerequisites: ['Azure AI Search service', 'Azure OpenAI resource with text-embedding-3-small & gpt-4o deployments'],
    outcome: 'Grounded, citation-backed enterprise Q&A with private data staying inside your Azure tenant.',
    steps: [
      {
        stepNumber: 1,
        title: 'Create a Vector-Enabled Index in Azure AI Search',
        explanation: 'Define content, title, and a 1536-dimension HNSW vector field using the azure-search-documents SDK.',
        language: 'python',
        code: `from azure.identity import DefaultAzureCredential
from azure.search.documents.indexes import SearchIndexClient
from azure.search.documents.indexes.models import (
    SearchIndex, SimpleField, SearchableField, SearchField,
    SearchFieldDataType, VectorSearch, HnswAlgorithmConfiguration, VectorSearchProfile
)

index = SearchIndex(
    name="kb-docs",
    fields=[
        SimpleField(name="id", type=SearchFieldDataType.String, key=True),
        SearchableField(name="title", type=SearchFieldDataType.String),
        SearchableField(name="content", type=SearchFieldDataType.String),
        SearchField(
            name="content_vector",
            type=SearchFieldDataType.Collection(SearchFieldDataType.Single),
            searchable=True,
            vector_search_dimensions=1536,
            vector_search_profile_name="hnsw-profile",
        ),
    ],
    vector_search=VectorSearch(
        algorithms=[HnswAlgorithmConfiguration(name="hnsw-algo")],
        profiles=[VectorSearchProfile(name="hnsw-profile", algorithm_configuration_name="hnsw-algo")],
    ),
)
SearchIndexClient("https://acme-search.search.windows.net", DefaultAzureCredential()).create_or_update_index(index)`,
      },
      {
        stepNumber: 2,
        title: 'Embed Documents & Upload to the Search Index',
        explanation: 'Generate embeddings with Azure OpenAI and upsert chunks to Azure AI Search.',
        language: 'python',
        code: `from openai import AzureOpenAI
from azure.search.documents import SearchClient

aoai = AzureOpenAI(azure_endpoint="https://acme-aoai.openai.azure.com/", api_version="2024-06-01", azure_ad_token_provider=...)
emb = aoai.embeddings.create(input="Snowflake Time Travel retains data up to 90 days on Enterprise.", model="text-embedding-3-small").data[0].embedding

search = SearchClient("https://acme-search.search.windows.net", "kb-docs", DefaultAzureCredential())
search.upload_documents([{
    "id": "doc-1",
    "title": "Snowflake Retention Policy",
    "content": "Snowflake Time Travel retains data up to 90 days on Enterprise.",
    "content_vector": emb,
}])`,
      },
      {
        stepNumber: 3,
        title: 'Run Hybrid Search & Ground the Chat Completion',
        explanation: 'Combine keyword + vector search to retrieve top chunks and pass them as context to GPT.',
        language: 'python',
        code: `from azure.search.documents.models import VectorizedQuery

q_vec = aoai.embeddings.create(input="How long does Time Travel retain data?", model="text-embedding-3-small").data[0].embedding
results = search.search(
    search_text="Time Travel retain data",
    vector_queries=[VectorizedQuery(vector=q_vec, k_nearest_neighbors=3, fields="content_vector")],
    top=3,
)
context = "\\n".join(f"[{r['title']}] {r['content']}" for r in results)

reply = aoai.chat.completions.create(
    model="gpt-4o",
    messages=[
        {"role": "system", "content": "Answer using only the provided context and cite titles."},
        {"role": "user", "content": f"Context:\\n{context}\\n\\nQuestion: How long does Time Travel retain data?"},
    ],
)
print(reply.choices[0].message.content)`,
        tip: 'Using DefaultAzureCredential (Entra ID / Managed Identity) eliminates hardcoded API keys in production.',
      },
    ],
  },
];

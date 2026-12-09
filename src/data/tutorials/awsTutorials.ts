import type { PlatformTutorial } from '../platformTutorials';

export const AWS_TUTORIALS: PlatformTutorial[] = [
  {
    id: 'aws-glue-athena-lakehouse',
    platform: 'AWS',
    category: 'Data Engineering',
    difficulty: 'Intermediate',
    durationMinutes: 30,
    title: 'Serverless S3 -> AWS Glue PySpark ETL -> Amazon Athena Lakehouse',
    summary: 'Upload raw CSVs to S3, transform to partitioned Parquet in AWS Glue, and query in Athena.',
    prerequisites: ['AWS Account with S3, Glue, and Athena IAM permissions'],
    outcome: 'Partitioned Parquet data lake on S3 queryable in seconds via serverless SQL.',
    steps: [
      {
        stepNumber: 1,
        title: 'Upload Raw Bronze Data to Amazon S3',
        explanation: 'Stage raw incoming files in a date-partitioned Bronze prefix.',
        language: 'bash',
        code: `aws s3 mb s3://acme-lakehouse-demo-2026
aws s3 cp ./orders_2026_12_06.csv s3://acme-lakehouse-demo-2026/bronze/orders/dt=2026-12-06/orders.csv`,
      },
      {
        stepNumber: 2,
        title: 'Transform Bronze CSV to Silver Partitioned Parquet (Glue PySpark)',
        explanation: 'Clean nulls, cast types, and write Snappy Parquet partitioned by `dt`.',
        language: 'python',
        code: `from pyspark.sql import SparkSession
from pyspark.sql import functions as F
spark = SparkSession.builder.appName("glue-bronze-to-silver").getOrCreate()
df = spark.read.option("header", True).csv("s3://acme-lakehouse-demo-2026/bronze/orders/")
df.filter(F.col("order_id").isNotNull()).withColumn("amount", F.col("amount").cast("double")).write.mode("overwrite").partitionBy("dt").parquet("s3://acme-lakehouse-demo-2026/silver/orders/")`,
      },
      {
        stepNumber: 3,
        title: 'Query Directly With Amazon Athena',
        explanation: 'Register the External Table, load partitions, and run serverless SQL.',
        language: 'sql',
        code: `CREATE EXTERNAL TABLE IF NOT EXISTS retail_silver_orders (order_id STRING, amount DOUBLE)
PARTITIONED BY (dt STRING) STORED AS PARQUET LOCATION 's3://acme-lakehouse-demo-2026/silver/orders/';
MSCK REPAIR TABLE retail_silver_orders;
SELECT dt, COUNT(*), ROUND(SUM(amount), 2) FROM retail_silver_orders WHERE dt = '2026-12-06' GROUP BY dt;`,
      },
    ],
  },
  {
    id: 'aws-kinesis-firehose-s3',
    platform: 'AWS',
    category: 'Streaming & Ingestion',
    difficulty: 'Beginner',
    durationMinutes: 20,
    title: 'Real-Time Streaming to S3 Parquet With Amazon Data Firehose',
    summary: 'Stream live JSON events into S3 automatically converted to Parquet without managing Kafka or Spark clusters.',
    prerequisites: ['AWS IAM role for Firehose + Glue Table schema'],
    outcome: 'Zero-server streaming ingestion writing partitioned Parquet to S3.',
    steps: [
      {
        stepNumber: 1,
        title: 'Send Test Events to Firehose Stream via AWS CLI',
        explanation: 'Push JSON event records directly into your Firehose delivery stream.',
        language: 'bash',
        code: `aws firehose put-record \\
  --delivery-stream-name clickstream-to-s3 \\
  --record '{"Data":"{\\"event_id\\":\\"e1\\",\\"user_id\\":\\"u9\\",\\"page\\":\\"/checkout\\"}\\n"}'`,
      },
      {
        stepNumber: 2,
        title: 'Verify Partitioned Output in S3',
        explanation: 'After buffer interval (60s), check S3 for Parquet files.',
        language: 'bash',
        code: `aws s3 ls s3://acme-lakehouse-demo-2026/bronze/clicks/ --recursive`,
      },
      {
        stepNumber: 3,
        title: 'Query Streamed Parquet in Athena',
        explanation: 'Query live arrivals in seconds.',
        language: 'sql',
        code: `SELECT page, COUNT(*) AS hits FROM bronze_clicks GROUP BY page ORDER BY hits DESC;`,
      },
    ],
  },
  {
    id: 'aws-redshift-copy-parquet',
    platform: 'AWS',
    category: 'Warehousing',
    difficulty: 'Intermediate',
    durationMinutes: 20,
    title: 'Bulk Load S3 Parquet Into Amazon Redshift Serverless via COPY',
    summary: 'Load millions of rows in parallel from S3 into Redshift using IAM Roles and columnar Parquet.',
    prerequisites: ['Redshift Serverless workgroup + IAM role with S3 read'],
    outcome: 'High-speed parallel warehouse loading.',
    steps: [
      {
        stepNumber: 1,
        title: 'Create Redshift Table With SORTKEY & DISTSTYLE',
        explanation: 'Optimize joins and time-range filters.',
        language: 'sql',
        code: `CREATE TABLE IF NOT EXISTS public.fct_orders (
  order_id VARCHAR(64) NOT NULL,
  customer_id VARCHAR(64),
  amount DECIMAL(12,2),
  order_dt DATE
) DISTSTYLE AUTO SORTKEY (order_dt);`,
      },
      {
        stepNumber: 2,
        title: 'Run Parallel COPY From S3 Parquet',
        explanation: 'Redshift reads S3 slices in parallel across compute nodes.',
        language: 'sql',
        code: `COPY public.fct_orders
FROM 's3://acme-lakehouse-demo-2026/silver/orders/'
IAM_ROLE 'arn:aws:iam::123456789012:role/RedshiftS3Read'
FORMAT AS PARQUET;`,
      },
      {
        stepNumber: 3,
        title: 'Verify Row Count & Load Errors',
        explanation: 'Inspect `STL_LOAD_ERRORS` if any rows failed.',
        language: 'sql',
        code: `SELECT COUNT(*) FROM public.fct_orders;
SELECT * FROM SYS_LOAD_ERROR_DETAIL ORDER BY start_time DESC LIMIT 5;`,
      },
    ],
  },
  {
    id: 'aws-lambda-s3-event-trigger',
    platform: 'AWS',
    category: 'Event-Driven ETL',
    difficulty: 'Beginner',
    durationMinutes: 20,
    title: 'Event-Driven CSV Validation With AWS Lambda & S3 Triggers',
    summary: 'Automatically validate incoming S3 uploads in Python the instant a file lands and route bad files to quarantine.',
    prerequisites: ['Lambda execution role with S3 read/write'],
    outcome: 'Serverless $0-idle ingestion gatekeeper.',
    steps: [
      {
        stepNumber: 1,
        title: 'Write Lambda Handler Reading S3 Event Payload',
        explanation: 'Extract bucket and object key from the S3 trigger JSON.',
        language: 'python',
        code: `import boto3, urllib.parse
s3 = boto3.client("s3")

def lambda_handler(event, context):
    for rec in event["Records"]:
        bucket = rec["s3"]["bucket"]["name"]
        key = urllib.parse.unquote_plus(rec["s3"]["object"]["key"])
        obj = s3.get_object(Bucket=bucket, Key=key)
        lines = obj["Body"].read().decode("utf-8").splitlines()
        print(f"Validated {key}: {len(lines)} lines")
    return {"status": "ok"}`,
      },
      {
        stepNumber: 2,
        title: 'Deploy & Test With Sample Event',
        explanation: 'Invoke Lambda locally or via AWS CLI.',
        language: 'bash',
        code: `aws lambda invoke --function-name s3-csv-validator --payload '{"Records":[]}' out.json && cat out.json`,
      },
      {
        stepNumber: 3,
        title: 'Verify Execution Logs in CloudWatch',
        explanation: 'Confirm log output in CloudWatch Logs.',
        language: 'bash',
        code: `aws logs tail /aws/lambda/s3-csv-validator --since 10m`,
      },
    ],
  },
  {
    id: 'aws-step-functions-etl-orchestration',
    platform: 'AWS',
    category: 'Orchestration',
    difficulty: 'Intermediate',
    durationMinutes: 25,
    title: 'Orchestrate Glue + Athena + SNS Alerts With AWS Step Functions',
    summary: 'Build a serverless state machine with automatic retries, parallel branches, and failure notifications.',
    prerequisites: ['Step Functions IAM role'],
    outcome: 'Resilient serverless ETL orchestration without managing Airflow servers.',
    steps: [
      {
        stepNumber: 1,
        title: 'Define ASL State Machine With Glue `.sync` & Retry',
        explanation: 'Use `startJobRun.sync` so Step Functions waits for Glue to finish.',
        language: 'bash',
        code: `{
  "StartAt": "RunGlueETL",
  "States": {
    "RunGlueETL": {
      "Type": "Task",
      "Resource": "arn:aws:states:::glue:startJobRun.sync",
      "Parameters": { "JobName": "bronze-to-silver-orders" },
      "Retry": [{ "ErrorEquals": ["States.TaskFailed"], "IntervalSeconds": 30, "MaxAttempts": 2 }],
      "End": true
    }
  }
}`,
      },
      {
        stepNumber: 2,
        title: 'Start State Machine Execution via CLI',
        explanation: 'Trigger a pipeline run and capture its execution ARN.',
        language: 'bash',
        code: `aws stepfunctions start-execution --state-machine-arn arn:aws:states:us-east-1:123456789012:stateMachine:OrdersETL`,
      },
      {
        stepNumber: 3,
        title: 'Inspect Execution Status',
        explanation: 'Verify SUCCEEDED state.',
        language: 'bash',
        code: `aws stepfunctions list-executions --state-machine-arn arn:aws:states:us-east-1:123456789012:stateMachine:OrdersETL --max-results 5`,
      },
    ],
  },
  {
    id: 'aws-emr-serverless-spark',
    platform: 'AWS',
    category: 'Big Data Processing',
    difficulty: 'Intermediate',
    durationMinutes: 25,
    title: 'Run PySpark Jobs Without Clusters on Amazon EMR Serverless',
    summary: 'Submit terabyte-scale PySpark scripts to EMR Serverless and pay only for exact seconds of worker vCPU/RAM.',
    prerequisites: ['EMR Serverless application + S3 script bucket'],
    outcome: 'Zero cluster provisioning overhead for Spark batch jobs.',
    steps: [
      {
        stepNumber: 1,
        title: 'Create EMR Serverless Spark Application',
        explanation: 'Provision a serverless Spark 3.5 runtime.',
        language: 'bash',
        code: `aws emr-serverless create-application --name de-spark-app --release-label emr-7.1.0 --type SPARK`,
      },
      {
        stepNumber: 2,
        title: 'Upload PySpark Script & Submit Job Run',
        explanation: 'Launch a serverless job reading/writing S3 Parquet.',
        language: 'bash',
        code: `aws s3 cp etl.py s3://acme-lakehouse-demo-2026/scripts/etl.py
aws emr-serverless start-job-run --application-id 00f123abc \\
  --execution-role-arn arn:aws:iam::123456789012:role/EMRServerlessRole \\
  --job-driver '{"sparkSubmit":{"entryPoint":"s3://acme-lakehouse-demo-2026/scripts/etl.py"}}'`,
      },
      {
        stepNumber: 3,
        title: 'Monitor Job State',
        explanation: 'Check progress until SUCCESS.',
        language: 'bash',
        code: `aws emr-serverless list-job-runs --application-id 00f123abc`,
      },
    ],
  },
  {
    id: 'aws-dms-postgres-to-s3-cdc',
    platform: 'AWS',
    category: 'CDC & Migration',
    difficulty: 'Intermediate',
    durationMinutes: 25,
    title: 'Stream PostgreSQL Changes to S3 Parquet With AWS DMS (CDC)',
    summary: 'Capture ongoing INSERT/UPDATE/DELETE rows from RDS PostgreSQL into S3 without impacting production traffic.',
    prerequisites: ['RDS Postgres with `rds.logical_replication = 1`'],
    outcome: 'Continuous database-to-Data-Lake replication.',
    steps: [
      {
        stepNumber: 1,
        title: 'Enable Logical Replication on RDS Parameter Group',
        explanation: 'Allow Postgres WAL streaming for CDC.',
        language: 'sql',
        code: `SHOW wal_level; -- Must return 'logical' on RDS Postgres`,
      },
      {
        stepNumber: 2,
        title: 'Configure S3 Target Endpoint With Parquet Format',
        explanation: 'Set `dataFormat=parquet` and `cdcInsertsAndUpdates=true` on the DMS S3 endpoint.',
        language: 'bash',
        code: `aws dms create-endpoint --endpoint-identifier s3-cdc-target --endpoint-type target \\
  --engine-name s3 --s3-settings '{"BucketName":"acme-lakehouse-demo-2026","BucketFolder":"cdc/orders","DataFormat":"parquet"}'`,
      },
      {
        stepNumber: 3,
        title: 'Start Full-Load + CDC Replication Task',
        explanation: 'Run initial snapshot followed by continuous CDC.',
        language: 'bash',
        code: `aws dms start-replication-task --replication-task-arn arn:aws:dms:us-east-1:123456789012:task:PG2S3 --start-replication-task-type start-replication`,
      },
    ],
  },
  {
    id: 'aws-lake-formation-row-column-sec',
    platform: 'AWS',
    category: 'Security & Governance',
    difficulty: 'Advanced',
    durationMinutes: 25,
    title: 'Column & Row-Level S3 Security With AWS Lake Formation',
    summary: 'Restrict analysts to specific regions and hide PII columns in Athena without duplicating S3 files.',
    prerequisites: ['Glue Data Catalog table registered in Lake Formation'],
    outcome: 'Fine-grained SQL governance on top of raw S3 Parquet.',
    steps: [
      {
        stepNumber: 1,
        title: 'Create a Data Cells Filter for Row/Column Access',
        explanation: 'Allow `region = "US"` and exclude `ssn` column.',
        language: 'bash',
        code: `aws lakeformation create-data-cells-filter --table-data '{
  "TableCatalogId":"123456789012","DatabaseName":"retail_db","TableName":"customers",
  "Name":"us_only_no_pii","RowFilter":{"FilterExpression":"region = 'US'"},
  "ColumnNames":["customer_id","name","region"]
}'`,
      },
      {
        stepNumber: 2,
        title: 'Grant Filter Permission to Analyst Role',
        explanation: 'Bind the Data Cells Filter to the IAM role.',
        language: 'bash',
        code: `aws lakeformation grant-permissions --principal '{"DataLakePrincipalIdentifier":"arn:aws:iam::123456789012:role/AnalystRole"}' \\
  --resource '{"DataCellsFilter":{"TableCatalogId":"123456789012","DatabaseName":"retail_db","TableName":"customers","Name":"us_only_no_pii"}}' \\
  --permissions SELECT`,
      },
      {
        stepNumber: 3,
        title: 'Verify Filtered Results in Athena',
        explanation: 'Analysts automatically see only US rows and approved columns.',
        language: 'sql',
        code: `SELECT customer_id, name, region FROM retail_db.customers LIMIT 10;`,
      },
    ],
  },
  {
    id: 'aws-dynamodb-streams-etl',
    platform: 'AWS',
    category: 'Streaming & NoSQL',
    difficulty: 'Intermediate',
    durationMinutes: 20,
    title: 'Sync DynamoDB Updates to S3 Analytics via DynamoDB Streams',
    summary: 'Capture every NoSQL item change from DynamoDB Streams + Lambda into your analytical Data Lake.',
    prerequisites: ['DynamoDB table with Streams enabled'],
    outcome: 'Near-real-time NoSQL-to-Lakehouse sync.',
    steps: [
      {
        stepNumber: 1,
        title: 'Enable DynamoDB Streams (NEW_AND_OLD_IMAGES)',
        explanation: 'Capture both before and after item states.',
        language: 'bash',
        code: `aws dynamodb update-table --table-name OrdersNoSQL --stream-specification StreamEnabled=true,StreamViewType=NEW_AND_OLD_IMAGES`,
      },
      {
        stepNumber: 2,
        title: 'Process Stream Batch in Lambda & Write JSON to S3',
        explanation: 'Batch stream records into S3 for Athena/Glue.',
        language: 'python',
        code: `import json, boto3, time
s3 = boto3.client("s3")
def lambda_handler(event, context):
    rows = [json.dumps(r["dynamodb"].get("NewImage", {})) for r in event["Records"]]
    s3.put_object(Bucket="acme-lakehouse-demo-2026", Key=f"bronze/ddb/{int(time.time())}.json", Body="\\n".join(rows))`,
      },
      {
        stepNumber: 3,
        title: 'Verify Event Source Mapping',
        explanation: 'Confirm Lambda is polling the stream cleanly.',
        language: 'bash',
        code: `aws lambda list-event-source-mappings --function-name ddb-to-s3-sync`,
      },
    ],
  },
  {
    id: 'aws-msk-kafka-python-producer',
    platform: 'AWS',
    category: 'Streaming & Ingestion',
    difficulty: 'Intermediate',
    durationMinutes: 25,
    title: 'Produce & Consume Events on Amazon MSK (Managed Kafka)',
    summary: 'Connect Python producers and consumers to an Amazon MSK cluster inside your VPC.',
    prerequisites: ['MSK cluster + VPC security group allowing port 9092/9098'],
    outcome: 'Production Kafka event streaming on AWS.',
    steps: [
      {
        stepNumber: 1,
        title: 'Create Kafka Topic With Partitions',
        explanation: 'Set partitions >= number of parallel consumers.',
        language: 'bash',
        code: `kafka-topics.sh --bootstrap-server $MSK_BROKERS --create --topic orders-events --partitions 6 --replication-factor 2`,
      },
      {
        stepNumber: 2,
        title: 'Produce Keyed JSON Events in Python',
        explanation: 'Key by `order_id` so related events stay ordered in the same partition.',
        language: 'python',
        code: `from kafka import KafkaProducer
import json
p = KafkaProducer(bootstrap_servers=["b-1.msk:9092"], value_serializer=lambda v: json.dumps(v).encode())
p.send("orders-events", key=b"ord-101", value={"order_id": "ord-101", "status": "PAID"})
p.flush()`,
      },
      {
        stepNumber: 3,
        title: 'Consume With Consumer Group',
        explanation: 'Verify consumer group lag and offset commits.',
        language: 'bash',
        code: `kafka-consumer-groups.sh --bootstrap-server $MSK_BROKERS --describe --group orders-etl-group`,
      },
    ],
  },
  {
    id: 'aws-mwaa-airflow-dag',
    platform: 'AWS',
    category: 'Orchestration',
    difficulty: 'Intermediate',
    durationMinutes: 25,
    title: 'Deploy & Schedule Python DAGs on Amazon MWAA (Managed Airflow)',
    summary: 'Upload Airflow DAGs to S3 and orchestrate Glue jobs + Athena checks with TaskFlow API.',
    prerequisites: ['MWAA Environment + S3 DAGs bucket'],
    outcome: 'Managed Apache Airflow orchestration on AWS.',
    steps: [
      {
        stepNumber: 1,
        title: 'Write Idempotent Airflow DAG (`daily_lakehouse.py`)',
        explanation: 'Use AWS Glue & Athena operators cleanly.',
        language: 'python',
        code: `from airflow import DAG
from airflow.providers.amazon.aws.operators.glue import GlueJobOperator
from datetime import datetime

with DAG("daily_lakehouse", start_date=datetime(2026, 1, 1), schedule="@daily", catchup=False) as dag:
    run_glue = GlueJobOperator(task_id="bronze_to_silver", job_name="bronze-to-silver-orders")`,
      },
      {
        stepNumber: 2,
        title: 'Sync DAGs Folder to MWAA S3 Bucket',
        explanation: 'MWAA automatically picks up new DAGs from S3 within 60 seconds.',
        language: 'bash',
        code: `aws s3 cp daily_lakehouse.py s3://acme-mwaa-dags-bucket/dags/daily_lakehouse.py`,
      },
      {
        stepNumber: 3,
        title: 'Verify DAG Execution in Airflow UI / CLI',
        explanation: 'Trigger a manual test run.',
        language: 'bash',
        code: `aws mwaa create-cli-token --name acme-mwaa-prod`,
      },
    ],
  },
  {
    id: 'aws-s3-finops-lifecycle-tiers',
    platform: 'AWS',
    category: 'Performance & FinOps',
    difficulty: 'Beginner',
    durationMinutes: 15,
    title: 'Cut S3 Storage Bills by 70% With Lifecycle Rules & Intelligent-Tiering',
    summary: 'Automatically transition cold Bronze logs to Glacier Instant Retrieval and expire incomplete multipart uploads.',
    prerequisites: ['S3 Bucket'],
    outcome: 'Automated S3 storage cost optimization.',
    steps: [
      {
        stepNumber: 1,
        title: 'Create Lifecycle Policy JSON',
        explanation: 'Move objects > 90 days to Glacier Instant Retrieval and clean up failed uploads after 7 days.',
        language: 'bash',
        code: `cat > lifecycle.json << 'EOF'
{"Rules":[{"ID":"BronzeArchival","Status":"Enabled","Filter":{"Prefix":"bronze/"},
  "Transitions":[{"Days":90,"StorageClass":"GLACIER_IR"}],
  "AbortIncompleteMultipartUpload":{"DaysAfterInitiation":7}}]}
EOF`,
      },
      {
        stepNumber: 2,
        title: 'Apply Policy to S3 Bucket',
        explanation: 'Attach the lifecycle configuration via AWS CLI.',
        language: 'bash',
        code: `aws s3api put-bucket-lifecycle-configuration --bucket acme-lakehouse-demo-2026 --lifecycle-configuration file://lifecycle.json`,
      },
      {
        stepNumber: 3,
        title: 'Verify Active Lifecycle Rules',
        explanation: 'Confirm rules are active.',
        language: 'bash',
        code: `aws s3api get-bucket-lifecycle-configuration --bucket acme-lakehouse-demo-2026`,
      },
    ],
  },
  {
    id: 'aws-secrets-manager-boto3',
    platform: 'AWS',
    category: 'Security & Governance',
    difficulty: 'Beginner',
    durationMinutes: 15,
    title: 'Fetch Database Credentials Securely With AWS Secrets Manager & boto3',
    summary: 'Eliminate hardcoded passwords in Python ETL scripts using Secrets Manager and automatic rotation.',
    prerequisites: ['Secret stored in AWS Secrets Manager'],
    outcome: 'Zero plaintext passwords in Git or environment files.',
    steps: [
      {
        stepNumber: 1,
        title: 'Create a Secret via AWS CLI',
        explanation: 'Store JSON credentials encrypted with KMS.',
        language: 'bash',
        code: `aws secretsmanager create-secret --name prod/dw/creds --secret-string '{"user":"etl_svc","password":"StrongPassword!"}'`,
      },
      {
        stepNumber: 2,
        title: 'Fetch Secret at Runtime in Python (`boto3`)',
        explanation: 'Parse the JSON secret cleanly inside your ETL script.',
        language: 'python',
        code: `import boto3, json
sm = boto3.client("secretsmanager", region_name="us-east-1")
creds = json.loads(sm.get_secret_value(SecretId="prod/dw/creds")["SecretString"])
print("Connected as:", creds["user"])`,
      },
      {
        stepNumber: 3,
        title: 'Verify Least-Privilege IAM Permission',
        explanation: 'Grant only `secretsmanager:GetSecretValue` on that specific ARN.',
        language: 'bash',
        code: `aws secretsmanager describe-secret --secret-id prod/dw/creds`,
      },
    ],
  },
  {
    id: 'aws-glue-databrew-profiling',
    platform: 'AWS',
    category: 'Data Quality',
    difficulty: 'Beginner',
    durationMinutes: 15,
    title: 'Automated Data Profiling & Quality Rules With AWS Glue Data Quality',
    summary: 'Run declarative DQDL rules (`IsComplete`, `IsUnique`, `ColumnValues > 0`) on S3 tables before loading Gold.',
    prerequisites: ['Glue Catalog table'],
    outcome: 'Built-in data quality gates in AWS Glue.',
    steps: [
      {
        stepNumber: 1,
        title: 'Write DQDL Ruleset',
        explanation: 'Define completeness and numeric range assertions.',
        language: 'bash',
        code: `Rules = [
  IsComplete "order_id",
  IsUnique "order_id",
  ColumnValues "amount" > 0
]`,
      },
      {
        stepNumber: 2,
        title: 'Create Glue Data Quality Ruleset via CLI',
        explanation: 'Register the ruleset against your Glue table.',
        language: 'bash',
        code: `aws glue create-data-quality-ruleset --name orders_silver_dq --ruleset 'Rules=[IsComplete "order_id",IsUnique "order_id"]' --target-table '{"DatabaseName":"retail_db","TableName":"orders"}'`,
      },
      {
        stepNumber: 3,
        title: 'Evaluate & Inspect Results',
        explanation: 'Trigger evaluation and verify pass score.',
        language: 'bash',
        code: `aws glue start-data-quality-ruleset-evaluation-run --data-source '{"GlueTable":{"DatabaseName":"retail_db","TableName":"orders"}}' --role arn:aws:iam::123456789012:role/GlueRole --ruleset-names orders_silver_dq`,
      },
    ],
  },
  {
    id: 'aws-ecr-ecs-fargate-pipeline',
    platform: 'AWS',
    category: 'CloudOps & Containers',
    difficulty: 'Intermediate',
    durationMinutes: 25,
    title: 'Containerize & Run Serverless Python ETL on AWS ECR + ECS Fargate',
    summary: 'Package heavy Python/Polars ETL dependencies into Docker, push to ECR, and run serverless on ECS Fargate.',
    prerequisites: ['Docker + AWS CLI'],
    outcome: 'Serverless containerized batch/API workloads without EC2 patching.',
    steps: [
      {
        stepNumber: 1,
        title: 'Authenticate Docker & Push Image to Amazon ECR',
        explanation: 'Log in via `aws ecr get-login-password` and push tagged image.',
        language: 'bash',
        code: `aws ecr get-login-password --region us-east-1 | docker login --username AWS --password-stdin 123456789012.dkr.ecr.us-east-1.amazonaws.com
docker build -t etl-worker:v1 .
docker tag etl-worker:v1 123456789012.dkr.ecr.us-east-1.amazonaws.com/etl-worker:v1
docker push 123456789012.dkr.ecr.us-east-1.amazonaws.com/etl-worker:v1`,
      },
      {
        stepNumber: 2,
        title: 'Run One-Off Fargate Task',
        explanation: 'Execute container in private subnets without provisioning EC2 instances.',
        language: 'bash',
        code: `aws ecs run-task --cluster prod-etl --launch-type FARGATE --task-definition etl-worker:1 \\
  --network-configuration "awsvpcConfiguration={subnets=[subnet-abc],securityGroups=[sg-xyz],assignPublicIp=DISABLED}"`,
      },
      {
        stepNumber: 3,
        title: 'Check Task Logs in CloudWatch',
        explanation: 'Inspect stdout/stderr from your containerized ETL job.',
        language: 'bash',
        code: `aws logs tail /ecs/etl-worker --since 15m`,
      },
    ],
  },
  {
    id: 'aws-athena-ctas-iceberg',
    platform: 'AWS',
    category: 'Lakehouse & Analytics',
    difficulty: 'Intermediate',
    durationMinutes: 20,
    title: 'Create & Update ACID Apache Iceberg Tables Directly in Amazon Athena',
    summary:
      'Build ACID-compliant Apache Iceberg tables on S3 using Athena SQL, run row-level MERGE/UPDATE operations, and compact small files with OPTIMIZE.',
    prerequisites: ['Amazon Athena v3 workgroup', 'S3 bucket + AWS Glue Data Catalog permissions'],
    outcome: 'Transactional S3 lakehouse tables with time travel and zero Spark cluster management.',
    steps: [
      {
        stepNumber: 1,
        title: 'Create an Iceberg Table in Athena',
        explanation: "Specify table_type = 'ICEBERG' and hidden partitioning by day on the event timestamp.",
        language: 'sql',
        code: `CREATE TABLE retail_db.orders_iceberg (
  order_id string,
  customer_id string,
  status string,
  amount double,
  updated_at timestamp
)
PARTITIONED BY (day(updated_at))
LOCATION 's3://acme-lakehouse/silver/orders_iceberg/'
TBLPROPERTIES (
  'table_type' = 'ICEBERG',
  'format' = 'parquet',
  'write_compression' = 'snappy'
);`,
      },
      {
        stepNumber: 2,
        title: 'Perform Row-Level ACID MERGE Into Iceberg',
        explanation: 'Upsert incoming CDC batches without rewriting entire partitions.',
        language: 'sql',
        code: `MERGE INTO retail_db.orders_iceberg AS target
USING retail_db.orders_staging AS src
ON target.order_id = src.order_id
WHEN MATCHED THEN
  UPDATE SET status = src.status, amount = src.amount, updated_at = src.updated_at
WHEN NOT MATCHED THEN
  INSERT (order_id, customer_id, status, amount, updated_at)
  VALUES (src.order_id, src.customer_id, src.status, src.amount, src.updated_at);`,
      },
      {
        stepNumber: 3,
        title: 'Query Time Travel & Compact Small Files',
        explanation: 'Inspect historical snapshots and run OPTIMIZE to merge tiny Parquet files.',
        language: 'sql',
        code: `SELECT * FROM retail_db.orders_iceberg FOR TIMESTAMP AS OF (CURRENT_TIMESTAMP - INTERVAL '1' HOUR);

OPTIMIZE retail_db.orders_iceberg REWRITE DATA USING BIN_PACK;
VACUUM retail_db.orders_iceberg;`,
        tip: 'Schedule OPTIMIZE and VACUUM periodically so delete files and old snapshots do not slow down reads.',
      },
    ],
  },
  {
    id: 'aws-eventbridge-scheduler-etl',
    platform: 'AWS',
    category: 'Orchestration & Serverless',
    difficulty: 'Intermediate',
    durationMinutes: 20,
    title: 'Serverless Cron & Event-Driven Triggers With Amazon EventBridge',
    summary:
      'Replace EC2 cron jobs with EventBridge Scheduler for timezone-aware ETL runs and EventBridge Rules for real-time S3-to-Step-Functions triggers.',
    prerequisites: ['AWS CLI v2', 'IAM execution role for EventBridge Scheduler'],
    outcome: 'Reliable, zero-infrastructure scheduling and event routing with built-in retries and DLQs.',
    steps: [
      {
        stepNumber: 1,
        title: 'Create a Timezone-Aware Cron Schedule',
        explanation: 'Use EventBridge Scheduler to trigger an AWS Glue or Step Functions workflow every weekday at 06:00 America/New_York.',
        language: 'bash',
        code: `aws scheduler create-schedule \\
  --name daily-silver-etl \\
  --schedule-expression "cron(0 6 ? * MON-FRI *)" \\
  --schedule-expression-timezone "America/New_York" \\
  --flexible-time-window '{"Mode":"OFF"}' \\
  --target '{"Arn":"arn:aws:states:us-east-1:123456789012:stateMachine:etl-pipeline","RoleArn":"arn:aws:iam::123456789012:role/EventBridgeSchedulerRole"}'`,
      },
      {
        stepNumber: 2,
        title: 'Create an EventBridge Rule for S3 Object Created',
        explanation: 'Enable EventBridge notifications on your S3 bucket, then match only .parquet uploads under bronze/.',
        language: 'bash',
        code: `aws events put-rule \\
  --name s3-bronze-parquet-arrival \\
  --event-pattern '{
    "source": ["aws.s3"],
    "detail-type": ["Object Created"],
    "detail": {
      "bucket": { "name": ["acme-data-lake"] },
      "object": { "key": [{ "prefix": "bronze/orders/" }, { "suffix": ".parquet" }] }
    }
  }'`,
        tip: 'Unlike direct S3->Lambda triggers, EventBridge supports content-based filtering and multiple downstream targets.',
      },
      {
        stepNumber: 3,
        title: 'Attach Step Functions & Dead-Letter Queue Target',
        explanation: 'Route matched events to your state machine with an SQS DLQ for failed invocations.',
        language: 'bash',
        code: `aws events put-targets \\
  --rule s3-bronze-parquet-arrival \\
  --targets '[{
    "Id": "step-fn-target",
    "Arn": "arn:aws:states:us-east-1:123456789012:stateMachine:etl-pipeline",
    "RoleArn": "arn:aws:iam::123456789012:role/EventBridgeToStepFnRole",
    "DeadLetterConfig": { "Arn": "arn:aws:sqs:us-east-1:123456789012:etl-events-dlq" }
  }]'`,
      },
    ],
  },
  {
    id: 'aws-redshift-spectrum-s3',
    platform: 'AWS',
    category: 'Data Warehousing',
    difficulty: 'Intermediate',
    durationMinutes: 20,
    title: 'Query Cold S3 Parquet Alongside Hot Redshift Tables via Spectrum',
    summary:
      'Keep recent hot data on Redshift local SSDs while querying multi-year historical Parquet archives directly in S3 using Redshift Spectrum external schemas.',
    prerequisites: ['Amazon Redshift cluster or Serverless workgroup', 'IAM role with S3 + Glue Data Catalog read access'],
    outcome: 'Cost-effective tiered storage combining fast Redshift joins with cheap S3 history.',
    steps: [
      {
        stepNumber: 1,
        title: 'Create an External Schema Linked to Glue Catalog',
        explanation: 'Register your AWS Glue database inside Redshift so Spectrum can resolve S3 Parquet metadata.',
        language: 'sql',
        code: `CREATE EXTERNAL SCHEMA spectrum_archive
FROM DATA CATALOG
DATABASE 'retail_archive_db'
IAM_ROLE 'arn:aws:iam::123456789012:role/RedshiftSpectrumRole'
CREATE EXTERNAL DATABASE IF NOT EXISTS;`,
      },
      {
        stepNumber: 2,
        title: 'Define a Partitioned External Parquet Table',
        explanation: 'Point the external table at your S3 Parquet prefix and partition by year and month.',
        language: 'sql',
        code: `CREATE EXTERNAL TABLE spectrum_archive.orders_cold (
  order_id VARCHAR(64),
  customer_id VARCHAR(64),
  order_total DECIMAL(12,2),
  order_ts TIMESTAMP
)
PARTITIONED BY (year INT, month INT)
STORED AS PARQUET
LOCATION 's3://acme-data-lake/archive/orders/';

ALTER TABLE spectrum_archive.orders_cold
  ADD IF NOT EXISTS PARTITION (year=2024, month=12)
  LOCATION 's3://acme-data-lake/archive/orders/year=2024/month=12/';`,
        tip: 'Always filter on partition columns (year, month) to minimize S3 bytes scanned and Spectrum cost.',
      },
      {
        stepNumber: 3,
        title: 'Join Hot Redshift Tables With Cold S3 Data',
        explanation: 'Run a single federated SQL query across local Redshift dimensions and S3 Parquet history.',
        language: 'sql',
        code: `SELECT
  c.segment,
  s.year,
  COUNT(*) AS order_count,
  SUM(s.order_total) AS gross_revenue
FROM spectrum_archive.orders_cold s
JOIN public.dim_customers c ON s.customer_id = c.customer_id
WHERE s.year = 2024 AND s.month >= 10
GROUP BY c.segment, s.year
ORDER BY gross_revenue DESC;`,
      },
    ],
  },
  {
    id: 'aws-glue-flex-cost-savings',
    platform: 'AWS',
    category: 'FinOps & Cost',
    difficulty: 'Intermediate',
    durationMinutes: 20,
    title: 'Cut AWS Glue Costs by 34% With Glue Flex Execution',
    summary:
      'Switch non-urgent batch ETL jobs to AWS Glue Flex execution class using spare capacity with Glue Bookmarks for safe retries and 34% lower DPU pricing.',
    prerequisites: ['AWS CLI v2 configured', 'IAM role for AWS Glue with S3 read/write permissions'],
    outcome: 'Fault-tolerant nightly Glue Spark jobs running at $0.29/DPU-hour instead of $0.44/DPU-hour.',
    steps: [
      {
        stepNumber: 1,
        title: 'Create a Glue Job With FLEX Execution Class',
        explanation: 'Set --execution-class FLEX and enable Glue job bookmarks so interrupted runs resume cleanly.',
        language: 'bash',
        code: `aws glue create-job \\
  --name nightly-orders-flex-etl \\
  --role arn:aws:iam::123456789012:role/GlueETLRole \\
  --execution-class FLEX \\
  --glue-version "4.0" \\
  --worker-type G.1X \\
  --number-of-workers 4 \\
  --command '{"Name":"glueetl","ScriptLocation":"s3://acme-glue-scripts/orders_etl.py","PythonVersion":"3"}' \\
  --default-arguments '{"--job-bookmark-option":"job-bookmark-enable","--enable-metrics":"true"}'`,
        tip: 'Glue Flex is ideal for SLA-flexible batch workloads (nightly rollups, ML feature prep, historical backfills) that tolerate variable start times.',
      },
      {
        stepNumber: 2,
        title: 'Write an Idempotent PySpark Script With Bookmarks',
        explanation: 'Pass transformation_ctx to Glue DynamicFrames and call job.commit() at the end.',
        language: 'python',
        code: `import sys
from awsglue.transforms import *
from awsglue.utils import getResolvedOptions
from pyspark.context import SparkContext
from awsglue.context import GlueContext
from awsglue.job import Job

args = getResolvedOptions(sys.argv, ["JOB_NAME"])
glueContext = GlueContext(SparkContext.getOrCreate())
job = Job(glueContext)
job.init(args["JOB_NAME"], args)

raw_dyf = glueContext.create_dynamic_frame.from_catalog(
    database="bronze_db",
    table_name="orders_json",
    transformation_ctx="raw_dyf",
)

glueContext.write_dynamic_frame.from_options(
    frame=raw_dyf,
    connection_type="s3",
    connection_options={"path": "s3://acme-lake/silver/orders/", "partitionKeys": ["order_date"]},
    format="parquet",
    transformation_ctx="sink_dyf",
)
job.commit()`,
      },
      {
        stepNumber: 3,
        title: 'Audit Execution Class & DPU-Seconds via AWS CLI',
        explanation: 'Inspect completed runs to verify FLEX execution and track DPU consumption.',
        language: 'bash',
        code: `aws glue start-job-run --job-name nightly-orders-flex-etl

aws glue get-job-runs \\
  --job-name nightly-orders-flex-etl \\
  --query "JobRuns[0].{State:JobRunState,ExecClass:ExecutionClass,DPUSeconds:DPUSeconds}" \\
  --output table`,
      },
    ],
  },
  {
    id: 'aws-s3-tables-iceberg',
    platform: 'AWS',
    category: 'Lakehouse & Iceberg',
    difficulty: 'Intermediate',
    durationMinutes: 25,
    title: 'Managed Apache Iceberg Tables With Amazon S3 Tables',
    summary:
      'Create an Amazon S3 Table Bucket for native Apache Iceberg storage with automated compaction, snapshot expiration, and direct Athena SQL querying.',
    prerequisites: ['AWS CLI v2 (latest version with s3tables)', 'Athena / Glue Data Catalog integration enabled'],
    outcome: 'Fully managed Iceberg tables on S3 with automatic small-file compaction and zero manual vacuum jobs.',
    steps: [
      {
        stepNumber: 1,
        title: 'Create an S3 Table Bucket & Namespace',
        explanation: 'Provision a purpose-built S3 Table Bucket and organize tables under a logical namespace.',
        language: 'bash',
        code: `aws s3tables create-table-bucket --name acme-analytics-tables

aws s3tables create-namespace \\
  --table-bucket-arn arn:aws:s3tables:us-east-1:123456789012:bucket/acme-analytics-tables \\
  --namespace retail`,
      },
      {
        stepNumber: 2,
        title: 'Create an Iceberg Table & Configure Maintenance',
        explanation: 'Define the Iceberg schema and set automated snapshot expiration rules.',
        language: 'bash',
        code: `aws s3tables create-table \\
  --table-bucket-arn arn:aws:s3tables:us-east-1:123456789012:bucket/acme-analytics-tables \\
  --namespace retail \\
  --name orders_iceberg \\
  --format ICEBERG \\
  --metadata '{"iceberg":{"schema":{"fields":[{"name":"order_id","type":"string","required":true},{"name":"customer_id","type":"string"},{"name":"amount_usd","type":"double"},{"name":"order_ts","type":"timestamp"}]}}}'

aws s3tables put-table-maintenance-configuration \\
  --table-bucket-arn arn:aws:s3tables:us-east-1:123456789012:bucket/acme-analytics-tables \\
  --namespace retail \\
  --name orders_iceberg \\
  --type icebergSnapshotManagement \\
  --value '{"status":"enabled","settings":{"icebergSnapshotManagement":{"minSnapshotsToKeep":5,"maxSnapshotAgeHours":168}}}'`,
        tip: 'S3 Tables automatically compacts small Parquet files in the background to keep Athena and Spark read latency low.',
      },
      {
        stepNumber: 3,
        title: 'Insert & Query the S3 Table From Amazon Athena',
        explanation: 'Run standard Iceberg SQL writes and time-travel queries against the cataloged S3 Table.',
        language: 'sql',
        code: `INSERT INTO "s3tablescatalog/acme-analytics-tables".retail.orders_iceberg
VALUES
  ('ord-1001', 'cust-42', 149.50, TIMESTAMP '2025-02-01 10:15:00'),
  ('ord-1002', 'cust-88', 299.00, TIMESTAMP '2025-02-01 10:20:00');

SELECT customer_id, SUM(amount_usd) AS total_spend
FROM "s3tablescatalog/acme-analytics-tables".retail.orders_iceberg
GROUP BY customer_id;`,
      },
    ],
  },
  {
    id: 'aws-bedrock-rag-knowledge-base',
    platform: 'AWS',
    category: 'AI & ML',
    difficulty: 'Intermediate',
    durationMinutes: 25,
    title: 'Serverless GenAI RAG With Amazon Bedrock Knowledge Bases & S3',
    summary:
      'Sync S3 documents into an Amazon Bedrock Knowledge Base and run grounded Retrieval-Augmented Generation with inline source citations via boto3.',
    prerequisites: ['Amazon Bedrock model access (Claude / Titan Embeddings)', 'Bedrock Knowledge Base connected to an S3 data source'],
    outcome: 'A serverless RAG endpoint that chunks, embeds, retrieves, and cites enterprise documents from S3.',
    steps: [
      {
        stepNumber: 1,
        title: 'Upload Docs to S3 & Trigger Knowledge Base Sync',
        explanation: 'Upload updated runbooks to S3 and start an ingestion job so Bedrock chunks and embeds them.',
        language: 'python',
        code: `import time
import boto3

s3 = boto3.client("s3", region_name="us-east-1")
s3.upload_file("data_retention_policy.md", "acme-kb-docs", "policies/data_retention_policy.md")

bedrock_agent = boto3.client("bedrock-agent", region_name="us-east-1")
sync = bedrock_agent.start_ingestion_job(
    knowledgeBaseId="KB12345678",
    dataSourceId="DS87654321",
)
job_id = sync["ingestionJob"]["ingestionJobId"]
print("Started ingestion job:", job_id)`,
      },
      {
        stepNumber: 2,
        title: 'Wait for Ingestion Job Completion',
        explanation: 'Poll get_ingestion_job until the vector index reflects the newly uploaded S3 files.',
        language: 'python',
        code: `while True:
    resp = bedrock_agent.get_ingestion_job(
        knowledgeBaseId="KB12345678",
        dataSourceId="DS87654321",
        ingestionJobId=job_id,
    )
    status = resp["ingestionJob"]["status"]
    if status in ("COMPLETE", "FAILED"):
        print("Final status:", status, resp["ingestionJob"].get("statistics"))
        break
    time.sleep(5)`,
      },
      {
        stepNumber: 3,
        title: 'Query With RetrieveAndGenerate & Print Citations',
        explanation: 'Call bedrock-agent-runtime to retrieve relevant chunks and generate a grounded answer.',
        language: 'python',
        code: `runtime = boto3.client("bedrock-agent-runtime", region_name="us-east-1")

answer = runtime.retrieve_and_generate(
    input={"text": "What is our S3 Glacier retention period for audit logs?"},
    retrieveAndGenerateConfiguration={
        "type": "KNOWLEDGE_BASE",
        "knowledgeBaseConfiguration": {
            "knowledgeBaseId": "KB12345678",
            "modelArn": "arn:aws:bedrock:us-east-1::foundation-model/anthropic.claude-3-5-sonnet-20240620-v1:0",
        },
    },
)

print("Answer:", answer["output"]["text"])
for cite in answer.get("citations", []):
    for ref in cite.get("retrievedReferences", []):
        print("Source:", ref["location"]["s3Location"]["uri"])`,
        tip: 'Enable metadata filtering in retrievalConfiguration to enforce per-tenant or per-department document access.',
      },
    ],
  },
  {
    id: 'aws-athena-workgroups-cost-caps',
    platform: 'AWS',
    category: 'FinOps & Cost',
    difficulty: 'Beginner',
    durationMinutes: 15,
    title: 'Enforce Per-Team Query Limits With Athena Workgroups',
    summary:
      'Prevent runaway Amazon Athena bills by isolating teams into dedicated Workgroups with hard per-query byte-scan caps and CloudWatch metrics.',
    prerequisites: ['AWS CLI v2', 'S3 bucket for Athena query results'],
    outcome: 'Hard FinOps guardrails that automatically cancel unpartitioned full-table scans before costs spike.',
    steps: [
      {
        stepNumber: 1,
        title: 'Create an Athena Workgroup With a Byte-Scan Cutoff',
        explanation: 'Set BytesScannedCutoffPerQuery to 10 GB and enforce the team output bucket.',
        language: 'bash',
        code: `aws athena create-work-group \\
  --name marketing-analysts \\
  --description "Workgroup for marketing BI with 10 GB per-query cap" \\
  --configuration '{
    "ResultConfiguration": {
      "OutputLocation": "s3://acme-athena-results/marketing/"
    },
    "EnforceWorkGroupConfiguration": true,
    "PublishCloudWatchMetricsEnabled": true,
    "BytesScannedCutoffPerQuery": 10737418240
  }'`,
        tip: 'EnforceWorkGroupConfiguration=true prevents users from overriding the scan limit or output location in their client.',
      },
      {
        stepNumber: 2,
        title: 'Restrict IAM Analysts to Their Team Workgroup',
        explanation: 'Attach an IAM condition so analysts can only submit queries inside marketing-analysts.',
        language: 'bash',
        code: `aws iam put-role-policy \\
  --role-name MarketingAnalystRole \\
  --policy-name EnforceAthenaWorkgroup \\
  --policy-document '{
    "Version": "2012-10-17",
    "Statement": [{
      "Effect": "Deny",
      "Action": ["athena:StartQueryExecution"],
      "Resource": "*",
      "Condition": {
        "StringNotEquals": {
          "aws:ResourceTag/Team": "marketing"
        }
      }
    }]
  }'`,
      },
      {
        stepNumber: 3,
        title: 'Test Query Execution & Verify Cutoff Protection',
        explanation: 'Run a partition-filtered query that succeeds and confirm oversized scans are aborted.',
        language: 'bash',
        code: `aws athena start-query-execution \\
  --work-group marketing-analysts \\
  --query-string "SELECT campaign_id, COUNT(*) FROM retail_db.clickstream WHERE dt = '2025-02-01' GROUP BY 1;"

aws athena get-work-group --work-group marketing-analysts \\
  --query "WorkGroup.Configuration.{CutoffBytes:BytesScannedCutoffPerQuery,Enforced:EnforceWorkGroupConfiguration}"`,
      },
    ],
  },
  {
    id: 'aws-kinesis-analytics-flink-sql',
    platform: 'AWS',
    category: 'Streaming & CDC',
    difficulty: 'Advanced',
    durationMinutes: 30,
    title: 'Real-Time Tumbling Windows With Managed Apache Flink SQL',
    summary:
      'Stream JSON clickstream events from Amazon Kinesis Data Streams into Amazon Managed Service for Apache Flink Studio and compute 1-minute tumbling aggregations.',
    prerequisites: ['AWS CLI v2', 'Kinesis Data Stream and IAM role for Managed Flink'],
    outcome: 'Stateful, sub-second streaming aggregations written continuously to S3 or downstream Kinesis streams.',
    steps: [
      {
        stepNumber: 1,
        title: 'Create Input & Output Kinesis Data Streams',
        explanation: 'Provision the source clickstream and sink aggregated-metrics Kinesis streams.',
        language: 'bash',
        code: `aws kinesis create-stream --stream-name clickstream-raw --shard-count 2
aws kinesis create-stream --stream-name clickstream-1m-agg --shard-count 1`,
      },
      {
        stepNumber: 2,
        title: 'Define Flink SQL Source & Sink Tables With Event Time',
        explanation: 'Map the Kinesis streams in Flink SQL and declare a watermark on event_time for out-of-order events.',
        language: 'sql',
        code: `CREATE TABLE clickstream_raw (
  user_id STRING,
  page_url STRING,
  event_time TIMESTAMP(3),
  WATERMARK FOR event_time AS event_time - INTERVAL '5' SECOND
) WITH (
  'connector' = 'kinesis',
  'stream' = 'clickstream-raw',
  'aws.region' = 'us-east-1',
  'scan.stream.initpos' = 'LATEST',
  'format' = 'json'
);

CREATE TABLE clickstream_1m_agg (
  window_start TIMESTAMP(3),
  window_end TIMESTAMP(3),
  page_url STRING,
  hit_count BIGINT
) WITH (
  'connector' = 'kinesis',
  'stream' = 'clickstream-1m-agg',
  'aws.region' = 'us-east-1',
  'format' = 'json'
);`,
      },
      {
        stepNumber: 3,
        title: 'Run Continuous 1-Minute Tumbling Window Aggregation',
        explanation: 'Insert windowed page-view counts continuously into the output Kinesis stream.',
        language: 'sql',
        code: `INSERT INTO clickstream_1m_agg
SELECT
  TUMBLE_START(event_time, INTERVAL '1' MINUTE) AS window_start,
  TUMBLE_END(event_time, INTERVAL '1' MINUTE) AS window_end,
  page_url,
  COUNT(*) AS hit_count
FROM clickstream_raw
GROUP BY
  TUMBLE(event_time, INTERVAL '1' MINUTE),
  page_url;`,
        tip: 'Enable checkpointing in Managed Flink (e.g. 60s interval) to guarantee exactly-once state recovery.',
      },
    ],
  },
  {
    id: 'aws-datazone-business-catalog',
    platform: 'AWS',
    category: 'Security & Governance',
    difficulty: 'Intermediate',
    durationMinutes: 25,
    title: 'Self-Service Data Discovery & Publishing With Amazon DataZone',
    summary:
      'Set up an Amazon DataZone domain, create producer and consumer projects, publish Glue Data Catalog tables as business assets, and approve data access requests.',
    prerequisites: ['AWS CLI v2', 'IAM execution role for DataZone domain and Glue tables'],
    outcome: 'A governed internal data marketplace where analysts discover and request access to curated datasets.',
    steps: [
      {
        stepNumber: 1,
        title: 'Create an Amazon DataZone Domain & Projects',
        explanation: 'Initialize the DataZone domain and create separate producer and consumer projects.',
        language: 'bash',
        code: `DOMAIN_ID=$(aws datazone create-domain \\
  --name acme-data-portal \\
  --domain-execution-role arn:aws:iam::123456789012:role/DataZoneExecutionRole \\
  --query "id" --output text)

aws datazone create-project --domain-identifier "$DOMAIN_ID" --name retail-producers
aws datazone create-project --domain-identifier "$DOMAIN_ID" --name analytics-consumers`,
      },
      {
        stepNumber: 2,
        title: 'Run a Glue Data Source & Publish Asset to the Catalog',
        explanation: 'Harvest Glue metadata into the producer project inventory and publish the curated table.',
        language: 'bash',
        code: `aws datazone start-data-source-run \\
  --domain-identifier "$DOMAIN_ID" \\
  --data-source-identifier ds-retail-glue-01

aws datazone create-listing-change-set \\
  --domain-identifier "$DOMAIN_ID" \\
  --entity-identifier asset-orders-gold \\
  --entity-type ASSET \\
  --action PUBLISH`,
        tip: 'Attach a glossary term and business description before publishing so consumers can search by business KPI.',
      },
      {
        stepNumber: 3,
        title: 'Request & Approve a Consumer Subscription',
        explanation: 'Submit a subscription request from the consumer project and approve it to grant Lake Formation access.',
        language: 'bash',
        code: `SUB_REQ=$(aws datazone create-subscription-request \\
  --domain-identifier "$DOMAIN_ID" \\
  --subscribed-principals '[{"project":{"identifier":"proj-analytics-01"}}]' \\
  --subscribed-listings '[{"identifier":"listing-orders-gold"}]' \\
  --request-reason "Monthly revenue dashboard" \\
  --query "id" --output text)

aws datazone accept-subscription-request \\
  --domain-identifier "$DOMAIN_ID" \\
  --identifier "$SUB_REQ" \\
  --decision-comment "Approved for BI reporting"`,
      },
    ],
  },
  {
    id: 'aws-vpc-endpoints-s3-glue',
    platform: 'AWS',
    category: 'Security & Governance',
    difficulty: 'Intermediate',
    durationMinutes: 20,
    title: 'Keep S3 & Glue Traffic Private With Gateway & Interface VPC Endpoints',
    summary:
      'Eliminate NAT Gateway data-processing charges and keep Spark/Glue traffic off the public internet by routing S3 via Gateway Endpoints and Glue via PrivateLink.',
    prerequisites: ['Existing VPC with private subnets and route tables', 'AWS CLI v2'],
    outcome: 'Zero-NAT private connectivity between Glue/EMR workloads, S3 buckets, and AWS Glue APIs.',
    steps: [
      {
        stepNumber: 1,
        title: 'Create a Free S3 Gateway VPC Endpoint',
        explanation: 'Attach an S3 Gateway Endpoint to your private subnet route tables so S3 traffic stays on the AWS backbone.',
        language: 'bash',
        code: `aws ec2 create-vpc-endpoint \\
  --vpc-id vpc-0a1b2c3d4e5f67890 \\
  --service-name com.amazonaws.us-east-1.s3 \\
  --vpc-endpoint-type Gateway \\
  --route-table-ids rtb-01112223334445556`,
        tip: 'S3 Gateway VPC Endpoints have zero hourly or per-GB data processing fees, immediately saving NAT Gateway costs.',
      },
      {
        stepNumber: 2,
        title: 'Create an Interface VPC Endpoint (PrivateLink) for AWS Glue',
        explanation: 'Provision an Interface Endpoint with Private DNS enabled so Glue SDK calls resolve privately inside the VPC.',
        language: 'bash',
        code: `aws ec2 create-vpc-endpoint \\
  --vpc-id vpc-0a1b2c3d4e5f67890 \\
  --vpc-endpoint-type Interface \\
  --service-name com.amazonaws.us-east-1.glue \\
  --subnet-ids subnet-0aaa111222 subnet-0bbb333444 \\
  --security-group-ids sg-0ccc555666 \\
  --private-dns-enabled`,
      },
      {
        stepNumber: 3,
        title: 'Restrict S3 Bucket Access to the VPC Endpoint',
        explanation: 'Add a bucket policy condition denying requests that do not originate from your VPC Endpoint.',
        language: 'bash',
        code: `aws s3api put-bucket-policy \\
  --bucket acme-private-lakehouse \\
  --policy '{
    "Version": "2012-10-17",
    "Statement": [{
      "Sid": "DenyOutsideVPCE",
      "Effect": "Deny",
      "Principal": "*",
      "Action": "s3:*",
      "Resource": [
        "arn:aws:s3:::acme-private-lakehouse",
        "arn:aws:s3:::acme-private-lakehouse/*"
      ],
      "Condition": {
        "StringNotEquals": {
          "aws:SourceVpce": "vpce-0123456789abcdef0"
        }
      }
    }]
  }'`,
      },
    ],
  },
  {
    id: 'aws-ep001-apache2-cloudwatch-sns',
    platform: 'AWS',
    category: 'Real-World Case Study · Ep. 001',
    difficulty: 'Intermediate',
    durationMinutes: 35,
    title: 'Episode 001: Automated Apache2 Monitoring With Python, CloudWatch & SNS',
    summary:
      'Real-world case study by Anil Solanki: solve "EC2 is healthy, but Apache2 stopped!" using IMDSv2, least-privilege IAM roles, Boto3 PutMetricData, cron + flock, CloudWatch 2-of-2 Alarms, and SNS email alerts.',
    prerequisites: [
      'AWS Account & disposable Ubuntu EC2 instance (IMDSv2 enabled)',
      'Permissions to create EC2 IAM Role, CloudWatch Alarm, and SNS Topic',
    ],
    outcome:
      'End-to-end service-status monitoring pipeline (Collect -> Evaluate -> Notify -> Recover) with zero hardcoded AWS keys.',
    steps: [
      {
        stepNumber: 1,
        title: 'Attach Least-Privilege EC2 IAM Role (No Static Keys)',
        explanation:
          'A running EC2 instance with healthy CPU can still have a stopped Apache2 service. Attach an EC2 IAM Role scoped strictly to the `CloudOpsSolution/Apache2` CloudWatch namespace instead of running `aws configure` with long-lived keys.',
        language: 'bash',
        code: `# iam-policy.json — attach to EC2 Instance Profile Role
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": "cloudwatch:PutMetricData",
      "Resource": "*",
      "Condition": {
        "StringEquals": {
          "cloudwatch:namespace": "CloudOpsSolution/Apache2"
        }
      }
    }
  ]
}`,
        tip: 'Boto3 automatically fetches temporary IAM role credentials via IMDSv2—never store static AWS_ACCESS_KEY_ID in code.',
      },
      {
        stepNumber: 2,
        title: 'Install Apache2 & Prepare Isolated Python Environment on Ubuntu',
        explanation:
          'Install Apache2 and Python venv on your disposable test EC2 instance, verify Apache is active, and isolate Boto3 inside `.venv`.',
        language: 'bash',
        code: `sudo apt update
sudo apt install -y apache2 python3 python3-venv
sudo systemctl enable --now apache2
systemctl is-active apache2
curl --fail http://localhost/

mkdir -p "$HOME/apache-monitor"
cd "$HOME/apache-monitor"
python3 -m venv .venv
.venv/bin/python -m pip install boto3 requests`,
      },
      {
        stepNumber: 3,
        title: 'Write `monitor.py`: Service Check (systemctl) + IMDSv2 + PutMetricData',
        explanation:
          'Publish `1` when `systemctl is-active apache2.service` returns `active`, `0` for known non-active states, and raise/log on unexpected errors so a failed script never fabricates false downtime.',
        language: 'python',
        code: `import argparse, logging, subprocess, sys, requests, boto3

NAMESPACE = "CloudOpsSolution/Apache2"
METRIC = "ServiceUp"

def service_up() -> int:
    res = subprocess.run(["systemctl", "is-active", "apache2.service"], capture_output=True, text=True, timeout=10)
    state = res.stdout.strip()
    if state == "active" and res.returncode == 0:
        return 1
    if state in {"inactive", "failed", "deactivating", "activating"}:
        return 0
    raise RuntimeError(f"Unexpected systemctl state: {state!r} (rc={res.returncode})")

def identity():
    tok = requests.put("http://169.254.169.254/latest/api/token", headers={"X-aws-ec2-metadata-token-ttl-seconds": "60"}, timeout=2).text
    doc = requests.get("http://169.254.169.254/latest/dynamic/instance-identity/document", headers={"X-aws-ec2-metadata-token": tok}, timeout=2).json()
    return doc["instanceId"], doc["region"]

def publish(val: int, instance_id: str, region: str) -> None:
    cw = boto3.client("cloudwatch", region_name=region)
    cw.put_metric_data(
        Namespace=NAMESPACE,
        MetricData=[{"MetricName": METRIC, "Dimensions": [{"Name": "InstanceId", "Value": instance_id}], "Value": val, "Unit": "Count"}],
    )

if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--dry-run", action="store_true")
    args = parser.parse_args()
    val = service_up()
    if args.dry_run:
        print(f"Dry run: ServiceUp={val}")
        sys.exit(0)
    iid, reg = identity()
    publish(val, iid, reg)
    logging.info("Published ServiceUp=%s for %s in %s", val, iid, reg)`,
        tip: 'Run `.venv/bin/python monitor.py --dry-run` first to verify `Dry run: ServiceUp=1` before calling AWS.',
      },
      {
        stepNumber: 4,
        title: 'Automate Every Minute With `cron` + `flock` Overlap Lock',
        explanation:
          'Run `crontab -e` as the non-root user owning `apache-monitor`. Using `/usr/bin/flock -n` guarantees two checks never overlap if the network hangs.',
        language: 'bash',
        code: `* * * * * /usr/bin/flock -n /home/ubuntu/apache-monitor/monitor.lock /home/ubuntu/apache-monitor/.venv/bin/python /home/ubuntu/apache-monitor/monitor.py >> /home/ubuntu/apache-monitor/monitor.log 2>&1

sudo systemctl enable --now cron
crontab -l
tail -f "$HOME/apache-monitor/monitor.log"`,
      },
      {
        stepNumber: 5,
        title: 'Create SNS Topic & CloudWatch Alarm (2-of-2 + Missing Data Breaching)',
        explanation:
          'Create a Standard SNS topic `apache2-monitor-alerts`, confirm your email subscription, then create a CloudWatch Alarm on `ServiceUp` (`Minimum`, Period `60s`, `< 1`, `2 out of 2` datapoints, Missing data: `Treat as breaching`) with both `ALARM` and `OK` actions.',
        language: 'bash',
        code: `aws sns create-topic --name apache2-monitor-alerts
aws sns subscribe --topic-arn arn:aws:sns:us-east-1:123456789012:apache2-monitor-alerts --protocol email --notification-endpoint you@example.com

aws cloudwatch put-metric-alarm \\
  --alarm-name Apache2-ServiceDown \\
  --namespace CloudOpsSolution/Apache2 --metric-name ServiceUp \\
  --dimensions Name=InstanceId,Value=i-0123456789abcdef0 \\
  --statistic Minimum --period 60 --threshold 1 --comparison-operator LessThanThreshold \\
  --evaluation-periods 2 --datapoints-to-alarm 2 --treat-missing-data breaching \\
  --alarm-actions arn:aws:sns:us-east-1:123456789012:apache2-monitor-alerts \\
  --ok-actions arn:aws:sns:us-east-1:123456789012:apache2-monitor-alerts`,
        tip: 'Treating missing data as breaching ensures you get alerted even if cron stops or the instance loses network connectivity!',
      },
      {
        stepNumber: 6,
        title: 'Test Outage & Recovery on Disposable Server, Then Clean Up',
        explanation:
          'Stop Apache2 to trigger 2 zero observations and an ALARM email, then restart it to verify the OK recovery email. Afterwards, remove cron, alarm, SNS topic, and lab EC2.',
        language: 'bash',
        code: `# Test Outage -> Wait for ALARM email -> Recover
sudo systemctl stop apache2
# Wait ~2-3 minutes, inspect CloudWatch Alarm History & inbox
sudo systemctl start apache2
systemctl is-active apache2 && curl --fail http://localhost/

# Cleanup after lab:
# crontab -e (remove monitor line)
# aws cloudwatch delete-alarms --alarm-names Apache2-ServiceDown
# aws sns delete-topic --topic-arn arn:aws:sns:us-east-1:123456789012:apache2-monitor-alerts`,
      },
    ],
  },
];

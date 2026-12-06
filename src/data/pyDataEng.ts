import type { Chapter } from '../types/curriculum';

export const pyDataChapters: Chapter[] = [
  {
    id: 'pyde-mod1-pandas',
    track: 'py-data',
    numberLabel: 'Module 1 (pandas)',
    title: 'Data Wrangling With `pandas` & `Polars`',
    tagline: 'Cleaning, filtering, joining, and aggregating tabular datasets in Python',
    summary:
      'Learn pandas DataFrames step by step: reading CSV/Parquet, handling missing NaN values, vectorized filtering, groupby aggregations, merge joins, and when to switch to Polars or PySpark.',
    topics: [
      {
        id: 'pyde-pandas-core',
        title: 'pandas DataFrames: Clean, Filter, GroupBy & Merge Step-by-Step',
        subtitle: 'Like Excel on rocket fuel—automated, repeatable, and scriptable in Python',
        readTimeMinutes: 8,
        storyHook:
          'Opening a 500,000-row CSV in Excel freezes your laptop—and clicking "Remove Duplicates" by hand can’t be scheduled at 2:00 AM. **`pandas`** gives you a programmable spreadsheet (`DataFrame`) in Python that cleans, joins, and summarizes data in milliseconds!',
        sections: [
          {
            heading: 'Core `pandas` Operations for Data Engineers',
            body: [
              '• **Load & Inspect:** `pd.read_csv()` / `pd.read_parquet()`, `.head()`, `.info()`, `.isna().sum()`.',
              '• **Clean Missing Values (`NaN`):** `.dropna(subset=["email"])` or `.fillna({"country": "UNKNOWN"})`.',
              '• **Vectorized Filtering & New Columns:** Never loop row-by-row with `iterrows()`! Use vectorized boolean masks (`df[df["amount"] > 0]`)—100× faster.',
              '• **Aggregate & Join:** `.groupby("city")["amount"].agg(["sum", "mean", "count"])` and `pd.merge(orders, customers, on="customer_id", how="left")`.',
            ],
            codeBlocks: [
              {
                title: 'Clean pandas ETL Pattern (Filter -> Fillna -> GroupBy)',
                language: 'python',
                code: `import pandas as pd

df = pd.DataFrame({
    "order_id": [1, 2, 3, 4],
    "city": ["Seattle", "Austin", "Seattle", None],
    "amount": [120.0, -5.0, 80.0, 50.0],
})

# 1) Filter valid orders & fill missing cities
clean = df[df["amount"] > 0].copy()
clean["city"] = clean["city"].fillna("Unknown")

# 2) Summarize revenue by city
summary = clean.groupby("city", as_index=False)["amount"].agg(total="sum", orders="count")
print(summary)`,
                explanation:
                  'When datasets outgrow single-machine RAM (> 2–5 GB), swap `pandas` for **`Polars`** (multi-core Rust DataFrames) or **`PySpark`**!',
              },
            ],
          },
        ],
        dumbQuestions: [
          {
            q: 'Why do senior engineers warn against using `for idx, row in df.iterrows():` in pandas?',
            a: '`iterrows()` runs a slow Python loop row by row. Vectorized column operations (`df["tax"] = df["price"] * 0.1`) run in compiled C/NumPy and are often **50–100× faster**!',
          },
        ],
        exercise: {
          prompt:
            'Your `pandas` DataFrame grows to 40 GB of Parquet files and crashes with `MemoryError` on an 8 GB RAM worker. What is the clean next step?',
          options: [
            'Process it with PySpark / EMR / DuckDB / Polars streaming instead of loading 40 GB into pandas RAM',
            'Convert the Parquet files to XML first',
            'Use df.iterrows() to make it use more memory',
            'Store the 40 GB inside a Python list',
          ],
          answer:
            'Process it with PySpark / EMR / DuckDB / Polars streaming instead of loading 40 GB into pandas RAM',
          explanation:
            '`pandas` loads datasets into single-node RAM; distributed engines (PySpark) or out-of-core engines (DuckDB / Polars lazy) handle datasets larger than RAM.',
        },
        toolbox: [
          'Read Parquet/CSV, clean `NaN`s with `.fillna()`/`.dropna()`, and use vectorized filters.',
          'Avoid `iterrows()`; move to `Polars`, `DuckDB`, or `PySpark` when data exceeds single-node RAM.',
        ],
      },
    ],
  },
  {
    id: 'pyde-mod2-boto3',
    track: 'py-data',
    numberLabel: 'Module 2 (AWS boto3)',
    title: 'Automating AWS With Python (`boto3`)',
    tagline: 'Reading/writing S3, triggering Glue jobs, and fetching Secrets Manager safely',
    summary:
      'Use boto3 (the official AWS SDK for Python) to upload/download S3 objects, paginate large bucket listings, trigger Glue ETL jobs, and fetch database passwords from Secrets Manager.',
    topics: [
      {
        id: 'pyde-boto3-s3-secrets',
        title: 'AWS `boto3` Step-by-Step: S3, Pagination, Glue Triggers & Secrets Manager',
        subtitle: 'Controlling AWS cloud services directly from Python scripts and Lambda',
        readTimeMinutes: 8,
        storyHook:
          'Clicking "Upload" in the AWS S3 Console works for 1 file—not for 10,000 nightly pipeline files! **`boto3`** lets your Python scripts talk directly to S3, Glue, DynamoDB, SQS, and Secrets Manager using IAM Roles (zero hardcoded passwords!).',
        sections: [
          {
            heading: 'Essential `boto3` Patterns for CloudOps & Data Engineers',
            body: [
              '• **Client vs. Resource:** `boto3.client("s3")` gives 1-to-1 access to every AWS API; **Paginators** (`client.get_paginator("list_objects_v2")`) automatically loop past the 1,000-object-per-call AWS limit!',
              '• **Never Hardcode Credentials:** On EC2, Lambda, Glue, or ECS, `boto3.client(...)` automatically uses the attached **IAM Role**—no `aws_access_key_id` in code!',
              '• **Secrets Manager:** Fetch DB passwords dynamically at runtime instead of committing `.env` files.',
            ],
            codeBlocks: [
              {
                title: 'Production boto3 Pattern: S3 Upload + Paginator + Secrets Manager',
                language: 'python',
                code: `import json
import boto3

s3 = boto3.client("s3")
secrets = boto3.client("secretsmanager")

# 1) Upload a processed file to S3 Bronze/Silver zone
s3.upload_file("daily_sales.parquet", "cloudopssolution-silver", "sales/dt=2026-12-06/data.parquet")

# 2) List ALL objects safely using a Paginator (handles > 1,000 keys!)
paginator = s3.get_paginator("list_objects_v2")
for page in paginator.paginate(Bucket="cloudopssolution-silver", Prefix="sales/"):
    for obj in page.get("Contents", []):
        print(obj["Key"], obj["Size"])

# 3) Fetch DB credentials securely at runtime
secret_val = secrets.get_secret_value(SecretId="prod/redshift/creds")
db_creds = json.loads(secret_val["SecretString"])`,
                explanation:
                  'Using `get_paginator("list_objects_v2")` prevents a classic bug where `list_objects_v2()` silently stops after the first 1,000 S3 files!',
              },
            ],
          },
        ],
        dumbQuestions: [
          {
            q: 'Why did my `s3.list_objects_v2()` script miss half of my S3 files?',
            a: 'AWS caps a single `list_objects_v2` response at **1,000 objects**! Always use `s3.get_paginator("list_objects_v2")` so `boto3` fetches every page automatically.',
          },
        ],
        exercise: {
          prompt:
            'Your S3 bucket has 25,000 Parquet files, and `s3.list_objects_v2()` only returned 1,000 of them. What is the cleanest `boto3` fix?',
          options: [
            'Use s3.get_paginator("list_objects_v2") to iterate over all pages',
            'Switch from S3 to EC2 local disk',
            'Pass MaxKeys=1000000',
            'Hardcode AWS root keys in the script',
          ],
          answer: 'Use s3.get_paginator("list_objects_v2") to iterate over all pages',
          explanation:
            '`s3.get_paginator("list_objects_v2")` handles `ContinuationToken` pagination automatically across all 25,000 keys.',
        },
        toolbox: [
          'Let `boto3` pick up temporary credentials from IAM Roles—never hardcode access keys.',
          'Always use `get_paginator()` when listing S3 objects or DynamoDB/Glue items.',
          'Fetch DB passwords at runtime via `secretsmanager`.',
        ],
      },
    ],
  },
  {
    id: 'pyde-mod3-apis',
    track: 'py-data',
    numberLabel: 'Module 3 (APIs & Ingestion)',
    title: 'REST APIs: Ingesting With `requests` & Serving With `FastAPI`',
    tagline: 'Pagination, retry backoff, timeouts, and modern typed APIs',
    summary:
      'Ingest external REST APIs reliably using requests (timeouts, pagination, exponential backoff) and build fast, auto-documented Python APIs with FastAPI.',
    topics: [
      {
        id: 'pyde-requests-fastapi',
        title: 'API Ingestion (`requests`) & High-Speed Services (`FastAPI`)',
        subtitle: 'Never hang on a dead API—and ship Swagger-documented endpoints in 10 lines',
        readTimeMinutes: 8,
        storyHook:
          'Calling `requests.get(url)` without a `timeout=` can hang your entire Airflow worker forever if an external server stalls! And when you need to expose your own data service, **`FastAPI`** validates JSON inputs automatically and generates interactive `/docs` out of the box.',
        sections: [
          {
            heading: '1. Defensive API Ingestion (`timeout` + `raise_for_status` + Retries)',
            body: [
              '• Always pass `timeout=10` so stalled HTTP calls fail fast instead of hanging indefinitely.',
              '• Call `resp.raise_for_status()` to catch `4xx`/`5xx` errors immediately instead of trying to parse an HTML error page as JSON.',
              '• Handle `429 Too Many Requests` / `503` using exponential backoff (`urllib3.util.retry.Retry`).',
            ],
          },
          {
            heading: '2. Building a Typed API With `FastAPI`',
            body: [
              '• Uses standard Python type hints (`item_id: int`, `OrderPayload`) to validate requests automatically and generate live **OpenAPI / Swagger UI** at `/docs`!',
            ],
            codeBlocks: [
              {
                title: 'FastAPI Service Endpoint (With Pydantic Validation)',
                language: 'python',
                code: `from fastapi import FastAPI
from pydantic import BaseModel

app = FastAPI(title="CloudOps Data API")

class OrderEvent(BaseModel):
    order_id: int
    customer_email: str
    amount: float

@app.get("/health")
def health():
    return {"status": "ok"}

@app.post("/orders")
def ingest_order(order: OrderEvent):
    return {"accepted": True, "order_id": order.order_id, "amount": order.amount}`,
                explanation:
                  'Run with `uvicorn main:app --host 0.0.0.0 --port 8000` and open `/docs` for instant interactive testing!',
              },
            ],
          },
        ],
        dumbQuestions: [
          {
            q: 'Flask vs. FastAPI—when should I use each?',
            a: 'Use **Flask** for simple server-rendered HTML webapps (Jinja2 templates) or lightweight microservices. Use **FastAPI** for modern JSON APIs, ML/data microservices, async I/O, and automatic input validation + `/docs`.',
          },
        ],
        exercise: {
          prompt:
            'Why should every production `requests.get(url)` call include `timeout=10` (or similar)?',
          options: [
            'So a hanging remote server cannot block your Python worker thread indefinitely',
            'Because Python raises a SyntaxError without timeout',
            'To bypass HTTPS TLS verification',
            'To double the download speed',
          ],
          answer: 'So a hanging remote server cannot block your Python worker thread indefinitely',
          explanation:
            'By default `requests` has **no timeout** (`timeout=None`), meaning a frozen TCP socket can hang your ETL job forever.',
        },
        toolbox: [
          'Always set `timeout=` and `resp.raise_for_status()` when calling external APIs.',
          '`FastAPI` + `Pydantic` gives type validation, high async speed, and automatic `/docs`.',
        ],
      },
    ],
  },
  {
    id: 'pyde-mod4-testing',
    track: 'py-data',
    numberLabel: 'Module 4 (Quality & Testing)',
    title: 'Data Validation (`Pydantic`) & Automated Testing (`pytest`)',
    tagline: 'Catching bad schemas and bugs BEFORE they reach production',
    summary:
      'Validate messy JSON/records with Pydantic and write clean automated unit tests with pytest and fixtures.',
    topics: [
      {
        id: 'pyde-pydantic-pytest',
        title: 'Testing & Data Quality With `pytest` & `Pydantic`',
        subtitle: 'Shipping reliable Python ETL code in CI/CD',
        readTimeMinutes: 7,
        storyHook:
          'Imagine deploying a tiny refactor to your tax-calculation function on Friday afternoon—and silently undercharging 10,000 orders all weekend! Writing 5 lines of **`pytest`** unit tests catches that bug in 0.2 seconds before your code ever merges.',
        sections: [
          {
            heading: 'Writing Clean `pytest` Unit Tests',
            body: [
              '• Name test files `test_*.py` and test functions `def test_*():` using plain Python `assert` statements.',
              '• Use `@pytest.mark.parametrize` to test multiple edge cases (`0`, negative, valid) cleanly without duplicating test functions.',
              '• Run `pytest -v` locally and inside GitHub Actions CI on every Pull Request.',
            ],
            codeBlocks: [
              {
                title: 'Runnable Demo: Testing an ETL Normalization Helper (Python 3)',
                language: 'python',
                code: `def normalize_email(raw: str) -> str:
    cleaned = raw.strip().lower()
    if "@" not in cleaned:
        raise ValueError(f"Invalid email: {raw!r}")
    return cleaned

# Clean unit assertions (same style pytest runs!)
assert normalize_email("  Alice@CloudOpsSolution.Site ") == "alice@cloudopssolution.site"

try:
    normalize_email("not-an-email")
    assert False, "Expected ValueError"
except ValueError as err:
    print("Caught bad record as expected:", err)

print("All ETL unit checks passed!")`,
                explanation:
                  'In `pytest`, `assert normalize_email(...) == ...` and `with pytest.raises(ValueError):` run automatically across your entire `tests/` folder!',
                runnable: true,
                expectedOutput:
                  "Caught bad record as expected: Invalid email: 'not-an-email'\nAll ETL unit checks passed!",
              },
            ],
          },
        ],
        dumbQuestions: [
          {
            q: 'Do I need a live AWS or MySQL server to run `pytest` in CI?',
            a: 'No! Test pure transformation logic directly with sample dicts/DataFrames, and use `unittest.mock` or `moto` (for AWS S3/DynamoDB mocking) so tests run in milliseconds offline.',
          },
        ],
        exercise: {
          prompt:
            'In `pytest`, how should you name your test files and test functions so `pytest` discovers them automatically?',
          options: [
            'Files named test_*.py and functions named test_*()',
            'Files named main_*.py and functions named run_*()',
            'Files named *.txt and classes named Print*',
            'Any file inside node_modules/',
          ],
          answer: 'Files named test_*.py and functions named test_*()',
          explanation:
            'By convention, `pytest` discovers `test_*.py` / `*_test.py` files and `test_*` functions/methods automatically.',
        },
        toolbox: [
          'Use `Pydantic` models to validate incoming JSON/API schemas before loading.',
          'Write `pytest` unit tests (`test_*.py`) for all transforms and run them in CI/CD.',
        ],
      },
    ],
  },
];

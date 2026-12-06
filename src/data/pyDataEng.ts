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
      {
        id: 'pyde-polars-duckdb',
        title: 'Polars LazyFrames & DuckDB: 10x Faster Local Data Processing Without a Cluster',
        subtitle: 'Out-of-core, multi-core columnar analytics on your laptop or a single EC2/Lambda',
        readTimeMinutes: 9,
        storyHook:
          'You have 12 GB of Parquet logs in S3. `pandas` crashes with `MemoryError`, yet spinning up a 5-node EMR Spark cluster just to aggregate 12 GB feels like renting a semi-truck to pick up groceries! **Polars** and **DuckDB** use all your CPU cores, stream data larger than RAM, and finish in seconds on a single machine.',
        sections: [
          {
            heading: '1. Polars LazyFrame: Query Optimization + Streaming',
            body: [
              '• **Why Polars Beats pandas on Larger Files:** Built in Rust on Apache Arrow, Polars runs across **all CPU cores** automatically (pandas is mostly single-threaded) and uses **Lazy Evaluation** (`pl.scan_parquet(...)`) just like Spark!',
              '• **Predicate & Projection Pushdown:** When you chain `.filter()` and `.select()` before `.collect()`, Polars only reads the needed columns and row groups from disk/S3—saving huge RAM and I/O.',
              '• **Streaming Mode (`.collect(engine="streaming")`):** Processes datasets larger than RAM in chunks.',
            ],
            codeBlocks: [
              {
                title: 'Polars LazyFrame Pipeline (Scan -> Filter -> GroupBy -> Sink)',
                language: 'python',
                code: `import polars as pl

# Lazy scan: does NOT load the whole Parquet folder into RAM!
lazy_plan = (
    pl.scan_parquet("s3://cloudopssolution-silver/events/*.parquet")
    .filter(pl.col("status") == "completed")
    .select(["country", "user_id", "amount"])
    .group_by("country")
    .agg([
        pl.len().alias("order_count"),
        pl.col("amount").sum().alias("total_revenue"),
        pl.col("user_id").n_unique().alias("unique_buyers"),
    ])
    .sort("total_revenue", descending=True)
)

# Execute with streaming engine for low memory usage
df = lazy_plan.collect(engine="streaming")
print(df)`,
                explanation:
                  'Notice how `pl.scan_parquet()` + `.select()` + `.filter()` skips unused columns and rows before anything is materialized in memory.',
              },
            ],
          },
          {
            heading: '2. DuckDB: In-Process SQL Directly on Parquet & S3',
            body: [
              '• **What is DuckDB?** Think *"SQLite for analytics"*—an embedded, zero-server OLAP engine inside `pip install duckdb` that runs vectorized SQL directly on Parquet, CSV, JSON, and even `pandas`/`Polars` DataFrames with zero copying!',
              '• **When to Choose Which:** Use **Polars** when you love chained Python DataFrame expressions; use **DuckDB** when you want full SQL (`WINDOW`, `QUALIFY`, `ASOF JOIN`) directly over local or S3 Parquet files.',
            ],
            codeBlocks: [
              {
                title: 'Querying S3 / Local Parquet With DuckDB SQL in 6 Lines',
                language: 'python',
                code: `import duckdb

# Query Parquet directly with SQL—zero database server needed!
result = duckdb.sql("""
    SELECT
        country,
        COUNT(*) AS orders,
        ROUND(SUM(amount), 2) AS revenue
    FROM read_parquet('data/orders_*.parquet')
    WHERE amount > 0
    GROUP BY country
    ORDER BY revenue DESC
""").pl()  # Zero-copy export straight to a Polars DataFrame!

print(result)`,
                explanation:
                  'DuckDB’s `.pl()` and `.df()` return Polars or pandas DataFrames seamlessly so you can mix SQL and Python in the same script.',
              },
            ],
            callout: {
              type: 'brain-tip',
              title: 'The "Single-Node First" Rule of Modern Data Engineering',
              text: 'Before paying for a distributed Spark cluster, check if your dataset fits on one modern machine with **Polars** or **DuckDB** (often handles 1–100 GB effortlessly for pennies!).',
            },
          },
        ],
        dumbQuestions: [
          {
            q: 'What is the difference between `pl.read_parquet()` and `pl.scan_parquet()` in Polars?',
            a: '`read_parquet()` loads the whole file into an eager `DataFrame` immediately. `scan_parquet()` creates a **`LazyFrame`**, letting Polars push filters and column selections down to the file reader before `.collect()`.',
          },
        ],
        exercise: {
          prompt:
            'You need to aggregate a 25 GB Parquet dataset on an 8 GB RAM container in Python without spinning up a Spark cluster. Which approach avoids loading all 25 GB into memory at once?',
          options: [
            'Use Polars pl.scan_parquet() with .filter()/.select() and .collect(engine="streaming") or DuckDB read_parquet()',
            'Use pd.read_parquet() and loop with df.iterrows()',
            'Convert the Parquet files to Python dicts using json.load()',
            'Read the entire file with open().readlines()',
          ],
          answer:
            'Use Polars pl.scan_parquet() with .filter()/.select() and .collect(engine="streaming") or DuckDB read_parquet()',
          explanation:
            'Both Polars LazyFrames (with projection/predicate pushdown + streaming) and DuckDB execute out-of-core without loading all 25 GB into RAM.',
        },
        toolbox: [
          'Use `pl.scan_parquet()` (`LazyFrame`) for multi-core lazy optimization and streaming execution.',
          'Use **DuckDB** (`duckdb.sql(...)`) to run fast vectorized SQL directly over Parquet/CSV without a server.',
          'Keep Spark/EMR for truly multi-node (>100 GB–TB) workloads; use Polars/DuckDB for 1–100 GB.',
        ],
      },
      {
        id: 'pyde-generators-chunking-etl',
        title: 'Memory-Safe Python ETL: Generators, `yield` & Chunked CSV/Parquet Processing',
        subtitle: 'Process 20 GB files on a 512 MB Lambda or container without hitting OOMKill',
        readTimeMinutes: 9,
        storyHook:
          'You run `data = open("events.csv").readlines()` on a 12 GB file inside a 1 GB Docker container—and 3 seconds later Kubernetes kills your pod with `Exit Code 137 (OOMKilled)`. Generators and chunking fix this forever.',
        sections: [
          {
            heading: '1. Lists vs. Generators (`yield`) — The Conveyor Belt Analogy',
            body: [
              '**Real-life analogy:** A **Python `list`** tries to stack all 10 million bricks on your desk before you inspect the first one. A **Generator (`yield`)** is a **conveyor belt** that hands you one brick at a time, lets you process it, and drops it before fetching the next!',
              '• **O(1) Memory:** A generator pauses at `yield`, remembers its local variables, and produces the next item only when `next()` or a `for` loop asks for it.',
              '• **Generator Expressions:** Use parentheses `(row["id"] for row in rows)` instead of brackets `[...]` when chaining transformations so no intermediate list is ever allocated in RAM.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Watch Out: Generators Are Single-Use!',
              text: 'Once you loop over a generator, it is exhausted (empty). Never call `len(gen)` or iterate twice—if you need to count rows, increment a counter inside the single pass.',
            },
          },
          {
            heading: '2. Streaming CSVs & Chunked `pandas` / `pyarrow` Processing',
            body: [
              '• **Line-by-Line CSV Streaming:** `csv.DictReader(f)` is already a lazy iterator—combined with `yield`, you can filter and transform a 50 GB CSV using <20 MB of RAM.',
              '• **Chunked DataFrames (`chunksize=50_000`):** When you need vectorized `pandas` math, pass `chunksize=50_000` to `pd.read_csv()` and write each transformed chunk to a separate Parquet part-file (or `pyarrow.parquet.ParquetWriter`) instead of appending to one giant DataFrame in RAM.',
            ],
            codeBlocks: [
              {
                title: 'Memory-Safe Generator Pipeline + Chunked Parquet Writer',
                language: 'python',
                code: `import csv
from typing import Iterator
import pandas as pd
import pyarrow as pa
import pyarrow.parquet as pq

# 1) Pure Python generator: O(1) memory regardless of file size
def stream_valid_orders(csv_path: str) -> Iterator[dict]:
    with open(csv_path, newline="", encoding="utf-8") as f:
        for row in csv.DictReader(f):
            if float(row["amount_usd"]) > 0:
                yield {"order_id": int(row["order_id"]), "amount_usd": float(row["amount_usd"])}

# 2) Chunked pandas -> single Parquet output via PyArrow ParquetWriter
def csv_to_parquet_chunked(csv_path: str, out_parquet: str, chunksize: int = 50_000) -> None:
    writer = None
    try:
        for chunk in pd.read_csv(csv_path, chunksize=chunksize):
            clean = chunk[chunk["amount_usd"] > 0].copy()
            table = pa.Table.from_pandas(clean, preserve_index=False)
            if writer is None:
                writer = pq.ParquetWriter(out_parquet, table.schema, compression="snappy")
            writer.write_table(table)
    finally:
        if writer is not None:
            writer.close()`,
                explanation:
                  'Each 50,000-row chunk is cleaned, written as a Parquet row group via `ParquetWriter`, and garbage-collected before the next chunk loads.',
              },
            ],
          },
        ],
        dumbQuestions: [
          {
            q: 'Why not just use `pd.concat(chunks)` at the end of a `chunksize` loop?',
            a: 'Calling `pd.concat(chunks)` defeats the entire purpose of chunking—it pulls every chunk back into RAM at once! Instead, write each chunk out immediately to Parquet, S3, or a database.',
          },
        ],
        exercise: {
          prompt:
            'Your Python ETL job in a 1 GB RAM container crashes with OOMKilled when converting a 15 GB CSV to Parquet. Which pattern keeps memory flat under 200 MB?',
          options: [
            'Iterate with pd.read_csv(..., chunksize=50_000) and write each chunk incrementally via pyarrow.parquet.ParquetWriter',
            'Load all lines with open().readlines() and convert to a list of dicts',
            'Collect all chunks in a list and call pd.concat(chunks) before writing',
            'Use json.loads() on the entire file string',
          ],
          answer:
            'Iterate with pd.read_csv(..., chunksize=50_000) and write each chunk incrementally via pyarrow.parquet.ParquetWriter',
          explanation:
            'Streaming chunks directly into `ParquetWriter` writes one row group at a time without accumulating the full dataset in memory.',
        },
        toolbox: [
          'Use `yield` generators and `(x for x in ...)` expressions for O(1) memory streaming.',
          'Use `pd.read_csv(..., chunksize=50_000)` + `ParquetWriter` to convert huge CSVs to Parquet safely.',
          'Never call `pd.concat(all_chunks)` or `.readlines()` on multi-GB files.',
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
      {
        id: 'pyde-async-httpx-pagination',
        title: 'Async API Ingestion With `httpx` / `asyncio` & Rate-Limit Handling',
        subtitle: 'Fetching 5,000 API pages in seconds instead of hours—without getting banned (`429`)',
        readTimeMinutes: 9,
        storyHook:
          'Suppose you need to fetch details for 2,000 customers from a REST API, and each `requests.get()` takes 250 ms. Running them one-by-one takes **8+ minutes**! With `asyncio` + `httpx.AsyncClient` and a concurrency `Semaphore`, you can fetch 20 at a time in **25 seconds**—while politely respecting `429 Retry-After` rate limits.',
        sections: [
          {
            heading: '1. Bounded Concurrency With `httpx.AsyncClient` & `asyncio.Semaphore`',
            body: [
              '• **Why `httpx`?** It has a clean `requests`-like API *plus* full `async`/`await` support and HTTP/2 connection pooling.',
              '• **Always Use a `Semaphore`:** Firing 2,000 `asyncio.gather()` requests at once will DDoS the API (or exhaust your local sockets)! An `asyncio.Semaphore(10)` caps in-flight requests to 10 at a time.',
              '• **Respect `429 Too Many Requests`:** Read the server’s `Retry-After` header (or use exponential backoff + jitter) before retrying.',
            ],
            codeBlocks: [
              {
                title: 'Production Async Fetcher With Semaphore + 429 Backoff (`httpx`)',
                language: 'python',
                code: `import asyncio
import httpx

async def fetch_with_retry(
    client: httpx.AsyncClient,
    sem: asyncio.Semaphore,
    url: str,
    max_retries: int = 4,
) -> dict:
    async with sem:  # Limit concurrent in-flight requests
        for attempt in range(max_retries):
            resp = await client.get(url, timeout=10.0)
            if resp.status_code == 429:
                wait_sec = float(resp.headers.get("Retry-After", 2 ** attempt))
                await asyncio.sleep(wait_sec)
                continue
            resp.raise_for_status()
            return resp.json()
        raise RuntimeError(f"Exhausted retries for {url}")

async def ingest_all(ids: list[int]) -> list[dict]:
    sem = asyncio.Semaphore(10)
    async with httpx.AsyncClient() as client:
        tasks = [fetch_with_retry(client, sem, f"https://api.example.com/orders/{i}") for i in ids]
        return await asyncio.gather(*tasks)

# results = asyncio.run(ingest_all(list(range(1, 101))))`,
                explanation:
                  'Sharing a single `httpx.AsyncClient()` reuses TLS connections, while `asyncio.Semaphore(10)` keeps concurrency safe and predictable.',
              },
            ],
          },
          {
            heading: '2. Cursor vs. Offset Pagination',
            body: [
              '• **Offset Pagination (`?page=2&limit=100`):** Simple, but if new rows are inserted while you paginate, rows can shift and cause **duplicates or missed records**.',
              '• **Cursor / Keyset Pagination (`?cursor=eyJpZCI6MTAwfQ==`):** The API returns a `next_cursor` token pointing to the exact last item seen—fast, consistent, and standard in Stripe, GitHub, and Slack APIs. Always loop `while next_cursor:` until `None`!',
            ],
            callout: {
              type: 'watch-out',
              title: 'Don’t Mix Blocking `requests.get()` Inside `async def`!',
              text: 'Calling synchronous `requests.get()` or `time.sleep()` inside an `async def` function freezes the entire `asyncio` event loop. Always use `await client.get()` and `await asyncio.sleep()`.',
            },
          },
        ],
        dumbQuestions: [
          {
            q: 'Does `asyncio` make CPU-heavy pandas math faster?',
            a: 'No! `asyncio` speeds up **I/O-bound** waiting (network APIs, database queries, S3 calls) by overlapping waits on one thread. For **CPU-bound** data crunching, use `Polars`, `DuckDB`, or `multiprocessing`.',
          },
        ],
        exercise: {
          prompt:
            'You are fetching 1,500 endpoints concurrently with `httpx.AsyncClient` and `asyncio.gather()`. How do you prevent overwhelming the target API with 1,500 simultaneous connections?',
          options: [
            'Wrap requests with asyncio.Semaphore(N) and handle 429 Retry-After backoff',
            'Call time.sleep(5) inside the async function',
            'Disable SSL verification',
            'Create 1,500 separate AsyncClient instances without closing them',
          ],
          answer: 'Wrap requests with asyncio.Semaphore(N) and handle 429 Retry-After backoff',
          explanation:
            '`asyncio.Semaphore(N)` bounds concurrent in-flight requests, and `429 Retry-After` handling backs off cleanly when rate-limited.',
        },
        toolbox: [
          'Use `httpx.AsyncClient` + `asyncio.Semaphore(N)` for fast, bounded I/O concurrency.',
          'Handle `429` responses using `Retry-After` headers and exponential backoff.',
          'Prefer **cursor pagination** (`next_cursor`) over offset pagination to avoid skipped/duplicate rows.',
        ],
      },
      {
        id: 'pyde-fastapi-background-tasks',
        title: 'FastAPI Background Tasks, Dependency Injection & Production Uvicorn Workers',
        subtitle: 'Return 202 Accepted fast, share DB pools cleanly with Depends(), and scale Gunicorn + Uvicorn',
        readTimeMinutes: 9,
        storyHook:
          'Your FastAPI `/ingest` endpoint triggers a 45-second S3 + dbt job synchronously, so API Gateway times out at 29 seconds and clients retry—running the job twice! Here is how to build production-grade data APIs.',
        sections: [
          {
            heading: '1. `Depends()` Dependency Injection (Clean DB & Auth Plumbing)',
            body: [
              '**Real-life analogy:** Instead of every chef in a kitchen walking to the basement to fetch a fresh knife and wash it afterward, a **station manager (`Depends`)** hands each chef a clean knife before they cook and washes it automatically when they finish—even if they spill soup!',
              '• **Generator Dependencies (`yield`):** Using `yield` inside a dependency lets FastAPI run setup (open DB session / acquire pool connection), pass it to your route, and **guarantee cleanup** (`finally: session.close()`) after the response is sent.',
              '• **Easy Testing:** In `pytest`, `app.dependency_overrides[get_db] = mock_db` swaps out production Postgres/Snowflake in one line.',
            ],
          },
          {
            heading: '2. `BackgroundTasks` vs. Real Job Queues (When to Use Which)',
            body: [
              '• **FastAPI `BackgroundTasks`:** Great for lightweight post-response work (<30 seconds) like sending a Slack webhook, writing an audit log, or triggering an Airflow REST API call while returning `202 Accepted` immediately.',
              '• **When NOT to Use `BackgroundTasks`:** Because it runs inside the same API worker process, if the container restarts or OOMs, the task is lost! For heavy/long-running ETL (>1 min) that needs retries and dead-letter queues, push a message to **SQS / Celery / Redis** instead.',
            ],
            codeBlocks: [
              {
                title: 'FastAPI Depends() + BackgroundTasks + Production Gunicorn/Uvicorn Command',
                language: 'python',
                code: `from fastapi import FastAPI, BackgroundTasks, Depends, status
from pydantic import BaseModel

app = FastAPI()

def get_audit_logger():
    # Setup / cleanup pattern using yield
    logs = []
    try:
        yield logs
    finally:
        # Flush audit buffer after response completes
        if logs:
            print("Flushed audit:", logs)

class IngestRequest(BaseModel):
    s3_uri: str

def trigger_pipeline(s3_uri: str) -> None:
    print(f"Async trigger for {s3_uri}")

@app.post("/ingest", status_code=status.HTTP_202_ACCEPTED)
def start_ingest(
    req: IngestRequest,
    background_tasks: BackgroundTasks,
    audit: list = Depends(get_audit_logger),
):
    audit.append(req.s3_uri)
    background_tasks.add_task(trigger_pipeline, req.s3_uri)
    return {"status": "accepted", "s3_uri": req.s3_uri}`,
                explanation:
                  '`start_ingest` returns `202 Accepted` in milliseconds while `trigger_pipeline` runs right after the HTTP response is sent.',
              },
              {
                title: 'Production Multi-Worker Startup (Gunicorn + UvicornWorker)',
                language: 'bash',
                code: `# Run 4 Uvicorn async worker processes managed by Gunicorn
gunicorn app.main:app \\
  --workers 4 \\
  --worker-class uvicorn.workers.UvicornWorker \\
  --bind 0.0.0.0:8000 \\
  --timeout 60`,
                explanation:
                  'A single `uvicorn` process only uses 1 CPU core. In production VMs/ECS, use `gunicorn -k uvicorn.workers.UvicornWorker -w 4` (or scale multiple 1-worker pods in Kubernetes).',
              },
            ],
          },
        ],
        dumbQuestions: [
          {
            q: 'Should I run `gunicorn --workers 4` inside a Kubernetes Pod?',
            a: 'In Kubernetes, many teams prefer **1 Uvicorn worker per Pod** and let **Kubernetes HPA** scale the number of Pods across nodes—because 1-worker pods give cleaner CPU/memory limits and per-pod health checks. On a standalone EC2/VM, `gunicorn -k uvicorn.workers.UvicornWorker -w <cores>` is standard.',
          },
        ],
        exercise: {
          prompt:
            'Your FastAPI endpoint needs to accept a webhook, return `202 Accepted` immediately, and run a 20-minute Spark/Polars aggregation with automatic retries if the container restarts. Which architecture is right?',
          options: [
            'Enqueue a job message to SQS/Celery from the FastAPI route and process it in a separate worker',
            'Run the 20-minute aggregation synchronously inside the route handler',
            'Use FastAPI BackgroundTasks for the 20-minute job and hope the pod never restarts',
            'Call time.sleep(1200) inside Depends()',
          ],
          answer:
            'Enqueue a job message to SQS/Celery from the FastAPI route and process it in a separate worker',
          explanation:
            '`BackgroundTasks` is in-process and lost on container restart; durable queues (SQS/Celery) decouple long-running ETL with retries and DLQs.',
        },
        toolbox: [
          'Use `Depends()` with `yield` for clean DB/client setup, guaranteed teardown, and easy `pytest` mocking.',
          'Use `BackgroundTasks` for quick (<30s) fire-and-forget work; use **SQS/Celery** for long or critical ETL.',
          'Scale production FastAPI with **Gunicorn + `UvicornWorker`** (or 1-worker K8s pods + HPA).',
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
      {
        id: 'pyde-logging-pydantic-settings',
        title: 'Structured JSON Logging & `pydantic-settings` for Production Python Pipelines',
        subtitle: 'Replacing fragile `print()` and `os.getenv()` with searchable CloudWatch logs and typed config',
        readTimeMinutes: 8,
        storyHook:
          'When a 2:00 AM pipeline fails in AWS ECS or Lambda, `print("done")` gives you zero context—no timestamp, no `run_id`, and no way to filter in CloudWatch Logs Insights! Meanwhile, a missing `os.getenv("S3_BUCKET")` silently returns `None` halfway through a 30-minute job. **Structured JSON logging** and **`pydantic-settings`** catch both problems immediately.',
        sections: [
          {
            heading: '1. Fail-Fast Typed Config With `pydantic-settings`',
            body: [
              '• **Why `os.getenv()` Breaks Silently:** `os.getenv("MAX_RETRIES")` returns a `str | None`, so forgetting to set it or passing `"abc"` crashes deep inside your pipeline.',
              '• **`BaseSettings` Validates at Startup:** `pydantic-settings` automatically reads environment variables (and `.env` files locally), casts types (`int`, `bool`, `SecretStr`), and **fails immediately** on startup if a required variable is missing!',
              '• **`SecretStr` Protection:** Prevents API keys or DB passwords from accidentally appearing in `print(settings)` or tracebacks.',
            ],
            codeBlocks: [
              {
                title: 'Typed Pipeline Configuration (`config.py`)',
                language: 'python',
                code: `from pydantic import Field, SecretStr
from pydantic_settings import BaseSettings, SettingsConfigDict

class PipelineSettings(BaseSettings):
    model_config = SettingsConfigDict(env_prefix="ETL_", env_file=".env", extra="ignore")

    s3_bucket: str
    batch_size: int = Field(default=500, ge=1, le=10000)
    dry_run: bool = False
    api_token: SecretStr  # Masked as '**********' in logs!

# Validates ETL_S3_BUCKET, ETL_API_TOKEN, etc. immediately at import/startup
# settings = PipelineSettings()`,
                explanation:
                  'Using `SecretStr` guarantees your `api_token` is never leaked if you log the settings object.',
              },
            ],
          },
          {
            heading: '2. Structured JSON Logging for CloudWatch & Datadog',
            body: [
              '• **Plain `print()` vs. JSON Logs:** Cloud log tools (CloudWatch Logs Insights, Datadog, OpenSearch) parse JSON lines automatically so you can query `fields @timestamp, run_id, rows_loaded | filter level = "ERROR"`.',
              '• **Include Correlation Context:** Attach `dag_id`, `run_id`, and `s3_key` to every log record so all messages from one pipeline run can be traced together.',
            ],
            codeBlocks: [
              {
                title: 'Runnable Demo: Minimal Structured JSON Logger (Python 3)',
                language: 'python',
                code: `import json
import logging
from datetime import datetime, timezone

class JsonFormatter(logging.Formatter):
    def format(self, record: logging.LogRecord) -> str:
        payload = {
            "ts": datetime.now(timezone.utc).isoformat(),
            "level": record.levelname,
            "logger": record.name,
            "msg": record.getMessage(),
        }
        if hasattr(record, "extra_ctx"):
            payload.update(record.extra_ctx)
        return json.dumps(payload)

logger = logging.getLogger("orders_etl")
handler = logging.StreamHandler()
handler.setFormatter(JsonFormatter())
logger.addHandler(handler)
logger.setLevel(logging.INFO)

logger.info("Batch loaded", extra={"extra_ctx": {"run_id": "2026-12-06", "rows": 1420}})`,
                explanation:
                  'In larger projects, libraries like `structlog` or `python-json-logger` give you this JSON formatting and context binding out of the box.',
                runnable: true,
              },
            ],
          },
        ],
        dumbQuestions: [
          {
            q: 'Should I commit my `.env` file to Git so `pydantic-settings` can read it in production?',
            a: 'Never! `.env` is only for local development and must stay in `.gitignore`. In production (ECS, Lambda, Kubernetes), inject environment variables via IAM/Secrets Manager/task definitions—`BaseSettings` reads real OS env vars automatically even when `.env` does not exist.',
          },
        ],
        exercise: {
          prompt:
            'Why is `pydantic-settings` (`BaseSettings`) preferred over scattered `os.getenv()` calls in production Python ETL jobs?',
          options: [
            'It validates required env vars, casts types, and masks secrets at startup before the pipeline runs',
            'It automatically uploads your .env file to a public GitHub repo',
            'It replaces Python logging with print() statements',
            'It disables type checking for integers and booleans',
          ],
          answer:
            'It validates required env vars, casts types, and masks secrets at startup before the pipeline runs',
          explanation:
            '`BaseSettings` fails fast at startup if any required environment variable is missing or malformed, casts types cleanly, and supports `SecretStr` masking.',
        },
        toolbox: [
          'Use `pydantic-settings` (`BaseSettings` + `SecretStr`) to validate all config at startup.',
          'Emit **structured JSON logs** with `run_id` / `rows` context so CloudWatch and Datadog can query them.',
          'Keep `.env` out of Git and inject production secrets via AWS Secrets Manager / env vars.',
        ],
      },
    ],
  },
];

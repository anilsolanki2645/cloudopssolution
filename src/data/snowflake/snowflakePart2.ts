import type { Chapter } from '../../types/curriculum';

export const snowflakePart2Chapters: Chapter[] = [
  {
    id: 'sf-ch7-timetravel-clone',
    track: 'snowflake',
    numberLabel: 'Phase 3 · Lesson 7',
    title: 'Time Travel, Fail-Safe & Zero-Copy Cloning',
    tagline: 'Rewind accidental ByteBite deletes, avoid hidden 7-day storage traps, and spin up instant zero-cost dev clones.',
    summary:
      'Learn how Snowflake immutable micro-partitions power Time Travel (`AT`/`BEFORE`/`UNDROP`), the non-configurable 7-day Fail-Safe safety net, and metadata-only Zero-Copy Cloning for safe testing and instant backups.',
    topics: [
      {
        id: 'sf-time-travel',
        title: 'Time Travel: AT, BEFORE, UNDROP & Retention Windows',
        subtitle: 'Query historical snapshots and recover dropped ByteBite tables in seconds',
        readTimeMinutes: 9,
        storyHook:
          'At 4:58 PM on Friday, an analyst runs `UPDATE orders SET status = \'CANCELLED\'` on the ByteBite warehouse and forgets the `WHERE` clause. On a traditional database, the weekend is ruined waiting for a multi-terabyte backup restore. In Snowflake, **Time Travel** lets you query the exact table state from five minutes ago and restore it in seconds.',
        sections: [
          {
            heading: '1. How Immutable Micro-Partitions Enable Time Travel',
            body: [
              'Snowflake never overwrites data files in place. Every `INSERT`, `UPDATE`, or `DELETE` writes brand-new immutable micro-partitions and moves the table metadata pointer to them. The old micro-partitions stay intact in cloud object storage until their **Data Retention Period** expires.',
              'You control retention with `DATA_RETENTION_TIME_IN_DAYS`. Standard Edition supports **0–1 day**. Enterprise Edition and higher support **0–90 days** for permanent tables (transient and temporary tables cap at **1 day**). Setting retention at the database or schema level cascades to newly created tables automatically.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Time Travel Is a Bookmark, Not a Second Copy',
              text: 'If you update 1% of the rows in `orders`, Snowflake only preserves the old 1% of micro-partitions that changed — not a full copy of the table. However, running repeated full-table updates every hour keeps churning partitions and adds real storage cost.',
            },
          },
          {
            heading: '2. Querying Past States with AT, BEFORE & UNDROP',
            body: [
              'Snowflake gives you three selectors inside the `AT` and `BEFORE` clauses: `TIMESTAMP` (exact UTC timestamp), `OFFSET` (seconds relative to now, negative number like `-60*5`), and `STATEMENT` (a specific `QUERY_ID` from `QUERY_HISTORY`). The subtle difference matters: `AT` is **inclusive** of the named point, while `BEFORE` stops immediately prior to the named statement or timestamp.',
              'If someone accidentally runs `DROP TABLE orders`, `DROP SCHEMA`, or even `DROP DATABASE`, the `UNDROP` command instantaneously restores the object along with all grants and historical pointers — as long as it is still inside its retention window.',
            ],
            tablePreview: {
              title: 'Time Travel Retention Limits by Snowflake Edition & Table Type',
              columns: ['Table Type', 'Standard Edition', 'Enterprise / Business Critical', 'Fail-Safe After Retention'],
              rows: [
                ['Permanent Table', '0 to 1 day (default 1)', '0 to 90 days (default 1)', '7 days (non-configurable)'],
                ['Transient Table', '0 to 1 day (default 1)', '0 to 1 day (default 1)', '0 days (none)'],
                ['Temporary Table', '0 to 1 day (default 1)', '0 to 1 day (default 1)', '0 days (none)'],
              ],
              caption: 'Use transient tables for staging/ETL scratch tables that can be reloaded from cloud storage.',
            },
          },
          {
            heading: '3. Recovering ByteBite Orders with SQL',
            body: [
              'To fix a bad `UPDATE` without losing new rows inserted afterward, compare the live `orders` table against `orders BEFORE (STATEMENT => ...)` or create a recovery table from the historical snapshot and merge back only the affected rows. Always grab the offending `QUERY_ID` first from `INFORMATION_SCHEMA.QUERY_HISTORY()`.',
            ],
            codeBlocks: [
              {
                title: 'Inspect Past Data, Set Retention & UNDROP (Snowflake SQL)',
                language: 'sql',
                code: `-- 1. Set 30-day retention on a critical ByteBite permanent table (Enterprise+)
ALTER TABLE bytebite.core.orders
  SET DATA_RETENTION_TIME_IN_DAYS = 30;

-- 2. Query orders as they existed 10 minutes ago using OFFSET
SELECT order_id, status, total_amount
FROM bytebite.core.orders AT (OFFSET => -60 * 10)
WHERE order_id = 4012;

-- 3. Query exact state immediately BEFORE a bad UPDATE statement
SELECT COUNT(*) AS valid_delivered_rows
FROM bytebite.core.orders
  BEFORE (STATEMENT => '01b8f4a2-0001-9f3c-0000-1a2b3c4d5e6f')
WHERE status = 'DELIVERED';

-- 4. Restore an accidentally dropped table (and its grants) instantly
DROP TABLE bytebite.core.menu_items;
UNDROP TABLE bytebite.core.menu_items;`,
                expectedOutput: `status
------------------------------------------------------
Table MENU_ITEMS successfully restored.`,
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Which Time Travel clause returns the exact state of `bytebite.core.orders` right before a destructive `DELETE` whose query ID is `01aa-9988`?',
          options: [
            'AT (OFFSET => 01aa-9988)',
            'BEFORE (STATEMENT => \'01aa-9988\')',
            'UNDROP STATEMENT \'01aa-9988\'',
            'AS OF QUERY \'01aa-9988\'',
          ],
          answer: 'BEFORE (STATEMENT => \'01aa-9988\')',
          explanation: '`BEFORE (STATEMENT => <query_id>)` excludes the changes made by that specific statement and reads the snapshot immediately preceding it.',
        },
        toolbox: ['AT (TIMESTAMP/OFFSET/STATEMENT)', 'BEFORE (STATEMENT => ...)', 'UNDROP TABLE', 'DATA_RETENTION_TIME_IN_DAYS'],
      },
      {
        id: 'sf-fail-safe',
        title: 'Fail-Safe: 7-Day Safety Net & Hidden Storage Cost Traps',
        subtitle: 'Understand what happens after Time Travel expires on high-churn ByteBite tables',
        readTimeMinutes: 8,
        storyHook:
          'ByteBite’s data team built a nightly job that runs `TRUNCATE TABLE` and reloads a 2 TB `order_items_staging` table every hour. The table only has 1 day of Time Travel, so they assumed storage was ~2 TB. At month-end, the Snowflake storage bill showed **~14 TB** charged to Fail-Safe.',
        sections: [
          {
            heading: '1. What Fail-Safe Actually Is (and Who Controls It)',
            body: [
              '**Fail-Safe** is a **non-configurable 7-day** disaster-recovery window that begins automatically the moment a **permanent table’s** Time Travel retention period ends. You cannot query Fail-Safe with SQL, you cannot shorten it, and you cannot trigger a restore yourself — **only Snowflake Support** can recover data from Fail-Safe, and restoration can take hours to days.',
              'Its purpose is strictly catastrophic recovery (such as a severe software defect or extreme operational disaster) rather than normal developer undo. Day-to-day mistake recovery should always rely on Time Travel.',
            ],
            callout: {
              type: 'watch-out',
              title: 'The High-Churn Storage Cost Trap',
              text: 'Every time you `TRUNCATE`, `DROP`, or rewrite a **permanent** table, the replaced micro-partitions remain billed in Time Travel (0–90 days) **plus 7 full days in Fail-Safe**. For hourly staging tables or ETL scratch tables, this easily multiplies your monthly storage bill by 5× to 10×.',
            },
          },
          {
            heading: '2. Auditing Active vs Time Travel vs Fail-Safe Storage',
            body: [
              'Always monitor `SNOWFLAKE.ACCOUNT_USAGE.TABLE_STORAGE_METRICS` to see the exact breakdown between `ACTIVE_BYTES`, `TIME_TRAVEL_BYTES`, `FAILSAFE_BYTES`, and `RETAINED_FOR_CLONE_BYTES`. If a staging table shows huge `FAILSAFE_BYTES` relative to `ACTIVE_BYTES`, convert it to a **TRANSIENT** table immediately.',
            ],
            tablePreview: {
              title: 'Sample ByteBite Storage Footprint (TABLE_STORAGE_METRICS)',
              columns: ['table_name', 'table_type', 'active_gb', 'time_travel_gb', 'failsafe_gb'],
              rows: [
                ['ORDERS', 'PERMANENT', 420, 38, 95],
                ['ORDER_ITEMS_STAGING', 'PERMANENT', 120, 840, 5880],
                ['MENU_ITEMS_RAW', 'TRANSIENT', 18, 12, 0],
              ],
              caption: 'ORDER_ITEMS_STAGING pays for 5.8 TB of Fail-Safe bytes simply because it was created as PERMANENT instead of TRANSIENT.',
            },
          },
          {
            heading: '3. Fix: Use TRANSIENT Tables for Staging & ETL Layers',
            body: [
              'You cannot alter an existing permanent table into a transient table directly. Instead, create a new `TRANSIENT TABLE` with `CLONE` or `CTAS` (note: cloning a permanent table into a transient table keeps old partitions billed under the source until dropped/expired), swap them, and drop the old permanent table. Future reloads will generate **zero Fail-Safe bytes**.',
            ],
            codeBlocks: [
              {
                title: 'Audit Fail-Safe Bytes & Create Transient Staging Table (SQL)',
                language: 'sql',
                code: `-- 1. Find the biggest Fail-Safe storage offenders in ByteBite
SELECT
  table_catalog,
  table_schema,
  table_name,
  ROUND(active_bytes / POWER(1024, 3), 2) AS active_gb,
  ROUND(time_travel_bytes / POWER(1024, 3), 2) AS time_travel_gb,
  ROUND(failsafe_bytes / POWER(1024, 3), 2) AS failsafe_gb
FROM snowflake.account_usage.table_storage_metrics
WHERE deleted IS FALSE
  AND failsafe_bytes > 0
ORDER BY failsafe_bytes DESC
LIMIT 10;

-- 2. Create ETL/staging tables as TRANSIENT with 0 or 1 day retention
CREATE OR REPLACE TRANSIENT TABLE bytebite.staging.order_items_staging (
  order_item_id NUMBER,
  order_id      NUMBER,
  menu_item_id  NUMBER,
  quantity      NUMBER,
  unit_price    NUMBER(10, 2)
) DATA_RETENTION_TIME_IN_DAYS = 0;`,
                expectedOutput: `status
------------------------------------------------------------
Table ORDER_ITEMS_STAGING successfully created.`,
              },
            ],
          },
        ],
        exercise: {
          prompt: 'ByteBite has a staging table that is completely truncated and reloaded every hour from S3. How do you eliminate its 7-day Fail-Safe storage charges?',
          options: [
            'Run ALTER TABLE ... SET FAIL_SAFE_DAYS = 0',
            'Set DATA_RETENTION_TIME_IN_DAYS = 0 on the permanent table',
            'Recreate the staging table as a TRANSIENT table',
            'Ask Snowflake Support to purge Fail-Safe weekly',
          ],
          answer: 'Recreate the staging table as a TRANSIENT table',
          explanation: 'Fail-Safe is non-configurable (always 7 days) on permanent tables, even if Time Travel is set to 0. Only TRANSIENT (or TEMPORARY) tables have 0 days of Fail-Safe.',
        },
        toolbox: ['Fail-Safe (7 days)', 'CREATE TRANSIENT TABLE', 'TABLE_STORAGE_METRICS', 'FAILSAFE_BYTES'],
      },
      {
        id: 'sf-zero-copy-clone',
        title: 'Zero-Copy Cloning: Instant Dev/QA & Pre-Migration Backups',
        subtitle: 'Clone entire 50 TB ByteBite databases in seconds for $0 extra storage until data changes',
        readTimeMinutes: 9,
        visualId: 'sf-zero-copy',
        storyHook:
          'Before running a risky schema migration on ByteBite’s production `customers` and `orders` database, the team wants an exact copy in `bytebite_qa` to test end-to-end queries. Copying 50 TB in a traditional warehouse takes hours and doubles the storage bill. In Snowflake, **Zero-Copy Cloning** finishes in under 2 seconds and costs **\$0** extra.',
        sections: [
          {
            heading: '1. Metadata Pointers Instead of Physical File Copies',
            body: [
              'When you run `CREATE TABLE orders_dev CLONE orders` (or clone an entire schema or database), Snowflake does **not** copy a single byte of micro-partition data. Instead, it creates a new metadata entry pointing directly to the exact same immutable micro-partitions as the source.',
              'Both objects are immediately independent. If a developer updates 500 rows in `orders_dev`, Snowflake writes **new micro-partitions only for those changed rows** and updates `orders_dev`’s metadata pointer. Production `orders` remains completely untouched, and you only pay for the tiny delta of modified partitions.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Git Branches for Your Entire Data Warehouse',
              text: 'Think of Zero-Copy Cloning like branching a Git repo or creating a hard link: instant creation, zero duplicated storage on day one, and full copy-on-write isolation the moment either side edits a micro-partition.',
            },
          },
          {
            heading: '2. Combining Zero-Copy Cloning with Time Travel',
            body: [
              'You can clone an object **as it existed in the past** by combining `CLONE` with `AT` or `BEFORE`. This is the cleanest way to recover a corrupted table, run reproducible audits, or spin up an isolated sandbox from last night’s midnight snapshot.',
              'One subtle governance rule: cloning a database or schema does **not** automatically copy privileges (`GRANT`s) on the cloned database/schema itself (though child objects inside cloned schemas/databases do inherit their grants unless `COPY GRANTS` is specified on table-level clones).',
            ],
            tablePreview: {
              title: 'What Gets Copied in a Zero-Copy Clone',
              columns: ['Object / Property', 'Included in Clone?', 'Extra Storage Initially?'],
              rows: [
                ['Permanent / Transient Tables', 'Yes (pointers only)', '$0'],
                ['Views, UDFs, Streams (state)', 'Yes (Streams may be stale if unaligned)', '$0'],
                ['Internal Named Stages / Pipes', 'No (external stages are cloned)', 'N/A'],
                ['Child Object Grants (schema/db clone)', 'Yes (root object grants need COPY GRANTS)', '$0'],
              ],
              caption: 'Always verify grants and tasks (cloned tasks start SUSPENDED) after cloning a production schema.',
            },
          },
          {
            heading: '3. Cloning Patterns for Dev Environments & Safe Releases',
            body: [
              'Make pre-release snapshot clones a standard CI/CD step. Before deploying a major dbt model refactor or backfill, clone the target schema. If anything goes wrong, `ALTER TABLE ... SWAP WITH ...` swaps the old and new table metadata atomically with zero downtime.',
            ],
            codeBlocks: [
              {
                title: 'Zero-Copy Clone, Time-Travel Clone & Atomic SWAP (SQL)',
                language: 'sql',
                code: `-- 1. Instant full database clone for QA testing ($0 extra storage)
CREATE OR REPLACE DATABASE bytebite_qa
  CLONE bytebite;

-- 2. Clone a single table from 1 hour ago using Time Travel
CREATE OR REPLACE TABLE bytebite_qa.core.orders_snapshot
  CLONE bytebite.core.orders AT (OFFSET => -3600);

-- 3. Blue-green atomic swap after validating a rebuilt table
CREATE OR REPLACE TABLE bytebite.core.orders_v2
  CLONE bytebite.core.orders;
-- ... run schema migration & backfill on orders_v2 ...
ALTER TABLE bytebite.core.orders
  SWAP WITH bytebite.core.orders_v2;`,
                expectedOutput: `status
--------------------------------------------------
Statement executed successfully.`,
              },
            ],
          },
        ],
        exercise: {
          prompt: 'You clone a 10 TB production `orders` table to `orders_dev`. An analyst deletes 2% of the micro-partitions in `orders_dev`. How much additional storage do you immediately pay for?',
          options: [
            '10 TB (the full table is copied on first write)',
            'Only the new micro-partitions created by the write operation (not the unchanged 98%)',
            '20 TB (both active and Fail-Safe duplicate)',
            '$0 forever, even after modifications',
          ],
          answer: 'Only the new micro-partitions created by the write operation (not the unchanged 98%)',
          explanation: 'Snowflake uses copy-on-write at the micro-partition level. Unchanged micro-partitions stay shared; you only pay for newly written or retained delta partitions.',
        },
        toolbox: ['CREATE ... CLONE', 'CLONE ... AT (OFFSET)', 'ALTER TABLE ... SWAP WITH', 'COPY GRANTS'],
      },
    ],
  },
  {
    id: 'sf-ch8-pipelines',
    track: 'snowflake',
    numberLabel: 'Phase 3 · Lesson 8',
    title: 'Streams, Tasks & Dynamic Tables',
    tagline: 'Build incremental CDC pipelines, serverless DAGs, and declarative Dynamic Tables for ByteBite.',
    summary:
      'Compare Snowflake’s two modern continuous pipeline patterns: imperative **Streams + Tasks** (with `WHEN SYSTEM$STREAM_HAS_DATA`) and declarative **Dynamic Tables** powered by `TARGET_LAG`.',
    topics: [
      {
        id: 'sf-streams-cdc',
        title: 'Streams (CDC): Standard, Append-Only & Insert-Only',
        subtitle: 'Track every insert, update, and delete on ByteBite orders without scanning the whole table',
        readTimeMinutes: 10,
        storyHook:
          'Every night, ByteBite’s warehouse receives 2 million new `orders` and 150,000 status updates (`PREPARING` → `DELIVERED`). Re-aggregating the entire 500-million-row history every 15 minutes burns massive warehouse credits. A **Snowflake Stream** acts like a lightweight CDC bookmark that surfaces only the rows changed since your last commit.',
        sections: [
          {
            heading: '1. The Three Stream Types and Metadata Columns',
            body: [
              'A Stream stores **no duplicate table data** — only an offset pointing to a point in the source table’s Time Travel history. When queried, Snowflake computes the delta between the offset and now and appends three hidden metadata columns: `METADATA$ACTION` (`INSERT` or `DELETE`), `METADATA$ISUPDATE` (`TRUE` if part of an `UPDATE` pair, else `FALSE`), and `METADATA$ROW_ID` (unique immutable row identifier).',
              'Choose the right stream mode for the job: **Standard** tracks inserts, updates, and deletes (great for `MERGE` into silver/gold tables). **Append-Only** tracks only newly inserted rows (cheaper and ideal for immutable event logs). **Insert-Only** is exclusively for **External Tables** pointing to S3/ADLS/GCS.',
            ],
            tablePreview: {
              title: 'How a Standard Stream Represents DML Changes',
              columns: ['Operation on orders', 'METADATA$ACTION', 'METADATA$ISUPDATE', 'Notes'],
              rows: [
                ['INSERT new order', 'INSERT', 'FALSE', 'One row emitted'],
                ['DELETE order', 'DELETE', 'FALSE', 'One row emitted'],
                ['UPDATE status', 'DELETE + INSERT', 'TRUE', 'Pair of old row (DELETE) and new row (INSERT)'],
              ],
              caption: 'If a row is inserted and deleted before the stream is consumed, the net change cancels out and emits zero rows.',
            },
          },
          {
            heading: '2. How Offset Advancement Works (and the Stale Trap)',
            body: [
              'Simply running a `SELECT` on a stream does **not** advance its offset. The offset advances **only** when the stream is consumed inside a committed DML transaction (`INSERT`, `MERGE`, `UPDATE`, `DELETE`, or `CREATE TABLE AS`). If the DML transaction rolls back, the offset stays put — giving you reliable, transactional exactly-once processing.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Consume Streams Before Time Travel Expires!',
              text: 'If a stream goes unconsumed longer than the source table’s `DATA_RETENTION_TIME_IN_DAYS` (up to `MAX_DATA_EXTENSION_TIME_IN_DAYS`, default 14 days), the stream becomes **STALE**. Once stale, it cannot be read and must be recreated — potentially losing unconsumed CDC changes.',
            },
          },
          {
            heading: '3. Creating & Consuming a ByteBite Orders Stream',
            body: [
              'The standard CDC pattern pairs a stream with a `MERGE` statement. By filtering on `NOT (METADATA$ACTION = \'DELETE\' AND METADATA$ISUPDATE = TRUE)`, you avoid processing the redundant "before image" of updated rows during the merge.',
            ],
            codeBlocks: [
              {
                title: 'Standard Stream & Transactional MERGE (Snowflake SQL)',
                language: 'sql',
                code: `-- 1. Create a Standard CDC stream on ByteBite raw orders
CREATE OR REPLACE STREAM bytebite.raw.orders_stream
  ON TABLE bytebite.raw.orders
  APPEND_ONLY = FALSE;

-- 2. Inspect pending CDC changes (does NOT advance offset)
SELECT
  order_id,
  status,
  total_amount,
  METADATA$ACTION,
  METADATA$ISUPDATE,
  METADATA$ROW_ID
FROM bytebite.raw.orders_stream;

-- 3. Consume the stream inside a MERGE (advances offset on commit)
MERGE INTO bytebite.silver.orders_clean AS tgt
USING (
  SELECT *
  FROM bytebite.raw.orders_stream
  WHERE NOT (METADATA$ACTION = 'DELETE' AND METADATA$ISUPDATE = TRUE)
) AS src
ON tgt.order_id = src.order_id
WHEN MATCHED AND src.METADATA$ACTION = 'DELETE' THEN DELETE
WHEN MATCHED AND src.METADATA$ACTION = 'INSERT' THEN
  UPDATE SET tgt.status = src.status, tgt.total_amount = src.total_amount
WHEN NOT MATCHED AND src.METADATA$ACTION = 'INSERT' THEN
  INSERT (order_id, customer_id, restaurant_id, status, total_amount)
  VALUES (src.order_id, src.customer_id, src.restaurant_id, src.status, src.total_amount);`,
                expectedOutput: `number of rows inserted | number of rows updated
------------------------+-----------------------
1420                    | 85`,
              },
            ],
          },
        ],
        exercise: {
          prompt: 'When you run `SELECT * FROM bytebite.raw.orders_stream;` twice in a row with no other DML in between, what happens to the stream offset?',
          options: [
            'The first SELECT drains the stream so the second returns 0 rows',
            'The offset advances only after the stream is read inside a committed DML transaction',
            'The offset advances automatically every 60 seconds',
            'The stream becomes stale immediately after the first SELECT',
          ],
          answer: 'The offset advances only after the stream is read inside a committed DML transaction',
          explanation: 'A standalone SELECT on a stream never advances the offset; only consuming it inside a committed DML statement (INSERT/MERGE/UPDATE/DELETE/CTAS) advances the bookmark.',
        },
        toolbox: ['CREATE STREAM', 'METADATA$ACTION', 'METADATA$ISUPDATE', 'APPEND_ONLY = TRUE'],
      },
      {
        id: 'sf-tasks-dags',
        title: 'Tasks, DAG Chaining & Serverless Compute',
        subtitle: 'Schedule incremental ByteBite ETL only when new stream data actually arrives',
        readTimeMinutes: 9,
        storyHook:
          'Running a ByteBite `MERGE` task every 5 minutes during the quiet 2 AM–6 AM window wastes warehouse spin-up credits if zero new orders arrived. By combining **Tasks** with `WHEN SYSTEM$STREAM_HAS_DATA(...)`, Snowflake skips the warehouse completely until real CDC data lands.',
        sections: [
          {
            heading: '1. User-Managed vs Serverless Tasks',
            body: [
              'A **Task** runs a single SQL statement or stored procedure on a schedule (`USING CRON` or interval like `5 MINUTE`) or after a parent task finishes. You can attach a dedicated virtual warehouse (`WAREHOUSE = etl_wh`), or omit `WAREHOUSE` to use **Serverless Tasks** where Snowflake dynamically sizes compute per run and bills only exact per-second compute.',
              'Remember that every newly created task starts in the **`SUSPENDED`** state. You must run `ALTER TASK ... RESUME` (and for DAGs, resume child tasks **before** resuming the root task, or use `SYSTEM$TASK_DEPENDENTS_ENABLE`).',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Free Cloud-Services Check Before Waking a Warehouse',
              text: 'The `WHEN SYSTEM$STREAM_HAS_DATA(\'orders_stream\')` guard runs in the **Cloud Services layer** without booting your virtual warehouse. When no new orders exist, you pay **zero warehouse compute credits** for that skipped run.',
            },
          },
          {
            heading: '2. Building Multi-Step Task DAGs with AFTER',
            body: [
              'For multi-layer pipelines (Raw → Silver → Gold), create a **root task** with a `SCHEDULE`, and chain downstream **child tasks** using `AFTER parent_task_name` (up to 1,000 tasks in a DAG). Only the root task has a schedule; children trigger automatically when all their predecessor tasks succeed.',
            ],
            tablePreview: {
              title: 'User-Managed Warehouse Tasks vs Serverless Tasks',
              columns: ['Feature', 'User-Managed Task', 'Serverless Task'],
              rows: [
                ['Warehouse Required?', 'Yes (WAREHOUSE = ...)', 'No (omit WAREHOUSE)'],
                ['Minimum Billing', '60-sec warehouse boot min', 'Per-second compute, no idle waste'],
                ['Best For', 'Heavy predictable merges', 'Frequent small/spiky CDC jobs'],
              ],
              caption: 'Serverless tasks accept USER_TASK_MANAGED_INITIAL_WAREHOUSE_SIZE to hint the starting size.',
            },
          },
          {
            heading: '3. Deploying a ByteBite Task DAG',
            body: [
              'Below is a clean two-step serverless DAG: the root task merges `orders_stream` into Silver only when data arrives, and the child task refreshes the Gold daily restaurant revenue summary immediately after.',
            ],
            codeBlocks: [
              {
                title: 'Serverless Task DAG with SYSTEM$STREAM_HAS_DATA (SQL)',
                language: 'sql',
                code: `-- Root Task: scheduled every 5 minutes (Serverless)
CREATE OR REPLACE TASK bytebite.ops.task_merge_orders
  SCHEDULE = 'USING CRON */5 * * * * UTC'
  USER_TASK_MANAGED_INITIAL_WAREHOUSE_SIZE = 'XSMALL'
WHEN
  SYSTEM$STREAM_HAS_DATA('bytebite.raw.orders_stream')
AS
  MERGE INTO bytebite.silver.orders_clean AS tgt
  USING bytebite.raw.orders_stream AS src
  ON tgt.order_id = src.order_id
  WHEN MATCHED AND src.METADATA$ACTION = 'INSERT' THEN
    UPDATE SET tgt.status = src.status, tgt.total_amount = src.total_amount
  WHEN NOT MATCHED AND src.METADATA$ACTION = 'INSERT' THEN
    INSERT (order_id, restaurant_id, status, total_amount)
    VALUES (src.order_id, src.restaurant_id, src.status, src.total_amount);

-- Child Task: runs automatically AFTER root succeeds
CREATE OR REPLACE TASK bytebite.ops.task_refresh_gold_revenue
  USER_TASK_MANAGED_INITIAL_WAREHOUSE_SIZE = 'XSMALL'
  AFTER bytebite.ops.task_merge_orders
AS
  CALL bytebite.ops.sp_rebuild_restaurant_daily_revenue();

-- Resume child first, then root (or use SYSTEM$TASK_DEPENDENTS_ENABLE)
ALTER TASK bytebite.ops.task_refresh_gold_revenue RESUME;
ALTER TASK bytebite.ops.task_merge_orders RESUME;`,
                expectedOutput: `status
------------------------------------------------------
Statement executed successfully.`,
              },
            ],
          },
        ],
        exercise: {
          prompt: 'When enabling a newly created Snowflake Task DAG (1 root + 3 child tasks), in what order must you resume them?',
          options: [
            'Root task first, then children automatically start',
            'Children tasks first, then the root task last',
            'Tasks start automatically upon CREATE TASK',
            'Only the final leaf task needs RESUME',
          ],
          answer: 'Children tasks first, then the root task last',
          explanation: 'Snowflake requires child tasks to be resumed before resuming the root task (or you can call `SELECT SYSTEM$TASK_DEPENDENTS_ENABLE(\'root_task\')` to enable the entire DAG).',
        },
        toolbox: ['CREATE TASK', 'USING CRON', 'SYSTEM$STREAM_HAS_DATA', 'AFTER parent_task'],
      },
      {
        id: 'sf-dynamic-tables',
        title: 'Dynamic Tables: Declarative Continuous Pipelines',
        subtitle: 'Replace fragile Streams + Tasks boilerplate with a single TARGET_LAG SQL query',
        readTimeMinutes: 9,
        storyHook:
          'ByteBite’s analytics engineers spent weeks wiring up Streams, `MERGE` SQL, error handling, and Task DAGs just to keep a live restaurant KPI table fresh within 15 minutes. With **Dynamic Tables**, you declare **what** the table should look like with a plain `SELECT` query and set `TARGET_LAG = \'15 minutes\'` — Snowflake automates the entire incremental pipeline.',
        sections: [
          {
            heading: '1. Declarative TARGET_LAG vs Imperative Streams + Tasks',
            body: [
              'A **Dynamic Table** materializes the result of a SQL query and automatically refreshes it in the background to meet your freshness SLA (`TARGET_LAG`). You can chain Dynamic Tables together; if a downstream table sets `TARGET_LAG = DOWNSTREAM`, it refreshes only when a consumer downstream needs fresher data.',
              'Under the hood, Snowflake’s engine analyzes your query and uses **incremental refresh** whenever supported (filters, joins, simple aggregations, projections), automatically falling back to full refresh for unsupported constructs (like certain volatile UDFs).',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Think of Dynamic Tables as dbt Incremental Models Built Into the Engine',
              text: 'You never write a `CREATE STREAM`, never write a `MERGE` statement, and never schedule a `TASK`. Snowflake handles dependency ordering, change tracking, and incremental updates natively.',
            },
          },
          {
            heading: '2. When to Pick Dynamic Tables vs Streams + Tasks',
            body: [
              'Choose **Dynamic Tables** when your pipeline is pure SQL transformations (joins, aggregations, cleansing) and you care about a simple freshness SLA. Stick with **Streams + Tasks** when you need imperative logic (calling external APIs, conditional stored procedures, complex multi-target branching, or custom retry/alerting code).',
            ],
            tablePreview: {
              title: 'Dynamic Tables vs Streams + Tasks Decision Matrix',
              columns: ['Dimension', 'Dynamic Tables', 'Streams + Tasks'],
              rows: [
                ['Programming Style', 'Declarative (SELECT + TARGET_LAG)', 'Imperative (MERGE + CRON + DAG)'],
                ['Maintenance Overhead', 'Very Low', 'Medium–High'],
                ['Custom Stored Procs / Alerts', 'Not supported', 'Fully supported'],
                ['Incremental Refresh', 'Automatic where supported', 'Manual MERGE logic'],
              ],
              caption: 'Many production teams mix both: Dynamic Tables for SQL transforms and Tasks for side-effects like alerts or exports.',
            },
          },
          {
            heading: '3. Creating Chained ByteBite Dynamic Tables',
            body: [
              'Notice how clean the two-layer pipeline below is: `dt_order_enriched` joins orders and restaurants, and `dt_restaurant_hourly_kpis` aggregates on top of it with a 10-minute freshness SLA.',
            ],
            codeBlocks: [
              {
                title: 'Declarative ByteBite Dynamic Table Pipeline (Snowflake SQL)',
                language: 'sql',
                code: `-- Layer 1: Enriched orders (refreshes only as needed by downstream)
CREATE OR REPLACE DYNAMIC TABLE bytebite.silver.dt_order_enriched
  TARGET_LAG = DOWNSTREAM
  WAREHOUSE = transform_wh
  REFRESH_MODE = AUTO
AS
SELECT
  o.order_id,
  o.restaurant_id,
  r.name AS restaurant_name,
  r.city,
  o.status,
  o.total_amount,
  o.created_at
FROM bytebite.raw.orders o
JOIN bytebite.raw.restaurants r
  ON o.restaurant_id = r.restaurant_id;

-- Layer 2: Gold KPIs guaranteed within ~10 minutes of source changes
CREATE OR REPLACE DYNAMIC TABLE bytebite.gold.dt_restaurant_hourly_kpis
  TARGET_LAG = '10 minutes'
  WAREHOUSE = transform_wh
AS
SELECT
  city,
  restaurant_name,
  DATE_TRUNC('hour', created_at) AS order_hour,
  COUNT(*) AS order_count,
  ROUND(SUM(total_amount), 2) AS gross_revenue
FROM bytebite.silver.dt_order_enriched
WHERE status = 'DELIVERED'
GROUP BY 1, 2, 3;`,
                expectedOutput: `status
--------------------------------------------------------------------
Dynamic table DT_RESTAURANT_HOURLY_KPIS successfully created.`,
              },
            ],
          },
        ],
        exercise: {
          prompt: 'What does setting `TARGET_LAG = DOWNSTREAM` on an upstream ByteBite Dynamic Table do?',
          options: [
            'Disables refreshes permanently until manually triggered',
            'Refreshes the table on demand whenever downstream Dynamic Tables need fresh data to meet their own lag',
            'Forces a full table rebuild every 60 seconds',
            'Streams data directly to external consumers via Snowpipe',
          ],
          answer: 'Refreshes the table on demand whenever downstream Dynamic Tables need fresh data to meet their own lag',
          explanation: '`TARGET_LAG = DOWNSTREAM` avoids unnecessary refreshes on intermediate layers by synchronizing refreshes with downstream SLA requirements.',
        },
        toolbox: ['CREATE DYNAMIC TABLE', 'TARGET_LAG', 'TARGET_LAG = DOWNSTREAM', 'REFRESH_MODE = AUTO'],
      },
    ],
  },
  {
    id: 'sf-ch9-snowpark-udfs',
    track: 'snowflake',
    numberLabel: 'Phase 3 · Lesson 9',
    title: 'Snowpark, UDFs & Stored Procedures',
    tagline: 'Run SQL, Python, vectorized UDFs, and lazy Snowpark DataFrames right inside Snowflake compute.',
    summary:
      'Extend ByteBite’s warehouse logic beyond plain SQL using scalar/table/vectorized UDFs, Snowflake Scripting & Python Stored Procedures (`CALLER` vs `OWNER`), and pushdown **Snowpark Python** DataFrames.',
    topics: [
      {
        id: 'sf-sql-python-udfs',
        title: 'Scalar, Table (UDTF) & Vectorized Python UDFs',
        subtitle: 'Embed reusable business rules and fast batch Python directly inside SQL queries',
        readTimeMinutes: 9,
        storyHook:
          'ByteBite calculates dynamic delivery fees across 12 cities using haversine distance, peak-hour multipliers, and coupon caps. Copy-pasting that formula across 40 BI dashboards guarantees drift. Packaging it once as a **Snowflake UDF** — or a **vectorized Python UDF** for millions of rows — keeps the logic centralized and fast.',
        sections: [
          {
            heading: '1. Scalar UDFs vs Table UDFs (UDTFs)',
            body: [
              'A **Scalar UDF** takes one row of input values and returns a single scalar value (like a fee or sentiment score). You can write it in **SQL**, **Python**, **Java**, **Scala**, or **JavaScript**. A **User-Defined Table Function (UDTF)** returns zero, one, or many rows per input row — perfect for exploding nested arrays or generating date ranges.',
              'Whenever pure SQL expressions can solve the problem, prefer a **SQL UDF**: Snowflake’s optimizer can inline SQL UDFs natively without spinning up a Python sandbox process.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Vectorize Python UDFs for 10× Speed',
              text: 'A standard Python UDF invokes your function **row by row**. Adding `@vectorized(input=pd.DataFrame)` passes batches of rows as a **pandas DataFrame/Series** using Apache Arrow, slashing serialization overhead on large ByteBite tables.',
            },
          },
          {
            heading: '2. Comparing UDF Execution Options',
            body: [
              'Use `PACKAGES = (\'pandas\', \'numpy\')` directly in `CREATE FUNCTION` to pull approved libraries from Snowflake’s integrated Anaconda channel — zero Docker images or pip installs needed.',
            ],
            tablePreview: {
              title: 'Choosing the Right UDF Type in Snowflake',
              columns: ['Type', 'Returns', 'Performance Profile', 'Best ByteBite Use Case'],
              rows: [
                ['SQL Scalar UDF', '1 value per row', 'Fastest (inlined by optimizer)', 'Standard fee / tax / SLA formulas'],
                ['Python Scalar UDF', '1 value per row', 'Good for small/medium data', 'Complex regex, custom parsing'],
                ['Vectorized Python UDF', 'Batch Series', 'Very fast on millions of rows', 'Scoring, pricing, ML inference'],
                ['UDTF (Table Function)', '0..N rows per input', 'Depends on fan-out size', 'Split cart items, time-slot expansion'],
              ],
              caption: 'Always benchmark vectorized Python UDFs against pure SQL before deploying to hot BI queries.',
            },
          },
          {
            heading: '3. Writing SQL & Vectorized Python UDFs',
            body: [
              'Below is a pure SQL scalar UDF for ByteBite delivery ETA estimation and a vectorized Python UDF using pandas to batch-compute discounted order totals.',
            ],
            codeBlocks: [
              {
                title: 'SQL Scalar UDF & Vectorized Python UDF (Snowflake SQL)',
                language: 'sql',
                code: `-- 1. Pure SQL Scalar UDF (inlined by Snowflake optimizer)
CREATE OR REPLACE FUNCTION bytebite.core.calc_delivery_fee(distance_km FLOAT, is_peak BOOLEAN)
RETURNS NUMBER(10, 2)
AS
$$
  ROUND(2.50 + (distance_km * 0.85) * IFF(is_peak, 1.35, 1.00), 2)
$$;

-- 2. Vectorized Python UDF (receives pandas Series batches via Arrow)
CREATE OR REPLACE FUNCTION bytebite.core.apply_loyalty_discount(
  amount FLOAT,
  tier STRING
)
RETURNS FLOAT
LANGUAGE PYTHON
RUNTIME_VERSION = '3.11'
PACKAGES = ('pandas')
HANDLER = 'discount_batch'
AS
$$
import pandas as pd
from _snowflake import vectorized

@vectorized(input=pd.DataFrame, max_batch_size=10000)
def discount_batch(df):
    rates = df[1].map({'GOLD': 0.15, 'SILVER': 0.08}).fillna(0.0)
    return (df[0] * (1.0 - rates)).round(2)
$$;

-- Test both inside a single query
SELECT
  order_id,
  bytebite.core.calc_delivery_fee(4.2, TRUE) AS delivery_fee,
  bytebite.core.apply_loyalty_discount(total_amount, 'GOLD') AS net_amount
FROM bytebite.core.orders
LIMIT 3;`,
                expectedOutput: `order_id | delivery_fee | net_amount
---------+--------------+-----------
4010     | 7.32         | 38.25
4011     | 7.32         | 22.95
4012     | 7.32         | 51.00`,
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Why should you add `@vectorized(input=pd.DataFrame)` to a Python UDF that scores 50 million ByteBite orders?',
          options: [
            'It allows the UDF to bypass RBAC security checks',
            'It processes batches of rows at once using pandas/Arrow instead of row-by-row calls',
            'It automatically converts Python into a Materialized View',
            'It stores results in the 24-hour Result Cache permanently',
          ],
          answer: 'It processes batches of rows at once using pandas/Arrow instead of row-by-row calls',
          explanation: 'Vectorized Python UDFs reduce per-row Python interpreter and serialization overhead by operating on columnar Arrow/pandas batches.',
        },
        toolbox: ['CREATE FUNCTION', 'UDTF', '@vectorized(input=pd.DataFrame)', 'RUNTIME_VERSION = \'3.11\''],
      },
      {
        id: 'sf-stored-procedures',
        title: 'Stored Procedures: Snowflake Scripting & EXECUTE AS',
        subtitle: 'Automate multi-step DDL/DML workflows safely with CALLER vs OWNER privileges',
        readTimeMinutes: 9,
        storyHook:
          'Unlike UDFs (which return values inside a `SELECT` and cannot modify tables), **Stored Procedures** are built for **side effects**: creating tables, swapping schemas, logging audit rows, and looping through cities to archive stale ByteBite orders. Getting `EXECUTE AS OWNER` vs `EXECUTE AS CALLER` right is one of the most common security decisions in Snowflake.',
        sections: [
          {
            heading: '1. EXECUTE AS OWNER vs EXECUTE AS CALLER',
            body: [
              '**`EXECUTE AS OWNER`** (the default) runs with the privileges of the **role that created the procedure**. This lets you give a junior analyst `USAGE` on the procedure so they can safely archive old orders without ever granting them raw `DELETE` rights on the production `orders` table.',
              '**`EXECUTE AS CALLER`** runs with the privileges of the **user calling the procedure**. It can see the caller’s active database/schema context, read session variables, and obey the caller’s exact RBAC grants — ideal for admin utilities and dynamic schema maintenance tools.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Owner’s Rights Restrictions',
              text: 'Procedures running `EXECUTE AS OWNER` cannot read or modify session parameters, caller-specific `TEMP` tables, or `SHOW`/`DESCRIBE` commands that depend on caller context. If your proc needs `USE ROLE` or inspects `CURRENT_USER()`, use `EXECUTE AS CALLER`.',
            },
          },
          {
            heading: '2. Snowflake Scripting vs Python Stored Procedures',
            body: [
              '**Snowflake Scripting** (SQL procedural language using `BEGIN ... END`, `IF/ELSE`, `FOR`, `RESULTSET`, `EXCEPTION`) is best for orchestration, DDL, and SQL loops. **Python Stored Procedures** (powered by Snowpark `Session`) shine when you need structured logging, JSON API parsing, DataFrame transforms, or dynamic SQL generation in Python.',
            ],
            tablePreview: {
              title: 'EXECUTE AS OWNER vs EXECUTE AS CALLER',
              columns: ['Property', 'EXECUTE AS OWNER (Default)', 'EXECUTE AS CALLER'],
              rows: [
                ['Effective Role', 'Procedure owner role', 'Invoking user role'],
                ['Can Restrict Table Access?', 'Yes (encapsulates DML)', 'No (caller needs direct grants)'],
                ['Access Session Variables?', 'Limited', 'Full access'],
                ['Best ByteBite Pattern', 'Controlled archive/purge job', 'DBA utility / dynamic report'],
              ],
              caption: 'Always follow least privilege: grant USAGE on the procedure, not raw write access on the table.',
            },
          },
          {
            heading: '3. Writing a Safe Archival Stored Procedure',
            body: [
              'This Snowflake Scripting procedure safely moves cancelled ByteBite orders older than `days_old` into an archive table and returns a summary message using `EXECUTE AS OWNER`.',
            ],
            codeBlocks: [
              {
                title: 'Snowflake Scripting Stored Procedure (SQL)',
                language: 'sql',
                code: `CREATE OR REPLACE PROCEDURE bytebite.ops.sp_archive_cancelled_orders(days_old INT)
RETURNS VARCHAR
LANGUAGE SQL
EXECUTE AS OWNER
AS
$$
DECLARE
  archived_count INT DEFAULT 0;
BEGIN
  IF (days_old < 30) THEN
    RETURN 'ERROR: Safety guard requires days_old >= 30';
  END IF;

  INSERT INTO bytebite.archive.orders_cancelled
  SELECT *
  FROM bytebite.core.orders
  WHERE status = 'CANCELLED'
    AND created_at < DATEADD('day', -:days_old, CURRENT_TIMESTAMP());

  archived_count := SQLROWCOUNT;

  DELETE FROM bytebite.core.orders
  WHERE status = 'CANCELLED'
    AND created_at < DATEADD('day', -:days_old, CURRENT_TIMESTAMP());

  RETURN 'Archived ' || :archived_count || ' cancelled orders.';
EXCEPTION
  WHEN OTHER THEN
    RETURN 'FAILED: ' || SQLERRM;
END;
$$;

CALL bytebite.ops.sp_archive_cancelled_orders(90);`,
                expectedOutput: `sp_archive_cancelled_orders
-----------------------------------
Archived 1842 cancelled orders.`,
              },
            ],
          },
        ],
        exercise: {
          prompt: 'You want ByteBite support leads to run a procedure that deletes spam test accounts, WITHOUT granting them `DELETE` permission on `bytebite.core.customers`. Which clause should the procedure use?',
          options: [
            'EXECUTE AS CALLER',
            'EXECUTE AS OWNER',
            'EXECUTE AS ACCOUNTADMIN',
            'LANGUAGE SQL IMMUTABLE',
          ],
          answer: 'EXECUTE AS OWNER',
          explanation: 'An owner’s-rights procedure executes using the owner role’s privileges, allowing callers to run the controlled workflow with only `USAGE` on the procedure.',
        },
        toolbox: ['CREATE PROCEDURE', 'EXECUTE AS OWNER', 'EXECUTE AS CALLER', 'SQLROWCOUNT'],
      },
      {
        id: 'sf-snowpark-python',
        title: 'Snowpark Python: Lazy DataFrames & Compute Pushdown',
        subtitle: 'Write PySpark-style Python that compiles straight to Snowflake SQL inside the warehouse',
        readTimeMinutes: 10,
        storyHook:
          'Pulling 50 million ByteBite `orders` rows into a local laptop or EC2 instance with `pandas.read_sql()` crashes memory and risks leaking customer PII outside governance. **Snowpark Python** lets data engineers and ML teams write familiar DataFrame transformations in Python — while **zero rows leave Snowflake**.',
        sections: [
          {
            heading: '1. Lazy Evaluation & SQL Pushdown Architecture',
            body: [
              'When you call `.filter()`, `.join()`, or `.group_by()` on a **Snowpark DataFrame**, Python does **not** pull data or execute anything immediately. It builds a logical plan in memory. Only when you call an **action** — such as `.collect()`, `.show()`, `.count()`, or `.write.save_as_table()` — does Snowpark compile the entire chain into **optimized Snowflake SQL** and push execution directly onto your virtual warehouse.',
              'This keeps 100% of ByteBite’s RBAC, Dynamic Data Masking, and compute elasticity intact, with zero data egress costs.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Data Stays Put; Only Code Moves',
              text: 'If you have used PySpark, Snowpark feels immediately familiar — except there is no Spark cluster, no JVM tuning, and no executor OOM babysitting.',
            },
          },
          {
            heading: '2. Transformations vs Actions in Snowpark',
            body: [
              'Understanding which calls are lazy vs eager prevents accidental full-table downloads. Keep everything in Snowpark DataFrame operations as long as possible, and only call `.to_pandas()` on small aggregated results (never on raw billions-of-row fact tables).',
            ],
            tablePreview: {
              title: 'Snowpark Python: Lazy Transformations vs Eager Actions',
              columns: ['Category', 'Examples', 'Triggers Warehouse Query?'],
              rows: [
                ['Transformations (Lazy)', '.select(), .filter(), .join(), .group_by(), .with_column()', 'No (builds query plan)'],
                ['Actions (Eager)', '.show(), .collect(), .count(), .to_pandas(), .save_as_table()', 'Yes (pushes SQL to warehouse)'],
              ],
              caption: 'You can inspect the exact generated SQL anytime using df.queries[\'queries\'].',
            },
          },
          {
            heading: '3. ByteBite Feature Engineering & ML Workflow in Snowpark',
            body: [
              'This script connects using a Snowpark `Session`, computes per-customer delivery KPIs lazily, and writes the curated feature table directly back to Snowflake — ready for **Snowpark ML** or **Snowflake Model Registry**.',
            ],
            codeBlocks: [
              {
                title: 'Snowpark Python Lazy Pushdown Pipeline (Python)',
                language: 'python',
                code: `from snowflake.snowpark import Session
from snowflake.snowpark.functions import col, count, avg, sum as sf_sum, when

# Session auto-injected inside Snowflake Notebooks / Python Stored Procs
def build_customer_features(session: Session) -> str:
    orders = session.table("bytebite.core.orders")
    restaurants = session.table("bytebite.core.restaurants")

    # Lazy transformations (NO SQL executed yet!)
    enriched = (
        orders.filter(col("status") == "DELIVERED")
        .join(restaurants, orders["restaurant_id"] == restaurants["restaurant_id"])
        .select(
            orders["customer_id"],
            orders["order_id"],
            orders["total_amount"],
            restaurants["cuisine_type"],
            when(col("total_amount") >= 40, 1).otherwise(0).alias("is_high_value"),
        )
    )

    features = (
        enriched.group_by("customer_id")
        .agg(
            count("order_id").alias("total_orders"),
            sf_sum("total_amount").alias("lifetime_spend"),
            avg("is_high_value").alias("high_value_ratio"),
        )
    )

    # Action: compiles full plan to SQL and executes inside Snowflake warehouse
    features.write.mode("overwrite").save_as_table("bytebite.ml.customer_features")
    return "Saved bytebite.ml.customer_features successfully"`,
                expectedOutput: `Saved bytebite.ml.customer_features successfully`,
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Which Snowpark Python line actually triggers SQL execution on your Snowflake virtual warehouse?',
          options: [
            'df.filter(col("status") == "DELIVERED")',
            'df.group_by("customer_id").agg(count("order_id"))',
            'df.write.mode("overwrite").save_as_table("bytebite.ml.customer_features")',
            'session.table("bytebite.core.orders")',
          ],
          answer: 'df.write.mode("overwrite").save_as_table("bytebite.ml.customer_features")',
          explanation: 'Transformations (`table`, `filter`, `join`, `group_by`) are lazy. Only an action like `save_as_table`, `collect`, `show`, or `count` compiles the plan and runs SQL.',
        },
        toolbox: ['snowflake.snowpark.Session', 'Lazy DataFrames', 'SQL Pushdown', 'save_as_table()'],
      },
    ],
  },
  {
    id: 'sf-ch10-security-gov',
    track: 'snowflake',
    numberLabel: 'Phase 3 · Lesson 10',
    title: 'Security, RBAC & Governance',
    tagline: 'Lock down ByteBite PII with role hierarchies, Dynamic Data Masking, Row Access Policies, and PrivateLink.',
    summary:
      'Design least-privilege Snowflake RBAC using `USERADMIN`/`SECURITYADMIN`/`SYSADMIN`, protect customer emails and multi-tenant restaurant views with masking & row access policies, and secure networking with Horizon tagging and PrivateLink.',
    topics: [
      {
        id: 'sf-rbac-roles',
        title: 'RBAC Roles, Hierarchies & Future Grants',
        subtitle: 'Separate object ownership, user management, and ByteBite analyst access cleanly',
        readTimeMinutes: 9,
        storyHook:
          'On day one, it is tempting to give every ByteBite engineer `ACCOUNTADMIN` so "nothing breaks." Six months later, an intern accidentally drops a production schema and pauses the executive BI warehouse. Snowflake’s **Role-Based Access Control (RBAC)** stops that cleanly using layered **Access Roles** and **Functional Roles**.',
        sections: [
          {
            heading: '1. Built-In System Roles and Their Exact Jobs',
            body: [
              'Snowflake ships with five core system roles you should never mix together: **`USERADMIN`** creates users and roles. **`SECURITYADMIN`** manages grants globally (inherits `USERADMIN`). **`SYSADMIN`** creates databases, schemas, tables, and warehouses. **`PUBLIC`** is automatically granted to every user. **`ACCOUNTADMIN`** sits at the top (inherits `SYSADMIN` + `SECURITYADMIN`) for billing, account parameters, and emergency recovery — restrict it to 2–3 break-glass admins with MFA enabled.',
            ],
            tablePreview: {
              title: 'Snowflake Built-In System Roles Hierarchy',
              columns: ['System Role', 'Primary Responsibility', 'Who Should Hold It?'],
              rows: [
                ['ACCOUNTADMIN', 'Billing, account settings, resource monitors', '2–3 MFA-protected admins only'],
                ['SECURITYADMIN', 'Manage all grants & network policies', 'Security / IAM team'],
                ['USERADMIN', 'Create/drop users and custom roles', 'Identity / HR provisioning'],
                ['SYSADMIN', 'Create warehouses, DBs, schemas, tables', 'Platform / Data Infra leads'],
              ],
              caption: 'Always roll custom role hierarchies UP to SYSADMIN so platform admins retain visibility and ownership.',
            },
          },
          {
            heading: '2. Access Roles vs Functional Roles + Future Grants',
            body: [
              'Best practice uses two tiers of custom roles. **Access Roles** bundle raw object privileges (e.g., `AR_BYTEBITE_GOLD_RO` = read-only on `bytebite.gold`). **Functional Roles** match real job titles (e.g., `FR_MARKETING_ANALYST`) and inherit one or more access roles. Pair access roles with **`FUTURE GRANTS`** so every new table created tomorrow automatically inherits read permissions without manual tickets.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Never Leave Custom Databases Outside SYSADMIN',
              text: 'If `SECURITYADMIN` creates a database directly without granting ownership or rolling custom roles up to `SYSADMIN`, `SYSADMIN` cannot manage or see those objects. Always grant custom owning roles to `SYSADMIN`.',
            },
          },
          {
            heading: '3. Setting Up Least-Privilege ByteBite RBAC',
            body: [
              'Notice how `FUTURE TABLES` guarantees zero broken dashboards when dbt creates a brand-new `gold` table overnight.',
            ],
            codeBlocks: [
              {
                title: 'Access Role, Functional Role & Future Grants (Snowflake SQL)',
                language: 'sql',
                code: `USE ROLE USERADMIN;
CREATE ROLE IF NOT EXISTS ar_bytebite_gold_ro;
CREATE ROLE IF NOT EXISTS fr_marketing_analyst;

USE ROLE SECURITYADMIN;
-- Grant schema/database read privileges to the Access Role
GRANT USAGE ON DATABASE bytebite TO ROLE ar_bytebite_gold_ro;
GRANT USAGE ON SCHEMA bytebite.gold TO ROLE ar_bytebite_gold_ro;
GRANT SELECT ON ALL TABLES IN SCHEMA bytebite.gold TO ROLE ar_bytebite_gold_ro;
GRANT SELECT ON FUTURE TABLES IN SCHEMA bytebite.gold TO ROLE ar_bytebite_gold_ro;

-- Roll Access Role into Functional Role, and Functional Role into SYSADMIN
GRANT ROLE ar_bytebite_gold_ro TO ROLE fr_marketing_analyst;
GRANT ROLE fr_marketing_analyst TO ROLE sysadmin;

-- Assign Functional Role to an analyst (and a BI warehouse)
GRANT USAGE ON WAREHOUSE bi_wh TO ROLE fr_marketing_analyst;
GRANT ROLE fr_marketing_analyst TO USER anil_analyst;`,
                expectedOutput: `status
------------------------------------------------------
Statement executed successfully.`,
              },
            ],
          },
        ],
        exercise: {
          prompt: 'ByteBite deploys a new table `bytebite.gold.daily_promo_roi` tonight. Which grant ensures `ar_bytebite_gold_ro` can query it tomorrow with zero manual intervention?',
          options: [
            'GRANT SELECT ON ALL TABLES IN SCHEMA bytebite.gold TO ROLE ar_bytebite_gold_ro',
            'GRANT SELECT ON FUTURE TABLES IN SCHEMA bytebite.gold TO ROLE ar_bytebite_gold_ro',
            'GRANT OWNERSHIP ON DATABASE bytebite TO ROLE PUBLIC',
            'GRANT USAGE ON WAREHOUSE bi_wh TO ROLE ar_bytebite_gold_ro',
          ],
          answer: 'GRANT SELECT ON FUTURE TABLES IN SCHEMA bytebite.gold TO ROLE ar_bytebite_gold_ro',
          explanation: '`ALL TABLES` only covers tables that exist at the moment you run the grant; `FUTURE TABLES` automatically applies to every new table created thereafter.',
        },
        toolbox: ['ACCOUNTADMIN / SYSADMIN', 'SECURITYADMIN / USERADMIN', 'Access vs Functional Roles', 'FUTURE GRANTS'],
      },
      {
        id: 'sf-masking-row-access',
        title: 'Dynamic Data Masking & Row Access Policies',
        subtitle: 'Protect customer PII and enforce multi-tenant restaurant isolation at query time',
        readTimeMinutes: 10,
        storyHook:
          'ByteBite’s `customers` table stores emails and phone numbers needed by customer support — but marketing analysts should only see masked emails like `***@gmail.com`. Meanwhile, restaurant partners querying `orders` must **only** see rows belonging to their own `restaurant_id`. Creating duplicate sanitized views explodes maintenance; **Dynamic Data Masking** and **Row Access Policies** enforce both natively on the base table.',
        sections: [
          {
            heading: '1. Dynamic Data Masking (Column-Level PII Protection)',
            body: [
              'A **Masking Policy** is a reusable schema-level object attached to a column (like `email` or `phone`). At query time, Snowflake evaluates `CURRENT_ROLE()` (or `IS_ROLE_IN_SESSION()`) and returns either the real value or a masked/hashed version — with **zero duplicate copies** of the data.',
              'Prefer `IS_ROLE_IN_SESSION(\'FR_SUPPORT_LEAD\')` over `CURRENT_ROLE() = ...` because it respects **role hierarchy inheritance** when a user runs under a parent role.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'One Table, Many Truths Depending on Who Asks',
              text: 'Support leads see `maya@gmail.com`. Analysts see `***@gmail.com`. External BI tools query the exact same `bytebite.core.customers` table with zero code changes.',
            },
          },
          {
            heading: '2. Row Access Policies (Multi-Tenant Row Filtering)',
            body: [
              'A **Row Access Policy** attaches a boolean filter directly to a table. Whenever any user runs a `SELECT`, Snowflake silently injects the policy’s `TRUE/FALSE` predicate using a mapping table (such as `security.restaurant_role_map`). This guarantees a partner restaurant can never accidentally peek at a competitor’s orders — even if they forget the `WHERE` clause.',
            ],
            tablePreview: {
              title: 'Comparing Snowflake Fine-Grained Governance Policies',
              columns: ['Policy Type', 'Scope', 'Returns', 'Typical ByteBite Use Case'],
              rows: [
                ['Masking Policy', 'Column-level', 'Masked or raw column value', 'Hide email, phone, card last-4'],
                ['Row Access Policy', 'Row-level', 'Boolean (show/hide row)', 'Tenant isolation by restaurant_id / city'],
              ],
              caption: 'Both policies are evaluated transparently at runtime on tables and views.',
            },
          },
          {
            heading: '3. Creating & Applying Both Policies in ByteBite',
            body: [
              'Notice that you create the policy object once and attach it with `ALTER TABLE ... MODIFY COLUMN ... SET MASKING POLICY` or `ADD ROW ACCESS POLICY`.',
            ],
            codeBlocks: [
              {
                title: 'Dynamic Data Masking & Row Access Policy (Snowflake SQL)',
                language: 'sql',
                code: `-- 1. Column-Level Dynamic Data Masking Policy for customer emails
CREATE OR REPLACE MASKING POLICY bytebite.security.mp_email_mask
  AS (val STRING) RETURNS STRING ->
    CASE
      WHEN IS_ROLE_IN_SESSION('FR_SUPPORT_LEAD') THEN val
      ELSE '***@' || SPLIT_PART(val, '@', 2)
    END;

ALTER TABLE bytebite.core.customers
  MODIFY COLUMN email
  SET MASKING POLICY bytebite.security.mp_email_mask;

-- 2. Row-Level Access Policy for multi-tenant restaurant isolation
CREATE OR REPLACE ROW ACCESS POLICY bytebite.security.rap_restaurant_tenant
  AS (target_restaurant_id NUMBER) RETURNS BOOLEAN ->
    IS_ROLE_IN_SESSION('FR_INTERNAL_ANALYST')
    OR EXISTS (
      SELECT 1
      FROM bytebite.security.restaurant_role_map m
      WHERE m.role_name = CURRENT_ROLE()
        AND m.restaurant_id = target_restaurant_id
    );

ALTER TABLE bytebite.core.orders
  ADD ROW ACCESS POLICY bytebite.security.rap_restaurant_tenant
  ON (restaurant_id);`,
                expectedOutput: `status
--------------------------------------------------
Statement executed successfully.`,
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Why is `IS_ROLE_IN_SESSION(\'FR_SUPPORT_LEAD\')` usually preferred over `CURRENT_ROLE() = \'FR_SUPPORT_LEAD\'` inside a Masking Policy?',
          options: [
            'It caches the unmasked data for 24 hours',
            'It evaluates to TRUE even when the role is inherited through a higher role hierarchy',
            'It runs faster without checking metadata',
            'It bypasses Row Access Policies automatically',
          ],
          answer: 'It evaluates to TRUE even when the role is inherited through a higher role hierarchy',
          explanation: '`CURRENT_ROLE()` only matches the exact active role name, whereas `IS_ROLE_IN_SESSION()` checks the active role and all inherited child roles (plus secondary roles).',
        },
        toolbox: ['MASKING POLICY', 'ROW ACCESS POLICY', 'IS_ROLE_IN_SESSION()', 'Dynamic PII Protection'],
      },
      {
        id: 'sf-tags-network-privatelink',
        title: 'Object Tagging, Horizon Lineage & PrivateLink',
        subtitle: 'Classify sensitive ByteBite columns once and lock traffic to private cloud networks',
        readTimeMinutes: 9,
        storyHook:
          'When ByteBite grows from 5 tables to 2,000 tables, attaching masking policies column by column becomes impossible to audit. **Snowflake Horizon** solves governance at scale with **Object Tagging** (tag-based masking!) and automatic **column-level lineage**, while **Network Policies** and **PrivateLink** ensure zero data crosses the public internet.',
        sections: [
          {
            heading: '1. Object Tagging & Tag-Based Masking',
            body: [
              'A **Tag** is a key-value metadata label (e.g., `pii_level = \'HIGH\'` or `cost_center = \'MARKETING\'`) applied to databases, schemas, tables, columns, or warehouses. Two superpowers unlock immediately: **FinOps attribution** (group warehouse credits by `cost_center` tag) and **tag-based masking** (attach a masking policy directly to the `pii_level` tag so every column tagged `HIGH` is masked automatically).',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Snowflake Horizon Catalog Tracks Lineage Automatically',
              text: 'In Snowsight, open any Gold table and click **Lineage** to inspect upstream sources and downstream BI dashboards. Horizon tracks read/write and column-level lineage via `SNOWFLAKE.ACCOUNT_USAGE.ACCESS_HISTORY` with zero third-party crawlers.',
            },
          },
          {
            heading: '2. Network Policies & AWS/Azure PrivateLink',
            body: [
              'A **Network Policy** acts as an IP firewall at the Snowflake account or user level (`ALLOWED_IP_LIST` / `BLOCKED_IP_LIST`). Even if an attacker steals a password, logins from unauthorized IPs are blocked immediately.',
              'For regulated enterprises (Business Critical Edition+), **AWS PrivateLink**, **Azure Private Link**, or **GCP Private Service Connect** route all SQL, Snowpark, and JDBC/ODBC traffic strictly inside the cloud provider’s private backbone — never touching the public internet.',
            ],
            tablePreview: {
              title: 'Defense-in-Depth Layers in Snowflake',
              columns: ['Layer', 'Feature', 'What It Protects Against'],
              rows: [
                ['Network', 'Network Policies & PrivateLink', 'Public internet sniffing & unauthorized IPs'],
                ['Identity', 'SSO (SAML/Okta) + MFA + Key-Pair Auth', 'Compromised passwords / phishing'],
                ['Authorization', 'RBAC + Masking + Row Access Policies', 'Over-privileged analysts & cross-tenant leaks'],
                ['Discovery / Audit', 'Object Tags + Horizon ACCESS_HISTORY', 'Untracked PII & compliance blind spots'],
              ],
              caption: 'Combine key-pair auth (not passwords) for all automated CI/CD and Airflow/dbt service accounts.',
            },
          },
          {
            heading: '3. Tag-Based Masking & Account Network Policy SQL',
            body: [
              'Use `TAG` + `SET MASKING POLICY` to govern PII across hundreds of ByteBite columns from one central rule, then lock access to corporate egress IPs.',
            ],
            codeBlocks: [
              {
                title: 'Object Tagging, Tag-Based Masking & Network Policy (SQL)',
                language: 'sql',
                code: `-- 1. Create a governance tag and bind a masking policy to it
CREATE OR REPLACE TAG bytebite.security.pii_type
  ALLOWED_VALUES 'EMAIL', 'PHONE', 'NONE';

ALTER TAG bytebite.security.pii_type
  SET MASKING POLICY bytebite.security.mp_email_mask;

-- 2. Tag any column -> masking applies automatically!
ALTER TABLE bytebite.core.customers
  MODIFY COLUMN email
  SET TAG bytebite.security.pii_type = 'EMAIL';

-- 3. Restrict account logins to corporate VPN / NAT gateway CIDRs
CREATE OR REPLACE NETWORK POLICY bytebite_corp_net_policy
  ALLOWED_IP_LIST = ('203.0.113.0/24', '198.51.100.10/32')
  BLOCKED_IP_LIST = ();

ALTER ACCOUNT SET NETWORK_POLICY = bytebite_corp_net_policy;`,
                expectedOutput: `status
--------------------------------------------------
Statement executed successfully.`,
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Which Snowflake feature ensures that traffic between ByteBite’s AWS VPC and Snowflake stays completely off the public internet?',
          options: [
            'Network Policy ALLOWED_IP_LIST',
            'AWS PrivateLink (Business Critical Edition+)',
            'Dynamic Data Masking',
            'Object Tagging',
          ],
          answer: 'AWS PrivateLink (Business Critical Edition+)',
          explanation: 'Network Policies filter source IPs, while AWS PrivateLink (or Azure Private Link / GCP Private Service Connect) routes traffic privately across the cloud backbone without traversing the public internet.',
        },
        toolbox: ['CREATE TAG', 'Tag-Based Masking', 'ACCESS_HISTORY Lineage', 'NETWORK POLICY / PrivateLink'],
      },
    ],
  },
  {
    id: 'sf-ch11-tuning',
    track: 'snowflake',
    numberLabel: 'Phase 3 · Lesson 11',
    title: 'Performance Tuning & Query Profile',
    tagline: 'Diagnose spilling, poor pruning, and join explosions — then pick the right fix every time.',
    summary:
      'Turn slow 10-minute ByteBite queries into sub-second wins by reading **Query Profile**, choosing between **Search Optimization Service** and **Materialized Views**, and knowing when to **Scale Up vs Scale Out**.',
    topics: [
      {
        id: 'sf-query-profile',
        title: 'Reading Query Profile: Spilling, Pruning & Join Explosion',
        subtitle: 'Spot the exact bottleneck behind every slow ByteBite analytics query',
        readTimeMinutes: 10,
        storyHook:
          'A ByteBite executive dashboard suddenly slows from 4 seconds to 18 minutes. Guessing by blindly resizing the warehouse from `S` to `XL` burns 8× the credits without fixing the root cause. Opening **Query Profile** in Snowsight reveals the exact culprit in 10 seconds.',
        sections: [
          {
            heading: '1. The Four Red Flags in Query Profile',
            body: [
              'Always check the **Statistics** and **Most Expensive Nodes** panels first in Query Profile. **1) Bytes Spilled to Local / Remote Storage:** The warehouse ran out of RAM. Local spill hits SSD (slow); **remote spill** hits S3/Blob (brutal — scale up the warehouse or cut intermediate row volume). **2) Partition Pruning %:** Compare `Partitions Scanned` vs `Partitions Total`. Scanning 99% of micro-partitions on a date-filtered query means your filter breaks pruning (e.g., wrapping a column in `DATE(created_at)` or needing a clustering key).',
              '**3) Join Explosion:** If a `Join` outputs 10×–100× more rows than either input, you have a many-to-many join or missing join predicate (e.g., forgetting `AND a.tenant_id = b.tenant_id`). **4) Operator Time %:** Focus strictly on the top 1–2 operators consuming >70% of execution time.',
            ],
            tablePreview: {
              title: 'Query Profile Symptom → Fastest Fix',
              columns: ['Red Flag in Query Profile', 'Root Cause', 'Recommended Fix'],
              rows: [
                ['Bytes Spilled to Remote Storage', 'Warehouse RAM exhausted', 'Scale up warehouse (e.g., S → L) or filter earlier'],
                ['Partitions Scanned ≈ Partitions Total', 'Poor micro-partition pruning', 'Filter raw column (sargable) or cluster table'],
                ['Join Output >> Input Rows', 'Duplicate keys / missing predicate', 'Deduplicate join side or fix ON condition'],
                ['Long Queue Time (Queued Overload)', 'Too many concurrent queries', 'Enable Multi-Cluster (Scale Out)'],
              ],
              caption: 'Never tune blindly — read Query Profile before touching warehouse sizes.',
            },
          },
          {
            heading: '2. Writing Pruning-Friendly (Sargable) SQL',
            body: [
              'Snowflake automatically stores min/max metadata for every micro-partition. Wrapping a timestamp column inside a function like `YEAR(created_at) = 2026` can prevent optimal range pruning compared to a direct range filter `created_at >= \'2026-01-01\' AND created_at < \'2027-01-01\'`.',
            ],
            callout: {
              type: 'watch-out',
              title: 'SELECT * Kills Columnar Pruning',
              text: 'Snowflake stores data in columnar format inside each micro-partition. Running `SELECT *` on a 120-column `orders` table forces Snowflake to read every column from remote storage instead of just the 4 columns your query actually needs.',
            },
          },
          {
            heading: '3. Querying Execution Metrics Programmatically',
            body: [
              'You can hunt down the top spilling and full-scan queries across the entire ByteBite account using `SNOWFLAKE.ACCOUNT_USAGE.QUERY_HISTORY`.',
            ],
            codeBlocks: [
              {
                title: 'Hunt Spilling & Poorly Pruned Queries (Snowflake SQL)',
                language: 'sql',
                code: `-- Find top 10 queries with remote disk spilling in the last 7 days
SELECT
  query_id,
  user_name,
  warehouse_name,
  warehouse_size,
  ROUND(total_elapsed_time / 1000, 1) AS elapsed_sec,
  ROUND(bytes_spilled_to_local_storage / POWER(1024, 3), 2) AS local_spill_gb,
  ROUND(bytes_spilled_to_remote_storage / POWER(1024, 3), 2) AS remote_spill_gb,
  ROUND(partitions_scanned / NULLIF(partitions_total, 0) * 100, 1) AS pct_pruned_scan,
  LEFT(query_text, 80) AS query_snippet
FROM snowflake.account_usage.query_history
WHERE start_time >= DATEADD('day', -7, CURRENT_TIMESTAMP())
  AND bytes_spilled_to_remote_storage > 0
ORDER BY bytes_spilled_to_remote_storage DESC
LIMIT 10;`,
                expectedOutput: `query_id   | warehouse_size | elapsed_sec | remote_spill_gb | pct_pruned_scan
-----------+----------------+-------------+-----------------+----------------
01b8f9c1   | SMALL          | 412.6       | 84.30           | 97.4`,
              },
            ],
          },
        ],
        exercise: {
          prompt: 'In Query Profile for a ByteBite revenue query, you see `Bytes spilled to remote storage: 42 GB` on a `SMALL` warehouse. What does this indicate?',
          options: [
            'The query hit the 24-hour Result Cache successfully',
            'The warehouse ran out of memory and local SSD, spilling intermediate data to slow cloud object storage',
            'Too many users are queued behind the query',
            'The table needs an Object Tag before it can run faster',
          ],
          answer: 'The warehouse ran out of memory and local SSD, spilling intermediate data to slow cloud object storage',
          explanation: 'Remote spilling hits cloud object storage (S3/ADLS/GCS), drastically slowing execution. Reduce intermediate data volume (earlier filters/column pruning) or scale up the warehouse.',
        },
        toolbox: ['Query Profile', 'Local vs Remote Spilling', 'Partition Pruning %', 'Join Explosion'],
      },
      {
        id: 'sf-sos-mviews',
        title: 'Search Optimization Service vs Materialized Views',
        subtitle: 'Accelerate single-order point lookups and heavy pre-aggregated dashboards',
        readTimeMinutes: 9,
        storyHook:
          'ByteBite has two totally different slow workloads. Support agents look up **one specific `order_id` or `email`** inside a 10-billion-row table in under 1 second. Meanwhile, executives open a **monthly city-by-cuisine revenue summary** over 500 million rows every 5 minutes. Neither a clustering key alone nor a single feature solves both equally well.',
        sections: [
          {
            heading: '1. Search Optimization Service (SOS) for Point Lookups',
            body: [
              '**Search Optimization Service** builds an internal persistent search access path (similar to a Bloom/index structure) so Snowflake skips micro-partitions that definitely do not contain the searched value. It shines on **needle-in-a-haystack point lookups** (`WHERE order_id = 9941283`, `IN (...)`, substring `LIKE \'%@acme.com%\'`, and `VARIANT` JSON keys) without requiring you to rewrite a single query.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Point Lookups → SOS | Heavy Aggregations → Materialized View',
              text: 'If your query filters down to a **tiny handful of rows** on a high-cardinality ID/email/UUID, turn on **Search Optimization**. If your query scans **millions of rows** to compute `SUM`/`COUNT`/`AVG`, use a **Materialized View** (or Dynamic Table).',
            },
          },
          {
            heading: '2. Materialized Views for Pre-Computed Aggregations',
            body: [
              'A **Materialized View** stores pre-computed query results and refreshes them automatically using serverless background compute whenever the base table changes. Snowflake’s optimizer can even **rewrite queries automatically** to hit a matching Materialized View transparently. Key limitation: standard Materialized Views can query **only a single table** (no `JOIN`s!) — if you need pre-joined materialization, use a **Dynamic Table** instead.',
            ],
            tablePreview: {
              title: 'Clustering Key vs SOS vs Materialized View',
              columns: ['Feature', 'Best Query Pattern', 'Supports JOINs?', 'Maintenance Billing'],
              rows: [
                ['Automatic Clustering', 'Range scans (dates, regions)', 'N/A (base table)', 'Serverless background credits'],
                ['Search Optimization (SOS)', 'Point lookups (ID, email, JSON)', 'N/A (base table)', 'Serverless compute + storage'],
                ['Materialized View', 'Heavy single-table aggregations', 'No (single table only)', 'Serverless compute + storage'],
                ['Dynamic Table', 'Multi-table joins + pipelines', 'Yes!', 'Chosen warehouse credits'],
              ],
              caption: 'Enable SOS only on specific columns (`ON EQUALITY(...)`) to minimize maintenance credits.',
            },
          },
          {
            heading: '3. Enabling SOS & Creating a Materialized View',
            body: [
              'Targeting specific columns with `ADD SEARCH OPTIMIZATION ON EQUALITY(order_id)` keeps ByteBite’s background maintenance cost far lower than indexing the entire table.',
            ],
            codeBlocks: [
              {
                title: 'Targeted Search Optimization & Materialized View (SQL)',
                language: 'sql',
                code: `-- 1. Enable Search Optimization ONLY on high-cardinality lookup columns
ALTER TABLE bytebite.core.orders
  ADD SEARCH OPTIMIZATION ON EQUALITY(order_id, customer_id);

-- 2. Materialized View for fast single-table daily restaurant revenue
CREATE OR REPLACE MATERIALIZED VIEW bytebite.gold.mv_daily_orders_summary
AS
SELECT
  restaurant_id,
  DATE_TRUNC('day', created_at) AS order_day,
  COUNT(*) AS total_orders,
  SUM(total_amount) AS gross_revenue
FROM bytebite.core.orders
WHERE status = 'DELIVERED'
GROUP BY restaurant_id, DATE_TRUNC('day', created_at);

-- Check maintenance credits later with:
SHOW MATERIALIZED VIEWS IN SCHEMA bytebite.gold;`,
                expectedOutput: `status
--------------------------------------------------------------------
Materialized view MV_DAILY_ORDERS_SUMMARY successfully created.`,
              },
            ],
          },
        ],
        exercise: {
          prompt: 'ByteBite analysts need a pre-computed table that **joins** `orders`, `order_items`, and `restaurants` with a 10-minute lag. Why can’t you use a Snowflake Materialized View for this?',
          options: [
            'Materialized Views do not support GROUP BY',
            'Snowflake Materialized Views only support querying a single base table (no JOINs)',
            'Materialized Views cannot be queried by BI tools',
            'Materialized Views only work on TRANSIENT tables',
          ],
          answer: 'Snowflake Materialized Views only support querying a single base table (no JOINs)',
          explanation: 'Standard Materialized Views are restricted to a single base table. For continuous pre-computed JOINs, use a **Dynamic Table**.',
        },
        toolbox: ['ADD SEARCH OPTIMIZATION', 'ON EQUALITY(...)', 'CREATE MATERIALIZED VIEW', 'Automatic Query Rewrite'],
      },
      {
        id: 'sf-warehouse-sizing',
        title: 'Warehouse Sizing: Scale Up vs Scale Out',
        subtitle: 'Make huge queries faster with larger T-shirt sizes and kill queue waits with multi-cluster',
        readTimeMinutes: 9,
        storyHook:
          'Every Monday at 9:00 AM, 60 ByteBite managers open the Looker dashboard at once. Queries that normally take 2 seconds sit in a **queue for 4 minutes**. Making the warehouse bigger (`MEDIUM` → `XLARGE`) quadruples the bill and still barely helps the queue — because concurrency needs **Scale Out**, not **Scale Up**.',
        sections: [
          {
            heading: '1. Scale Up (Bigger Warehouse) for Query Complexity',
            body: [
              'Each T-shirt size step (`XS → S → M → L → XL → 2XL ...`) **doubles** the compute nodes, RAM, and local SSD cache **and doubles** the credits per hour. Scale **UP** when a **single large query** is slow or spilling to disk. If a 10-minute query on `M` (4 credits/hr) finishes in 5 minutes on `L` (8 credits/hr), the **total cost is identical** — you got twice the speed for free.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Golden Rule of Warehouse Scaling',
              text: '**Scale UP** (vertical: `XS → L`) when **one query is too big/slow or spilling**. **Scale OUT** (horizontal: `MAX_CLUSTER_COUNT = 5`) when **too many users are queued at once**.',
            },
          },
          {
            heading: '2. Scale Out (Multi-Cluster Warehouse) for Concurrency',
            body: [
              'A **Multi-Cluster Warehouse** (Enterprise Edition+) automatically spins up extra identical clusters when queries start queuing (`SCALING_POLICY = STANDARD` favors instant response; `ECONOMY` waits until a cluster can stay busy for ~6 minutes to save credits). When the Monday 9 AM rush fades, extra clusters shut down automatically.',
            ],
            tablePreview: {
              title: 'Scale Up vs Scale Out Quick Reference',
              columns: ['Metric / Symptom', 'Action', 'Config Parameter'],
              rows: [
                ['Single ETL merge takes 30 min / spills', 'Scale UP (larger size)', 'WAREHOUSE_SIZE = \'LARGE\''],
                ['60 BI users see Queued (Overload)', 'Scale OUT (more clusters)', 'MIN_CLUSTER_COUNT = 1, MAX_CLUSTER_COUNT = 5'],
                ['Dev idle overnight', 'Auto-Suspend aggressively', 'AUTO_SUSPEND = 60, AUTO_RESUME = TRUE'],
              ],
              caption: 'Always isolate workloads into separate warehouses (e.g., `ingest_wh`, `transform_wh`, `bi_wh`) so ETL never starves BI.',
            },
          },
          {
            heading: '3. Configuring an Auto-Scaling BI Warehouse',
            body: [
              'Keep `AUTO_SUSPEND = 60` on intermittent BI/dev warehouses and `MIN_CLUSTER_COUNT = 1` so you pay zero extra credits during off-peak hours.',
            ],
            codeBlocks: [
              {
                title: 'Multi-Cluster BI Warehouse with Auto-Suspend (Snowflake SQL)',
                language: 'sql',
                code: `-- Multi-cluster warehouse for ByteBite executive dashboards (Scale Out)
CREATE OR REPLACE WAREHOUSE bytebite_bi_wh
  WAREHOUSE_SIZE = 'MEDIUM'
  MIN_CLUSTER_COUNT = 1
  MAX_CLUSTER_COUNT = 4
  SCALING_POLICY = 'STANDARD'
  AUTO_SUSPEND = 60
  AUTO_RESUME = TRUE
  INITIALLY_SUSPENDED = TRUE
  COMMENT = 'Isolated BI warehouse: scales out 1->4 clusters during morning rush';

-- Dedicated warehouse for heavy nightly backfills (Scale Up on demand)
CREATE OR REPLACE WAREHOUSE bytebite_etl_wh
  WAREHOUSE_SIZE = 'LARGE'
  AUTO_SUSPEND = 60
  AUTO_RESUME = TRUE;`,
                expectedOutput: `status
--------------------------------------------------
Warehouse BYTEBITE_BI_WH successfully created.`,
              },
            ],
          },
        ],
        exercise: {
          prompt: 'During lunch peak, 45 ByteBite analysts run fast 2-second queries simultaneously and Query Profile shows heavy `Queued (overload)` wait time. Which change best solves this?',
          options: [
            'Scale up from SMALL to 2XLARGE (1 cluster)',
            'Enable Multi-Cluster (Scale Out) with MAX_CLUSTER_COUNT = 4',
            'Disable AUTO_RESUME',
            'Increase DATA_RETENTION_TIME_IN_DAYS to 90',
          ],
          answer: 'Enable Multi-Cluster (Scale Out) with MAX_CLUSTER_COUNT = 4',
          explanation: 'High concurrency with queuing is solved by scaling **out** (multi-cluster warehouse). Scaling up adds memory/CPU to one cluster and helps big single queries, not heavy user queuing.',
        },
        toolbox: ['Scale Up (XS → XL)', 'Scale Out (Multi-Cluster)', 'SCALING_POLICY', 'AUTO_SUSPEND = 60'],
      },
    ],
  },
  {
    id: 'sf-ch12-finops-sharing',
    track: 'snowflake',
    numberLabel: 'Phase 3 · Lesson 12',
    title: 'FinOps, Cost Control & Data Sharing',
    tagline: 'Master Snowflake credit math, enforce hard Resource Monitor caps, and share live ByteBite data with zero copying.',
    summary:
      'Control spend with accurate compute/storage/Cloud Services billing math, automate alerts and suspensions via **Resource Monitors** & `ACCOUNT_USAGE`, and unlock external value using **Secure Data Sharing**, Reader Accounts, and **Snowflake Marketplace**.',
    topics: [
      {
        id: 'sf-credits-billing',
        title: 'Credits & Billing Math: Compute, Storage & 10% Cloud Services',
        subtitle: 'Predict your exact ByteBite Snowflake bill before spinning up a warehouse',
        readTimeMinutes: 9,
        storyHook:
          'A junior engineer schedules a serverless-style script that wakes an `XLARGE` warehouse for 3 seconds every 2 minutes to run `SELECT COUNT(*)`. Because Snowflake charges a **60-second minimum** every time a warehouse resumes, 30 wakeups per hour × 60 seconds = **30 full minutes** of `XLARGE` compute billed — burning 8 credits/hour to do 90 seconds of actual work!',
        sections: [
          {
            heading: '1. Virtual Warehouse Compute Credit Math',
            body: [
              'Every Snowflake warehouse size doubles the credits consumed per full hour of uptime: `XS = 1`, `S = 2`, `M = 4`, `L = 8`, `XL = 16`, `2XL = 32`, `3XL = 64`, `4XL = 128` credits/hour. Multiply credits by your contract price (typically **\$2–\$4/credit** depending on edition and cloud).',
              'Billing rule: **60-second minimum** each time a warehouse resumes from suspended, then **per-second billing** after the first minute. Never set `AUTO_SUSPEND = 0` (disables auto-suspend completely), and avoid tiny scripts that constantly wake and stop a large warehouse.',
            ],
            tablePreview: {
              title: 'Snowflake Warehouse Credit Rates (Per Full Hour)',
              columns: ['Size', 'Credits / Hr', 'Est. Cost @ $3/credit', '60-Sec Resume Minimum'],
              rows: [
                ['XSMALL', 1, '$3.00 / hr', '0.0167 credits ($0.05)'],
                ['SMALL', 2, '$6.00 / hr', '0.0333 credits ($0.10)'],
                ['MEDIUM', 4, '$12.00 / hr', '0.0667 credits ($0.20)'],
                ['LARGE', 8, '$24.00 / hr', '0.1333 credits ($0.40)'],
                ['XLARGE', 16, '$48.00 / hr', '0.2667 credits ($0.80)'],
              ],
              caption: 'Every size up doubles both hardware resources and hourly credit burn.',
            },
          },
          {
            heading: '2. Storage & The Cloud Services 10% Free Rule',
            body: [
              '**Storage** is billed monthly per compressed TB stored (Active + Time Travel + Fail-Safe + Retained for Clones). **Cloud Services** (query optimization, metadata, RBAC, Result Cache, `SHOW` commands) are **FREE** as long as daily Cloud Services credits stay **≤ 10%** of your daily virtual warehouse compute credits. If you exceed 10% — usually caused by excessive metadata queries (`SHOW TABLES`, `INFORMATION_SCHEMA` polling) or thousands of 1-second tiny queries — you only pay for the excess above 10%.',
            ],
            callout: {
              type: 'watch-out',
              title: 'The Result Cache Is Free, Not Constant Polling',
              text: 'If a BI tool hammers `SHOW COLUMNS` or runs trivial queries against a suspended warehouse every 30 seconds, your daily Cloud Services percentage spikes above 10% and triggers an unexpected line item on the invoice.',
            },
          },
          {
            heading: '3. Calculating Exact Monthly Spend per Warehouse',
            body: [
              'Run this query against `SNOWFLAKE.ACCOUNT_USAGE.WAREHOUSE_METERING_HISTORY` to break down ByteBite’s compute vs Cloud Services credits.',
            ],
            codeBlocks: [
              {
                title: 'Audit Warehouse Compute & Cloud Services Credits (SQL)',
                language: 'sql',
                code: `-- Monthly credit breakdown & 10% Cloud Services check
SELECT
  warehouse_name,
  ROUND(SUM(credits_used_compute), 2) AS compute_credits,
  ROUND(SUM(credits_used_cloud_services), 2) AS cloud_svc_credits,
  ROUND(SUM(credits_used), 2) AS total_credits,
  ROUND(
    SUM(credits_used_cloud_services) / NULLIF(SUM(credits_used_compute), 0) * 100,
    1
  ) AS cloud_svc_pct
FROM snowflake.account_usage.warehouse_metering_history
WHERE start_time >= DATE_TRUNC('month', CURRENT_TIMESTAMP())
GROUP BY warehouse_name
ORDER BY total_credits DESC;`,
                expectedOutput: `warehouse_name | compute_credits | cloud_svc_credits | total_credits | cloud_svc_pct
---------------+-----------------+-------------------+---------------+--------------
BYTEBITE_BI_WH | 184.20          | 11.40             | 195.60        | 6.2
BYTEBITE_ETL   | 96.50           | 4.10              | 100.60        | 4.2`,
              },
            ],
          },
        ],
        exercise: {
          prompt: 'ByteBite resumes a `LARGE` warehouse (8 credits/hr), runs a 12-second query, and suspends immediately. How many credits are billed for that single run?',
          options: [
            '12/3600 × 8 = 0.027 credits',
            '60/3600 × 8 = 0.133 credits (60-second minimum)',
            '8.0 credits (1-hour minimum)',
            '0 credits because it ran under 30 seconds',
          ],
          answer: '60/3600 × 8 = 0.133 credits (60-second minimum)',
          explanation: 'Snowflake bills a **60-second minimum** every time a warehouse resumes from suspended, then bills per second after the first minute.',
        },
        toolbox: ['Credit Math (XS=1..XL=16)', '60-sec min + per-sec', '10% Cloud Services Rule', 'WAREHOUSE_METERING_HISTORY'],
      },
      {
        id: 'sf-resource-monitors',
        title: 'Resource Monitors: Credit Quotas & Guardrails',
        subtitle: 'Stop runaway ByteBite queries automatically before they blow the monthly budget',
        readTimeMinutes: 8,
        storyHook:
          'On a Saturday morning, an experimental Snowpark script gets stuck in a retry loop spinning a `2XLARGE` warehouse continuously. Without a **Resource Monitor**, nobody notices until Monday morning — after **\$4,500** in surprise compute credits vanished overnight.',
        sections: [
          {
            heading: '1. The Three Resource Monitor Actions',
            body: [
              'A **Resource Monitor** tracks virtual warehouse credit usage against a `CREDIT_QUOTA` (daily, weekly, monthly, or custom cycle) and triggers automated actions at percentage thresholds: **`NOTIFY`** sends email/UI alerts to admins without interrupting work. **`SUSPEND`** stops new queries and lets currently running queries finish cleanly before suspending. **`SUSPEND_IMMEDIATE`** aborts all running queries instantly and locks the warehouse until reset.',
              'You can attach a Resource Monitor at the **Account** level (caps total warehouse spend) or directly to one or more **Warehouses** (best practice: separate caps for `dev_wh`, `bi_wh`, and `etl_wh`).',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Always Layer 75% → 95% → 100% Thresholds',
              text: 'Use `75% DO NOTIFY` as an early warning, `95% DO SUSPEND` to halt new queries gracefully, and `100% DO SUSPEND_IMMEDIATE` as the hard emergency brake on sandbox/dev warehouses.',
            },
          },
          {
            heading: '2. Important Gotcha: What Resource Monitors Cover',
            body: [
              'Resource Monitors govern **user-managed virtual warehouse compute credits** (and associated Cloud Services credits). They do **not** cap serverless features like Snowpipe, Automatic Clustering, Search Optimization, Materialized Views, or Serverless Tasks — monitor those separately via `ACCOUNT_USAGE` views and Snowflake **Budgets**.',
            ],
            tablePreview: {
              title: 'Resource Monitor Trigger Actions Compared',
              columns: ['Action', 'Running Queries', 'New Queries', 'Typical Threshold'],
              rows: [
                ['NOTIFY', 'Keep running', 'Allowed', '75% / 85%'],
                ['SUSPEND', 'Finish cleanly', 'Blocked after finish', '95%'],
                ['SUSPEND_IMMEDIATE', 'Aborted immediately', 'Blocked immediately', '100% (dev/sandbox)'],
              ],
              caption: 'Only ACCOUNTADMIN can create Resource Monitors (and delegate viewing/monitoring via MONITOR privilege).',
            },
          },
          {
            heading: '3. Creating a ByteBite Warehouse Resource Monitor',
            body: [
              'Create the monitor as `ACCOUNTADMIN` and assign it directly to `bytebite_bi_wh` so one runaway dashboard cannot freeze your ETL pipelines.',
            ],
            codeBlocks: [
              {
                title: 'Create & Attach a Monthly Resource Monitor (Snowflake SQL)',
                language: 'sql',
                code: `USE ROLE ACCOUNTADMIN;

CREATE OR REPLACE RESOURCE MONITOR rm_bytebite_bi_monthly
  WITH
    CREDIT_QUOTA = 250
    FREQUENCY = MONTHLY
    START_TIMESTAMP = IMMEDIATELY
    NOTIFY_USERS = ('anil_admin', 'finops_lead')
  TRIGGERS
    ON 75 PERCENT DO NOTIFY
    ON 95 PERCENT DO SUSPEND
    ON 100 PERCENT DO SUSPEND_IMMEDIATE;

-- Attach monitor specifically to the BI warehouse
ALTER WAREHOUSE bytebite_bi_wh
  SET RESOURCE_MONITOR = rm_bytebite_bi_monthly;

-- Inspect live status
SHOW RESOURCE MONITORS;`,
                expectedOutput: `name                     | credit_quota | used_credits | remaining_credits | frequency
-------------------------+--------------+--------------+-------------------+----------
RM_BYTEBITE_BI_MONTHLY   | 250.00       | 195.60       | 54.40             | MONTHLY`,
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Which Resource Monitor action lets currently executing queries finish before shutting down the warehouse to prevent new ones?',
          options: [
            'NOTIFY',
            'SUSPEND',
            'SUSPEND_IMMEDIATE',
            'ABORT_NEXT',
          ],
          answer: 'SUSPEND',
          explanation: '`SUSPEND` lets in-flight queries complete before suspending the warehouse, whereas `SUSPEND_IMMEDIATE` cancels all running queries immediately.',
        },
        toolbox: ['CREATE RESOURCE MONITOR', 'CREDIT_QUOTA', 'NOTIFY / SUSPEND', 'SUSPEND_IMMEDIATE'],
      },
      {
        id: 'sf-data-sharing-marketplace',
        title: 'Secure Data Sharing, Reader Accounts & Marketplace',
        subtitle: 'Share live ByteBite datasets across accounts with zero ETL, zero copies, and Clean Rooms',
        readTimeMinutes: 9,
        storyHook:
          'ByteBite partners with a national beverage brand that wants daily menu sales metrics. Building nightly SFTP CSV exports or REST APIs is brittle and always stale. With **Snowflake Secure Data Sharing**, you grant the partner live, read-only SQL access straight to a curated **Secure View** — **zero data copied, zero pipelines, zero egress wait**.',
        sections: [
          {
            heading: '1. Zero-Copy Cross-Account Sharing & Reader Accounts',
            body: [
              'A **Share** is pure metadata inside Snowflake’s Cloud Services layer. The **provider** creates a `SHARE`, grants `USAGE` on a database/schema and `SELECT` on curated tables or **Secure Views**, and adds the **consumer’s** Snowflake account. When the consumer queries that share, **the consumer pays compute credits on their own virtual warehouse**, and **the provider pays storage once**.',
              'What if a partner does **not** have Snowflake? Spin up a **Reader Account** — a lightweight, managed Snowflake account hosted inside your organization where partners can run read-only BI queries against your share (you pay for their Reader Account compute, so attach a strict Resource Monitor!).',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Always Share Secure Views, Not Raw Base Tables',
              text: 'A `SECURE VIEW` hides the underlying SQL definition and prevents consumers from inferring hidden rows through optimizer side-channels — essential when filtering multi-tenant ByteBite partner data.',
            },
          },
          {
            heading: '2. Snowflake Marketplace & Data Clean Rooms',
            body: [
              '**Snowflake Marketplace** extends Secure Data Sharing globally: consume ready-to-query weather, demographics, FX rates, or foot-traffic datasets in 2 clicks — or monetize your own ByteBite food-trend datasets. **Data Clean Rooms** let two companies (e.g., ByteBite + an ad network) join overlapping audiences and run approved aggregate queries **without either side ever seeing the other’s raw PII**.',
            ],
            tablePreview: {
              title: 'Snowflake Sharing Patterns Compared',
              columns: ['Pattern', 'Consumer Has Snowflake?', 'Who Pays Compute?', 'Zero Copy?'],
              rows: [
                ['Direct Secure Share', 'Yes (same cloud/region)', 'Consumer', 'Yes'],
                ['Cross-Cloud / Region Share', 'Yes (via Auto-Fulfillment)', 'Consumer (+ replication)', 'Replicated'],
                ['Reader Account', 'No (provider-managed)', 'Provider', 'Yes'],
                ['Data Clean Room', 'Yes (privacy-preserving)', 'Configured per query', 'Yes'],
              ],
              caption: 'Shares are strictly read-only — consumers can join shared data with their own tables seamlessly.',
            },
          },
          {
            heading: '3. Creating a ByteBite Partner Share',
            body: [
              'Always expose a `SECURE VIEW` filtered strictly to the partner’s brand or anonymized aggregates before running `ALTER SHARE ... ADD ACCOUNTS`.',
            ],
            codeBlocks: [
              {
                title: 'Zero-Copy Secure Data Sharing with a Partner (Snowflake SQL)',
                language: 'sql',
                code: `-- 1. Create a curated Secure View (hides SQL logic & base table)
CREATE OR REPLACE SECURE VIEW bytebite.partner_share.vw_beverage_sales AS
SELECT
  DATE_TRUNC('day', o.created_at) AS sale_date,
  r.city,
  mi.item_name,
  SUM(oi.quantity) AS units_sold
FROM bytebite.core.orders o
JOIN bytebite.core.order_items oi ON o.order_id = oi.order_id
JOIN bytebite.core.menu_items mi ON oi.menu_item_id = mi.menu_item_id
JOIN bytebite.core.restaurants r ON o.restaurant_id = r.restaurant_id
WHERE mi.category = 'BEVERAGE'
  AND o.status = 'DELIVERED'
GROUP BY 1, 2, 3;

-- 2. Create the Share and grant read-only access
CREATE OR REPLACE SHARE bytebite_beverage_partner_share;
GRANT USAGE ON DATABASE bytebite TO SHARE bytebite_beverage_partner_share;
GRANT USAGE ON SCHEMA bytebite.partner_share TO SHARE bytebite_beverage_partner_share;
GRANT SELECT ON VIEW bytebite.partner_share.vw_beverage_sales
  TO SHARE bytebite_beverage_partner_share;

-- 3. Grant access to the partner's Snowflake account locator
ALTER SHARE bytebite_beverage_partner_share
  ADD ACCOUNTS = xy12345.us_east_1;`,
                expectedOutput: `status
--------------------------------------------------
Statement executed successfully.`,
              },
            ],
          },
        ],
        exercise: {
          prompt: 'When ByteBite shares a curated `SECURE VIEW` via a Direct Secure Share to a partner who already has their own Snowflake account in the same region, who pays the compute credits when the partner runs queries?',
          options: [
            'ByteBite (the provider) always pays both storage and compute',
            'The partner (the consumer) pays compute using their own virtual warehouse',
            'Compute is split 50/50 automatically',
            'Compute is free under the 10% Cloud Services rule',
          ],
          answer: 'The partner (the consumer) pays compute using their own virtual warehouse',
          explanation: 'In Direct Secure Sharing, the provider stores the data once and the consumer attaches their own virtual warehouse and pays their own query compute credits.',
        },
        toolbox: ['CREATE SHARE', 'SECURE VIEW', 'Reader Accounts', 'Snowflake Marketplace / Clean Rooms'],
      },
    ],
  },
];


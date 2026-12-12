import type { Chapter } from '../../types/curriculum';

export const postgresPhase4Chapters: Chapter[] = [
  {
    id: 'pg-p4-ch18-indexes',
    track: 'sql',
    numberLabel: 'Phase 4 · Lesson 18',
    title: 'Indexing & Query Tuning with EXPLAIN ANALYZE',
    tagline: 'Turn 2-second scans into sub-millisecond lookups by reading real query plans.',
    summary:
      'Master B-Tree, GIN, GiST, BRIN, composite & partial indexes, and read EXPLAIN (ANALYZE, BUFFERS) output with confidence.',
    topics: [
      {
        id: 'pg-index-types',
        title: 'Index Types: B-Tree, GIN, GiST, Hash & BRIN',
        subtitle: 'Picking the exact right index structure for each query',
        readTimeMinutes: 9,
        visualId: 'pg-explain',
        storyHook:
          'ByteBite hits 10 million orders and looking up a single order takes `142 ms`. Adding the right index drops it to **`0.08 ms`** — over **1,700× faster**!',
        sections: [
          {
            heading: '1. Simple Definition',
            body: [
              'An **index** is a separate, fast lookup structure PostgreSQL maintains so it can jump directly to matching rows without reading the entire table.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Real-Life Analogy',
              text: 'Reading a table without an index is reading **every page of a 1,000-page book** to find one word. An index is the **alphabetical index at the back** that sends you straight to page 412.',
            },
          },
          {
            heading: '2. PostgreSQL’s 5 Core Index Types',
            body: [
              '• **B-Tree (default):** Best for `=`, `<`, `>`, `BETWEEN`, `ORDER BY`, and `LIKE \'abc%\'`.',
              '• **GIN:** Best for `JSONB`, arrays, and Full-Text Search (`tsvector`).',
              '• **GiST:** Best for geo-coordinates/maps (PostGIS: “restaurants within 3 miles”) and range overlaps.',
              '• **Hash:** Compact equality-only (`=`) index for simple lookups.',
              '• **BRIN:** Tiny block-range index for huge append-only time-series tables (logs, `created_at`).',
            ],
          },
          {
            heading: '3. Step-by-Step Example',
            body: ['Create a B-Tree index without locking live production writes using **`CONCURRENTLY`**:'],
            codeBlocks: [
              {
                title: 'Zero-downtime production index',
                language: 'sql',
                code: `CREATE INDEX CONCURRENTLY idx_orders_customer_created
ON orders (customer_id, created_at DESC);`,
                explanation: 'Never forget: every extra index speeds up `SELECT`s slightly **slows down** `INSERT`/`UPDATE`/`DELETE` because the index must also update.',
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Which index type is TINY and ideal for a 500-million-row append-only log table sorted by created_at?',
          options: ['BRIN', 'GIN', 'Hash', 'GiST'],
          answer: 'BRIN',
          explanation: 'Block Range Indexes (BRIN) store only min/max per block range — megabytes instead of gigabytes!',
        },
        toolbox: ['B-Tree', 'GIN', 'GiST', 'Hash', 'BRIN', 'CREATE INDEX CONCURRENTLY'],
      },
      {
        id: 'pg-composite-partial-indexes',
        title: 'Composite, Partial & Covering Indexes',
        subtitle: 'Building surgical indexes that stay tiny and ultra-fast',
        readTimeMinutes: 8,
        storyHook:
          '99% of ByteBite orders are `delivered`, while drivers constantly query the 1% that are **`pending`**. Indexing all 10 million rows wastes gigabytes when a **Partial Index** only needs the active 1%!',
        sections: [
          {
            heading: '1. Simple Definition',
            body: [
              '• **Composite index `(a, b)`:** Indexes two columns together — follows the **leftmost prefix rule** (fast for `WHERE a = ?` and `WHERE a = ? AND b = ?`, NOT for `WHERE b = ?` alone!).',
              '• **Partial index (`WHERE ...`):** Indexes **only the subset of rows** matching a condition.',
              '• **Covering index (`INCLUDE`):** Stores extra columns in the index leaf so PostgreSQL answers the query via an **Index-Only Scan** without touching the table.',
            ],
          },
          {
            heading: '2. Step-by-Step Example',
            body: ['Index only active pending orders:'],
            codeBlocks: [
              {
                title: 'Tiny partial index + covering index',
                language: 'sql',
                code: `-- Partial index: 100× smaller than indexing all delivered orders!
CREATE INDEX idx_orders_pending
ON orders (created_at)
WHERE status = 'pending';

-- Covering index for Index-Only Scan
CREATE INDEX idx_orders_customer_cover
ON orders (customer_id)
INCLUDE (total_usd, status);`,
                explanation: 'Use partial indexes for hot queues, soft-deletes (`WHERE deleted_at IS NULL`), and sparse flags.',
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Which query can use a composite index on `(city, status)` efficiently?',
          options: [
            "WHERE city = 'Austin'",
            "WHERE status = 'pending' alone",
            "WHERE total_usd > 50",
            "WHERE city ILIKE '%aus%'",
          ],
          answer: "WHERE city = 'Austin'",
          explanation: 'Composite B-Tree indexes follow the leftmost prefix rule (`city` must be filtered first).',
        },
        toolbox: ['Composite index', 'Partial index', 'INCLUDE', 'Index-Only Scan'],
      },
      {
        id: 'pg-explain-analyze',
        title: 'Reading EXPLAIN (ANALYZE, BUFFERS)',
        subtitle: 'Diagnosing slow queries with real runtime facts instead of guessing',
        readTimeMinutes: 8,
        storyHook:
          'Never blindly add indexes hoping a query gets faster. **`EXPLAIN (ANALYZE, BUFFERS)`** shows the exact plan PostgreSQL chose, actual row counts, disk reads, and where every millisecond went.',
        sections: [
          {
            heading: '1. Simple Definition',
            body: [
              '• **`EXPLAIN`:** Shows the *estimated* plan without running the query.',
              '• **`EXPLAIN ANALYZE`:** **Actually executes** the query and prints real timing + real row counts.',
              '• **`BUFFERS`:** Shows RAM cache hits (`shared hit`) vs. slow disk reads (`shared read`).',
            ],
          },
          {
            heading: '2. What to Look For',
            body: [
              '• Big gap between **estimated `rows`** and **actual `rows`** → run `ANALYZE table_name;` to refresh statistics!',
              '• **`Seq Scan` removing 99% of rows** → strong candidate for an index.',
              '• **`Sort Method: external merge Disk`** → increase `work_mem` so sorting stays in RAM.',
            ],
            codeBlocks: [
              {
                title: 'Inspect actual plan and buffer hits',
                language: 'sql',
                code: `EXPLAIN (ANALYZE, BUFFERS)
SELECT order_id, total_usd
FROM orders
WHERE customer_id = 42
ORDER BY created_at DESC
LIMIT 20;`,
                explanation: 'Warning: `EXPLAIN ANALYZE` really executes `UPDATE`/`DELETE` — wrap write tests in `BEGIN; EXPLAIN ANALYZE ...; ROLLBACK;`.',
              },
            ],
          },
        ],
        exercise: {
          prompt: 'How do you safely run EXPLAIN ANALYZE on a DELETE statement without permanently removing data?',
          options: [
            'Wrap it in BEGIN; EXPLAIN ANALYZE DELETE ...; ROLLBACK;',
            'Add --dry-run at the end',
            'Use EXPLAIN ONLY',
            'It never deletes rows anyway',
          ],
          answer: 'Wrap it in BEGIN; EXPLAIN ANALYZE DELETE ...; ROLLBACK;',
          explanation: '`EXPLAIN ANALYZE` truly executes the statement, so wrap write queries in a rolled-back transaction.',
        },
        toolbox: ['EXPLAIN ANALYZE', 'BUFFERS', 'shared hit vs read', 'Seq Scan vs Index Scan'],
      },
    ],
  },
  {
    id: 'pg-p4-ch19-mvcc',
    track: 'sql',
    numberLabel: 'Phase 4 · Lesson 19',
    title: 'Transactions, ACID, MVCC & Locks',
    tagline: 'Handle thousands of simultaneous users without corruption or frozen reads.',
    summary:
      'Master ACID properties, savepoints, MVCC snapshots, isolation levels, row locks, and preventing deadlocks.',
    topics: [
      {
        id: 'pg-acid-transactions',
        title: 'ACID Properties, BEGIN/COMMIT & Savepoints',
        subtitle: 'Making multi-step money transfers all-or-nothing',
        readTimeMinutes: 8,
        visualId: 'pg-mvcc',
        storyHook:
          'When ByteBite refunds `$25`, two updates happen: (1) mark the order `refunded`, (2) credit the customer wallet. If the server crashes between step 1 and step 2, you either lose money or leave corrupted books!',
        sections: [
          {
            heading: '1. Simple Definition (ACID)',
            body: [
              '• **Atomicity:** All steps succeed together, or **all** roll back together.',
              '• **Consistency:** Constraints (`CHECK`, `FOREIGN KEY`) stay valid before and after.',
              '• **Isolation:** Concurrent users don’t see half-finished edits.',
              '• **Durability:** Once `COMMIT` returns, the data survives crashes (thanks to WAL).',
            ],
          },
          {
            heading: '2. Step-by-Step Example with SAVEPOINT',
            body: ['Undo just part of a transaction without aborting the whole block:'],
            codeBlocks: [
              {
                title: 'Atomic refund with SAVEPOINT',
                language: 'sql',
                code: `BEGIN;
    UPDATE orders SET status = 'refunded' WHERE order_id = 501;
    UPDATE customers SET wallet_usd = wallet_usd + 25 WHERE customer_id = 1;

    SAVEPOINT sp_notify;
    -- Optional risky insert that can be rolled back alone
    INSERT INTO notifications (customer_id, msg) VALUES (1, 'Refunded $25');
    -- ROLLBACK TO SAVEPOINT sp_notify; -- if needed
COMMIT;`,
                explanation: 'Only `COMMIT` makes the whole transaction permanent.',
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Which ACID property guarantees that a two-step refund either finishes completely or leaves zero partial changes?',
          options: ['Atomicity', 'Durability', 'Speed', 'Indexing'],
          answer: 'Atomicity',
          explanation: 'Atomicity means “all or nothing.”',
        },
        toolbox: ['ACID', 'BEGIN / COMMIT / ROLLBACK', 'SAVEPOINT'],
      },
      {
        id: 'pg-mvcc-isolation',
        title: 'MVCC & Isolation Levels (Read Committed to Serializable)',
        subtitle: 'Why readers never block writers in PostgreSQL',
        readTimeMinutes: 8,
        storyHook:
          'A finance analyst runs a 30-second report while 2,000 customers place orders per minute. In PostgreSQL, **neither waits for the other** thanks to MVCC.',
        sections: [
          {
            heading: '1. Simple Definition',
            body: [
              '**MVCC (Multi-Version Concurrency Control)** keeps multiple timestamped versions of a row instead of overwriting in place. Readers see a consistent snapshot while writers create new row versions.',
              '**Isolation Levels:** `READ COMMITTED` (Postgres default — each statement sees latest committed rows), `REPEATABLE READ` (one frozen snapshot for the entire transaction), and `SERIALIZABLE` (strictest — behaves as if transactions ran one by one).',
            ],
          },
          {
            heading: '2. Step-by-Step Example',
            body: ['Use `REPEATABLE READ` for consistent multi-query financial exports:'],
            codeBlocks: [
              {
                title: 'Start a snapshot-isolated transaction',
                language: 'sql',
                code: `BEGIN ISOLATION LEVEL REPEATABLE READ;
    SELECT SUM(total_usd) FROM orders WHERE status = 'delivered';
    SELECT COUNT(*)       FROM orders WHERE status = 'delivered';
COMMIT;`,
                explanation: 'Both queries are guaranteed to see the exact same frozen snapshot even if new orders arrive between them.',
              },
            ],
          },
        ],
        exercise: {
          prompt: 'What is PostgreSQL’s DEFAULT transaction isolation level?',
          options: ['READ COMMITTED', 'READ UNCOMMITTED', 'REPEATABLE READ', 'SERIALIZABLE'],
          answer: 'READ COMMITTED',
          explanation: 'PostgreSQL defaults to `READ COMMITTED`, preventing dirty reads while staying fast.',
        },
        toolbox: ['MVCC', 'READ COMMITTED', 'REPEATABLE READ', 'SERIALIZABLE'],
      },
      {
        id: 'pg-locks-deadlocks',
        title: 'Locks, Deadlocks & How to Prevent Them',
        subtitle: 'Stopping two transactions from waiting on each other forever',
        readTimeMinutes: 7,
        storyHook:
          'Transaction A locks Order 1 and waits for Order 2. Transaction B locks Order 2 and waits for Order 1. Both freeze until PostgreSQL’s **deadlock detector** kills one of them after 1 second!',
        sections: [
          {
            heading: '1. Simple Definition & The Problem It Solves',
            body: [
              'PostgreSQL lets multiple transactions run concurrently using MVCC, yet two writers updating the **exact same row** must still take turns via locks. A **deadlock** occurs when Transaction A locks Order #1 and waits for Order #2, while Transaction B already holds Order #2 and waits for Order #1.',
              'Neither transaction can ever finish on its own. After `deadlock_timeout` (default **1 second**), PostgreSQL’s deadlock detector automatically **aborts one transaction** so the other can proceed — returning error `40P01: deadlock detected`.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Real-Life Analogy',
              text: 'Two drivers meet head-on in a single-lane alley, each refusing to back up until the other moves. **Consistent lock ordering** is like a one-way street sign: everyone always enters in ascending order (`1 → 2`), so head-on standoffs become impossible.',
            },
          },
          {
            heading: '2. Step-by-Step Prevention in SQL',
            body: [
              'Always lock or update multiple rows in a **consistent sorted order** (such as ascending `order_id`), and always guard live schema migrations with `lock_timeout` so a queued DDL statement cannot stall app traffic:',
            ],
            codeBlocks: [
              {
                title: 'Deterministic lock order + safe timeouts',
                language: 'sql',
                code: `-- Fail fast instead of queueing behind a stuck migration
SET lock_timeout = '3s';
SET statement_timeout = '10s';

-- Always lock rows in ascending ID order
SELECT order_id
FROM orders
WHERE order_id IN (102, 101)
ORDER BY order_id ASC
FOR UPDATE;`,
                explanation: 'Locking `101` before `102` in every transaction eliminates circular waits mathematically.',
              },
            ],
          },
          {
            heading: '3. Common Lock Mistakes to Avoid',
            body: [
              'Deadlocks and lock pile-ups usually trace back to long transactions holding locks while waiting on slow user input or external APIs.',
            ],
            tablePreview: {
              title: 'Locking Risks vs. Safe ByteBite Habits',
              columns: ['Risky Habit', 'Safe Production Habit'],
              rows: [
                ['Updating IDs in random request order', 'Sort IDs ascending before UPDATE / FOR UPDATE'],
                ['Holding BEGIN open during Stripe HTTP call', 'Call external API outside the DB transaction'],
                ['Running ALTER TABLE with no timeout', 'Set `lock_timeout = \'3s\'` and retry if busy'],
              ],
              caption: 'Also make sure your application retries transient `40P01` deadlock errors cleanly when they do happen.',
            },
          },
        ],
        exercise: {
          prompt: 'What is the simplest rule to prevent deadlocks when two transactions update multiple rows?',
          options: [
            'Always update rows in a consistent sorted order (e.g., ascending ID)',
            'Disable PRIMARY KEYs',
            'Never use WHERE',
            'Use SELECT *',
          ],
          answer: 'Always update rows in a consistent sorted order (e.g., ascending ID)',
          explanation: 'Consistent lock ordering makes circular waits mathematically impossible.',
        },
        toolbox: ['Deadlocks', 'Consistent lock ordering', 'lock_timeout'],
      },
    ],
  },
  {
    id: 'pg-p4-ch20-maintenance',
    track: 'sql',
    numberLabel: 'Phase 4 · Lesson 20',
    title: 'Maintenance, VACUUM & Database Internals',
    tagline: 'Keep PostgreSQL lean, fast, and healthy as tables update millions of times.',
    summary:
      'Understand dead tuples, VACUUM/autovacuum, ANALYZE statistics, REINDEX bloat cleanup, and inspecting live queries with pg_stat_activity.',
    topics: [
      {
        id: 'pg-vacuum-autovacuum',
        title: 'Dead Tuples, VACUUM & Autovacuum',
        subtitle: 'Cleaning up old MVCC row versions so tables stay fast',
        readTimeMinutes: 8,
        visualId: 'pg-vacuum',
        storyHook:
          'Every time an order moves `pending → paid → preparing → delivered`, MVCC creates a **new row copy** and leaves behind an old **dead tuple**. Without cleanup, a 1 GB table bloats into 20 GB!',
        sections: [
          {
            heading: '1. Simple Definition',
            body: [
              '**`VACUUM`** marks dead MVCC tuple slots as **reusable space** for future writes (without locking readers or writers!).',
              '**`autovacuum`** runs automatically in the background so you rarely need manual `VACUUM` — only tune it aggressively on high-churn tables.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Avoid VACUUM FULL on Live Apps',
              text: '`VACUUM FULL` shrinks the disk file but takes an **`ACCESS EXCLUSIVE` lock** freezing the entire table! Use normal `VACUUM` (or tools like `pg_repack`) in production.',
            },
          },
          {
            heading: '2. Step-by-Step Example',
            body: ['Check dead tuple counts and run manual `VACUUM ANALYZE` after a huge bulk delete:'],
            codeBlocks: [
              {
                title: 'Inspect dead tuples & vacuum safely',
                language: 'sql',
                code: `SELECT relname, n_live_tup, n_dead_tup, last_autovacuum
FROM pg_stat_user_tables
ORDER BY n_dead_tup DESC
LIMIT 10;

VACUUM (VERBOSE, ANALYZE) orders;`,
                explanation: 'Healthy high-churn tables should keep `autovacuum` active and dead tuples low.',
              },
            ],
          },
        ],
        exercise: {
          prompt: 'What does regular `VACUUM` do in PostgreSQL?',
          options: [
            'Marks dead row slots reusable without blocking live reads/writes',
            'Locks the entire table exclusively',
            'Deletes all rows',
            'Drops indexes',
          ],
          answer: 'Marks dead row slots reusable without blocking live reads/writes',
          explanation: 'Normal `VACUUM` runs concurrently with production traffic.',
        },
        toolbox: ['VACUUM', 'autovacuum', 'Dead tuples', 'Table bloat'],
      },
      {
        id: 'pg-analyze-stats',
        title: 'ANALYZE & Keeping Planner Statistics Fresh',
        subtitle: 'Why a brand-new bulk load suddenly runs slowly until analyzed',
        readTimeMinutes: 6,
        storyHook:
          'You bulk-load 2 million orders into ByteBite and queries suddenly pick awful plans. Why? Because the Query Planner still thinks the table has **0 rows** until **`ANALYZE`** updates its statistics!',
        sections: [
          {
            heading: '1. Simple Definition & The Problem It Solves',
            body: [
              'PostgreSQL’s Query Planner acts like a GPS — before running your SQL, it estimates how many rows each filter will return so it can choose between an **Index Scan** and a **Sequential Scan**. It gets those estimates from table statistics stored in `pg_statistic`.',
              '**`ANALYZE`** samples table rows to record row counts, NULL percentages, histograms, and the most common values. Without fresh stats right after a massive bulk load or delete, the planner guesses wildly wrong and picks agonizingly slow execution plans.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Real-Life Analogy',
              text: 'Running queries without `ANALYZE` is like driving with a **five-year-old traffic map**: the planner sends your rush-hour query down a highway that looks empty on paper but actually has 2 million rows jammed into it.',
            },
          },
          {
            heading: '2. Step-by-Step Example: Refresh & Inspect Stats',
            body: [
              'Run `ANALYZE` immediately after loading millions of ByteBite orders — it takes only seconds, never blocks reads or writes, and fixes bad row estimates right away:',
            ],
            codeBlocks: [
              {
                title: 'Refresh stats and inspect planner estimates',
                language: 'sql',
                code: `-- Run right after bulk COPY / INSERT
ANALYZE orders;

-- Inspect estimated live rows vs. last analyze timestamp
SELECT relname, n_live_tup, last_analyze, last_autoanalyze
FROM pg_stat_user_tables
WHERE relname = 'orders';`,
                explanation: 'Compare `n_live_tup` against your actual table size to verify autoanalyze is keeping pace.',
              },
            ],
          },
          {
            heading: '3. When Autoanalyze Needs a Manual Push',
            body: [
              'By default, `autoanalyze` waits until roughly 10% of rows change (+50 rows). On a 50-million-row `orders` table, waiting for 5 million changed rows can leave statistics stale for days.',
            ],
            tablePreview: {
              title: 'Common Symptoms of Stale Statistics',
              columns: ['Symptom', 'Quick Fix'],
              rows: [
                ['`EXPLAIN ANALYZE` shows huge est. vs. actual row gap', 'Run `ANALYZE table_name;`'],
                ['New bulk-loaded table suddenly ignores indexes', 'Run `ANALYZE` right after `COPY`'],
                ['Skewed column (e.g., `status = \'pending\'`) misestimated', 'Increase `ALTER TABLE ... ALTER COLUMN ... SET STATISTICS 500;`'],
              ],
              caption: 'Note: `ANALYZE` (standalone) updates statistics — completely different from `EXPLAIN ANALYZE`, which executes a query to measure timing.',
            },
            callout: {
              type: 'watch-out',
              title: 'Don’t Confuse ANALYZE with VACUUM',
              text: '`VACUUM` reclaims dead tuple slots; **`ANALYZE`** updates planner statistics. After a huge bulk delete or import, running **`VACUUM ANALYZE orders;`** does both cleanly in one pass.',
            },
          },
        ],
        exercise: {
          prompt: 'Which command updates column statistics so the Query Planner estimates row counts accurately?',
          options: ['ANALYZE', 'TRUNCATE', 'COMMIT', 'GRANT'],
          answer: 'ANALYZE',
          explanation: '`ANALYZE` gathers fresh data distributions used during query planning.',
        },
        toolbox: ['ANALYZE', 'pg_statistic', 'Planner estimates'],
      },
      {
        id: 'pg-pg-stat-activity',
        title: 'Monitoring Live Queries with pg_stat_activity',
        subtitle: 'Finding stuck queries and safely canceling runaways',
        readTimeMinutes: 7,
        storyHook:
          'CPU spikes to 100% on ByteBite’s primary DB. In 5 seconds, **`pg_stat_activity`** tells you **exactly which query** is running, who sent it, and how long it has been stuck.',
        sections: [
          {
            heading: '1. Simple Definition & The Problem It Solves',
            body: [
              'When ByteBite’s primary database suddenly spikes to 100% CPU or checkout requests start timing out, guessing which query caused it wastes precious minutes. **`pg_stat_activity`** is PostgreSQL’s live X-ray: a built-in system view showing one row per active client connection.',
              'Each row reveals the process ID (`pid`), database user, state (`active`, `idle`, or `idle in transaction`), current **`wait_event`**, how long the query has been running, and the exact SQL text executing right now.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Real-Life Analogy',
              text: '`pg_stat_activity` is like **Task Manager / Activity Monitor** for your database — immediately showing which single runaway tab is eating all the CPU and letting you close it cleanly.',
            },
          },
          {
            heading: '2. Step-by-Step Example: Find & Stop Runaway Queries',
            body: [
              'Query active sessions sorted longest-first, then always try the **polite cancel** before forcibly killing the connection:',
            ],
            codeBlocks: [
              {
                title: 'Find & cancel long-running queries',
                language: 'sql',
                code: `SELECT pid, usename, state, wait_event_type,
       NOW() - query_start AS duration, query
FROM pg_stat_activity
WHERE state <> 'idle'
ORDER BY duration DESC;

-- 1. Polite cancel: stops only the query, keeps connection open
SELECT pg_cancel_backend(12345);

-- 2. Hard terminate: disconnects the session (last resort)
SELECT pg_terminate_backend(12345);`,
                explanation: '`pg_cancel_backend()` sends `SIGINT` to abort just the current statement cleanly.',
              },
            ],
          },
          {
            heading: '3. Reading the `state` Column Fast',
            body: [
              'Not every problem query shows up as `active`. One of the most common production outages is an **`idle in transaction`** connection holding a lock while the app waits on something else.',
            ],
            tablePreview: {
              title: 'Decoding pg_stat_activity States',
              columns: ['State', 'What It Means'],
              rows: [
                ['active', 'Currently running a query (or waiting on a lock)'],
                ['idle', 'Healthy pooled connection waiting for work'],
                ['idle in transaction', 'App opened BEGIN and forgot to COMMIT — watch out!'],
                ['idle in transaction (aborted)', 'An error happened inside BEGIN; waiting for ROLLBACK'],
              ],
              caption: 'Set `idle_in_transaction_session_timeout = \'60s\'` in production so forgotten transactions never wedge autovacuum.',
            },
            callout: {
              type: 'watch-out',
              title: 'Try Cancel Before Terminate',
              text: 'Killing an active backend with `pg_terminate_backend()` breaks the client’s socket pool and can trigger reconnect storms. Always reach for **`pg_cancel_backend(pid)`** first unless the session is stuck `idle in transaction`.',
            },
          },
        ],
        exercise: {
          prompt: 'Which function politely cancels a single stuck query WITHOUT killing the client’s connection?',
          options: ['pg_cancel_backend(pid)', 'pg_terminate_backend(pid)', 'DROP DATABASE', 'VACUUM FULL'],
          answer: 'pg_cancel_backend(pid)',
          explanation: '`pg_cancel_backend` stops just the current statement; `pg_terminate_backend` disconnects the session.',
        },
        toolbox: ['pg_stat_activity', 'pg_cancel_backend', 'pg_terminate_backend'],
      },
    ],
  },
  {
    id: 'pg-p4-ch21-security',
    track: 'sql',
    numberLabel: 'Phase 4 · Lesson 21',
    title: 'Security, Roles & Row-Level Security (RLS)',
    tagline: 'Apply least-privilege access so every app and tenant sees only what it should.',
    summary:
      'Master CREATE ROLE, GRANT/REVOKE, pg_hba.conf basics, and multi-tenant Row-Level Security (RLS) policies.',
    topics: [
      {
        id: 'pg-roles-grants',
        title: 'Roles, Users & Least-Privilege GRANT / REVOKE',
        subtitle: 'Never run your production web app as the postgres superuser',
        readTimeMinutes: 7,
        storyHook:
          'If an app connects as `postgres` superuser, one SQL injection bug can drop every database on the server. Creating **least-privilege roles** limits any blast radius immediately.',
        sections: [
          {
            heading: '1. Simple Definition & The Problem It Solves',
            body: [
              'Connecting your web app or BI dashboard as the **`postgres` superuser** means one bug or leaked credential gives an attacker total control over every table, database, and file extension on the server. The **principle of least privilege** says every service and human gets *only* the exact permissions required to do its job.',
              'In PostgreSQL, both individual users and permission groups are called **Roles** (`CREATE ROLE`). A role **with `LOGIN`** works like a user account; a role **without `LOGIN`** works like a reusable group.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Real-Life Analogy',
              text: 'Don’t hand every delivery driver and intern the **master skeleton key** to ByteBite headquarters. Create department keycards (`analyst_readonly`, `app_writer`) and assign individual employees to the right keycard.',
            },
          },
          {
            heading: '2. Step-by-Step Example: Read-Only Analyst Role',
            body: [
              'Grant privileges to the group role first — including **`ALTER DEFAULT PRIVILEGES`** so future tables created by migrations are readable automatically:',
            ],
            codeBlocks: [
              {
                title: 'Create a reusable read-only role',
                language: 'sql',
                code: `CREATE ROLE analyst_readonly;
GRANT CONNECT ON DATABASE bytebite TO analyst_readonly;
GRANT USAGE ON SCHEMA public TO analyst_readonly;
GRANT SELECT ON ALL TABLES IN SCHEMA public TO analyst_readonly;

-- Ensure future tables are also readable automatically
ALTER DEFAULT PRIVILEGES IN SCHEMA public
GRANT SELECT ON TABLES TO analyst_readonly;

-- Assign an individual analyst
CREATE ROLE maya_bi WITH LOGIN PASSWORD 'strong-random-pw';
GRANT analyst_readonly TO maya_bi;`,
                explanation: 'To remove access later, simply run `REVOKE analyst_readonly FROM maya_bi;`.',
              },
            ],
          },
          {
            heading: '3. Common Role Types on ByteBite',
            body: [
              'Separating migration rights from runtime app traffic dramatically shrinks your security blast radius:',
            ],
            tablePreview: {
              title: 'Recommended Production Roles',
              columns: ['Role', 'Allowed Privileges'],
              rows: [
                ['app_runtime', 'SELECT, INSERT, UPDATE, DELETE (no DROP / ALTER)'],
                ['db_migrator', 'CREATE / ALTER tables during CI/CD deploys only'],
                ['analyst_readonly', 'SELECT only (ideally connected to a read replica)'],
              ],
              caption: 'On PostgreSQL 15+, the `public` schema no longer grants `CREATE` to every user by default — a huge security win.',
            },
            callout: {
              type: 'watch-out',
              title: 'Don’t Forget Schema USAGE',
              text: 'Granting `SELECT ON ALL TABLES` without **`GRANT USAGE ON SCHEMA public`** still returns `permission denied for schema public`. Database `CONNECT`, schema `USAGE`, and table `SELECT` work together as three locks on the same door.',
            },
          },
        ],
        exercise: {
          prompt: 'Which privilege lets a role ONLY read existing rows without inserting, updating, or deleting?',
          options: ['SELECT', 'ALL PRIVILEGES', 'SUPERUSER', 'CREATE'],
          answer: 'SELECT',
          explanation: 'Grant `SELECT` only for read-only BI/analyst roles.',
        },
        toolbox: ['CREATE ROLE', 'GRANT / REVOKE', 'Least privilege'],
      },
      {
        id: 'pg-rls-policies',
        title: 'Row-Level Security (RLS) for Multi-Tenant Apps',
        subtitle: 'Guaranteeing Restaurant A can never see Restaurant B’s orders',
        readTimeMinutes: 8,
        visualId: 'pg-rls',
        storyHook:
          'One forgotten `WHERE restaurant_id = current_user_id` in backend code leaks another restaurant’s revenue! **Row-Level Security (RLS)** enforces tenant isolation **inside PostgreSQL itself**.',
        sections: [
          {
            heading: '1. Simple Definition & The Problem It Solves',
            body: [
              'In a multi-tenant platform like ByteBite, one single forgotten `WHERE restaurant_id = current_id` inside backend code exposes another restaurant’s private orders and revenue. **Row-Level Security (RLS)** solves that at the database layer itself.',
              'When RLS is enabled on a table, PostgreSQL silently attaches your security **`POLICY`** rules to every `SELECT`, `INSERT`, `UPDATE`, and `DELETE` — acting like an unbypassable, automatic `WHERE` filter enforced on every row.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Real-Life Analogy',
              text: 'RLS is like **tinted privacy glass inside a shared filing cabinet**: Restaurant A and Restaurant B both ask for “all orders,” yet each only sees the folders labeled with its own restaurant ID.',
            },
          },
          {
            heading: '2. Step-by-Step Example: Multi-Tenant Orders Policy',
            body: [
              'Enable RLS on `orders`, define a tenant policy using a session setting, and set `app.restaurant_id` per request inside the transaction:',
            ],
            codeBlocks: [
              {
                title: 'Enable multi-tenant RLS on ByteBite orders',
                language: 'sql',
                code: `ALTER TABLE orders ENABLE ROW LEVEL SECURITY;

CREATE POLICY tenant_isolation_policy ON orders
USING (restaurant_id = NULLIF(current_setting('app.restaurant_id', true), '')::BIGINT)
WITH CHECK (restaurant_id = NULLIF(current_setting('app.restaurant_id', true), '')::BIGINT);

-- Inside a backend request transaction (SET LOCAL resets after COMMIT)
SET LOCAL app.restaurant_id = '42';
SELECT order_id, total_usd FROM orders;`,
                explanation: '`USING` controls which existing rows can be read/updated/deleted; `WITH CHECK` blocks inserting or moving rows into another tenant.',
              },
            ],
          },
          {
            heading: '3. Critical RLS Gotchas',
            body: [
              'Always pair `SET LOCAL` (not plain `SET`) with connection poolers like PgBouncer so one tenant’s ID never leaks into the next pooled request.',
            ],
            tablePreview: {
              title: 'Who Bypasses RLS by Default?',
              columns: ['Role Type', 'Enforces RLS?', 'Note'],
              rows: [
                ['Normal app role', 'Yes', 'Recommended for runtime traffic'],
                ['Table owner', 'No (unless FORCE)', 'Run `ALTER TABLE orders FORCE ROW LEVEL SECURITY;`'],
                ['SUPERUSER / BYPASSRLS', 'No (always bypasses)', 'Reserve for backups & admins only'],
              ],
              caption: 'Default-deny: once RLS is enabled with zero policies, non-owner roles see **zero rows**.',
            },
            callout: {
              type: 'watch-out',
              title: 'Test as a Non-Superuser Role',
              text: 'If you test your RLS policy while logged in as `postgres`, you will still see every restaurant’s rows and think the policy failed! Always test using your actual least-privilege application role.',
            },
          },
        ],
        exercise: {
          prompt: 'What does Row-Level Security (RLS) enforce automatically on every query?',
          options: [
            'Per-row visibility policies so users only see their own allowed rows',
            'Automatic backups every hour',
            'B-Tree index creation',
            'Password hashing',
          ],
          answer: 'Per-row visibility policies so users only see their own allowed rows',
          explanation: 'RLS acts as an unbypassable database-level tenant filter.',
        },
        toolbox: ['Row-Level Security (RLS)', 'CREATE POLICY', 'Multi-tenancy'],
      },
      {
        id: 'pg-hba-ssl',
        title: 'Authentication with pg_hba.conf & SCRAM-SHA-256',
        subtitle: 'Locking down who can connect from where and how',
        readTimeMinutes: 6,
        storyHook:
          'Leaving `trust` authentication open on a network interface lets anyone log into PostgreSQL with zero password. **`pg_hba.conf`** controls allowed hosts, databases, users, and encryption.',
        sections: [
          {
            heading: '1. Simple Definition & The Problem It Solves',
            body: [
              'Strong SQL roles mean nothing if your server lets anyone connect over an unencrypted network with zero password. **`pg_hba.conf`** (Host-Based Authentication) is PostgreSQL’s front-door firewall file — defining **who** may connect, to **which database**, from **which IP range**, and using **which authentication method**.',
              'PostgreSQL reads `pg_hba.conf` strictly **top to bottom** and applies the **first matching rule**, ignoring everything beneath it.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Real-Life Analogy',
              text: 'Think of `pg_hba.conf` as a **building lobby security list**: the guard reads down the page from line 1, and the very first line matching your badge, room, and street address decides whether you enter.',
            },
          },
          {
            heading: '2. Step-by-Step Production Example',
            body: [
              'Always require **`hostssl`** (TLS-encrypted connections) plus **`scram-sha-256`** for remote clients, and limit the CIDR range strictly to your app VPC subnet:',
            ],
            codeBlocks: [
              {
                title: 'Hardened pg_hba.conf rules for ByteBite',
                language: 'bash',
                code: `# TYPE   DATABASE   USER         ADDRESS          METHOD
local    all        postgres                      peer
hostssl  bytebite   app_runtime  10.0.10.0/24     scram-sha-256
hostssl  bytebite   all          10.0.20.0/24     scram-sha-256
host     all        all          0.0.0.0/0        reject`,
                explanation: 'Apply changes with `SELECT pg_reload_conf();` — no server restart required!',
              },
            ],
          },
          {
            heading: '3. Authentication Methods Compared',
            body: [
              'Never leave legacy `trust` or `md5` active on network interfaces.',
            ],
            tablePreview: {
              title: 'Choosing Safe Auth Methods',
              columns: ['Method', 'Security Level', 'When to Use'],
              rows: [
                ['scram-sha-256', 'Strong (Modern standard)', 'All password-based app & user logins'],
                ['peer', 'Strong (OS-verified)', 'Local Unix socket admin logins'],
                ['md5', 'Weak (Legacy)', 'Avoid; upgrade to scram-sha-256'],
                ['trust', 'None (Passwordless!)', 'Never in production'],
              ],
              caption: 'Also verify `ssl = on` in `postgresql.conf` and use `sslmode=verify-full` on client connections to stop man-in-the-middle attacks.',
            },
            callout: {
              type: 'watch-out',
              title: 'Order Matters Top-to-Bottom',
              text: 'If you place a broad `host all all 0.0.0.0/0 reject` line *above* your `app_runtime` rule, legitimate app traffic gets rejected instantly. Always place specific allow rules first and catch-all rejects last.',
            },
          },
        ],
        exercise: {
          prompt: 'Which PostgreSQL password authentication method is the modern secure standard?',
          options: ['scram-sha-256', 'trust', 'plain text', 'ident'],
          answer: 'scram-sha-256',
          explanation: '`scram-sha-256` provides strong salted challenge-response password verification.',
        },
        toolbox: ['pg_hba.conf', 'scram-sha-256', 'hostssl (TLS)'],
      },
    ],
  },
  {
    id: 'pg-p4-ch22-ha',
    track: 'sql',
    numberLabel: 'Phase 4 · Lesson 22',
    title: 'Backup, Recovery, Replication & High Availability',
    tagline: 'Sleep peacefully knowing ByteBite can survive crashes, bugs, and server failures.',
    summary:
      'Master pg_dump/pg_restore logical backups, WAL Point-in-Time Recovery (PITR), Streaming Replication, PgBouncer pooling, and automatic failover.',
    topics: [
      {
        id: 'pg-backups-pgdump',
        title: 'Logical Backups: pg_dump & pg_restore',
        subtitle: 'Portable backups you can actually test and restore cleanly',
        readTimeMinutes: 7,
        storyHook:
          'A backup you have never practiced restoring is just hope! **`pg_dump -Fc`** creates a compressed custom-format archive you can restore selectively in seconds.',
        sections: [
          {
            heading: '1. Simple Definition & The Problem It Solves',
            body: [
              'A database backup you have **never practiced restoring** is not a backup — it is hope. **`pg_dump`** creates a **logical backup** by exporting your schema and data while ByteBite stays completely online (using an MVCC snapshot so every table matches one exact moment in time).',
              'Using the **custom format (`-Fc`)** compresses the archive automatically and pairs with **`pg_restore`** to support parallel restores and selective single-table recovery.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Real-Life Analogy',
              text: 'A logical `pg_dump` is like printing a **complete blueprint + packing list** of ByteBite’s warehouse so you can rebuild it cleanly on any server or PostgreSQL version — even a brand-new laptop.',
            },
          },
          {
            heading: '2. Step-by-Step Example: Dump & Parallel Restore',
            body: [
              'Create a compressed custom archive and restore it across 4 CPU workers into a clean staging database to verify integrity:',
            ],
            codeBlocks: [
              {
                title: 'Dump and restore ByteBite cleanly',
                language: 'bash',
                code: `# Create compressed custom-format backup (-Fc)
pg_dump -Fc -h localhost -U postgres -d bytebite -f bytebite_backup.dump

# Restore in parallel (-j 4) into a fresh database
createdb bytebite_restore
pg_restore -j 4 -d bytebite_restore bytebite_backup.dump

# Optional: restore ONE single table after an accident
pg_restore -t orders -d bytebite_restore bytebite_backup.dump`,
                explanation: 'Parallel `-j 4` cuts restore times dramatically on multi-core servers.',
              },
            ],
          },
          {
            heading: '3. Choosing the Right pg_dump Format',
            body: [
              'Remember that `pg_dump` backs up **one database** and does not include server-wide roles or tablespaces — run `pg_dumpall --globals-only` if you need roles too.',
            ],
            tablePreview: {
              title: 'Common pg_dump Output Formats',
              columns: ['Flag', 'Format', 'Best For'],
              rows: [
                ['-Fc', 'Custom (compressed binary)', 'Production logical backups + selective/parallel restore'],
                ['-Fd', 'Directory (one file per table)', 'Very large DBs needing parallel dump (`-j`)'],
                ['-Fp', 'Plain SQL text', 'Small schemas, inspecting SQL in git'],
              ],
              caption: 'Automate monthly test restores into an isolated staging DB and verify row counts on key tables.',
            },
            callout: {
              type: 'watch-out',
              title: 'Logical Backups Alone Lose Recent Writes',
              text: 'For multi-terabyte databases or zero-data-loss recovery between nightly dumps, pair logical snapshots with **physical backups + WAL archiving (PITR)**.',
            },
          },
        ],
        exercise: {
          prompt: 'Which pg_dump flag creates a compressed archive compatible with parallel pg_restore (-j)?',
          options: ['-Fc', '--plain', '--no-data', '-q'],
          answer: '-Fc',
          explanation: 'Custom format (`-Fc`) supports compression, selective table restore, and parallel jobs.',
        },
        toolbox: ['pg_dump', 'pg_restore', '-Fc', 'Test restores'],
      },
      {
        id: 'pg-wal-pitr',
        title: 'Physical Backups & Point-in-Time Recovery (PITR)',
        subtitle: 'Rewinding ByteBite to 2:14:59 PM — one second before an accidental DELETE',
        readTimeMinutes: 7,
        storyHook:
          'Someone accidentally deletes 50,000 orders at **2:15 PM**. A nightly backup from midnight would lose 14 hours of sales! **WAL archiving + PITR** rewinds to **2:14:59 PM**.',
        sections: [
          {
            heading: '1. Simple Definition & The Problem It Solves',
            body: [
              'Suppose an engineer accidentally runs `DELETE FROM orders;` without a `WHERE` clause at **2:15 PM**. A nightly `pg_dump` from midnight throws away **14+ hours of real customer orders**! **Point-in-Time Recovery (PITR)** lets you rewind the entire database to **2:14:59 PM** — one second before the mistake.',
              'PITR needs exactly two ingredients: a **physical base backup** of the data directory (via `pg_basebackup`, `pgBackRest`, or `WAL-G`) plus **continuous WAL (Write-Ahead Log) archiving** shipped safely to object storage such as S3.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Real-Life Analogy',
              text: 'The base backup is a **photo of your ledger at midnight**, and archived WAL segments are a **continuous video recording of every single pen stroke** afterward. Replay the tape and hit pause right before the spill!',
            },
          },
          {
            heading: '2. Step-by-Step Example: Physical Base Backup & Target Time',
            body: [
              'Take a compressed physical snapshot and configure PostgreSQL recovery to stop right before the bad `DELETE`:',
            ],
            codeBlocks: [
              {
                title: 'Base backup + PITR target timestamp',
                language: 'bash',
                code: `# 1. Take a full physical base backup
pg_basebackup -h primary -U replicator -D /backups/base -Ft -z -P

# 2. Configure postgresql.auto.conf on the recovery server
restore_command = 'aws s3 cp s3://bytebite-wal/%f %p'
recovery_target_time = '2026-12-12 14:14:59 UTC'
recovery_target_action = 'promote'`,
                explanation: 'Always restore into a **separate recovery instance** first so you never overwrite evidence or live data.',
              },
            ],
          },
          {
            heading: '3. RPO vs. RTO Recovery Targets',
            body: [
              'Production teams measure backup quality with two concrete numbers rather than vague promises:',
            ],
            tablePreview: {
              title: 'Logical Backups vs. Physical PITR',
              columns: ['Metric', 'Nightly pg_dump', 'WAL Archiving + PITR'],
              rows: [
                ['RPO (max data lost)', 'Up to 24 hours', 'Seconds to a few minutes'],
                ['Can rewind to exact second?', 'No', 'Yes (`recovery_target_time`)'],
                ['Single-table restore', 'Very easy (`-t`)', 'Restore clone, then export table'],
              ],
              caption: 'In production, tools like **pgBackRest** or **WAL-G** automate encryption, compression, retention, and fast parallel WAL replay.',
            },
            callout: {
              type: 'watch-out',
              title: 'One Missing WAL File Breaks the Chain',
              text: 'Replaying WAL requires an **unbroken sequence** of segments from the base backup to your target timestamp. Monitor `pg_stat_archiver` for `failed_count` spikes so an S3 permission glitch never silently breaks PITR!',
            },
          },
        ],
        exercise: {
          prompt: 'Which two ingredients are required for Point-in-Time Recovery (PITR)?',
          options: [
            'A base physical backup + continuous WAL archiving',
            'Only pg_dump once a week',
            'A CSV export',
            'A partial index',
          ],
          answer: 'A base physical backup + continuous WAL archiving',
          explanation: 'Replaying archived WAL segments on top of the base backup restores any exact second.',
        },
        toolbox: ['PITR', 'pg_basebackup', 'WAL archiving', 'pgBackRest / WAL-G'],
      },
      {
        id: 'pg-replication-pgbouncer',
        title: 'Streaming Replication, PgBouncer & Failover (Patroni)',
        subtitle: 'Scaling reads, pooling connections, and staying online 99.99%',
        readTimeMinutes: 8,
        visualId: 'pg-replication',
        storyHook:
          'As ByteBite grows to 100 microservices opening 5,000 connections, PostgreSQL runs out of RAM — and one server failure takes the whole app down. **PgBouncer + Read Replicas + Patroni** solve both!',
        sections: [
          {
            heading: '1. Simple Definition & The Problem It Solves',
            body: [
              'One single PostgreSQL server hits two walls as ByteBite scales: **too many connections** (each connection spawns an OS backend process using several MB of RAM) and **single-point-of-failure downtime** if that machine crashes. Three battle-tested components solve this together:',
              '• **Streaming Replication:** The Primary continuously streams WAL changes to one or more **Read Replicas** — offloading heavy analytics `SELECT` queries while keeping hot standby copies ready.',
              '• **PgBouncer:** A lightweight connection pooler that multiplexes thousands of short app connections onto a tiny pool of real PostgreSQL backends (e.g., 5,000 clients → 50 DB backends).',
              '• **Patroni:** Monitors cluster health using consensus storage (etcd/Consul) and **automatically promotes** a healthy standby replica if the Primary dies.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Real-Life Analogy',
              text: 'Think of **PgBouncer** as a restaurant host seating 500 guests cleanly across 40 dining tables instead of letting everyone rush the kitchen. **Read Replicas** are extra menus for browsing; **Patroni** is the backup chef ready to take over the stove in seconds.',
            },
          },
          {
            heading: '2. Sample PgBouncer Transaction Pooling Config',
            body: [
              'Most high-traffic web APIs run PgBouncer in **`transaction` mode** so a backend connection is returned to the pool the instant each transaction commits:',
            ],
            codeBlocks: [
              {
                title: 'Minimal pgbouncer.ini setup',
                language: 'text',
                code: `[databases]
bytebite = host=10.0.10.5 port=5432 dbname=bytebite

[pgbouncer]
listen_addr = 0.0.0.0
listen_port = 6432
pool_mode = transaction
max_client_conn = 5000
default_pool_size = 50`,
                explanation: 'Applications connect to port `6432` instead of `5432`, keeping PostgreSQL CPU cache-friendly and RAM usage flat.',
              },
            ],
          },
          {
            heading: '3. Async vs. Sync Replication Trade-Off',
            body: [
              'Pick replication mode based on whether **zero data loss** or **lowest write latency** matters more for your workload:',
            ],
            tablePreview: {
              title: 'Comparing HA Building Blocks',
              columns: ['Component', 'Main Job', 'Key Watch-Out'],
              rows: [
                ['Async Replica', 'Scale read queries with fast writes', 'Tiny lag can lose last few ms on crash'],
                ['Sync Replica', 'Zero data loss (RPO = 0)', 'Adds network round-trip latency per commit'],
                ['PgBouncer (transaction)', 'Pool thousands of app connections', 'Avoid session-level `SET` (use `SET LOCAL`)'],
                ['Patroni', 'Automated leader election & failover', 'Needs odd-numbered quorum (3 etcd nodes)'],
              ],
              caption: 'Always route analytics/BI dashboards to a Read Replica so a heavy report never slows live ByteBite checkouts.',
            },
          },
        ],
        exercise: {
          prompt: 'What problem does PgBouncer directly solve in high-traffic PostgreSQL deployments?',
          options: [
            'Pools thousands of app connections onto a small number of backend DB processes',
            'Replaces SQL with NoSQL',
            'Encrypts hard drives',
            'Rewrites slow JOINs automatically',
          ],
          answer: 'Pools thousands of app connections onto a small number of backend DB processes',
          explanation: 'Each PostgreSQL connection spawns an OS process; PgBouncer keeps memory usage low and throughput high.',
        },
        toolbox: ['Streaming Replication', 'Read Replica', 'PgBouncer', 'Patroni failover'],
      },
    ],
  },
];

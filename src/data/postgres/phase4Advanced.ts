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
            heading: '1. Simple Definition & Prevention',
            body: [
              'A **deadlock** occurs when two transactions hold locks the other needs, forming a circular wait.',
              '**Golden Fix:** Always lock/update rows in a **consistent sorted order** (e.g., `ORDER BY order_id ASC`) and keep transactions short!',
            ],
            codeBlocks: [
              {
                title: 'Prevent deadlocks by setting lock_timeout',
                language: 'sql',
                code: `-- Fail fast instead of queueing behind a stuck migration
SET lock_timeout = '3s';
SET statement_timeout = '10s';`,
                explanation: 'Always set `lock_timeout` during live schema migrations so queued queries never take down your app.',
              },
            ],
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
            heading: '1. Simple Definition',
            body: [
              '**`ANALYZE`** samples table rows to record histograms, NULL ratios, and most common values in `pg_statistic`. The Query Planner relies on those stats to choose index scans vs. seq scans.',
            ],
            codeBlocks: [
              {
                title: 'Refresh stats immediately after bulk imports',
                language: 'sql',
                code: `ANALYZE orders;`,
                explanation: 'Takes seconds and immediately gives the Query Planner accurate row estimates.',
              },
            ],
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
            heading: '1. Simple Definition',
            body: [
              '**`pg_stat_activity`** is a live system view showing one row per active database connection — state, wait event, user, start time, and SQL text.',
            ],
            codeBlocks: [
              {
                title: 'Find & cancel long-running queries',
                language: 'sql',
                code: `SELECT pid, usename, state, NOW() - query_start AS duration, query
FROM pg_stat_activity
WHERE state <> 'idle'
ORDER BY duration DESC;

-- Polite cancel (preferred)
SELECT pg_cancel_backend(12345);

-- Hard terminate (only if cancel fails)
SELECT pg_terminate_backend(12345);`,
                explanation: 'Always try `pg_cancel_backend()` first before terminating the whole connection.',
              },
            ],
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
            heading: '1. Simple Definition',
            body: [
              'In PostgreSQL, users and groups are both called **Roles** (`CREATE ROLE`). A role with `LOGIN` acts like a user; a role without `LOGIN` acts like a permission group.',
            ],
            codeBlocks: [
              {
                title: 'Create a read-only analyst role',
                language: 'sql',
                code: `CREATE ROLE analyst_readonly;
GRANT CONNECT ON DATABASE bytebite TO analyst_readonly;
GRANT USAGE ON SCHEMA public TO analyst_readonly;
GRANT SELECT ON ALL TABLES IN SCHEMA public TO analyst_readonly;

CREATE ROLE maya_bi WITH LOGIN PASSWORD 'strong-random-pw';
GRANT analyst_readonly TO maya_bi;`,
                explanation: 'Group permissions in a role (`analyst_readonly`) and assign humans to that role.',
              },
            ],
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
            heading: '1. Simple Definition',
            body: [
              '**RLS** attaches automatic `WHERE` rules (*policies*) directly to a table so every `SELECT`/`UPDATE`/`DELETE` silently filters rows per logged-in user or session setting.',
            ],
            codeBlocks: [
              {
                title: 'Enable multi-tenant RLS on ByteBite orders',
                language: 'sql',
                code: `ALTER TABLE orders ENABLE ROW LEVEL SECURITY;

CREATE POLICY tenant_isolation_policy ON orders
USING (restaurant_id = current_setting('app.restaurant_id')::BIGINT);`,
                explanation: 'Remember: superusers and table owners bypass RLS unless you run `FORCE ROW LEVEL SECURITY`.',
              },
            ],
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
            heading: '1. Production Connection Rules',
            body: [
              'Always require **`scram-sha-256`** (never legacy `md5` or `trust`) and **`hostssl`** (TLS-encrypted connections) for remote clients. Restrict IP ranges to your app VPC subnet only.',
            ],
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
            heading: '1. Simple Definition',
            body: [
              '**Logical backups (`pg_dump`)** export tables/schemas as portable SQL or compressed custom archives (`-Fc`) — great for migrations, dev snapshots, and small/medium databases.',
            ],
            codeBlocks: [
              {
                title: 'Dump and restore ByteBite cleanly',
                language: 'bash',
                code: `# Create compressed custom-format backup
pg_dump -Fc -h localhost -U postgres -d bytebite -f bytebite_backup.dump

# Restore in parallel (-j 4) to a fresh DB
pg_restore -j 4 -d bytebite_restore bytebite_backup.dump`,
                explanation: 'Always test restores into a staging database on a regular schedule!',
              },
            ],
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
            heading: '1. How PITR Works',
            body: [
              'Take a full physical base backup (e.g., `pg_basebackup` or pgBackRest / WAL-G) **plus** continuously archive WAL segments to S3/object storage. To recover, restore the base backup and replay WAL up to your exact target timestamp.',
            ],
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
            heading: '1. The Production HA Trio',
            body: [
              '• **Streaming Replication:** Primary streams WAL changes continuously to Read Replicas (scale analytics `SELECT`s and keep a hot standby ready).',
              '• **PgBouncer:** Lightweight connection pooler multiplexing thousands of app clients onto a small pool of real PostgreSQL backend processes (huge RAM savings!).',
              '• **Patroni:** Watches cluster health and automatically promotes a standby replica if Primary crashes.',
            ],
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

export type PracticeTrack = 'PostgreSQL' | 'DBMS';
export type PracticeDifficulty = 'Beginner' | 'Intermediate' | 'Advanced';

export interface InterviewQA {
  id: string;
  track: PracticeTrack;
  difficulty: PracticeDifficulty;
  category: string;
  question: string;
  answer: string;
  tip: string;
}

export interface SqlChallenge {
  id: string;
  difficulty: PracticeDifficulty;
  title: string;
  prompt: string;
  hint: string;
  solutionSql: string;
  explanation: string;
}

export const INTERVIEW_QAS: InterviewQA[] = [
  // ===================== POSTGRESQL (30) =====================
  {
    id: 'pg-q01',
    track: 'PostgreSQL',
    difficulty: 'Beginner',
    category: 'Foundations',
    question: 'What is the difference between SQL and PostgreSQL?',
    answer: 'SQL is the declarative query language (SELECT, INSERT, UPDATE, DELETE). PostgreSQL is the open-source relational database engine that parses SQL, stores bytes on disk, enforces ACID, and runs queries.',
    tip: 'Compare it to English (SQL) vs. a specific person speaking English (PostgreSQL, MySQL, SQLite).',
  },
  {
    id: 'pg-q02',
    track: 'PostgreSQL',
    difficulty: 'Beginner',
    category: 'Querying',
    question: 'What is the actual execution order of a SQL query vs. its written order?',
    answer: 'Written: SELECT → FROM → WHERE → GROUP BY → HAVING → ORDER BY → LIMIT. Actual run order: FROM → JOIN → WHERE → GROUP BY → HAVING → SELECT → DISTINCT → ORDER BY → LIMIT.',
    tip: 'Use this to explain why SELECT aliases fail in WHERE but work in ORDER BY.',
  },
  {
    id: 'pg-q03',
    track: 'PostgreSQL',
    difficulty: 'Beginner',
    category: 'Filtering',
    question: 'Why does `WHERE promo_code = NULL` return zero rows?',
    answer: 'NULL means "unknown," not empty string or zero. In SQL three-valued logic, `NULL = NULL` evaluates to UNKNOWN, which WHERE drops. Always use `IS NULL` or `IS NOT NULL`.',
    tip: 'Also mention `IS DISTINCT FROM` for NULL-safe inequality checks.',
  },
  {
    id: 'pg-q04',
    track: 'PostgreSQL',
    difficulty: 'Beginner',
    category: 'Sorting',
    question: 'Where do NULL values appear by default in `ORDER BY price DESC` in PostgreSQL?',
    answer: 'At the very top (FIRST)! PostgreSQL treats NULL as larger than all non-null values. Add `NULLS LAST` to push missing values to the bottom.',
    tip: 'MySQL does the opposite — interviewers love checking if you know PostgreSQL’s default.',
  },
  {
    id: 'pg-q05',
    track: 'PostgreSQL',
    difficulty: 'Beginner',
    category: 'DML',
    question: 'What is the difference between DELETE, TRUNCATE, and DROP?',
    answer: 'DELETE removes matching rows one by one (supports WHERE, fires row triggers). TRUNCATE wipes all rows instantly (no WHERE, much faster). DROP deletes the entire table definition, indexes, and data.',
    tip: 'Note that in PostgreSQL all three are transactional inside BEGIN...ROLLBACK.',
  },
  {
    id: 'pg-q06',
    track: 'PostgreSQL',
    difficulty: 'Beginner',
    category: 'DML',
    question: 'How does PostgreSQL handle Upserts (insert or update if duplicate)?',
    answer: 'Using `INSERT INTO ... VALUES (...) ON CONFLICT (unique_col) DO UPDATE SET col = EXCLUDED.col`. It performs the check and write atomically with zero race conditions.',
    tip: 'Mention `DO NOTHING` for idempotent skip-duplicates.',
  },
  {
    id: 'pg-q07',
    track: 'PostgreSQL',
    difficulty: 'Beginner',
    category: 'DML',
    question: 'What does the `RETURNING` clause do?',
    answer: 'Attached to INSERT, UPDATE, or DELETE, `RETURNING` immediately sends back affected columns (like auto-generated IDs or updated totals) without a second SELECT round-trip.',
    tip: 'Saves latency and avoids race conditions in app code.',
  },
  {
    id: 'pg-q08',
    track: 'PostgreSQL',
    difficulty: 'Beginner',
    category: 'Querying',
    question: 'What is `DISTINCT ON` in PostgreSQL?',
    answer: 'A PostgreSQL-specific feature that keeps only the first row per group based on `ORDER BY` (e.g., `SELECT DISTINCT ON (customer_id) ... ORDER BY customer_id, created_at DESC` for latest order per customer).',
    tip: 'Rule: the leftmost ORDER BY expression must match DISTINCT ON.',
  },
  {
    id: 'pg-q09',
    track: 'PostgreSQL',
    difficulty: 'Beginner',
    category: 'Data Types',
    question: 'Why should you use `NUMERIC(10, 2)` instead of `FLOAT` for money?',
    answer: 'FLOAT uses binary representation where `0.1 + 0.2 = 0.30000000000000004`, causing penny drift. NUMERIC uses exact base-10 arithmetic.',
    tip: 'Storing integer cents (`INTEGER price_cents`) is another great exact alternative.',
  },
  {
    id: 'pg-q10',
    track: 'PostgreSQL',
    difficulty: 'Beginner',
    category: 'Data Types',
    question: 'Is `TEXT` slower than `VARCHAR(255)` in PostgreSQL?',
    answer: 'No! In PostgreSQL, TEXT and VARCHAR(n) share identical storage and performance. Use TEXT unless business logic needs a hard length cap (with CHECK).',
    tip: 'Many engineers carry MySQL habits over to Postgres unnecessarily.',
  },
  {
    id: 'pg-q11',
    track: 'PostgreSQL',
    difficulty: 'Intermediate',
    category: 'Data Types',
    question: 'Why choose `BIGINT GENERATED ALWAYS AS IDENTITY` over `SERIAL`?',
    answer: 'IDENTITY is SQL-standard, avoids permission quirks on sequences, and stops accidental manual ID overwrites that break sequence counters.',
    tip: 'Recommended for all modern PostgreSQL 10+ schemas.',
  },
  {
    id: 'pg-q12',
    track: 'PostgreSQL',
    difficulty: 'Intermediate',
    category: 'Joins',
    question: 'What happens if you put a right-table filter in `WHERE` on a `LEFT JOIN`?',
    answer: 'It silently converts your LEFT JOIN into an INNER JOIN because unmatched rows have NULL on the right side, which fails the WHERE comparison and gets dropped.',
    tip: 'Put right-table filters inside the `ON` clause to preserve unmatched left rows.',
  },
  {
    id: 'pg-q13',
    track: 'PostgreSQL',
    difficulty: 'Intermediate',
    category: 'Aggregates',
    question: 'What is the difference between `WHERE` and `HAVING`?',
    answer: 'WHERE filters individual rows BEFORE GROUP BY runs. HAVING filters grouped buckets AFTER aggregates (COUNT, SUM, AVG) are calculated.',
    tip: 'Always filter raw rows in WHERE early to shrink memory used during grouping.',
  },
  {
    id: 'pg-q14',
    track: 'PostgreSQL',
    difficulty: 'Intermediate',
    category: 'Aggregates',
    question: 'Why do `COUNT(*)` and `COUNT(col)` return different numbers?',
    answer: '`COUNT(*)` counts every row including NULLs. `COUNT(col)` skips rows where `col IS NULL`.',
    tip: 'Same applies to `AVG(tip)`: NULL tips are ignored unless you wrap `COALESCE(tip, 0)`.',
  },
  {
    id: 'pg-q15',
    track: 'PostgreSQL',
    difficulty: 'Intermediate',
    category: 'Set Ops',
    question: 'When should you prefer `UNION ALL` over `UNION`?',
    answer: 'Always prefer `UNION ALL` when duplicates are impossible or acceptable — `UNION` runs an extra sort/hash pass to remove duplicates, costing much more CPU and RAM.',
    tip: 'Great example: combining non-overlapping `orders_2025` and `orders_2026`.',
  },
  {
    id: 'pg-q16',
    track: 'PostgreSQL',
    difficulty: 'Intermediate',
    category: 'Subqueries',
    question: 'Why is `NOT EXISTS` safer than `NOT IN`?',
    answer: 'If the subquery inside `NOT IN` returns even a single NULL, the entire filter returns zero rows (UNKNOWN). `NOT EXISTS` handles NULLs safely and short-circuits on the first match.',
    tip: 'Classic senior SQL interview question!',
  },
  {
    id: 'pg-q17',
    track: 'PostgreSQL',
    difficulty: 'Intermediate',
    category: 'Window Functions',
    question: 'What is the difference between `ROW_NUMBER()`, `RANK()`, and `DENSE_RANK()`?',
    answer: 'On ties (e.g., two 4.9 ratings): `ROW_NUMBER` gives 1, 2, 3, 4 (unique). `RANK` gives 1, 1, 3, 4 (skips 2). `DENSE_RANK` gives 1, 1, 2, 3 (no gaps).',
    tip: 'Always know which one handles tied top-N leaderboards correctly.',
  },
  {
    id: 'pg-q18',
    track: 'PostgreSQL',
    difficulty: 'Intermediate',
    category: 'Window Functions',
    question: 'Why does `LAST_VALUE()` often return the current row instead of the true last row?',
    answer: 'The default window frame ends at `CURRENT ROW`. Add `ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING` so it scans the entire partition.',
    tip: 'One of the most famous SQL gotchas in production analytics.',
  },
  {
    id: 'pg-q19',
    track: 'PostgreSQL',
    difficulty: 'Intermediate',
    category: 'JSONB',
    question: 'What is the difference between `->` and `->>` in PostgreSQL JSONB?',
    answer: '`->` returns the extracted value still wrapped as JSONB (strings keep quotes). `->>` extracts clean plain TEXT for WHERE filtering and display.',
    tip: 'Use `@>` with a GIN index (`jsonb_path_ops`) for fast containment queries.',
  },
  {
    id: 'pg-q20',
    track: 'PostgreSQL',
    difficulty: 'Intermediate',
    category: 'Views',
    question: 'How do you refresh a Materialized View without blocking readers?',
    answer: 'Run `REFRESH MATERIALIZED VIEW CONCURRENTLY mv_name;`. It requires at least one UNIQUE index on the view so PostgreSQL can diff rows without an exclusive lock.',
    tip: 'Without CONCURRENTLY, dashboards freeze until rebuild finishes.',
  },
  {
    id: 'pg-q21',
    track: 'PostgreSQL',
    difficulty: 'Intermediate',
    category: 'Functions',
    question: 'What is the difference between a Function and a Stored Procedure in PostgreSQL?',
    answer: 'Functions (`SELECT fn()`) return a value/table and cannot run COMMIT/ROLLBACK inside. Procedures (`CALL proc()`) can control transactions (batch commits) internally.',
    tip: 'Use Procedures for large multi-batch cleanup jobs.',
  },
  {
    id: 'pg-q22',
    track: 'PostgreSQL',
    difficulty: 'Advanced',
    category: 'Indexing',
    question: 'When should you use a Partial Index or BRIN Index?',
    answer: 'Use a Partial Index (`WHERE status = \'pending\'`) when queries target a tiny hot subset (e.g., 1% of rows). Use a BRIN Index on massive append-only time-series tables (`created_at`) — tiny footprint!',
    tip: 'Both slash index size and speed up writes.',
  },
  {
    id: 'pg-q23',
    track: 'PostgreSQL',
    difficulty: 'Advanced',
    category: 'Indexing',
    question: 'Why run `CREATE INDEX CONCURRENTLY` on live production tables?',
    answer: 'A regular `CREATE INDEX` blocks all writes (`INSERT`/`UPDATE`/`DELETE`) while building. `CONCURRENTLY` allows normal traffic to continue (slower build, zero downtime).',
    tip: 'Note: `CONCURRENTLY` cannot run inside a BEGIN...COMMIT transaction block.',
  },
  {
    id: 'pg-q24',
    track: 'PostgreSQL',
    difficulty: 'Advanced',
    category: 'Tuning',
    question: 'What is the danger of running `EXPLAIN ANALYZE` on a `DELETE` query?',
    answer: '`EXPLAIN ANALYZE` genuinely executes the statement! Wrap write tests in `BEGIN; EXPLAIN ANALYZE DELETE ...; ROLLBACK;` so changes are undone.',
    tip: 'Always add `BUFFERS` to inspect RAM cache hits vs. disk reads.',
  },
  {
    id: 'pg-q25',
    track: 'PostgreSQL',
    difficulty: 'Advanced',
    category: 'Internals',
    question: 'Why does PostgreSQL need `VACUUM` / `autovacuum`?',
    answer: 'MVCC keeps old row versions ("dead tuples") on every UPDATE/DELETE. VACUUM marks dead slots reusable, updates the visibility map, and freezes old XIDs to prevent wraparound.',
    tip: 'Avoid `VACUUM FULL` on live traffic — it takes an ACCESS EXCLUSIVE lock.',
  },
  {
    id: 'pg-q26',
    track: 'PostgreSQL',
    difficulty: 'Advanced',
    category: 'Internals',
    question: 'What is Transaction ID (XID) Wraparound?',
    answer: 'PostgreSQL XIDs are 32-bit (~4B values). If autovacuum fails to freeze ancient tuples, PostgreSQL stops accepting writes to prevent old committed rows from appearing "in the future."',
    tip: 'Monitor `age(datfrozenxid)` and kill long `idle in transaction` sessions.',
  },
  {
    id: 'pg-q27',
    track: 'PostgreSQL',
    difficulty: 'Advanced',
    category: 'Security',
    question: 'What is Row-Level Security (RLS)?',
    answer: 'RLS attaches automatic policy filters directly to tables so every SELECT/UPDATE/DELETE isolates rows per tenant or logged-in user — even if app code forgets a WHERE clause.',
    tip: 'Remember table owners and superusers bypass RLS unless `FORCE ROW LEVEL SECURITY` is set.',
  },
  {
    id: 'pg-q28',
    track: 'PostgreSQL',
    difficulty: 'Advanced',
    category: 'Scaling',
    question: 'Why put PgBouncer in front of PostgreSQL?',
    answer: 'Each PostgreSQL connection spawns a dedicated OS process using RAM. PgBouncer multiplexes thousands of short app connections onto a small pool of real DB backends.',
    tip: 'Use transaction pooling mode carefully with session-level `SET` or prepared statements.',
  },
  {
    id: 'pg-q29',
    track: 'PostgreSQL',
    difficulty: 'Advanced',
    category: 'Recovery',
    question: 'How does Point-in-Time Recovery (PITR) rewind a database to 2:14:59 PM?',
    answer: 'By restoring the latest physical base backup (e.g., `pg_basebackup` / pgBackRest) and replaying continuously archived WAL segments up to the exact target timestamp.',
    tip: 'Logical `pg_dump` alone cannot do PITR between dumps.',
  },
  {
    id: 'pg-q30',
    track: 'PostgreSQL',
    difficulty: 'Advanced',
    category: 'Ecosystem',
    question: 'How does Logical Replication differ from Physical Streaming Replication?',
    answer: 'Physical replicates exact binary disk changes across identical major versions. Logical streams row-level table changes via PUBLICATION/SUBSCRIPTION — works selectively and across major versions!',
    tip: 'Ideal for zero-downtime upgrades and CDC pipelines to warehouses.',
  },

  // ===================== DBMS (30) =====================
  {
    id: 'dbms-q01',
    track: 'DBMS',
    difficulty: 'Beginner',
    category: 'Architecture',
    question: 'What is the difference between Logical and Physical Data Independence?',
    answer: 'Physical independence lets you change internal storage (add indexes, move to SSD) without changing tables or SQL. Logical independence lets you modify conceptual tables (add columns, split tables with a view) without breaking apps.',
    tip: 'Physical independence is much easier and already built into every modern RDBMS.',
  },
  {
    id: 'dbms-q02',
    track: 'DBMS',
    difficulty: 'Beginner',
    category: 'Keys',
    question: 'Can every Super Key be a Candidate Key?',
    answer: 'No! Every Candidate Key is a Super Key, but a Super Key containing extra removable columns (like `{student_id, name}`) is NOT minimal — so it is NOT a Candidate Key.',
    tip: 'Memorize: `Primary Key ⊂ Candidate Keys ⊂ Super Keys`.',
  },
  {
    id: 'dbms-q03',
    track: 'DBMS',
    difficulty: 'Beginner',
    category: 'Keys',
    question: 'What is an Alternate Key?',
    answer: 'Every Candidate Key that was NOT selected as the table’s single Primary Key (e.g., `email` and `national_id` when `student_id` is Primary Key).',
    tip: 'Enforce Alternate Keys using `UNIQUE` constraints.',
  },
  {
    id: 'dbms-q04',
    track: 'DBMS',
    difficulty: 'Beginner',
    category: 'Keys',
    question: 'Can a Foreign Key contain NULLs or duplicate values?',
    answer: 'Yes! Unless you explicitly add NOT NULL or UNIQUE. Many orders can reference the same `customer_id` (duplicates), and an optional link may be NULL.',
    tip: 'Contrast with Primary Key, which can NEVER be NULL or duplicated.',
  },
  {
    id: 'dbms-q05',
    track: 'DBMS',
    difficulty: 'Beginner',
    category: 'ER Model',
    question: 'What is the difference between a Strong Entity and a Weak Entity?',
    answer: 'A Strong Entity has its own independent Primary Key (e.g., `Order`). A Weak Entity depends on a parent owner entity for existence and identity (e.g., `OrderItem`).',
    tip: 'Weak entities always have total participation in their identifying relationship.',
  },
  {
    id: 'dbms-q06',
    track: 'DBMS',
    difficulty: 'Beginner',
    category: 'ER Model',
    question: 'How do you map an M:N relationship to relational tables?',
    answer: 'Create a new junction/bridge table holding the Primary Keys of both entities as Foreign Keys (forming a composite Primary Key), plus any relationship attributes like `quantity`.',
    tip: 'Splits one M:N relationship into two clean 1:N relationships.',
  },
  {
    id: 'dbms-q07',
    track: 'DBMS',
    difficulty: 'Beginner',
    category: 'Relational Algebra',
    question: 'What is the difference between Selection (`σ`) and Projection (`π`)?',
    answer: 'Selection (`σ`) filters ROWS horizontally (like WHERE). Projection (`π`) picks COLUMNS vertically and removes duplicate tuples (like SELECT DISTINCT).',
    tip: 'Relational Algebra is procedural; Relational Calculus (and SQL) is declarative.',
  },
  {
    id: 'dbms-q08',
    track: 'DBMS',
    difficulty: 'Beginner',
    category: 'Normalization',
    question: 'Summarize 1NF, 2NF, and 3NF in one sentence.',
    answer: 'Every non-key column depends on the key (1NF: atomic values), the whole key (2NF: no partial dependency), and nothing but the key (3NF: no transitive dependency).',
    tip: 'Classic opening line before giving a concrete table example.',
  },
  {
    id: 'dbms-q09',
    track: 'DBMS',
    difficulty: 'Beginner',
    category: 'Transactions',
    question: 'What does ACID stand for?',
    answer: 'Atomicity (all-or-nothing), Consistency (valid constraints before & after), Isolation (concurrent users don’t see partial state), Durability (committed data survives crashes).',
    tip: 'Always connect Durability to Write-Ahead Logging (WAL).',
  },
  {
    id: 'dbms-q10',
    track: 'DBMS',
    difficulty: 'Beginner',
    category: 'Design',
    question: 'Why are OLAP data warehouses column-oriented while OLTP databases are row-oriented?',
    answer: 'OLTP reads/updates full individual rows (1 order = 1 disk read). OLAP scans a few columns across billions of rows, skipping unneeded columns and compressing repeated values tightly.',
    tip: 'Examples: PostgreSQL (OLTP row) vs. Snowflake/ClickHouse (OLAP column).',
  },
  {
    id: 'dbms-q11',
    track: 'DBMS',
    difficulty: 'Intermediate',
    category: 'Normalization',
    question: 'How is BCNF stricter than 3NF?',
    answer: '3NF allows `X → Y` if `Y` is a prime attribute (part of a Candidate Key). BCNF has zero exceptions: for EVERY non-trivial `X → Y`, `X` MUST be a Super Key.',
    tip: '3NF guarantees lossless + dependency preservation; BCNF guarantees lossless only.',
  },
  {
    id: 'dbms-q12',
    track: 'DBMS',
    difficulty: 'Intermediate',
    category: 'Normalization',
    question: 'How do you prove a split `R → (R1, R2)` is a Lossless Join?',
    answer: 'The common attributes `(R1 ∩ R2)` must be a Super Key of either `R1` or `R2`. Otherwise joining them back invents fake spurious rows.',
    tip: 'For 3+ tables, use the Chase tableau algorithm.',
  },
  {
    id: 'dbms-q13',
    track: 'DBMS',
    difficulty: 'Intermediate',
    category: 'Normalization',
    question: 'What are the 3 steps of computing a Minimal (Canonical) Cover?',
    answer: '1) Split RHS to single attributes. 2) Remove extraneous attributes from LHS. 3) Remove any FD implied by the remaining FDs.',
    tip: 'Always recompute attribute closure (`X+`) to verify redundancy.',
  },
  {
    id: 'dbms-q14',
    track: 'DBMS',
    difficulty: 'Intermediate',
    category: 'Storage',
    question: 'How does a Slotted Page solve variable-length row storage?',
    answer: 'The header + slot array `(offset, length)` grows forward from the start of the 8 KB page while tuple bytes grow backward from the end. Indexes point to `(page_id, slot_id)`, allowing free compaction.',
    tip: 'Decouples external index pointers from internal byte positions.',
  },
  {
    id: 'dbms-q15',
    track: 'DBMS',
    difficulty: 'Intermediate',
    category: 'Storage',
    question: 'Why does PostgreSQL use Clock Sweep instead of pure LRU?',
    answer: 'Pure LRU requires locking a global linked list on every single page read across CPU cores. Clock Sweep uses circular usage-count bits for low-contention, nearly identical caching.',
    tip: 'Ring buffers also prevent sequential scan flooding.',
  },
  {
    id: 'dbms-q16',
    track: 'DBMS',
    difficulty: 'Intermediate',
    category: 'Indexing',
    question: 'Why do almost all RDBMSs use B+ Trees instead of plain B-Trees?',
    answer: 'B+ Trees keep only routing keys in internal nodes (huge fanout = height 3–4 for millions of rows) and store all data pointers in linked leaf nodes for blazingly fast range scans.',
    tip: 'Remember: leaf split in B+ Tree COPIES the separator key up; B-Tree MOVES it up.',
  },
  {
    id: 'dbms-q17',
    track: 'DBMS',
    difficulty: 'Intermediate',
    category: 'Indexing',
    question: 'How many Clustered Indexes can a table have, and why must secondary indexes be Dense?',
    answer: 'At most 1 Clustered Index because physical rows can only sit in one sorted order. Secondary indexes must be Dense (1 entry per row) because rows are unsorted relative to the secondary key.',
    tip: 'MySQL InnoDB clusters on PK; PostgreSQL uses an unordered heap.',
  },
  {
    id: 'dbms-q18',
    track: 'DBMS',
    difficulty: 'Intermediate',
    category: 'Indexing',
    question: 'How does Extendible Hashing avoid full-table rehashing?',
    answer: 'It maintains a directory indexed by bit prefixes (global depth) pointing to buckets (local depth). Only the overflowing bucket splits — doubling the directory array only when local depth equals global depth.',
    tip: 'Contrast with static hashing’s slow overflow chains.',
  },
  {
    id: 'dbms-q19',
    track: 'DBMS',
    difficulty: 'Intermediate',
    category: 'Query Opt',
    question: 'When is Hash Join faster than Nested Loop Join and Sort-Merge Join?',
    answer: 'For large UNSORTED tables joined on equality (`=`), Hash Join runs in linear `O(N + M)` time by building an in-memory hash table on the smaller input.',
    tip: 'Hash Join cannot handle `<`, `>`, or `BETWEEN` range joins.',
  },
  {
    id: 'dbms-q20',
    track: 'DBMS',
    difficulty: 'Intermediate',
    category: 'Query Opt',
    question: 'What is Predicate Pushdown?',
    answer: 'An optimizer rewrite that pushes WHERE filters (`σ`) down below JOINs so fewer rows enter memory-heavy join operators.',
    tip: 'Also works across Parquet/ORC cloud data lakes!',
  },
  {
    id: 'dbms-q21',
    track: 'DBMS',
    difficulty: 'Advanced',
    category: 'Transactions',
    question: 'How do you test Conflict Serializability using a Precedence Graph?',
    answer: 'Draw nodes for each transaction and directed edge `Ti → Tj` whenever Ti executes a conflicting op (`R-W`, `W-R`, or `W-W` on same item) before Tj. No cycle (DAG) = Conflict Serializable.',
    tip: 'Two reads (`R-R`) never create an edge!',
  },
  {
    id: 'dbms-q22',
    track: 'DBMS',
    difficulty: 'Advanced',
    category: 'Transactions',
    question: 'When can a schedule be View Serializable but NOT Conflict Serializable?',
    answer: 'Only when it contains Blind Writes (writing an item without reading it first). If there are no blind writes, Conflict Serializability and View Serializability are identical.',
    tip: 'Classic exam example: `R1(A), W2(A), W1(A), W3(A)`.',
  },
  {
    id: 'dbms-q23',
    track: 'DBMS',
    difficulty: 'Advanced',
    category: 'Concurrency',
    question: 'Why does Strict 2PL beat Basic 2PL in real DBMSs?',
    answer: 'Basic 2PL releases locks early during the shrinking phase, allowing dirty reads and cascading aborts. Strict 2PL holds ALL Exclusive (X) locks until COMMIT/ABORT, guaranteeing strict recoverability.',
    tip: 'Neither Basic nor Strict 2PL prevents deadlocks by itself.',
  },
  {
    id: 'dbms-q24',
    track: 'DBMS',
    difficulty: 'Advanced',
    category: 'Concurrency',
    question: 'Compare Wait-Die vs. Wound-Wait deadlock prevention.',
    answer: 'Both use transaction start timestamps: in Wait-Die (non-preemptive), older waits for younger, younger aborts. In Wound-Wait (preemptive), older aborts younger, younger waits for older.',
    tip: 'Both restart aborted transactions using their ORIGINAL timestamp to prevent starvation.',
  },
  {
    id: 'dbms-q25',
    track: 'DBMS',
    difficulty: 'Advanced',
    category: 'Concurrency',
    question: 'What are Multiple Granularity Intent Locks (`IS`, `IX`, `SIX`)?',
    answer: 'Lightweight lock flags placed on parent objects (DB → Table → Page) before locking a child row. They let table-level operations detect row locks in `O(1)` time without scanning millions of rows.',
    tip: '`SIX` = read the whole table while holding intent to update select rows.',
  },
  {
    id: 'dbms-q26',
    track: 'DBMS',
    difficulty: 'Advanced',
    category: 'Recovery',
    question: 'Why do modern DBMSs use `STEAL + NO-FORCE` buffer policies?',
    answer: 'STEAL lets RAM evict uncommitted pages freely (fast memory reuse → needs UNDO log). NO-FORCE skips forcing data pages at COMMIT (fast commits via sequential WAL → needs REDO log).',
    tip: 'Maximizes runtime speed while WAL guarantees full crash durability.',
  },
  {
    id: 'dbms-q27',
    track: 'DBMS',
    difficulty: 'Advanced',
    category: 'Recovery',
    question: 'Name the 3 phases of ARIES crash recovery and why it writes CLRs.',
    answer: '1) Analysis (find dirty pages & active loser txs), 2) Redo (repeat history forward), 3) Undo (roll back losers backward). CLRs (Compensation Log Records) ensure a crash during recovery never repeats undo work.',
    tip: 'ARIES = Algorithms for Recovery and Isolation Exploiting Semantics.',
  },
  {
    id: 'dbms-q28',
    track: 'DBMS',
    difficulty: 'Advanced',
    category: 'Storage Engines',
    question: 'How do LSM-Trees and Bloom Filters achieve massive write throughput?',
    answer: 'LSM-Trees turn random writes into fast sequential appends (`WAL → MemTable → immutable SSTable → Compaction`). Bloom Filters quickly rule out SSTables that definitely do NOT contain a key (zero false negatives).',
    tip: 'Powers Cassandra, RocksDB, LevelDB, and ScyllaDB.',
  },
  {
    id: 'dbms-q29',
    track: 'DBMS',
    difficulty: 'Advanced',
    category: 'Distributed',
    question: 'Why is Two-Phase Commit (2PC) called a blocking protocol?',
    answer: 'Once a shard votes YES in Phase 1 (Prepare), it must keep rows locked until Phase 2 arrives. If the Coordinator crashes in between, shards stay stuck waiting indefinitely.',
    tip: 'Microservices often prefer the Saga pattern with compensating actions.',
  },
  {
    id: 'dbms-q30',
    track: 'DBMS',
    difficulty: 'Advanced',
    category: 'Distributed',
    question: 'Explain Quorum Consistency (`R + W > N`) with an example.',
    answer: 'With `N = 3` replicas, setting `W = 2` and `R = 2` (`2 + 2 > 3`) guarantees read and write replica sets overlap by at least 1 node — ensuring readers always see the latest committed version.',
    tip: 'Also mention PACELC: even with no partition, you still trade Latency vs. Consistency.',
  },
];

export const SQL_CHALLENGES: SqlChallenge[] = [
  {
    id: 'sql-c01',
    difficulty: 'Beginner',
    title: 'Delivered High-Value Orders',
    prompt: 'Fetch order_id, city, and total_usd for all delivered ByteBite orders worth at least $40, sorted highest total first.',
    hint: 'Use WHERE with AND, then ORDER BY total_usd DESC.',
    solutionSql: `SELECT order_id, city, total_usd
FROM orders
WHERE status = 'delivered'
  AND total_usd >= 40
ORDER BY total_usd DESC;`,
    explanation: 'Filters early with WHERE and sorts descending on total_usd.',
  },
  {
    id: 'sql-c02',
    difficulty: 'Beginner',
    title: 'Case-Insensitive Spicy Dish Search',
    prompt: 'Find every dish name and price containing the word "spicy" regardless of uppercase/lowercase.',
    hint: 'PostgreSQL gives you ILIKE for case-insensitive matching.',
    solutionSql: `SELECT dish_name, price_usd
FROM menu_items
WHERE dish_name ILIKE '%spicy%'
ORDER BY price_usd ASC;`,
    explanation: 'ILIKE avoids wrapping dish_name in LOWER().',
  },
  {
    id: 'sql-c03',
    difficulty: 'Beginner',
    title: 'Orders With No Promo Code',
    prompt: 'List order_id and total_usd where no promo code was used, displaying "NONE" as a readable label.',
    hint: 'Use IS NULL in WHERE and COALESCE() in SELECT.',
    solutionSql: `SELECT order_id, total_usd, COALESCE(promo_code, 'NONE') AS promo_label
FROM orders
WHERE promo_code IS NULL;`,
    explanation: 'Never write `promo_code = NULL` — always use `IS NULL`.',
  },
  {
    id: 'sql-c04',
    difficulty: 'Beginner',
    title: 'Page 3 of the Menu (Deterministic)',
    prompt: 'Return Page 3 of menu_items showing 5 dishes per page, sorted by lowest price first safely.',
    hint: 'OFFSET = (3 - 1) * 5 = 10, and include item_id as a tie-breaker.',
    solutionSql: `SELECT item_id, dish_name, price_usd
FROM menu_items
ORDER BY price_usd ASC, item_id ASC
LIMIT 5 OFFSET 10;`,
    explanation: 'Adding item_id prevents tied dishes from shifting across pages.',
  },
  {
    id: 'sql-c05',
    difficulty: 'Beginner',
    title: 'Unique Cities + Top-Rated Unrated Last',
    prompt: 'List dishes sorted by highest rating first while ensuring NULL ratings always appear at the very bottom.',
    hint: 'PostgreSQL puts NULLs first on DESC sorts by default.',
    solutionSql: `SELECT dish_name, rating, price_usd
FROM menu_items
ORDER BY rating DESC NULLS LAST, item_id ASC;`,
    explanation: 'NULLS LAST overrides PostgreSQL’s default DESC behavior.',
  },
  {
    id: 'sql-c06',
    difficulty: 'Beginner',
    title: 'Atomic Loyalty Points Upsert',
    prompt: 'Insert customer maya@bytebite.app with 100 points — or add 100 points if her email already exists.',
    hint: 'Use INSERT ... ON CONFLICT (email) DO UPDATE and EXCLUDED.',
    solutionSql: `INSERT INTO customers (email, full_name, loyalty_points)
VALUES ('maya@bytebite.app', 'Maya Patel', 100)
ON CONFLICT (email)
DO UPDATE SET loyalty_points = customers.loyalty_points + EXCLUDED.loyalty_points
RETURNING customer_id, email, loyalty_points;`,
    explanation: 'Handles retries atomically without duplicate-key crashes.',
  },
  {
    id: 'sql-c07',
    difficulty: 'Intermediate',
    title: 'City Revenue Pivot With FILTER',
    prompt: 'Show total orders, delivered orders, and canceled orders side by side per city.',
    hint: 'Attach FILTER (WHERE status = ...) directly to COUNT(*).',
    solutionSql: `SELECT
    city,
    COUNT(*) AS total_orders,
    COUNT(*) FILTER (WHERE status = 'delivered') AS delivered_orders,
    COUNT(*) FILTER (WHERE status = 'canceled')  AS canceled_orders
FROM orders
GROUP BY city
ORDER BY total_orders DESC;`,
    explanation: 'Cleaner and shorter than repetitive SUM(CASE WHEN ...) blocks.',
  },
  {
    id: 'sql-c08',
    difficulty: 'Intermediate',
    title: 'Cities Earning At Least $1,000',
    prompt: 'Exclude canceled orders, group by city, and return only cities with delivered revenue >= $1,000.',
    hint: 'Use WHERE for row filtering and HAVING for aggregate filtering.',
    solutionSql: `SELECT city, SUM(total_usd) AS revenue
FROM orders
WHERE status = 'delivered'
GROUP BY city
HAVING SUM(total_usd) >= 1000
ORDER BY revenue DESC;`,
    explanation: 'Aggregates cannot be filtered inside WHERE.',
  },
  {
    id: 'sql-c09',
    difficulty: 'Intermediate',
    title: 'Customers Who Never Ordered (Anti-Join)',
    prompt: 'Return every customer who signed up but has zero matching rows in orders.',
    hint: 'LEFT JOIN orders and filter WHERE o.order_id IS NULL.',
    solutionSql: `SELECT c.customer_id, c.full_name, c.email
FROM customers c
LEFT JOIN orders o ON c.customer_id = o.customer_id
WHERE o.order_id IS NULL;`,
    explanation: 'Classic marketing win-back query using a LEFT JOIN anti-join.',
  },
  {
    id: 'sql-c10',
    difficulty: 'Intermediate',
    title: 'Latest Order Per Customer (DISTINCT ON)',
    prompt: 'Using PostgreSQL’s DISTINCT ON, fetch the single most recent order for each customer.',
    hint: 'ORDER BY must start with customer_id, followed by created_at DESC.',
    solutionSql: `SELECT DISTINCT ON (customer_id)
    customer_id, order_id, total_usd, created_at
FROM orders
ORDER BY customer_id, created_at DESC;`,
    explanation: 'Cleanest, shortest Postgres-native solution for latest-row-per-group.',
  },
  {
    id: 'sql-c11',
    difficulty: 'Intermediate',
    title: 'Second-Highest Priced Dish',
    prompt: 'Find the dish(es) with the second-highest distinct price without breaking on ties.',
    hint: 'Use DENSE_RANK() inside a CTE and filter rnk = 2.',
    solutionSql: `WITH ranked AS (
    SELECT dish_name, price_usd,
           DENSE_RANK() OVER (ORDER BY price_usd DESC) AS rnk
    FROM menu_items
)
SELECT dish_name, price_usd
FROM ranked
WHERE rnk = 2;`,
    explanation: 'DENSE_RANK handles tied top prices reliably unlike OFFSET 1.',
  },
  {
    id: 'sql-c12',
    difficulty: 'Intermediate',
    title: 'Customers Above Average Spend (CTE)',
    prompt: 'List customers whose total delivered spend beats the average customer spend.',
    hint: 'Aggregate per customer in a CTE, then compare to SELECT AVG(spend).',
    solutionSql: `WITH customer_spend AS (
    SELECT customer_id, SUM(total_usd) AS spend
    FROM orders
    WHERE status = 'delivered'
    GROUP BY customer_id
)
SELECT customer_id, spend
FROM customer_spend
WHERE spend > (SELECT AVG(spend) FROM customer_spend)
ORDER BY spend DESC;`,
    explanation: 'Keeps the query readable top-to-bottom in two logical steps.',
  },
  {
    id: 'sql-c13',
    difficulty: 'Intermediate',
    title: 'Paid Orders Missing From Payments (EXCEPT)',
    prompt: 'Find every order_id marked paid in orders that has no matching row in payments.',
    hint: 'Use EXCEPT between two SELECT order_id queries.',
    solutionSql: `SELECT order_id FROM orders WHERE status = 'paid'
EXCEPT
SELECT order_id FROM payments;`,
    explanation: 'Concise reconciliation query for finance pipelines.',
  },
  {
    id: 'sql-c14',
    difficulty: 'Intermediate',
    title: 'Filter Vegan High-Spice JSONB Dishes',
    prompt: 'Query menu_items where JSONB `meta` contains `{"vegan": true}` and spice level text equals `high`.',
    hint: 'Use `@>` for containment and `->>` for plain TEXT extraction.',
    solutionSql: `SELECT dish_name, meta ->> 'spice' AS spice_level
FROM menu_items
WHERE meta @> '{"vegan": true}'
  AND meta ->> 'spice' = 'high';`,
    explanation: 'Containment `@>` can hit a GIN index on `meta`.',
  },
  {
    id: 'sql-c15',
    difficulty: 'Advanced',
    title: 'Day-Over-Day Revenue Growth (LAG)',
    prompt: 'Show each day’s revenue, yesterday’s revenue, and dollar change.',
    hint: 'Use LAG(daily_revenue, 1, 0) OVER (ORDER BY order_date).',
    solutionSql: `SELECT
    order_date,
    daily_revenue,
    LAG(daily_revenue, 1, 0) OVER (ORDER BY order_date) AS prev_day,
    daily_revenue - LAG(daily_revenue, 1, 0) OVER (ORDER BY order_date) AS diff_usd
FROM daily_sales
ORDER BY order_date;`,
    explanation: 'Zero self-joins needed to compare consecutive rows.',
  },
  {
    id: 'sql-c16',
    difficulty: 'Advanced',
    title: '7-Day Moving Average Revenue',
    prompt: 'Compute a rolling 7-day average of daily_revenue rounded to 2 decimal places.',
    hint: 'Use ROWS BETWEEN 6 PRECEDING AND CURRENT ROW.',
    solutionSql: `SELECT
    order_date,
    daily_revenue,
    ROUND(AVG(daily_revenue) OVER (
        ORDER BY order_date
        ROWS BETWEEN 6 PRECEDING AND CURRENT ROW
    ), 2) AS moving_avg_7d
FROM daily_sales
ORDER BY order_date;`,
    explanation: 'Physical ROWS framing avoids surprises on tied dates.',
  },
  {
    id: 'sql-c17',
    difficulty: 'Advanced',
    title: 'Gapless 30-Day Revenue Chart',
    prompt: 'Return every date of the last 30 days alongside total revenue, showing $0 on days with zero orders.',
    hint: 'Generate dates with generate_series() and LEFT JOIN orders.',
    solutionSql: `WITH days AS (
    SELECT generate_series(CURRENT_DATE - 29, CURRENT_DATE, INTERVAL '1 day')::DATE AS day
)
SELECT d.day, COALESCE(SUM(o.total_usd), 0) AS revenue
FROM days d
LEFT JOIN orders o ON DATE_TRUNC('day', o.created_at)::DATE = d.day
GROUP BY d.day
ORDER BY d.day;`,
    explanation: 'Eliminates missing-date holes on BI line charts.',
  },
  {
    id: 'sql-c18',
    difficulty: 'Advanced',
    title: 'Top 3 Recent Orders Per Restaurant (LATERAL)',
    prompt: 'Fetch every restaurant along with its 3 most recent orders using a LATERAL join.',
    hint: 'Use LEFT JOIN LATERAL (... ORDER BY created_at DESC LIMIT 3) ON TRUE.',
    solutionSql: `SELECT r.name, latest.order_id, latest.total_usd
FROM restaurants r
LEFT JOIN LATERAL (
    SELECT o.order_id, o.total_usd
    FROM orders o
    WHERE o.restaurant_id = r.restaurant_id
    ORDER BY o.created_at DESC
    LIMIT 3
) AS latest ON TRUE;`,
    explanation: 'Preserves restaurants with 0 orders while limiting efficiently via index.',
  },
  {
    id: 'sql-c19',
    difficulty: 'Advanced',
    title: 'City & Status Subtotals + Grand Total',
    prompt: 'Compute delivered revenue subtotals by (city, status), by (city), and overall grand total in one query.',
    hint: 'Use GROUP BY ROLLUP (city, status).',
    solutionSql: `SELECT
    COALESCE(city, 'ALL CITIES') AS city,
    COALESCE(status, 'ALL STATUSES') AS status,
    SUM(total_usd) AS revenue
FROM orders
GROUP BY ROLLUP (city, status)
ORDER BY city, status;`,
    explanation: 'Replaces three stacked UNION ALL queries with one clean scan.',
  },
  {
    id: 'sql-c20',
    difficulty: 'Advanced',
    title: 'Find Slowest Queries (pg_stat_statements)',
    prompt: 'Query PostgreSQL telemetry for the top 5 SQL statements consuming the most total execution time.',
    hint: 'Query pg_stat_statements ordering by total_exec_time DESC LIMIT 5.',
    solutionSql: `SELECT
    calls,
    ROUND(mean_exec_time::NUMERIC, 2) AS avg_ms,
    ROUND(total_exec_time::NUMERIC, 2) AS total_ms,
    query
FROM pg_stat_statements
ORDER BY total_exec_time DESC
LIMIT 5;`,
    explanation: 'First query senior DBAs run during a live CPU spike.',
  },
];

import type { Chapter } from '../../types/curriculum';

export const dbmsPart2Chapters: Chapter[] = [
  {
    id: 'dbms-ch7-query-opt',
    track: 'dbms',
    numberLabel: 'Phase 3 · Lesson 7',
    title: 'Query Processing & Optimization Algorithms',
    tagline: 'How a DBMS turns declarative SQL into the fastest possible execution plan.',
    summary:
      'Learn query parsing/cost estimation, the 3 physical Join Algorithms (Nested Loop, Hash Join, Sort-Merge), predicate pushdown, and join ordering.',
    topics: [
      {
        id: 'dbms-cost-based-opt',
        title: 'Query Parsing, Relational Algebra Tree & Cost Estimation',
        subtitle: 'Why statistics turn a 30-second query into 5 milliseconds',
        readTimeMinutes: 7,
        storyHook:
          'There are `N!` ways to join `N` tables! For 6 tables that is **720 different join orders**. The **Cost-Based Optimizer (CBO)** uses table statistics and histograms to pick the cheapest plan automatically.',
        sections: [
          {
            heading: '1. The 3 Optimization Stages',
            body: [
              '1. **Parser & Binder:** Verifies SQL syntax, table names, columns, and permissions.',
              '2. **Logical Optimizer (Rewrite):** Applies algebraic rules (*predicate pushdown*, *projection pushdown*, constant folding).',
              '3. **Physical Optimizer (Cost-Based):** Estimates `CPU + Disk I/O cost` using row counts and column selectivity to pick indexes and join algorithms.',
            ],
          },
        ],
        exercise: {
          prompt: 'Which component estimates Disk I/O + CPU cost using table statistics to pick the fastest plan?',
          options: ['Cost-Based Optimizer (CBO)', 'Parser', 'WAL Logger', 'psql client'],
          answer: 'Cost-Based Optimizer (CBO)',
          explanation: 'The CBO evaluates alternative physical plans using stats from `ANALYZE`.',
        },
        toolbox: ['Cost-Based Optimizer', 'Selectivity', 'Histograms', 'I/O + CPU cost'],
      },
      {
        id: 'dbms-join-algorithms',
        title: 'Physical Join Algorithms: Nested Loop, Hash Join & Sort-Merge',
        subtitle: 'With I/O cost table, worked sizing, and when optimizers pick each',
        readTimeMinutes: 10,
        visualId: 'dbms-join-algo',
        storyHook:
          'Writing `INNER JOIN` tells the DBMS *what* to match — not *how*! Under the hood, choosing **Nested Loop** instead of **Hash Join** on two 1M-row tables turns a `0.4 s` query into a `12-minute` outage!',
        sections: [
          {
            heading: '1. Side-by-Side Comparison Table',
            body: ['Suppose outer table `R` has `N` rows and inner table `S` has `M` rows:'],
            tablePreview: {
              title: 'Physical Join Algorithms Compared',
              columns: ['Algorithm', 'Time Cost', 'Supports `<, >`?', 'Best Scenario'],
              rows: [
                ['Nested Loop (naive)', 'O(N × M)', 'Yes', 'Tiny tables only'],
                ['Index Nested Loop', 'O(N log M)', 'Yes', 'Small outer + indexed inner FK'],
                ['Hash Join', 'O(N + M)', 'No (`=` only)', 'Large unsorted equality joins!'],
                ['Sort-Merge Join', 'O(N + M) pre-sorted', 'Yes', 'Inputs already sorted by B+ Tree'],
              ],
            },
          },
          {
            heading: '2. Worked Hash Join Trace (Build & Probe)',
            body: [
              '• **Build Phase:** Always hash the **SMALLER** table (`customers`: 100k rows) into an in-memory hash table keyed by `customer_id`.',
              '• **Probe Phase:** Stream the larger table (`orders`: 10M rows) row by row, hashing `o.customer_id` to find matches in **`O(1)`** time!',
              '*Memory warning:* If the smaller table exceeds `work_mem`, PostgreSQL spills hash batches to disk (**Grace Hash Join**).',
            ],
          },
        ],
        exercise: {
          prompt: 'Which join algorithm is typically fastest for joining two large **unsorted** tables on an equality (`=`) condition?',
          options: ['Hash Join', 'Naive Nested Loop Join', 'Cross Join', 'Random Join'],
          answer: 'Hash Join',
          explanation: 'Hash Join runs in linear `O(N + M)` time by building a hash table on the smaller input.',
        },
        toolbox: ['Nested Loop Join', 'Hash Join', 'Sort-Merge Join', 'Grace Hash Join'],
      },
      {
        id: 'dbms-pushdown-ordering',
        title: 'Predicate Pushdown & Join Ordering Rules',
        subtitle: 'Filtering rows early so joins touch 100× less data',
        readTimeMinutes: 6,
        storyHook:
          'Joining 10 million orders with 1 million customers *before* filtering `WHERE city = \'Austin\'` wastes massive RAM. **Predicate Pushdown** moves `WHERE` filters *below* the join automatically!',
        sections: [
          {
            heading: '1. Classic Heuristic Rules',
            body: [
              '• **Predicate Pushdown:** Execute `σ` (WHERE) as early as possible to shrink intermediate row counts.',
              '• **Projection Pushdown:** Drop unneeded columns early so tuples stay tiny in RAM.',
              '• **Join Ordering:** Join the **most selective / smallest intermediate results first** (using Dynamic Programming for small `N`, genetic/heuristic search for huge `N`).',
            ],
          },
        ],
        exercise: {
          prompt: 'Moving a `WHERE` filter so it runs BEFORE a large JOIN is known as:',
          options: ['Predicate Pushdown', 'Deadlock Detection', 'Slotted Compacting', 'Sharding'],
          answer: 'Predicate Pushdown',
          explanation: 'Filtering rows early dramatically shrinks memory and CPU needed by downstream joins.',
        },
        toolbox: ['Predicate Pushdown', 'Projection Pushdown', 'Join Ordering'],
      },
    ],
  },
  {
    id: 'dbms-ch8-transactions',
    track: 'dbms',
    numberLabel: 'Phase 3 · Lesson 8',
    title: 'Transactions, Schedules & Serializability',
    tagline: 'Prove mathematically whether concurrent transactions stay safe.',
    summary:
      'Master ACID & transaction state machines, Read/Write anomalies, Conflict Serializability (Precedence Graph algorithm), and Recoverable/Cascadeless/Strict schedules.',
    topics: [
      {
        id: 'dbms-acid-states',
        title: 'ACID Properties & Transaction State Machine',
        subtitle: 'Active → Partially Committed → Committed (or Failed → Aborted)',
        readTimeMinutes: 7,
        storyHook:
          'A bank transfer deducts `$100` from Alice and adds `$100` to Bob. Knowing the exact lifecycle states shows **when** a crash rolls back vs. commits permanently.',
        sections: [
          {
            heading: '1. The 5 Transaction States',
            body: [
              '• **Active:** Running SQL statements.',
              '• **Partially Committed:** Final statement ran; waiting for WAL flush to disk.',
              '• **Committed:** Safely durable on disk — cannot be undone!',
              '• **Failed:** Error or crash occurred.',
              '• **Aborted:** All changes undone; database restored to pre-transaction state.',
            ],
          },
        ],
        exercise: {
          prompt: 'In which state has a transaction executed its final SQL statement but is NOT yet durable on disk?',
          options: ['Partially Committed', 'Committed', 'Active', 'Aborted'],
          answer: 'Partially Committed',
          explanation: 'It transitions to `Committed` only after WAL logs are safely flushed to durable storage.',
        },
        toolbox: ['ACID', 'Active / Partially Committed / Committed / Aborted'],
      },
      {
        id: 'dbms-conflict-serializability',
        title: 'Conflict Serializability & Precedence Graph Algorithm',
        subtitle: 'Worked trace on a real interleaved schedule step by step',
        readTimeMinutes: 11,
        visualId: 'dbms-precedence',
        storyHook:
          'Running transactions strictly one by one (*serial*) is safe but painfully slow. **Conflict Serializability** proves mathematically when an *interleaved* schedule gives the **exact same final database** as a serial order!',
        sections: [
          {
            heading: '1. When Do Two Operations Conflict?',
            body: [
              'Two ops conflict if **ALL 3** are true: (1) **different transactions**, (2) **same data item `X`**, AND (3) **at least one is a WRITE** (`R-W`, `W-R`, or `W-W`). Two reads (`R-R`) NEVER conflict!',
            ],
          },
          {
            heading: '2. Worked Precedence Graph Example',
            body: [
              'Trace Schedule `S`: **`R1(A), W1(A), R2(A), W2(A), R2(B), W1(B)`**',
              '• `W1(A)` before `R2(A)` → conflict on `A` → draw edge **`T1 → T2`**.',
              '• `W1(A)` before `W2(A)` → conflict on `A` → edge **`T1 → T2`** (already drawn).',
              '• `R2(B)` before `W1(B)` → conflict on `B` → draw edge **`T2 → T1`**!',
              'We have **`T1 → T2 → T1` (A CYCLE!)** → **NOT Conflict Serializable!**',
            ],
            tablePreview: {
              title: 'Quick Decision Table',
              columns: ['Graph Result', 'Conflict Serializable?', 'Equivalent Serial Order'],
              rows: [
                ['No cycle (DAG)', 'YES ✓', 'Topological sort order (e.g., T1 → T2 → T3)'],
                ['Has ANY cycle', 'NO ✗', 'None (unsafe interleaving)'],
              ],
            },
          },
        ],
        exercise: {
          prompt: 'A schedule’s Precedence Graph contains a cycle (`T1 → T2 → T1`). What does this prove?',
          options: [
            'The schedule is NOT conflict serializable',
            'The schedule is always strict',
            'Two reads conflicted',
            'The database is corrupted permanently',
          ],
          answer: 'The schedule is NOT conflict serializable',
          explanation: 'A cycle means no equivalent serial ordering exists without swapping conflicting operations.',
        },
        toolbox: ['Conflict pairs (RW/WR/WW)', 'Precedence Graph', 'Cycle check (DAG)'],
      },
      {
        id: 'dbms-recoverability',
        title: 'Recoverable, Cascadeless & Strict Schedules',
        subtitle: 'Preventing dirty reads and chain-reaction rollbacks',
        readTimeMinutes: 7,
        storyHook:
          'If `T2` reads an uncommitted value written by `T1`, and then `T1` rolls back — **`T2` must also roll back**! That chain reaction is a **cascading abort**.',
        sections: [
          {
            heading: '1. The Safety Hierarchy (Strict ⊂ Cascadeless ⊂ Recoverable)',
            body: [
              '• **Recoverable:** `T2` may only `COMMIT` *after* `T1` (whose write `T2` read) commits.',
              '• **Cascadeless (ACA):** `T2` may only **read** committed data (zero dirty reads → zero cascading aborts!).',
              '• **Strict:** `T2` may neither **read nor overwrite** `T1`’s uncommitted data until `T1` commits/aborts (easiest to recover!).',
            ],
          },
        ],
        exercise: {
          prompt: 'Which schedule type guarantees NO dirty reads and NO cascading aborts?',
          options: ['Cascadeless (and Strict)', 'Non-recoverable', 'Serial-only', 'Read-Uncommitted'],
          answer: 'Cascadeless (and Strict)',
          explanation: 'Preventing reads of uncommitted writes stops chain-reaction rollbacks completely.',
        },
        toolbox: ['Recoverable', 'Cascadeless (ACA)', 'Strict Schedule', 'Cascading abort'],
      },
    ],
  },
  {
    id: 'dbms-ch9-concurrency',
    track: 'dbms',
    numberLabel: 'Phase 3 · Lesson 9',
    title: 'Concurrency Control Algorithms',
    tagline: 'Enforce serializability in live engines using 2PL, deadlock avoidance, and MVCC.',
    summary:
      'Master Two-Phase Locking (2PL, Strict 2PL, Rigorous 2PL), Deadlock Handling (Wait-For Graph, Wait-Die, Wound-Wait), Timestamp Ordering, and MVCC.',
    topics: [
      {
        id: 'dbms-2pl',
        title: 'Two-Phase Locking (Basic, Strict & Rigorous 2PL)',
        subtitle: 'Growing phase acquires locks; shrinking phase releases them',
        readTimeMinutes: 8,
        storyHook:
          'Every real-world locking engine needs a simple rule to guarantee **conflict serializability** without building a Precedence Graph after the fact. That rule is **Two-Phase Locking (2PL)**!',
        sections: [
          {
            heading: '1. Shared (S) vs. Exclusive (X) Locks',
            body: [
              '• **Shared Lock (`S`):** Multiple readers can hold `S` simultaneously.',
              '• **Exclusive Lock (`X`):** Only one writer may hold `X` (blocks all other `S` and `X`).',
            ],
          },
          {
            heading: '2. The Three 2PL Variants',
            body: [
              '• **Basic 2PL:** Phase 1 (*Growing*): acquire locks only. Phase 2 (*Shrinking*): release locks only (no new locks!). Guarantees conflict serializability, **not** deadlock-free.',
              '• **Strict 2PL:** Holds ALL **Exclusive (`X`) locks** until `COMMIT`/`ABORT` → guarantees **Strict** recoverable schedules!',
              '• **Rigorous 2PL:** Holds ALL **`S` and `X` locks** until `COMMIT`/`ABORT`.',
            ],
          },
        ],
        exercise: {
          prompt: 'Which variant holds all Exclusive (X) locks until COMMIT/ABORT to prevent cascading rollbacks?',
          options: ['Strict 2PL', 'Basic 2PL', 'Static Hashing', 'Read Uncommitted'],
          answer: 'Strict 2PL',
          explanation: 'Strict 2PL guarantees both conflict serializability and strict recoverability.',
        },
        toolbox: ['S/X Locks', 'Basic 2PL', 'Strict 2PL', 'Rigorous 2PL'],
      },
      {
        id: 'dbms-deadlock-algos',
        title: 'Deadlock Handling: Wait-For Graph, Wait-Die & Wound-Wait',
        subtitle: 'Detecting or preventing circular lock waits automatically',
        readTimeMinutes: 7,
        storyHook:
          'Two-Phase Locking guarantees safety — **not freedom from deadlocks**! DBMSs handle deadlocks with **detection** (Wait-For Graph) or **prevention** (timestamp rules).',
        sections: [
          {
            heading: '1. Three Classic Strategies',
            body: [
              '• **Deadlock Detection (Wait-For Graph):** Periodically check for cycles (`T1 → T2 → T1`) and abort the youngest/cheapest victim (used by PostgreSQL & MySQL).',
              '• **Wait-Die (Non-preemptive):** *Older* transaction waits for younger; *younger* transaction dies (aborts) and restarts with its original timestamp.',
              '• **Wound-Wait (Preemptive):** *Older* transaction **wounds** (aborts) younger; *younger* waits for older.',
            ],
          },
        ],
        exercise: {
          prompt: 'In the **Wait-Die** deadlock prevention scheme, what happens when a *younger* transaction requests a lock held by an *older* transaction?',
          options: [
            'The younger transaction aborts ("dies") and restarts',
            'The older transaction aborts',
            'Both wait forever',
            'Locks are deleted',
          ],
          answer: 'The younger transaction aborts ("dies") and restarts',
          explanation: 'Wait-Die only lets older transactions wait for younger ones — preventing cycles.',
        },
        toolbox: ['Wait-For Graph', 'Wait-Die', 'Wound-Wait', 'Deadlock victim'],
      },
      {
        id: 'dbms-timestamp-mvcc',
        title: 'Timestamp Ordering (TO) & MVCC Overview',
        subtitle: 'Optimistic lock-free alternatives to heavy 2PL locking',
        readTimeMinutes: 7,
        storyHook:
          'Read-heavy web apps hate writers blocking readers. **MVCC** (used by PostgreSQL, MySQL InnoDB, Oracle) gives every reader a clean snapshot with **zero read locks**!',
        sections: [
          {
            heading: '1. Simple Comparison',
            body: [
              '• **Timestamp Ordering (TO):** Assigns each transaction a unique timestamp `TS(T)` at start. If an older transaction conflicts with a newer operation, it aborts — **deadlock-free**, but prone to starvation under high contention.',
              '• **MVCC (Multi-Version Concurrency Control):** Keeps multiple committed row versions (`xmin`/`xmax` in PostgreSQL) so readers never block writers and writers never block readers.',
            ],
          },
        ],
        exercise: {
          prompt: 'Which concurrency control approach keeps multiple row versions so readers never block writers?',
          options: ['MVCC', 'Strict 2PL', 'Static Hashing', '2PC'],
          answer: 'MVCC',
          explanation: 'MVCC serves consistent point-in-time snapshots without locking readers.',
        },
        toolbox: ['Timestamp Ordering', 'MVCC', 'Deadlock-free'],
      },
    ],
  },
  {
    id: 'dbms-ch10-recovery',
    track: 'dbms',
    numberLabel: 'Phase 4 · Lesson 10',
    title: 'Crash Recovery Algorithms (WAL & ARIES)',
    tagline: 'How databases bounce back from sudden power loss with zero lost commits.',
    summary:
      'Master Steal vs. No-Force buffer policies, Undo/Redo logging, Fuzzy Checkpoints, and the famous ARIES 3-phase recovery algorithm.',
    topics: [
      {
        id: 'dbms-steal-force',
        title: 'Buffer Policies: Steal / No-Steal & Force / No-Force',
        subtitle: 'Why modern DBMSs combine STEAL + NO-FORCE for top speed',
        readTimeMinutes: 7,
        storyHook:
          'If a database forced every dirty page to disk at `COMMIT` (*Force*), writes would crawl. If it forbade flushing uncommitted pages (*No-Steal*), giant transactions would blow up RAM!',
        sections: [
          {
            heading: '1. The 2×2 Buffer Policy Matrix',
            body: [
              '• **STEAL (fast RAM reuse):** Uncommitted dirty pages *may* flush to disk → requires **UNDO** logging if transaction aborts.',
              '• **NO-FORCE (fast COMMIT):** Committed pages do *not* need immediate random disk flush (WAL only!) → requires **REDO** logging after a crash.',
              'Modern engines (PostgreSQL, InnoDB, SQL Server) use **STEAL + NO-FORCE** for maximum runtime speed + full crash safety via WAL!',
            ],
          },
        ],
        exercise: {
          prompt: 'Which buffer policy requires **UNDO** logging on recovery?',
          options: ['STEAL', 'NO-STEAL', 'NO-FORCE', 'Read-only'],
          answer: 'STEAL',
          explanation: 'Because STEAL allows uncommitted changes onto disk, recovery must be able to UNDO them.',
        },
        toolbox: ['STEAL / NO-STEAL', 'FORCE / NO-FORCE', 'UNDO / REDO'],
      },
      {
        id: 'dbms-wal-checkpoints',
        title: 'Write-Ahead Logging (WAL) & Fuzzy Checkpoints',
        subtitle: 'Bounding recovery time so restarts take seconds, not hours',
        readTimeMinutes: 7,
        storyHook:
          'Without checkpoints, recovering after a crash would replay **every log record since the day the database was born**!',
        sections: [
          {
            heading: '1. Two Golden WAL Rules',
            body: [
              '1. Write the **UNDO** log record to disk *before* flushing a dirty page to disk.',
              '2. Flush all **REDO** log records to disk *before* returning `COMMIT` success.',
              '**Fuzzy Checkpoints** periodically record active transactions and dirty page IDs *without* freezing the database, bounding how far back crash recovery must scan.',
            ],
          },
        ],
        exercise: {
          prompt: 'What is the primary purpose of periodic Checkpoints in a DBMS?',
          options: [
            'Shorten crash recovery time by bounding how much WAL must be scanned',
            'Delete old user tables',
            'Disable concurrency',
            'Create foreign keys',
          ],
          answer: 'Shorten crash recovery time by bounding how much WAL must be scanned',
          explanation: 'Recovery starts from the latest valid checkpoint instead of the beginning of time.',
        },
        toolbox: ['WAL rules', 'LSN (Log Sequence Number)', 'Fuzzy Checkpoints'],
      },
      {
        id: 'dbms-aries-recovery',
        title: 'ARIES 3-Phase Crash Recovery Algorithm',
        subtitle: 'Worked WAL crash trace: Analysis → Redo → Undo + CLRs',
        readTimeMinutes: 10,
        visualId: 'dbms-aries',
        storyHook:
          'What happens if power dies right while `T1` **already committed** and `T2` is **halfway through updating Alice’s balance** — and then power dies a **second time** during recovery? **ARIES** handles even repeated crashes safely!',
        sections: [
          {
            heading: '1. Worked Crash Log Trace',
            body: ['Suppose the WAL contains these records right before power failed:'],
            tablePreview: {
              title: 'WAL Records Before Crash',
              columns: ['LSN', 'Record', 'Transaction Status at Crash'],
              rows: [
                [10, 'T1: UPDATE P1 ($100 → $150)', 'Winner (committed at LSN 30)'],
                [20, 'T2: UPDATE P2 ($500 → $400)', 'Loser (NEVER committed!)'],
                [30, 'T1: COMMIT', 'Durable ✓'],
                [40, 'CRASH ⚡', 'Power lost!'],
              ],
            },
          },
          {
            heading: '2. Tracing the 3 ARIES Phases',
            body: [
              '• **Phase 1 — Analysis:** Scans forward from the last checkpoint → discovers `T1` committed (winner) and **`T2` did NOT commit (loser)**, plus dirty pages `{P1, P2}`.',
              '• **Phase 2 — Redo (“Repeating History”):** Replays LSN 10 **and** LSN 20 forward so the database matches the exact state at LSN 39 (even `T2` temporarily!).',
              '• **Phase 3 — Undo:** Walks backward undoing ONLY loser **`T2`** (restoring `P2` back to `$500`) and appends a **CLR (Compensation Log Record)** so a second crash never repeats the undo!',
            ],
          },
        ],
        exercise: {
          prompt: 'What is the exact order of the 3 phases in the ARIES recovery algorithm?',
          options: ['Analysis → Redo → Undo', 'Undo → Redo → Analysis', 'Redo → Analysis → Commit', 'Checkpoint → Undo → Drop'],
          answer: 'Analysis → Redo → Undo',
          explanation: 'ARIES analyzes what happened, repeats history (Redo), and finally rolls back uncommitted losers (Undo).',
        },
        toolbox: ['ARIES', 'Analysis / Redo / Undo', 'CLR (Compensation Log Record)'],
      },
    ],
  },
  {
    id: 'dbms-ch11-distributed',
    track: 'dbms',
    numberLabel: 'Phase 4 · Lesson 11',
    title: 'Distributed DBMS: Replication, Sharding & 2PC',
    tagline: 'Scale beyond a single machine while coordinating writes across nodes.',
    summary:
      'Compare Sync vs. Async replication, horizontal Sharding & Consistent Hashing, and the Two-Phase Commit (2PC) atomic protocol.',
    topics: [
      {
        id: 'dbms-replication-sync-async',
        title: 'Replication: Synchronous vs. Asynchronous (Leader-Follower)',
        subtitle: 'Balancing zero data loss against write latency',
        readTimeMinutes: 7,
        storyHook:
          'If your primary database in Virginia dies, a replica in Ohio saves the business — **but only if** the latest orders actually reached Ohio!',
        sections: [
          {
            heading: '1. Sync vs. Async Tradeoff',
            body: [
              '• **Synchronous Replication:** Primary waits for follower confirmation before replying `COMMIT`. **Zero data loss**, higher write latency.',
              '• **Asynchronous Replication:** Primary replies immediately and streams WAL in the background. **Fast writes**, small risk of losing recent unshipped commits (*replication lag*).',
            ],
          },
        ],
        exercise: {
          prompt: 'Which replication mode guarantees zero data loss on sudden Primary failure?',
          options: ['Synchronous Replication', 'Asynchronous Replication', 'CSV Dump', 'Static Hashing'],
          answer: 'Synchronous Replication',
          explanation: 'Commits succeed only after at least one standby safely persists the WAL record.',
        },
        toolbox: ['Sync vs Async Replication', 'Leader-Follower', 'Replication lag'],
      },
      {
        id: 'dbms-sharding-consistent-hash',
        title: 'Horizontal Sharding & Consistent Hashing',
        subtitle: 'Splitting terabytes of write traffic across many servers',
        readTimeMinutes: 8,
        storyHook:
          'Read replicas only scale `SELECT`s. When writes outgrow a single giant server, **Sharding** splits rows across multiple independent database machines.',
        sections: [
          {
            heading: '1. Naive Modulo vs. Consistent Hashing',
            body: [
              '• **Naive `hash(key) % N`:** Adding a new server changes `N` → almost **every row moves**!',
              '• **Consistent Hashing (Hash Ring):** Maps both servers and keys onto a circle (`0..360°`). Adding a server moves **only ~`1/N` of the keys** (and *virtual nodes* prevent uneven hotspots!).',
            ],
          },
        ],
        exercise: {
          prompt: 'Why is Consistent Hashing preferred over `hash(key) % N` when scaling shards?',
          options: [
            'Adding/removing a shard moves only a small fraction of keys (~1/N)',
            'It eliminates all network cables',
            'It skips hashing completely',
            'It disables writes',
          ],
          answer: 'Adding/removing a shard moves only a small fraction of keys (~1/N)',
          explanation: 'Only keys adjacent to the added/removed node on the hash ring relocate.',
        },
        toolbox: ['Horizontal Sharding', 'Consistent Hashing', 'Virtual Nodes'],
      },
      {
        id: 'dbms-2pc',
        title: 'Two-Phase Commit (2PC) for Distributed Transactions',
        subtitle: 'Step-by-step coordinator protocol, failure modes & why it blocks',
        readTimeMinutes: 9,
        storyHook:
          'Alice’s account sits on **Shard 1** and Bob’s sits on **Shard 2**. Transferring `$100` must **either commit on BOTH shards or abort on BOTH shards** — never half-and-half!',
        sections: [
          {
            heading: '1. Prepare Phase & Commit Phase Trace',
            body: ['Trace a `$100` transfer coordinated between Shard 1 and Shard 2:'],
            tablePreview: {
              title: '2PC Message Sequence',
              columns: ['Phase', 'Coordinator Action', 'Shard 1 & Shard 2 Action'],
              rows: [
                ['1. Prepare', 'Sends PREPARE to all shards', 'Lock rows, flush WAL, vote YES or NO'],
                ['2a. All YES', 'Writes COMMIT log, sends COMMIT', 'Apply commit permanently & release locks'],
                ['2b. Any NO', 'Writes ABORT log, sends ABORT', 'Roll back changes & release locks'],
              ],
            },
          },
          {
            heading: '2. The Famous Weakness of 2PC',
            body: [
              '**2PC is a Blocking Protocol!** If a shard votes `YES` (promising to commit) and then the **Coordinator crashes** before sending Phase 2, that shard **cannot safely commit OR abort** — it stays locked until the coordinator recovers!',
              '*Modern workaround:* Microservices often use the **Saga Pattern** (compensating undo steps) instead of distributed 2PC locks.',
            ],
          },
        ],
        exercise: {
          prompt: 'In Two-Phase Commit (2PC), if 2 shards vote YES and 1 shard votes NO, what does the coordinator do?',
          options: ['Sends ABORT to all 3 shards', 'Commits the 2 YES shards only', 'Retries forever', 'Deletes the NO shard'],
          answer: 'Sends ABORT to all 3 shards',
          explanation: 'Atomicity requires unanimous `YES` votes to commit.',
        },
        toolbox: ['Two-Phase Commit (2PC)', 'Prepare / Commit', 'Blocking limitation', 'Saga pattern'],
      },
    ],
  },
  {
    id: 'dbms-ch12-cap-nosql',
    track: 'dbms',
    numberLabel: 'Phase 4 · Lesson 12',
    title: 'CAP Theorem, Quorum & Choosing the Right Database',
    tagline: 'Design real distributed systems with clear engineering tradeoffs.',
    summary:
      'Master CAP & PACELC theorems, Quorum read/write math (R + W > N), and choosing between RDBMS (OLTP), Data Warehouses (OLAP), and NoSQL.',
    topics: [
      {
        id: 'dbms-cap-pacelc',
        title: 'CAP & PACELC Theorems (Real-World Tradeoffs)',
        subtitle: 'Why you cannot have perfect consistency AND availability during a network split',
        readTimeMinutes: 8,
        visualId: 'dbms-cap',
        storyHook:
          'When a fiber cable breaks between your US-East and EU data centers, **a Partition (`P`) just happened**. You must choose: stop taking writes to stay accurate (`C`), or keep accepting writes and reconcile later (`A`).',
        sections: [
          {
            heading: '1. CAP & PACELC Simplified',
            body: [
              '• **CAP Theorem:** During a **Partition (`P`)**, a distributed DB can guarantee either **Consistency (`C`)** or **Availability (`A`)** — never both at once.',
              '• **PACELC Extension:** Even when there is *no* partition (**E**lse), you still trade off **Latency (`L`)** vs. **Consistency (`C`)** (e.g., sync vs. async replication!).',
            ],
          },
        ],
        exercise: {
          prompt: 'During a network partition (`P`), an **AP** database like Cassandra chooses to prioritize:',
          options: ['Availability over strong Consistency', 'Consistency over Availability', 'Disk size over CPU', 'SQL over JSON'],
          answer: 'Availability over strong Consistency',
          explanation: 'AP systems keep responding to requests and converge to consistency later (*eventual consistency*).',
        },
        toolbox: ['CAP Theorem', 'PACELC', 'CP vs AP', 'Eventual Consistency'],
      },
      {
        id: 'dbms-quorum-math',
        title: 'Quorum Reads & Writes (R + W > N)',
        subtitle: 'How DynamoDB & Cassandra tune consistency per query',
        readTimeMinutes: 7,
        storyHook:
          'With `N = 3` replicas, you can guarantee every read sees the latest write simply by choosing **`W = 2` and `R = 2`** (`2 + 2 > 3`)!',
        sections: [
          {
            heading: '1. The Quorum Formula',
            body: [
              'If **`W + R > N`**, the set of nodes read (`R`) and written (`W`) **must overlap by at least 1 replica** — guaranteeing the reader sees the newest version (strong consistency!).',
              '• Need ultra-fast writes? Set `W = 1, R = N`.',
              '• Need balanced HA + consistency? Set `N = 3, W = 2, R = 2`.',
            ],
          },
        ],
        exercise: {
          prompt: 'With `N = 5` replicas and `W = 3`, what is the MINIMUM `R` needed to guarantee `R + W > N`?',
          options: ['3', '2', '1', '5'],
          answer: '3',
          explanation: '`3 + 3 = 6 > 5`, guaranteeing at least one overlapping replica between write and read sets.',
        },
        toolbox: ['Quorum (R + W > N)', 'Strong vs Eventual Consistency'],
      },
      {
        id: 'dbms-oltp-olap-nosql',
        title: 'Choosing the Right DB: OLTP vs. OLAP vs. NoSQL',
        subtitle: 'A practical system-design selection matrix for real interviews',
        readTimeMinutes: 9,
        storyHook:
          'Using MongoDB for double-entry banking or PostgreSQL for petabyte analytics scans is fighting the wrong tool. Match your **workload pattern** to the right storage engine!',
        sections: [
          {
            heading: '1. Complete Database Selection Matrix',
            body: ['Use this exact table whenever a system-design interviewer asks “Which database would you pick?”:'],
            tablePreview: {
              title: 'Workload → Right Database Family',
              columns: ['Category', 'Storage Layout', 'Examples', 'Best For'],
              rows: [
                ['RDBMS (OLTP)', 'Row-oriented', 'PostgreSQL, MySQL', 'Orders, banking, ACID app source of truth'],
                ['Data Warehouse (OLAP)', 'Column-oriented', 'Snowflake, BigQuery, ClickHouse', 'BI dashboards, billions-row aggregations'],
                ['Key-Value', 'In-memory / Hash', 'Redis, DynamoDB', 'Caching, sessions, rate-limiting'],
                ['Document', 'JSON / BSON', 'MongoDB', 'Catalogs, CMS, flexible nested docs'],
                ['Wide-Column', 'LSM-Tree', 'Apache Cassandra', 'Massive multi-region write streams / logs'],
              ],
            },
          },
          {
            heading: '2. Why Row vs. Column Matters',
            body: [
              '• **Row stores (OLTP)** keep all columns of 1 order together → fetching or updating 1 row takes **1 disk read**.',
              '• **Column stores (OLAP)** group all `total_usd` values together → `SUM(total_usd)` skips every other column and compresses **10× tighter**!',
            ],
          },
        ],
        exercise: {
          prompt: 'Why are OLAP data warehouses (Snowflake, BigQuery, ClickHouse) typically **column-oriented** instead of row-oriented?',
          options: [
            'Analytics queries read only a few columns across millions of rows and compress similar values tightly',
            'Row databases cannot sum numbers',
            'Columns never use disk space',
            'To run single-row banking updates faster',
          ],
          answer: 'Analytics queries read only a few columns across millions of rows and compress similar values tightly',
          explanation: 'Columnar layouts skip unneeded columns completely during aggregation scans.',
        },
        toolbox: ['OLTP vs OLAP', 'Row vs Columnar', 'Redis / DynamoDB / Cassandra / Snowflake'],
      },
    ],
  },
];

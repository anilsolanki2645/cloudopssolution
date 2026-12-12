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
            heading: '1. What Problem It Solves & The 3 Optimization Stages',
            body: [
              'SQL is *declarative*: you describe **what** rows you want, not **how** to fetch them. Without an optimizer, the engine might scan a 50-million-row table sequentially even when an index could return 3 rows in 1 ms.',
              'Every SQL query flows through three stages before touching disk:',
            ],
            tablePreview: {
              title: 'From SQL Text to Executable Plan',
              columns: ['Stage', 'Input → Output', 'Primary Job'],
              rows: [
                ['1. Parser & Binder', 'SQL text → Validated AST', 'Checks syntax, table/column names, types, and user permissions'],
                ['2. Logical Optimizer', 'AST → Rewritten Relational Algebra', 'Applies always-safe rules: predicate pushdown, projection pruning, constant folding'],
                ['3. Physical Optimizer (CBO)', 'Algebra → Cheapest Execution Plan', 'Uses stats & histograms to pick index vs. seq scan and join algorithms'],
              ],
            },
          },
          {
            heading: '2. Worked Cost Estimation Formula & Selectivity Trace',
            body: [
              'The CBO scores each candidate plan using a simplified cost formula: **`Total Cost = (Page Reads × I/O Weight) + (Rows Processed × CPU Weight)`**. Because random disk I/O is far slower than CPU comparisons, saving page reads dominates.',
              'Suppose `orders` has **1,000,000 rows** across **10,000 pages**. A query asks for `WHERE status = \'refunded\'`. Histograms tell the CBO that `refunded` has **selectivity = 0.005 (0.5%)**, so estimated rows = `1,000,000 × 0.005 = 5,000`. Using an index costs ~5,000 random lookups (or far fewer via a bitmap index scan) instead of scanning all 10,000 pages — unless selectivity rises above ~15–20%, where a sequential scan wins.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Real-Life Analogy: GPS Routing',
              text: 'Think of the CBO like Google Maps. The Parser checks that your destination exists; the Logical Optimizer removes obvious detours; the Cost-Based Optimizer uses live traffic stats (table histograms) to compare highway vs. side-street routes and pick the lowest estimated travel time.',
            },
          },
          {
            heading: '3. Why Stale Statistics Break Query Plans',
            body: [
              'The CBO is only as accurate as the statistics collected by `ANALYZE` (PostgreSQL) or `ANALYZE TABLE` (MySQL). After a massive bulk load, the optimizer might still believe a 10M-row table has only 500 rows.',
              'When row estimates are off by 1,000×, the CBO can pick a catastrophic **Nested Loop** join instead of a **Hash Join**, turning a 20 ms query into a 30-second timeout.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Interview Trap: Explain vs. Explain Analyze',
              text: '`EXPLAIN` shows only the CBO’s *estimated* rows and costs. Always run `EXPLAIN ANALYZE` when debugging slow queries so you can compare estimated rows against **actual** rows and spot stale stats immediately.',
            },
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
            heading: '1. The Core Heuristic Rules',
            body: [
              '**Logical optimization** shrinks intermediate data volumes *before* expensive operators like joins, sorts, and aggregations ever run. Two algebraic rewrite rules deliver the biggest wins:',
              '• **Predicate Pushdown (`σ`):** Push `WHERE` filters as close to the base tables (even down into storage/Parquet files!) as possible so unneeded rows are discarded immediately.',
              '• **Projection Pushdown (`π`):** Drop unused columns early so every tuple in RAM is tiny and more rows fit inside CPU caches and sort buffers.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Real-Life Analogy: Packing for a Trip',
              text: 'Do you carry your entire closet to the airport and pick outfits at the gate? No — you filter down to only the clothes you need **at home** before lifting the suitcase. Predicate pushdown does the same thing for data.',
            },
          },
          {
            heading: '2. Worked Pushdown Trace (Before vs. After)',
            body: [
              'Suppose `orders` has **10,000,000 rows** and `customers` has **1,000,000 rows**, with only **5,000 customers** living in Austin (each averaging 10 orders):',
            ],
            tablePreview: {
              title: 'Impact of Pushing `WHERE city = \'Austin\'` Below the Join',
              columns: ['Execution Order', 'Rows Entering Join', 'Estimated Memory Work'],
              rows: [
                ['Naive: Join first → Filter later', '10M × 1M matched first', 'Massive hash table (~1M customers in RAM)'],
                ['Pushed down: Filter customers → Join', '5,000 customers × orders', '200× smaller hash table; fits easily in L3/RAM!'],
              ],
            },
          },
          {
            heading: '3. Join Ordering: Dynamic Programming vs. Heuristics',
            body: [
              'For `N` joined tables, the search space explodes factorially (`N!`). Joining the **most selective** (smallest resulting) tables first keeps every intermediate step compact.',
              '• **Small `N` (≤ 10–12 tables):** Engines like PostgreSQL use **Dynamic Programming** (System R style) to find the mathematically optimal left-deep or bushy join tree.',
              '• **Large `N` (> 12 tables):** Exhaustive search takes too long, so optimizers switch to greedy heuristics or **Genetic Query Optimization (GEQO)**.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Interview Trap: Outer Join Pushdown',
              text: 'You can freely push a filter on the *outer* side of a `LEFT JOIN` below the join. However, pushing a filter on the *nullable* (right) table below a `LEFT JOIN` changes its meaning into an `INNER JOIN` because it removes unmatched NULL-padded rows!',
            },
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
            heading: '1. The Four ACID Guarantees',
            body: [
              'A **transaction** groups one or more SQL statements into a single logical unit of work. **ACID** defines the four promises a relational DBMS makes even when power fails or thousands of users hit the same rows at once:',
            ],
            tablePreview: {
              title: 'ACID Properties at a Glance',
              columns: ['Property', 'Plain-English Guarantee', 'Mechanism That Enforces It'],
              rows: [
                ['Atomicity', 'All operations succeed, or NONE do', 'Undo logging / WAL rollback'],
                ['Consistency', 'DB moves from one valid rule-abiding state to another', 'Constraints, triggers, app rules'],
                ['Isolation', 'Concurrent transactions do not corrupt each other', 'Locking (2PL) or MVCC'],
                ['Durability', 'Once committed, data survives crashes and power loss', 'WAL flush (fsync) to disk'],
              ],
            },
          },
          {
            heading: '2. The 5 Transaction States',
            body: [
              'Every transaction walks through a strict state machine from `BEGIN` to finish:',
              '• **Active:** Initial state while SQL reads and writes are actively executing in memory.',
              '• **Partially Committed:** The final statement finished running, *but* commit WAL records are not yet safely flushed to durable disk.',
              '• **Committed:** The commit log record hit durable storage — the change is now permanent and **cannot be undone**.',
              '• **Failed:** Normal execution can no longer continue (constraint violation, deadlock abort, or server crash).',
              '• **Aborted:** All uncommitted changes have been rolled back; the database is restored to its pre-transaction state.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Real-Life Analogy: Pressing "Send" on a Wire Transfer',
              text: '`Active` is filling out the transfer form. `Partially Committed` is the spinner right after you click Send — the bank still has to record the receipt. `Committed` is the confirmation number on screen: even if your phone battery dies now, the transfer is permanent.',
            },
          },
          {
            heading: '3. Crash Timing: Roll Back or Keep?',
            body: [
              'If power dies while a transaction is **Active** or **Partially Committed**, recovery sees no durable `COMMIT` record in the WAL and **rolls it back** to guarantee Atomicity.',
              'If power dies even **1 millisecond after** the `COMMIT` record is flushed to disk (`Committed`), recovery **replays** the change via Redo logging to guarantee Durability.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Interview Trap: Consistency in ACID vs. CAP',
              text: 'In **ACID**, *Consistency* means preserving business invariants (like `balance >= 0` or total money unchanged). In **CAP**, *Consistency* (linearizability) means every distributed node sees the exact same latest write.',
            },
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
            heading: '1. Why Uncontrolled Interleaving Breaks Durability',
            body: [
              'Serializability ensures a schedule *looks* like a valid serial order when nothing fails. **Recoverability** solves a different problem: what happens when a transaction **aborts** halfway through?',
              'Consider this disaster trace: `T1: W(X=500)` → `T2: R(X)` (reads `500`) → `T2: COMMIT` → `T1: ABORT`! Because `T2` already told the user it committed based on phantom data that never existed, the DBMS **cannot** undo `T2`. That schedule is **non-recoverable**.',
            ],
          },
          {
            heading: '2. The Safety Hierarchy (Strict ⊂ Cascadeless ⊂ Recoverable)',
            body: [
              'Each level adds a tighter rule on reading or overwriting uncommitted writes from another transaction:',
            ],
            tablePreview: {
              title: 'Schedule Recoverability Levels',
              columns: ['Schedule Type', 'Rule on Uncommitted Write `W1(X)`', 'Dirty Reads?', 'Cascading Aborts?'],
              rows: [
                ['Recoverable', '`T2` may read `X`, but may only COMMIT *after* `T1` commits', 'Possible', 'Possible'],
                ['Cascadeless (ACA)', '`T2` may only READ `X` *after* `T1` commits or aborts', 'Never ✓', 'Never ✓'],
                ['Strict', '`T2` may neither READ nor WRITE `X` until `T1` commits or aborts', 'Never ✓', 'Never ✓'],
              ],
            },
          },
          {
            heading: '3. Why Real Engines Demand Strict Schedules',
            body: [
              'With **Strict** schedules, rolling back `T1` is trivially safe: just restore the before-image of `X` from the undo log. No other transaction has read *or* overwritten `X` in the meantime, so you never clobber another transaction’s committed update.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Real-Life Analogy: Editing an Unpublished Draft',
              text: 'If a coworker emails a client quoting a price from your *unsaved draft* before you delete it, you have a cascading mess. **Cascadeless** schedules wait until you publish before anyone reads; **Strict** schedules lock the file completely until you finish.',
            },
          },
          {
            heading: '4. Common Interview Pitfall: Serializable vs. Recoverable',
            body: [
              'Do not assume conflict serializability automatically makes a schedule safe when crashes or aborts happen:',
            ],
            callout: {
              type: 'watch-out',
              title: 'Interview Trap: Serializable ≠ Recoverable',
              text: 'A schedule can be **Conflict Serializable** yet still **Non-Recoverable**! In `W1(X), R2(X), C2, A1`, the precedence graph is simply `T1 → T2` (no cycle!), yet it violates durability because `T2` committed after reading aborted data from `T1`.',
            },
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
            heading: '1. Shared (S) vs. Exclusive (X) Lock Compatibility',
            body: [
              'Lock-based concurrency control coordinates access using two core lock modes. **Shared (`S`) locks** allow concurrent reads, while **Exclusive (`X`) locks** isolate writes so no other transaction sees half-finished changes.',
            ],
            tablePreview: {
              title: 'Lock Compatibility Matrix',
              columns: ['Requested Lock \\ Held Lock', 'No Lock', 'Shared (S)', 'Exclusive (X)'],
              rows: [
                ['Shared (S) — Read', 'Granted ✓', 'Granted ✓', 'Wait ⏳'],
                ['Exclusive (X) — Write', 'Granted ✓', 'Wait ⏳', 'Wait ⏳'],
              ],
            },
          },
          {
            heading: '2. Comparing Basic, Strict & Rigorous 2PL',
            body: [
              '**Two-Phase Locking (2PL)** enforces two distinct phases for every transaction: in the **Growing Phase** it may only *acquire* locks; once it releases its very first lock, it enters the **Shrinking Phase** and may only *release* locks (never request a new one).',
              'The moment a transaction hits its **lock point** (its maximum lock set) defines its equivalent serial order.',
            ],
            tablePreview: {
              title: 'The 3 Variants of 2PL',
              columns: ['Variant', 'When Locks Are Released', 'Recoverability Guarantee', 'Deadlock-Free?'],
              rows: [
                ['Basic 2PL', 'Anytime in shrinking phase', 'Conflict serializable only (can cascade!)', 'No'],
                ['Strict 2PL', 'ALL `X` locks held until COMMIT/ABORT', 'Strict + Cascadeless ✓', 'No'],
                ['Rigorous 2PL', 'ALL `S` and `X` locks held until COMMIT/ABORT', 'Strict + serial order = commit order', 'No'],
              ],
            },
          },
          {
            heading: '3. Worked Trace & Common Interview Pitfall',
            body: [
              'Trace `T1`: `Lock-S(A) → Read(A) → Lock-X(B) → Write(B) → COMMIT → Unlock(A), Unlock(B)`. Because `T1` acquires **both** locks before releasing either, it obeys Rigorous 2PL. If `T1` released `S(A)` *before* requesting `X(B)`, it would violate 2PL and allow non-serializable interleavings.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Interview Trap: 2PL Guarantees Safety, NOT Liveness',
              text: 'Even **Rigorous 2PL** can **deadlock**! If `T1` holds `X(A)` and requests `X(B)` while `T2` holds `X(B)` and requests `X(A)`, both stay stuck forever until a deadlock detector or timeout aborts one of them.',
            },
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
            heading: '1. Deadlock Detection: The Wait-For Graph (WFG)',
            body: [
              'In a **Wait-For Graph**, each active transaction is a node, and a directed edge `T1 → T2` means “`T1` is blocked waiting for a lock held by `T2`.”',
              'If the DBMS detects a **cycle** (for example `T1 → T2 → T3 → T1`), a deadlock exists! Most engines (PostgreSQL, MySQL InnoDB) run this check periodically, pick a **victim** (typically the youngest or least-work transaction), abort it, and release its locks so the others finish.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Real-Life Analogy: 4-Way Intersection Gridlock',
              text: 'Four cars pull into an intersection simultaneously, each waiting for the car on its right to move. Detection calls a tow truck to remove one car (victim rollback). Prevention puts a strict priority rule on age so cars never form a closed loop in the first place.',
            },
          },
          {
            heading: '2. Deadlock Prevention: Wait-Die vs. Wound-Wait',
            body: [
              'Timestamp-based prevention assigns each transaction `TS(T)` at start (**smaller timestamp = older**). When requester `Ti` wants a lock held by `Tj`, compare their ages:',
            ],
            tablePreview: {
              title: 'Wait-Die vs. Wound-Wait Decision Table',
              columns: ['Scenario', 'Wait-Die (Non-Preemptive)', 'Wound-Wait (Preemptive)'],
              rows: [
                ['Older `Ti` requests lock held by younger `Tj`', '`Ti` **waits** for `Tj`', '`Ti` **wounds** (aborts) `Tj` and takes lock'],
                ['Younger `Ti` requests lock held by older `Tj`', '`Ti` **dies** (aborts itself)', '`Ti` **waits** for `Tj`'],
                ['Typical rollbacks', 'More unnecessary aborts', 'Fewer aborts; older jobs finish fast'],
              ],
            },
          },
          {
            heading: '3. Preventing Starvation on Restart',
            body: [
              'Wait-Die and Wound-Wait both guarantee **zero cycles** because wait edges always flow in one strict timestamp direction (Wait-Die: old→young; Wound-Wait: young→old).',
              'Crucial detail: when an aborted transaction restarts, it **MUST keep its original timestamp `TS(T)`**! Otherwise, a long-running query could be repeatedly aborted by newer transactions forever (**starvation**).',
            ],
            callout: {
              type: 'watch-out',
              title: 'Interview Trap: Wait-For Graph vs. Precedence Graph',
              text: 'A **Precedence Graph** checks *conflict serializability* (edges from operation order). A **Wait-For Graph** checks *deadlocks* (edges from blocked lock requests). Both look for cycles, but they measure completely different things!',
            },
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
            heading: '1. Basic Timestamp Ordering (TO) Worked Trace',
            body: [
              '**Timestamp Ordering** decides serial order *up front* using each transaction’s start timestamp `TS(T)`. Every data item `X` tracks two values: **`R-TS(X)`** (largest timestamp that read `X`) and **`W-TS(X)`** (largest timestamp that wrote `X`).',
              'Suppose `T1` (`TS = 10`) starts before `T2` (`TS = 20`). `T2` writes `X`, setting `W-TS(X) = 20`. Next, older `T1` tries to read `X`. Because **`TS(T1) < W-TS(X)`** (`10 < 20`), `T1` is trying to read from the “future” — so `T1` **aborts and restarts** with a brand-new timestamp!',
              'Because no transaction ever waits on a lock, TO is **100% deadlock-free**, though heavy contention causes frequent aborts.',
            ],
          },
          {
            heading: '2. How MVCC Works Under the Hood',
            body: [
              'Instead of overwriting a row in place and blocking readers, **Multi-Version Concurrency Control (MVCC)** appends a **new physical version** of the row on every `UPDATE`.',
              'Each row version stores visibility metadata (such as `xmin` = creating transaction ID and `xmax` = deleting/updating transaction ID in PostgreSQL). Every transaction reads the newest committed version whose `xmin` was visible when its **snapshot** began.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Real-Life Analogy: Google Docs Version History',
              text: 'Imagine reading a printed copy of a document taken at 9:00 AM while your coworker edits the live draft at 9:05 AM. You never block their typing, and they never rip the page out of your hands — you each see a consistent version!',
            },
          },
          {
            heading: '3. Comparing 2PL, Timestamp Ordering & MVCC',
            body: [
              'Different engines combine these techniques — for instance, PostgreSQL uses **MVCC** for reads and row-level locks only for conflicting concurrent writes:',
            ],
            tablePreview: {
              title: 'Concurrency Control Approaches Compared',
              columns: ['Approach', 'Readers Block Writers?', 'Deadlocks Possible?', 'Main Cost / Tradeoff'],
              rows: [
                ['Strict 2PL', 'Yes (S blocks X)', 'Yes (needs WFG)', 'Lock contention on hot rows'],
                ['Timestamp Ordering', 'No locks used', 'No (deadlock-free ✓)', 'High abort rate under contention'],
                ['MVCC', 'Never ✓', 'Only on write-write locks', 'Storage bloat (needs VACUUM/GC)'],
              ],
            },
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
            heading: '1. The Buffer Manager Dilemma',
            body: [
              'Databases modify **data pages in RAM** (the buffer pool), not directly on disk. When RAM fills up — or when a transaction commits — the buffer manager must answer two independent policy questions:',
              '• **STEAL vs. NO-STEAL:** May the buffer manager flush an *uncommitted* dirty page to disk to free up RAM?',
              '• **FORCE vs. NO-FORCE:** Must the buffer manager flush *all* dirty pages of a transaction to disk before returning `COMMIT`?',
            ],
            tablePreview: {
              title: 'The 2×2 Buffer Policy Matrix',
              columns: ['Policy Combo', 'Runtime Speed', 'Logging Needed for Crash Recovery', 'Real-World Use'],
              rows: [
                ['NO-STEAL + FORCE', 'Slowest (stalls on COMMIT & OOM)', 'None! (very simple recovery)', 'Toy / textbook engines'],
                ['NO-STEAL + NO-FORCE', 'Moderate (risks RAM exhaustion)', 'REDO only', 'Specialized in-memory DBs'],
                ['STEAL + FORCE', 'Slow COMMIT (random disk I/O)', 'UNDO only', 'Rarely used'],
                ['STEAL + NO-FORCE', 'Fastest ✓ (sequential WAL only)', 'BOTH UNDO + REDO', 'PostgreSQL, InnoDB, SQL Server'],
              ],
            },
          },
          {
            heading: '2. Why Modern Engines Choose STEAL + NO-FORCE',
            body: [
              'Randomly writing 50 scattered dirty table pages on every `COMMIT` (**FORCE**) destroys throughput. Instead, engines write a single fast **sequential append** to the WAL on commit (**NO-FORCE**), and let background writers lazily flush dirty pages later.',
              'Meanwhile, allowing eviction of uncommitted pages (**STEAL**) lets a 10 GB bulk update run smoothly on a server with only 2 GB of RAM.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Real-Life Analogy: Clearing a Restaurant Kitchen Counter',
              text: '**NO-STEAL** means you cannot move an unfinished dish off the counter until the table pays — you run out of space instantly. **FORCE** means you refuse to take the customer’s receipt until every dirty pan is scrubbed and shelved. **STEAL + NO-FORCE** keeps a fast order log (WAL) so the kitchen moves at top speed!',
            },
          },
          {
            heading: '3. Remember the Recovery Mapping',
            body: [
              '• **STEAL ⇒ UNDO:** Because uncommitted bytes might already sit on disk after a crash, recovery must be able to reverse them back to their old values.',
              '• **NO-FORCE ⇒ REDO:** Because committed bytes might still be sitting only in lost RAM when power dies, recovery must be able to replay them from the WAL.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Interview Trap: Mixing Up UNDO and REDO',
              text: 'Easy mnemonic: **S**teal needs **U**ndo (Wait: *Steal* puts **U**ncommitted data on disk → **U**ndo it!). **No-Force** leaves **C**ommitted data in volatile RAM → **R**edo it from the WAL.',
            },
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
            heading: '1. The Two Golden WAL Rules & LSNs',
            body: [
              'Every log record gets a monotonically increasing **LSN (Log Sequence Number)**, and every data page records its **`pageLSN`** (the latest log record already applied to that page). To keep `STEAL + NO-FORCE` 100% crash-safe, **Write-Ahead Logging (WAL)** enforces two unbreakable rules:',
              '1. **UNDO Rule (before eviction):** Flush the *log record* (containing the before-image) to disk **before** flushing the modified dirty data page to disk.',
              '2. **REDO Rule (before commit):** Flush *all* log records of a transaction (including its `COMMIT` record) to disk **before** acknowledging `COMMIT` success to the client.',
            ],
          },
          {
            heading: '2. Worked Sequence: Why Order Matters',
            body: [
              'Trace a `$100` balance update on Page `P42` (`LSN = 505`):',
            ],
            tablePreview: {
              title: 'Safe WAL Write Sequence',
              columns: ['Step', 'Action', 'State If Power Dies Right Here'],
              rows: [
                ['1', 'Modify `P42` in RAM (`pageLSN = 505`)', 'RAM lost; disk still has old value (safe)'],
                ['2', 'Append `LSN 505` + `COMMIT` to WAL & `fsync`', 'Log durable; recovery will REDO `P42` (safe)'],
                ['3', 'Return `COMMIT OK` to client', 'Client trusts durability because WAL is on disk'],
                ['4', 'Background writer flushes `P42` to disk', 'Page matches WAL; no redo needed on restart'],
              ],
            },
          },
          {
            heading: '3. Fuzzy Checkpoints (Zero-Freeze Recovery Bounds)',
            body: [
              'A naive checkpoint freezes all writes while flushing every dirty page to disk, causing nasty latency spikes. Instead, modern engines use **Fuzzy Checkpoints**: the DBMS writes a tiny `BEGIN_CHECKPOINT` and `END_CHECKPOINT` record listing only the **active transactions** and **dirty page table** *without* blocking live queries.',
              'On restart, recovery jumps straight to the last valid checkpoint LSN instead of replaying gigabytes of ancient logs.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Real-Life Analogy: Bookmarks in a Thick Novel',
              text: 'Think of the WAL as a diary recording every change since Day 1. A **Checkpoint** is a verified summary bookmark you drop every 5 minutes. If you lose your place (a crash), you resume from the latest bookmark instead of re-reading from Chapter 1.',
            },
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
            heading: '1. How Leader-Follower Replication Works',
            body: [
              'In **Leader-Follower (Primary-Replica) replication**, all writes go to a single **Leader** node, which appends them to its WAL and streams those log records to one or more read-only **Followers** (replicas).',
              'Replication solves two distinct problems: **High Availability** (fail over if the leader dies) and **Read Scaling** (serve `SELECT` queries from replicas). The big engineering decision is *when* the leader acknowledges `COMMIT`.',
            ],
            tablePreview: {
              title: 'Sync vs. Semi-Sync vs. Async Replication',
              columns: ['Mode', 'Leader Waits For...', 'Write Latency', 'Data Loss on Leader Crash (RPO)'],
              rows: [
                ['Synchronous', 'ALL followers to confirm WAL', 'Highest (slowest replica wins)', 'Zero (RPO = 0) ✓'],
                ['Semi-Synchronous', 'At least 1 follower to confirm WAL', 'Moderate (1 network RTT)', 'Zero if ≥ 1 standby survives ✓'],
                ['Asynchronous', 'No follower (returns immediately)', 'Lowest (local disk only) ✓', 'Recent unshipped lag (seconds)'],
              ],
            },
          },
          {
            heading: '2. Worked Latency & Failover Trace',
            body: [
              'Suppose your leader is in `us-east-1` (Virginia) and a replica is in `us-west-2` (Oregon) with a **70 ms round-trip time (RTT)**:',
              '• Under **Synchronous** mode, *every* single `COMMIT` pays at least **70 ms** of extra network wait. If the Oregon link drops, writes **stall** completely!',
              '• Under **Asynchronous** mode, `COMMIT` finishes in **~2 ms**, but if Virginia catches fire 200 ms after an order was confirmed, that order might never have crossed the wire — causing **data loss** upon promotion.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Real-Life Analogy: CC’ing Your Coworker on an Email',
              text: '**Async** is sending a letter and immediately telling your boss “done!” while the courier is still biking to Ohio. **Sync** is refusing to say “done!” until Ohio phones back holding the letter in their hand.',
            },
          },
          {
            heading: '3. The Read-Your-Own-Writes Pitfall',
            body: [
              'With async replicas, a user updates their profile picture on the Leader, immediately refreshes the page, and hits a lagging Follower — seeing their *old* picture vanish!',
            ],
            callout: {
              type: 'watch-out',
              title: 'Interview Trap: Solving Replication Lag Reads',
              text: 'Even in an async cluster, you can prevent jarring UX bugs by routing a user’s reads to the **Leader** for a few seconds after they write (or tracking the write’s LSN until the follower catches up).',
            },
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
            heading: '1. The Problem With Naive Modulo Hashing',
            body: [
              'Suppose you split `users` across **3 shards** using `shard = hash(user_id) % 3`. User `10` hashes to `10`, so `10 % 3 = 1` (Shard 1). User `11` lands on Shard 2 (`11 % 3 = 2`).',
              'Now traffic grows and you add a 4th shard (`N = 4`). Suddenly `10 % 4 = 2` and `11 % 4 = 3` — roughly **75% (`(N-1)/N`) of ALL keys** change owners at once! Rebalancing terabytes triggers a massive network storm and cache miss outage.',
            ],
          },
          {
            heading: '2. Consistent Hashing & Virtual Nodes',
            body: [
              '**Consistent Hashing** places both servers and keys onto a circular **hash ring** (`0` to `2³² - 1`). Each key walks clockwise around the ring and lives on the **first server it encounters**.',
              'When you add a 4th server to the ring, it only takes ownership of keys sitting between itself and its counter-clockwise neighbor — moving only **`~1/N` (25%)** of the data instead of 75%!',
              'To stop one unlucky server from getting a huge arc of the ring (a **hotspot**), systems assign each physical server **100–200 Virtual Nodes (vnodes)** scattered evenly around the circle.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Real-Life Analogy: Pizza Slices on a Clock Face',
              text: 'Imagine 3 friends dividing a 12-hour clock face (12–4, 4–8, 8–12). When a 4th friend sits down at 2 o’clock, only the friend who owned 12–4 gives up half their slice (12–2). The other two friends don’t move a single crumb!',
            },
          },
          {
            heading: '3. Comparing Sharding Strategies',
            body: [
              'Hash partitioning isn’t the only option — range and directory sharding fit different query patterns:',
            ],
            tablePreview: {
              title: 'Horizontal Sharding Strategies Compared',
              columns: ['Strategy', 'How Rows Are Routed', 'Strength', 'Weakness'],
              rows: [
                ['Range Sharding', 'By key range (e.g. A–M, N–Z)', 'Fast range scans (`BETWEEN`)', 'Hotspots on newest timestamps/IDs'],
                ['Modulo `hash(k) % N`', 'Simple remainder math', 'Even distribution', 'Resizing moves nearly ALL keys'],
                ['Consistent Hashing', 'Clockwise on hash ring + vnodes', 'Minimal remapping (`~1/N`) ✓', 'Cross-shard joins & range scans are hard'],
              ],
            },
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
            heading: '1. CAP Theorem During a Network Partition',
            body: [
              'In any distributed database spanning multiple nodes, network links *will* eventually drop packets or split (**Partition, `P`**). CAP proves that **when `P` happens**, you must choose between two competing guarantees:',
              '• **Consistency (`C` — linearizability):** Every read returns the most recent write or an error. If the two sides cannot talk, one side must **reject writes** to avoid diverging.',
              '• **Availability (`A`):** Every non-failing node answers every request with a non-error response — even if that answer is temporarily **stale**.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Real-Life Analogy: Two Bank Branches With Cut Phone Lines',
              text: 'Alice has `$100` in her account. A storm cuts the phone line between the New York and London branches. **CP** (Consistency): London freezes withdrawals until the line returns so Alice can’t withdraw `$100` twice. **AP** (Availability): Both branches stay open and let Alice withdraw, reconciling any overdraft later.',
            },
          },
          {
            heading: '2. PACELC: The Normal-Case Tradeoff You Pay Every Day',
            body: [
              'Network partitions are rare, yet engineers make tradeoffs *every millisecond* even when the network is healthy. **PACELC** finishes the story: **if `P`**, choose **`A` or `C`**; **Else (`E`)**, choose **`L` (Latency)** or **`C` (Consistency)**:',
            ],
            tablePreview: {
              title: 'Popular Databases Classified by PACELC',
              columns: ['Database', 'If Partition (`P`)', 'Else Healthy (`E`)', 'Typical Workload'],
              rows: [
                ['Spanner / CockroachDB', 'CP (stay consistent)', 'PC (pay latency for sync)', 'Global banking, ledgers'],
                ['MongoDB (default)', 'CP (single primary)', 'PC (strong primary reads)', 'Document stores, catalogs'],
                ['Cassandra / DynamoDB (default)', 'AP (stay available)', 'EL (low-latency async)', 'Shopping carts, IoT, feeds'],
              ],
            },
          },
          {
            heading: '3. Busting the Biggest CAP Myth',
            body: [
              'In real interviews, never say “a distributed database can pick *any 2* of C, A, and P — like CA.”',
            ],
            callout: {
              type: 'watch-out',
              title: 'Interview Trap: Why "CA" Does Not Exist in Distributed DBs',
              text: 'You **cannot opt out of network partitions (`P`)** on real hardware. Therefore, a distributed system is always choosing **`CP` vs. `AP`** during a partition. Only a *single-node* database has no network to partition.',
            },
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
            heading: '1. The Quorum Formula & Pigeonhole Intuition',
            body: [
              'In leaderless databases (Cassandra, DynamoDB, Riak), every key is replicated across **`N`** nodes. You tune consistency per request by choosing two numbers:',
              '• **`W` (Write Quorum):** How many replicas must acknowledge a write before it succeeds.',
              '• **`R` (Read Quorum):** How many replicas must answer a read (returning the newest version by timestamp/version vector).',
              'Whenever **`R + W > N`**, by the Pigeonhole Principle, the read set and write set **must overlap on at least 1 replica** — guaranteeing the reader sees the latest acknowledged write!',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Real-Life Analogy: Telling 3 Friends a Secret',
              text: 'If you tell **2 out of 3** friends the updated party time (`W = 2`) and later ask **any 2 out of 3** friends (`R = 2`), at least **1** friend you ask is guaranteed to know the updated time — even if 1 friend is unreachable!',
            },
          },
          {
            heading: '2. Worked Quorum Configurations',
            body: [
              'Adjusting `R` and `W` lets the exact same cluster serve both write-heavy logs and read-heavy user profiles:',
            ],
            tablePreview: {
              title: 'Common Quorum Tuning Profiles',
              columns: ['`N`', '`W`', '`R`', '`R + W > N`?', 'Behavior & Best Use Case'],
              rows: [
                [3, 2, 2, '4 > 3 (YES ✓)', 'Balanced HA: tolerates 1 dead node for both reads & writes'],
                [3, 1, 3, '4 > 3 (YES ✓)', 'Ultra-fast writes; reads must contact ALL 3 nodes'],
                [3, 3, 1, '4 > 3 (YES ✓)', 'Ultra-fast local reads; writes fail if ANY 1 node is down'],
                [3, 1, 1, '2 > 3 (NO ✗)', 'Eventual consistency only (stale reads possible, max speed)'],
                [5, 3, 3, '6 > 5 (YES ✓)', 'Tolerates up to 2 dead nodes simultaneously!'],
              ],
            },
          },
          {
            heading: '3. Why `R + W > N` Still Has Subtle Edge Cases',
            body: [
              'Notice the nuance: **overlapping nodes** prevent basic stale reads *in the common case*, and engines run **read repair** + **anti-entropy Merkle trees** in the background to heal lagging replicas.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Interview Trap: Strict Quorum ≠ Linearizability',
              text: 'Under **sloppy quorums** (writing to temporary fallback nodes during a partition) or **concurrent writes with skewed clocks**, even `R + W > N` can briefly serve stale data. If you need strict linearizable transactions, use a consensus protocol like **Raft or Paxos**.',
            },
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

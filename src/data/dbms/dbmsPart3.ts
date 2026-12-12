import type { Chapter } from '../../types/curriculum';

export const dbmsPart3Chapters: Chapter[] = [
  {
    id: 'dbms-ch13-theory-algos',
    track: 'dbms',
    numberLabel: 'Phase 5 · Lesson 13',
    title: 'Advanced Theory: Minimal Cover, 5NF & View Serializability',
    tagline: 'The classic exam & interview algorithms that separate solid engineers from beginners.',
    summary:
      'Master Canonical/Minimal Cover reduction, 5NF Join Dependencies & Chase test, and View Serializability with Blind Writes.',
    topics: [
      {
        id: 'dbms-minimal-cover',
        title: 'Minimal (Canonical) Cover Algorithm',
        subtitle: 'Worked 3-step FD reduction example from start to finish',
        readTimeMinutes: 10,
        storyHook:
          'Before normalizing a schema into 3NF or BCNF, you must strip out redundant rules like `A → B, B → C, A → C`. **Minimal Cover** gives the smallest equivalent set of FDs.',
        sections: [
          {
            heading: '1. What a Minimal Cover Is & Why It Matters',
            body: [
              'A **Minimal (Canonical) Cover (`F_c`)** is the cleanest, smallest set of Functional Dependencies that implies the **exact same rules** as the original messy set `F`—zero duplicates, zero useless attributes, zero redundant arrows.',
              'Why do we compute it first? Because the **3NF Synthesis Algorithm** builds one table directly from each FD in the minimal cover. Without reducing `F` first, you would create extra, redundant database tables and waste index checks on every `INSERT`.',
            ],
            tablePreview: {
              title: 'The 3 Properties Every Minimal Cover Must Satisfy',
              columns: ['Step', 'Rule', 'Goal'],
              rows: [
                ['1. Singleton RHS', 'Every FD has exactly 1 attribute on the right (`X → A`)', 'Breaks bundled rules apart'],
                ['2. No Extraneous LHS', 'No attribute on the left can be dropped without changing closure', 'Makes each key determinant minimal'],
                ['3. No Redundant FDs', 'No entire FD can be deleted without changing closure', 'Removes rules already implied by others'],
              ],
            },
          },
          {
            heading: '2. Worked Example: Step-by-Step Reduction',
            body: [
              'Start with: **`F = { A → BC,   B → C,   A → B,   AB → C }`**',
            ],
            codeBlocks: [
              {
                title: '3-Step Minimal Cover Trace',
                language: 'text',
                code: `Start:  { A → BC,  B → C,  A → B,  AB → C }

Step 1 (Singleton RHS):
  Split A → BC into A → B and A → C.
  Now:  { A → B,  A → C,  B → C,  AB → C }

Step 2 (Remove Extraneous LHS attributes):
  Check AB → C: test dropping A → is B → C implied?
  B+ = { B, C } contains C! So A is extraneous.
  Replace AB → C with B → C (already exists → drop duplicate).
  Now:  { A → B,  A → C,  B → C }

Step 3 (Remove Redundant FDs):
  Hide A → C. Remaining: { A → B,  B → C }.
  Compute A+: start {A} → {A, B} → {A, B, C}. C IS reachable!
  So A → C is redundant → drop it.

Final Minimal Cover: { A → B,  B → C }   (4 rules → 2 clean rules!)`,
                explanation: 'Always check closures carefully: a rule is redundant ONLY if the remaining rules still derive its right-hand side.',
              },
            ],
          },
          {
            heading: '3. Watch Out: Order Matters & Non-Uniqueness',
            body: [
              'A single set of FDs can sometimes have **more than one valid Minimal Cover** depending on the order in which you delete redundant rules (for example, when there is a cycle like `A → B, B → C, C → A`). Both minimal covers are mathematically equivalent—they have the exact same closure `F+`.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Common Exam Trap',
              text: 'Do **NOT** delete redundant FDs (Step 3) before splitting the RHS (Step 1) and stripping extraneous LHS attributes (Step 2)—and **re-check** after Step 2 if you want to be 100% safe. Also remember: never test an FD by keeping it in the set while computing closure!',
            },
          },
        ],
        exercise: {
          prompt: 'Which step in computing a Minimal Cover splits `A → BC` into `A → B` and `A → C`?',
          options: ['Singleton RHS decomposition', 'Removing redundant FDs', 'Chase test', 'Page splitting'],
          answer: 'Singleton RHS decomposition',
          explanation: 'Every FD in a minimal cover must have exactly one attribute on the right-hand side.',
        },
        toolbox: ['Minimal / Canonical Cover', 'Singleton RHS', 'Extraneous attributes'],
      },
      {
        id: 'dbms-5nf-chase',
        title: '5NF (Join Dependencies) & Lossless Join Chase Test',
        subtitle: 'Decomposing 3+ tables cleanly when BCNF and 4NF are not enough',
        readTimeMinutes: 9,
        storyHook:
          'Some 3-way business rules (`Supplier, Part, Project`) cannot be split into 2 tables without creating fake rows — **5NF** splits them into 3 projections that join back *losslessly*!',
        sections: [
          {
            heading: '1. Why 5NF (Project-Join Normal Form) Exists',
            body: [
              'In **4NF**, we split tables into **pairs (2 tables)** to remove independent multi-valued attributes. Occasionally, a single table has a **cyclic 3-way relationship** that **cannot** be split into 2 tables without generating spurious rows, yet **CAN** be split cleanly into **3 tables** (`R1`, `R2`, `R3`) whose natural join reproduces the exact original table!',
              'That rule is called a **Join Dependency (JD)**, written `⋈(R1, R2, R3)`. A table is in **5NF (PJNF)** when it is in 4NF and every non-trivial Join Dependency is implied by its Candidate Keys.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Real-Life Example (Supplier–Part–Project)',
              text: 'Suppose a rule says: *“If Supplier `S` supplies Part `P`, Part `P` is used by Project `J`, and Supplier `S` supplies Project `J`, then `(S, P, J)` is valid.”* Storing `(S, P, J)` in one big table repeats pairs endlessly; splitting into `(S, P)`, `(P, J)`, and `(S, J)` eliminates all redundancy and still joins back **losslessly**!',
            },
          },
          {
            heading: '2. Worked Chase Algorithm (Tableau Test)',
            body: [
              'The simple `(R1 ∩ R2)` super-key rule works **only for 2 tables**. For **3 or more tables**, DBMS theory uses the **Chase Algorithm**:',
              '1. Build a grid (tableau) with **1 row per decomposed table** and **1 column per attribute of `R`**.',
              '2. Put **`a_j`** if column `j` is present in that table; otherwise put a unique placeholder **`b_{ij}`**.',
              '3. Repeatedly apply each FD `X → Y`: whenever two rows share identical values in `X`, equate their values in `Y` (always preferring **`a`** over **`b`**!).',
              '4. **Pass condition:** If **any single row becomes ALL `a`s**, the multi-table join is proven **LOSSLESS**!',
            ],
            tablePreview: {
              title: 'Chase Tableau Example: R(A, B, C) split into R1(A,B), R2(B,C) with B → C',
              columns: ['Table', 'A', 'B', 'C'],
              rows: [
                ['R1(A, B)', 'a₁', 'a₂', 'b₁₃  → becomes a₃!'],
                ['R2(B, C)', 'b₂₁', 'a₂', 'a₃'],
              ],
              caption: 'Because both rows match on B (`a₂`), FD `B → C` turns `b₁₃` into `a₃`. Row 1 is now `(a₁, a₂, a₃)` — ALL `a`s ⇒ LOSSLESS!',
            },
          },
          {
            heading: '3. Practical Takeaway for Interviews',
            body: [
              'In day-to-day OLTP systems, **99% of schemas stop at 3NF or BCNF**. You only reach for 5NF when you spot a genuine symmetric 3-way business constraint (`Supplier, Part, Project`) where breaking into 3 tiny bridge tables removes update anomalies—otherwise, over-splitting hurts join performance.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Common Interview Trap',
              text: 'Do **NOT** apply the 2-table intersection formula `(R1 ∩ R2)` to a 3-table split! It can give false answers. Always use the **Chase Algorithm** for 3+ tables.',
            },
          },
        ],
        exercise: {
          prompt: 'In the **Chase Algorithm** for testing lossless decomposition across 3+ tables, when is the split proven lossless?',
          options: [
            'When at least one row turns into all `a` symbols',
            'When every row is deleted',
            'When the matrix has zero columns',
            'When two rows tie',
          ],
          answer: 'When at least one row turns into all `a` symbols',
          explanation: 'An all-`a` row proves the natural join reconstructs every original tuple with no spurious rows.',
        },
        toolbox: ['5NF', 'Join Dependency (JD)', 'Chase Algorithm'],
      },
      {
        id: 'dbms-view-serializability',
        title: 'View Serializability & Blind Writes',
        subtitle: 'Worked example proving a cyclic Precedence Graph can STILL be safe',
        readTimeMinutes: 10,
        storyHook:
          'Every Conflict Serializable schedule is View Serializable — **but NOT vice versa!** The secret exception is **Blind Writes** (writing `X` without reading `X` first).',
        sections: [
          {
            heading: '1. The 3 View Equivalence Rules',
            body: [
              'Schedule `S` is **View Equivalent** to a serial schedule `S\'` iff for every data item `X`:',
              '1. **Initial Read:** Same transaction reads the original starting value of `X`.',
              '2. **Updated Read (Read-From):** If `Ti` reads what `Tj` wrote in `S`, it reads from `Tj` in `S\'` too.',
              '3. **Final Write:** Same transaction performs the very last write to `X`.',
            ],
          },
          {
            heading: '2. Classic Worked Example (Blind Writes!)',
            body: [
              'Consider `S`: **`R1(A), W2(A), W1(A), W3(A)`**',
              '• Notice **`W2(A)`** and **`W3(A)`** are **Blind Writes** (neither read `A` first!).',
              '• **Conflict Serializability:** `R1(A)` before `W2(A)` (`T1 → T2`) AND `W2(A)` before `W1(A)` (`T2 → T1`) → **CYCLE! NOT Conflict Serializable.**',
              '• **View Serializability:** Compare with serial schedule **`T1 → T2 → T3`**: `T1` still performs the Initial Read of `A`, and `T3` still performs the Final Write of `A` → **YES, View Serializable!**',
            ],
            callout: {
              type: 'watch-out',
              title: 'Golden Exam Shortcut',
              text: 'If a schedule has **NO blind writes**, then Conflict Serializable ⇔ View Serializable! Only look for View Serializability when you spot a blind write.',
            },
          },
        ],
        exercise: {
          prompt: 'When can a schedule be **View Serializable** even though it is NOT Conflict Serializable?',
          options: ['When it contains Blind Writes', 'When it contains only reads', 'Never', 'When it uses Heap files'],
          answer: 'When it contains Blind Writes',
          explanation: 'Blind writes can overwrite intermediate values so the Precedence Graph has a cycle yet final reads/writes match a serial order.',
        },
        toolbox: ['View Serializability', 'Blind Writes', 'Initial/Updated Read & Final Write'],
      },
    ],
  },
  {
    id: 'dbms-ch14-locking-recovery',
    track: 'dbms',
    numberLabel: 'Phase 5 · Lesson 14',
    title: 'Advanced Locking & Classic Recovery Alternatives',
    tagline: 'Intent locks, optimistic concurrency, and recovery beyond ARIES.',
    summary:
      'Master Multiple Granularity Locking (IS/IX/SIX), Tree Locking, Optimistic Concurrency Control (OCC) & Thomas Write Rule, and Shadow Paging vs. Deferred/Immediate modification.',
    topics: [
      {
        id: 'dbms-intent-locks',
        title: 'Multiple Granularity Locking (IS, IX, SIX) & Tree Protocol',
        subtitle: 'Locking a single row without scanning 10 million sibling locks',
        readTimeMinutes: 9,
        storyHook:
          'Transaction A locks 1 row inside `orders`. Transaction B wants to lock the **entire `orders` table**. How does B notice A’s row lock in `O(1)` time without scanning 10 million rows?',
        sections: [
          {
            heading: '1. The Problem & Intent Lock Hierarchy',
            body: [
              'Databases organize data in a tree hierarchy: **`Database → Table → Page → Row`**. If Transaction A holds an Exclusive (`X`) lock on Row 4,291,812 and Transaction B wants an `X` lock on the whole `orders` table for `DROP TABLE`, checking every single row lock would be unbearably slow.',
              '**Intent Locks** solve this in **`O(1)` time**: before locking any child node, a transaction **must first tag every ancestor above it** with an intent flag warning what kind of lock sits below:',
              '• **`IS` (Intent Shared):** “I plan to hold an `S` (read) lock on one or more descendant rows.”',
              '• **`IX` (Intent Exclusive):** “I plan to hold an `X` (write) lock on one or more descendant rows.”',
              '• **`SIX` (`S` + `IX`):** “I am reading the **entire table** (`S`), AND I plan to write (`X`) a few specific rows inside it.”',
            ],
            tablePreview: {
              title: 'Intent Lock Compatibility Matrix (✓ = Allowed Together)',
              columns: ['Held \\ Requested', 'IS', 'IX', 'S', 'SIX', 'X'],
              rows: [
                ['IS', '✓', '✓', '✓', '✓', '✗'],
                ['IX', '✓', '✓', '✗', '✗', '✗'],
                ['S', '✓', '✗', '✓', '✗', '✗'],
                ['SIX', '✓', '✗', '✗', '✗', '✗'],
                ['X', '✗', '✗', '✗', '✗', '✗'],
              ],
              caption: 'Notice `IX` + `IX` IS compatible at the table level! Two users can update different rows of `orders` concurrently.',
            },
          },
          {
            heading: '2. Worked Example & Analogy',
            body: [
              'To update `orders` where `order_id = 55`:',
              '1. Place **`IX`** on `Database` → 2. Place **`IX`** on `Table: orders` → 3. Place **`IX`** on `Page 12` → 4. Place **`X`** on `Row 55`.',
              'Now if another transaction runs `LOCK TABLE orders IN SHARE MODE` (`S`), it checks `Table: orders` once, sees **`IX`**, sees the conflict immediately, and waits—**zero row scanning**!',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Real-Life Analogy',
              text: 'Think of **a hotel building**: before renovating Room 305 (`X` lock), a worker hangs an **`IX` (“Work inside”) sign** on the lobby door (`Table`) and Floor 3 (`Page`). Anyone wanting to fumigate the entire building (`X` on `Table`) spots the lobby sign immediately without knocking on 300 doors!',
            },
          },
          {
            heading: '3. Tree (Graph-Based) Locking Protocol',
            body: [
              'The **Tree Protocol** is a specialized locking rule used inside **B+ Tree indexes** where standard 2PL would hold root locks far too long. Rules: (1) Lock the root (or any node) first, (2) lock a child **only if you currently hold a lock on its parent**, and (3) you may **unlock nodes early** (no shrinking phase required!). Result: **guaranteed deadlock-free** and conflict-serializable with high concurrency.',
            ],
          },
        ],
        exercise: {
          prompt: 'Before acquiring an Exclusive (`X`) lock on a single row, which intent lock must a transaction place on the parent table?',
          options: ['IX (Intent Exclusive)', 'IS (Intent Shared)', 'S (Shared)', 'None'],
          answer: 'IX (Intent Exclusive)',
          explanation: '`IX` warns other table-level operations in `O(1)` time that a child row is locked exclusively.',
        },
        toolbox: ['IS / IX / SIX Intent Locks', 'Lock Hierarchy', 'Tree Protocol'],
      },
      {
        id: 'dbms-occ-thomas',
        title: 'Optimistic Concurrency Control (OCC) & Thomas Write Rule',
        subtitle: 'Zero locks during reads — validate right before commit',
        readTimeMinutes: 9,
        storyHook:
          'When conflicts are rare (99% reads), grabbing locks on every row wastes CPU. **OCC** assumes conflicts won’t happen and checks only at commit time!',
        sections: [
          {
            heading: '1. Optimistic Concurrency Control (OCC) — 3 Phases',
            body: [
              'Pessimistic locking (2PL) assumes *“someone will collide with me, so lock everything first.”* **Optimistic Concurrency Control (OCC)** flips that bet: in read-heavy workloads where two transactions rarely touch the exact same row, skip locking entirely and verify safety at the very end:',
              '• **Phase 1 — Read:** Read committed data and buffer every modification in **private local memory** (zero locks held, zero shared rows mutated).',
              '• **Phase 2 — Validation:** Right before `COMMIT`, check the **read set** against transactions that committed while we were running. Did anyone overwrite a row we read? If yes → **conflict detected**!',
              '• **Phase 3 — Write:** If validation passes, flush the private buffer atomically to the database. If it fails, **abort, discard the buffer, and retry**.',
            ],
            tablePreview: {
              title: 'Pessimistic (2PL) vs. Optimistic (OCC)',
              columns: ['Metric', 'Pessimistic (2PL)', 'Optimistic (OCC)'],
              rows: [
                ['Lock overhead', 'High (locks on every read/write)', 'Zero during execution'],
                ['Deadlocks possible?', 'Yes (cycles in wait-for graph)', 'No! (no blocking waits)'],
                ['Best workload', 'High contention (hot bank balance)', 'Low contention (read-heavy apps)'],
                ['Worst-case cost', 'Lock waiting / deadlocks', 'Repeated aborts & wasted retries'],
              ],
            },
          },
          {
            heading: '2. Worked Example: Thomas Write Rule (Timestamp Ordering)',
            body: [
              'In **Basic Timestamp Ordering (TSO)**, every transaction gets a timestamp `TS(T)` when it starts. If an older transaction `T1` (`TS = 10`) tries to write `X` after a younger transaction `T2` (`TS = 20`) **already wrote `X`**, basic TSO **aborts `T1`**.',
              '**Thomas Write Rule** adds one clever insight: if `T1` writes blindly, `T2`’s newer value is *already* the one that should survive in serial order `T1 → T2`! So instead of aborting `T1`, **simply ignore (skip) `T1`’s obsolete write and let `T1` continue!**',
            ],
            codeBlocks: [
              {
                title: 'Thomas Write Rule Trace',
                language: 'text',
                code: `T1 (TS = 10)  starts
T2 (TS = 20)  starts
T2 executes W2(X = 500)   → WriteTS(X) becomes 20
T1 attempts W1(X = 100)   → TS(T1)=10 < WriteTS(X)=20  (OBSOLETE!)

Basic TSO:          ABORT T1! (expensive rollback)
Thomas Write Rule:  IGNORE W1(X) — keep X = 500! (T1 keeps running!)`,
                explanation: 'Thomas Write Rule allows **View Serializable** schedules that are NOT Conflict Serializable—boosted concurrency with zero unnecessary aborts!',
              },
            ],
          },
          {
            heading: '3. Real-Life Analogy',
            body: [
              'Note that **OCC** is super common in web apps today via a `version` column (`UPDATE docs SET body = ..., version = version + 1 WHERE id = 7 AND version = 3`). If `0 rows updated`, another user edited it first—retry cleanly!',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Real-Life Analogy',
              text: '**OCC** is like **Git push**: you edit your local branch freely without locking the repo (`Read`), then `git push` checks if someone else pushed first (`Validate`), and if not, merges your commit (`Write`)!',
            },
          },
        ],
        exercise: {
          prompt: 'What are the 3 sequential phases of Optimistic Concurrency Control (OCC)?',
          options: ['Read → Validate → Write', 'Lock → Write → Unlock', 'Undo → Redo → Check', 'Parse → Plan → Scan'],
          answer: 'Read → Validate → Write',
          explanation: 'OCC avoids locking overhead by validating conflicts just before committing.',
        },
        toolbox: ['OCC (Read/Validate/Write)', 'Thomas Write Rule', 'Low contention'],
      },
      {
        id: 'dbms-shadow-paging',
        title: 'Shadow Paging & Deferred vs. Immediate Modification',
        subtitle: 'Classic recovery mechanisms compared against ARIES',
        readTimeMinutes: 8,
        storyHook:
          'What if instead of replaying a WAL log, you wrote changes to a **brand-new copy** of the page and flipped one pointer atomically at `COMMIT`? That is **Shadow Paging**!',
        sections: [
          {
            heading: '1. How Shadow Paging Works (Copy-on-Write Recovery)',
            body: [
              'Instead of overwriting live data pages on disk and keeping a Write-Ahead Log, **Shadow Paging** maintains **two page tables**:',
              '• **Shadow Page Table:** Points to the clean, untouched pages from the last committed state (never modified in place!).',
              '• **Current Page Table:** When a transaction updates Page 3, the DB writes the modified data to a **new free disk block** (say Block 99) and updates only `Current[3] → Block 99`.',
              '• **Atomic `COMMIT`:** Flush all new pages to disk, then flip the single disk root pointer from `Shadow` → `Current`. **If power dies mid-transaction**, the root still points to the untouched `Shadow` table—instant recovery with **zero UNDO/REDO log replay**!',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Real-Life Analogy',
              text: '**Shadow Paging** is editing a **photocopy** of a signed contract while keeping the original locked in a drawer. Only when you finish and approve every change do you swap the drawer’s folder label to point to the new copy!',
            },
          },
          {
            heading: '2. Comparing All 3 Classic Recovery Strategies',
            body: ['Modern databases (PostgreSQL, MySQL InnoDB, SQL Server) use **Immediate Update + ARIES WAL**, while copy-on-write engines like **LMDB** and **Btrfs/ZFS** inherit Shadow Paging’s core idea:'],
            tablePreview: {
              title: 'Shadow Paging vs. Deferred vs. Immediate Modification',
              columns: ['Technique', 'Disk Write Timing', 'Needs UNDO Log?', 'Needs REDO Log?', 'Main Tradeoff'],
              rows: [
                ['Shadow Paging', 'New page copy; swap root on COMMIT', 'No', 'No', 'Fragments disk; poor multi-tx concurrency'],
                ['Deferred Update', 'Log only during tx; disk AFTER COMMIT', 'No (No-Steal)', 'Yes (Redo only)', 'Needs huge RAM buffer for big txs'],
                ['Immediate Update (ARIES)', 'Disk pages may flush BEFORE COMMIT', 'Yes (Steal)', 'Yes (No-Force)', 'Fastest throughput; complex crash recovery'],
              ],
            },
          },
          {
            heading: '3. Why Traditional OLTP Engines Prefer WAL Over Shadow Paging',
            body: [
              'Even though Shadow Paging gives instant crash recovery, traditional databases moved away from it for three practical reasons:',
              '• **Data Fragmentation:** Copying modified pages to random free blocks breaks sequential layout on disk over time.',
              '• **Garbage Collection Overhead:** Old shadow pages must be carefully freed once no active transaction needs them.',
              '• **Hard Concurrency:** Running dozens of simultaneous writers trying to flip one root page table creates severe lock contention.',
            ],
          },
        ],
        exercise: {
          prompt: 'Which classic recovery technique swaps a Shadow Page Table pointer atomically on COMMIT without requiring UNDO/REDO logs?',
          options: ['Shadow Paging', 'ARIES', '2PL', 'Static Hashing'],
          answer: 'Shadow Paging',
          explanation: 'Shadow Paging preserves untouched old pages until the root pointer switches atomically.',
        },
        toolbox: ['Shadow Paging', 'Deferred Update', 'Immediate Update'],
      },
    ],
  },
  {
    id: 'dbms-ch15-modern-engines',
    track: 'dbms',
    numberLabel: 'Phase 5 · Lesson 15',
    title: 'Modern Storage Engines: LSM-Trees, Sort & Columnar Compression',
    tagline: 'How RocksDB, Cassandra, Snowflake, and ClickHouse power modern data scale.',
    summary:
      'Master External Merge Sort (K-way), LSM-Trees + Bloom Filters, and Bitmap Indexes & Columnar Compression (RLE, Dictionary Encoding).',
    topics: [
      {
        id: 'dbms-external-merge-sort',
        title: 'External Merge Sort (K-Way Sort Algorithm)',
        subtitle: 'Worked calculation: sorting 1,000 pages with just 5 RAM buffers',
        readTimeMinutes: 8,
        storyHook:
          'When `ORDER BY` or `Sort-Merge Join` receives more data than fits in `work_mem`, the DBMS switches to **External Merge Sort** using temporary disk runs!',
        sections: [
          {
            heading: '1. Two-Phase K-Way Merge Sort',
            body: [
              '• **Pass 0 (Create Sorted Runs):** Read `B` pages into RAM at a time, sort them, and write sorted run files back to disk (`⌈N / B⌉` runs).',
              '• **Merge Passes (`B - 1`-Way Merge):** Reserve **1 output buffer** + **`B - 1` input buffers** in RAM, repeatedly picking the smallest front element across runs until **1 sorted file** remains.',
            ],
          },
          {
            heading: '2. Worked Number Example (`N = 108` pages, `B = 5` RAM buffers)',
            body: [
              '• **Pass 0:** `⌈108 / 5⌉ = 22` sorted runs written to disk.',
              '• **Pass 1 (4-way merge):** `⌈22 / 4⌉ = 6` larger sorted runs.',
              '• **Pass 2 (4-way merge):** `⌈6 / 4⌉ = 2` runs.',
              '• **Pass 3 (4-way merge):** `⌈2 / 4⌉ = 1` **completely sorted file!**',
              'Total I/O cost = `2 × N × (number of passes) = 2 × 108 × 4 = 864 page I/Os`.',
            ],
          },
        ],
        exercise: {
          prompt: 'With `B` memory buffer pages available, how many sorted run files can External Merge Sort merge simultaneously using 1 page for output?',
          options: ['B - 1 runs', 'B + 1 runs', '2 runs only', 'B² runs'],
          answer: 'B - 1 runs',
          explanation: 'One buffer page holds the merged output; the remaining `B - 1` pages stream the input runs.',
        },
        toolbox: ['External Merge Sort', 'Sorted Runs', 'K-Way Merge', 'I/O cost'],
      },
      {
        id: 'dbms-lsm-bloom',
        title: 'LSM-Trees & Bloom Filters (RocksDB / Cassandra)',
        subtitle: 'Why write-heavy modern engines beat B+ Trees on ingestion speed',
        readTimeMinutes: 10,
        storyHook:
          'Random B+ Tree disk updates stall under millions of writes per second. **LSM-Trees (Log-Structured Merge Trees)** turn every random write into a **fast sequential append**!',
        sections: [
          {
            heading: '1. Full Write Path & Read Path',
            body: [
              '• **Write Path (`O(1)` sequential!):** Append to WAL (crash safety) → insert into sorted in-memory **`MemTable`**. When full, flush sequentially to disk as an immutable sorted **`SSTable`**. Background **Compaction** merges SSTables and discards overwritten/deleted keys (*tombstones*).',
              '• **Read Path:** Check `MemTable` first → newest `SSTable` → older `SSTable`s.',
            ],
            tablePreview: {
              title: 'B+ Tree vs. LSM-Tree Tradeoff',
              columns: ['Metric', 'B+ Tree (Postgres / MySQL)', 'LSM-Tree (Cassandra / RocksDB)'],
              rows: [
                ['Write speed', 'Moderate (random page edits)', 'Blazingly fast (sequential append)'],
                ['Read speed', 'Blazingly fast (1 lookup path)', 'Slightly slower (checks multiple SSTables)'],
                ['Space amplification', 'Low–Moderate (page fragmentation)', 'Low (tightly compressed SSTables)'],
                ['Best workload', 'Balanced OLTP & reads', 'Logs, IoT, metrics, write-heavy streams'],
              ],
            },
          },
          {
            heading: '2. How Bloom Filters Eliminate Wasted Disk Reads',
            body: [
              'Before reading an `SSTable` on disk, the engine checks its tiny in-memory **Bloom Filter** (bit array + `k` hash functions):',
              '• Returns **`FALSE`:** Key is **100% DEFINITELY NOT** in this SSTable → skip disk read completely!',
              '• Returns **`TRUE`:** Key *might* be there (small false-positive rate) → check the SSTable.',
            ],
          },
        ],
        exercise: {
          prompt: 'When a Bloom Filter returns **FALSE** for a key lookup, what is guaranteed?',
          options: [
            'The key is DEFINITELY NOT present (zero false negatives)',
            'The key might still exist',
            'The SSTable is corrupted',
            'A deadlock occurred',
          ],
          answer: 'The key is DEFINITELY NOT present (zero false negatives)',
          explanation: 'Bloom Filters can occasionally say “maybe” (false positive), never wrongly say “no” (zero false negatives).',
        },
        toolbox: ['LSM-Tree', 'MemTable / SSTable', 'Compaction / Tombstones', 'Bloom Filter'],
      },
      {
        id: 'dbms-bitmap-columnar',
        title: 'Bitmap Indexes & Columnar Compression (RLE & Dictionary)',
        subtitle: 'How Snowflake, BigQuery & ClickHouse scan billions of rows in seconds',
        readTimeMinutes: 9,
        storyHook:
          'A `status` column with only 4 distinct values repeated across 1 billion rows compresses from **10 GB down to a few megabytes**!',
        sections: [
          {
            heading: '1. Bitmap Index Worked Example',
            body: ['Suppose 6 orders have `status` = `[paid, pending, paid, delivered, paid, canceled]`:'],
            tablePreview: {
              title: 'Bitmap Vectors (1 bit per row)',
              columns: ['Value', 'Bit Vector (rows 1..6)'],
              rows: [
                ['paid', '1 0 1 0 1 0'],
                ['pending', '0 1 0 0 0 0'],
                ['delivered', '0 0 0 1 0 0'],
                ['canceled', '0 0 0 0 0 1'],
              ],
              caption: 'Combining WHERE status=\'paid\' AND country=\'US\' executes a single blazing-fast CPU bitwise AND instruction!',
            },
          },
          {
            heading: '2. Columnar Compression Techniques',
            body: [
              '• **Run-Length Encoding (RLE):** Instead of storing `US, US, US, US, US`, store **`(US, 5)`** — massive savings on sorted columns!',
              '• **Dictionary Encoding:** Replace repeated strings (`California` = 10 bytes) with tiny integer codes (`7` = 1 byte) plus a small lookup dictionary.',
            ],
          },
        ],
        exercise: {
          prompt: 'Which index structure works best on **low-cardinality** columns (e.g., `gender`, `status`, `country`) in read-heavy analytics?',
          options: ['Bitmap Index', 'Hash Index', 'B+ Tree with 100 columns', 'Linear File'],
          answer: 'Bitmap Index',
          explanation: 'Bit vectors compress tightly and combine multi-condition filters via instant bitwise AND/OR operations.',
        },
        toolbox: ['Bitmap Index', 'Run-Length Encoding (RLE)', 'Dictionary Encoding'],
      },
    ],
  },
];

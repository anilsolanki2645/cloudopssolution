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
            heading: '1. Worked Example: Find Minimal Cover of F',
            body: [
              'Start with: **`F = { A → BC,   B → C,   A → B,   AB → C }`**',
              '• **Step 1 (Singleton RHS):** Split `A → BC` into `A → B` and `A → C`. Now: `{ A → B, A → C, B → C, AB → C }`.',
              '• **Step 2 (Remove Extraneous LHS):** Look at `AB → C`. Can `B` alone determine `C`? Yes (`B → C`)! Drop redundant `A` → becomes `B → C` (duplicate, drop it!). Now: `{ A → B, A → C, B → C }`.',
              '• **Step 3 (Remove Redundant FDs):** Hide `A → C`. Compute `A+` using remaining `{ A → B, B → C }`: `A+ = { A, B, C }` → `C` is ALREADY reachable! Drop `A → C`.',
              '**Final Minimal Cover:** **`{ A → B,   B → C }`** (shrank from 4 messy rules down to 2 clean rules!).',
            ],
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
        readTimeMinutes: 7,
        storyHook:
          'Some 3-way business rules (`Supplier, Part, Project`) cannot be split into 2 tables without creating fake rows — **5NF** splits them into 3 projections that join back *losslessly*!',
        sections: [
          {
            heading: '1. Simple Definitions',
            body: [
              '• **5NF (Project-Join Normal Form):** Every non-trivial **Join Dependency (JD)** is implied by Candidate Keys.',
              '• **Chase Algorithm (Tableau Test):** Builds a matrix of rows (`a_i` for present column, `b_{ij}` for missing), applies FDs to equate entries, and proves a multi-table decomposition is **lossless** if any row becomes **all `a`s**!',
            ],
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
        readTimeMinutes: 7,
        storyHook:
          'Transaction A locks 1 row inside `orders`. Transaction B wants to lock the **entire `orders` table**. How does B notice A’s row lock in `O(1)` time without scanning 10 million rows?',
        sections: [
          {
            heading: '1. Intent Locks (Hierarchy: DB → Table → Page → Row)',
            body: [
              '• **`IS` (Intent Shared):** Plans to acquire `S` lock on a lower-level row.',
              '• **`IX` (Intent Exclusive):** Plans to acquire `X` lock on a lower-level row.',
              '• **`SIX` (`S` + `IX`):** Locks the whole table for reading, while planning `X` updates on specific rows.',
              '**Tree (Graph-Based) Protocol:** Only lock children after locking parent (deadlock-free, no 2PL shrinking rule needed!).',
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
        readTimeMinutes: 7,
        storyHook:
          'When conflicts are rare (99% reads), grabbing locks on every row wastes CPU. **OCC** assumes conflicts won’t happen and checks only at commit time!',
        sections: [
          {
            heading: '1. OCC 3 Phases & Thomas Write Rule',
            body: [
              '• **OCC Phase 1 (Read):** Read data and write changes into a private local buffer (no locks!).',
              '• **OCC Phase 2 (Validate):** At commit, check if another committed transaction modified the rows we read.',
              '• **OCC Phase 3 (Write):** If valid, apply changes; otherwise abort and retry.',
              '• **Thomas Write Rule:** Extension to Timestamp Ordering — if an *older* transaction tries to write a value already overwritten by a *newer* transaction, simply **ignore (skip) the obsolete write** instead of aborting!',
            ],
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
        readTimeMinutes: 6,
        storyHook:
          'What if instead of replaying a WAL log, you wrote changes to a **brand-new copy** of the page and flipped one pointer atomically at `COMMIT`? That is **Shadow Paging**!',
        sections: [
          {
            heading: '1. Three Classic Recovery Approaches',
            body: [
              '• **Shadow Paging:** Keeps a read-only *Shadow Page Table* and edits a *Current Page Table*. Commit atomically swaps the root pointer (**no Undo/Redo logs needed!**, but causes disk fragmentation and poor concurrency).',
              '• **Deferred Update (No-Undo / Redo):** Writes changes to log only during execution; updates disk *only after* `COMMIT`.',
              '• **Immediate Update (Undo / Redo):** Writes may hit disk before `COMMIT` (used by modern ARIES engines for high speed).',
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

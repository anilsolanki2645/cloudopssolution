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
        subtitle: 'Schedules that are safe even when Precedence Graphs have a cycle',
        readTimeMinutes: 8,
        storyHook:
          'Every Conflict Serializable schedule is View Serializable — **but not vice versa!** The difference comes down to **Blind Writes** (writing `X` without reading `X` first).',
        sections: [
          {
            heading: '1. The 3 View Equivalence Rules',
            body: [
              'Schedule `S` is **View Equivalent** to serial schedule `S\'` iff for every data item `X`:',
              '1. **Initial Read:** Same transaction reads the original initial value of `X`.',
              '2. **Updated Read (Read-From):** If `Ti` reads a value written by `Tj` in `S`, it must read from `Tj` in `S\'` too.',
              '3. **Final Write:** Same transaction performs the very last write to `X`.',
              '*Shortcut:* Checking View Serializability is **NP-Complete** in general; if a schedule has **no blind writes**, Conflict = View!',
            ],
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
        readTimeMinutes: 8,
        storyHook:
          'Random B+ Tree disk updates stall under millions of writes per second. **LSM-Trees** turn every random write into a **fast sequential append**!',
        sections: [
          {
            heading: '1. How an LSM-Tree Works',
            body: [
              '• **Write path:** Append to WAL + insert into an in-memory sorted **`MemTable`**. When full, flush sequentially to an immutable sorted **`SSTable`** on disk. Background **Compaction** merges SSTables later.',
              '• **Read optimization (`Bloom Filter`):** A tiny probabilistic bit array that tells reads in `O(1)` time: **“Key is DEFINITELY NOT in this SSTable”** (zero wasted disk reads — small false-positive rate, **zero false negatives!**).',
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
        toolbox: ['LSM-Tree', 'MemTable / SSTable', 'Compaction', 'Bloom Filter'],
      },
      {
        id: 'dbms-bitmap-columnar',
        title: 'Bitmap Indexes & Columnar Compression (RLE & Dictionary)',
        subtitle: 'How Snowflake, BigQuery & ClickHouse scan billions of rows in seconds',
        readTimeMinutes: 7,
        storyHook:
          'A `status` column with only 4 distinct values (`pending`, `paid`, `delivered`, `canceled`) repeated across 1 billion rows compresses from **10 GB down to a few megabytes**!',
        sections: [
          {
            heading: '1. Analytics Storage Tricks',
            body: [
              '• **Bitmap Index:** Stores a compact bit vector (`0100101...`) per distinct low-cardinality value (`status`, `country`). Combining `WHERE status=\'paid\' AND country=\'US\'` uses lightning-fast bitwise **`AND`**!',
              '• **Run-Length Encoding (RLE):** Stores `(\'US\', 50000)` instead of repeating `\'US\'` 50,000 times.',
              '• **Dictionary Encoding:** Replaces repeated strings (`\'California\'`) with tiny integer IDs (`7`) plus a small lookup dictionary.',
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

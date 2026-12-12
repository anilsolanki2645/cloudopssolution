import type { Chapter } from '../../types/curriculum';

export const dbmsPart1Chapters: Chapter[] = [
  {
    id: 'dbms-ch1-basics',
    track: 'dbms',
    numberLabel: 'Phase 1 · Lesson 1',
    title: 'DBMS Basics & 3-Schema Architecture',
    tagline: 'Why databases replaced raw files, plus 1/2/3-tier and ANSI-SPARC architecture.',
    summary:
      'Learn what makes a DBMS essential, how multi-tier architectures scale, and how 3-Schema separation delivers physical and logical data independence.',
    topics: [
      {
        id: 'dbms-file-vs-dbms',
        title: 'File System vs. DBMS (Why Databases Exist)',
        subtitle: 'Solving redundancy, crashes, and concurrent-user chaos',
        readTimeMinutes: 7,
        storyHook:
          'Imagine a university storing student grades, fees, and library loans in three separate `.csv` files. When a student changes their address, one file updates and two stay wrong!',
        sections: [
          {
            heading: '1. Simple Definition',
            body: [
              'A **DBMS (Database Management System)** is specialized software that stores, protects, retrieves, and manages structured data for multiple users simultaneously (examples: PostgreSQL, MySQL, Oracle, SQL Server).',
            ],
          },
          {
            heading: '2. Problems with Raw File Systems',
            body: [
              '• **Redundancy & inconsistency:** Same data copied across files drifts out of sync.',
              '• **No concurrency control:** Two users writing the same file overwrite each other.',
              '• **No atomicity/recovery:** A power crash mid-write corrupts the entire file.',
              '• **Weak security:** Hard to grant read access to only 2 columns of a CSV.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Real-Life Analogy',
              text: 'A raw file system is a pile of paper folders on one desk. A DBMS is a **modern bank vault** with numbered lockers, security badges, CCTV logs, and a teller handling 100 people safely at once.',
            },
          },
        ],
        exercise: {
          prompt: 'Which problem occurs when two users edit the exact same CSV file simultaneously?',
          options: ['Lost updates / concurrency anomaly', 'B+ Tree splitting', 'Data independence', 'Physical logging'],
          answer: 'Lost updates / concurrency anomaly',
          explanation: 'A DBMS uses locks/MVCC to prevent concurrent edits from overwriting each other.',
        },
        toolbox: ['DBMS', 'Redundancy', 'Concurrency', 'Atomicity', 'Data Integrity'],
      },
      {
        id: 'dbms-tier-architecture',
        title: '1-Tier, 2-Tier & 3-Tier DBMS Architecture',
        subtitle: 'How real apps connect users safely to databases',
        readTimeMinutes: 6,
        storyHook:
          'You would never let a customer’s browser send raw `DELETE FROM orders;` straight to your production database! That is why modern apps use **3-tier architecture**.',
        sections: [
          {
            heading: '1. Simple Definitions',
            body: [
              '• **1-Tier:** User, app, and DB all on one machine (e.g., SQLite on your laptop).',
              '• **2-Tier (Client-Server):** App talks directly to DB server over the network (e.g., desktop pgAdmin → Postgres).',
              '• **3-Tier (Web/Mobile standard):** `Browser/App (Presentation) → API Server (Logic/Auth) → Database (Data)`.',
            ],
          },
          {
            heading: '2. Why 3-Tier Wins in Production',
            body: [
              'It hides DB credentials, enforces authentication/rate-limiting in the API layer, pools DB connections, and scales web servers independently of the database.',
            ],
          },
        ],
        exercise: {
          prompt: 'Which architecture places an API/application server between the user’s browser and the database?',
          options: ['3-Tier', '1-Tier', '2-Tier', 'File System'],
          answer: '3-Tier',
          explanation: '3-Tier keeps the database safely isolated behind business logic and auth checks.',
        },
        toolbox: ['1-Tier', '2-Tier', '3-Tier', 'Presentation / Logic / Data'],
      },
      {
        id: 'dbms-3schema-independence',
        title: 'ANSI-SPARC 3-Schema & Data Independence',
        subtitle: 'Changing disk storage or adding columns without breaking apps',
        readTimeMinutes: 7,
        visualId: 'dbms-3schema',
        storyHook:
          'When a DBA moves a table to faster SSDs or adds a B+ Tree index, **zero lines of SQL** in your application need to change. That magic is **Data Independence**.',
        sections: [
          {
            heading: '1. Simple Definition',
            body: [
              '• **Logical Data Independence:** Ability to change the **Conceptual Schema** (e.g., add a new column or split a table) without rewriting external views/apps.',
              '• **Physical Data Independence:** Ability to change the **Internal Schema** (e.g., add an index, change compression or storage disk) without changing queries or logical tables.',
            ],
          },
        ],
        exercise: {
          prompt: 'Adding a new B+ Tree index without changing any SQL queries demonstrates:',
          options: ['Physical Data Independence', 'Logical Data Independence', 'Redundancy', 'Deadlock'],
          answer: 'Physical Data Independence',
          explanation: 'Physical storage structures can evolve completely transparently to the conceptual schema and SQL.',
        },
        toolbox: ['External / Conceptual / Internal', 'Logical Independence', 'Physical Independence'],
      },
    ],
  },
  {
    id: 'dbms-ch2-er-model',
    track: 'dbms',
    numberLabel: 'Phase 1 · Lesson 2',
    title: 'ER Modeling & Relational Keys',
    tagline: 'Blueprint your database cleanly before writing a single CREATE TABLE.',
    summary:
      'Master Entities, Attributes, all Relational Keys (Super, Candidate, Primary, Alternate, Foreign), Cardinality/Participation, and ER-to-Table mapping rules.',
    topics: [
      {
        id: 'dbms-keys-explained',
        title: 'All Keys Explained: Super, Candidate, Primary, Alternate & Foreign',
        subtitle: 'Interactive Key Tester lab + real table proofs, SQL code & interview traps',
        readTimeMinutes: 12,
        visualId: 'dbms-keys-lab',
        storyHook:
          'Imagine a university database with a `students` table containing `student_id`, `email`, `national_id`, `full_name`, and `dept_id`. Two students can share the exact same name (“Rahul Sharma”), so `full_name` cannot identify anyone uniquely. **Keys** are the rules that uniquely identify rows and connect tables safely.',
        sections: [
          {
            heading: '1. Look at Our Real Students Table First',
            body: [
              'Every key rule below becomes instantly obvious when you trace it on **actual rows**:',
            ],
            tablePreview: {
              title: 'students (Sample Rows)',
              columns: ['student_id', 'email', 'national_id', 'full_name', 'dept_id'],
              rows: [
                [101, 'maya@uni.edu', 'IND-9001', 'Maya Patel', 'CS'],
                [102, 'rahul1@uni.edu', 'IND-9002', 'Rahul Sharma', 'CS'],
                [103, 'rahul2@uni.edu', 'IND-9003', 'Rahul Sharma', 'EE'],
              ],
              caption: 'Notice rows 102 and 103 share the exact same full_name — only student_id, email, and national_id stay unique!',
            },
          },
          {
            heading: '2. Super Key — Any Unique Combination',
            body: [
              '**Definition:** A **Super Key** is ANY column (or group of columns) that guarantees no two rows can ever match.',
              '**Why extra columns still count:** Even though `student_id` is *already* unique by itself, `(student_id, full_name)` and `(student_id, email, dept_id)` are **also Super Keys** — because adding extra columns never breaks uniqueness!',
              '**Examples on our table:** `{student_id}`, `{email}`, `{national_id}`, `{student_id, full_name}`, `{student_id, dept_id}`, `{email, full_name}`.',
              '**NOT a Super Key:** `{full_name}` (duplicates rows 102 & 103!) and `{dept_id}` (duplicates CS!).',
            ],
          },
          {
            heading: '3. Candidate Key — Minimal Super Key (No Extra Fluff)',
            body: [
              '**Definition:** A **Candidate Key** is a **Super Key with ZERO unnecessary columns**. If you remove *any* column from it, it stops being unique.',
              '**Step-by-step test on `{student_id, full_name}`:** Try removing `full_name`. What is left? `{student_id}` — which is *still unique*! Therefore `{student_id, full_name}` is a Super Key, **NOT** a Candidate Key.',
              '**Candidate Keys of `students`:** `{student_id}`, `{email}`, `{national_id}` — all 3 are minimal and unique!',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Real-Life Analogy',
              text: 'If your passport alone identifies you at the airport, then **(Passport + Red T-Shirt)** is a *Super Key* (it works, just wasteful). Your **Passport alone** is a *Candidate Key* (minimal!).',
            },
          },
          {
            heading: '4. Primary Key vs. Alternate Key',
            body: [
              '**Primary Key:** From all Candidate Keys, the database designer picks **one** to be the main row identifier (`student_id`). Rules: **must be UNIQUE, must be NOT NULL, and only 1 Primary Key per table.** Usually we pick a short, unchanging integer (`student_id`) instead of `email` (people change emails!).',
              '**Alternate Key (Secondary Key):** Simply **every remaining Candidate Key** that was *not* chosen as Primary Key. In our table: `email` and `national_id` are Alternate Keys (still enforced with `UNIQUE` constraints!).',
            ],
          },
          {
            heading: '5. Foreign Key & Composite Key',
            body: [
              '**Foreign Key:** A column in one table that references the **Primary Key (or UNIQUE key)** of another table — enforcing *referential integrity* so nobody can enroll a non-existent `student_id = 9999`!',
              '**Composite Key:** Any key made from **2 or more columns together**. For example, in `enrollments(student_id, course_id)`, neither column is unique alone (a student takes many courses; a course has many students), but the **pair `(student_id, course_id)`** uniquely identifies each enrollment.',
            ],
            tablePreview: {
              title: 'Quick Comparison Cheat Sheet',
              columns: ['Key Type', 'Can Be NULL?', 'How Many Per Table?', 'Example on students / enrollments'],
              rows: [
                ['Super Key', 'Yes (if non-PK)', 'Many', '{student_id, full_name}'],
                ['Candidate Key', 'Ideally No', '1 or more', '{student_id}, {email}, {national_id}'],
                ['Primary Key', 'NEVER', 'Exactly 1', '{student_id}'],
                ['Alternate Key', 'Optional', '0 or more', '{email}, {national_id}'],
                ['Foreign Key', 'Yes (optional link)', '0 or more', 'enrollments.student_id → students.student_id'],
                ['Composite Key', 'No (if PK)', 'When 2+ cols needed', 'enrollments(student_id, course_id)'],
              ],
            },
          },
          {
            heading: '6. Exact SQL Implementation',
            body: ['Here is how every single key above translates directly into PostgreSQL DDL:'],
            codeBlocks: [
              {
                title: 'Primary, Alternate (UNIQUE), Foreign & Composite Keys in SQL',
                language: 'sql',
                code: `CREATE TABLE students (
    student_id  BIGINT PRIMARY KEY,          -- Primary Key (NOT NULL + UNIQUE)
    email       TEXT NOT NULL UNIQUE,        -- Alternate Key #1
    national_id TEXT NOT NULL UNIQUE,        -- Alternate Key #2
    full_name   TEXT NOT NULL,
    dept_id     TEXT NOT NULL
);

CREATE TABLE enrollments (
    student_id  BIGINT NOT NULL REFERENCES students(student_id), -- Foreign Key
    course_id   TEXT   NOT NULL,
    grade       TEXT,
    PRIMARY KEY (student_id, course_id)      -- Composite Primary Key
);`,
                explanation:
                  'Trying to insert `student_id = 9999` into `enrollments` is blocked automatically by the Foreign Key constraint.',
              },
            ],
            callout: {
              type: 'watch-out',
              title: 'Common Interview Trap',
              text: '“Every Candidate Key is a Super Key, **but NOT every Super Key is a Candidate Key!**” Also remember: a Foreign Key **CAN** contain duplicates and `NULL` values (unless you add `NOT NULL` / `UNIQUE`).',
            },
          },
        ],
        dumbQuestions: [
          {
            q: 'Can a table have TWO Primary Keys?',
            a: 'No! A table can have **only ONE** Primary Key — though that single Primary Key can consist of *multiple columns together* (a Composite Primary Key like `(student_id, course_id)`).',
          },
          {
            q: 'Why pick student_id instead of email as the Primary Key?',
            a: 'People change email addresses (updating a PK cascades everywhere!), and integer IDs (`8 bytes`) are much smaller and faster to join and index than long strings.',
          },
        ],
        exercise: {
          prompt: 'In `students(student_id, email, full_name)` where both `student_id` and `email` are unique, what is `{student_id, full_name}`?',
          options: [
            'Super Key, but NOT a Candidate Key',
            'Candidate Key and Primary Key',
            'Foreign Key',
            'Not a key at all',
          ],
          answer: 'Super Key, but NOT a Candidate Key',
          explanation: 'It uniquely identifies rows (Super Key), but `full_name` is redundant because `student_id` alone is already unique — so it is NOT minimal (not a Candidate Key).',
        },
        toolbox: ['Super Key', 'Candidate Key', 'Primary Key', 'Alternate Key', 'Foreign Key', 'Composite Key'],
      },
      {
        id: 'dbms-er-cardinality',
        title: 'ER Diagrams: Entities, Attributes & Cardinality',
        subtitle: 'Weak entities, composite/multivalued attributes, and participation rules',
        readTimeMinutes: 7,
        storyHook:
          'Before building an app, engineers sketch an **ER (Entity-Relationship) diagram** so everyone agrees on rules like “can an order exist without a customer?”',
        sections: [
          {
            heading: '1. Core ER Concepts',
            body: [
              '• **Strong Entity:** Exists independently (`Customer`, `Order`). **Weak Entity:** Depends on an owner entity (`OrderItem` cannot exist without `Order`).',
              '• **Cardinality:** `1:1`, `1:N`, `M:N` max links between entities.',
              '• **Total Participation (double line):** Every row *must* participate (every order MUST belong to a customer). **Partial Participation:** Optional.',
            ],
          },
        ],
        exercise: {
          prompt: 'A `Dependent` or `OrderItem` that cannot exist without its parent entity is called a:',
          options: ['Weak Entity', 'Strong Entity', 'Super Key', 'Heap File'],
          answer: 'Weak Entity',
          explanation: 'Weak entities rely on an identifying owner entity for existence and identity.',
        },
        toolbox: ['ER Diagram', 'Strong / Weak Entity', 'Cardinality', 'Participation'],
      },
      {
        id: 'dbms-er-to-table',
        title: 'ER-to-Relational Mapping Rules (Step-by-Step)',
        subtitle: 'Converting any ER diagram directly into clean SQL tables',
        readTimeMinutes: 7,
        storyHook:
          'Drawing boxes and diamonds is great — converting them into exact SQL tables using 4 mechanical rules guarantees zero design bugs!',
        sections: [
          {
            heading: '1. The 4 Mapping Rules',
            body: [
              '1. **Strong Entity** → One table with its attributes & Primary Key.',
              '2. **1:N Relationship** → Put the `1`-side Primary Key as a `FOREIGN KEY` on the **`N`-side** table.',
              '3. **M:N Relationship** → Create a **new bridge table** containing both FKs as a composite Primary Key.',
              '4. **Multivalued Attribute** (e.g., multiple phone numbers) → Move to a separate child table `(user_id, phone)`.',
            ],
          },
        ],
        exercise: {
          prompt: 'When mapping a 1:N relationship (Customer → Orders) to tables, where does the Foreign Key go?',
          options: ['On the N-side table (orders)', 'On the 1-side table (customers)', 'Nowhere', 'In a separate 3rd table always'],
          answer: 'On the N-side table (orders)',
          explanation: 'Each order references one customer (`orders.customer_id`).',
        },
        toolbox: ['ER-to-Table mapping', '1:N FK placement', 'M:N bridge table'],
      },
    ],
  },
  {
    id: 'dbms-ch3-rel-algebra',
    track: 'dbms',
    numberLabel: 'Phase 1 · Lesson 3',
    title: 'Relational Algebra & Relational Calculus',
    tagline: 'The mathematical engine powering every SQL Query Planner.',
    summary:
      'Master Selection (σ), Projection (π), Rename (ρ), Joins/Set Ops/Division (÷), and procedural Algebra vs. declarative Calculus.',
    topics: [
      {
        id: 'dbms-ra-core-ops',
        title: 'Core Operators: Selection (σ), Projection (π) & Rename (ρ)',
        subtitle: 'How DBMS optimizers represent SQL queries as math trees',
        readTimeMinutes: 7,
        storyHook:
          'Before PostgreSQL executes your SQL, it translates `SELECT name FROM orders WHERE total > 50` into a **Relational Algebra tree** using `π` and `σ`!',
        sections: [
          {
            heading: '1. Simple Definitions',
            body: [
              '• **Selection (`σ_cond(R)`):** Filters **rows** horizontally (equivalent to SQL `WHERE`).',
              '• **Projection (`π_cols(R)`):** Picks **columns** vertically and removes duplicate tuples (like SQL `SELECT DISTINCT`).',
              '• **Rename (`ρ_S(R)`):** Renames a table or columns (like SQL `AS`).',
            ],
            codeBlocks: [
              {
                title: 'SQL ↔ Relational Algebra equivalence',
                language: 'text',
                code: `SQL:
  SELECT DISTINCT city FROM orders WHERE status = 'paid';

Relational Algebra:
  π_city ( σ_{status = 'paid'} (orders) )`,
                explanation: 'Notice `σ` sits **inside** `π` so rows are filtered BEFORE projecting columns.',
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Which Relational Algebra symbol corresponds to SQL’s `WHERE` row filter?',
          options: ['σ (Sigma)', 'π (Pi)', 'ρ (Rho)', '∪ (Union)'],
          answer: 'σ (Sigma)',
          explanation: '`σ` (Selection) selects horizontal rows matching a condition.',
        },
        toolbox: ['Selection (σ)', 'Projection (π)', 'Rename (ρ)'],
      },
      {
        id: 'dbms-ra-joins-division',
        title: 'Joins (⋈), Cartesian Product (×) & Division (÷)',
        subtitle: 'Answering “for ALL” queries cleanly',
        readTimeMinutes: 7,
        storyHook:
          '“Find students who enrolled in **ALL** core CS courses.” That classic “for ALL” query corresponds directly to **Relational Division (`÷`)**.',
        sections: [
          {
            heading: '1. Key Binary Operators',
            body: [
              '• **Cartesian Product (`R × S`):** Pairs every row of `R` with every row of `S` (`CROSS JOIN`).',
              '• **Theta Join (`R ⋈_θ S`):** `σ_θ(R × S)` (filter after pairing).',
              '• **Natural Join (`R ⋈ S`):** Joins automatically on matching column names.',
              '• **Division (`R ÷ S`):** Returns rows in `R` associated with **every** row in `S`.',
            ],
          },
        ],
        exercise: {
          prompt: 'Which Relational Algebra operator solves “find customers who bought EVERY product in category X”?',
          options: ['Division (÷)', 'Selection (σ)', 'Projection (π)', 'Difference (−)'],
          answer: 'Division (÷)',
          explanation: 'Division (`÷`) captures universal quantification (“for ALL”).',
        },
        toolbox: ['Cartesian Product (×)', 'Theta/Natural Join (⋈)', 'Division (÷)'],
      },
      {
        id: 'dbms-rel-calculus',
        title: 'Tuple & Domain Relational Calculus (Procedural vs. Declarative)',
        subtitle: 'Why SQL says WHAT you want instead of HOW to loop',
        readTimeMinutes: 6,
        storyHook:
          'In Python you write loops telling the computer **HOW** to fetch rows. In SQL (inspired by **Relational Calculus**) you declare **WHAT** rows you want and let the Query Planner figure out the fastest loop!',
        sections: [
          {
            heading: '1. Simple Comparison',
            body: [
              '• **Relational Algebra (Procedural):** Specifies *sequence of operations* (`σ`, `π`, `⋈`). Used inside query optimizers.',
              '• **Tuple Relational Calculus (TRC, Declarative):** `{ t | P(t) }` — describes rows `t` satisfying predicate `P`. Foundation of SQL.',
              '• **Domain Relational Calculus (DRC, Declarative):** Operates on individual column domain values `<x, y>`.',
            ],
          },
        ],
        exercise: {
          prompt: 'Which formal system is **declarative** (states WHAT to fetch, not HOW)?',
          options: ['Relational Calculus', 'Relational Algebra', 'C++ for-loops', 'B+ Tree insert'],
          answer: 'Relational Calculus',
          explanation: 'Relational Calculus specifies the desired condition declaratively, just like SQL.',
        },
        toolbox: ['Procedural vs Declarative', 'TRC', 'DRC'],
      },
    ],
  },
  {
    id: 'dbms-ch4-normalization',
    track: 'dbms',
    numberLabel: 'Phase 2 · Lesson 4',
    title: 'Functional Dependencies & Normalization',
    tagline: 'Use math (FDs & Armstrong’s Axioms) to eliminate anomalies scientifically.',
    summary:
      'Master Functional Dependencies, Attribute Closure, Armstrong’s Axioms, 1NF/2NF/3NF/BCNF, Lossless Join, Dependency Preservation, and 4NF/5NF.',
    topics: [
      {
        id: 'dbms-fds-armstrong',
        title: 'Functional Dependencies, Attribute Closure & Armstrong’s Axioms',
        subtitle: 'Finding every Candidate Key mathematically with a worked example',
        readTimeMinutes: 10,
        storyHook:
          'Given `R(A, B, C, D)` and rules `A → B`, `B → C`, `CD → A`, how do you prove in 15 seconds which columns are Candidate Keys? You run **Attribute Closure (`X+`)**!',
        sections: [
          {
            heading: '1. Simple Definition',
            body: [
              'A **Functional Dependency (`X → Y`)** means: **whenever two rows share the same `X`, they MUST share the same `Y`.**',
              'Example: `student_id → email` holds (one ID maps to one email), while `dept_id → student_id` does **NOT** hold (one department has many students!).',
            ],
          },
          {
            heading: '2. Worked Example: Computing Attribute Closure (X+)',
            body: [
              'Given `F = { A → B,  B → C,  C → D }`, let’s compute `A+` step by step:',
              '• Start with `A+ = { A }`.',
              '• Apply `A → B` → `A+ = { A, B }`.',
              '• Apply `B → C` → `A+ = { A, B, C }`.',
              '• Apply `C → D` → `A+ = { A, B, C, D }` = **ALL columns!**',
              'Therefore **`A` is a Super Key** — and since it has only 1 attribute, **`A` is a Candidate Key!**',
            ],
            tablePreview: {
              title: 'Armstrong’s 3 Core Axioms (Sound & Complete)',
              columns: ['Axiom', 'Rule', 'Real-Life Meaning'],
              rows: [
                ['Reflexivity', 'If Y ⊆ X, then X → Y', '{id, name} trivially determines {name}'],
                ['Augmentation', 'If X → Y, then XZ → YZ', 'Adding city to both sides keeps the rule true'],
                ['Transitivity', 'If X → Y and Y → Z, then X → Z', 'id → email & email → domain ⇒ id → domain'],
              ],
            },
          },
        ],
        exercise: {
          prompt: 'Given `A → B`, `B → C`, and `C → D`, what is the Attribute Closure `B+`?',
          options: ['{ B, C, D }', '{ A, B, C, D }', '{ B }', '{ A, B }'],
          answer: '{ B, C, D }',
          explanation: 'Starting from `B`, `B → C` adds `C`, and `C → D` adds `D`. You cannot go backward to `A`.',
        },
        toolbox: ['Functional Dependency (X → Y)', 'Armstrong’s Axioms', 'Attribute Closure (X+)'],
      },
      {
        id: 'dbms-bcnf-3nf',
        title: '1NF, 2NF, 3NF & BCNF (Boyce-Codd Normal Form)',
        subtitle: 'The exact rule separating 3NF from stricter BCNF',
        readTimeMinutes: 9,
        visualId: 'pg-normalization',
        storyHook:
          'Most tutorials stop at 3NF — interviewers love asking: **“What is BCNF and how is it stricter than 3NF?”**',
        sections: [
          {
            heading: '1. Exact Checklists',
            body: [
              '• **1NF:** Atomic single values per cell.',
              '• **2NF:** 1NF + no **partial dependency** (non-prime attribute depending on part of a composite key).',
              '• **3NF:** 2NF + for every non-trivial `X → Y`, either `X` is a **Super Key** OR `Y` is a **prime attribute** (part of some Candidate Key).',
              '• **BCNF:** Stricter! For every non-trivial `X → Y`, **`X` MUST be a Super Key** (no exceptions!).',
            ],
          },
        ],
        exercise: {
          prompt: 'In BCNF, for every non-trivial functional dependency `X → Y`, what MUST `X` be?',
          options: ['A Super Key', 'A Foreign Key', 'A Prime Attribute', 'An Integer'],
          answer: 'A Super Key',
          explanation: 'BCNF removes every anomaly where a non-key attribute determines another attribute.',
        },
        toolbox: ['1NF / 2NF / 3NF', 'BCNF', 'Partial & Transitive Deps'],
      },
      {
        id: 'dbms-lossless-4nf',
        title: 'Lossless Join, Dependency Preservation & 4NF',
        subtitle: 'Splitting tables without creating fake "spurious" rows',
        readTimeMinutes: 7,
        storyHook:
          'If you split table `R(A,B,C)` badly into `R1(A,B)` and `R2(B,C)` where `B` is not unique, joining them back invents **phantom rows that never existed**!',
        sections: [
          {
            heading: '1. Decomposition Quality Rules',
            body: [
              '• **Lossless Join:** Splitting `R` into `R1, R2` is lossless iff `(R1 ∩ R2)` is a **Super Key of `R1` or `R2`**.',
              '• **Dependency Preservation:** All original FDs can be checked inside individual tables without expensive joins. *(Note: 3NF guarantees BOTH lossless & dependency preservation; BCNF guarantees lossless but sometimes loses dependency preservation.)*',
              '• **4NF:** Eliminates **multi-valued dependencies** (`A ↠ B` and `A ↠ C` stored together).',
            ],
          },
        ],
        exercise: {
          prompt: 'Which normal form guarantees BOTH a Lossless Join AND Dependency Preservation?',
          options: ['3NF', 'BCNF always', '1NF', '0NF'],
          answer: '3NF',
          explanation: '3NF decomposition always achieves both lossless join and dependency preservation.',
        },
        toolbox: ['Lossless Join', 'Dependency Preservation', '4NF (MVD)'],
      },
    ],
  },
  {
    id: 'dbms-ch5-storage',
    track: 'dbms',
    numberLabel: 'Phase 2 · Lesson 5',
    title: 'Disk Storage & Buffer Pool Management',
    tagline: 'How databases physically pack rows onto 8 KB pages and cache them in RAM.',
    summary:
      'Understand the memory hierarchy, Buffer Pool replacement algorithms (LRU, Clock, MRU), slotted pages, and Heap/Sequential/Hash file organization.',
    topics: [
      {
        id: 'dbms-buffer-pool',
        title: 'Buffer Pool Manager & Replacement (LRU, Clock, MRU)',
        subtitle: 'Keeping hot pages in RAM while dodging sequential-scan pollution',
        readTimeMinutes: 7,
        storyHook:
          'A single overnight backup scans 100 GB of cold archive rows. With naive **LRU**, that one scan **flushes every hot customer page out of RAM**!',
        sections: [
          {
            heading: '1. Key Replacement Policies',
            body: [
              '• **LRU (Least Recently Used):** Evicts the page untouched the longest. Great for normal workloads, weak during huge sequential scans (*sequential flooding*).',
              '• **Clock (Second-Chance):** Fast low-overhead approximation of LRU using a circular reference bit (**used by PostgreSQL**!).',
              '• **MRU (Most Recently Used):** Evicts the newest page — surprisingly optimal for repeated looping scans!',
            ],
          },
        ],
        exercise: {
          prompt: 'Which buffer pool replacement algorithm is a fast circular approximation of LRU used by PostgreSQL?',
          options: ['Clock (Second-Chance)', 'FIFO', 'Random', 'Bubble Sort'],
          answer: 'Clock (Second-Chance)',
          explanation: 'Clock Sweep uses usage-count bits with minimal lock contention across CPU cores.',
        },
        toolbox: ['Buffer Pool', 'LRU', 'Clock Sweep', 'Sequential flooding'],
      },
      {
        id: 'dbms-slotted-pages',
        title: 'Slotted Pages & Variable-Length Record Layout',
        subtitle: 'How DBMSs store rows of different sizes inside fixed 8 KB blocks',
        readTimeMinutes: 7,
        storyHook:
          'One customer’s name is “Al” (2 bytes) and another’s is “Maximilian...” (40 bytes). **Slotted pages** let the DBMS pack and move variable-length rows inside a page without breaking external index pointers!',
        sections: [
          {
            heading: '1. How a Slotted Page Works',
            body: [
              '• **Page Header + Slot Array** grow **forward** from the start of the 8 KB page (storing `(offset, length)` pairs).',
              '• **Actual Row Data (Tuples)** grow **backward** from the end of the page.',
              '• External indexes point to **`(page_id, slot_number)`** (*TID/RID*), so rows can compact freely inside the page!',
            ],
          },
        ],
        exercise: {
          prompt: 'Why do B+ Tree leaf pointers reference `(page_id, slot_number)` instead of a raw byte offset inside the page?',
          options: [
            'So rows can move/compact inside the page without updating every index',
            'Because byte offsets are forbidden on Linux',
            'To disable VACUUM',
            'To encrypt names',
          ],
          answer: 'So rows can move/compact inside the page without updating every index',
          explanation: 'Only the slot entry inside the page header needs updating when a tuple shifts.',
        },
        toolbox: ['Slotted Page', '8 KB Block', 'TID / RID (page_id, slot)'],
      },
      {
        id: 'dbms-file-org',
        title: 'Heap, Sequential & Hash File Organization',
        subtitle: 'Tradeoffs between fast inserts, sorted scans, and point lookups',
        readTimeMinutes: 6,
        storyHook:
          'Different workloads favor different physical layouts: logs love fast appends, range reports love sorted order, and key-value caches love instant hash buckets.',
        sections: [
          {
            heading: '1. Three Classic File Organizations',
            body: [
              '• **Heap File:** Unordered rows appended wherever space fits. Fastest inserts (`O(1)`), slow full scans (PostgreSQL default!).',
              '• **Sequential File:** Kept sorted by search key. Fast range queries, expensive inserts when pages overflow.',
              '• **Hash File:** Rows placed into buckets via `hash(key) % N`. `O(1)` point lookups (`=`), terrible for range scans (`BETWEEN`).',
            ],
          },
        ],
        exercise: {
          prompt: 'Which file organization gives the fastest `O(1)` equality lookups (`=`) but CANNOT efficiently run range scans (`BETWEEN`)?',
          options: ['Hash File', 'Sequential File', 'B+ Tree', 'Sorted Array'],
          answer: 'Hash File',
          explanation: 'Hash functions scatter neighboring keys across random buckets.',
        },
        toolbox: ['Heap File', 'Sequential File', 'Hash File'],
      },
    ],
  },
  {
    id: 'dbms-ch6-indexing-algos',
    track: 'dbms',
    numberLabel: 'Phase 2 · Lesson 6',
    title: 'Indexing Algorithms: B-Tree, B+ Tree & Hashing',
    tagline: 'Inside the exact data structures that make billion-row databases fast.',
    summary:
      'Compare Dense vs. Sparse indexes, trace B-Tree vs. B+ Tree search/insert/split algorithms, and understand Static vs. Extendible Hashing.',
    topics: [
      {
        id: 'dbms-dense-sparse',
        title: 'Dense vs. Sparse & Clustered vs. Unclustered Indexes',
        subtitle: 'How many index entries sit on disk and why clustering changes speed',
        readTimeMinutes: 7,
        storyHook:
          'A **Clustered Index** (like MySQL InnoDB primary key) physically sorts table rows to match the index order — making range queries fly!',
        sections: [
          {
            heading: '1. Simple Definitions',
            body: [
              '• **Dense Index:** One index entry for **every** row in the table (works on unsorted files).',
              '• **Sparse Index:** One entry per **data block/page** (much smaller, requires the file to be sorted).',
              '• **Clustered Index:** Table rows are physically stored in index order (**at most 1 per table**).',
              '• **Secondary (Unclustered) Index:** Separate pointer structure (you can have many per table).',
            ],
          },
        ],
        exercise: {
          prompt: 'How many **Clustered** indexes can a single table have?',
          options: ['At most 1', 'Up to 16', 'Unlimited', '0'],
          answer: 'At most 1',
          explanation: 'Physical table rows can only be sorted in one order on disk at a time.',
        },
        toolbox: ['Dense vs Sparse', 'Clustered vs Unclustered'],
      },
      {
        id: 'dbms-bplustree-algo',
        title: 'B-Tree vs. B+ Tree (Search, Insert & Page Split Algorithm)',
        subtitle: 'Why almost every modern RDBMS picks B+ Trees over plain B-Trees',
        readTimeMinutes: 11,
        visualId: 'dbms-bplustree',
        storyHook:
          'With a **fanout of 500 keys per page**, a B+ Tree of height just **3** can index **125 million rows** — finding ANY order in **3 page lookups** instead of scanning 125 million rows!',
        sections: [
          {
            heading: '1. B-Tree vs. B+ Tree Side-by-Side',
            body: ['Understanding this one difference answers 90% of indexing interview questions:'],
            tablePreview: {
              title: 'B-Tree vs. B+ Tree Comparison',
              columns: ['Feature', 'B-Tree', 'B+ Tree (Postgres / MySQL)'],
              rows: [
                ['Data pointers stored in', 'Internal + Leaf nodes', 'Leaf nodes ONLY'],
                ['Internal node fanout', 'Smaller (pointers eat space)', 'HUGE (keys only = shorter tree!)'],
                ['Leaf nodes linked?', 'No', 'Yes (doubly/singly linked →)'],
                ['Range scan (BETWEEN)', 'Must climb back up & down', 'Zip sideways along leaves!'],
              ],
            },
          },
          {
            heading: '2. Worked B+ Tree Insert & Split Trace (Order m = 3, max 2 keys/node)',
            body: [
              'Suppose a leaf already holds `[10, 20]` and we insert **`30`**:',
              '• **Step 1:** Leaf overflows → `[10, 20, 30]` (3 keys > max 2!).',
              '• **Step 2:** Split leaf into **`[10]`** and **`[20, 30]`**.',
              '• **Step 3:** **COPY** the separator key **`20`** up into the Parent node (note: `20` stays in the right leaf too, because all data lives in leaves!).',
              '• **Step 4:** Keep leaf pointer `[10] → [20, 30]` intact so range scans never break.',
            ],
            callout: {
              type: 'watch-out',
              title: 'B-Tree vs. B+ Tree Split Trap',
              text: 'In a **plain B-Tree**, the middle key is **MOVED** up (deleted from the leaf). In a **B+ Tree**, the middle key is **COPIED** up (kept inside the leaf!).',
            },
          },
        ],
        exercise: {
          prompt: 'When a B+ Tree **leaf node** overflows and splits, what happens to the separator (middle) key?',
          options: [
            'It is COPIED up to the parent while staying in the leaf',
            'It is deleted from the tree forever',
            'It replaces the entire root node',
            'It is written to a Hash file',
          ],
          answer: 'It is COPIED up to the parent while staying in the leaf',
          explanation: 'In B+ Trees, every single key must remain present in the leaf level so leaf range scans never miss data.',
        },
        toolbox: ['B-Tree vs B+ Tree', 'Fanout', 'Copy-up split', 'Linked Leaves'],
      },
      {
        id: 'dbms-hashing-algos',
        title: 'Static Hashing vs. Extendible Hashing',
        subtitle: 'Growing hash tables dynamically without full-table rehashing',
        readTimeMinutes: 7,
        storyHook:
          'When a static hash table fills up, you have to pause everything and rehash **all 10 million rows** into a bigger array. **Extendible Hashing** splits only **one overflowing bucket**!',
        sections: [
          {
            heading: '1. Simple Comparison',
            body: [
              '• **Static Hashing:** Fixed bucket count `N`; overflows form slow linked chains.',
              '• **Extendible Hashing:** Uses a bit-prefix **Directory** (`global depth`) pointing to buckets (`local depth`). When a bucket overflows, only that bucket splits — doubling the directory pointer array only if `local_depth == global_depth`.',
            ],
          },
        ],
        exercise: {
          prompt: 'Which dynamic hashing technique avoids rehashing the entire table by splitting only overflowing buckets?',
          options: ['Extendible Hashing', 'Static Hashing', 'Linear Scan', 'Bubble Hash'],
          answer: 'Extendible Hashing',
          explanation: 'Extendible hashing tracks global vs. local bit depths to grow smoothly.',
        },
        toolbox: ['Static Hashing', 'Extendible Hashing', 'Global / Local Depth'],
      },
    ],
  },
];

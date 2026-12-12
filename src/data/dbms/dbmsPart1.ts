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
        readTimeMinutes: 8,
        storyHook:
          'You would never let a customer’s browser send raw `DELETE FROM orders;` straight to your production database! That is why modern apps use **3-tier architecture**.',
        sections: [
          {
            heading: '1. Plain-English Definitions & The Problem They Solve',
            body: [
              '**DBMS Tier Architecture** describes how many layers sit between the human user and the database storage engine. Choosing the right tier structure solves three critical engineering problems: **security** (who can run SQL), **scalability** (how thousands of users share limited DB connections), and **maintainability** (updating business logic without forcing users to reinstall apps).',
              '• **1-Tier Architecture:** The user interface, application logic, and database all live on **one single machine** (e.g., SQLite inside a mobile app, or a developer running PostgreSQL locally on a laptop). Direct access, zero network hop, zero multi-user isolation.',
              '• **2-Tier Architecture (Client-Server):** A desktop client talks **directly to the database server** over a network using JDBC/ODBC (e.g., pgAdmin or an internal Excel plugin querying Postgres). Better sharing, but every client holds DB credentials and network connections.',
              '• **3-Tier Architecture (Web/Mobile Standard):** A dedicated **Application / API Server** sits strictly in the middle: `Browser/Mobile App (Presentation Tier) → API Server (Logic/Auth Tier) → Database (Data Tier)`. Clients never see SQL or database passwords.',
            ],
          },
          {
            heading: '2. Side-by-Side Comparison',
            body: ['Here is how the three architectures compare across real-world engineering dimensions:'],
            tablePreview: {
              title: '1-Tier vs. 2-Tier vs. 3-Tier Architecture',
              columns: ['Architecture', 'Layers', 'Example', 'Security', 'Scalability'],
              rows: [
                ['1-Tier', 'UI + Logic + DB on 1 box', 'SQLite, local dev Postgres', 'Local OS only', 'Single user'],
                ['2-Tier', 'Client → DB Server', 'pgAdmin, DBeaver, legacy desktop ERP', 'Low (clients hold DB creds)', 'Poor (1 socket per client)'],
                ['3-Tier', 'Client → API → DB', 'Uber, Instagram, ByteBite web app', 'High (Auth & RBAC in API)', 'High (stateless API + pooling)'],
              ],
            },
            callout: {
              type: 'brain-tip',
              title: 'Real-Life Analogy',
              text: 'Think of a **restaurant**: **1-Tier** is cooking in your own kitchen. **2-Tier** is walking directly into a restaurant kitchen to grab food yourself (messy and unsafe!). **3-Tier** is talking to a **waiter (API Server)** who checks your order, protects the kitchen (Database), and serves 50 tables smoothly at once.',
            },
          },
          {
            heading: '3. Worked Request Flow in a 3-Tier App',
            body: [
              'Trace what happens when a user clicks **“Place Order”** in a 3-tier food delivery app:',
            ],
            codeBlocks: [
              {
                title: 'Safe 3-Tier Request Lifecycle',
                language: 'text',
                code: `1. Presentation Tier (Browser / iOS App):
   POST /api/orders  { "item_id": 42, "qty": 2 }  (JWT token attached)

2. Application Tier (API Server):
   - Verifies JWT auth token & rate limit
   - Looks up real price on server (ignores client-sent prices!)
   - Borrows 1 pooled connection from PgBouncer

3. Data Tier (PostgreSQL):
   BEGIN;
     INSERT INTO orders(user_id, total_cents) VALUES (101, 2400);
   COMMIT;`,
                explanation: 'Because the API server owns all credentials and validation, a malicious user cannot forge prices or bypass authorization rules.',
              },
            ],
            callout: {
              type: 'watch-out',
              title: 'Common Interview Trap',
              text: 'Don’t confuse **3-Tier Architecture** (physical deployment layers: Presentation, Application, Data) with **ANSI-SPARC 3-Schema Architecture** (logical abstraction levels: External, Conceptual, Internal). They are two totally different concepts!',
            },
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
        readTimeMinutes: 9,
        visualId: 'dbms-3schema',
        storyHook:
          'When a DBA moves a table to faster SSDs or adds a B+ Tree index, **zero lines of SQL** in your mobile app need to change. That superpower is called **Data Independence**.',
        sections: [
          {
            heading: '1. The 3 Schema Levels Explained',
            body: [
              '• **External (View) Level:** Customized slices for different users (`driver_view` sees delivery address; `finance_view` sees revenue only).',
              '• **Conceptual (Logical) Level:** The complete blueprint of all tables, data types, keys, and relationships — *independent of how bytes sit on disk*.',
              '• **Internal (Physical) Level:** Actual 8 KB pages, B+ Trees, compression, and disk files.',
            ],
          },
          {
            heading: '2. Logical vs. Physical Data Independence',
            body: [
              '• **Physical Data Independence (Easy & common):** Change the Internal level (add an index, move files to NVMe SSD, switch heap → clustered) without modifying any table schema or SQL query.',
              '• **Logical Data Independence (Harder):** Change the Conceptual level (add a column, split one table into two with a compatibility `VIEW`) without breaking existing apps.',
            ],
            tablePreview: {
              title: 'Quick Test: Which Independence Is This?',
              columns: ['Change Made', 'Level Modified', 'Type of Independence'],
              rows: [
                ['Add a B+ Tree index on orders.city', 'Internal (Physical)', 'Physical Data Independence'],
                ['Move DB files to faster SSD storage', 'Internal (Physical)', 'Physical Data Independence'],
                ['Add a nullable column to orders', 'Conceptual (Logical)', 'Logical Data Independence'],
                ['Split customers into 2 tables + View', 'Conceptual (Logical)', 'Logical Data Independence'],
              ],
            },
            callout: {
              type: 'brain-tip',
              title: 'Real-Life Analogy',
              text: 'A restaurant **menu** is the External level, the **recipe book** is the Conceptual level, and **where the chef stores pans in the kitchen** is the Internal level. Rearranging pans never changes the menu!',
            },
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
        subtitle: 'Strong vs. weak entities, attribute types, and participation rules',
        readTimeMinutes: 9,
        storyHook:
          'Before writing a single `CREATE TABLE`, engineers draw an **ER (Entity-Relationship) diagram** so product managers and developers agree on rules like: “Can an order exist without a customer?”',
        sections: [
          {
            heading: '1. Entities & Attribute Types',
            body: [
              '• **Strong Entity:** Exists on its own with its own Primary Key (`Customer`, `Restaurant`, `Order`).',
              '• **Weak Entity:** Cannot exist or be uniquely identified without a parent owner (`OrderItem` needs `Order`; `Dependent` needs `Employee`).',
              '• **Attribute Types:** *Simple* (`age`), *Composite* (`full_name` → `first + last`), *Multivalued* (`phone_numbers` list), *Derived* (`age` computed from `birth_date` — usually NOT stored!).',
            ],
          },
          {
            heading: '2. Cardinality & Participation Cheat Sheet',
            body: [
              '**Cardinality** defines the *maximum* links; **Participation** defines the *minimum* (optional vs. mandatory).',
            ],
            tablePreview: {
              title: 'ByteBite ER Relationships',
              columns: ['Relationship', 'Cardinality', 'Participation Example'],
              rows: [
                ['User ↔ Profile', '1:1 (One-to-One)', 'Every user has at most 1 profile'],
                ['Customer → Order', '1:N (One-to-Many)', 'Customer: Partial (0 orders OK); Order: Total (MUST have customer)'],
                ['Order ↔ MenuItem', 'M:N (Many-to-Many)', 'One order has many dishes; one dish sits in many orders'],
              ],
            },
          },
        ],
        exercise: {
          prompt: 'A `Dependent` or `OrderItem` that cannot exist without its parent entity is called a:',
          options: ['Weak Entity', 'Strong Entity', 'Super Key', 'Heap File'],
          answer: 'Weak Entity',
          explanation: 'Weak entities rely on an identifying owner entity for existence and identity.',
        },
        toolbox: ['ER Diagram', 'Strong / Weak Entity', 'Cardinality', 'Total vs Partial Participation'],
      },
      {
        id: 'dbms-er-to-table',
        title: 'ER-to-Relational Mapping Rules (Step-by-Step)',
        subtitle: 'Converting any ER diagram directly into working SQL tables',
        readTimeMinutes: 9,
        storyHook:
          'Drawing boxes and diamonds is great — converting them cleanly into exact SQL tables using 4 mechanical rules guarantees zero design bugs!',
        sections: [
          {
            heading: '1. The 4 Mapping Rules',
            body: [
              '1. **Strong Entity** → Create one table with its simple attributes and Primary Key.',
              '2. **1:N Relationship** → Put the `1`-side Primary Key as a `FOREIGN KEY` on the **`N`-side** table (never duplicate rows on the `1`-side!).',
              '3. **M:N Relationship** → Create a **new bridge/junction table** holding both foreign keys as a composite Primary Key.',
              '4. **Multivalued Attribute** (e.g., multiple phone numbers) → Move to a child table `(user_id, phone)`.',
            ],
          },
          {
            heading: '2. Worked SQL Example',
            body: ['Converting ByteBite `Customer (1) — Places — (N) Order (M) — Contains — (N) MenuItem`:'],
            codeBlocks: [
              {
                title: 'Exact ER-to-Table SQL Output',
                language: 'sql',
                code: `CREATE TABLE customers (customer_id BIGINT PRIMARY KEY, full_name TEXT);
CREATE TABLE customer_phones (customer_id BIGINT REFERENCES customers, phone TEXT, PRIMARY KEY (customer_id, phone));
CREATE TABLE orders (order_id BIGINT PRIMARY KEY, customer_id BIGINT NOT NULL REFERENCES customers);
CREATE TABLE order_items (order_id BIGINT REFERENCES orders, item_id BIGINT REFERENCES menu_items, qty INT, PRIMARY KEY (order_id, item_id));`,
                explanation: 'Notice: `customer_id` sits on the `N`-side (`orders`), and M:N becomes `order_items`.',
              },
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
        readTimeMinutes: 9,
        storyHook:
          'Before PostgreSQL executes your SQL, it translates `SELECT name FROM orders WHERE total > 50` into a **Relational Algebra tree** using `π` and `σ`!',
        sections: [
          {
            heading: '1. Plain-English Definitions & Why Relational Algebra Exists',
            body: [
              '**Relational Algebra** is the procedural math language behind every relational database. Every operator takes one or two **tables (relations)** as input and produces a **new table** as output. Because outputs are always tables, operators can be nested and rearranged cleanly—which is *exactly* how a Query Optimizer rewrites slow SQL into fast execution plans (for example, pushing filters down early!).',
              'Think of the three core unary operators as slicing a spreadsheet: **Selection (`σ`)** keeps certain *rows*, **Projection (`π`)** keeps certain *columns* (and removes duplicate rows!), and **Rename (`ρ`)** changes the table or column label so self-joins never clash.',
            ],
            tablePreview: {
              title: 'Operator ↔ SQL Cheat Sheet',
              columns: ['Symbol', 'Name', 'SQL Equivalent', 'What It Does'],
              rows: [
                ['σ_cond(R)', 'Selection', 'WHERE cond', 'Filters rows horizontally (keeps all columns)'],
                ['π_cols(R)', 'Projection', 'SELECT DISTINCT cols', 'Picks columns vertically & drops duplicates'],
                ['ρ_S(R)', 'Rename', 'AS S', 'Renames a relation or columns'],
                ['R ∪ S / R − S', 'Union / Difference', 'UNION / EXCEPT', 'Combines or subtracts union-compatible tables'],
              ],
            },
          },
          {
            heading: '2. Worked Translation Example (On Real Rows)',
            body: [
              'Suppose `orders` has 4 rows: `(1, paid, NYC)`, `(2, pending, LA)`, `(3, paid, NYC)`, `(4, paid, Austin)`. Let’s evaluate `π_city(σ_{status = \'paid\'}(orders))` step by step:',
            ],
            codeBlocks: [
              {
                title: 'SQL ↔ Relational Algebra Equivalence',
                language: 'text',
                code: `SQL:
  SELECT DISTINCT city FROM orders WHERE status = 'paid';

Relational Algebra:
  π_city ( σ_{status = 'paid'} (orders) )

Step 1 (inner σ): Keep only status = 'paid' → 3 rows remain:
   (1, paid, NYC), (3, paid, NYC), (4, paid, Austin)

Step 2 (outer π): Keep only 'city' & drop duplicates → 2 rows:
   (NYC), (Austin)`,
                explanation: 'Notice `σ` runs **first** (inside) so fewer rows enter `π` — the core idea behind Predicate Pushdown!',
              },
            ],
          },
          {
            heading: '3. Set Semantics vs. Bag Semantics (Key Trap)',
            body: [
              'In pure math, a relation is a **set**, so **duplicates are forbidden**. That means pure Relational Algebra `π_city(orders)` automatically deduplicates `NYC` into one row.',
              'In real SQL engines, deduplicating costs sorting or hashing memory—so SQL uses **bag (multiset) semantics** by default: `SELECT city` keeps duplicates, and you must explicitly write `SELECT DISTINCT city` to match pure `π`.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Common Interview Trap',
              text: 'In Relational Algebra, **`π` is NOT equivalent to plain `SELECT`!** It is equivalent to **`SELECT DISTINCT`**, because Relational Algebra works on mathematical *sets* (no duplicate rows allowed). Also, for `R ∪ S` or `R − S` to be valid, both tables must be **union-compatible** (same number of columns and matching data types).',
            },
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
        readTimeMinutes: 9,
        storyHook:
          '“Find students who enrolled in **ALL** core CS courses.” That classic “for ALL” query corresponds directly to **Relational Division (`÷`)**.',
        sections: [
          {
            heading: '1. Combining Two Tables: Products & Joins',
            body: [
              'Unary operators (`σ`, `π`) work on a single table. To combine data spread across normalized tables, Relational Algebra provides **binary operators**:',
              '• **Cartesian Product (`R × S`):** Pairs *every* row of `R` with *every* row of `S` (`CROSS JOIN`). If `R` has 1,000 rows and `S` has 500 rows, `R × S` produces **500,000 rows**—almost never what you want without a filter!',
              '• **Theta Join (`R ⋈_θ S`):** Shorthand for `σ_θ(R × S)`. Pairs rows that satisfy any condition `θ` (like `R.price > S.budget`). When `θ` uses only `=`, it is called an **Equi-Join**.',
              '• **Natural Join (`R ⋈ S`):** Automatically performs an equi-join on **all columns with matching names** and keeps only one copy of those shared columns.',
            ],
            tablePreview: {
              title: 'Binary Operator Quick Reference',
              columns: ['Operator', 'SQL Equivalent', 'Output Size (approx.)', 'Key Risk / Use Case'],
              rows: [
                ['R × S', 'CROSS JOIN', '|R| × |S|', 'Row explosion if used alone'],
                ['R ⋈_θ S', 'INNER JOIN ... ON θ', 'Matches satisfying θ', 'General joins (<, =, >)'],
                ['R ⋈ S', 'NATURAL JOIN', 'Matches on shared col names', 'Breaks silently if a column is added!'],
                ['R ÷ S', 'NOT EXISTS (... EXCEPT ...)', '≤ |R|', '“For ALL” universal queries'],
              ],
            },
          },
          {
            heading: '2. Relational Division (`R ÷ S`) Worked Example',
            body: [
              'Suppose `Enrolled(student, course)` contains `(Maya, DB), (Maya, OS), (Bob, DB)` and `Core(course)` contains `(DB), (OS)`. Compute **`Enrolled ÷ Core`**:',
            ],
            codeBlocks: [
              {
                title: 'Division in Math & SQL',
                language: 'sql',
                code: `-- Relational Algebra:
--   Enrolled(student, course) ÷ Core(course)  →  { Maya }
--   (Bob is excluded because he is missing OS!)

-- Equivalent SQL ("find students with NO missing core course"):
SELECT DISTINCT e.student
FROM enrolled e
WHERE NOT EXISTS (
    SELECT c.course FROM core c
    WHERE NOT EXISTS (
        SELECT 1 FROM enrolled e2
        WHERE e2.student = e.student AND e2.course = c.course
    )
);`,
                explanation: 'Division asks: "Which left-side values appear paired with EVERY single right-side value?"',
              },
            ],
          },
          {
            heading: '3. Intuition & Common Join Pitfall',
            body: [
              'Think of Division like **checking off a grocery list**: a student “passes” `÷ Core` only if **zero** courses remain unchecked on their list.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Why Production Engineers Avoid NATURAL JOIN',
              text: '`NATURAL JOIN` looks convenient, but if someone later adds an `updated_at` column to both tables, your query silently starts joining on `updated_at` too and returns **0 rows**! Always write explicit `INNER JOIN ... ON` in production SQL.',
            },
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
        readTimeMinutes: 8,
        storyHook:
          'In Python you write loops telling the computer **HOW** to fetch rows. In SQL (inspired by **Relational Calculus**) you declare **WHAT** rows you want and let the Query Planner figure out the fastest loop!',
        sections: [
          {
            heading: '1. Procedural Algebra vs. Declarative Calculus',
            body: [
              'There are two mathematical foundations for relational databases, and they have the **exact same expressive power** (Codd’s Theorem):',
              '• **Relational Algebra (Procedural):** You give an explicit **step-by-step recipe** (`σ`, then `π`, then `⋈`). Query optimizers use this internally to build execution plans.',
              '• **Relational Calculus (Declarative):** You describe **the properties of the result** you want using logical predicates (`∀`, `∃`, `AND`, `OR`), without prescribing execution order. **SQL** is modeled on Relational Calculus.',
            ],
            tablePreview: {
              title: 'Algebra vs. TRC vs. DRC',
              columns: ['System', 'Style', 'Variable Represents', 'Real-World Inspiration'],
              rows: [
                ['Relational Algebra', 'Procedural (HOW)', 'Whole table / relation', 'DBMS Query Execution Plans'],
                ['Tuple Relational Calculus (TRC)', 'Declarative (WHAT)', 'A whole row (tuple `t`)', 'SQL (`SELECT`, `WHERE`, `EXISTS`)'],
                ['Domain Relational Calculus (DRC)', 'Declarative (WHAT)', 'Single column values (`<x, y>`)', 'Query-By-Example (QBE)'],
              ],
            },
          },
          {
            heading: '2. Worked Example: Same Query in 3 Languages',
            body: ['Find the **names** of all employees earning more than `100,000`:'],
            codeBlocks: [
              {
                title: 'Comparing Algebra, TRC, DRC & SQL',
                language: 'text',
                code: `Relational Algebra (HOW):
  π_name ( σ_{salary > 100000} (Employee) )

Tuple Relational Calculus — TRC (WHAT, row variables):
  { t.name | t ∈ Employee ∧ t.salary > 100000 }

Domain Relational Calculus — DRC (WHAT, column values):
  { <n> | ∃s (<n, s> ∈ Employee ∧ s > 100000) }

SQL (closest to TRC):
  SELECT name FROM employee WHERE salary > 100000;`,
                explanation: 'Notice TRC reads almost word-for-word like SQL: pick `t.name` where `t` is an employee row with `salary > 100000`.',
              },
            ],
          },
          {
            heading: '3. Safe Queries & Real-Life Analogy',
            body: [
              'In Relational Calculus, an **unsafe query** like `{ t | ¬(t ∈ Employee) }` asks for *every tuple in the universe that is NOT an employee*—an **infinite result**! Real DBMS engines enforce **domain-independent (safe)** queries so results are always finite.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Real-Life Analogy',
              text: '**Relational Algebra** is giving a taxi driver **turn-by-turn directions** (“turn left on Main, right on 5th”). **Relational Calculus (SQL)** is giving the **destination address** (“take me to the airport”) and letting the GPS choose the fastest route!',
            },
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
        subtitle: 'Worked example showing a table that passes 3NF yet FAILS BCNF',
        readTimeMinutes: 10,
        visualId: 'pg-normalization',
        storyHook:
          'Most tutorials stop at 3NF — interviewers love asking: **“Show me a real table that IS in 3NF but NOT in BCNF!”**',
        sections: [
          {
            heading: '1. Exact Normal Form Checklist',
            body: ['Every normal form is strictly stronger than the one before it (`BCNF ⊂ 3NF ⊂ 2NF ⊂ 1NF`):'],
            tablePreview: {
              title: '1NF → 2NF → 3NF → BCNF Rule Table',
              columns: ['Form', 'Rule for Every Non-Trivial FD X → Y'],
              rows: [
                ['1NF', 'Every cell holds a single atomic value (no lists/arrays)'],
                ['2NF', '1NF + no partial dependency on part of a composite key'],
                ['3NF', '2NF + either X is a Super Key OR Y is a prime attribute'],
                ['BCNF', '3NF + X MUST be a Super Key (zero exceptions!)'],
              ],
            },
          },
          {
            heading: '2. Classic 3NF-Yes / BCNF-No Example',
            body: [
              'Suppose `Enroll(student, subject, teacher)` has rules: `(student, subject) → teacher` AND **`teacher → subject`** (each teacher teaches only 1 subject!).',
              '• **Is it in 3NF?** Check `teacher → subject`: `subject` is part of Candidate Key `(student, subject)` (*prime attribute*), so **YES, 3NF passes!**',
              '• **Is it in BCNF?** Check `teacher → subject`: is `teacher` a Super Key? **NO!** (One teacher teaches many students.) So **BCNF FAILS** — split into `(student, teacher)` and `(teacher, subject)`!',
            ],
          },
        ],
        exercise: {
          prompt: 'In BCNF, for every non-trivial functional dependency `X → Y`, what MUST `X` be?',
          options: ['A Super Key', 'A Foreign Key', 'A Prime Attribute', 'An Integer'],
          answer: 'A Super Key',
          explanation: 'BCNF removes every anomaly where a non-key attribute determines another attribute.',
        },
        toolbox: ['1NF / 2NF / 3NF', 'BCNF', '3NF vs BCNF proof'],
      },
      {
        id: 'dbms-lossless-4nf',
        title: 'Lossless Join, Dependency Preservation & 4NF',
        subtitle: 'Splitting tables without creating fake "spurious" rows',
        readTimeMinutes: 9,
        storyHook:
          'If you split table `R(A,B,C)` badly into `R1(A,B)` and `R2(B,C)` where `B` is not unique, joining them back invents **phantom rows that never existed**!',
        sections: [
          {
            heading: '1. Lossless Join & Dependency Preservation',
            body: [
              'Normalizing a table means splitting it into smaller tables. Before you accept any split of `R` into `R1` and `R2`, check two mathematical quality gates:',
              '• **Lossless-Join Decomposition (Mandatory!):** When you `NATURAL JOIN` `R1` and `R2` back together, you must recover **exactly** the original rows—zero extra “spurious” rows. Quick test: `(R1 ∩ R2)` must be a **Super Key of `R1` OR a Super Key of `R2`**.',
              '• **Dependency Preservation (Highly desirable):** Every original Functional Dependency `X → Y` can still be enforced inside **one single table** without running an expensive cross-table join on every `INSERT`.',
            ],
            tablePreview: {
              title: '3NF vs. BCNF Decomposition Guarantees',
              columns: ['Normal Form', 'Lossless Join?', 'Dependency Preservation?', 'When Chosen'],
              rows: [
                ['3NF', 'Always guaranteed', 'Always guaranteed', 'OLTP schemas with fast write checks'],
                ['BCNF', 'Always guaranteed', 'NOT always guaranteed', 'Zero redundancy priority'],
                ['4NF', 'Always guaranteed', 'Not always guaranteed', 'Independent multi-valued attributes'],
              ],
            },
          },
          {
            heading: '2. Worked Example: A Lossy Split Creates Fake Rows',
            body: [
              'Suppose `Teaching(student, dept, course)` has 2 real rows: `(Maya, CS, DB)` and `(Sam, CS, OS)`. Split poorly on non-key `dept` into `R1(student, dept)` and `R2(dept, course)`:',
            ],
            codeBlocks: [
              {
                title: 'Lossy Join Producing Spurious Tuples',
                language: 'text',
                code: `R1(student, dept):        (Maya, CS), (Sam, CS)
R2(dept, course):         (CS, DB),   (CS, OS)

R1 ⋈ R2 (on dept = 'CS'):
  (Maya, CS, DB)   ← real
  (Maya, CS, OS)   ← FAKE spurious row!
  (Sam,  CS, DB)   ← FAKE spurious row!
  (Sam,  CS, OS)   ← real`,
                explanation: 'Because `dept` is NOT a key of `R1` or `R2`, the join invents 2 phantom enrollments that never existed!',
              },
            ],
          },
          {
            heading: '3. 4NF & Multi-Valued Dependencies (MVDs)',
            body: [
              'A table can pass **BCNF** and still waste massive space if it stores **two independent lists** for the same entity. Example: `Employee(emp_id, skill, language)` where an employee has 3 skills and 2 spoken languages—you are forced to store all `3 × 2 = 6` combinations!',
              'Those independent facts are called **Multi-Valued Dependencies** (`emp_id ↠ skill` and `emp_id ↠ language`). **4NF** fixes this by splitting into two clean tables: `EmpSkills(emp_id, skill)` (`3` rows) and `EmpLanguages(emp_id, language)` (`2` rows) → only `5` rows instead of `6`!',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Real-Life Analogy',
              text: 'A **lossy split** is like tearing a contact card in half where *only* the city name (“NYC”) appears on both halves. Later, when you glue cards back together by city, everyone in NYC gets paired with everyone else’s phone numbers!',
            },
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
        readTimeMinutes: 9,
        storyHook:
          'A single overnight backup scans 100 GB of cold archive rows. With naive **LRU**, that one scan **flushes every hot customer page out of RAM** — making morning logins crawl!',
        sections: [
          {
            heading: '1. Key Replacement Policies Compared',
            body: ['When the RAM Buffer Pool is full and a new 8 KB page arrives from disk, which victim page gets evicted?'],
            tablePreview: {
              title: 'Buffer Replacement Policy Comparison',
              columns: ['Policy', 'Evicts Which Page?', 'Strength', 'Weakness'],
              rows: [
                ['LRU', 'Untouched the longest', 'Great for hot active rows', 'Sequential flooding kills cache!'],
                ['Clock Sweep', 'First page with usage_count = 0', 'Fast low-lock approximation (Postgres!)', 'Slightly coarser than pure LRU'],
                ['MRU', 'Most recently used page', 'Best for repeated looping scans', 'Terrible for random lookups'],
              ],
            },
          },
          {
            heading: '2. How PostgreSQL Protects Against Sequential Flooding',
            body: [
              'PostgreSQL uses a small **ring buffer** (`256 KB`) for huge sequential scans and `VACUUM`, so scanning a 50 GB archive table never evicts your hot `orders` index pages out of Shared Buffers!',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Real-Life Analogy',
              text: 'If you’re studying with 5 favorite textbooks on a small desk (RAM), reading a 500-page phone book once shouldn’t throw all 5 textbooks onto the floor!',
            },
          },
        ],
        exercise: {
          prompt: 'Which buffer pool replacement algorithm is a fast circular approximation of LRU used by PostgreSQL?',
          options: ['Clock (Second-Chance)', 'FIFO', 'Random', 'Bubble Sort'],
          answer: 'Clock (Second-Chance)',
          explanation: 'Clock Sweep uses usage-count bits with minimal lock contention across CPU cores.',
        },
        toolbox: ['Buffer Pool', 'LRU', 'Clock Sweep', 'Sequential flooding', 'Ring buffer'],
      },
      {
        id: 'dbms-slotted-pages',
        title: 'Slotted Pages & Variable-Length Record Layout',
        subtitle: 'How DBMSs store rows of different sizes inside fixed 8 KB blocks',
        readTimeMinutes: 8,
        storyHook:
          'One customer’s name is “Al” (2 bytes) and another’s is “Maximilian...” (40 bytes). **Slotted pages** let the DBMS pack and move variable-length rows inside a page without breaking external index pointers!',
        sections: [
          {
            heading: '1. The Problem Fixed-Size Slots Cannot Solve',
            body: [
              'If a database reserves a fixed 256 bytes for every row, a 10-byte row wastes **96% of the disk page**! On the other hand, if you pack variable-length rows tightly end-to-end and an `UPDATE` makes row 1 longer (or `DELETE` leaves a gap), shifting rows changes their byte offsets—which would **break every B+ Tree index** pointing to them.',
              'The **Slotted Page** layout (used by PostgreSQL, MySQL InnoDB, SQLite, and Oracle) solves both problems at once using an **indirection table** right inside each 8 KB page.',
            ],
          },
          {
            heading: '2. Inside an 8 KB Slotted Page (Growing Toward the Middle)',
            body: ['Visualize an 8 KB page as two regions growing toward each other, with **free space** in the middle:'],
            codeBlocks: [
              {
                title: '8 KB Slotted Page Memory Layout',
                language: 'text',
                code: `[0 KB] -------------------------------------------------------- [8 KB]
| Page Header | Slot 0 | Slot 1 | Slot 2 | ... FREE SPACE ... | Tuple 2 | Tuple 1 | Tuple 0 |
              ───────── grows forward ────────>    <──── grows backward ────

  Slot 0 → (offset: 8140, length: 52)   [Tuple 0 at bytes 8140..8191]
  Slot 1 → (offset: 8080, length: 60)   [Tuple 1 at bytes 8080..8139]
  Slot 2 → (offset: 8010, length: 70)   [Tuple 2 at bytes 8010..8079]`,
                explanation: 'External indexes store only `(page_id, slot_number)` (called a **TID** in Postgres or **RID** in textbooks) — never the raw byte offset!',
              },
            ],
          },
          {
            heading: '3. What Happens on Delete & Compaction',
            body: [
              '• **When Tuple 1 is deleted:** The DB marks `Slot 1` as empty/tombstoned without shifting anything yet.',
              '• **When a big new row arrives:** Even if total free space is enough, it might be fragmented in small holes. The DB **compacts** remaining tuples backward toward `8 KB` and updates **only the internal `offset` integers inside the Slot Array**.',
              '• **Zero index rebuilds:** Because B+ Tree leaves point to `(page_id = 17, slot = 2)`, they remain 100% valid even after `Tuple 2` moved 60 bytes!',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Real-Life Analogy',
              text: 'Think of a **hotel front desk**: your mail (an index) is always addressed to **“Room 204”** (`page_id, slot_number`), never “14 steps past the elevator.” Even if management rearranges furniture inside Room 204, your room number stays identical!',
            },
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
        readTimeMinutes: 8,
        storyHook:
          'Different workloads favor different physical layouts: logs love fast appends, range reports love sorted order, and key-value caches love instant hash buckets.',
        sections: [
          {
            heading: '1. Plain-English Definitions of the 3 Physical Layouts',
            body: [
              '**File Organization** defines *where* a database physically places each new row across disk pages. There is no single layout that wins at everything—every choice trades off **insert speed**, **equality lookups (`=`)**, and **range scans (`BETWEEN`)**:',
              '• **Heap File (Unordered):** New rows are appended wherever free space exists (tracked by a Free Space Map). Inserts are blazingly fast (`O(1)`), because no sorting is needed. This is **PostgreSQL’s default table layout**—paired with separate B+ Tree indexes for fast reads.',
              '• **Sequential File (Sorted):** Rows are physically kept in sorted order by a search key (like `order_id` or `created_at`). Range scans (`BETWEEN`) read consecutive disk blocks sequentially at peak SSD speed, but random inserts in the middle force expensive page splits or **overflow chains**.',
              '• **Hash File (Bucketed):** A hash function computes `bucket = hash(key) % N` and drops the row straight into that bucket. Exact equality lookups (`WHERE id = 42`) take **`O(1)`** (~1 disk read!), but neighboring keys scatter randomly—so range queries must scan *every* bucket.',
            ],
            tablePreview: {
              title: 'File Organization Cost Comparison (N pages)',
              columns: ['Organization', 'Insert Cost', 'Equality Lookup (=)', 'Range Scan (BETWEEN)', 'Best Workload'],
              rows: [
                ['Heap File', 'O(1) fastest', 'O(N) full scan*', 'O(N) full scan*', 'OLTP tables + secondary indexes (Postgres)'],
                ['Sequential File', 'O(N) or overflow', 'O(log N) binary search', 'O(log N + matches)', 'Time-series & reporting tables'],
                ['Hash File', 'O(1)', 'O(1) single bucket', 'O(N) full scan (useless!)', 'Session stores & exact key-value lookups'],
              ],
              caption: '*With an added B+ Tree index, Heap lookups drop from O(N) to O(log N).',
            },
          },
          {
            heading: '2. Worked Workload Decision Example',
            body: [
              'Suppose you run an e-commerce platform with **3 different tables**:',
              '• **Audit Event Logs (`INSERT`-only):** Use a **Heap File** (or append-only log)—zero sorting overhead during traffic spikes.',
              '• **Daily Sales Report (`WHERE date BETWEEN \'2026-01-01\' AND \'2026-01-31\'`):** Use a **Sequential / Clustered layout** sorted by `date` so all January rows sit back-to-back on disk.',
              '• **API Rate-Limit Counter (`WHERE user_id = 8821`):** Use a **Hash File**—you only ever check exact equality, never ranges.',
            ],
          },
          {
            heading: '3. Intuition & Common Pitfall',
            body: [
              'Remember why PostgreSQL uses Heap + B+ Tree instead of pure Sequential or Hash: **flexibility**. You can attach a B+ Tree for ranges *and* a Hash index for equality on the same Heap table without shuffling table rows!',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Real-Life Analogy',
              text: 'A **Heap File** is tossing new papers into an inbox tray (instant drop-off, slow to search). A **Sequential File** is an alphabetized filing cabinet (fast to grab M–P, painful to squeeze a new card in). A **Hash File** is a coat check where ticket `#47` sends you straight to hook 47 (instant single grab, useless for “all blue coats”).',
            },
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
        subtitle: 'With real disk-block diagrams, size math, and MySQL vs. PostgreSQL internals',
        readTimeMinutes: 10,
        storyHook:
          'Imagine a library with **10,000 books** on 100 shelves (100 books per shelf). Should your card catalog list **every single book** (10,000 cards) or just **the first book on each shelf** (100 cards)? That exact tradeoff is **Dense vs. Sparse Indexing** — and how the books sit on the shelves is **Clustered vs. Unclustered**!',
        sections: [
          {
            heading: '1. Dense Index vs. Sparse Index (Worked Example)',
            body: [
              'Suppose our `orders` table has **1,000,000 rows** stored across **10,000 disk pages** (100 rows per page).',
              '• **Dense Index:** Creates **1 index entry per row** → `1,000,000` index entries! Works even if the table is **unsorted**, and tells you immediately if a key does *not* exist without touching a data page.',
              '• **Sparse Index:** Creates **1 index entry per disk page** (pointing to the *first* key on that page) → only **`10,000` index entries (100× smaller!)**. **Requirement:** the table *must* be physically sorted on that key!',
            ],
            tablePreview: {
              title: 'How a Sparse Index Finds order_id = 250',
              columns: ['Disk Page', 'Rows Stored on Page', 'Sparse Index Entry?'],
              rows: [
                ['Page 1', 'order_id: 1 .. 100', 'Yes → (key: 1, ptr: Page 1)'],
                ['Page 2', 'order_id: 101 .. 200', 'Yes → (key: 101, ptr: Page 2)'],
                ['Page 3', 'order_id: 201 .. 300', 'Yes → (key: 201, ptr: Page 3)  ← Jump here!'],
                ['Page 4', 'order_id: 301 .. 400', 'Yes → (key: 301, ptr: Page 4)'],
              ],
              caption: 'To find 250: Sparse Index picks the largest key ≤ 250 (which is 201), jumps straight to Page 3, and scans just that 1 page!',
            },
            callout: {
              type: 'brain-tip',
              title: 'Real-Life Analogy',
              text: 'A **Dense Index** is a book index listing *every single word on every page*. A **Sparse Index** is the **tab labels on the side of a dictionary** (`A`, `B`, `C`...) — tiny, fast, and works only because words are alphabetized!',
            },
          },
          {
            heading: '2. Clustered vs. Unclustered (Secondary) Index',
            body: [
              '• **Clustered Index:** The **actual table rows** on disk are physically sorted in the exact order of the index key! Because a table can only be sorted in *one* physical order, you can have **at most 1 Clustered Index per table**.',
              '• **Unclustered (Secondary) Index:** The index is a *separate* sorted structure containing `(key, pointer_to_row)`. Rows in the table sit in random order — so you can create **many** secondary indexes (`email`, `city`, `created_at`).',
              '**Real-world difference:** **MySQL InnoDB** automatically clusters every table by its `PRIMARY KEY`. **PostgreSQL** stores tables in an unordered Heap (all indexes are secondary by default; `CLUSTER table USING idx;` is a one-time physical sort!).',
            ],
            tablePreview: {
              title: 'Complete Comparison Cheat Sheet',
              columns: ['Index Property', 'Dense', 'Sparse', 'Clustered', 'Unclustered'],
              rows: [
                ['Entries stored', '1 per row', '1 per page', 'Rows ordered by key', '1 pointer per row'],
                ['Requires sorted table?', 'No', 'YES (mandatory)', 'Defines sort order', 'No'],
                ['Max per table', 'Many', '1 (on sort key)', 'At most 1', 'Many'],
                ['Range scan speed', 'Good (random I/O)', 'Great', 'Blazing (sequential I/O)', 'Slower (random hops)'],
              ],
            },
          },
          {
            heading: '3. Common Interview Mistakes',
            body: [
              '• **Mistake 1:** Thinking a Sparse Index works on an unsorted heap table — it **cannot**! If rows are shuffled, binary-searching page headers misses rows.',
              '• **Mistake 2:** Saying “Every Primary Key in every DB is clustered.” True in **MySQL InnoDB** and **SQL Server**; **FALSE in PostgreSQL** (heap table!).',
            ],
            callout: {
              type: 'watch-out',
              title: 'Memory Rule for Exams',
              text: 'If a question says **“table sorted on X, 1 entry per block”** → **Primary / Sparse Clustered Index**. If it says **“secondary index on non-ordering column Y”** → **ALWAYS Dense + Unclustered**!',
            },
          },
        ],
        exercise: {
          prompt: 'Why MUST a **secondary (non-clustering)** index always be **Dense** rather than Sparse?',
          options: [
            'Because table rows are NOT sorted by the secondary key, so skipping entries would miss matching rows',
            'Because secondary indexes cannot store integers',
            'Because Sparse indexes only work on NULL columns',
            'Because Dense indexes use zero RAM',
          ],
          answer: 'Because table rows are NOT sorted by the secondary key, so skipping entries would miss matching rows',
          explanation: 'A Sparse index relies on matching rows sitting together in sorted order on the same page.',
        },
        toolbox: ['Dense Index', 'Sparse Index', 'Clustered Index', 'Unclustered / Secondary Index', 'MySQL InnoDB vs PostgreSQL'],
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
        subtitle: 'Worked bit-prefix example showing dynamic bucket splitting',
        readTimeMinutes: 9,
        storyHook:
          'When a **Static Hash table** overflows, you have to pause everything and rehash **all 10 million rows** into a larger bucket array! **Extendible Hashing** splits only the **one overflowing bucket**.',
        sections: [
          {
            heading: '1. How Static Hashing Breaks Down',
            body: [
              'Static hashing computes `bucket = hash(key) % N` where `N` is fixed forever. As rows grow, overflow chains pile up (`O(N)` scan!), forcing a slow full-table rebuild.',
            ],
          },
          {
            heading: '2. Extendible Hashing (Worked Directory Example)',
            body: [
              'Extendible hashing keeps a **Directory** of pointers indexed by the **first `d` bits** (*Global Depth*) of `hash(key)`. Each bucket tracks its own *Local Depth `l`*.',
              '• When a bucket overflows and **`l < d`**: split ONLY that bucket into 2 buckets (no directory doubling needed!).',
              '• When a bucket overflows and **`l == d`**: **double the Directory pointer array** (`d → d + 1`), then split only the overflowing bucket (existing buckets stay untouched and simply share two pointers!).',
            ],
            tablePreview: {
              title: 'Static Hashing vs. Extendible Hashing',
              columns: ['Feature', 'Static Hashing', 'Extendible Hashing'],
              rows: [
                ['Bucket count', 'Fixed forever', 'Grows dynamically on demand'],
                ['Overflow handling', 'Slow linked overflow chains', 'Splits single overflowing bucket'],
                ['Full-table rehash?', 'Yes (expensive!)', 'Never!'],
                ['Range queries (BETWEEN)', 'Poor', 'Poor (use B+ Tree!)'],
              ],
            },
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

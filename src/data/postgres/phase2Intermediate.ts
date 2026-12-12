import type { Chapter } from '../../types/curriculum';

export const postgresPhase2Chapters: Chapter[] = [
  {
    id: 'pg-p2-ch6-datatypes',
    track: 'sql',
    numberLabel: 'Phase 2 · Lesson 6',
    title: 'PostgreSQL Data Types Done Right',
    tagline: 'Pick exact types for money, timestamps, IDs, and text before tables hit millions of rows.',
    summary:
      'Learn clear definitions, problems, analogies, and real ByteBite examples for NUMERIC vs FLOAT, TEXT & TIMESTAMPTZ, and modern IDENTITY vs UUID keys.',
    topics: [
      {
        id: 'pg-datatypes-numeric-money',
        title: 'Numbers & Money: INTEGER, BIGINT, NUMERIC vs. FLOAT',
        subtitle: 'Avoiding silent penny rounding errors on ByteBite invoices',
        readTimeMinutes: 8,
        visualId: 'pg-datatypes',
        storyHook:
          'A junior engineer stores ByteBite pizza prices in a `FLOAT` column. Three months later finance finds `$0.01` rounding drift across 40,000 invoices!',
        sections: [
          {
            heading: '1. Simple Definition',
            body: [
              'A **data type** tells PostgreSQL what kind of value a column is allowed to hold — whole numbers (`INTEGER`, `BIGINT`), exact decimals (`NUMERIC`), or approximate decimals (`FLOAT` / `REAL`).',
              '**`NUMERIC(10, 2)`** means up to 10 total digits, with exactly 2 digits after the decimal point (perfect for dollars and cents).',
            ],
          },
          {
            heading: '2. The Problem Without Choosing the Right Type',
            body: [
              'Computers store `FLOAT` values in binary (base-2). Simple decimals like `0.10` and `0.20` cannot be represented exactly in binary, so `0.1 + 0.2` becomes `0.30000000000000004`.',
              'Also, using `INTEGER` for high-volume `order_id`s risks running out of room at **2.1 billion** rows — forcing a painful live migration later.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Real-Life Analogy',
              text: 'Using `FLOAT` for money is like using a **bathroom scale** to weigh diamonds. For exact values like cash, use a **digital jeweler’s scale** (`NUMERIC`).',
            },
          },
          {
            heading: '3. Real-World Use Cases',
            body: [
              '• **`NUMERIC(10, 2)`:** Menu prices, order totals, taxes, tips, refunds, and bank balances.',
              '• **`INTEGER`:** Small quantities (`quantity`, `rating_count`).',
              '• **`BIGINT`:** Primary keys and foreign keys (`order_id`, `customer_id`).',
            ],
          },
          {
            heading: '4. Step-by-Step Example',
            body: ['See the difference between `FLOAT` and `NUMERIC` directly in PostgreSQL:'],
            codeBlocks: [
              {
                title: 'Float rounding bug vs. exact NUMERIC',
                language: 'sql',
                code: `SELECT
    (0.1::FLOAT   + 0.2::FLOAT)   AS float_result,
    (0.1::NUMERIC + 0.2::NUMERIC) AS numeric_result;`,
                expectedOutput: `float_result        | numeric_result
--------------------+---------------
0.30000000000000004 | 0.3`,
                explanation: '`::` is PostgreSQL’s shorthand cast operator to convert a value to another type.',
              },
            ],
            callout: {
              type: 'watch-out',
              title: 'Common Beginner Mistake',
              text: 'Never store prices or IDs as `TEXT` (`\'14.99\'`)! You lose math sorting (`\'9\' > \'100\'` alphabetically!) and waste storage.',
            },
          },
        ],
        exercise: {
          prompt: 'Which data type guarantees zero binary rounding errors for ByteBite order totals?',
          options: ['REAL', 'DOUBLE PRECISION', 'NUMERIC(10, 2)', 'FLOAT'],
          answer: 'NUMERIC(10, 2)',
          explanation: '`NUMERIC` stores exact base-10 digits.',
        },
        toolbox: ['NUMERIC(p, s)', 'INTEGER', 'BIGINT', 'Cast (::)'],
      },
      {
        id: 'pg-datatypes-text-dates',
        title: 'TEXT, VARCHAR, TIMESTAMPTZ & INTERVAL',
        subtitle: 'Time-zone-safe timestamps and clean delivery-ETA math',
        readTimeMinutes: 8,
        storyHook:
          'A customer in Austin orders at 7:00 PM CST, a driver in Denver checks the app, and an analyst in London runs a daily report. Without time zones, every clock disagrees by hours!',
        sections: [
          {
            heading: '1. Simple Definition',
            body: [
              '**`TEXT`** stores strings of any length. **`VARCHAR(n)`** stores strings up to `n` characters.',
              '**`TIMESTAMPTZ`** (*timestamp with time zone*) stores an exact moment in time converted to UTC internally. **`INTERVAL`** represents a *duration* (like `35 minutes` or `7 days`).',
            ],
          },
          {
            heading: '2. The Problem It Solves',
            body: [
              'Plain `TIMESTAMP` (without time zone) forgets *where* the order happened, causing daylight-saving bugs and broken cross-region reports. `TIMESTAMPTZ` remembers the exact UTC instant forever.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Real-Life Analogy',
              text: '`TIMESTAMP` is writing “Meet at 7 PM” without saying which city. `TIMESTAMPTZ` is sending a calendar invite that automatically adjusts to every guest’s time zone.',
            },
          },
          {
            heading: '3. Real-World Use Cases',
            body: [
              '• **`TEXT`:** Dish names, customer names, delivery notes, addresses.',
              '• **`TIMESTAMPTZ`:** `created_at`, `paid_at`, `delivered_at`, audit logs.',
              '• **`INTERVAL`:** Measuring delivery duration or filtering the last 7 days.',
            ],
          },
          {
            heading: '4. Step-by-Step Example',
            body: ['Measure ByteBite delivery times over the past 7 days:'],
            codeBlocks: [
              {
                title: 'Safe date math with TIMESTAMPTZ & INTERVAL',
                language: 'sql',
                code: `SELECT
    order_id,
    created_at,
    delivered_at,
    delivered_at - created_at AS delivery_duration
FROM orders
WHERE delivered_at IS NOT NULL
  AND created_at >= NOW() - INTERVAL '7 days';`,
                expectedOutput: `order_id | created_at             | delivered_at           | delivery_duration
---------+------------------------+------------------------+------------------
501      | 2026-12-10 18:00:00+00 | 2026-12-10 18:32:14+00 | 00:32:14`,
                explanation: 'In PostgreSQL, `TEXT` and `VARCHAR(n)` have identical performance — use `TEXT` plus a `CHECK` if you need a cap.',
              },
            ],
            callout: {
              type: 'watch-out',
              title: 'Common Mistake',
              text: 'Do not default to `VARCHAR(255)` out of old habit. In PostgreSQL there is zero speed benefit over `TEXT`.',
            },
          },
        ],
        exercise: {
          prompt: 'Which type should you always use for `created_at` timestamps in global apps?',
          options: ['TIMESTAMP', 'TIMESTAMPTZ', 'DATE', 'TEXT'],
          answer: 'TIMESTAMPTZ',
          explanation: '`TIMESTAMPTZ` stores UTC internally and displays accurately in any time zone.',
        },
        toolbox: ['TEXT', 'VARCHAR', 'TIMESTAMPTZ', 'INTERVAL', 'NOW()'],
      },
      {
        id: 'pg-datatypes-ids-booleans',
        title: 'Identifiers & Flags: IDENTITY vs. SERIAL vs. UUID & BOOLEAN',
        subtitle: 'Choosing safe internal keys and unguessable public URLs',
        readTimeMinutes: 7,
        storyHook:
          'When you put `order_id=101` in a public URL (`/orders/101`), competitors can guess how many orders ByteBite processes every day just by visiting `/orders/102`, `/orders/103`!',
        sections: [
          {
            heading: '1. Simple Definition',
            body: [
              '**`BIGINT GENERATED ALWAYS AS IDENTITY`** auto-generates unique sequential integers (`1, 2, 3...`) using the modern SQL standard.',
              '**`UUID`** generates a 128-bit random-looking unique ID (e.g., `550e8400-e29b-41d4-...`).',
              '**`BOOLEAN`** stores a strict 1-byte `TRUE`, `FALSE`, or `NULL`.',
            ],
          },
          {
            heading: '2. The Problem It Solves',
            body: [
              'Legacy `SERIAL` causes permission and overwrite quirks. Sequential IDs alone leak business volume in public URLs. Pairing internal `BIGINT IDENTITY` with external `UUID` gives you **fast joins AND secure public URLs**.',
            ],
          },
          {
            heading: '3. Step-by-Step Example',
            body: ['Use the hybrid ID pattern in ByteBite’s `orders` table:'],
            codeBlocks: [
              {
                title: 'Modern hybrid IDs + BOOLEAN flag',
                language: 'sql',
                code: `CREATE TABLE orders (
    order_id       BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    public_id      UUID NOT NULL DEFAULT gen_random_uuid() UNIQUE,
    is_contactless BOOLEAN NOT NULL DEFAULT FALSE
);`,
                explanation: 'Internal joins stay tiny (8 bytes), while URLs expose `/orders/550e8400-...` safely.',
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Which syntax is the modern SQL-standard replacement for legacy `SERIAL` in PostgreSQL?',
          options: ['AUTO_INCREMENT', 'BIGINT GENERATED ALWAYS AS IDENTITY', 'NEXT_INT', 'UNIQUE INT'],
          answer: 'BIGINT GENERATED ALWAYS AS IDENTITY',
          explanation: 'Identity columns follow the SQL standard and guard against accidental manual ID overwrites.',
        },
        toolbox: ['GENERATED ALWAYS AS IDENTITY', 'UUID', 'gen_random_uuid()', 'BOOLEAN'],
      },
    ],
  },
  {
    id: 'pg-p2-ch7-constraints',
    track: 'sql',
    numberLabel: 'Phase 2 · Lesson 7',
    title: 'DDL & Constraints: Protecting Data Integrity',
    tagline: 'Let PostgreSQL enforce the rules automatically — even when app code has a bug.',
    summary:
      'Clear definitions, problems, analogies, and real ByteBite SQL for CREATE/ALTER TABLE, PRIMARY/FOREIGN KEY, ON DELETE rules, UNIQUE, NOT NULL, and CHECK.',
    topics: [
      {
        id: 'pg-ddl-create-alter',
        title: 'CREATE TABLE, ALTER TABLE & Zero-Downtime Changes',
        subtitle: 'Building and safely evolving ByteBite tables',
        readTimeMinutes: 7,
        visualId: 'pg-constraints',
        storyHook:
          'ByteBite launches “leave at front door” tips on a live 5-million-row `orders` table. You need to add a column **without locking out hungry customers**.',
        sections: [
          {
            heading: '1. Simple Definition',
            body: [
              '**DDL (Data Definition Language)** commands define or change table *structure*: **`CREATE TABLE`**, **`ALTER TABLE`**, and **`DROP TABLE`**.',
              'A **`DEFAULT`** value fills in a fallback automatically when an `INSERT` omits that column.',
            ],
          },
          {
            heading: '2. The Problem It Solves',
            body: [
              'Older databases had to rewrite every single row on disk when adding a column with a default value, locking the whole table for minutes. In **PostgreSQL 11+**, adding a column with a constant `DEFAULT` is **instant metadata-only**!',
            ],
          },
          {
            heading: '3. Step-by-Step Example',
            body: ['Create the table and safely add a column later:'],
            codeBlocks: [
              {
                title: 'Create and safely evolve ByteBite orders',
                language: 'sql',
                code: `CREATE TABLE orders (
    order_id   BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    status     TEXT NOT NULL DEFAULT 'pending',
    total_usd  NUMERIC(10, 2) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Instant metadata-only change in PostgreSQL 11+
ALTER TABLE orders
ADD COLUMN tip_usd NUMERIC(10, 2) NOT NULL DEFAULT 0.00;`,
                explanation: 'Always avoid `DROP TABLE` in production without a verified backup.',
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Why is adding a column with a constant DEFAULT instant in PostgreSQL 11+?',
          options: [
            'It updates metadata without rewriting every existing row',
            'It deletes old rows first',
            'It ignores existing rows',
            'It skips WAL logging',
          ],
          answer: 'It updates metadata without rewriting every existing row',
          explanation: 'PostgreSQL records the default in system metadata and serves it seamlessly for older rows.',
        },
        toolbox: ['DDL', 'CREATE TABLE', 'ALTER TABLE', 'DEFAULT'],
      },
      {
        id: 'pg-pk-fk-cascade',
        title: 'PRIMARY KEY, FOREIGN KEY & ON DELETE Rules',
        subtitle: 'Preventing orphan orders and accidental mass deletions',
        readTimeMinutes: 8,
        storyHook:
          'A customer deletes their ByteBite account. If your foreign key uses `ON DELETE CASCADE`, PostgreSQL silently **wipes out 50 historical orders needed for taxes and accounting!**',
        sections: [
          {
            heading: '1. Simple Definition',
            body: [
              'A **`PRIMARY KEY`** uniquely identifies every row in a table (must be unique + NOT NULL).',
              'A **`FOREIGN KEY`** links a column in one table (`orders.customer_id`) to a primary key in another table (`customers.customer_id`), guaranteeing you cannot reference a non-existent customer.',
            ],
          },
          {
            heading: '2. Comparing ON DELETE Rules',
            body: [
              '• **`RESTRICT` (safest default):** Blocks deleting a parent row while child rows exist (great for customers with orders).',
              '• **`CASCADE`:** Deletes child rows automatically (good for draft cart items, dangerous for financial orders!).',
              '• **`SET NULL`:** Keeps the order row for revenue history, setting `customer_id` to `NULL`.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Real-Life Analogy',
              text: 'A `FOREIGN KEY` is like a **library checkout rule**: you cannot lend out Book ID `#9999` if that book does not exist in the catalog.',
            },
          },
          {
            heading: '3. Step-by-Step Example',
            body: ['Apply different `ON DELETE` rules based on business safety:'],
            codeBlocks: [
              {
                title: 'Named foreign keys matching business intent',
                language: 'sql',
                code: `ALTER TABLE orders
ADD CONSTRAINT fk_orders_customer
FOREIGN KEY (customer_id) REFERENCES customers(customer_id)
ON DELETE RESTRICT;

ALTER TABLE order_items
ADD CONSTRAINT fk_items_order
FOREIGN KEY (order_id) REFERENCES orders(order_id)
ON DELETE CASCADE;`,
                explanation: 'Explicit names (`fk_orders_customer`) make error logs clear immediately.',
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Which ON DELETE rule keeps historical orders safe when someone tries to delete a customer?',
          options: ['ON DELETE RESTRICT', 'ON DELETE CASCADE', 'ON DELETE ALL', 'DROP FOREIGN KEY'],
          answer: 'ON DELETE RESTRICT',
          explanation: '`RESTRICT` blocks deletion while referencing orders still exist.',
        },
        toolbox: ['PRIMARY KEY', 'FOREIGN KEY', 'ON DELETE RESTRICT', 'CASCADE', 'SET NULL'],
      },
      {
        id: 'pg-check-unique-notnull',
        title: 'CHECK, UNIQUE, NOT NULL & Composite Keys',
        subtitle: 'Stopping negative prices, missing values, and duplicate cart items',
        readTimeMinutes: 7,
        storyHook:
          'A buggy mobile update sends `quantity = -3` and inserts two identical pizza rows into the same order. Database constraints catch bugs **before** bad data ever touches disk.',
        sections: [
          {
            heading: '1. Simple Definition',
            body: [
              '• **`NOT NULL`:** Forbids empty/missing values.',
              '• **`UNIQUE`:** Forbids duplicate values (e.g., two accounts with the same email).',
              '• **`CHECK (rule)`:** Enforces any custom true/false business rule (e.g., `quantity > 0`).',
            ],
          },
          {
            heading: '2. Step-by-Step Example',
            body: ['Combine all three on `order_items` using a composite primary key:'],
            codeBlocks: [
              {
                title: 'Airtight order_items table',
                language: 'sql',
                code: `CREATE TABLE order_items (
    order_id   BIGINT NOT NULL REFERENCES orders(order_id),
    item_id    BIGINT NOT NULL REFERENCES menu_items(item_id),
    quantity   INTEGER NOT NULL CHECK (quantity > 0),
    unit_price NUMERIC(10, 2) NOT NULL CHECK (unit_price >= 0),
    PRIMARY KEY (order_id, item_id)
);`,
                explanation: 'The composite `PRIMARY KEY (order_id, item_id)` ensures each dish appears only once per order.',
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Which constraint stops `quantity = 0` or `quantity = -5` from entering order_items?',
          options: ['CHECK (quantity > 0)', 'UNIQUE', 'NOT NULL', 'DEFAULT 1'],
          answer: 'CHECK (quantity > 0)',
          explanation: '`CHECK` validates the expression on every `INSERT` and `UPDATE`.',
        },
        toolbox: ['CHECK', 'UNIQUE', 'NOT NULL', 'Composite Primary Key'],
      },
    ],
  },
  {
    id: 'pg-p2-ch8-groupby',
    track: 'sql',
    numberLabel: 'Phase 2 · Lesson 8',
    title: 'Aggregation & Grouping: GROUP BY & HAVING',
    tagline: 'Turn thousands of individual receipts into clear city, restaurant, and daily KPIs.',
    summary:
      'Clear definitions, problems, analogies, and real ByteBite SQL for aggregates, NULL handling, GROUP BY, WHERE vs HAVING, and FILTER (WHERE ...).',
    topics: [
      {
        id: 'pg-aggregates-null-rules',
        title: 'Aggregate Functions & How They Handle NULL',
        subtitle: 'Why COUNT(*) and COUNT(col) return different numbers',
        readTimeMinutes: 7,
        storyHook:
          'You ask how many ByteBite orders used a promo code. `COUNT(*)` says **500**, while `COUNT(promo_code)` says **142**. Understanding NULL rules saves your dashboards from silent errors.',
        sections: [
          {
            heading: '1. Simple Definition',
            body: [
              '**Aggregate functions** combine many rows into a **single summary number**: `COUNT()`, `SUM()`, `AVG()`, `MIN()`, and `MAX()`.',
            ],
          },
          {
            heading: '2. The Problem with NULLs',
            body: [
              '**`COUNT(*)`** counts **every row**. **`COUNT(column)`** skips `NULL` values. `SUM`, `AVG`, `MIN`, and `MAX` also **skip `NULL`s** — so `AVG(tip_usd)` ignores $0/NULL tips unless you write `AVG(COALESCE(tip_usd, 0))`!',
            ],
          },
          {
            heading: '3. Step-by-Step Example',
            body: ['Compute five ByteBite KPIs in one scan:'],
            codeBlocks: [
              {
                title: 'Aggregate KPIs with safe DISTINCT counting',
                language: 'sql',
                runnable: true,
                code: `SELECT
    COUNT(*) AS total_orders,
    COUNT(promo_code) AS orders_with_promo,
    COUNT(DISTINCT customer_id) AS unique_buyers,
    SUM(total_usd) AS gross_revenue,
    ROUND(AVG(COALESCE(tip_usd, 0)), 2) AS avg_tip_all_orders
FROM orders;`,
                explanation: '`COALESCE(tip_usd, 0)` ensures missing tips are counted as `$0.00` in the average.',
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Which expression counts unique customers who placed at least one order?',
          options: ['COUNT(DISTINCT customer_id)', 'COUNT(*)', 'COUNT(customer_id)', 'SUM(customer_id)'],
          answer: 'COUNT(DISTINCT customer_id)',
          explanation: '`COUNT(DISTINCT ...)` removes duplicate customer IDs before counting.',
        },
        toolbox: ['COUNT(*)', 'COUNT(col)', 'COUNT(DISTINCT)', 'SUM / AVG / MIN / MAX'],
      },
      {
        id: 'pg-aggregates-having',
        title: 'GROUP BY & WHERE vs. HAVING',
        subtitle: 'Filtering rows before grouping vs. filtering buckets after grouping',
        readTimeMinutes: 8,
        visualId: 'pg-groupby',
        storyHook:
          'ByteBite’s CEO asks: “Exclude canceled orders, total revenue **per city**, and keep only cities earning at least **$50**.”',
        sections: [
          {
            heading: '1. Simple Definition',
            body: [
              '**`GROUP BY`** folds rows sharing the same value (e.g., same `city`) into one bucket so aggregates compute per bucket.',
              '**`WHERE`** filters **individual rows before** grouping. **`HAVING`** filters **grouped buckets after** grouping.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Real-Life Analogy',
              text: '`WHERE` is throwing away torn receipts **before** sorting them into city envelopes. `HAVING` is picking only the city envelopes whose **total** is over $50.',
            },
          },
          {
            heading: '2. Step-by-Step Example',
            body: ['Combine `WHERE`, `GROUP BY`, and `HAVING` cleanly:'],
            codeBlocks: [
              {
                title: 'City revenue report',
                language: 'sql',
                runnable: true,
                code: `SELECT
    city,
    COUNT(*) AS valid_orders,
    SUM(total_usd) AS revenue
FROM orders
WHERE status <> 'canceled'
GROUP BY city
HAVING SUM(total_usd) >= 50
ORDER BY revenue DESC;`,
                explanation: 'Rule: every non-aggregated column in `SELECT` (`city`) must appear in `GROUP BY`.',
              },
            ],
            callout: {
              type: 'watch-out',
              title: 'Classic Interview Mistake',
              text: 'Writing `WHERE SUM(total_usd) >= 50` throws an error — aggregates do not exist yet during `WHERE`! Always put aggregate filters in **`HAVING`**.',
            },
          },
        ],
        exercise: {
          prompt: 'Which clause filters out cities with fewer than 10 total orders?',
          options: ['HAVING COUNT(*) >= 10', 'WHERE COUNT(*) >= 10', 'GROUP BY COUNT(*) >= 10', 'ORDER BY COUNT(*) >= 10'],
          answer: 'HAVING COUNT(*) >= 10',
          explanation: 'Aggregate conditions always belong in `HAVING`.',
        },
        toolbox: ['GROUP BY', 'HAVING', 'WHERE vs HAVING'],
      },
      {
        id: 'pg-filter-clause-pivots',
        title: 'Conditional Aggregates with FILTER (WHERE ...)',
        subtitle: 'PostgreSQL’s clean shortcut for side-by-side status counts',
        readTimeMinutes: 6,
        storyHook:
          'Ops wants total orders, delivered orders, and canceled orders **side by side per city** — in one query instead of three.',
        sections: [
          {
            heading: '1. Simple Definition',
            body: [
              '**`FILTER (WHERE condition)`** attaches a condition directly to any aggregate (`COUNT`, `SUM`, `AVG`) so it aggregates only matching rows inside each group.',
            ],
          },
          {
            heading: '2. Step-by-Step Example',
            body: ['Cleaner and more readable than `SUM(CASE WHEN ... THEN 1 ELSE 0 END)`:'],
            codeBlocks: [
              {
                title: 'Side-by-side order status pivot per city',
                language: 'sql',
                runnable: true,
                code: `SELECT
    city,
    COUNT(*) AS total_orders,
    COUNT(*) FILTER (WHERE status = 'delivered') AS delivered,
    COUNT(*) FILTER (WHERE status = 'canceled')  AS canceled,
    SUM(total_usd) FILTER (WHERE status = 'delivered') AS delivered_revenue
FROM orders
GROUP BY city;`,
                explanation: 'Works on `COUNT`, `SUM`, `AVG`, `MIN`, `MAX`, and `ARRAY_AGG`.',
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Which PostgreSQL syntax counts only delivered orders inside a GROUP BY query?',
          options: [
            "COUNT(*) FILTER (WHERE status = 'delivered')",
            "COUNT(*) IF status = 'delivered'",
            "COUNT(*) HAVING status = 'delivered'",
            'COUNT(*) GROUP BY status',
          ],
          answer: "COUNT(*) FILTER (WHERE status = 'delivered')",
          explanation: '`FILTER (WHERE ...)` is SQL-standard and cleaner than `CASE WHEN`.',
        },
        toolbox: ['FILTER (WHERE ...)', 'SQL pivoting'],
      },
    ],
  },
  {
    id: 'pg-p2-ch9-joins',
    track: 'sql',
    numberLabel: 'Phase 2 · Lesson 9',
    title: 'Combining Tables with SQL Joins',
    tagline: 'Reconnect ByteBite customers, orders, restaurants, and dishes effortlessly.',
    summary:
      'Clear definitions, problems, analogies, Venn diagrams, and real ByteBite SQL for INNER, LEFT, RIGHT, FULL OUTER, Anti-Joins, Self-Joins, and CROSS JOIN.',
    topics: [
      {
        id: 'pg-joins-complete',
        title: 'INNER, LEFT, RIGHT & FULL OUTER Joins',
        subtitle: 'Stitching normalized tables back together with Venn clarity',
        readTimeMinutes: 9,
        visualId: 'pg-joins',
        storyHook:
          'Because normalized databases split `customers` and `orders` into separate tables, you need **Joins** to print a customer’s name next to their order total.',
        sections: [
          {
            heading: '1. Simple Definition',
            body: [
              'A **JOIN** combines rows from two tables side by side whenever a matching condition (`ON a.id = b.id`) is true:',
              '• **`INNER JOIN`:** Keeps **only matching rows** in both tables.',
              '• **`LEFT JOIN`:** Keeps **every row from the left table** (`NULL` if no match on right).',
              '• **`RIGHT JOIN`:** Opposite of LEFT — keeps every row from the right table.',
              '• **`FULL OUTER JOIN`:** Keeps **every row from both tables**.',
            ],
          },
          {
            heading: '2. Real-World Use Cases',
            body: [
              '• **`INNER JOIN`:** Printing completed invoices (must have both customer and order).',
              '• **`LEFT JOIN`:** Listing all customers alongside their orders (keeping new signups with 0 orders).',
              '• **`FULL OUTER JOIN`:** Reconciling Stripe payouts against ByteBite orders to catch mismatches on either side.',
            ],
          },
          {
            heading: '3. Step-by-Step Example',
            body: ['Use short aliases (`c`, `o`) for readability:'],
            codeBlocks: [
              {
                title: 'All customers + their orders (if any)',
                language: 'sql',
                runnable: true,
                code: `SELECT
    c.full_name,
    o.order_id,
    o.status,
    o.total_usd
FROM customers c
LEFT JOIN orders o
    ON c.customer_id = o.customer_id
ORDER BY c.full_name;`,
                explanation: 'Customers without any order still appear with `NULL` in `order_id`, `status`, and `total_usd`.',
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Which join keeps ALL customers even if they have never placed an order?',
          options: ['LEFT JOIN', 'INNER JOIN', 'CROSS JOIN', 'NATURAL JOIN'],
          answer: 'LEFT JOIN',
          explanation: '`LEFT JOIN` preserves every left-table row and fills missing right columns with `NULL`.',
        },
        toolbox: ['INNER JOIN', 'LEFT JOIN', 'RIGHT JOIN', 'FULL OUTER JOIN'],
      },
      {
        id: 'pg-joins-antijoin-traps',
        title: 'Anti-Joins & The ON vs. WHERE Trap',
        subtitle: 'Finding zero-order customers without accidentally breaking LEFT JOIN',
        readTimeMinutes: 8,
        storyHook:
          'Marketing asks for “every customer + their paid orders today.” You use `LEFT JOIN`, add `WHERE o.status = \'paid\'`, and suddenly **all zero-order customers disappear!**',
        sections: [
          {
            heading: '1. Simple Definition & Problem',
            body: [
              'An **Anti-Join** (`LEFT JOIN ... WHERE right.id IS NULL`) finds rows in the left table that have **zero matches** on the right.',
              '**The Trap:** Putting a right-table filter inside `WHERE` runs *after* unmatched `NULL` rows were generated — quietly turning your `LEFT JOIN` into an `INNER JOIN`!',
            ],
          },
          {
            heading: '2. Step-by-Step Example',
            body: ['Compare both patterns carefully:'],
            codeBlocks: [
              {
                title: 'Anti-join vs. filtered LEFT JOIN',
                language: 'sql',
                runnable: true,
                code: `-- 1. Customers who NEVER ordered (Anti-Join)
SELECT c.customer_id, c.full_name, c.email
FROM customers c
LEFT JOIN orders o ON c.customer_id = o.customer_id
WHERE o.order_id IS NULL;

-- 2. ALL customers + only their paid orders (filter in ON!)
SELECT c.full_name, o.order_id, o.total_usd
FROM customers c
LEFT JOIN orders o
    ON c.customer_id = o.customer_id
   AND o.status = 'paid';`,
                explanation: 'Filters in `ON` run during matching; filters in `WHERE` drop rows afterward.',
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Where should `o.status = \'paid\'` go if you want to KEEP customers with zero orders?',
          options: ['Inside the ON clause', 'Inside the WHERE clause', 'Inside ORDER BY', 'Inside LIMIT'],
          answer: 'Inside the ON clause',
          explanation: 'Filtering inside `ON` keeps unmatched left-table rows with `NULL` order fields.',
        },
        toolbox: ['Anti-Join', 'ON vs WHERE trap'],
      },
      {
        id: 'pg-self-cross-joins',
        title: 'Self-Joins & CROSS JOIN Use Cases',
        subtitle: 'Joining a table to itself and generating complete city × date grids',
        readTimeMinutes: 7,
        storyHook:
          'ByteBite tracks friend referrals inside `customers.referred_by`. Both the customer **and** the friend live in the **exact same table**!',
        sections: [
          {
            heading: '1. Simple Definition',
            body: [
              'A **Self-Join** joins a table to **itself** using two different aliases (e.g., `c` for customer, `r` for referrer).',
              'A **`CROSS JOIN`** pairs **every row** in table A with **every row** in table B (Cartesian product — no `ON` clause).',
            ],
          },
          {
            heading: '2. Real-World Use Cases',
            body: [
              '• **Self-Join:** Referral trees, employee/manager org charts.',
              '• **CROSS JOIN:** Generating a complete `(city × calendar_day)` grid so zero-sale days appear as `$0` on charts.',
            ],
          },
          {
            heading: '3. Step-by-Step Example',
            body: ['Display each customer alongside the friend who referred them:'],
            codeBlocks: [
              {
                title: 'Customer referral Self-Join',
                language: 'sql',
                code: `SELECT
    c.full_name AS customer,
    r.full_name AS referred_by
FROM customers c
LEFT JOIN customers r
    ON c.referred_by = r.customer_id;`,
                explanation: 'Two distinct aliases (`c` and `r`) are required so PostgreSQL knows which copy is which.',
              },
            ],
          },
        ],
        exercise: {
          prompt: 'What is mandatory when writing a Self-Join?',
          options: ['Two distinct table aliases', 'A FULL OUTER JOIN', 'UNION ALL', 'A GIN index'],
          answer: 'Two distinct table aliases',
          explanation: 'Aliases let PostgreSQL distinguish the two roles of the same table.',
        },
        toolbox: ['Self-Join', 'CROSS JOIN'],
      },
    ],
  },
  {
    id: 'pg-p2-ch10-set-ops',
    track: 'sql',
    numberLabel: 'Phase 2 · Lesson 10',
    title: 'Set Operations: UNION, INTERSECT & EXCEPT',
    tagline: 'Stack or compare two result sets vertically like Venn math.',
    summary:
      'Clear definitions, problems, analogies, and real ByteBite SQL for UNION, UNION ALL, INTERSECT, EXCEPT, and sorting combined results.',
    topics: [
      {
        id: 'pg-set-operations',
        title: 'UNION vs. UNION ALL (Vertical Stacking & Speed)',
        subtitle: 'Merging iOS and Android ByteBite user lists without wasting CPU',
        readTimeMinutes: 7,
        visualId: 'pg-set-ops',
        storyHook:
          'Joins glue tables **side by side** (more columns). Set operations stack queries **top to bottom** (more rows). Picking `UNION` instead of `UNION ALL` on a big log merge can make it **5× slower**.',
        sections: [
          {
            heading: '1. Simple Definition & The Problem It Solves',
            body: [
              'When ByteBite stores users or orders across separate tables — such as `ios_users` and `android_users`, or yearly archive tables `orders_2025` and `orders_2026` — a `JOIN` puts columns side by side. What you actually need is **vertical stacking**: appending rows from one query beneath rows from another.',
              '• **`UNION`:** Stacks two result sets and **removes duplicate rows** by sorting or hashing the combined output.',
              '• **`UNION ALL`:** Stacks two result sets and **keeps every row** — skipping deduplication completely so it uses far less memory and CPU.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Real-Life Analogy',
              text: '`UNION ALL` is like dumping two boxes of flyers into one bigger box. `UNION` is dumping both boxes out, sorting every single flyer alphabetically, and throwing away any exact duplicates.',
            },
          },
          {
            heading: '2. Step-by-Step Example',
            body: [
              'Use `UNION` when you genuinely need a deduplicated mailing list, and `UNION ALL` whenever the source tables cannot overlap (or duplicates are meaningful):',
            ],
            codeBlocks: [
              {
                title: 'Combine iOS & Android lists and archive tables',
                language: 'sql',
                code: `-- Unique email list across platforms (removes overlaps)
SELECT email FROM ios_users
UNION
SELECT email FROM android_users;

-- Much faster: 2025 and 2026 archives cannot overlap
SELECT order_id, created_at FROM orders_2025
UNION ALL
SELECT order_id, created_at FROM orders_2026;`,
                explanation: 'Output column names and types are always inherited from the **first** `SELECT` statement.',
              },
            ],
          },
          {
            heading: '3. UNION vs. UNION ALL Comparison',
            body: [
              'Both queries in a set operation must return the **exact same number of columns** with compatible data types (for example, `TEXT` matches `VARCHAR`, but `INT` will not match `DATE`).',
            ],
            tablePreview: {
              title: 'Picking the Right Stacking Operator',
              columns: ['Feature', 'UNION', 'UNION ALL'],
              rows: [
                ['Duplicate rows', 'Removed automatically', 'Kept as-is'],
                ['Extra sort / hash step', 'Yes (higher CPU & RAM)', 'No (streams rows directly)'],
                ['Typical ByteBite use', 'Unique marketing emails', 'Combining yearly order logs'],
              ],
              caption: 'Default to `UNION ALL` unless you explicitly need duplicates removed.',
            },
            callout: {
              type: 'watch-out',
              title: 'Don’t Pay for Deduplication You Don’t Need',
              text: 'Using `UNION` by habit on large event logs forces PostgreSQL to spill huge temporary files to disk just to check for duplicates that don’t even exist. Always ask: “Can these two queries actually share identical rows?”',
            },
          },
        ],
        exercise: {
          prompt: 'Which operator is faster when combining two non-overlapping archive tables?',
          options: ['UNION ALL', 'UNION', 'INTERSECT', 'EXCEPT'],
          answer: 'UNION ALL',
          explanation: '`UNION ALL` skips the sort/hash deduplication step.',
        },
        toolbox: ['UNION', 'UNION ALL', 'Vertical stacking'],
      },
      {
        id: 'pg-intersect-except',
        title: 'INTERSECT & EXCEPT for Data Reconciliation',
        subtitle: 'Finding overlaps and spotting missing records fast',
        readTimeMinutes: 6,
        storyHook:
          'After a billing migration, finance asks: “Which paid ByteBite orders are **missing** from Stripe’s `payments` table?” `EXCEPT` answers it in 3 lines.',
        sections: [
          {
            heading: '1. Simple Definition & The Problem It Solves',
            body: [
              'After a billing migration or data sync, you constantly need to answer two comparison questions: **“Which records match in both systems?”** and **“Which records exist here but are missing there?”** Writing multi-table anti-joins every time is verbose and error-prone.',
              '• **`INTERSECT`:** Returns only the distinct rows present in **both** queries (overlap).',
              '• **`EXCEPT`:** Returns distinct rows in the **first** query that are **not** present in the second (difference).',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Real-Life Analogy',
              text: 'Picture two printed checklists: your ByteBite paid-order sheet and Stripe’s settlement sheet. `INTERSECT` highlights orders appearing on **both** sheets; `EXCEPT` flags orders on your sheet that never showed up on Stripe’s.',
            },
          },
          {
            heading: '2. Step-by-Step Example: Billing Reconciliation',
            body: [
              'Compare ByteBite’s `orders` table against `payments`, and identify customers who actively use both mobile apps:',
            ],
            codeBlocks: [
              {
                title: 'Data reconciliation with EXCEPT & INTERSECT',
                language: 'sql',
                code: `-- Paid orders missing from payments table
SELECT order_id FROM orders WHERE status = 'paid'
EXCEPT
SELECT order_id FROM payments;

-- Customers using BOTH iOS and Android
SELECT customer_id FROM ios_users
INTERSECT
SELECT customer_id FROM android_users;`,
                explanation: 'Order matters in `EXCEPT`: `A EXCEPT B` gives rows only in `A`, which is completely different from `B EXCEPT A`.',
              },
            ],
          },
          {
            heading: '3. Quick Comparison & Deduplication Caveat',
            body: [
              'Both `INTERSECT` and `EXCEPT` **remove duplicate rows** by default — just like `UNION`. If you need to preserve duplicate counts (for example, comparing two ledger tables where the same amount can appear twice), add **`ALL`** (`INTERSECT ALL` or `EXCEPT ALL`).',
            ],
            tablePreview: {
              title: 'Comparing Set Results: A = {1, 2, 2, 3} and B = {2, 4}',
              columns: ['Expression', 'Result', 'Meaning'],
              rows: [
                ['A INTERSECT B', '{2}', 'Distinct values present in both'],
                ['A EXCEPT B', '{1, 3}', 'Distinct values only in A'],
                ['B EXCEPT A', '{4}', 'Distinct values only in B'],
                ['A EXCEPT ALL B', '{1, 2, 3}', 'Removes one copy of 2, keeps extras'],
              ],
              caption: 'Also note: `INTERSECT` and `EXCEPT` treat two `NULL` values as equal when comparing rows.',
            },
            callout: {
              type: 'watch-out',
              title: 'Watch the Direction of EXCEPT',
              text: 'Reversing `A EXCEPT B` and `B EXCEPT A` answers the opposite audit question. If you want “paid orders missing a payment record,” `orders` must come first.',
            },
          },
        ],
        exercise: {
          prompt: 'Which query finds customers who use iOS but NOT Android?',
          options: ['ios EXCEPT android', 'ios INTERSECT android', 'ios UNION android', 'android EXCEPT ios'],
          answer: 'ios EXCEPT android',
          explanation: '`A EXCEPT B` keeps rows in `A` absent from `B`.',
        },
        toolbox: ['INTERSECT', 'EXCEPT', 'Data reconciliation'],
      },
      {
        id: 'pg-set-ops-sorting',
        title: 'ORDER BY & LIMIT with Set Operations',
        subtitle: 'Sorting the final combined result vs. sorting individual branches',
        readTimeMinutes: 5,
        storyHook:
          'Putting `ORDER BY` on the first query above `UNION` throws a syntax error! Learn where parentheses and `ORDER BY` belong.',
        sections: [
          {
            heading: '1. Simple Rule',
            body: [
              'A single `ORDER BY` at the very end sorts the **combined result**. Wrap branches in **parentheses `( ... )`** if you need per-branch `ORDER BY` + `LIMIT` before stacking.',
            ],
          },
          {
            heading: '2. Step-by-Step Example',
            body: ['Fetch the 3 newest and 3 largest orders together:'],
            codeBlocks: [
              {
                title: 'Parenthesized top-N branches',
                language: 'sql',
                code: `(SELECT order_id, total_usd, 'newest'  AS tag FROM orders ORDER BY created_at DESC LIMIT 3)
UNION ALL
(SELECT order_id, total_usd, 'largest' AS tag FROM orders ORDER BY total_usd  DESC LIMIT 3)
ORDER BY total_usd DESC;`,
                explanation: 'Parentheses isolate each branch’s `ORDER BY`/`LIMIT`.',
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Where do column names come from in a UNION query result?',
          options: ['The first SELECT', 'The last SELECT', 'Alphabetical order', 'Randomly chosen'],
          answer: 'The first SELECT',
          explanation: 'Always define your desired aliases in the top `SELECT`.',
        },
        toolbox: ['Parenthesized branches', 'Final ORDER BY'],
      },
    ],
  },
  {
    id: 'pg-p2-ch11-ctes',
    track: 'sql',
    numberLabel: 'Phase 2 · Lesson 11',
    title: 'Subqueries & Common Table Expressions (CTEs)',
    tagline: 'Break terrifying nested SQL into clear, readable top-to-bottom steps.',
    summary:
      'Clear definitions, problems, analogies, and real ByteBite SQL for subqueries, EXISTS/NOT EXISTS, chained WITH CTEs, and recursive CTEs.',
    topics: [
      {
        id: 'pg-subqueries-exists',
        title: 'Subqueries & EXISTS vs. IN',
        subtitle: 'Checking existence fast without falling into the NULL trap',
        readTimeMinutes: 7,
        storyHook:
          'You want every ByteBite customer who has placed at least one order over `$100`. Comparing `EXISTS` vs. `IN` shows why pros prefer `EXISTS` and `NOT EXISTS`.',
        sections: [
          {
            heading: '1. Simple Definition',
            body: [
              'A **subquery** is a query nested inside another query.',
              '**`EXISTS`** returns `TRUE` the moment the inner query finds **at least one matching row** (short-circuiting immediately).',
            ],
          },
          {
            heading: '2. The Problem It Solves',
            body: [
              '`NOT IN (subquery)` silently returns **ZERO rows** if the subquery contains even a single `NULL`! **`NOT EXISTS`** is 100% immune to that bug.',
            ],
          },
          {
            heading: '3. Step-by-Step Example',
            body: ['Find high-value customers with `EXISTS`:'],
            codeBlocks: [
              {
                title: 'Short-circuiting EXISTS filter',
                language: 'sql',
                code: `SELECT c.customer_id, c.full_name
FROM customers c
WHERE EXISTS (
    SELECT 1
    FROM orders o
    WHERE o.customer_id = c.customer_id
      AND o.total_usd > 100
);`,
                explanation: '`SELECT 1` signals we only care whether a row exists, not its columns.',
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Why is NOT EXISTS safer than NOT IN with a subquery?',
          options: [
            'NOT IN returns zero rows if the subquery includes even one NULL',
            'NOT EXISTS skips WHERE clauses',
            'NOT IN only works on numbers',
            'NOT EXISTS disables sorting',
          ],
          answer: 'NOT IN returns zero rows if the subquery includes even one NULL',
          explanation: '`x NOT IN (1, NULL)` evaluates to `UNKNOWN` for every row.',
        },
        toolbox: ['Subquery', 'EXISTS', 'NOT EXISTS'],
      },
      {
        id: 'pg-subqueries-ctes',
        title: 'Chaining Named Steps with WITH CTEs',
        subtitle: 'Turning nested spaghetti SQL into clean step-by-step code',
        readTimeMinutes: 8,
        visualId: 'pg-cte',
        storyHook:
          'Three nested `FROM (SELECT ... FROM (SELECT ...))` blocks are a nightmare to debug. A **`WITH` CTE** breaks the exact same logic into named steps that read like a recipe.',
        sections: [
          {
            heading: '1. Simple Definition',
            body: [
              'A **CTE (Common Table Expression)** is a temporary named query defined with **`WITH name AS (...)`** that lives only for the duration of one SQL statement.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Real-Life Analogy',
              text: 'CTEs are like **prep bowls** in cooking: bowl 1 (`paid_orders`), bowl 2 (`city_totals`), final dish (`SELECT ... WHERE revenue > avg`).',
            },
          },
          {
            heading: '2. Step-by-Step Example',
            body: ['Find ByteBite cities beating average city revenue:'],
            codeBlocks: [
              {
                title: 'Readable chained CTE pipeline',
                language: 'sql',
                runnable: true,
                code: `WITH paid_orders AS (
    SELECT city, total_usd
    FROM orders
    WHERE status = 'delivered'
),
city_totals AS (
    SELECT city, SUM(total_usd) AS revenue
    FROM paid_orders
    GROUP BY city
)
SELECT city, revenue
FROM city_totals
WHERE revenue > (SELECT AVG(revenue) FROM city_totals)
ORDER BY revenue DESC;`,
                explanation: 'Since PostgreSQL 12, the planner automatically inlines non-recursive CTEs for full performance.',
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Which keyword starts a Common Table Expression (CTE)?',
          options: ['WITH', 'TEMP', 'CTE', 'DEFINE'],
          answer: 'WITH',
          explanation: 'Every CTE begins with `WITH cte_name AS (...)`.',
        },
        toolbox: ['WITH (CTE)', 'Chained CTEs', 'MATERIALIZED'],
      },
      {
        id: 'pg-recursive-ctes',
        title: 'Recursive CTEs for Trees & Hierarchies',
        subtitle: 'Walking nested categories of any depth in one query',
        readTimeMinutes: 7,
        storyHook:
          'ByteBite menu categories nest arbitrarily deep: `Food -> Asian -> Noodles -> Ramen`. Regular joins break at unknown depth; **`WITH RECURSIVE`** handles any depth automatically.',
        sections: [
          {
            heading: '1. Simple Definition',
            body: [
              'A **Recursive CTE** references **itself** to walk trees/hierarchies step by step until no child rows remain. It combines an **anchor query** (roots) and a **recursive step** (children) with **`UNION ALL`**.',
            ],
          },
          {
            heading: '2. Step-by-Step Example',
            body: ['Traverse ByteBite’s category tree tracking each node’s depth:'],
            codeBlocks: [
              {
                title: 'Walk nested menu categories',
                language: 'sql',
                code: `WITH RECURSIVE category_tree AS (
    -- Anchor: top-level roots
    SELECT category_id, name, parent_id, 1 AS depth
    FROM categories
    WHERE parent_id IS NULL

    UNION ALL

    -- Recursive step: find children
    SELECT c.category_id, c.name, c.parent_id, ct.depth + 1
    FROM categories c
    JOIN category_tree ct ON c.parent_id = ct.category_id
)
SELECT * FROM category_tree
ORDER BY depth, name;`,
                explanation: 'Always track `depth` (and guard against cycles in dirty data) so recursion always stops.',
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Which operator connects the anchor and recursive parts of a WITH RECURSIVE CTE?',
          options: ['UNION ALL (or UNION)', 'INTERSECT', 'EXCEPT', 'CROSS JOIN'],
          answer: 'UNION ALL (or UNION)',
          explanation: 'The recursive term appends child rows using `UNION ALL` (or `UNION` to drop duplicates).',
        },
        toolbox: ['WITH RECURSIVE', 'Anchor query', 'Tree traversal'],
      },
    ],
  },
];

import type { Chapter } from '../../types/curriculum';

export const postgresPhase5Chapters: Chapter[] = [
  {
    id: 'pg-p5-ch23-functions',
    track: 'sql',
    numberLabel: 'Phase 5 · Lesson 23',
    title: 'Conditional Logic & Essential Built-in Functions',
    tagline: 'Daily SQL tools you will use in almost every real-world query.',
    summary:
      'Master CASE WHEN, NULLIF, GREATEST/LEAST, string formatting & STRING_AGG, and date/time tools including DATE_TRUNC, EXTRACT, AGE, and generate_series().',
    topics: [
      {
        id: 'pg-case-nullif-greatest',
        title: 'CASE WHEN, NULLIF, GREATEST & LEAST',
        subtitle: 'If/else branching and division-by-zero protection inside SQL',
        readTimeMinutes: 8,
        storyHook:
          'ByteBite wants to tag every order as `Small` (< $20), `Medium` ($20–$50), or `Large` (> $50) — and safely compute conversion rates without crashing on `division by zero`!',
        sections: [
          {
            heading: '1. Simple Definition',
            body: [
              '• **`CASE WHEN ... THEN ... ELSE ... END`** is SQL’s `if / else if / else`.',
              '• **`NULLIF(a, b)`** returns `NULL` if `a = b` (classic trick: `total / NULLIF(count, 0)` avoids division-by-zero crashes!).',
              '• **`GREATEST(...)` / `LEAST(...)`** picks the highest or lowest value across multiple columns on the same row.',
            ],
          },
          {
            heading: '2. Step-by-Step Example',
            body: ['Bucket orders by size and calculate safe averages:'],
            codeBlocks: [
              {
                title: 'CASE WHEN bucketing + safe NULLIF division',
                language: 'sql',
                runnable: true,
                code: `SELECT
    order_id,
    total_usd,
    CASE
        WHEN total_usd < 20  THEN 'Small'
        WHEN total_usd <= 50 THEN 'Medium'
        ELSE 'Large'
    END AS order_tier,
    GREATEST(total_usd - 5, 0) AS after_5_coupon,
    delivered_usd / NULLIF(total_orders, 0) AS safe_avg
FROM orders;`,
                explanation: 'SQL stops at the **first** matching `WHEN` branch, so order your conditions cleanly.',
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Which expression prevents a division-by-zero error when `total_orders` is 0?',
          options: ['revenue / NULLIF(total_orders, 0)', 'revenue / COALESCE(total_orders, 0)', 'revenue / 0', 'CASE total_orders'],
          answer: 'revenue / NULLIF(total_orders, 0)',
          explanation: '`NULLIF(0, 0)` returns `NULL`, and dividing by `NULL` safely yields `NULL` instead of crashing.',
        },
        toolbox: ['CASE WHEN', 'NULLIF()', 'GREATEST()', 'LEAST()'],
      },
      {
        id: 'pg-string-functions',
        title: 'String Functions: TRIM, SPLIT_PART, REPLACE & STRING_AGG',
        subtitle: 'Cleaning messy user input and combining rows into comma-separated lists',
        readTimeMinutes: 7,
        storyHook:
          'Users sign up with `"  Maya@ByteBite.App  "` (extra spaces and mixed casing). Cleaning text inside SQL keeps dashboards and joins consistent.',
        sections: [
          {
            heading: '1. Essential String Tools',
            body: [
              '• **`TRIM()` / `LOWER()` / `UPPER()`:** Strip stray spaces and normalize casing.',
              '• **`SUBSTRING()` / `SPLIT_PART(str, delim, n)`:** Extract domain names or parts of delimited text.',
              '• **`REPLACE()` / `CONCAT_WS()`:** Swap characters or join columns skipping `NULL`s.',
              '• **`STRING_AGG(col, \', \' ORDER BY col)`:** Roll multiple rows into one readable list!',
            ],
          },
          {
            heading: '2. Step-by-Step Example',
            body: ['Normalize emails and list every dish inside an order on one line:'],
            codeBlocks: [
              {
                title: 'Clean emails & aggregate dish names',
                language: 'sql',
                code: `SELECT
    LOWER(TRIM(email)) AS clean_email,
    SPLIT_PART(LOWER(TRIM(email)), '@', 2) AS email_domain
FROM customers;

SELECT
    order_id,
    STRING_AGG(dish_name, ', ' ORDER BY dish_name) AS items_list
FROM order_items oi
JOIN menu_items m ON oi.item_id = m.item_id
GROUP BY order_id;`,
                explanation: '`STRING_AGG` is PostgreSQL’s clean replacement for `GROUP_CONCAT`.',
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Which PostgreSQL aggregate joins multiple rows of dish names into a single comma-separated string?',
          options: ['STRING_AGG()', 'CONCAT()', 'SPLIT_PART()', 'TRIM()'],
          answer: 'STRING_AGG()',
          explanation: '`STRING_AGG(dish_name, \', \')` combines grouped text values into one delimited string.',
        },
        toolbox: ['TRIM / LOWER', 'SPLIT_PART', 'CONCAT_WS', 'STRING_AGG'],
      },
      {
        id: 'pg-date-generate-series',
        title: 'Date Functions & generate_series() (Filling Missing Days)',
        subtitle: 'Grouping by month/week and eliminating gaps on revenue charts',
        readTimeMinutes: 8,
        storyHook:
          'ByteBite had zero orders on Dec 3, so `GROUP BY order_day` skips Dec 3 completely — distorting your line chart! **`generate_series()`** creates every calendar day so Dec 3 shows `$0`.',
        sections: [
          {
            heading: '1. Essential Date/Time Tools',
            body: [
              '• **`DATE_TRUNC(\'month\', ts)`:** Rounds a timestamp down to the start of the hour/day/week/month.',
              '• **`EXTRACT(HOUR FROM ts)`:** Pulls a single part (year, month, day of week, hour).',
              '• **`TO_CHAR(ts, \'YYYY-MM\')`:** Formats dates cleanly for display.',
              '• **`generate_series(start, stop, step)`:** Generates a continuous list of dates or integers!',
            ],
          },
          {
            heading: '2. Step-by-Step Example',
            body: ['Build a gapless 7-day revenue chart:'],
            codeBlocks: [
              {
                title: 'Gapless daily chart with generate_series()',
                language: 'sql',
                code: `WITH calendar AS (
    SELECT generate_series(
        CURRENT_DATE - 6,
        CURRENT_DATE,
        INTERVAL '1 day'
    )::DATE AS day
)
SELECT
    c.day,
    COALESCE(SUM(o.total_usd), 0) AS revenue
FROM calendar c
LEFT JOIN orders o
    ON DATE_TRUNC('day', o.created_at)::DATE = c.day
GROUP BY c.day
ORDER BY c.day;`,
                explanation: '`LEFT JOIN` onto `generate_series()` guarantees every single day appears — even zero-order days!',
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Which function rounds `2026-12-18 14:35:00` down to `2026-12-01 00:00:00`?',
          options: ["DATE_TRUNC('month', ts)", "EXTRACT(MONTH FROM ts)", "AGE(ts)", "NOW()"],
          answer: "DATE_TRUNC('month', ts)",
          explanation: '`DATE_TRUNC` truncates a timestamp to the start of the specified unit.',
        },
        toolbox: ['DATE_TRUNC()', 'EXTRACT()', 'AGE()', 'TO_CHAR()', 'generate_series()'],
      },
    ],
  },
  {
    id: 'pg-p5-ch24-normalization',
    track: 'sql',
    numberLabel: 'Phase 5 · Lesson 24',
    title: 'Database Design & Normalization (1NF, 2NF, 3NF)',
    tagline: 'Design clean tables that never suffer duplicate data or weird update bugs.',
    summary:
      'Step through 1NF, 2NF, and 3NF, learn 1:1 / 1:N / M:N relationship modeling, and know when controlled denormalization makes sense.',
    topics: [
      {
        id: 'pg-norm-1nf-2nf-3nf',
        title: 'Normalization Explained: 1NF, 2NF & 3NF',
        subtitle: 'Turning one messy spreadsheet into clean relational tables',
        readTimeMinutes: 9,
        visualId: 'pg-normalization',
        storyHook:
          'Putting `"Pizza, Ramen, Soda"` inside a single `dishes` cell makes it impossible to count how many Pizzas sold this month. Normalization fixes that cleanly.',
        sections: [
          {
            heading: '1. Why Messy Tables Break Real Apps',
            body: [
              'When teams start quickly, they often dump everything into one giant spreadsheet-like `orders` table: customer name, email, city, city tax rate, restaurant address, and a comma-separated list of dishes. That causes three classic bugs called **anomalies**:',
              '• **Insert anomaly:** You cannot add a new city or tax rate until someone actually places an order there.',
              '• **Update anomaly:** If Austin changes its tax rate, you must update 50,000 old rows — miss one and your accounting disagrees with itself.',
              '• **Delete anomaly:** Canceling the last order from a new restaurant accidentally deletes the restaurant’s address too.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Real-Life Analogy: One Fact, One Home',
              text: 'Normalization is like organizing a kitchen. Instead of taping the same recipe, grocery price, and oven manual onto every dinner plate, you keep each piece of information in one dedicated binder so changing a price only requires editing one line.',
            },
          },
          {
            heading: '2. The Three Normal Forms (1NF → 2NF → 3NF)',
            body: [
              '• **1NF (First Normal Form):** Every cell holds **one atomic value** — no comma-separated lists like `"Pizza, Ramen"` and no repeating columns (`dish1, dish2, dish3`). Split repeated items into rows in a child table.',
              '• **2NF (Second Normal Form):** In tables with a **composite primary key** (like `(order_id, item_id)`), every non-key column must depend on the **entire** key, not just half of it. For example, `dish_name` depends only on `item_id`, so it belongs in `menu_items`, not `order_items`.',
              '• **3NF (Third Normal Form):** Non-key columns must **not depend on other non-key columns** (transitive dependency). Because `city_tax_rate` depends on `city_id` rather than `order_id`, move it into a `cities` table.',
            ],
            tablePreview: {
              title: 'Before vs. After Normalizing ByteBite Orders',
              columns: ['Stage', 'Problem Fixed', 'ByteBite Table Structure'],
              rows: [
                ['Unnormalized', 'Multi-value cells', 'orders(order_id, dishes="Pizza, Ramen", city, tax_rate)'],
                ['1NF', 'Atomic values only', 'order_items(order_id, item_id, dish_name, qty)'],
                ['2NF', 'No partial key deps', 'menu_items(item_id, dish_name) + order_items(order_id, item_id, qty)'],
                ['3NF', 'No transitive deps', 'orders(order_id, city_id) + cities(city_id, name, tax_rate)'],
              ],
              caption: 'Famous summary: every non-key column depends on the key (1NF), the whole key (2NF), and nothing but the key (3NF).',
            },
          },
          {
            heading: '3. Clean 3NF Schema in PostgreSQL',
            body: ['Here is how ByteBite represents the same data cleanly in 3NF so updates happen in exactly one place:'],
            codeBlocks: [
              {
                title: '3NF normalized ByteBite tables',
                language: 'sql',
                code: `CREATE TABLE cities (
    city_id  INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name     TEXT NOT NULL UNIQUE,
    tax_rate NUMERIC(5, 4) NOT NULL
);

CREATE TABLE orders (
    order_id   BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    city_id    INT NOT NULL REFERENCES cities(city_id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE order_items (
    order_id BIGINT NOT NULL REFERENCES orders(order_id),
    item_id  BIGINT NOT NULL REFERENCES menu_items(item_id),
    quantity INT NOT NULL CHECK (quantity > 0),
    PRIMARY KEY (order_id, item_id)
);`,
                explanation: 'Updating Austin’s tax rate now touches **1 row** in `cities` instead of thousands of rows in `orders`.',
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Storing `"Pizza, Ramen"` inside a single `dishes` column violates which normal form?',
          options: ['1NF', '2NF', '3NF', 'None'],
          answer: '1NF',
          explanation: 'First Normal Form requires atomic (single) values per cell.',
        },
        toolbox: ['1NF', '2NF', '3NF', 'Atomic values', 'Transitive dependency'],
      },
      {
        id: 'pg-relationships-1n-mn',
        title: 'Modeling Relationships: 1:1, 1:N & M:N Junction Tables',
        subtitle: 'Connecting orders to multiple dishes cleanly',
        readTimeMinutes: 7,
        storyHook:
          'One ByteBite order contains **many** dishes, and one dish appears in **many** orders. How do you store a many-to-many (`M:N`) relationship in tables?',
        sections: [
          {
            heading: '1. The Three Relationship Types Explained',
            body: [
              'Relational databases connect tables using **primary keys** and **foreign keys**. Almost every real-world feature on ByteBite maps to one of three relationship patterns:',
              '• **1:1 (One-to-One):** One row in Table A matches at most one row in Table B (e.g., `customers` ↔ `customer_profiles`). Place a `FOREIGN KEY` plus a `UNIQUE` constraint on the child table.',
              '• **1:N (One-to-Many):** One customer places many orders, while each order belongs to one customer. Always put the `FOREIGN KEY` (`customer_id`) on the **“many”** side (`orders`).',
              '• **M:N (Many-to-Many):** One order holds many dishes, and one dish appears in many orders. Neither table can hold a single foreign key cleanly — you introduce a **junction (bridge) table** in the middle.',
            ],
            tablePreview: {
              title: 'Quick Pattern Guide for Relationship Modeling',
              columns: ['Type', 'ByteBite Example', 'Where the Foreign Key Goes'],
              rows: [
                ['1:1', 'customers ↔ customer_profiles', 'UNIQUE FK on customer_profiles.customer_id'],
                ['1:N', 'customers → orders', 'FK on orders.customer_id (the "many" side)'],
                ['M:N', 'orders ↔ menu_items', 'New bridge table order_items(order_id, item_id)'],
              ],
            },
          },
          {
            heading: '2. Building the M:N Junction Table',
            body: [
              'A junction table splits one messy M:N relationship into **two clean 1:N relationships**. It is also the natural home for attributes that belong to the *pair* rather than either side alone — such as `quantity` and the historical `unit_price` charged on that order.',
            ],
            codeBlocks: [
              {
                title: 'M:N junction table (orders ↔ menu_items)',
                language: 'sql',
                code: `CREATE TABLE order_items (
    order_id   BIGINT NOT NULL REFERENCES orders(order_id) ON DELETE CASCADE,
    item_id    BIGINT NOT NULL REFERENCES menu_items(item_id),
    quantity   INT NOT NULL CHECK (quantity > 0),
    unit_price NUMERIC(10, 2) NOT NULL,
    PRIMARY KEY (order_id, item_id)
);

-- Query every dish inside Order #1042
SELECT m.dish_name, oi.quantity, oi.unit_price
FROM order_items oi
JOIN menu_items m ON m.item_id = oi.item_id
WHERE oi.order_id = 1042;`,
                explanation: 'The composite `PRIMARY KEY (order_id, item_id)` prevents adding the exact same dish twice as duplicate rows.',
                expectedOutput: ` dish_name     | quantity | unit_price
---------------+----------+------------
 Spicy Ramen   |        2 |      14.50
 Mango Lassi   |        1 |       4.50`,
              },
            ],
          },
          {
            heading: '3. Common Modeling Mistake to Avoid',
            body: [
              'New developers often try to skip junction tables by adding columns like `item_1_id`, `item_2_id`, `item_3_id` on `orders`. The moment a customer orders 4 dishes, the schema breaks — and counting how many times Ramen sold becomes a nightmare of `OR` conditions.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Index Your Foreign Keys',
              text: 'PostgreSQL does **not** automatically create an index on a `FOREIGN KEY` column. While `(order_id, item_id)` indexes lookups by `order_id`, add a separate index on `item_id` if you frequently ask “which orders contained Spicy Ramen?”',
            },
          },
        ],
        exercise: {
          prompt: 'How do you model a Many-to-Many (M:N) relationship between orders and menu_items?',
          options: [
            'Create a junction/bridge table (order_items) referencing both IDs',
            'Put comma-separated IDs inside orders',
            'Duplicate the orders table 10 times',
            'Use a single BOOLEAN column',
          ],
          answer: 'Create a junction/bridge table (order_items) referencing both IDs',
          explanation: 'A bridge table splits one M:N relationship into two clean 1:N relationships.',
        },
        toolbox: ['1:1', '1:N', 'M:N', 'Junction table'],
      },
      {
        id: 'pg-denormalization',
        title: 'When to Denormalize (OLTP vs. OLAP Analytics)',
        subtitle: 'Trading a little storage for huge read speed intentionally',
        readTimeMinutes: 6,
        storyHook:
          '3NF is perfect for transactional apps (`OLTP`), but analytics dashboards (`OLAP`) often hate joining 12 tables for every chart.',
        sections: [
          {
            heading: '1. OLTP vs. OLAP: Two Different Jobs',
            body: [
              '**Normalization (3NF)** shines in **OLTP** (Online Transaction Processing) — your live ByteBite app where thousands of users place, edit, and cancel orders every minute. Fast, consistent single-row writes matter most.',
              '**Denormalization** intentionally duplicates a small amount of data to make **OLAP** (Online Analytical Processing) reads dramatically faster — dashboards, executive reports, and historical invoices where joining 10 tables on every page load is too slow.',
            ],
            tablePreview: {
              title: 'Normalized (3NF) vs. Denormalized Tradeoffs',
              columns: ['Dimension', 'Normalized (3NF / OLTP)', 'Denormalized (OLAP / Read-Heavy)'],
              rows: [
                ['Write speed & safety', 'Fast, zero duplicate sync bugs', 'Slower; must update multiple places'],
                ['Read speed (reports)', 'Requires multi-table JOINs', 'Very fast; pre-computed or flat'],
                ['Storage cost', 'Minimal', 'Higher due to repeated values'],
                ['Best for', 'Checkout, inventory, profiles', 'BI dashboards, receipts, search'],
              ],
            },
          },
          {
            heading: '2. Safe, High-Value Examples in ByteBite',
            body: [
              'Start **normalized (3NF)** as your single source of truth. Denormalize deliberately only when you have a clear accuracy or performance reason proven by `EXPLAIN ANALYZE`:',
              '• **Historical snapshot (`unit_price` on `order_items`):** Menu prices change, so copying the price at checkout protects old receipts.',
              '• **Cached total (`total_usd` on `orders`):** Avoids summing `order_items` on every order-history screen.',
              '• **Materialized View:** Keeps a pre-joined analytics summary refreshed on a schedule without duplicating source tables manually.',
            ],
            codeBlocks: [
              {
                title: 'Pre-aggregated daily revenue Materialized View',
                language: 'sql',
                code: `CREATE MATERIALIZED VIEW mv_daily_city_revenue AS
SELECT
    DATE_TRUNC('day', o.created_at)::DATE AS order_day,
    c.name AS city,
    COUNT(*) AS order_count,
    SUM(o.total_usd) AS revenue_usd
FROM orders o
JOIN cities c ON c.city_id = o.city_id
WHERE o.status = 'delivered'
GROUP BY 1, 2;

-- Refresh on a schedule without locking readers (needs a UNIQUE index)
REFRESH MATERIALIZED VIEW CONCURRENTLY mv_daily_city_revenue;`,
                explanation: 'Your source tables stay spotless 3NF while dashboards read pre-computed rows in milliseconds.',
              },
            ],
          },
          {
            heading: '3. The Golden Rule',
            body: [
              'Never denormalize “just in case.” Premature duplication creates silent data drift where `orders.total_usd` no longer matches `SUM(order_items.quantity * unit_price)`.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Always Pick One Source of Truth',
              text: 'Whenever you cache a derived column like `orders.total_usd`, document which table is authoritative and update the copy inside the **same database transaction** (or via a trigger / materialized view) so the two numbers can never drift apart.',
            },
          },
        ],
        exercise: {
          prompt: 'Why do engineers copy `unit_price` into `order_items` even though `menu_items` already has `price_usd`?',
          options: [
            'So future menu price edits do not overwrite historical order receipts',
            'Because JOINs are forbidden on NUMERIC columns',
            'To bypass PRIMARY KEYs',
            'To make backups bigger',
          ],
          answer: 'So future menu price edits do not overwrite historical order receipts',
          explanation: 'Point-in-time historical snapshots are essential for accurate accounting.',
        },
        toolbox: ['Denormalization', 'OLTP vs OLAP', 'Historical snapshots'],
      },
    ],
  },
  {
    id: 'pg-p5-ch25-special-types',
    track: 'sql',
    numberLabel: 'Phase 5 · Lesson 25',
    title: 'PostgreSQL Special Types: Arrays, ENUMs & Ranges',
    tagline: 'Leverage PostgreSQL’s rich built-in types beyond standard SQL.',
    summary:
      'Use TEXT[] arrays with ANY()/UNNEST(), custom ENUM/DOMAIN types, and Range types (TSTZRANGE) with exclusion constraints to prevent double-bookings.',
    topics: [
      {
        id: 'pg-arrays',
        title: 'Arrays: TEXT[], ANY(), UNNEST() & ARRAY_AGG()',
        subtitle: 'Storing compact tag lists natively with GIN index support',
        readTimeMinutes: 7,
        storyHook:
          'Each dish on ByteBite carries short tags like `{\'{vegan, spicy}\'}`. PostgreSQL supports native **typed arrays** — plus GIN indexes for instant tag filtering!',
        sections: [
          {
            heading: '1. What Native Arrays Solve',
            body: [
              'In many databases, attaching short tags like `vegan`, `spicy`, or `gluten-free` to a dish forces you to create an extra junction table and join on every menu query. PostgreSQL supports **native typed arrays** such as `TEXT[]` or `INT[]` directly on the row — and can index them with a **GIN index** for fast filtering.',
              'Arrays are ideal for small, flat, read-heavy lists that rarely need their own metadata columns (like dish tags or promo codes). If each tag needs a description, icon, or strict foreign key check, stick with a normalized junction table.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Arrays Are 1-Indexed in PostgreSQL!',
              text: 'Unlike Python or JavaScript, `tags[1]` is the **first** element in PostgreSQL — `tags[0]` silently returns `NULL`.',
            },
          },
          {
            heading: '2. Essential Array Operators & Functions',
            body: [
              '• **`\'vegan\' = ANY(tags)`:** Checks if a single value exists inside the array.',
              '• **`tags @> ARRAY[\'vegan\', \'spicy\']`:** “Contains” operator — returns rows that have **both** tags (and uses a GIN index!).',
              '• **`UNNEST(tags)`:** Expands one array row into multiple SQL rows so you can `GROUP BY` or `COUNT` tags.',
              '• **`ARRAY_AGG(col)`:** The reverse of `UNNEST` — rolls multiple rows back into one array.',
            ],
            codeBlocks: [
              {
                title: 'Create, index, filter, and unnest dish tags',
                language: 'sql',
                code: `-- Speed up @> tag containment queries
CREATE INDEX idx_menu_tags ON menu_items USING GIN (tags);

-- Find dishes that are BOTH vegan AND spicy
SELECT dish_name, tags
FROM menu_items
WHERE tags @> ARRAY['vegan', 'spicy'];

-- Expand arrays into rows to count tag frequency
SELECT tag, COUNT(*) AS dish_count
FROM menu_items, UNNEST(tags) AS tag
GROUP BY tag
ORDER BY dish_count DESC;`,
                explanation: 'Prefer `tags @> ARRAY[...]` over `= ANY(tags)` when you want PostgreSQL to leverage a GIN index cleanly.',
                expectedOutput: `  tag   | dish_count
--------+------------
 spicy  |         18
 vegan  |         12
 savory |          9`,
              },
            ],
          },
          {
            heading: '3. Quick Decision Guide: Array vs. Junction Table',
            body: ['Use the comparison below before choosing `TEXT[]` over a separate table:'],
            tablePreview: {
              title: 'When to Use TEXT[] vs. Junction Table',
              columns: ['Requirement', 'TEXT[] Array', 'Junction Table (M:N)'],
              rows: [
                ['Simple tags (vegan, spicy)', 'Great fit, zero joins', 'More boilerplate'],
                ['Per-tag extra columns', 'Not supported cleanly', 'Ideal fit'],
                ['Foreign key enforcement', 'Not supported on elements', 'Built-in FK safety'],
                ['Fast containment search', 'GIN index on @>', 'B-Tree index on tag_id'],
              ],
            },
          },
        ],
        exercise: {
          prompt: 'Which expression checks whether the string \'vegan\' exists inside a TEXT[] array column named tags?',
          options: ["'vegan' = ANY(tags)", "'vegan' LIKE tags", "tags == 'vegan'", "tags IS 'vegan'"],
          answer: "'vegan' = ANY(tags)",
          explanation: '`value = ANY(array_col)` is PostgreSQL’s native array membership test.',
        },
        toolbox: ['TEXT[]', 'ANY()', 'UNNEST()', 'ARRAY_AGG()'],
      },
      {
        id: 'pg-enum-domain',
        title: 'Custom Types: ENUM vs. Lookup Table & DOMAIN',
        subtitle: 'Reusable validated types across multiple tables',
        readTimeMinutes: 6,
        storyHook:
          'Instead of copy-pasting the same `CHECK (email ~ \'@\')` across 15 tables, define one reusable **`DOMAIN`** — or choose cleanly between `ENUM` and a lookup table.',
        sections: [
          {
            heading: '1. Reusable Validation with DOMAIN',
            body: [
              'In ByteBite, columns like `total_usd`, `tip_usd`, `delivery_fee`, and `refund_usd` all share the same rule: money cannot be negative. Instead of copy-pasting `CHECK (col >= 0)` into 15 tables, a **`DOMAIN`** wraps a base type with a reusable constraint you can name once and reuse everywhere.',
              'If business rules later tighten, updating the domain enforces the rule across every table referencing it — keeping schemas DRY and self-documenting.',
            ],
            codeBlocks: [
              {
                title: 'Create reusable ENUM and DOMAIN types',
                language: 'sql',
                code: `CREATE TYPE order_status AS ENUM ('pending', 'paid', 'delivered', 'canceled');

CREATE DOMAIN positive_money AS NUMERIC(10, 2)
    CHECK (VALUE >= 0);

CREATE TABLE payments (
    payment_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    status     order_status NOT NULL DEFAULT 'pending',
    amount_usd positive_money NOT NULL
);`,
                explanation: 'Trying to insert `-5.00` into `amount_usd` fails immediately with a domain check violation.',
              },
            ],
          },
          {
            heading: '2. ENUM vs. Lookup Table vs. CHECK Constraint',
            body: [
              'An **`ENUM`** stores allowed strings compactly as 4-byte integers under the hood and rejects typos like `\'deliverd\'`. However, ENUMs are notoriously awkward to evolve: adding a value works (`ALTER TYPE ... ADD VALUE`), but **deleting or reordering values** is painful in production.',
              'For lists that product managers frequently rename, retire, or attach metadata to (like cancellation reasons or cuisine categories), a **lookup table with a foreign key** is much easier to maintain.',
            ],
            tablePreview: {
              title: 'Choosing Between ENUM, Lookup Table & CHECK',
              columns: ['Option', 'Add New Value', 'Rename / Remove Value', 'Best ByteBite Use Case'],
              rows: [
                ['ENUM', 'Easy (ALTER TYPE)', 'Hard in production', 'Fixed states (card_network, weekday)'],
                ['Lookup Table + FK', 'Simple INSERT', 'Easy (flag is_active)', 'Evolving lists (cuisines, cancel_reasons)'],
                ['TEXT + CHECK', 'Alter constraint', 'Drop/recreate constraint', 'Small, simple status lists'],
              ],
            },
          },
          {
            heading: '3. Watch Out for ENUM Sorting & Migrations',
            body: [
              'One subtle surprise catches engineers off guard: ENUM values sort by their **definition order**, not alphabetically.',
            ],
            callout: {
              type: 'watch-out',
              title: 'ENUM Order Is Not Alphabetical',
              text: 'In `ENUM(\'pending\', \'paid\', \'delivered\', \'canceled\')`, `ORDER BY status` puts `pending` before `canceled` because `pending` was declared first. Also, avoid running `ALTER TYPE ... ADD VALUE` and immediately using that value inside the same transaction on older PostgreSQL versions.',
            },
          },
        ],
        exercise: {
          prompt: 'When should you prefer a lookup table over a PostgreSQL ENUM?',
          options: [
            'When allowed values change, get renamed, or get removed frequently',
            'When values never change',
            'When you want zero tables',
            'Never',
          ],
          answer: 'When allowed values change, get renamed, or get removed frequently',
          explanation: 'Adding ENUM values is easy, but deleting/reordering them in production is difficult.',
        },
        toolbox: ['ENUM', 'DOMAIN', 'Lookup table tradeoff'],
      },
      {
        id: 'pg-range-exclusion',
        title: 'Range Types & Exclusion Constraints (No Double-Booking)',
        subtitle: 'Mathematically preventing overlapping reservations in PostgreSQL',
        readTimeMinutes: 7,
        storyHook:
          'ByteBite partners allow customers to book **dining tables**. How do you stop two guests from booking Table #5 from `7:00–8:30 PM` and `8:00–9:30 PM` at the exact same millisecond?',
        sections: [
          {
            heading: '1. Why App-Level Checks Fail Under Concurrency',
            body: [
              'Suppose two guests tap “Book Table #5 at 7:00 PM” at the exact same millisecond. If your backend runs `SELECT ... WHERE overlapping` and then `INSERT`, **both** requests see zero conflicts and **both** insert a reservation — causing a classic race-condition double-booking!',
              'PostgreSQL solves this mathematically with **Range Types** (`TSTZRANGE`, `DATERANGE`, `INT4RANGE`, `NUMRANGE`) paired with an **`EXCLUDE USING GiST`** constraint. The database itself checks and rejects any overlapping interval atomically.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Real-Life Analogy: A Calendar With Built-In Physics',
              text: 'Think of `EXCLUDE USING GiST` like a physical wall calendar where two sticky notes for the same table literally cannot overlap — even if two people try to slap them onto the same hour slot simultaneously.',
            },
          },
          {
            heading: '2. Creating a Double-Booking-Proof Table',
            body: [
              'A standard GiST index handles range overlap (`&&`), while equality (`=`) on `BIGINT` requires the built-in `btree_gist` extension. Once enabled, one table definition permanently prevents overlaps for each `table_id`:',
            ],
            codeBlocks: [
              {
                title: 'Prevent overlapping table reservations',
                language: 'sql',
                code: `CREATE EXTENSION IF NOT EXISTS btree_gist;

CREATE TABLE reservations (
    res_id   BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    table_id BIGINT NOT NULL,
    slot     TSTZRANGE NOT NULL,
    EXCLUDE USING GiST (
        table_id WITH =,
        slot WITH &&
    )
);

-- Succeeds: 19:00 to 20:30 (half-open '[)' range)
INSERT INTO reservations (table_id, slot)
VALUES (5, '[2026-12-18 19:00+00, 2026-12-18 20:30+00)');

-- Succeeds: back-to-back booking starting exactly at 20:30!
INSERT INTO reservations (table_id, slot)
VALUES (5, '[2026-12-18 20:30+00, 2026-12-18 22:00+00)');

-- FAILS: overlaps 20:00–20:30 with the first booking
INSERT INTO reservations (table_id, slot)
VALUES (5, '[2026-12-18 20:00+00, 2026-12-18 21:30+00)');`,
                explanation: '`[` means inclusive start and `)` means exclusive end, so back-to-back bookings at `20:30` are allowed while `20:00–21:30` is rejected with `exclusion_violation`.',
              },
            ],
          },
          {
            heading: '3. Common Range Operators Worth Remembering',
            body: ['Once you store intervals in a range column, PostgreSQL gives you clean, readable operators for scheduling and pricing tiers:'],
            tablePreview: {
              title: 'Useful PostgreSQL Range Operators',
              columns: ['Operator', 'Meaning', 'Example Use'],
              rows: [
                ['&&', 'Overlaps', 'slot && target_slot (detect conflicts)'],
                ['@>', 'Contains element or range', 'slot @> NOW() (is table occupied now?)'],
                ['-|-', 'Is adjacent to', 'Merge back-to-back shift blocks'],
                ['LOWER() / UPPER()', 'Start / end bound', 'Extract reservation check-in & check-out'],
              ],
            },
          },
        ],
        exercise: {
          prompt: 'Which PostgreSQL constraint prevents two reservations for the same table from having overlapping time ranges?',
          options: ['EXCLUDE USING GiST', 'UNIQUE', 'NOT NULL', 'DEFAULT'],
          answer: 'EXCLUDE USING GiST',
          explanation: 'Exclusion constraints enforce non-overlap (`&&`) atomically at the database level.',
        },
        toolbox: ['TSTZRANGE', 'EXCLUDE USING GiST', '&& overlaps'],
      },
    ],
  },
  {
    id: 'pg-p5-ch26-advanced-querying',
    track: 'sql',
    numberLabel: 'Phase 5 · Lesson 26',
    title: 'Advanced Querying: LATERAL, ROLLUP & Extra Window Fns',
    tagline: 'Senior-level SQL patterns asked frequently in interviews.',
    summary:
      'Master LATERAL joins (per-row subqueries), GROUPING SETS / ROLLUP / CUBE subtotals, and NTILE / FIRST_VALUE / LAST_VALUE / PERCENT_RANK.',
    topics: [
      {
        id: 'pg-lateral-joins',
        title: 'LATERAL Joins (Correlated Top-N Per Row)',
        subtitle: 'A cleaner way to say “for each restaurant, fetch its 3 latest orders”',
        readTimeMinutes: 7,
        storyHook:
          'You want **every ByteBite restaurant alongside its 3 most recent orders**. Normal subqueries in `FROM` cannot reference `r.restaurant_id` — adding **`LATERAL`** unlocks that superpower!',
        sections: [
          {
            heading: '1. What Problem LATERAL Solves',
            body: [
              'Normally, a subquery inside `FROM` or `JOIN` is evaluated **independently** — it cannot see columns from tables listed earlier in the query. That makes questions like “for each restaurant, return its 3 most recent orders” awkward with standard joins or heavy `ROW_NUMBER()` scans.',
              'Adding the **`LATERAL`** keyword lets the subquery on the right **reference columns from the row on the left**. PostgreSQL runs that mini-query for each left row, letting it use an index on `(restaurant_id, created_at DESC)` and stop immediately after reading 3 rows.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Real-Life Analogy: A Per-Row for Loop in SQL',
              text: 'Read `FROM restaurants r CROSS JOIN LATERAL (...)` as: “For each restaurant `r`, run this small query using `r.restaurant_id`, and attach whatever rows come back next to `r`.”',
            },
          },
          {
            heading: '2. Top-N Per Restaurant Example',
            body: ['Here is the cleanest senior-SQL pattern to fetch each ByteBite restaurant’s 3 newest orders — including restaurants with zero orders:'],
            codeBlocks: [
              {
                title: 'Each restaurant + its 3 newest orders',
                language: 'sql',
                code: `SELECT
    r.name AS restaurant,
    latest.order_id,
    latest.total_usd,
    latest.created_at
FROM restaurants r
LEFT JOIN LATERAL (
    SELECT o.order_id, o.total_usd, o.created_at
    FROM orders o
    WHERE o.restaurant_id = r.restaurant_id
    ORDER BY o.created_at DESC
    LIMIT 3
) AS latest ON TRUE
ORDER BY r.name, latest.created_at DESC;`,
                explanation: '`CROSS JOIN LATERAL` drops restaurants with 0 orders; `LEFT JOIN LATERAL (...) ON TRUE` keeps them with `NULL` order columns.',
                expectedOutput: ` restaurant  | order_id | total_usd |     created_at
-------------+----------+-----------+---------------------
 Curry Craft |     4102 |     28.50 | 2026-12-18 19:45:00
 Curry Craft |     4098 |     19.00 | 2026-12-18 19:12:00
 New Bakery  |     NULL |      NULL | NULL`,
              },
            ],
          },
          {
            heading: '3. LATERAL vs. ROW_NUMBER() Window Function',
            body: ['Both solve Top-N per group, but they shine in different workloads:'],
            tablePreview: {
              title: 'When to Pick LATERAL vs. Window Function',
              columns: ['Scenario', 'LATERAL + LIMIT N', 'ROW_NUMBER() OVER (...)'],
              rows: [
                ['Few parent rows, huge child table', 'Very fast (index seeks N rows each)', 'Scans & sorts all child rows'],
                ['Huge parent table (millions of rows)', 'Many index loops can get slow', 'Often faster in one batch pass'],
                ['Multiple derived calculations per row', 'Super clean and readable', 'Requires stacked CTEs'],
              ],
            },
          },
        ],
        exercise: {
          prompt: 'What special capability does the LATERAL keyword give a subquery in FROM/JOIN?',
          options: [
            'It can reference columns from preceding tables in the same FROM clause',
            'It disables indexes',
            'It runs on a separate server',
            'It sorts alphabetically',
          ],
          answer: 'It can reference columns from preceding tables in the same FROM clause',
          explanation: 'Think of `LATERAL` as a correlated subquery that can return multiple rows and columns.',
        },
        toolbox: ['LATERAL join', 'Top-N per group', 'LEFT JOIN LATERAL ... ON TRUE'],
      },
      {
        id: 'pg-rollup-cube',
        title: 'GROUPING SETS, ROLLUP & CUBE (Subtotals in One Query)',
        subtitle: 'Generating row totals and grand totals without UNION ALL',
        readTimeMinutes: 7,
        storyHook:
          'Finance wants city totals, city+status totals, **and** a grand total at the bottom — all in one table without gluing three `GROUP BY` queries with `UNION ALL`.',
        sections: [
          {
            heading: '1. One Scan Instead of Multiple UNION ALL Queries',
            body: [
              'Finance reports almost always need multiple levels of totals: daily/city breakdowns, city subtotals, and a grand total row at the bottom. Writing three separate `GROUP BY` queries glued with `UNION ALL` scans the `orders` table three times and clutters your SQL.',
              'PostgreSQL provides three `GROUP BY` extensions that compute all requested subtotals in a **single query**:',
              '• **`GROUPING SETS ((a, b), (a), ())`:** You list the exact grouping combinations you want.',
              '• **`ROLLUP (a, b)`:** Hierarchical subtotals from left to right — `(a, b)`, `(a)`, and grand total `()`.',
              '• **`CUBE (a, b)`:** **Every** possible combination — `(a, b)`, `(a)`, `(b)`, and `()`.',
            ],
            tablePreview: {
              title: 'Subtotals Generated for (city, status)',
              columns: ['Syntax', 'Grouping Levels Returned'],
              rows: [
                ['GROUP BY city, status', '(city, status) only'],
                ['GROUP BY ROLLUP (city, status)', '(city, status), (city), ()'],
                ['GROUP BY CUBE (city, status)', '(city, status), (city), (status), ()'],
                ['GROUP BY GROUPING SETS ((city), (status))', '(city) and (status) only'],
              ],
            },
          },
          {
            heading: '2. ByteBite Revenue Subtotals with ROLLUP',
            body: ['Notice how PostgreSQL represents rolled-up dimensions as `NULL` — use `COALESCE` or `GROUPING(col)` to label subtotal rows clearly:'],
            codeBlocks: [
              {
                title: 'City subtotals + grand total in one query',
                language: 'sql',
                code: `SELECT
    CASE WHEN GROUPING(city) = 1 THEN 'ALL CITIES' ELSE city END AS city,
    CASE WHEN GROUPING(status) = 1 THEN 'ALL STATUSES' ELSE status END AS status,
    SUM(total_usd) AS revenue
FROM orders
GROUP BY ROLLUP (city, status)
ORDER BY GROUPING(city), city, GROUPING(status), status;`,
                explanation: '`GROUPING(city)` returns `1` for synthetic subtotal rows and `0` for real data rows.',
                expectedOutput: `    city    |    status    | revenue
------------+--------------+---------
 Austin     | delivered    | 4200.00
 Austin     | canceled     |  180.00
 Austin     | ALL STATUSES | 4380.00
 ALL CITIES | ALL STATUSES | 9650.00`,
              },
            ],
          },
          {
            heading: '3. Watch Out for Real NULLs',
            body: [
              'If a real `city` column in your table can legitimately be `NULL`, `COALESCE(city, \'ALL CITIES\')` will confuse missing data with the grand total row.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Use GROUPING(col) Instead of Checking IS NULL',
              text: '`GROUPING(col) = 1` reliably distinguishes a **subtotal row** created by `ROLLUP`/`CUBE` from a real `NULL` value stored in your table.',
            },
          },
        ],
        exercise: {
          prompt: 'Which grouping extension generates subtotals for EVERY possible combination of columns?',
          options: ['CUBE', 'ROLLUP', 'LIMIT', 'DISTINCT'],
          answer: 'CUBE',
          explanation: '`CUBE(a, b)` emits `(a,b)`, `(a)`, `(b)`, and `()` grand total.',
        },
        toolbox: ['ROLLUP', 'CUBE', 'GROUPING SETS', 'GROUPING()'],
      },
      {
        id: 'pg-extra-window-fns',
        title: 'Extra Window Functions: NTILE, FIRST_VALUE, LAST_VALUE & PERCENT_RANK',
        subtitle: 'Quartiles, percentile rankings, and the LAST_VALUE frame trap',
        readTimeMinutes: 7,
        storyHook:
          'Marketing wants to split ByteBite customers into **4 equal spending quartiles** (Bronze, Silver, Gold, Platinum). `NTILE(4)` does it in one line!',
        sections: [
          {
            heading: '1. Four Analytical Window Functions You Will Use Daily',
            body: [
              'Beyond `ROW_NUMBER()`, `RANK()`, and `LAG()`/`LEAD()`, PostgreSQL gives you specialized window functions for segmentation, percentiles, and comparisons without collapsing rows:',
              '• **`NTILE(n)`:** Divides ordered rows into `n` roughly equal buckets (`1..n`). `NTILE(4)` creates spending quartiles.',
              '• **`PERCENT_RANK()`:** Shows relative position from `0.0` (first) to `1.0` (last).',
              '• **`FIRST_VALUE(col)`:** Pulls the first value inside the current window frame — great for comparing every row against the baseline.',
              '• **`LAST_VALUE(col)`:** Pulls the last value inside the current window frame — ideal for comparing against the partition maximum.',
            ],
            tablePreview: {
              title: 'Quick Window Function Cheat Sheet',
              columns: ['Function', 'Output Range', 'ByteBite Example'],
              rows: [
                ['NTILE(4)', '1, 2, 3, 4', 'Tag customers into 4 spending tiers'],
                ['PERCENT_RANK()', '0.0 to 1.0', 'Find top 10% highest-value orders'],
                ['FIRST_VALUE()', 'Column type', 'Show each customer’s first-ever order date'],
                ['LAST_VALUE()', 'Column type', 'Show top spender in each city on every row'],
              ],
            },
          },
          {
            heading: '2. Quartiles & Safe LAST_VALUE() Example',
            body: ['Here is how ByteBite segments customers into 4 spending quartiles and compares every customer against the highest spender:'],
            codeBlocks: [
              {
                title: 'Customer spending quartiles + avoiding LAST_VALUE trap',
                language: 'sql',
                code: `SELECT
    customer_id,
    total_spent,
    NTILE(4) OVER (ORDER BY total_spent DESC) AS quartile,
    ROUND((PERCENT_RANK() OVER (ORDER BY total_spent) * 100)::NUMERIC, 1) AS pct_rank,
    FIRST_VALUE(total_spent) OVER (ORDER BY total_spent ASC) AS lowest_spent,
    LAST_VALUE(total_spent) OVER (
        ORDER BY total_spent ASC
        ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING
    ) AS highest_spent
FROM customer_totals
ORDER BY total_spent DESC;`,
                explanation: 'Explicitly extending the frame to `UNBOUNDED FOLLOWING` forces `LAST_VALUE()` to inspect the entire partition.',
                expectedOutput: ` customer_id | total_spent | quartile | pct_rank | lowest_spent | highest_spent
-------------+-------------+----------+----------+--------------+---------------
          14 |      820.00 |        1 |    100.0 |        45.00 |        820.00
           7 |      410.00 |        2 |     66.7 |        45.00 |        820.00
          22 |      190.00 |        3 |     33.3 |        45.00 |        820.00
           3 |       45.00 |        4 |      0.0 |        45.00 |        820.00`,
              },
            ],
          },
          {
            heading: '3. The #1 Window Function Interview Trap',
            body: [
              'If you omit the frame clause when `ORDER BY` is present, PostgreSQL defaults to `RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW`. Because the frame stops at the current row, **`LAST_VALUE()` just echoes the current row back to you!**',
            ],
            callout: {
              type: 'watch-out',
              title: 'Always Define the Frame for LAST_VALUE()',
              text: 'Whenever you use `LAST_VALUE()` with `ORDER BY`, add `ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING` — otherwise it will never see rows below the current one.',
            },
          },
        ],
        exercise: {
          prompt: 'Which frame clause is needed so `LAST_VALUE()` actually returns the true last row of the partition?',
          options: [
            'ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING',
            'LIMIT 1',
            'GROUP BY ALL',
            'ORDER BY NULLS FIRST',
          ],
          answer: 'ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING',
          explanation: 'The default frame ends at `CURRENT ROW`, so `LAST_VALUE()` otherwise just echoes the current row.',
        },
        toolbox: ['NTILE()', 'PERCENT_RANK()', 'FIRST_VALUE()', 'LAST_VALUE()'],
      },
    ],
  },
  {
    id: 'pg-p5-ch27-tuning',
    track: 'sql',
    numberLabel: 'Phase 5 · Lesson 27',
    title: 'Bulk Loading, Tuning & XID Wraparound',
    tagline: 'Load millions of rows per second and tune PostgreSQL’s core memory settings.',
    summary:
      'Master COPY/\\copy bulk loading, key postgresql.conf memory knobs (shared_buffers, work_mem, effective_cache_size, max_connections), REINDEX/pg_repack, and XID wraparound.',
    topics: [
      {
        id: 'pg-copy-bulk-load',
        title: 'Fast Bulk Loading with COPY & \\copy',
        subtitle: 'Loading 1 million CSV rows in seconds instead of hours',
        readTimeMinutes: 6,
        storyHook:
          'Sending 1 million individual `INSERT` statements over Python takes 20 minutes. **`COPY`** streams the CSV directly into PostgreSQL in **3 seconds**!',
        sections: [
          {
            heading: '1. Why Individual INSERTs Are Slow',
            body: [
              'Every standalone `INSERT` statement pays for a network round-trip, SQL parsing, planning, constraint checks, and a transaction commit. Doing that 1,000,000 times turns a 50 MB CSV into a 20-minute slog.',
              '**`COPY`** bypasses per-row SQL parsing and streams raw CSV or binary data directly into PostgreSQL’s storage engine in a single transaction — routinely loading **hundreds of thousands of rows per second**.',
            ],
            tablePreview: {
              title: 'COPY (Server-Side) vs. \\copy (Client-Side)',
              columns: ['Feature', 'COPY', '\\copy (in psql)'],
              rows: [
                ['Where file lives', 'On the database server disk', 'On your laptop / client machine'],
                ['Permissions needed', 'Superuser or pg_read_server_files', 'Normal table INSERT/SELECT'],
                ['Works on RDS / Neon?', 'No (no server filesystem access)', 'Yes (streams over connection)'],
                ['Typical speed', 'Fastest possible', 'Very fast (network-bound)'],
              ],
            },
          },
          {
            heading: '2. ByteBite CSV Import & Export Examples',
            body: ['Use `\\copy` inside `psql` when loading a local CSV into a remote or managed PostgreSQL instance:'],
            codeBlocks: [
              {
                title: 'Fast CSV import and export in psql',
                language: 'sql',
                code: `-- Load local CSV into ByteBite orders
\\copy orders (customer_id, city, status, total_usd)
FROM 'orders.csv'
WITH (FORMAT csv, HEADER true);

-- Export query results directly to a local CSV
\\copy (
    SELECT order_id, city, total_usd
    FROM orders
    WHERE status = 'delivered'
) TO 'delivered_orders.csv'
WITH (FORMAT csv, HEADER true);

-- Refresh planner statistics right after loading
ANALYZE orders;`,
                explanation: 'Notice there is **no semicolon** required after `\\copy` — it is a `psql` meta-command, not SQL.',
                expectedOutput: `COPY 1000000
COPY 874210
ANALYZE`,
              },
            ],
          },
          {
            heading: '3. Pro Tips for Massive Bulk Loads',
            body: [
              'If you are loading tens of millions of rows into a fresh table, follow this checklist to go even faster:',
              '• **Load into a table first, add secondary indexes later:** Building one index in bulk is much faster than updating it row by row.',
              '• **Use `ANALYZE table_name;` immediately after:** Otherwise the query planner thinks the table is still empty and picks terrible join plans.',
              '• **One bad row aborts the batch:** Clean malformed quotes or invalid dates before running `COPY` (or stage into a temporary `TEXT` table first).',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Real-Life Analogy: Moving Boxes vs. One Spoon at a Time',
              text: 'A loop of single `INSERT`s is like carrying groceries from your car one grape per trip. `COPY` loads everything onto a pallet jack and rolls the entire shipment into the warehouse in one smooth run.',
            },
          },
        ],
        exercise: {
          prompt: 'Which command loads a CSV sitting on YOUR laptop into a managed cloud PostgreSQL database?',
          options: ['\\copy (psql client-side)', 'COPY (server-side)', 'TRUNCATE', 'EXPLAIN'],
          answer: '\\copy (psql client-side)',
          explanation: '`\\copy` streams data from your local machine over the PostgreSQL connection.',
        },
        toolbox: ['COPY', '\\copy', 'CSV bulk load'],
      },
      {
        id: 'pg-conf-tuning',
        title: 'Core postgresql.conf Tuning Parameters',
        subtitle: 'The 4 memory settings every PostgreSQL engineer must know',
        readTimeMinutes: 7,
        storyHook:
          'Default PostgreSQL ships configured for a tiny 512 MB machine (`shared_buffers = 128MB`, `work_mem = 4MB`)! Tuning just 4 settings unlocks dramatic speed on modern servers.',
        sections: [
          {
            heading: '1. The Four Memory Settings That Matter Most',
            body: [
              'PostgreSQL ships with ultra-conservative defaults designed to boot on a tiny 512 MB machine (`shared_buffers = 128MB`, `work_mem = 4MB`). On a modern ByteBite production server with 16 GB or 64 GB of RAM, leaving those defaults untouched forces constant disk reads and slow sorts.',
              '• **`shared_buffers`:** PostgreSQL’s own RAM cache for hot table and index pages. Start at **~25% of total RAM**.',
              '• **`effective_cache_size`:** A *planner hint* estimating total RAM available for caching (`shared_buffers` + OS page cache). It does **not** allocate RAM. Set to **~50–75% of total RAM**.',
              '• **`work_mem`:** RAM allocated **per sort or hash operation** inside a query. Start conservatively at `16MB–64MB`.',
              '• **`max_connections`:** Each backend process consumes RAM and CPU context-switching overhead. Keep it moderate (`100–200`) and put **PgBouncer** in front for thousands of app clients.',
            ],
            tablePreview: {
              title: 'Starting Rules for a 16 GB RAM Production Server',
              columns: ['Parameter', 'Default', 'Recommended Start', 'Requires Restart?'],
              rows: [
                ['shared_buffers', '128MB', '4GB (~25% RAM)', 'Yes'],
                ['effective_cache_size', '4GB', '12GB (~75% RAM)', 'No (reload)'],
                ['work_mem', '4MB', '32MB (per sort/hash)', 'No (reload)'],
                ['max_connections', '100', '150 (+ PgBouncer)', 'Yes'],
              ],
            },
          },
          {
            heading: '2. Checking & Updating Settings in SQL',
            body: ['You can inspect active settings anytime and apply safe changes without hunting through config files first:'],
            codeBlocks: [
              {
                title: 'Inspect current memory knobs & tune safely',
                language: 'sql',
                code: `-- Inspect current values
SHOW shared_buffers;
SHOW effective_cache_size;
SHOW work_mem;

-- Safe session-level boost for a heavy one-off ByteBite report
SET work_mem = '256MB';

-- Persist a server-wide default (takes effect after reload)
ALTER SYSTEM SET effective_cache_size = '12GB';
SELECT pg_reload_conf();`,
                explanation: 'Raising `work_mem` **inside a single session** speeds up a heavy analytics query without risking OOM across 100 concurrent connections.',
              },
            ],
          },
          {
            heading: '3. The Classic OOM Trap with work_mem',
            body: [
              'Setting `work_mem = 1GB` globally sounds tempting, but it is the fastest way to crash a production database during peak dinner rush.',
            ],
            callout: {
              type: 'watch-out',
              title: 'work_mem Is Multiplied Per Operation, Not Per Server',
              text: 'A single query with 4 sorts/hashes can use `4 × work_mem`. With 100 concurrent connections running similar queries, `work_mem = 256MB` can suddenly demand `4 × 100 × 256MB = 100GB` of RAM and trigger the Linux OOM killer!',
            },
          },
        ],
        exercise: {
          prompt: 'Roughly what percentage of total server RAM is the standard starting rule for `shared_buffers`?',
          options: ['~25%', '1%', '95%', '100%'],
          answer: '~25%',
          explanation: 'PostgreSQL shares RAM with the OS page cache, so ~25% for `shared_buffers` is the classic starting point.',
        },
        toolbox: ['shared_buffers', 'effective_cache_size', 'work_mem', 'max_connections'],
      },
      {
        id: 'pg-reindex-xid',
        title: 'REINDEX, pg_repack & Transaction ID (XID) Wraparound',
        subtitle: 'Preventing index bloat and PostgreSQL’s most famous outage',
        readTimeMinutes: 7,
        storyHook:
          'PostgreSQL transaction IDs are 32-bit integers (~4 billion). If `autovacuum` is disabled or stuck behind an idle transaction, **PostgreSQL shuts down writes entirely** to prevent XID wraparound data loss!',
        sections: [
          {
            heading: '1. What Bloat & XID Wraparound Are',
            body: [
              'Because of PostgreSQL’s MVCC design, updating or deleting rows leaves dead tuple space behind. Over months of heavy ByteBite order updates, tables and indexes can swell with empty gaps (**bloat**), slowing scans and wasting SSD space.',
              'Even more critical is **Transaction ID (XID) Wraparound**. Every row version is tagged with a 32-bit transaction ID (~4 billion total). About 2 billion transactions ahead counts as “future” and 2 billion behind counts as “past.” If old rows are never **frozen** by `autovacuum`, PostgreSQL refuses all new writes to prevent data suddenly appearing to vanish!',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Real-Life Analogy: A 12-Hour Clock Face',
              text: 'XIDs work like a 12-hour clock. If it is 3:00 and you keep moving forward without marking old events as “archived forever,” an event from 12 hours ago looks indistinguishable from one that hasn’t happened yet. `FREEZE` stamps old rows permanently in the past.',
            },
          },
          {
            heading: '2. Fixing Bloat Online Without Downtime',
            body: [
              '• **`REINDEX INDEX CONCURRENTLY idx;`:** Rebuilds a bloated B-Tree or GIN index cleanly in the background without blocking live reads and writes.',
              '• **`pg_repack`:** A popular extension that rewrites a bloated table and its indexes online, swapping them back with only a brief metadata lock (far safer than `VACUUM FULL`, which blocks everything!).',
            ],
            codeBlocks: [
              {
                title: 'Rebuild bloated index & monitor XID age',
                language: 'sql',
                code: `-- Safe online index rebuild (no write outage)
REINDEX INDEX CONCURRENTLY idx_orders_created_at;

-- Check oldest unfrozen XID age per database (alert well before 2 billion!)
SELECT
    datname,
    age(datfrozenxid) AS xid_age,
    ROUND(age(datfrozenxid) / 2000000000.0 * 100, 1) AS pct_to_wraparound
FROM pg_database
ORDER BY xid_age DESC;`,
                explanation: 'Healthy databases keep `xid_age` well below a few hundred million. Alert immediately if it climbs past 50% (1 billion).',
                expectedOutput: `  datname  |  xid_age  | pct_to_wraparound
-----------+-----------+-------------------
 bytebite  | 142500800 |               7.1
 postgres  |   1204310 |               0.1`,
              },
            ],
          },
          {
            heading: '3. Three Rules to Prevent Wraparound Outages',
            body: ['Wraparound is almost always caused by human neglect, not PostgreSQL bugs:'],
            tablePreview: {
              title: 'XID Wraparound Prevention Checklist',
              columns: ['Action', 'Why It Protects You'],
              rows: [
                ['Keep autovacuum = on', 'Continuously freezes ancient XIDs in the background'],
                ['Set idle_in_transaction_session_timeout', 'Prevents forgotten sessions from blocking cleanup'],
                ['Alert on max(age(datfrozenxid))', 'Gives days/weeks of warning before forced read-only mode'],
              ],
            },
          },
        ],
        exercise: {
          prompt: 'What protects PostgreSQL from catastrophic Transaction ID (XID) wraparound?',
          options: [
            'Keeping autovacuum running and freezing old tuples regularly',
            'Disabling WAL',
            'Turning off PRIMARY KEYs',
            'Never running SELECT',
          ],
          answer: 'Keeping autovacuum running and freezing old tuples regularly',
          explanation: 'Autovacuum freezes ancient XIDs so PostgreSQL can safely reuse transaction ID space.',
        },
        toolbox: ['REINDEX CONCURRENTLY', 'pg_repack', 'XID wraparound'],
      },
    ],
  },
  {
    id: 'pg-p5-ch28-partitioning-ecosystem',
    track: 'sql',
    numberLabel: 'Phase 5 · Lesson 28',
    title: 'Table Partitioning & Modern Production Ecosystem',
    tagline: 'Split billion-row tables, stream changes via CDC, and unlock AI/Geo extensions.',
    summary:
      'Master RANGE/LIST/HASH partitioning + pruning, Logical Replication & postgres_fdw, and essential extensions (pg_stat_statements, pg_trgm, pgcrypto, PostGIS, pgvector).',
    topics: [
      {
        id: 'pg-table-partitioning',
        title: 'Table Partitioning (RANGE, LIST, HASH) & Pruning',
        subtitle: 'Keeping 1-billion-row order tables fast and easy to archive',
        readTimeMinutes: 8,
        visualId: 'pg-partitioning',
        storyHook:
          'Deleting 10 million old orders from a single giant table causes massive bloat and slow queries. With **monthly `RANGE` partitioning**, archiving an entire old month is an instant `DROP TABLE orders_2025_01`!',
        sections: [
          {
            heading: '1. Why Giant Tables Slow Down & Partition Pruning Saves You',
            body: [
              'When ByteBite’s `orders` table hits 500 million rows, B-Tree indexes no longer fit comfortably in RAM, `VACUUM` runs for hours, and running `DELETE FROM orders WHERE created_at < \'2025-01-01\'` creates massive disk bloat.',
              '**Declarative partitioning** splits one logical table (`orders_part`) into smaller physical child tables underneath — while your app keeps querying the single parent name. Thanks to **Partition Pruning**, any query with `WHERE created_at >= \'2026-12-01\'` completely skips older months!',
            ],
            tablePreview: {
              title: 'The Three PostgreSQL Partitioning Strategies',
              columns: ['Strategy', 'How Rows Are Routed', 'ByteBite Use Case'],
              rows: [
                ['RANGE', 'Continuous intervals (dates or IDs)', 'Monthly orders / event logs'],
                ['LIST', 'Explicit discrete values', 'Region (us, eu, apac)'],
                ['HASH', 'Evenly across N modulo buckets', 'High-volume user_id spread'],
              ],
            },
          },
          {
            heading: '2. Creating Monthly RANGE Partitions',
            body: ['Here is how to create a monthly partitioned orders table and archive an old month in milliseconds:'],
            codeBlocks: [
              {
                title: 'Monthly RANGE partitioned orders table + instant archive',
                language: 'sql',
                code: `CREATE TABLE orders_part (
    order_id   BIGINT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL,
    total_usd  NUMERIC(10, 2) NOT NULL,
    PRIMARY KEY (order_id, created_at)
) PARTITION BY RANGE (created_at);

CREATE TABLE orders_2026_11 PARTITION OF orders_part
    FOR VALUES FROM ('2026-11-01') TO ('2026-12-01');

CREATE TABLE orders_2026_12 PARTITION OF orders_part
    FOR VALUES FROM ('2026-12-01') TO ('2027-01-01');

-- Archive an entire old month instantly (zero DELETE bloat!)
DROP TABLE orders_2025_01;`,
                explanation: 'Notice `FROM` is **inclusive** and `TO` is **exclusive**, so midnight on `2026-12-01` lands cleanly in `orders_2026_12`.',
              },
            ],
          },
          {
            heading: '3. Watch Out for Partition Key Rules',
            body: [
              'Partitioning adds management overhead (creating future monthly partitions automatically with `pg_partman` or cron), so only partition once a table is genuinely huge — typically tens of millions of rows or 100+ GB.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Always Filter by the Partition Key',
              text: 'If a query filters only by `customer_id` without mentioning `created_at`, PostgreSQL cannot prune old months and must scan **every** partition! Also remember: every `PRIMARY KEY` or `UNIQUE` constraint on a partitioned table must include the partition key.',
            },
          },
        ],
        exercise: {
          prompt: 'Which partitioning strategy is standard for splitting a huge `orders` table into monthly tables?',
          options: ['RANGE', 'HASH', 'RANDOM', 'JSONB'],
          answer: 'RANGE',
          explanation: '`RANGE` partitions continuous intervals like months or quarters and allows instant archival drops.',
        },
        toolbox: ['RANGE / LIST / HASH', 'Partition pruning', 'Instant archive drop'],
      },
      {
        id: 'pg-logical-rep-fdw',
        title: 'Logical Replication (CDC) & Foreign Data Wrappers',
        subtitle: 'Streaming row changes to analytics warehouses and querying remote DBs',
        readTimeMinutes: 7,
        storyHook:
          'ByteBite wants to stream live `orders` changes into Snowflake/BigQuery or upgrade from Postgres 15 to 17 with **near-zero downtime**. **Logical Replication** powers both!',
        sections: [
          {
            heading: '1. Physical vs. Logical Replication',
            body: [
              'Standard **Physical Streaming Replication** copies exact raw disk bytes to a standby replica — great for read scaling and high availability, but it is all-or-nothing and requires the **same major PostgreSQL version**.',
              '**Logical Replication** decodes the WAL into row-level changes (`INSERT`, `UPDATE`, `DELETE`) for selected tables using a **`PUBLICATION`** (sender) and **`SUBSCRIPTION`** (receiver). That enables:',
              '• **Change Data Capture (CDC):** Stream live ByteBite `orders` changes into Kafka, Debezium, Snowflake, or BigQuery.',
              '• **Zero-downtime major upgrades:** Replicate from PostgreSQL 15 to PostgreSQL 17 live, then flip traffic in seconds.',
              '• **Selective sharing:** Sync only `orders` and `restaurants` without replicating sensitive billing logs.',
            ],
            tablePreview: {
              title: 'Physical vs. Logical Replication at a Glance',
              columns: ['Capability', 'Physical Replication', 'Logical Replication'],
              rows: [
                ['Unit copied', 'Raw disk pages (entire cluster)', 'Row changes (selected tables)'],
                ['Across major versions?', 'No', 'Yes (e.g., PG 15 → PG 17)'],
                ['Target can take writes?', 'No (read-only standby)', 'Yes (can add local indexes/tables)'],
                ['Best use case', 'HA failover & read replicas', 'CDC pipelines & live upgrades'],
              ],
            },
          },
          {
            heading: '2. Setting Up PUBLICATION, SUBSCRIPTION & postgres_fdw',
            body: ['On the source database you publish tables; on the destination you subscribe. Meanwhile, **`postgres_fdw`** lets you query a remote Postgres table on demand without copying it locally:'],
            codeBlocks: [
              {
                title: 'Logical replication + Foreign Data Wrapper setup',
                language: 'sql',
                code: `-- 1. On SOURCE database (ByteBite OLTP, PG 15)
CREATE PUBLICATION bytebite_orders_pub FOR TABLE orders, order_items;

-- 2. On TARGET database (Analytics DB, PG 17)
CREATE SUBSCRIPTION bytebite_orders_sub
    CONNECTION 'host=oltp.internal dbname=bytebite user=rep_user password=secret'
    PUBLICATION bytebite_orders_pub;

-- 3. Query a remote table on demand via postgres_fdw
CREATE EXTENSION IF NOT EXISTS postgres_fdw;
CREATE SERVER billing_srv FOREIGN DATA WRAPPER postgres_fdw
    OPTIONS (host 'billing.internal', dbname 'billing', port '5432');`,
                explanation: 'Once mapped with `IMPORT FOREIGN SCHEMA`, you can `JOIN` remote billing tables directly in SQL.',
              },
            ],
          },
          {
            heading: '3. Watch Out for Schema Changes & WAL Growth',
            body: [
              'Logical replication is powerful, but it expects your operational discipline to match:',
            ],
            callout: {
              type: 'watch-out',
              title: 'DDL Is Not Replicated Automatically',
              text: 'If you run `ALTER TABLE orders ADD COLUMN coupon_code TEXT;` on the publisher, you must apply the matching column change on the subscriber too — otherwise replication pauses. Also monitor inactive replication slots, which hold onto WAL files and can fill the primary disk!',
            },
          },
        ],
        exercise: {
          prompt: 'Which replication type allows streaming selected tables across DIFFERENT major PostgreSQL versions?',
          options: ['Logical Replication', 'Physical Streaming Replication', 'CSV copy', 'B-Tree'],
          answer: 'Logical Replication',
          explanation: 'Physical replication requires matching major versions; logical replication works at the table/row level across versions.',
        },
        toolbox: ['Logical Replication', 'PUBLICATION / SUBSCRIPTION', 'CDC', 'postgres_fdw'],
      },
      {
        id: 'pg-extensions-ecosystem',
        title: 'Must-Know Extensions: pg_stat_statements, PostGIS & pgvector',
        subtitle: 'Supercharging PostgreSQL for observability, fuzzy search, maps, and AI',
        readTimeMinutes: 7,
        storyHook:
          'One of PostgreSQL’s greatest strengths is its **extension ecosystem**: add maps, AI vector search, fuzzy typo search, and deep query telemetry with a single `CREATE EXTENSION`.',
        sections: [
          {
            heading: '1. Why PostgreSQL Is More Than Just a Relational DB',
            body: [
              'Instead of running four separate databases for SQL, maps, typo-tolerant search, and AI embeddings, PostgreSQL’s **extension architecture** lets you plug specialized engines directly into the same database — keeping backups, transactions, and security unified.',
            ],
            tablePreview: {
              title: 'The 5 Must-Know Production Extensions',
              columns: ['Extension', 'Superpower', 'ByteBite Use Case'],
              rows: [
                ['pg_stat_statements', 'Query latency & call-count telemetry', 'Spot the top 5 slowest SQL queries'],
                ['pg_trgm', 'Trigram fuzzy similarity & ILIKE indexes', 'Match typo "piza" → "Pizza"'],
                ['pgcrypto', 'Hashing, UUIDs & encryption helpers', 'Secure tokens & salted digests'],
                ['PostGIS', 'Geospatial polygons & distance math', 'Restaurants within 3 km of GPS pin'],
                ['pgvector', 'AI vector embeddings & ANN indexes', 'Semantic dish search & RAG apps'],
              ],
            },
          },
          {
            heading: '2. Finding Slow SQL with pg_stat_statements',
            body: ['If you only enable **one** extension on every production database, make it `pg_stat_statements`. It records aggregate execution statistics for every normalized query run against the server:'],
            codeBlocks: [
              {
                title: 'Enable query telemetry and find top slow queries',
                language: 'sql',
                code: `CREATE EXTENSION IF NOT EXISTS pg_stat_statements;

-- Top 5 queries consuming the most cumulative DB time
SELECT
    calls,
    ROUND(mean_exec_time::NUMERIC, 2) AS avg_ms,
    ROUND(total_exec_time::NUMERIC, 1) AS total_ms,
    query
FROM pg_stat_statements
ORDER BY total_exec_time DESC
LIMIT 5;`,
                explanation: 'Sorting by `total_exec_time` catches **both** slow rare queries and fast queries called 100,000 times per minute.',
                expectedOutput: ` calls  | avg_ms | total_ms |                       query
--------+--------+----------+---------------------------------------------------
 482100 |   1.85 | 891885.0 | SELECT * FROM orders WHERE customer_id = $1
    142 | 940.20 | 133508.4 | SELECT city, SUM(total_usd) FROM orders GROUP BY 1`,
              },
            ],
          },
          {
            heading: '3. Bonus: Fuzzy Search & AI Similarity Inside SQL',
            body: [
              'With `pg_trgm`, a standard GIN index accelerates `ILIKE \'%pizza%\'` and `similarity()` typo matching. With `pgvector`, you can order dishes by embedding cosine distance (`<=>`) in the exact same `SELECT` as your price and city filters.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Real-Life Analogy: A Swiss Army Knife With Pro-Grade Blades',
              text: 'Most teams start with PostgreSQL as their core OLTP database, then turn on `PostGIS`, `pg_trgm`, and `pgvector` as their product grows — avoiding the pain of syncing data across three extra specialized servers.',
            },
          },
        ],
        exercise: {
          prompt: 'Which PostgreSQL extension turns Postgres into a vector database for AI embeddings and RAG search?',
          options: ['pgvector', 'pg_trgm', 'pg_dump', 'pg_hba'],
          answer: 'pgvector',
          explanation: '`pgvector` adds the `vector` data type and cosine/L2 similarity indexing.',
        },
        toolbox: ['pg_stat_statements', 'pg_trgm', 'pgcrypto', 'PostGIS', 'pgvector'],
      },
    ],
  },
];

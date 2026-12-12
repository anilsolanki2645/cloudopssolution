import type { Chapter } from '../../types/curriculum';

export const postgresPhase3Chapters: Chapter[] = [
  {
    id: 'pg-p3-ch12-window',
    track: 'sql',
    numberLabel: 'Phase 3 · Lesson 12',
    title: 'Window Functions: Rankings & Running Totals',
    tagline: 'Calculate rankings, moving averages, and month-over-month deltas without collapsing rows.',
    summary:
      'Master OVER(), PARTITION BY, ROW_NUMBER, RANK, DENSE_RANK, LAG, LEAD, and running totals on ByteBite dishes and orders.',
    topics: [
      {
        id: 'pg-window-functions',
        title: 'OVER(), PARTITION BY, Rankings & LAG/LEAD',
        subtitle: 'Analytics superpowers without losing individual row detail',
        readTimeMinutes: 11,
        visualId: 'pg-window',
        storyHook:
          'Unlike `GROUP BY` — which squishes 10 orders into 1 summary row — **Window Functions** keep every single row visible while letting each row peek at its neighbors (like “What was the previous order amount?” or “What is this dish’s rank inside its city?”).',
        sections: [
          {
            heading: 'Ranking Ties & Comparing Previous Rows',
            body: [
              'Use **`PARTITION BY city`** to restart the ranking inside each city independently.',
              'Use **`LAG(col)`** to grab the previous row’s value (great for day-over-day growth) and **`LEAD(col)`** to peek at the next row.',
            ],
            codeBlocks: [
              {
                title: 'Rank ByteBite dishes per restaurant + running revenue',
                language: 'sql',
                runnable: true,
                code: `SELECT
    restaurant_id,
    dish_name,
    rating,
    DENSE_RANK() OVER (
        PARTITION BY restaurant_id
        ORDER BY rating DESC
    ) AS city_rank
FROM menu_items;

-- Running revenue by day
SELECT
    order_date,
    daily_revenue,
    SUM(daily_revenue) OVER (ORDER BY order_date) AS running_total,
    LAG(daily_revenue) OVER (ORDER BY order_date) AS prev_day
FROM daily_sales;`,
                explanation:
                  'Notice there is NO `GROUP BY` collapsing rows — every dish keeps its own row while gaining `city_rank`.',
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Two ByteBite dishes tie at #1 with a 4.9 rating. What rank does DENSE_RANK() give the next dish (4.7)?',
          options: ['2', '3', '4', '1'],
          answer: '2',
          explanation: '`DENSE_RANK()` leaves zero gaps after ties (1, 1, 2). `RANK()` skips to 3.',
        },
        toolbox: ['OVER()', 'PARTITION BY', 'ROW_NUMBER', 'RANK', 'DENSE_RANK', 'LAG / LEAD'],
      },
    ],
  },
  {
    id: 'pg-p3-ch13-jsonb',
    track: 'sql',
    numberLabel: 'Phase 3 · Lesson 13',
    title: 'Semi-Structured Data: JSON & JSONB',
    tagline: 'Store flexible toppings, dietary tags, and API payloads inside PostgreSQL with GIN speed.',
    summary:
      'Learn why JSONB beats JSON, how to query nested fields with ->, ->>, @>, and #>>, and how to index JSONB with GIN.',
    topics: [
      {
        id: 'pg-jsonb-operators',
        title: 'JSON vs JSONB, Operators & GIN Indexes',
        subtitle: 'Flexible schema for ByteBite dish options without leaving Postgres',
        readTimeMinutes: 9,
        visualId: 'pg-jsonb',
        storyHook:
          'A pizza has crust size and toppings; a ramen bowl has broth richness and noodle firmness; a smoothie has protein scoops. Creating 60 mostly-NULL columns is messy. **`JSONB`** lets ByteBite store custom dish metadata cleanly — and still query it blazingly fast.',
        sections: [
          {
            heading: 'Always Prefer JSONB Over JSON',
            body: [
              '`JSON` saves raw text (slower to read, preserves whitespace/duplicate keys). **`JSONB`** stores parsed binary JSON — slightly slower to write once, dramatically faster to query, and **supports GIN indexing**.',
            ],
            codeBlocks: [
              {
                title: 'Query and index JSONB metadata in ByteBite',
                language: 'sql',
                code: `-- Fast GIN index for containment (@>) queries
CREATE INDEX idx_menu_meta_gin
ON menu_items USING GIN (meta);

-- Find all vegan dishes with high spice
SELECT dish_name, meta ->> 'spice' AS spice_level
FROM menu_items
WHERE meta @> '{"vegan": true}'
  AND meta ->> 'spice' = 'high';`,
                explanation:
                  '`@>` asks “does this JSONB contain that key/value pair?” and jumps straight into the GIN index.',
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Which operator extracts a JSONB field as plain TEXT instead of wrapped JSONB?',
          options: ['->', '->>', '@>', '::'],
          answer: '->>',
          explanation: '`->` returns JSONB (with quotes around strings), while `->>` returns clean plain `TEXT`.',
        },
        toolbox: ['JSONB', '->', '->>', '@>', '#>>', 'GIN index'],
      },
    ],
  },
  {
    id: 'pg-p3-ch14-views',
    track: 'sql',
    numberLabel: 'Phase 3 · Lesson 14',
    title: 'Views & Materialized Views',
    tagline: 'Save complex SQL queries as virtual tables — or cache them for instant BI dashboards.',
    summary:
      'Know when to use a regular VIEW for real-time freshness vs. a MATERIALIZED VIEW with CONCURRENTLY refresh for fast analytics.',
    topics: [
      {
        id: 'pg-views-materialized',
        title: 'VIEW vs. MATERIALIZED VIEW & Zero-Downtime Refresh',
        subtitle: 'Speeding up ByteBite executive dashboards safely',
        readTimeMinutes: 7,
        visualId: 'pg-views',
        storyHook:
          'ByteBite’s revenue dashboard joins 6 tables and scans 2 million orders. Every time a manager opens the page, the query takes 4 seconds. A **`MATERIALIZED VIEW`** saves the precomputed result on disk so the dashboard loads in 5 milliseconds.',
        sections: [
          {
            heading: 'Refreshing Without Blocking Readers',
            body: [
              'A plain `REFRESH MATERIALIZED VIEW` locks out readers while rebuilding. Add a `UNIQUE` index and use **`REFRESH MATERIALIZED VIEW CONCURRENTLY`** so dashboards keep serving queries smoothly during the refresh.',
            ],
            codeBlocks: [
              {
                title: 'Create and refresh a ByteBite KPI materialized view',
                language: 'sql',
                code: `CREATE MATERIALIZED VIEW mv_daily_city_kpis AS
SELECT
    city,
    DATE_TRUNC('day', created_at) AS order_day,
    COUNT(*) AS orders,
    SUM(total_usd) AS revenue
FROM orders
WHERE status = 'delivered'
GROUP BY city, DATE_TRUNC('day', created_at);

CREATE UNIQUE INDEX idx_mv_city_day
ON mv_daily_city_kpis (city, order_day);

-- Zero-downtime refresh (requires a UNIQUE index)
REFRESH MATERIALIZED VIEW CONCURRENTLY mv_daily_city_kpis;`,
                explanation:
                  'Run the refresh on a cron/scheduler (e.g., every 5 minutes) to balance speed and freshness.',
              },
            ],
          },
        ],
        exercise: {
          prompt: 'What is required before you can run REFRESH MATERIALIZED VIEW CONCURRENTLY?',
          options: [
            'A PRIMARY KEY on the base table',
            'At least one UNIQUE index on the materialized view',
            'A trigger on INSERT',
            'Superuser login',
          ],
          answer: 'At least one UNIQUE index on the materialized view',
          explanation: 'PostgreSQL needs a UNIQUE index to diff old vs. new rows in place without blocking readers.',
        },
        toolbox: ['VIEW', 'MATERIALIZED VIEW', 'REFRESH CONCURRENTLY'],
      },
    ],
  },
  {
    id: 'pg-p3-ch15-fts',
    track: 'sql',
    numberLabel: 'Phase 3 · Lesson 15',
    title: 'Full-Text Search Built Into PostgreSQL',
    tagline: 'Google-style ranked dish search without deploying a separate search cluster.',
    summary:
      'Use tsvector, tsquery, @@, ts_rank, and GIN indexes to search ByteBite menus with linguistic stemming.',
    topics: [
      {
        id: 'pg-full-text-search',
        title: 'tsvector, tsquery, Stemming & Ranking',
        subtitle: 'Why ILIKE breaks down at scale — and how Postgres FTS fixes it',
        readTimeMinutes: 8,
        visualId: 'pg-fts',
        storyHook:
          'When a user types “grilled noodles,” `ILIKE \'%grilled noodles%\'` misses “Spicy Grilled Thai Noodles.” PostgreSQL’s built-in **Full-Text Search** stems words (`grilled → grill`, `noodles → noodl`), ignores filler words (“the”, “and”), and ranks the best matches first!',
        sections: [
          {
            heading: 'Indexing a Generated tsvector Column',
            body: [
              'Store a generated `tsvector` column and put a **GIN index** on it. Searches drop from full table scans to sub-millisecond lookups.',
            ],
            codeBlocks: [
              {
                title: 'Full-text search with relevance ranking',
                language: 'sql',
                code: `ALTER TABLE menu_items
ADD COLUMN search_vec tsvector
GENERATED ALWAYS AS (
    to_tsvector('english', coalesce(dish_name, '') || ' ' || coalesce(description, ''))
) STORED;

CREATE INDEX idx_menu_search_gin ON menu_items USING GIN (search_vec);

SELECT dish_name, ts_rank(search_vec, q) AS score
FROM menu_items, to_tsquery('english', 'grilled & noodles') q
WHERE search_vec @@ q
ORDER BY score DESC;`,
                explanation:
                  'The `@@` operator checks whether the document `tsvector` matches the `tsquery` expression.',
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Which operator matches a tsvector document against a tsquery in PostgreSQL?',
          options: ['LIKE', 'ILIKE', '@@', '~='],
          answer: '@@',
          explanation: '`search_vec @@ to_tsquery(...)` is PostgreSQL’s native Full-Text Search match operator.',
        },
        toolbox: ['tsvector', 'tsquery', '@@', 'ts_rank', 'GIN index'],
      },
    ],
  },
  {
    id: 'pg-p3-ch16-plpgsql',
    track: 'sql',
    numberLabel: 'Phase 3 · Lesson 16',
    title: 'PL/pgSQL: Functions & Stored Procedures',
    tagline: 'Write safe, transactional business logic right inside PostgreSQL.',
    summary:
      'Build reusable functions and procedures with DECLARE, BEGIN/END, IF/ELSE, loops, and EXCEPTION handling.',
    topics: [
      {
        id: 'pg-plpgsql-basics',
        title: 'Functions vs. Procedures & Error Handling',
        subtitle: 'Atomic ByteBite wallet checkout in PL/pgSQL',
        readTimeMinutes: 9,
        visualId: 'pg-plpgsql',
        storyHook:
          'When a user pays with ByteBite wallet credit, you must check their balance, deduct the amount, and mark the order paid **as one indivisible step**. PL/pgSQL lets you run conditional logic right next to the data with zero extra network round-trips.',
        sections: [
          {
            heading: 'Functions vs. Procedures',
            body: [
              '**Functions (`CREATE FUNCTION`)** return a value and can be called inside `SELECT`. **Procedures (`CREATE PROCEDURE`)** are invoked with `CALL` and can manage their own `COMMIT`/`ROLLBACK` transactions.',
            ],
            codeBlocks: [
              {
                title: 'Safe ByteBite wallet charge procedure',
                language: 'sql',
                code: `CREATE OR REPLACE FUNCTION charge_wallet(
    p_customer_id BIGINT,
    p_amount NUMERIC(10, 2)
) RETURNS NUMERIC(10, 2)
LANGUAGE plpgsql AS $$
DECLARE
    v_balance NUMERIC(10, 2);
BEGIN
    SELECT wallet_usd INTO v_balance
    FROM customers
    WHERE customer_id = p_customer_id
    FOR UPDATE;

    IF v_balance < p_amount THEN
        RAISE EXCEPTION 'Insufficient balance: %', v_balance;
    END IF;

    UPDATE customers
    SET wallet_usd = wallet_usd - p_amount
    WHERE customer_id = p_customer_id
    RETURNING wallet_usd INTO v_balance;

    RETURN v_balance;
END;
$$;`,
                explanation:
                  '`FOR UPDATE` locks that customer’s row so two simultaneous taps cannot double-spend the same wallet balance.',
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Which PostgreSQL object can execute COMMIT and ROLLBACK inside its body?',
          options: ['Function', 'Stored Procedure', 'View', 'CTE'],
          answer: 'Stored Procedure',
          explanation: 'Stored procedures (invoked with `CALL`) allow internal transaction control; functions always run inside the caller’s transaction.',
        },
        toolbox: ['PL/pgSQL', 'CREATE FUNCTION', 'CREATE PROCEDURE', 'RAISE EXCEPTION', 'FOR UPDATE'],
      },
    ],
  },
  {
    id: 'pg-p3-ch17-triggers',
    track: 'sql',
    numberLabel: 'Phase 3 · Lesson 17',
    title: 'Triggers & Automatic Audit Trails',
    tagline: 'React automatically to INSERT, UPDATE, or DELETE — even from manual admin edits.',
    summary:
      'Build BEFORE/AFTER row-level triggers using OLD and NEW records to keep unbreakable ByteBite audit logs.',
    topics: [
      {
        id: 'pg-triggers-audit',
        title: 'BEFORE/AFTER Triggers with OLD & NEW',
        subtitle: 'Never lose track of who changed a menu price',
        readTimeMinutes: 8,
        visualId: 'pg-triggers',
        storyHook:
          'A restaurant manager complains: “Our Margherita Pizza was $14 yesterday and $18 today — who changed it?” An **`AFTER UPDATE` trigger** automatically records every price change into `price_audit_log`, no matter which app or script made the edit.',
        sections: [
          {
            heading: 'Trigger Function + Attachment',
            body: [
              'In PostgreSQL, triggers are a two-step pair: (1) create a function returning `TRIGGER`, and (2) attach it to a table with `CREATE TRIGGER ... FOR EACH ROW`.',
              'Inside the function, **`OLD`** holds the row before the change and **`NEW`** holds the row after.',
            ],
            codeBlocks: [
              {
                title: 'Automatic ByteBite price-change audit trigger',
                language: 'sql',
                code: `CREATE OR REPLACE FUNCTION log_price_change()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
    IF OLD.price_usd IS DISTINCT FROM NEW.price_usd THEN
        INSERT INTO price_audit_log (item_id, old_price, new_price, changed_at)
        VALUES (NEW.item_id, OLD.price_usd, NEW.price_usd, NOW());
    END IF;
    RETURN NEW;
END;
$$;

CREATE TRIGGER trg_menu_price_audit
AFTER UPDATE ON menu_items
FOR EACH ROW
EXECUTE FUNCTION log_price_change();`,
                explanation:
                  '`IS DISTINCT FROM` handles `NULL` comparisons safely (unlike `<>`!).',
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Inside an UPDATE row-level trigger, which two special records hold the row before and after the edit?',
          options: ['BEFORE and AFTER', 'OLD and NEW', 'PREV and NEXT', 'SRC and DST'],
          answer: 'OLD and NEW',
          explanation: '`OLD` contains the existing row values; `NEW` contains the updated row values.',
        },
        toolbox: ['BEFORE / AFTER', 'OLD / NEW', 'CREATE TRIGGER', 'FOR EACH ROW', 'Audit log'],
      },
    ],
  },
];

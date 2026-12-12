import type { Chapter } from '../../types/curriculum';

export const postgresPhase3Chapters: Chapter[] = [
  {
    id: 'pg-p3-ch12-window',
    track: 'sql',
    numberLabel: 'Phase 3 · Lesson 12',
    title: 'Window Functions: Rankings & Running Totals',
    tagline: 'Calculate rankings, moving averages, and period-over-period deltas without collapsing rows.',
    summary:
      'Clear definitions, problems, analogies, and real ByteBite SQL for ROW_NUMBER/RANK/DENSE_RANK, LAG/LEAD, and running totals/moving averages.',
    topics: [
      {
        id: 'pg-window-rankings',
        title: 'Ranking Functions: ROW_NUMBER, RANK & DENSE_RANK',
        subtitle: 'Solving top-N per group queries cleanly',
        readTimeMinutes: 9,
        visualId: 'pg-window',
        storyHook:
          'ByteBite’s app wants to show the **top 2 highest-rated dishes inside every restaurant** — while still displaying each dish’s individual name and price.',
        sections: [
          {
            heading: '1. Simple Definition',
            body: [
              'A **Window Function** performs a calculation across a group of related rows **without collapsing them** into one summary row (unlike `GROUP BY`).',
              '`OVER (PARTITION BY restaurant_id ORDER BY rating DESC)` defines the *window*: split rows by restaurant, then rank highest rating first inside each restaurant.',
            ],
          },
          {
            heading: '2. The Problem It Solves (Ties)',
            body: [
              '• **`ROW_NUMBER()`:** Always assigns unique numbers (`1, 2, 3, 4`) — arbitrary tie-break.',
              '• **`RANK()`:** Gives ties the same rank, then **skips** a number (`1, 1, 3, 4`).',
              '• **`DENSE_RANK()`:** Gives ties the same rank with **no gaps** (`1, 1, 2, 3`).',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Real-Life Analogy',
              text: 'Think of Olympic medals: if two runners tie for Gold (`#1`), `RANK()` skips Silver and awards Bronze (`#3`). `DENSE_RANK()` awards Silver (`#2`) to the next runner.',
            },
          },
          {
            heading: '3. Real-World Use Cases',
            body: [
              '• Top-N products/dishes per category or store.',
              '• Deduplicating imported rows (`ROW_NUMBER() = 1` keeping the latest timestamp).',
              '• Leaderboards for drivers, sales reps, or students.',
            ],
          },
          {
            heading: '4. Step-by-Step Example',
            body: ['Wrap window functions in a CTE whenever you need to filter on the rank:'],
            codeBlocks: [
              {
                title: 'Top 2 dishes per ByteBite restaurant',
                language: 'sql',
                runnable: true,
                code: `WITH ranked AS (
    SELECT
        restaurant_id,
        dish_name,
        rating,
        DENSE_RANK() OVER (
            PARTITION BY restaurant_id
            ORDER BY rating DESC
        ) AS rnk
    FROM menu_items
)
SELECT * FROM ranked
WHERE rnk <= 2
ORDER BY restaurant_id, rnk;`,
                explanation: 'SQL evaluates `WHERE` before window functions, so you **cannot** write `WHERE DENSE_RANK() ... <= 2` directly.',
              },
            ],
            callout: {
              type: 'watch-out',
              title: 'Common Beginner Mistake',
              text: 'Putting a window function inside `WHERE` throws an error (`window functions are not allowed in WHERE`). Always wrap it in a CTE or subquery first.',
            },
          },
        ],
        exercise: {
          prompt: 'Two dishes tie at 4.9 stars. What rank does DENSE_RANK() give the next dish (4.7)?',
          options: ['2', '3', '4', '1'],
          answer: '2',
          explanation: '`DENSE_RANK()` never leaves gaps after ties (`1, 1, 2`).',
        },
        toolbox: ['OVER()', 'PARTITION BY', 'ROW_NUMBER', 'RANK', 'DENSE_RANK'],
      },
      {
        id: 'pg-window-lag-lead',
        title: 'LAG, LEAD & Day-Over-Day Growth',
        subtitle: 'Comparing each row with its previous or next neighbor',
        readTimeMinutes: 8,
        storyHook:
          'Finance asks: “Show ByteBite’s daily revenue, **yesterday’s revenue**, and the exact dollar change side by side.”',
        sections: [
          {
            heading: '1. Simple Definition',
            body: [
              '**`LAG(col, n, default)`** looks **`n` rows backward** inside the ordered window.',
              '**`LEAD(col, n, default)`** looks **`n` rows forward** inside the ordered window.',
            ],
          },
          {
            heading: '2. The Problem It Solves',
            body: [
              'Without `LAG()`/`LEAD()`, comparing consecutive rows required a slow, messy **Self-Join** matching `day = prev_day + 1` (which breaks whenever a day is missing!).',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Real-Life Analogy',
              text: 'Standing in a movie ticket line, `LAG()` is asking the person **right behind you** how much they spent; `LEAD()` is asking the person **in front of you**.',
            },
          },
          {
            heading: '3. Real-World Use Cases',
            body: [
              '• Day-over-day / month-over-month revenue growth.',
              '• Measuring minutes between consecutive orders from the same customer.',
              '• Detecting sudden status changes (e.g., `pending → canceled`).',
            ],
          },
          {
            heading: '4. Step-by-Step Example',
            body: ['Compare today’s revenue against yesterday’s revenue:'],
            codeBlocks: [
              {
                title: 'Daily revenue diff with LAG()',
                language: 'sql',
                code: `SELECT
    order_date,
    daily_revenue,
    LAG(daily_revenue, 1, 0) OVER (ORDER BY order_date) AS prev_day,
    daily_revenue - LAG(daily_revenue, 1, 0) OVER (ORDER BY order_date) AS diff_usd
FROM daily_sales
ORDER BY order_date;`,
                expectedOutput: `order_date | daily_revenue | prev_day | diff_usd
-----------+---------------+----------+---------
2026-12-01 |       1200.00 |     0.00 |  1200.00
2026-12-02 |       1450.00 |  1200.00 |   250.00`,
                explanation: 'The optional 3rd argument (`0`) replaces the `NULL` on the very first row.',
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Which function reads a value from the PREVIOUS row in an ordered window?',
          options: ['LAG()', 'LEAD()', 'FIRST_VALUE()', 'NTILE()'],
          answer: 'LAG()',
          explanation: '`LAG()` peeks backward; `LEAD()` peeks forward.',
        },
        toolbox: ['LAG()', 'LEAD()', 'Period-over-period delta'],
      },
      {
        id: 'pg-window-frames',
        title: 'Running Totals & Moving Averages (Window Frames)',
        subtitle: 'Cumulative revenue and 7-day rolling averages with ROWS BETWEEN',
        readTimeMinutes: 8,
        storyHook:
          'Food-delivery sales spike on Fridays and dip on Tuesdays. A **7-day moving average** smooths out weekly swings so leadership sees the real growth curve.',
        sections: [
          {
            heading: '1. Simple Definition',
            body: [
              'A **window frame** (`ROWS BETWEEN start AND end`) specifies *exactly which neighboring rows* are included in `SUM()`, `AVG()`, `MIN()`, or `MAX()` for the current row.',
            ],
          },
          {
            heading: '2. Real-World Use Cases',
            body: [
              '• **Cumulative running total:** `ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW`.',
              '• **7-day moving average:** `ROWS BETWEEN 6 PRECEDING AND CURRENT ROW`.',
              '• **3-day centered smoothing:** `ROWS BETWEEN 1 PRECEDING AND 1 FOLLOWING`.',
            ],
          },
          {
            heading: '3. Step-by-Step Example',
            body: ['Compute both cumulative revenue and a 7-day rolling average in one query:'],
            codeBlocks: [
              {
                title: 'Running total + 7-day rolling average',
                language: 'sql',
                code: `SELECT
    order_date,
    daily_revenue,
    SUM(daily_revenue) OVER (
        ORDER BY order_date
        ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
    ) AS running_total,
    ROUND(AVG(daily_revenue) OVER (
        ORDER BY order_date
        ROWS BETWEEN 6 PRECEDING AND CURRENT ROW
    ), 2) AS avg_7_day
FROM daily_sales;`,
                explanation: 'Always specify `ROWS` (physical rows) instead of default `RANGE` when duplicate dates could exist.',
              },
            ],
            callout: {
              type: 'watch-out',
              title: 'Common Mistake',
              text: 'Omitting `ROWS BETWEEN` defaults to `RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW`, which groups tied dates together and can cause surprising jumps in running totals.',
            },
          },
        ],
        exercise: {
          prompt: 'Which frame averages the current row plus the 6 previous rows (7 days total)?',
          options: [
            'ROWS BETWEEN 6 PRECEDING AND CURRENT ROW',
            'ROWS BETWEEN 6 FOLLOWING AND CURRENT ROW',
            'GROUP BY 7',
            'LIMIT 7',
          ],
          answer: 'ROWS BETWEEN 6 PRECEDING AND CURRENT ROW',
          explanation: '6 preceding rows + 1 current row = 7 rows.',
        },
        toolbox: ['Running total', 'Moving average', 'ROWS BETWEEN', 'UNBOUNDED PRECEDING'],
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
      'Clear definitions, problems, analogies, and real ByteBite SQL for JSON vs JSONB, extraction/containment operators, patching JSONB, and GIN indexes.',
    topics: [
      {
        id: 'pg-jsonb-operators',
        title: 'JSON vs. JSONB & Core Operators (->, ->>, @>, #>>)',
        subtitle: 'Flexible schema for ByteBite dish options without leaving Postgres',
        readTimeMinutes: 8,
        visualId: 'pg-jsonb',
        storyHook:
          'Pizzas have crust types; ramen has broth richness; smoothies have protein scoops. Adding 60 mostly-NULL columns creates a bloated table — **`JSONB`** stores custom metadata cleanly.',
        sections: [
          {
            heading: '1. Simple Definition',
            body: [
              '**`JSON`** stores raw JSON text as typed (slower to read, keeps whitespace).',
              '**`JSONB`** (Binary JSON) stores parsed structured JSON — **faster to query, deduplicates keys, and supports GIN indexes**. Almost always choose `JSONB`!',
            ],
          },
          {
            heading: '2. Operator Cheat Sheet',
            body: [
              '• **`->`** returns the value still wrapped as `JSONB` (`"high"`).',
              '• **`->>`** extracts clean plain **`TEXT`** (`high`).',
              '• **`@>`** checks *containment* (“does this JSONB contain that key/value?”).',
              '• **`#>>`** walks nested paths (`\'{nutrition,cal}\'`) and returns plain `TEXT`.',
            ],
          },
          {
            heading: '3. Step-by-Step Example',
            body: ['Query dietary tags and calories from ByteBite’s `meta` JSONB column:'],
            codeBlocks: [
              {
                title: 'Extract and filter JSONB metadata',
                language: 'sql',
                code: `SELECT
    dish_name,
    meta ->> 'spice' AS spice_level,
    (meta #>> '{nutrition,cal}')::INT AS calories
FROM menu_items
WHERE meta @> '{"vegan": true}';`,
                explanation: 'Cast extracted text with `::INT` before doing math or numeric comparisons.',
              },
            ],
            callout: {
              type: 'watch-out',
              title: 'Common Mistake',
              text: 'Do not shove **every** column into one giant `JSONB` blob! Keep core fields (`order_id`, `customer_id`, `total_usd`, `status`) as real typed columns with constraints.',
            },
          },
        ],
        exercise: {
          prompt: 'Which operator extracts a JSONB field as plain TEXT?',
          options: ['->>', '->', '@>', '::'],
          answer: '->>',
          explanation: '`->` returns JSONB; `->>` returns clean `TEXT`.',
        },
        toolbox: ['JSON vs JSONB', '->', '->>', '@>', '#>>'],
      },
      {
        id: 'pg-jsonb-updating',
        title: 'Updating JSONB Keys & Unnesting Arrays',
        subtitle: 'Patching nested fields and expanding JSON lists into rows',
        readTimeMinutes: 7,
        storyHook:
          'A restaurant marks a dish as `gluten_free: true`. You want to update **just that one key** without accidentally erasing `spice` or `nutrition`!',
        sections: [
          {
            heading: '1. Simple Definition',
            body: [
              '• **`||`** merges new/updated top-level keys into an existing JSONB object.',
              '• **`-`** removes a top-level key.',
              '• **`jsonb_set(col, path, val)`** updates a deeply nested key safely.',
              '• **`jsonb_array_elements_text()`** turns a JSON array (`["spicy","vegan"]`) into normal SQL rows.',
            ],
          },
          {
            heading: '2. Step-by-Step Example',
            body: ['Patch a single key and expand dish tag arrays:'],
            codeBlocks: [
              {
                title: 'Patch JSONB & expand array tags',
                language: 'sql',
                code: `-- Merge a single top-level key
UPDATE menu_items
SET meta = meta || '{"gluten_free": true}'::jsonb
WHERE item_id = 42;

-- Remove an obsolete key
UPDATE menu_items
SET meta = meta - 'old_promo_flag'
WHERE item_id = 42;

-- Expand JSON array into SQL rows
SELECT m.dish_name, tag
FROM menu_items m,
     jsonb_array_elements_text(m.meta -> 'tags') AS tag;`,
                explanation: '`||` keeps every untouched key intact.',
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Which operator merges new top-level keys into an existing JSONB column without erasing others?',
          options: ['||', '+', '&&', '@@'],
          answer: '||',
          explanation: '`meta || \'{"key": "val"}\'::jsonb` patches only the specified keys.',
        },
        toolbox: ['|| merge', '- remove key', 'jsonb_set()', 'jsonb_array_elements_text()'],
      },
      {
        id: 'pg-jsonb-gin-indexing',
        title: 'Indexing JSONB with GIN (Fast Containment Queries)',
        subtitle: 'Searching millions of flexible JSON payloads in milliseconds',
        readTimeMinutes: 6,
        storyHook:
          'Without an index, `WHERE meta @> \'{"vegan": true}\'` scans every single dish in ByteBite. One **GIN index** drops query time from `400 ms` to `< 1 ms`.',
        sections: [
          {
            heading: '1. Simple Definition',
            body: [
              'A **GIN (Generalized Inverted Index)** indexes every key and value inside a JSONB document — like the index at the back of a textbook mapping every keyword to the page numbers where it appears.',
            ],
          },
          {
            heading: '2. Step-by-Step Example',
            body: ['Use `jsonb_path_ops` for smaller, faster indexes when you only filter with `@>`:'],
            codeBlocks: [
              {
                title: 'Compact GIN index on JSONB',
                language: 'sql',
                code: `CREATE INDEX idx_menu_meta_gin
ON menu_items USING GIN (meta jsonb_path_ops);`,
                explanation: 'Note: if you filter by `meta ->> \'spice\' = \'high\'`, add a B-Tree expression index instead of GIN.',
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Which index type accelerates JSONB `@>` containment queries?',
          options: ['GIN', 'Hash', 'Unique', 'BRIN'],
          answer: 'GIN',
          explanation: 'GIN indexes keys/values directly for instant containment lookups.',
        },
        toolbox: ['GIN index', 'jsonb_path_ops', 'Inverted index'],
      },
    ],
  },
  {
    id: 'pg-p3-ch14-views',
    track: 'sql',
    numberLabel: 'Phase 3 · Lesson 14',
    title: 'Views & Materialized Views',
    tagline: 'Save reusable SQL as virtual tables — or cache heavy BI queries on disk.',
    summary:
      'Clear definitions, problems, analogies, and real ByteBite SQL for regular VIEWs, MATERIALIZED VIEWs, and zero-downtime CONCURRENTLY refresh.',
    topics: [
      {
        id: 'pg-views-regular',
        title: 'Regular Views: Abstraction & Security Barriers',
        subtitle: 'Reusing complex SQL and hiding private PII columns cleanly',
        readTimeMinutes: 7,
        storyHook:
          'ByteBite analysts need order revenue stats — **without seeing customer emails or phone numbers**. Granting access to a `VIEW` hides private fields automatically.',
        sections: [
          {
            heading: '1. Simple Definition',
            body: [
              'A **regular `VIEW`** is a saved SQL query that behaves like a read-only virtual table. It stores **no rows of its own** — every time you query it, PostgreSQL runs the saved SQL live.',
            ],
          },
          {
            heading: '2. Real-World Use Cases',
            body: [
              '• **Security:** Exposing non-sensitive columns while blocking access to PII.',
              '• **Clean reuse:** Saving a complicated 4-table join so 10 dashboards share one definition.',
            ],
          },
          {
            heading: '3. Step-by-Step Example',
            body: ['Create a clean analyst view without customer contact details:'],
            codeBlocks: [
              {
                title: 'Create a reusable safe view',
                language: 'sql',
                code: `CREATE OR REPLACE VIEW v_public_order_summary AS
SELECT
    order_id,
    city,
    status,
    total_usd,
    created_at
FROM orders
WHERE status <> 'canceled';`,
                explanation: 'In PostgreSQL 15+, add `WITH (security_invoker = true)` so caller permissions and RLS apply.',
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Does a regular VIEW store a duplicated copy of the rows on disk?',
          options: ['No, it stores only the query definition', 'Yes, copied nightly', 'Yes, zipped', 'Only for JOINs'],
          answer: 'No, it stores only the query definition',
          explanation: 'Regular views execute live against underlying tables on every read.',
        },
        toolbox: ['CREATE VIEW', 'PII masking', 'security_invoker'],
      },
      {
        id: 'pg-views-materialized',
        title: 'Materialized Views for Instant BI Dashboards',
        subtitle: 'Caching heavy aggregations on disk for 5 ms dashboard loads',
        readTimeMinutes: 7,
        visualId: 'pg-views',
        storyHook:
          'ByteBite’s CEO dashboard re-aggregates 5 million rows on every page reload (4 seconds each time). A **`MATERIALIZED VIEW`** saves the answer on disk so it loads in `5 ms`.',
        sections: [
          {
            heading: '1. Simple Definition',
            body: [
              'A **`MATERIALIZED VIEW`** stores the **actual query result rows on disk** like a physical snapshot table — and you can even add B-Tree indexes on top of it.',
              'Tradeoff: reads are blazingly fast, but data reflects the last time you ran `REFRESH`.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Real-Life Analogy',
              text: 'A regular `VIEW` is calling the chef to count eggs every single time you ask. A `MATERIALIZED VIEW` is writing the count on a **whiteboard** and updating the whiteboard every 10 minutes.',
            },
          },
          {
            heading: '2. Step-by-Step Example',
            body: ['Create an indexed daily KPI snapshot:'],
            codeBlocks: [
              {
                title: 'Indexed Materialized View',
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
ON mv_daily_city_kpis (city, order_day);`,
                explanation: 'Now dashboards read a few thousand tiny summary rows instead of millions of raw orders.',
              },
            ],
          },
        ],
        exercise: {
          prompt: 'When is a MATERIALIZED VIEW better than a regular VIEW?',
          options: [
            'Heavy queries read frequently where slight staleness is acceptable',
            'When you need real-time millisecond accuracy on every write',
            'When storing passwords',
            'Never',
          ],
          answer: 'Heavy queries read frequently where slight staleness is acceptable',
          explanation: 'Caching precomputed rows trades instant read speed for scheduled freshness.',
        },
        toolbox: ['MATERIALIZED VIEW', 'Snapshot caching', 'Whiteboard analogy'],
      },
      {
        id: 'pg-views-refresh-concurrently',
        title: 'Zero-Downtime Refresh: CONCURRENTLY',
        subtitle: 'Updating cached snapshots without blocking dashboard readers',
        readTimeMinutes: 5,
        storyHook:
          'A plain `REFRESH MATERIALIZED VIEW` locks out **every reader** until the rebuild finishes. Adding one keyword (`CONCURRENTLY`) keeps dashboards live during the refresh.',
        sections: [
          {
            heading: '1. Simple Definition & Requirement',
            body: [
              '**`REFRESH MATERIALIZED VIEW CONCURRENTLY`** computes the new snapshot and updates only changed rows **without blocking `SELECT` queries**. It requires at least one **`UNIQUE` index** on the view.',
            ],
          },
          {
            heading: '2. Step-by-Step Example',
            body: ['Refresh safely while dashboards keep reading:'],
            codeBlocks: [
              {
                title: 'Non-blocking refresh command',
                language: 'sql',
                code: `REFRESH MATERIALIZED VIEW CONCURRENTLY mv_daily_city_kpis;`,
                explanation: 'Trigger this on a schedule via cron, Airflow, or `pg_cron`.',
              },
            ],
          },
        ],
        exercise: {
          prompt: 'What is required to run REFRESH MATERIALIZED VIEW CONCURRENTLY?',
          options: ['A UNIQUE index on the materialized view', 'Disabling WAL', 'A trigger', 'Superuser role'],
          answer: 'A UNIQUE index on the materialized view',
          explanation: 'PostgreSQL needs a unique key to diff old vs. new rows safely without locking readers.',
        },
        toolbox: ['REFRESH CONCURRENTLY', 'Non-blocking refresh'],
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
      'Clear definitions, problems, analogies, and real ByteBite SQL for tsvector, tsquery, websearch_to_tsquery, ts_rank, weights, and GIN indexes.',
    topics: [
      {
        id: 'pg-full-text-search',
        title: 'tsvector, tsquery & Linguistic Stemming',
        subtitle: 'Why ILIKE misses real user searches — and how Postgres FTS solves it',
        readTimeMinutes: 7,
        visualId: 'pg-fts',
        storyHook:
          'A hungry user types “grilled noodles.” `ILIKE \'%grilled noodles%\'` completely misses **“Spicy Grilled Thai Noodles.”**',
        sections: [
          {
            heading: '1. Simple Definition & The Problem It Solves',
            body: [
              'Standard `ILIKE \'%grilled noodles%\'` only matches the exact substring in the exact order typed — so it misses **“Spicy Grilled Thai Noodles”** and cannot understand plurals or word endings like *grilling* vs. *grilled*. PostgreSQL’s built-in **Full-Text Search (FTS)** solves this with real linguistic parsing.',
              '• **`tsvector`:** Converts text into sorted root tokens (*stemming*: `grilled → grill`, `noodles → noodl`) and strips noise words like “the” or “and.”',
              '• **`tsquery`:** Represents the user’s search expression with boolean operators (`&` AND, `|` OR, `!` NOT).',
              '• **`@@`:** The match operator that returns `TRUE` when a `tsvector` satisfies a `tsquery`.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Real-Life Analogy',
              text: '`ILIKE` is like reading an entire cookbook cover-to-cover looking for an exact phrase. `tsvector` is the **back-of-the-book index** that maps root words like “grill” and “noodl” directly to every matching dish page.',
            },
          },
          {
            heading: '2. Step-by-Step Example: Safe User Search',
            body: [
              'Always parse raw user input with **`websearch_to_tsquery()`** instead of `to_tsquery()`. It understands quoted phrases, `or`, and `-exclude` flags — and never throws syntax errors on messy punctuation:',
            ],
            codeBlocks: [
              {
                title: 'Safe Google-style dish search',
                language: 'sql',
                code: `SELECT dish_name, price_usd
FROM menu_items
WHERE to_tsvector('english', dish_name || ' ' || description)
      @@ websearch_to_tsquery('english', 'grilled noodles -pork');`,
                explanation:
                  'Matches any dish whose stemmed tokens contain both `grill` and `noodl` while excluding any row mentioning `pork`.',
              },
            ],
          },
          {
            heading: '3. ILIKE vs. Full-Text Search',
            body: [
              'Pick the right tool based on what the search box expects — exact code/SKU fragments or natural-language food queries:',
            ],
            tablePreview: {
              title: 'Comparing Search Approaches on ByteBite',
              columns: ['Capability', 'ILIKE', 'Full-Text Search (tsvector)'],
              rows: [
                ['Word stemming (grilled / grill)', 'No', 'Yes'],
                ['Words in any order', 'No', 'Yes'],
                ['Exclude words (-pork)', 'Manual NOT ILIKE', 'Built into websearch_to_tsquery'],
                ['Handles NULL cleanly?', 'Watch concatenation', 'Use coalesce(description, \'\')'],
              ],
              caption: 'Always wrap nullable columns in `coalesce(col, \'\')` before concatenating them into `to_tsvector()`.',
            },
            callout: {
              type: 'watch-out',
              title: 'NULL Concatenation Wipes Out the Whole Vector',
              text: 'In SQL, `\'Spicy Ramen\' || \' \' || NULL` evaluates to **`NULL`**, silently hiding any dish without a description from search results! Wrap optional text columns with `coalesce(description, \'\')`.',
            },
          },
        ],
        exercise: {
          prompt: 'Which operator checks whether a tsvector document matches a tsquery?',
          options: ['@@', 'LIKE', '~=', '&&'],
          answer: '@@',
          explanation: '`document_tsvector @@ query_tsquery` returns TRUE on match.',
        },
        toolbox: ['tsvector', 'tsquery', '@@', 'websearch_to_tsquery', 'Stemming'],
      },
      {
        id: 'pg-fts-ranking',
        title: 'Relevance Ranking with ts_rank & Weights',
        subtitle: 'Putting dish title matches above casual description mentions',
        readTimeMinutes: 6,
        storyHook:
          'A dish named **“Spicy Ramen”** should appear *above* a mild salad whose description casually mentions “pairs well with spicy ramen.”',
        sections: [
          {
            heading: '1. Simple Definition & The Problem It Solves',
            body: [
              'Finding matching dishes is only half of good search — **ordering them by relevance** is what makes ByteBite feel smart. Without ranking, a mild cucumber salad whose description casually mentions “pairs well with spicy ramen” can appear above the actual **“Spicy Ramen”** entrée.',
              '**`setweight()`** tags each field by importance from **`A` (highest)** down to **`D` (lowest)**. **`ts_rank()`** then calculates a numeric score based on how often terms match and how heavily those columns are weighted.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Real-Life Analogy',
              text: 'Think of `setweight()` like newspaper formatting: a word in the **headline (`A`)** matters far more than a passing mention in the **caption (`B`)** or a **footnote (`D`)**.',
            },
          },
          {
            heading: '2. Step-by-Step Example: Weighted Ranking',
            body: [
              'Combine a weight-`A` vector for `dish_name` with a weight-`B` vector for `description`, then sort descending by `relevance`:',
            ],
            codeBlocks: [
              {
                title: 'Weighted relevance ranking',
                language: 'sql',
                code: `WITH search AS (
    SELECT websearch_to_tsquery('english', 'spicy ramen') AS q
)
SELECT
    dish_name,
    ts_rank(
        setweight(to_tsvector('english', dish_name), 'A') ||
        setweight(to_tsvector('english', coalesce(description, '')), 'B'),
        search.q
    ) AS relevance
FROM menu_items, search
WHERE (
    setweight(to_tsvector('english', dish_name), 'A') ||
    setweight(to_tsvector('english', coalesce(description, '')), 'B')
) @@ search.q
ORDER BY relevance DESC
LIMIT 10;`,
                explanation: 'Filtering with `@@` first guarantees PostgreSQL only scores matching rows instead of ranking the entire menu.',
              },
            ],
          },
          {
            heading: '3. Practical Weight Guidelines',
            body: [
              'Use `ts_rank_cd()` instead of `ts_rank()` if you also want **word proximity** (words appearing right next to each other) to boost the score even higher.',
            ],
            tablePreview: {
              title: 'Recommended ByteBite Search Weights',
              columns: ['Weight', 'Column', 'Default Multiplier'],
              rows: [
                ['A (Highest)', 'dish_name', '1.0'],
                ['B', 'cuisine / category tags', '0.4'],
                ['C', 'description', '0.2'],
                ['D (Lowest)', 'restaurant notes / extras', '0.1'],
              ],
              caption: 'You can even pass a custom array to `ts_rank(\'{0.1, 0.2, 0.5, 1.0}\', vec, q)` if default weights need tuning.',
            },
            callout: {
              type: 'watch-out',
              title: 'Don’t Forget the WHERE Clause',
              text: 'If you put `ts_rank()` in `SELECT` and `ORDER BY` **without** filtering via `WHERE search_vec @@ q`, PostgreSQL ranks non-matching rows with score `0` and returns random irrelevant dishes in your top 10!',
            },
          },
        ],
        exercise: {
          prompt: 'Which weight gives the HIGHEST relevance score in setweight()?',
          options: ['A', 'B', 'C', 'D'],
          answer: 'A',
          explanation: '`A` is the highest weight, `D` is the lowest.',
        },
        toolbox: ['ts_rank()', 'setweight()', 'Weights A–D'],
      },
      {
        id: 'pg-fts-gin-generated',
        title: 'Fast Search with Generated Columns & GIN Indexes',
        subtitle: 'Making full-text search sub-millisecond in production',
        readTimeMinutes: 6,
        storyHook:
          'Re-computing `to_tsvector()` on 500,000 dishes on every keystroke is slow. Saving it as a **generated column + GIN index** makes searches instant.',
        sections: [
          {
            heading: '1. Simple Definition',
            body: [
              'A **`GENERATED ALWAYS AS (...) STORED`** column updates itself automatically whenever `dish_name` or `description` changes — zero manual triggers needed!',
            ],
          },
          {
            heading: '2. Step-by-Step Example',
            body: ['Add the stored vector column and index it with GIN:'],
            codeBlocks: [
              {
                title: 'Auto-synced tsvector + GIN index',
                language: 'sql',
                code: `ALTER TABLE menu_items
ADD COLUMN search_vec tsvector
GENERATED ALWAYS AS (
    to_tsvector('english', coalesce(dish_name, '') || ' ' || coalesce(description, ''))
) STORED;

CREATE INDEX idx_menu_search_gin
ON menu_items USING GIN (search_vec);`,
                explanation: 'Queries matching `WHERE search_vec @@ q` jump straight into the GIN index.',
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Which index type accelerates PostgreSQL tsvector searches?',
          options: ['GIN', 'B-Tree', 'Hash', 'Unique'],
          answer: 'GIN',
          explanation: 'GIN maps every normalized word token to its matching rows.',
        },
        toolbox: ['GENERATED ALWAYS ... STORED', 'GIN index'],
      },
    ],
  },
  {
    id: 'pg-p3-ch16-plpgsql',
    track: 'sql',
    numberLabel: 'Phase 3 · Lesson 16',
    title: 'PL/pgSQL: Functions & Stored Procedures',
    tagline: 'Run safe, atomic business logic right next to your data.',
    summary:
      'Clear definitions, problems, analogies, and real ByteBite SQL for PL/pgSQL functions, stored procedures, FOR UPDATE row locks, and EXCEPTION handling.',
    topics: [
      {
        id: 'pg-plpgsql-basics',
        title: 'Writing Functions with DECLARE, BEGIN & IF/ELSE',
        subtitle: 'Atomic ByteBite wallet checkout inside PostgreSQL',
        readTimeMinutes: 8,
        visualId: 'pg-plpgsql',
        storyHook:
          'Checking a balance in Python, then sending a second `UPDATE` query, lets two simultaneous taps **double-spend the same $20**! Running the check + deduct inside one PL/pgSQL function fixes it.',
        sections: [
          {
            heading: '1. Simple Definition',
            body: [
              '**`PL/pgSQL`** is PostgreSQL’s built-in procedural language adding **variables (`DECLARE`), `IF/ELSE`, loops, and error handling (`EXCEPTION`)** right next to SQL.',
            ],
          },
          {
            heading: '2. Step-by-Step Example',
            body: ['Lock the row with `FOR UPDATE`, verify balance, and deduct atomically:'],
            codeBlocks: [
              {
                title: 'Safe ByteBite wallet charge function',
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
                explanation: '`FOR UPDATE` locks just that single customer row until `COMMIT` or `ROLLBACK`.',
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Why does `SELECT ... FOR UPDATE` stop wallet double-spending?',
          options: [
            'It locks the customer row until the transaction finishes so concurrent requests wait',
            'It deletes the row',
            'It turns off constraints',
            'It creates a CSV backup',
          ],
          answer: 'It locks the customer row until the transaction finishes so concurrent requests wait',
          explanation: 'Row locking serializes simultaneous updates on the exact same balance.',
        },
        toolbox: ['PL/pgSQL', 'DECLARE / BEGIN / END', 'IF / ELSE', 'FOR UPDATE'],
      },
      {
        id: 'pg-plpgsql-procedures',
        title: 'Functions vs. Stored Procedures (CALL & Commits)',
        subtitle: 'Returning values vs. managing multi-batch COMMITs',
        readTimeMinutes: 6,
        storyHook:
          'You need a nightly cleanup job that deletes 1 million old ByteBite sessions in safe batches, committing after each batch. Only a **Stored Procedure** can `COMMIT` mid-execution.',
        sections: [
          {
            heading: '1. Simple Definition & The Problem It Solves',
            body: [
              'A regular PostgreSQL **function** (`SELECT fn()`) always runs inside the caller’s single transaction — meaning it **cannot** run `COMMIT` or `ROLLBACK`. If a nightly job tries to delete 1 million expired ByteBite sessions in one shot, it locks huge batches of rows and bloats WAL logs.',
              '• **Function (`SELECT fn()`):** Returns a scalar value or table; usable inside SQL expressions; **cannot** manage transactions.',
              '• **Stored Procedure (`CALL proc()`):** Designed for multi-step workflows and batch maintenance; **can** execute `COMMIT` and `ROLLBACK` mid-body.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Real-Life Analogy',
              text: 'A function is a **calculator button** you press to get an immediate answer back. A stored procedure is a **nightly janitor checklist** that cleans one hallway, locks the door, signs off (`COMMIT`), and then moves to the next hallway.',
            },
          },
          {
            heading: '2. Step-by-Step Example: Batch Cleanup Procedure',
            body: [
              'Delete old ByteBite sessions in safe chunks of 10,000 rows, committing after each batch so locks release quickly:',
            ],
            codeBlocks: [
              {
                title: 'Stored procedure with internal COMMIT loop',
                language: 'sql',
                code: `CREATE OR REPLACE PROCEDURE prune_old_sessions(p_batch_size INT DEFAULT 10000)
LANGUAGE plpgsql AS $$
DECLARE
    v_deleted INT;
BEGIN
    LOOP
        DELETE FROM user_sessions
        WHERE session_id IN (
            SELECT session_id FROM user_sessions
            WHERE expires_at < NOW() - INTERVAL '30 days'
            LIMIT p_batch_size
        );
        GET DIAGNOSTICS v_deleted = ROW_COUNT;
        COMMIT;
        EXIT WHEN v_deleted = 0;
    END LOOP;
END;
$$;

CALL prune_old_sessions(10000);`,
                explanation: '`GET DIAGNOSTICS ... ROW_COUNT` checks how many rows were removed so the loop stops cleanly when done.',
              },
            ],
          },
          {
            heading: '3. Function vs. Stored Procedure Summary',
            body: [
              'Choose the simplest option that fits your job: functions for returning computed data or enforcing atomic single-transaction logic; procedures for chunked admin jobs.',
            ],
            tablePreview: {
              title: 'Key Differences in PostgreSQL',
              columns: ['Feature', 'Function', 'Stored Procedure'],
              rows: [
                ['How to run it', 'SELECT my_fn()', 'CALL my_proc()'],
                ['Use inside WHERE / SELECT', 'Yes', 'No'],
                ['Returns a result table', 'Yes (RETURNS TABLE)', 'INOUT params only'],
                ['COMMIT / ROLLBACK inside body', 'Not allowed', 'Allowed'],
              ],
              caption: 'Never call a procedure inside an explicit `BEGIN ... END` block if the procedure executes `COMMIT`.',
            },
            callout: {
              type: 'watch-out',
              title: 'Cannot Commit Inside a Caller Transaction',
              text: 'If you run `BEGIN; CALL prune_old_sessions();`, PostgreSQL raises **`invalid transaction termination`**. Run procedures that commit directly at the top level outside a manual transaction block.',
            },
          },
        ],
        exercise: {
          prompt: 'Which object allows COMMIT and ROLLBACK inside its body?',
          options: ['Stored Procedure', 'Function', 'View', 'CTE'],
          answer: 'Stored Procedure',
          explanation: 'Procedures invoked via `CALL` support explicit transaction control.',
        },
        toolbox: ['CREATE PROCEDURE', 'CALL', 'Batch COMMIT'],
      },
      {
        id: 'pg-plpgsql-exceptions',
        title: 'Safe Error Handling with EXCEPTION Blocks',
        subtitle: 'Handling duplicate errors gracefully without crashing the whole batch',
        readTimeMinutes: 6,
        storyHook:
          'Importing 10,000 promo codes shouldn’t crash on row #9,999 just because one coupon already exists.',
        sections: [
          {
            heading: '1. Simple Definition',
            body: [
              'An **`EXCEPTION WHEN ...`** block works like `try / catch` — catching specific PostgreSQL errors (like `unique_violation`) so your code can log and recover cleanly.',
            ],
          },
          {
            heading: '2. Step-by-Step Example',
            body: ['Catch `unique_violation` cleanly — and remember `ON CONFLICT` is faster for tight loops:'],
            codeBlocks: [
              {
                title: 'Catch specific error name',
                language: 'sql',
                code: `BEGIN
    INSERT INTO coupons (code, discount_pct) VALUES ('SAVE20', 20);
EXCEPTION
    WHEN unique_violation THEN
        RAISE NOTICE 'Coupon SAVE20 already exists — skipping.';
END;`,
                explanation: 'Avoid broad `WHEN OTHERS` blocks that silently hide unexpected bugs.',
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Which approach is faster than catching unique_violation in a tight 1-million-row insert loop?',
          options: ['INSERT ... ON CONFLICT', 'DROP INDEX', 'TRUNCATE', 'CURSOR'],
          answer: 'INSERT ... ON CONFLICT',
          explanation: 'Every `EXCEPTION` block creates an internal subtransaction; `ON CONFLICT` avoids that overhead.',
        },
        toolbox: ['EXCEPTION WHEN', 'unique_violation', 'RAISE NOTICE'],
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
      'Clear definitions, problems, analogies, and real ByteBite SQL for AFTER audit triggers, BEFORE updated_at triggers, and avoiding hidden trigger pitfalls.',
    topics: [
      {
        id: 'pg-triggers-audit',
        title: 'AFTER Triggers & Automatic Audit Logs',
        subtitle: 'Never lose track of who changed a ByteBite menu price',
        readTimeMinutes: 8,
        visualId: 'pg-triggers',
        storyHook:
          'A restaurant asks: “Our pizza jumped from $14 to $18 yesterday — who changed it?” An **`AFTER UPDATE` trigger** writes an audit record automatically regardless of which app made the edit.',
        sections: [
          {
            heading: '1. Simple Definition',
            body: [
              'A **trigger** is a function PostgreSQL runs **automatically** whenever an `INSERT`, `UPDATE`, or `DELETE` happens on a table.',
              'Inside a row-level trigger, **`OLD`** holds the row *before* the edit, and **`NEW`** holds the row *after*.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Real-Life Analogy',
              text: 'A trigger is like a **security camera above the cash register**: it records every change automatically, no matter who opens the drawer.',
            },
          },
          {
            heading: '2. Step-by-Step Example',
            body: ['Two steps: (1) create trigger function, (2) attach trigger with a `WHEN` filter so it runs only when the price actually changes:'],
            codeBlocks: [
              {
                title: 'Automatic price-change audit trigger',
                language: 'sql',
                code: `CREATE OR REPLACE FUNCTION log_price_change()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
    INSERT INTO price_audit_log (item_id, old_price, new_price, changed_at)
    VALUES (NEW.item_id, OLD.price_usd, NEW.price_usd, NOW());
    RETURN NEW;
END;
$$;

CREATE TRIGGER trg_menu_price_audit
AFTER UPDATE OF price_usd ON menu_items
FOR EACH ROW
WHEN (OLD.price_usd IS DISTINCT FROM NEW.price_usd)
EXECUTE FUNCTION log_price_change();`,
                explanation: '`IS DISTINCT FROM` handles `NULL` values safely.',
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Which two special records hold the row before and after an UPDATE inside a trigger?',
          options: ['OLD and NEW', 'BEFORE and AFTER', 'SRC and DST', 'PREV and NEXT'],
          answer: 'OLD and NEW',
          explanation: '`OLD` is the previous row; `NEW` is the updated row.',
        },
        toolbox: ['AFTER UPDATE', 'OLD / NEW', 'WHEN clause', 'Audit logs'],
      },
      {
        id: 'pg-triggers-before',
        title: 'BEFORE Triggers: Auto-Updating updated_at Timestamps',
        subtitle: 'Modifying incoming rows before they hit disk',
        readTimeMinutes: 6,
        storyHook:
          'Stop hoping every developer remembers `SET updated_at = NOW()` on every `UPDATE`. A 5-line **`BEFORE UPDATE` trigger** stamps it reliably every time.',
        sections: [
          {
            heading: '1. Simple Definition & The Problem It Solves',
            body: [
              'Relying on every backend microservice or manual admin query to remember `SET updated_at = NOW()` guarantees stale timestamps sooner or later. Once one service forgets, caching, incremental ETL syncs, and support debugging all break.',
              'A **`BEFORE`** trigger fires *before* PostgreSQL writes the row to disk. That makes it the only timing that can **safely modify `NEW` column values** (normalize emails, stamp `updated_at`, calculate derived fields) or even cancel the write entirely by returning `NULL`.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Real-Life Analogy',
              text: 'A `BEFORE` trigger is like a **quality-control clerk stamping the date on a form** *before* it gets filed in the cabinet. An `AFTER` trigger only gets to read a photocopy after the folder is already closed.',
            },
          },
          {
            heading: '2. Step-by-Step Example: Auto-Updating updated_at',
            body: [
              'Write one reusable `touch_updated_at()` function and attach it to any ByteBite table that has an `updated_at` column:',
            ],
            codeBlocks: [
              {
                title: 'Reusable BEFORE UPDATE timestamp trigger',
                language: 'sql',
                code: `CREATE OR REPLACE FUNCTION touch_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
    NEW.updated_at := NOW();
    RETURN NEW;
END;
$$;

CREATE TRIGGER trg_orders_touch
BEFORE UPDATE ON orders
FOR EACH ROW
EXECUTE FUNCTION touch_updated_at();`,
                explanation: 'Notice `RETURN NEW;` — forgetting to return `NEW` inside a `BEFORE` trigger silently cancels every update!',
              },
            ],
          },
          {
            heading: '3. BEFORE vs. AFTER Triggers',
            body: [
              'Use `BEFORE` triggers when shaping the incoming row itself, and `AFTER` triggers when logging side effects to *other* tables (like audit logs) once the write is guaranteed valid.',
            ],
            tablePreview: {
              title: 'Choosing Trigger Timing',
              columns: ['Need', 'Use BEFORE', 'Use AFTER'],
              rows: [
                ['Modify NEW.column before save', 'Yes', 'No (ignored)'],
                ['Cancel the row operation', 'Yes (RETURN NULL)', 'No'],
                ['Write to an audit log table', 'Risky if later check fails', 'Yes (recommended)'],
                ['Know final DB-generated values', 'May be incomplete', 'Yes'],
              ],
              caption: 'Also note: `clock_timestamp()` gives the exact wall-clock instant; `NOW()` stays fixed for the whole transaction.',
            },
            callout: {
              type: 'watch-out',
              title: 'Always Return NEW in BEFORE Triggers',
              text: 'If a `BEFORE INSERT` or `BEFORE UPDATE` row trigger falls off the end or returns `NULL`, PostgreSQL **silently skips that row** without throwing an error — a classic headache to debug.',
            },
          },
        ],
        exercise: {
          prompt: 'Which trigger timing lets you modify `NEW.updated_at` before the row is saved?',
          options: ['BEFORE UPDATE', 'AFTER UPDATE', 'AFTER DELETE', 'ON SELECT'],
          answer: 'BEFORE UPDATE',
          explanation: 'By `AFTER UPDATE`, the row has already been written.',
        },
        toolbox: ['BEFORE UPDATE', 'Auto updated_at', 'Modifying NEW'],
      },
      {
        id: 'pg-triggers-pitfalls',
        title: 'Trigger Best Practices & Avoiding Hidden Loops',
        subtitle: 'Keeping triggers fast, safe, and easy to debug',
        readTimeMinutes: 5,
        storyHook:
          'A trigger on Table A updates Table B, whose trigger updates Table A — boom, infinite loop! Three simple rules keep triggers healthy in production.',
        sections: [
          {
            heading: '1. Why Triggers Can Surprise Production Teams',
            body: [
              'Triggers are powerful precisely because they run invisibly behind every `INSERT`, `UPDATE`, or `DELETE`. That same invisibility makes them dangerous when misused: a slow trigger slows down *every* write on that table, and two tables whose triggers update each other create an **infinite recursion loop** until PostgreSQL aborts with a stack-depth error.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Never Call External APIs Inside a Trigger',
              text: 'Sending an HTTP webhook or email inside a trigger holds database locks during slow network calls — and if the transaction later rolls back, **you cannot un-send the email!** Always write an event row to an outbox table instead.',
            },
          },
          {
            heading: '2. Safe Pattern: The Outbox Table + Guarded WHEN Clause',
            body: [
              'Instead of sending a ByteBite “order delivered” push notification directly from SQL, insert a tiny event row inside the same atomic transaction. A separate worker polls or listens to send it safely:',
            ],
            codeBlocks: [
              {
                title: 'Fast, rollback-safe outbox trigger',
                language: 'sql',
                code: `CREATE OR REPLACE FUNCTION enqueue_delivery_event()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
    INSERT INTO outbox_events (event_type, order_id)
    VALUES ('order_delivered', NEW.order_id);
    RETURN NEW;
END;
$$;

CREATE TRIGGER trg_orders_delivered_outbox
AFTER UPDATE OF status ON orders
FOR EACH ROW
WHEN (OLD.status IS DISTINCT FROM NEW.status AND NEW.status = 'delivered')
EXECUTE FUNCTION enqueue_delivery_event();`,
                explanation: 'The `WHEN` clause ensures the trigger only fires when `status` genuinely transitions to `delivered`.',
              },
            ],
          },
          {
            heading: '3. Three Golden Rules Checklist',
            body: [
              'Keep these guardrails on every ByteBite code review involving triggers so teammates are never blindsided by hidden database behavior:',
            ],
            tablePreview: {
              title: 'Production Trigger Health Rules',
              columns: ['Rule', 'What to Do Instead of the Risky Pattern'],
              rows: [
                ['Keep them tiny & fast', 'Move heavy joins/reports to background jobs or materialized views'],
                ['Prevent recursion', 'Use `WHEN (OLD.col IS DISTINCT FROM NEW.col)` or `pg_trigger_depth()`'],
                ['Stay discoverable', 'Run `\\d orders` in `psql` to review all active triggers before migrations'],
              ],
              caption: 'If a trigger only needs to inspect rows once per bulk statement, consider `FOR EACH STATEMENT` with transition tables.',
            },
          },
        ],
        exercise: {
          prompt: 'Why should you avoid calling an external email API directly inside a PostgreSQL trigger?',
          options: [
            'Slow network calls hold locks and cannot be rolled back on failure',
            'PostgreSQL blocks the word email',
            'Emails require BIGINT',
            'Triggers cannot run on weekdays',
          ],
          answer: 'Slow network calls hold locks and cannot be rolled back on failure',
          explanation: 'Use the **outbox pattern**: insert an event row and let a background worker send the email.',
        },
        toolbox: ['Outbox pattern', 'Trigger safety', 'Avoid recursion'],
      },
    ],
  },
];

import type { Chapter } from '../../types/curriculum';

export const sqlServerPart2Chapters: Chapter[] = [
  {
    id: 'mssql-ch7-window-views',
    track: 'sqlserver',
    numberLabel: 'Phase 3 · Lesson 7',
    title: 'Window Functions & Indexed Views',
    tagline: 'Rank ByteBite orders, compute rolling totals, and materialize hot dashboards directly in the SQL Server storage engine.',
    summary:
      'Master T-SQL window functions (ROW_NUMBER, RANK, DENSE_RANK, NTILE, LAG/LEAD, ROWS BETWEEN frames) and learn how Indexed Views with WITH SCHEMABINDING turn expensive aggregations into near-instant clustered index seeks.',
    topics: [
      {
        id: 'mssql-window-rankings',
        title: 'Ranking Window Functions: ROW_NUMBER, RANK, DENSE_RANK & NTILE',
        subtitle: 'Assign podium ranks and percentile buckets per restaurant without collapsing rows',
        readTimeMinutes: 9,
        storyHook:
          'ByteBite operations wants the **top 2 highest-value delivered orders per restaurant** alongside the customer ID and timestamp. A plain `GROUP BY restaurant_id` collapses those rows and hides the winning order details. T-SQL **window ranking functions** keep every row intact while stamping a rank inside each restaurant bucket.',
        sections: [
          {
            heading: '1. How OVER (PARTITION BY ... ORDER BY ...) Works in T-SQL',
            body: [
              'Window functions execute near the end of logical query processing — after `FROM`, `WHERE`, `GROUP BY`, and `HAVING`, and right before `DISTINCT` and `ORDER BY`. Because they operate on the post-filter result set without grouping rows together, you can inspect individual `order_id` values right beside restaurant-level ranks.',
              'The `PARTITION BY` clause splits the result set into independent buckets (such as `restaurant_id`). If you omit `PARTITION BY`, SQL Server treats the entire query output as one giant partition. You cannot filter directly on a window function inside `WHERE`; wrap the query in a CTE and filter on the alias in the outer `SELECT`.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Think Like a Scorekeeper, Not a Folder',
              text: '`GROUP BY` folds twenty receipts into one summary line. `OVER (PARTITION BY ...)` keeps all twenty receipts spread out on the table and writes a rank sticker in the top corner of each one.',
            },
          },
          {
            heading: '2. Comparing Tie Behavior Across All Four Rankers',
            body: [
              'When two orders at Curry Cloud tie at `$54.50`, each ranking function handles the tie differently. Choosing the wrong one silently drops valid winners or skews loyalty-tier payouts. `NTILE(n)` is especially handy for bucketing customers or orders into quartiles (`NTILE(4)`) or deciles (`NTILE(10)`).',
            ],
            tablePreview: {
              title: 'T-SQL Ranking Behavior on Tied ByteBite Orders (DESC)',
              columns: ['order_id', 'total_amount', 'ROW_NUMBER()', 'RANK()', 'DENSE_RANK()', 'NTILE(2)'],
              rows: [
                [201, 54.5, 1, 1, 1, 1],
                [205, 54.5, 2, 1, 1, 1],
                [209, 41.0, 3, 3, 2, 2],
                [214, 28.0, 4, 4, 3, 2],
              ],
              caption: 'RANK() skips to 3 after a tie at 1; DENSE_RANK() stays at 2; ROW_NUMBER() always produces unique sequence numbers.',
            },
          },
          {
            heading: '3. Top-N Per Group & Deduplication Pattern in SQL Server',
            body: [
              'The `WITH ranked AS (...) SELECT ... WHERE rn <= 2` pattern is the gold standard in SQL Server for top-N per group queries. Always add a deterministic tie-breaker like `o.order_id ASC` inside `ROW_NUMBER() OVER (...)` so repeated runs never shuffle tied rows.',
              'SQL Server 2022 also benefits from pairing `PARTITION BY` and `ORDER BY` with a supporting composite nonclustered index on `(restaurant_id, total_amount DESC, order_id ASC)` to eliminate an expensive `Sort` operator in the execution plan.',
            ],
            codeBlocks: [
              {
                title: 'Top-2 Orders Per Restaurant & Spend Quartiles (T-SQL)',
                language: 'sql',
                code: `WITH ranked_orders AS (
  SELECT
    r.name AS restaurant_name,
    o.order_id,
    o.total_amount,
    ROW_NUMBER() OVER (
      PARTITION BY o.restaurant_id
      ORDER BY o.total_amount DESC, o.order_id ASC
    ) AS rn,
    RANK() OVER (
      PARTITION BY o.restaurant_id
      ORDER BY o.total_amount DESC
    ) AS rnk,
    DENSE_RANK() OVER (
      PARTITION BY o.restaurant_id
      ORDER BY o.total_amount DESC
    ) AS drnk,
    NTILE(4) OVER (
      ORDER BY o.total_amount DESC
    ) AS spend_quartile
  FROM dbo.orders AS o
  INNER JOIN dbo.restaurants AS r
    ON r.restaurant_id = o.restaurant_id
  WHERE o.status = 'DELIVERED'
)
SELECT restaurant_name, order_id, total_amount, rn, rnk, drnk, spend_quartile
FROM ranked_orders
WHERE rn <= 2
ORDER BY restaurant_name, rn;`,
                expectedOutput: `restaurant_name   order_id  total_amount  rn  rnk  drnk  spend_quartile
----------------  --------  ------------  --  ---  ----  --------------
Curry Cloud       201       54.50         1   1    1     1
Curry Cloud       205       54.50         2   1    1     1
Taco Fiesta       302       48.00         1   1    1     1
Taco Fiesta       311       39.25         2   2    2     2`,
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Which window function assigns ranks `1, 1, 2, 3` when two ByteBite orders tie for the highest total?',
          options: ['ROW_NUMBER()', 'RANK()', 'DENSE_RANK()', 'NTILE(3)'],
          answer: 'DENSE_RANK()',
          explanation: 'DENSE_RANK() gives tied rows the same rank and never leaves gaps in the ranking sequence (1, 1, 2, 3). RANK() leaves a gap (1, 1, 3, 4).',
        },
        toolbox: ['ROW_NUMBER()', 'RANK()', 'DENSE_RANK()', 'NTILE(n)', 'PARTITION BY', 'CTE Top-N Filter'],
      },
      {
        id: 'mssql-window-lag-frames',
        title: 'LAG, LEAD, Running Totals & ROWS BETWEEN Frames',
        subtitle: 'Compare consecutive orders and avoid SQL Server\'s hidden RANGE performance trap',
        readTimeMinutes: 9,
        storyHook:
          'Finance asks for a daily ByteBite revenue report showing each day\'s total, **previous day revenue**, day-over-day growth, a **cumulative running total**, and a **3-day moving average**. In legacy T-SQL that took ugly self-joins; with `LAG`, `LEAD`, and window frames, SQL Server computes it in a single clean pass.',
        sections: [
          {
            heading: '1. Peeking Backward & Forward with LAG and LEAD',
            body: [
              '`LAG(expr, offset, default)` reads a value from an earlier row inside the same partition, while `LEAD(expr, offset, default)` reads ahead. Both accept an optional offset (default `1`) and a default value (such as `0`) to avoid returning `NULL` on the first or last row.',
              'Unlike self-joins that scan the table twice and join on fragile date arithmetic (`DATEADD(DAY, -1, dt)`), `LAG` handles missing days cleanly because it steps by row order inside the ordered partition.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'SQL Server 2022 Bonus: IGNORE NULLS',
              text: 'In SQL Server 2022, `LAG(total_amount, 1) IGNORE NULLS OVER (...)` and `LEAD(...) IGNORE NULLS` finally work natively — ideal when you want the last non-null sensor or delivery timestamp.',
            },
          },
          {
            heading: '2. Running Totals & Moving Averages with Window Frames',
            body: [
              'Adding `ORDER BY` inside an aggregate window function like `SUM(daily_rev) OVER (ORDER BY order_day)` enables a **default frame** of `RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW`. That default uses `RANGE`, which compares **values** (merging ties) and forces SQL Server to spool rows to disk in `tempdb`!',
              'Always specify `ROWS BETWEEN` explicitly when you want row-based running totals or moving windows. `ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW` uses a fast **in-memory Window Spool** and never unexpectedly double-counts tied timestamps.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Hidden Tempdb Tax: RANGE vs ROWS',
              text: 'Omitting `ROWS BETWEEN` makes SQL Server default to `RANGE`, which silently activates an **on-disk spool** in `tempdb` for large partitions. Adding `ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW` routinely cuts query duration and I/O dramatically.',
            },
          },
          {
            heading: '3. Complete Daily Revenue & 3-Day Moving Average Query',
            body: [
              'Notice how we first aggregate raw ByteBite orders to one row per day inside a CTE, then layer `LAG`, `LEAD`, a running total, and a 3-day rolling average in the outer `SELECT`. Separating aggregation from windowing keeps the query readable and easy for the optimizer to plan.',
            ],
            codeBlocks: [
              {
                title: 'DoD Growth, Running Total & 3-Day Moving Average',
                language: 'sql',
                code: `WITH daily_sales AS (
  SELECT
    CAST(ordered_at AS DATE) AS order_day,
    SUM(total_amount) AS daily_rev
  FROM dbo.orders
  WHERE status = 'DELIVERED'
  GROUP BY CAST(ordered_at AS DATE)
)
SELECT
  order_day,
  daily_rev,
  LAG(daily_rev, 1, 0) OVER (ORDER BY order_day) AS prev_day_rev,
  daily_rev - LAG(daily_rev, 1, 0) OVER (ORDER BY order_day) AS dod_diff,
  LEAD(daily_rev, 1) OVER (ORDER BY order_day) AS next_day_rev,
  SUM(daily_rev) OVER (
    ORDER BY order_day
    ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
  ) AS running_total,
  CAST(AVG(daily_rev) OVER (
    ORDER BY order_day
    ROWS BETWEEN 2 PRECEDING AND CURRENT ROW
  ) AS DECIMAL(10, 2)) AS moving_avg_3d
FROM daily_sales
ORDER BY order_day;`,
                expectedOutput: `order_day   daily_rev  prev_day_rev  dod_diff  next_day_rev  running_total  moving_avg_3d
----------  ---------  ------------  --------  ------------  -------------  -------------
2025-03-01  420.50     0.00          420.50    510.00        420.50         420.50
2025-03-02  510.00     420.50        89.50     480.25        930.50         465.25
2025-03-03  480.25     510.00        -29.75    NULL          1410.75        470.25`,
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Why should you explicitly write `ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW` instead of relying on the default frame in SQL Server?',
          options: [
            'Without it, SUM() raises a syntax error in T-SQL',
            'The default frame uses RANGE, which uses an on-disk tempdb spool and groups tied values together',
            'ROWS BETWEEN automatically creates a clustered index on the table',
            'LAG() and LEAD() require ROWS BETWEEN to execute',
          ],
          answer: 'The default frame uses RANGE, which uses an on-disk tempdb spool and groups tied values together',
          explanation: 'Specifying ROWS BETWEEN switches SQL Server to an efficient fast-track in-memory window spool and prevents tied ORDER BY values from jumping into the same running total.',
        },
        toolbox: ['LAG()', 'LEAD()', 'ROWS BETWEEN', 'UNBOUNDED PRECEDING', 'CURRENT ROW', 'Moving Averages'],
      },
      {
        id: 'mssql-views-indexed',
        title: 'Standard Views vs Indexed Views (WITH SCHEMABINDING)',
        subtitle: 'Persist expensive ByteBite aggregations automatically with unique clustered indexes',
        readTimeMinutes: 10,
        storyHook:
          'Every time the ByteBite executive portal opens, it runs a `SUM(total_amount)` and `COUNT(*)` across **40 million order rows**. A regular SQL Server `VIEW` is just a saved query — it still scans all 40 million rows every click. An **Indexed View** (SQL Server\'s materialized view) physically stores those pre-aggregated results and updates them transactionally.',
        sections: [
          {
            heading: '1. Regular Views: Logical Abstraction, Zero Storage',
            body: [
              'A standard view stores only the `SELECT` definition in system metadata. When a user queries `dbo.v_restaurant_sales`, the query optimizer expands the view text directly into the outer query (view expansion) and reads the underlying base tables every time.',
              'Standard views are great for row/column security, renaming legacy columns, and hiding complex joins — but they never improve raw query speed on their own.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Saved Recipe vs Cooked Meal Prep',
              text: 'A regular `VIEW` is a recipe card: every time you are hungry you still chop vegetables from scratch. An **Indexed View** is meal-prepped Tupperware in the fridge — updated whenever base rows change and served instantaneously.',
            },
          },
          {
            heading: '2. Creating an Indexed View: The Mandatory Rules',
            body: [
              'To materialize a view in SQL Server, you must first create it `WITH SCHEMABINDING`, which locks the underlying table schemas so nobody can drop or alter a referenced column out from under the view. You must also use two-part names (`dbo.orders`, never `orders`).',
              'Then you create a **UNIQUE CLUSTERED INDEX** on the view. For views with `GROUP BY`, SQL Server strictly requires `COUNT_BIG(*)` (not `COUNT(*)`) in the select list so the engine can incrementally delete a grouped row when its count drops to zero. Forbidden constructs include `OUTER JOIN`, `DISTINCT`, `UNION`, subqueries, `TOP`, and window functions.',
            ],
            tablePreview: {
              title: 'Regular View vs Indexed View in SQL Server',
              columns: ['Feature', 'Standard View', 'Indexed View'],
              rows: [
                ['Stores rows on disk', 'No (metadata only)', 'Yes (unique clustered B-tree)'],
                ['Data freshness', 'Real-time (computed on read)', 'Real-time (maintained on write)'],
                ['Write overhead on base table', 'None', 'Extra I/O on INSERT/UPDATE/DELETE'],
                ['Optimizer auto-matching', 'N/A', 'Enterprise Ed. auto-matches; Standard needs NOEXPAND'],
              ],
            },
          },
          {
            heading: '3. Querying with WITH (NOEXPAND) & Write Trade-offs',
            body: [
              'On SQL Server **Standard Edition**, the optimizer will not automatically substitute an indexed view unless you pass the `WITH (NOEXPAND)` table hint. On **Enterprise Edition**, automatic view matching works — though Microsoft still recommends `WITH (NOEXPAND)` so the optimizer guarantees reading the persisted view instead of expanding it.',
              'Be selective: every `INSERT`, `UPDATE`, or `DELETE` on `dbo.orders` must now synchronously update the indexed view too, which can add lock contention on ultra-high-write OLTP tables.',
            ],
            codeBlocks: [
              {
                title: 'Indexed View for Instant Restaurant Revenue Rollups',
                language: 'sql',
                code: `-- 1. View MUST use WITH SCHEMABINDING, two-part names, and COUNT_BIG(*)
CREATE OR ALTER VIEW dbo.vw_restaurant_revenue
WITH SCHEMABINDING
AS
SELECT
  o.restaurant_id,
  COUNT_BIG(*) AS order_count,
  SUM(ISNULL(o.total_amount, 0)) AS gross_revenue
FROM dbo.orders AS o
WHERE o.status = 'DELIVERED'
GROUP BY o.restaurant_id;
GO

-- 2. Materialize the view with a UNIQUE CLUSTERED INDEX
CREATE UNIQUE CLUSTERED INDEX CIX_vw_restaurant_revenue
  ON dbo.vw_restaurant_revenue (restaurant_id);
GO

-- 3. Read instantly without touching 40M rows in dbo.orders
SELECT restaurant_id, order_count, gross_revenue
FROM dbo.vw_restaurant_revenue WITH (NOEXPAND)
WHERE restaurant_id = 42;`,
                expectedOutput: `restaurant_id  order_count  gross_revenue
-------------  -----------  -------------
42             18420        612485.75`,
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Which two items are strictly REQUIRED when creating a grouped Indexed View in SQL Server?',
          options: [
            'WITH NOLOCK and COUNT(*)',
            'WITH SCHEMABINDING and COUNT_BIG(*)',
            'OPTION (RECOMPILE) and DISTINCT',
            'CREATE NONCLUSTERED INDEX and OUTER JOIN',
          ],
          answer: 'WITH SCHEMABINDING and COUNT_BIG(*)',
          explanation: 'SQL Server requires WITH SCHEMABINDING (with two-part schema.object names) and COUNT_BIG(*) in grouped indexed views so the engine can maintain rows incrementally.',
        },
        toolbox: ['WITH SCHEMABINDING', 'COUNT_BIG(*)', 'UNIQUE CLUSTERED INDEX', 'WITH (NOEXPAND)', 'View Expansion'],
      },
    ],
  },
  {
    id: 'mssql-ch8-tsql-prog',
    track: 'sqlserver',
    numberLabel: 'Phase 3 · Lesson 8',
    title: 'T-SQL Programming & Error Handling',
    tagline: 'Write safe procedural T-SQL with proper variable assignment, tempdb hygiene, and atomic TRY...CATCH rollback.',
    summary:
      'Learn T-SQL variables, SET vs SELECT traps, control flow (IF/ELSE, WHILE), #temp tables vs @table variables vs CTEs, and bulletproof error handling using BEGIN TRY...CATCH, THROW, XACT_ABORT ON, and XACT_STATE().',
    topics: [
      {
        id: 'mssql-variables-control',
        title: 'Variables, SET vs SELECT Gotcha & Control Flow',
        subtitle: 'Avoid silent stale values when assigning T-SQL variables inside batch scripts',
        readTimeMinutes: 8,
        storyHook:
          'A ByteBite nightly cleanup script looks up a customer\'s loyalty tier into `@tier`, then sends a coupon if `@tier = \'GOLD\'`. One night, a deleted customer ID slips in — and the **previous customer\'s** coupon goes out to the wrong account! That classic bug comes straight from SQL Server\'s `SET` vs `SELECT` assignment difference.',
        sections: [
          {
            heading: '1. Declaring Variables & Scope in T-SQL',
            body: [
              'T-SQL variables always start with a single `@`, are declared with `DECLARE`, and remain in scope only for the current **batch** (everything between `GO` separators). Once `GO` runs, all local variables vanish.',
              'SQL Server 2008+ lets you declare and initialize on one line (`DECLARE @cutoff_date DATE = DATEADD(DAY, -7, GETDATE());`). Always initialize variables explicitly rather than assuming they carry the right default.',
            ],
            callout: {
              type: 'watch-out',
              title: 'The #1 Silent T-SQL Bug: SELECT Keeps the Old Value',
              text: 'If a query returns **0 rows**, `SET @tier = (SELECT ...)` resets `@tier` to `NULL`. By contrast, `SELECT @tier = tier FROM ...` leaves `@tier` holding its **previous value**! Inside a loop, that causes cross-customer data leaks.',
            },
          },
          {
            heading: '2. Comparing SET vs SELECT Side by Side',
            body: [
              'Use `SET` for single-variable assignments where ANSI compliance and predictable error handling matter (if a subquery returns >1 row, `SET` raises error 512 instead of silently picking an arbitrary last row). Use `SELECT` only when you intentionally assign multiple variables from one row and verify `@@ROWCOUNT` immediately afterward.',
            ],
            tablePreview: {
              title: 'SET vs SELECT Variable Assignment in SQL Server',
              columns: ['Scenario', 'SET @var = (SELECT ...)', 'SELECT @var = col FROM ...'],
              rows: [
                ['Multiple vars in 1 pass', 'No (one variable per SET)', 'Yes (fewer table scans)'],
                ['Query returns 0 rows', 'Assigns NULL (safe)', 'Keeps previous value (dangerous!)'],
                ['Query returns >1 row', 'Raises Error 512 (safe)', 'Silently keeps last row (unpredictable)'],
              ],
            },
          },
          {
            heading: '3. IF / ELSE & Batched WHILE Loops',
            body: [
              'Always wrap multi-statement `IF`, `ELSE`, or `WHILE` branches in `BEGIN ... END`. In production databases, `WHILE` loops shine for **batched deletes/updates** (e.g., deleting 5,000 old log rows per iteration) so you avoid escalating locks or exploding the transaction log.',
            ],
            codeBlocks: [
              {
                title: 'Safe SET Assignment & Batched WHILE Delete',
                language: 'sql',
                code: `DECLARE @customer_id INT = 99999;
DECLARE @city NVARCHAR(60) = N'Austin';

-- Safe: if customer 99999 does not exist, @city becomes NULL
SET @city = (
  SELECT city
  FROM dbo.customers
  WHERE customer_id = @customer_id
);

IF @city IS NULL
  PRINT N'Customer not found — no coupon issued.';
ELSE
  PRINT CONCAT(N'Customer city: ', @city);

-- Production pattern: delete old cancelled orders in small batches
DECLARE @rows_deleted INT = 1;
WHILE @rows_deleted > 0
BEGIN
  DELETE TOP (5000)
  FROM dbo.orders
  WHERE status = 'CANCELLED'
    AND ordered_at < DATEADD(YEAR, -2, SYSUTCDATETIME());

  SET @rows_deleted = @@ROWCOUNT;
END;`,
                expectedOutput: `Customer not found — no coupon issued.
(5000 rows affected)
(1240 rows affected)
(0 rows affected)`,
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Suppose `@city` currently holds `\'Austin\'`. You run `SELECT @city = city FROM dbo.customers WHERE customer_id = -1;` (0 rows match). What does `@city` hold afterward?',
          options: ['NULL', 'Empty string \'\'', 'Still \'Austin\'', 'Raises Error 512'],
          answer: 'Still \'Austin\'',
          explanation: 'In T-SQL, SELECT variable assignment does not overwrite the variable when zero rows are returned. Use SET @city = (SELECT ...) to guarantee NULL on no match.',
        },
        toolbox: ['DECLARE', 'SET vs SELECT', '@@ROWCOUNT', 'IF / ELSE', 'BEGIN ... END', 'WHILE Batching'],
      },
      {
        id: 'mssql-temp-vs-tablevar',
        title: '#Temp Tables vs ##Global Temp vs @Table Variables vs CTEs',
        subtitle: 'Pick the right intermediate storage so SQL Server does not guess 1 row and tank your plan',
        readTimeMinutes: 10,
        visualId: 'mssql-temp-vs-var',
        storyHook:
          'A ByteBite reporting proc inserts 80,000 order IDs into a `@target_orders` table variable, then joins it to `dbo.orders`. The query hangs for **45 seconds**. Switching that single `@` to a `#` (`#target_orders`) drops the runtime to **0.18 seconds**. Why? **Cardinality estimation and statistics.**',
        sections: [
          {
            heading: '1. Four Ways to Hold Intermediate Data in T-SQL',
            body: [
              '**CTE (`WITH cte AS (...)`)**: Pure syntax — zero storage, single-statement scope, re-evaluated every time it is referenced in the query.',
              '**Local Temp Table (`#orders`)**: Stored in `tempdb`, scoped to the current session (and child procs), automatically dropped when the session ends. Supports full indexes, constraints, and **column statistics**.',
              '**Global Temp Table (`##orders`)**: Stored in `tempdb`, visible to **all** sessions until the creator disconnects and no other session references it. Rarely used outside ad-hoc ETL handoffs.',
              '**Table Variable (`@orders`)**: Variable scoped to the current batch/proc, also backed by `tempdb` internally (contrary to the myth that it lives only in RAM!).',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Quick Rule of Thumb',
              text: 'Small (<100 rows) or need survival across `ROLLBACK`? Use `@table_var`. Medium/large (>100 rows) or joining to real tables? Use `#temp_table`. One-shot readability? Use a **CTE**.',
            },
          },
          {
            heading: '2. Side-by-Side Comparison Matrix',
            body: [
              'SQL Server historically estimated **1 row** for `@table_var` (updated to **deferred compilation** in SQL Server 2019, which captures the actual row count on first compile — though it still lacks column-level histogram statistics and cannot trigger parallel plan generation for modifications).',
            ],
            tablePreview: {
              title: 'CTEs vs @Table Variables vs #Temp Tables vs ##Global Temp',
              columns: ['Feature', 'CTE', '@table_var', '#temp_table', '##global_temp'],
              rows: [
                ['Backed by tempdb', 'No (inline)', 'Yes', 'Yes', 'Yes'],
                ['Column statistics', 'Uses base tables', 'No (deferred count in 2019+)', 'Yes (auto-created)', 'Yes (auto-created)'],
                ['Explicit indexes', 'No', 'Inline PK/UNIQUE/INDEX only', 'Full indexes anytime', 'Full indexes anytime'],
                ['Survives ROLLBACK', 'N/A', 'Yes (great for error logs)', 'No (rolled back)', 'No (rolled back)'],
                ['Parallel writes/plans', 'Yes', 'Limited (no parallel inserts)', 'Yes', 'Yes'],
              ],
            },
          },
          {
            heading: '3. Practical ByteBite Example with #Temp Table',
            body: [
              'When staging thousands of rows for multi-step reporting, create `#high_value_orders`, populate it, and add a clustered or nonclustered index afterward so subsequent joins get blazing `Index Seek` plans with accurate histograms.',
            ],
            codeBlocks: [
              {
                title: 'Staging High-Value Orders with #Temp Table vs @ErrorLog',
                language: 'sql',
                code: `-- Large intermediate set: use #temp table with stats & index
DROP TABLE IF EXISTS #high_value_orders;

SELECT order_id, customer_id, restaurant_id, total_amount
INTO #high_value_orders
FROM dbo.orders
WHERE status = 'DELIVERED'
  AND total_amount >= 50.00;

CREATE NONCLUSTERED INDEX IX_hvo_customer
  ON #high_value_orders (customer_id)
  INCLUDE (total_amount);

SELECT c.full_name, COUNT(*) AS big_orders, SUM(h.total_amount) AS spend
FROM #high_value_orders AS h
INNER JOIN dbo.customers AS c ON c.customer_id = h.customer_id
GROUP BY c.full_name
ORDER BY spend DESC;

-- Tiny audit buffer that survives ROLLBACK: use @table variable
DECLARE @audit_log TABLE (
  log_id INT IDENTITY(1,1) PRIMARY KEY,
  event_note NVARCHAR(200) NOT NULL
);`,
                expectedOutput: `full_name       big_orders  spend
--------------  ----------  ------
Priya Sharma    14          892.50
Marcus Vance    11          715.00
Elena Rostova   9           584.25`,
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Which object survives a `ROLLBACK TRANSACTION`, making it ideal for buffering error notes inside a `CATCH` block before inserting into an audit table?',
          options: ['#temp table', '##global temp table', '@table variable', 'Common Table Expression (CTE)'],
          answer: '@table variable',
          explanation: 'Changes made to @table variables are not rolled back by ROLLBACK TRANSACTION, so you can safely collect diagnostic messages inside a failed transaction and persist them after rollback.',
        },
        toolbox: ['#local_temp', '##global_temp', '@table_var', 'CTE', 'Deferred Compilation (2019+)', 'tempdb'],
      },
      {
        id: 'mssql-try-catch-throw',
        title: 'TRY...CATCH, THROW, XACT_ABORT ON & XACT_STATE()',
        subtitle: 'Prevent zombie open transactions and surface exact line numbers when T-SQL fails',
        readTimeMinutes: 9,
        storyHook:
          'A ByteBite checkout procedure deducts a customer\'s gift-card balance, then crashes on a constraint violation while inserting into `dbo.order_items`. Without `SET XACT_ABORT ON` and proper `XACT_STATE()` checking, SQL Server can leave an **open, unrolled transaction** holding exclusive locks on the customer row until the app disconnects!',
        sections: [
          {
            heading: '1. Why SET XACT_ABORT ON Is Mandatory in Production',
            body: [
              'By default (`XACT_ABORT OFF`), many runtime errors (like primary key violations or check constraint failures) roll back only the **single failing statement**, leaving the surrounding `BEGIN TRANSACTION` wide open. Turning `SET XACT_ABORT ON` forces SQL Server to abort and roll back the entire transaction cleanly on almost every runtime error.',
              'Combine `SET NOCOUNT ON; SET XACT_ABORT ON;` at the top of every write stored procedure as standard muscle memory.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Zombie Transactions Break Connection Pools',
              text: 'If a pooled app connection throws an error without rolling back, the next API request reusing that connection inherits the open lock! Checking `XACT_STATE()` inside `CATCH` eliminates zombie transactions completely.',
            },
          },
          {
            heading: '2. Understanding XACT_STATE() Values',
            body: [
              'Inside a `CATCH` block, `XACT_STATE()` returns one of three integers telling you whether it is safe to commit, rollback, or do nothing.',
            ],
            tablePreview: {
              title: 'XACT_STATE() Return Values Inside BEGIN CATCH',
              columns: ['Value', 'Meaning', 'Action in CATCH Block'],
              rows: [
                ['1', 'Active, committable transaction', 'ROLLBACK TRANSACTION (safe to undo)'],
                ['0', 'No active transaction', 'Do nothing (no ROLLBACK needed)'],
                ['-1', 'Uncommittable (doomed) transaction', 'MUST ROLLBACK TRANSACTION (cannot commit or write)'],
              ],
            },
          },
          {
            heading: '3. THROW vs Legacy RAISERROR',
            body: [
              'Prefer `THROW` (introduced in SQL Server 2012) over legacy `RAISERROR`. Inside a `CATCH` block, a bare `THROW;` re-raises the **original** error number, severity, message, and exact line number without altering anything. Note that the statement *before* `THROW` must end with a semicolon (`;`).',
            ],
            codeBlocks: [
              {
                title: 'Gold-Standard Atomic Stored Procedure Template',
                language: 'sql',
                code: `SET NOCOUNT ON;
SET XACT_ABORT ON;

BEGIN TRY
  BEGIN TRANSACTION;

  INSERT INTO dbo.orders (customer_id, restaurant_id, status, total_amount)
  VALUES (101, 42, 'PLACED', 38.50);

  DECLARE @new_order_id INT = SCOPE_IDENTITY();

  -- Simulate bad quantity failing a CHECK constraint
  INSERT INTO dbo.order_items (order_id, item_id, quantity, unit_price)
  VALUES (@new_order_id, 501, -2, 19.25);

  COMMIT TRANSACTION;
END TRY
BEGIN CATCH
  IF XACT_STATE() <> 0
    ROLLBACK TRANSACTION;

  -- Log diagnostics after rollback (persists!)
  PRINT CONCAT(
    N'Error ', ERROR_NUMBER(),
    N' at line ', ERROR_LINE(),
    N': ', ERROR_MESSAGE()
  );

  ;THROW; -- Re-throws exact original error to caller
END CATCH;`,
                expectedOutput: `Error 547 at line 13: The INSERT statement conflicted with the CHECK constraint "CK_order_items_qty".
Msg 547, Level 16, State 0, Line 13
The INSERT statement conflicted with the CHECK constraint "CK_order_items_qty".`,
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Inside a `BEGIN CATCH` block, when `XACT_STATE()` returns `-1`, what can you do with the current transaction?',
          options: [
            'COMMIT TRANSACTION to save valid rows',
            'Ignore it and continue running INSERT statements',
            'You must call ROLLBACK TRANSACTION because the transaction is doomed/uncommittable',
            'Call SAVE TRANSACTION to rescue it',
          ],
          answer: 'You must call ROLLBACK TRANSACTION because the transaction is doomed/uncommittable',
          explanation: 'XACT_STATE() = -1 indicates an uncommittable transaction (common when XACT_ABORT is ON). You cannot commit or write new data until you execute ROLLBACK TRANSACTION.',
        },
        toolbox: ['BEGIN TRY...CATCH', 'THROW', 'SET XACT_ABORT ON', 'XACT_STATE()', 'ERROR_LINE()', 'SCOPE_IDENTITY()'],
      },
    ],
  },
  {
    id: 'mssql-ch9-procs-triggers',
    track: 'sqlserver',
    numberLabel: 'Phase 3 · Lesson 9',
    title: 'Stored Procedures, Functions & Triggers',
    tagline: 'Cache execution plans cleanly, replace slow Scalar UDFs with iTVFs, and write multi-row-safe triggers.',
    summary:
      'Build reusable stored procedures with OUTPUT parameters and plan caching, understand why Scalar UDFs kill throughput vs Inline Table-Valued Functions (iTVFs), and master AFTER/INSTEAD OF triggers with the inserted/deleted virtual tables.',
    topics: [
      {
        id: 'mssql-stored-procedures',
        title: 'Stored Procedures, OUTPUT Parameters & Plan Caching',
        subtitle: 'Encapsulate ByteBite business logic and reuse compiled execution plans at scale',
        readTimeMinutes: 9,
        storyHook:
          'ByteBite\'s mobile API fires 12,000 order-creation calls per minute. Sending raw concatenated SQL strings causes **plan cache bloat** and SQL injection risks. Wrapping the workflow in a parameterized **Stored Procedure** compiles once, caches the plan cleanly, enforces least-privilege permissions, and returns generated IDs via `OUTPUT` parameters.',
        sections: [
          {
            heading: '1. Why Teams Rely on Stored Procedures',
            body: [
              'A stored procedure is pre-validated T-SQL stored in the database catalog. On first execution, SQL Server parses, binds, optimizes, and caches its execution plan inside the **Plan Cache**. Subsequent calls skip compilation completely and jump straight to executing the cached plan.',
              'Procedures also provide a clean security boundary through **ownership chaining**: you can grant an app role `EXECUTE` on `dbo.usp_place_order` without granting direct `INSERT` or `DELETE` access to `dbo.orders`.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Always Start with SET NOCOUNT ON',
              text: 'Adding `SET NOCOUNT ON` stops SQL Server from sending extra `DONE_IN_PROC` network packets (`(1 row affected)`) for every statement inside the proc — saving real round-trip latency under high concurrency.',
            },
          },
          {
            heading: '2. OUTPUT Parameters & Return Codes',
            body: [
              'In T-SQL, the integer `RETURN` value is strictly reserved for **status codes** (0 = success, non-zero = failure). Never return business totals or order IDs via `RETURN`. Use `OUTPUT` parameters to hand back scalar values like `@new_order_id` or `@order_total`, and note that the caller must **also** specify the `OUTPUT` keyword when invoking the procedure.',
            ],
            codeBlocks: [
              {
                title: 'Creating & Calling a Proc with OUTPUT Parameters',
                language: 'sql',
                code: `CREATE OR ALTER PROCEDURE dbo.usp_create_order
  @customer_id   INT,
  @restaurant_id INT,
  @total_amount  DECIMAL(10, 2),
  @new_order_id  INT OUTPUT
AS
BEGIN
  SET NOCOUNT ON;
  SET XACT_ABORT ON;

  INSERT INTO dbo.orders (customer_id, restaurant_id, status, total_amount)
  VALUES (@customer_id, @restaurant_id, 'PLACED', @total_amount);

  SET @new_order_id = CAST(SCOPE_IDENTITY() AS INT);
  RETURN 0;
END;
GO

-- Caller MUST repeat OUTPUT keyword!
DECLARE @created_id INT;
EXEC dbo.usp_create_order
  @customer_id   = 101,
  @restaurant_id = 42,
  @total_amount  = 34.90,
  @new_order_id  = @created_id OUTPUT;

SELECT @created_id AS order_id;`,
                expectedOutput: `order_id
--------
10482`,
              },
            ],
          },
          {
            heading: '3. Checking Plan Cache Reuse with DMVs',
            body: [
              'Notice that naming your procedures `usp_` (user stored procedure) instead of `sp_` matters! Prefixing with `sp_` forces SQL Server to search the `master` database first before checking your current database, wasting CPU cycles and risking name collisions.',
            ],
            codeBlocks: [
              {
                title: 'Inspecting Cached Procedure Use Counts',
                language: 'sql',
                code: `SELECT TOP (5)
  OBJECT_NAME(ps.object_id, ps.database_id) AS proc_name,
  ps.execution_count,
  ps.total_elapsed_time / ps.execution_count AS avg_microsec
FROM sys.dm_exec_procedure_stats AS ps
WHERE ps.database_id = DB_ID()
ORDER BY ps.execution_count DESC;`,
                expectedOutput: `proc_name          execution_count  avg_microsec
-----------------  ---------------  ------------
usp_create_order   48210            1140
usp_get_menu       193440           380`,
              },
            ],
          },
        ],
        exercise: {
          prompt: 'What happens if you call `EXEC dbo.usp_create_order @customer_id=101, ..., @new_order_id=@created_id;` and forget the `OUTPUT` keyword on the caller side?',
          options: [
            'SQL Server raises a compile error immediately',
            'The procedure succeeds, but @created_id remains NULL in the caller',
            'The procedure rolls back automatically',
            'SQL Server writes the ID to the RETURN code instead',
          ],
          answer: 'The procedure succeeds, but @created_id remains NULL in the caller',
          explanation: 'In T-SQL, OUTPUT must be specified in BOTH the procedure definition and the EXEC call. Omitting it passes the value in-only, leaving @created_id unchanged (NULL) after execution.',
        },
        toolbox: ['CREATE OR ALTER PROCEDURE', 'OUTPUT Params', 'SET NOCOUNT ON', 'SCOPE_IDENTITY()', 'Plan Cache', 'Avoid sp_ Prefix'],
      },
      {
        id: 'mssql-functions-itvf',
        title: 'Scalar UDF Slowness vs Inline Table-Valued Functions (iTVF)',
        subtitle: 'Unlock 20× faster queries by letting SQL Server inline your reusable logic',
        readTimeMinutes: 10,
        storyHook:
          'A developer wraps a simple ByteBite loyalty-discount formula inside a **Scalar UDF** and calls it in a `SELECT` over 500,000 orders. Runtime skyrockets from **0.4 seconds to 29 seconds**! Why? Historically, SQL Server invoked Scalar UDFs **row-by-row (RBAR)**, blocked parallelism, and hid the inner query cost from the optimizer.',
        sections: [
          {
            heading: '1. Why Traditional Scalar UDFs Destroy Performance',
            body: [
              'A traditional Scalar UDF runs once per row — often called **RBAR** (Row-By-Agonizing-Row). Worse, it creates a hidden serial zone that disables parallel query plans and prevents the optimizer from pushing predicates down to indexes.',
              'SQL Server 2019 introduced **Scalar UDF Inlining** (Froid), which automatically converts simple scalar UDFs into relational subqueries. However, many real-world functions fail inlining eligibility if they touch certain constructs (`GETDATE()`, cursors, table variables, `TRY...CATCH`, or recursive calls).',
            ],
            callout: {
              type: 'watch-out',
              title: 'Multi-Statement TVFs (mTVF) Have the Same Trap',
              text: 'Avoid Multi-Statement Table-Valued Functions (`RETURNS @t TABLE (...) BEGIN ... END`) on hot paths. Because they materialize into an internal `@table` variable, they carry similar estimation overhead to Scalar UDFs. Prefer **Inline TVFs** whenever possible.',
            },
          },
          {
            heading: '2. Comparing the Three T-SQL Function Types',
            body: [
              'An **Inline Table-Valued Function (iTVF)** has **no `BEGIN ... END` body** — just a single `RETURN (SELECT ...)` statement. SQL Server expands an iTVF directly into the caller\'s query tree like a parameterized view, giving you full parallelism, index seeks, and accurate cardinality estimates.',
            ],
            tablePreview: {
              title: 'T-SQL Function Types Compared',
              columns: ['Type', 'Body Style', 'Plan Inlining', 'Parallelism', 'Best For'],
              rows: [
                ['Scalar UDF', 'BEGIN ... RETURN val', 'Only 2019+ simple cases', 'Blocked if not inlined', 'Rare / avoid on large sets'],
                ['Multi-Statement TVF', 'RETURNS @t TABLE ...', 'Never (materialized)', 'Blocked for callers', 'Complex procedural prep only'],
                ['Inline TVF (iTVF)', 'Single RETURN (SELECT)', 'Always (every version!)', 'Full parallelism', 'Default choice (with CROSS APPLY)'],
              ],
            },
          },
          {
            heading: '3. Rewriting a Scalar UDF as an iTVF + CROSS APPLY',
            body: [
              'Pair your iTVF with `CROSS APPLY` (or `OUTER APPLY` if no row might match) to compute per-order totals, discounts, or top-N child items in a single fully optimized, parallel-capable execution plan.',
            ],
            codeBlocks: [
              {
                title: 'Fast Inline TVF Replacing a Slow Scalar UDF',
                language: 'sql',
                code: `-- Single-statement iTVF: NO BEGIN/END, ALWAYS inlined by optimizer!
CREATE OR ALTER FUNCTION dbo.tvf_order_discount (@total DECIMAL(10, 2))
RETURNS TABLE
WITH SCHEMABINDING
AS
RETURN (
  SELECT
    CASE
      WHEN @total >= 100 THEN CAST(@total * 0.15 AS DECIMAL(10, 2))
      WHEN @total >= 50  THEN CAST(@total * 0.08 AS DECIMAL(10, 2))
      ELSE CAST(0.00 AS DECIMAL(10, 2))
    END AS discount_amt
);
GO

-- Apply cleanly over 500,000 orders with full parallelism
SELECT
  o.order_id,
  o.total_amount,
  d.discount_amt,
  o.total_amount - d.discount_amt AS net_amount
FROM dbo.orders AS o
CROSS APPLY dbo.tvf_order_discount(o.total_amount) AS d
WHERE o.status = 'DELIVERED';`,
                expectedOutput: `order_id  total_amount  discount_amt  net_amount
--------  ------------  ------------  ----------
201       54.50         4.36          50.14
202       120.00        18.00         102.00
209       41.00         0.00          41.00`,
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Which structural detail makes a T-SQL function an **Inline Table-Valued Function (iTVF)** that SQL Server always inlines like a parameterized view?',
          options: [
            'It uses WITH (NOLOCK) inside the SELECT',
            'It returns TABLE with a single RETURN (SELECT ...) and no BEGIN...END block',
            'It declares a @result TABLE variable inside the function body',
            'It ends with RETURN 0;',
          ],
          answer: 'It returns TABLE with a single RETURN (SELECT ...) and no BEGIN...END block',
          explanation: 'An iTVF returns TABLE from a single RETURN (SELECT ...) expression without BEGIN...END or local table variables, enabling full optimizer expansion and parallelism in all SQL Server versions.',
        },
        toolbox: ['Scalar UDF', 'Scalar UDF Inlining (2019+)', 'iTVF', 'mTVF', 'CROSS APPLY', 'WITH SCHEMABINDING'],
      },
      {
        id: 'mssql-triggers-multi-row',
        title: 'Triggers: AFTER, INSTEAD OF & The Multi-Row Bug Trap',
        subtitle: 'Write set-based triggers using inserted and deleted virtual tables safely',
        readTimeMinutes: 9,
        storyHook:
          'ByteBite attaches an `AFTER UPDATE` trigger to `dbo.orders` to log status changes into `dbo.order_audit`. It works perfectly in QA when testing one order at a time. Then a nightly batch updates **400 orders at once** — and **399 audit rows silently vanish**! The culprit is SQL Server\'s most infamous trigger trap.',
        sections: [
          {
            heading: '1. SQL Server Triggers Fire Per Statement, NOT Per Row',
            body: [
              'Unlike Oracle or PostgreSQL, SQL Server has **no `FOR EACH ROW` trigger**. Every trigger fires **once per DML statement**, whether that statement affects 0 rows, 1 row, or 50,000 rows.',
              'Inside the trigger, SQL Server exposes two memory-resident virtual tables: **`inserted`** (holds new rows for `INSERT` and post-update values for `UPDATE`) and **`deleted`** (holds removed rows for `DELETE` and pre-update values for `UPDATE`). Writing `SELECT @id = order_id FROM inserted;` silently grabs only one arbitrary row and drops the rest!',
            ],
            callout: {
              type: 'watch-out',
              title: 'Always Handle 0, 1, and Many Rows',
              text: 'If a `WHERE` clause matches 0 rows, the trigger **still fires** with empty `inserted` and `deleted` tables. Guard expensive logic with `IF NOT EXISTS (SELECT 1 FROM inserted) AND NOT EXISTS (SELECT 1 FROM deleted) RETURN;` and always write **set-based** `INSERT ... SELECT` joining `inserted` and `deleted`.',
            },
          },
          {
            heading: '2. AFTER vs INSTEAD OF Triggers',
            body: [
              'Choosing the right trigger timing controls whether the base table modification happens first or gets intercepted.',
            ],
            tablePreview: {
              title: 'inserted & deleted Contents by DML Statement',
              columns: ['Statement', 'inserted Table', 'deleted Table'],
              rows: [
                ['INSERT', 'Newly inserted rows', 'Empty'],
                ['UPDATE', 'New (after) row values', 'Old (before) row values'],
                ['DELETE', 'Empty', 'Removed rows'],
              ],
              caption: 'AFTER triggers run after constraints pass; INSTEAD OF triggers replace the DML completely (great for updatable views).',
            },
          },
          {
            heading: '3. Set-Based Multi-Row Audit Trigger',
            body: [
              'Here is the correct ByteBite audit trigger. It handles 0 rows cleanly, joins `inserted` to `deleted` on the primary key `order_id`, and logs **every** order whose `status` actually changed in a single set-based insert.',
            ],
            codeBlocks: [
              {
                title: 'Multi-Row-Safe AFTER UPDATE Audit Trigger',
                language: 'sql',
                code: `CREATE OR ALTER TRIGGER dbo.trg_orders_status_audit
ON dbo.orders
AFTER UPDATE
AS
BEGIN
  SET NOCOUNT ON;

  -- Fast exit if 0 rows affected or status column was not touched
  IF NOT UPDATE(status)
    RETURN;

  -- Set-based join captures ALL modified rows (never scalar variables!)
  INSERT INTO dbo.order_audit (order_id, old_status, new_status, changed_at)
  SELECT
    i.order_id,
    d.status AS old_status,
    i.status AS new_status,
    SYSUTCDATETIME()
  FROM inserted AS i
  INNER JOIN deleted AS d
    ON d.order_id = i.order_id
  WHERE i.status <> d.status;
END;
GO`,
                expectedOutput: `Command(s) completed successfully.
-- Batch updating 400 orders now logs ALL 400 status changes accurately.`,
              },
            ],
          },
        ],
        exercise: {
          prompt: 'A single `UPDATE dbo.orders SET status = \'CANCELLED\' WHERE restaurant_id = 5;` modifies 250 rows. How many times does an `AFTER UPDATE` trigger on `dbo.orders` fire?',
          options: [
            '250 times (once per row)',
            'Once, with all 250 new rows in inserted and 250 old rows in deleted',
            'Twice (once for deleted, once for inserted)',
            'Zero times for bulk WHERE updates',
          ],
          answer: 'Once, with all 250 new rows in inserted and 250 old rows in deleted',
          explanation: 'SQL Server triggers are strictly statement-level. The trigger executes once per statement with all affected rows available in the inserted and deleted virtual tables.',
        },
        toolbox: ['AFTER Trigger', 'INSTEAD OF Trigger', 'inserted Table', 'deleted Table', 'IF NOT UPDATE()', 'Set-Based Triggers'],
      },
    ],
  },
  {
    id: 'mssql-ch10-storage-indexes',
    track: 'sqlserver',
    numberLabel: 'Phase 3 · Lesson 10',
    title: 'Storage, Indexes & Columnstore',
    tagline: 'See inside 8 KB pages, eliminate Key Lookups with INCLUDE, and accelerate analytics with Columnstore.',
    summary:
      'Understand SQL Server physical storage (8 KB pages, 64 KB extents, IAM, Heaps vs Clustered B-trees, GUID fragmentation), design covering Non-Clustered indexes with INCLUDE, and harness Filtered and Columnstore indexes for OLAP speed.',
    topics: [
      {
        id: 'mssql-pages-heaps-clustered',
        title: '8 KB Pages, Extents, Heaps & Clustered Index Fragmentation',
        subtitle: 'Why choosing the right Clustered Index key makes or breaks write performance',
        readTimeMinutes: 10,
        storyHook:
          'When ByteBite switched `order_id` from `INT IDENTITY` to a random `NEWID()` GUID as the **Clustered Index** primary key, disk I/O doubled and insert latency spiked during dinner rush. To understand why, you need to peek under the hood at SQL Server\'s **8 KB data pages**.',
        sections: [
          {
            heading: '1. The Physical Building Blocks: Pages, Extents & IAM',
            body: [
              'The smallest unit of data storage in SQL Server is an **8 KB Page** (8,192 bytes total, ~8,060 bytes available for row data after the 96-byte header). Eight contiguous pages form a **64 KB Extent**. Allocation is tracked by **IAM (Index Allocation Map)** pages, which tell the storage engine which extents belong to a given table or index.',
              'SQL Server reads and writes data in whole 8 KB pages into the **Buffer Pool** (RAM). Fewer pages needed per query means dramatically faster reads and lower memory pressure.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Heap vs Clustered Table',
              text: 'A **Heap** has no clustered index — rows sit unordered on pages wherever space fits, and every non-clustered index points to an 8-byte physical `RID` (File:Page:Slot). A **Clustered Table** stores the actual row data inside the leaf level of a B-tree, sorted by the clustered key. You can only have **one** clustered index per table.',
            },
          },
          {
            heading: '2. Why Random GUIDs Cause Page Splits & Fragmentation',
            body: [
              'When your clustered key is **narrow, unique, static, and ever-increasing** (like `INT/BIGINT IDENTITY`), new orders always append cleanly to the last page. When the key is a random `NEWID()` GUID, new rows land in the middle of full pages, forcing expensive **page splits**: SQL Server allocates a new page, moves half the rows, writes extra transaction log records, and leaves both pages ~50% empty — inflating table size and Buffer Pool usage.',
              'Every **Non-Clustered Index** also embeds the clustered key in its leaf rows, so a 16-byte GUID fattens every single secondary index on the table compared to a 4-byte `INT` or 8-byte `BIGINT`.',
            ],
            tablePreview: {
              title: 'Comparing Clustered Key Choices in SQL Server',
              columns: ['Key Type', 'Size', 'Insert Pattern', 'Index Fragmentation', 'Recommendation'],
              rows: [
                ['INT / BIGINT IDENTITY', '4 / 8 bytes', 'Append-only (end of B-tree)', 'Minimal (<1%)', 'Best default for OLTP'],
                ['NEWID() (Random GUID)', '16 bytes', 'Random mid-page inserts', 'Severe (frequent page splits)', 'Avoid as clustered key'],
                ['NEWSEQUENTIALID()', '16 bytes', 'Sequential per boot', 'Low', 'Use if GUID is required'],
              ],
            },
          },
          {
            heading: '3. Inspecting Fragmentation with sys.dm_db_index_physical_stats',
            body: [
              'Check page counts and logical fragmentation right inside T-SQL. Remember: `REORGANIZE` is online and lightweight (for 5–30% fragmentation); `REBUILD` recreates the B-tree and updates statistics (for >30% fragmentation).',
            ],
            codeBlocks: [
              {
                title: 'Checking Table Page Count & Fragmentation',
                language: 'sql',
                code: `SELECT
  OBJECT_NAME(ips.object_id) AS table_name,
  i.name AS index_name,
  ips.index_type_desc,
  ips.page_count,
  CAST(ips.avg_fragmentation_in_percent AS DECIMAL(5, 2)) AS frag_pct
FROM sys.dm_db_index_physical_stats(
  DB_ID(), OBJECT_ID('dbo.orders'), NULL, NULL, 'LIMITED'
) AS ips
INNER JOIN sys.indexes AS i
  ON i.object_id = ips.object_id
 AND i.index_id  = ips.index_id
ORDER BY ips.page_count DESC;`,
                expectedOutput: `table_name  index_name             index_type_desc       page_count  frag_pct
----------  ---------------------  --------------------  ----------  --------
orders      PK_orders_id           CLUSTERED INDEX       48210       0.42
orders      IX_orders_customer_dt  NONCLUSTERED INDEX    14205       18.65`,
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Why is a random `NEWID()` GUID generally a poor choice as a Clustered Index key on a high-insert table like `dbo.orders`?',
          options: [
            'SQL Server does not allow UNIQUEIDENTIFIER in clustered indexes',
            'Random inserts cause frequent mid-page splits, fragmentation, bloated Buffer Pool usage, and wider non-clustered indexes',
            'GUIDs cannot be used in WHERE clauses',
            'GUIDs force the table to convert into a Heap',
          ],
          answer: 'Random inserts cause frequent mid-page splits, fragmentation, bloated Buffer Pool usage, and wider non-clustered indexes',
          explanation: 'A random 16-byte GUID inserts into random pages (causing page splits and ~50% fill density) and is copied into every non-clustered index on the table.',
        },
        toolbox: ['8 KB Pages', '64 KB Extents', 'IAM', 'Heap vs Clustered', 'Page Splits', 'sys.dm_db_index_physical_stats'],
      },
      {
        id: 'mssql-nonclustered-covering',
        title: 'Non-Clustered Indexes, Key Lookups & INCLUDE Covering Columns',
        subtitle: 'Turn thousands of random bookmark lookups into one clean Index Seek',
        readTimeMinutes: 9,
        storyHook:
          'ByteBite\'s "My Recent Orders" endpoint filters by `customer_id` and displays `ordered_at`, `status`, and `total_amount`. There is already an index on `customer_id` — yet the query takes **14,000 logical reads**! The execution plan exposes the villain: a **Key Lookup** bouncing back to the clustered table 200 times per request.',
        sections: [
          {
            heading: '1. What Is a Key Lookup (and Why Does It Hurt)?',
            body: [
              'A **Non-Clustered Index** is a separate B-tree sorted by its index key columns, storing a pointer (the clustered key, or RID on a heap) at the leaf level. When a query seeks `customer_id = 101` but also asks for `status` and `total_amount` that are missing from the index, SQL Server has to do a random **Key Lookup** into the Clustered Index for every matching row.',
              'If only 3 rows match, Key Lookups are fine. If 5,000 rows match, Key Lookups become so expensive that the optimizer abandons your index completely and runs a full **Clustered Index Scan** instead.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Index Key vs INCLUDE Column',
              text: 'Think of a textbook\'s back-of-book index. **Key columns** control how the index is *sorted and searched* (used in `WHERE`, `JOIN`, `ORDER BY`). **`INCLUDE` columns** are extra facts printed neatly at the leaf level so you never have to flip back to the main chapters!',
            },
          },
          {
            heading: '2. Designing a Covering Index with INCLUDE',
            body: [
              'Put **equality** predicates first in the key list (`customer_id`), followed by **inequality / range** or **sort** columns (`ordered_at DESC`). Then place remaining `SELECT`-only columns inside `INCLUDE (...)`.',
              'Keeping non-searchable columns out of the key list keeps the upper B-tree levels slim, avoids the 1,700-byte non-clustered key limit, and lets you include wide `VARCHAR` or `DECIMAL` columns strictly at the leaf level.',
            ],
            tablePreview: {
              title: 'Before vs After Adding INCLUDE Covering Columns',
              columns: ['Metric', 'Index on (customer_id) Only', 'Covering Index + INCLUDE'],
              rows: [
                ['Plan Operator', 'Index Seek + Key Lookup (Nested Loops)', 'Single Index Seek'],
                ['Logical Reads (200 rows)', '~612 pages', '~4 pages'],
                ['CPU / Latency', 'Random page hops', 'Sequential leaf read'],
              ],
            },
          },
          {
            heading: '3. Creating the Covering Index for ByteBite Orders',
            body: [
              'Remember not to over-index: every covering index consumes disk space and slows down writes slightly. Always cover your **highest-frequency, latency-critical** read queries rather than adding every column from the table.',
            ],
            codeBlocks: [
              {
                title: 'Covering Index Eliminating Key Lookups',
                language: 'sql',
                code: `CREATE NONCLUSTERED INDEX IX_orders_customer_recent
ON dbo.orders (customer_id, ordered_at DESC)
INCLUDE (status, total_amount, restaurant_id);
GO

-- Now executes as a PURE Index Seek — zero Key Lookups!
SELECT TOP (20)
  order_id, -- free! clustered key is already in every NC index leaf
  ordered_at,
  status,
  total_amount,
  restaurant_id
FROM dbo.orders
WHERE customer_id = 101
ORDER BY ordered_at DESC;`,
                expectedOutput: `order_id  ordered_at               status     total_amount  restaurant_id
--------  -----------------------  ---------  ------------  -------------
10482     2025-03-04 19:22:10.000  PLACED     34.90         42
10411     2025-03-01 12:08:44.000  DELIVERED  54.50         18`,
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Which column placement strategy creates the best covering index for `SELECT status, total_amount FROM dbo.orders WHERE customer_id = @cid ORDER BY ordered_at DESC`?',
          options: [
            'Put all four columns inside INCLUDE()',
            'Key: (customer_id, ordered_at DESC), INCLUDE: (status, total_amount)',
            'Key: (status, total_amount), INCLUDE: (customer_id, ordered_at)',
            'Key: (ordered_at DESC, total_amount, status, customer_id)',
          ],
          answer: 'Key: (customer_id, ordered_at DESC), INCLUDE: (status, total_amount)',
          explanation: 'Put equality WHERE columns first (customer_id), range/ORDER BY columns next (ordered_at DESC), and SELECT-only columns in INCLUDE() to eliminate Key Lookups while keeping the B-tree keys compact.',
        },
        toolbox: ['Non-Clustered Index', 'Key Lookup', 'Covering Index', 'INCLUDE Columns', 'Equality-Before-Range'],
      },
      {
        id: 'mssql-filtered-columnstore',
        title: 'Filtered Indexes & Columnstore Indexes for Analytics',
        subtitle: 'Shrink OLTP indexes by 95% and accelerate OLAP scans by 10×–100×',
        readTimeMinutes: 10,
        storyHook:
          'At ByteBite, 96% of orders are `DELIVERED`, while the kitchen dispatch screen polls only the **active `PLACED` and `PREPARING` orders** every second. Meanwhile, the analytics team runs nightly `SUM` and `AVG` queries over **100 million historical rows**. SQL Server has a specialized weapon for each workload: **Filtered Indexes** and **Columnstore Indexes**.',
        sections: [
          {
            heading: '1. Filtered Indexes: Tiny, Laser-Focused B-Trees',
            body: [
              'A **Filtered Index** is a non-clustered index with a `WHERE` clause attached. Because it indexes only a tiny subset of rows (for example, active non-delivered orders or non-null promo codes), it uses a fraction of the disk space, stays pinned in RAM, and adds almost zero write overhead for the other 96% of rows.',
              'You can also create a **filtered unique index** (e.g., `WHERE email IS NOT NULL`) to enforce uniqueness only on populated values.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Watch Out for Parameterization with Filtered Indexes',
              text: 'If a stored procedure passes `WHERE status = @st`, SQL Server may refuse to use a filtered index defined with `WHERE status IN (\'PLACED\', \'PREPARING\')` because it cannot guarantee `@st` matches the filter on plan reuse. Put literal filter predicates in the query or use `OPTION (RECOMPILE)`.',
            },
          },
          {
            heading: '2. Columnstore Indexes: Built for Blazing OLAP',
            body: [
              'Traditional B-tree (**Rowstore**) indexes store every column of a row together on an 8 KB page — great for fetching one order, wasteful when aggregating `total_amount` across 100 million rows. A **Columnstore Index** stores data **column by column** in compressed segments (~1 million rows per rowgroup).',
              'Because identical data types sit together, Columnstore achieves **5×–15× compression** and unlocks **Batch Mode execution** (processing 900 rows per CPU instruction cycle instead of row-by-row!). Use a **Clustered Columnstore Index (CCI)** for data warehouse fact tables, or a **Non-Clustered Columnstore Index (NCCI)** on top of an OLTP table for real-time operational analytics (HTAP).',
            ],
            tablePreview: {
              title: 'Rowstore (B-Tree) vs Columnstore Index',
              columns: ['Feature', 'Rowstore (B-Tree)', 'Columnstore Index'],
              rows: [
                ['Physical layout', 'Row by row (8 KB pages)', 'Column by column (compressed segments)'],
                ['Best workload', 'OLTP point lookups & short ranges', 'OLAP scans, GROUP BY, SUM/AVG'],
                ['Compression ratio', '1×–3×', '5×–15× typical'],
                ['Execution mode', 'Row Mode (mostly)', 'Batch Mode (900 rows/vector)'],
              ],
            },
          },
          {
            heading: '3. Creating Both in ByteBite',
            body: [
              'Here is how ByteBite runs a razor-thin Filtered Index for live dispatch alongside a Non-Clustered Columnstore Index for instant dashboard aggregations on the same `dbo.orders` table.',
            ],
            codeBlocks: [
              {
                title: 'Filtered Index (Live Dispatch) + Columnstore (Analytics)',
                language: 'sql',
                code: `-- 1. Filtered Index: indexes only ~4% of active orders!
CREATE NONCLUSTERED INDEX IX_orders_active_dispatch
ON dbo.orders (restaurant_id, ordered_at)
INCLUDE (customer_id, status)
WHERE status IN ('PLACED', 'PREPARING');
GO

-- 2. Non-Clustered Columnstore: HTAP analytics with 10x compression
CREATE NONCLUSTERED COLUMNSTORE INDEX NCCI_orders_analytics
ON dbo.orders (ordered_at, restaurant_id, status, total_amount);
GO

-- Runs in Batch Mode reading ONLY the 3 needed compressed columns!
SELECT
  YEAR(ordered_at) AS sales_year,
  MONTH(ordered_at) AS sales_month,
  SUM(total_amount) AS monthly_gmv
FROM dbo.orders
WHERE status = 'DELIVERED'
GROUP BY YEAR(ordered_at), MONTH(ordered_at)
ORDER BY sales_year, sales_month;`,
                expectedOutput: `sales_year  sales_month  monthly_gmv
----------  -----------  -----------
2025        1            4829100.50
2025        2            5194320.25
2025        3            1842100.75`,
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Which combination of physical storage and CPU execution gives SQL Server Columnstore Indexes their massive speedup on large `SUM`/`GROUP BY` queries?',
          options: [
            'Row-by-row storage with Key Lookups',
            'Column-by-column compressed segments combined with Batch Mode execution',
            'Disabling the Buffer Pool to read straight from tempdb',
            'Automatically converting the table to a Heap',
          ],
          answer: 'Column-by-column compressed segments combined with Batch Mode execution',
          explanation: 'Columnstore reads only the referenced columns with high compression (dramatically cutting I/O) and processes ~900 rows at a time in vectorized Batch Mode.',
        },
        toolbox: ['Filtered Index', 'Clustered Columnstore (CCI)', 'Non-Clustered Columnstore (NCCI)', 'Batch Mode', 'HTAP', 'Rowgroup Compression'],
      },
    ],
  },
  {
    id: 'mssql-ch11-tuning',
    track: 'sqlserver',
    numberLabel: 'Phase 3 · Lesson 11',
    title: 'Query Tuning & Execution Plans',
    tagline: 'Read graphical plans like a DBA, defeat parameter sniffing, and diagnose regressions with Query Store.',
    summary:
      'Learn to read Estimated vs Actual execution plans (Seek, Scan, Key Lookup, Sort, Hash Match), fix Parameter Sniffing in SQL Server 2019/2022 (including PSP optimization), and monitor real query costs using Query Store, DMVs, and STATISTICS IO/TIME.',
    topics: [
      {
        id: 'mssql-execution-plans',
        title: 'Execution Plans: Seek vs Scan, Key Lookup, Sort & Hash Match',
        subtitle: 'Spot the exact operator burning CPU, memory, and disk I/O in seconds',
        readTimeMinutes: 9,
        storyHook:
          'When a ByteBite query runs slow, guessing which index to add is like prescribing medicine without an X-ray. SQL Server\'s **Actual Execution Plan** (read **right-to-left, top-to-bottom**) shows every physical step the engine actually ran — including row-count misestimates and `tempdb` spills.',
        sections: [
          {
            heading: '1. Estimated Plan vs Actual Plan',
            body: [
              'An **Estimated Execution Plan** (`Ctrl+L` in SSMS) compiles the query and shows what the optimizer *expects* to do without executing it — ideal for destructive `UPDATE`/`DELETE` queries or queries that take forever to finish.',
              'An **Actual Execution Plan** (`Ctrl+M` in SSMS) runs the query and overlays **Actual Number of Rows** right beside **Estimated Number of Rows**. Whenever those two numbers diverge by 10× or more, you have found a **cardinality estimation problem** (stale stats, non-SARGable filter, or parameter sniffing).',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Always Look for Thick Arrows & Yellow Warning Icons',
              text: 'Read plans **right-to-left**. Thick arrows represent massive row streams flowing between operators. Yellow exclamation triangles warn of **tempdb spills** (Sort or Hash ran out of memory grant), **implicit conversions** (like `VARCHAR` vs `NVARCHAR`), or **missing index hints**.',
            },
          },
          {
            heading: '2. Six Core Operators Every Developer Must Recognize',
            body: [
              'Memorizing these six operators covers 90% of day-to-day SQL Server tuning interviews and production incidents.',
            ],
            tablePreview: {
              title: 'Key SQL Server Execution Plan Operators',
              columns: ['Operator', 'What It Means', 'Good or Warning?'],
              rows: [
                ['Index Seek', 'Navigates B-tree directly to matching keys', 'Great (fast, selective)'],
                ['Clustered / Index Scan', 'Reads every page in the index', 'Fine on tiny tables; bad on huge tables'],
                ['Key Lookup', 'Random hop back to clustered index for missing cols', 'OK for <20 rows; add INCLUDE for more'],
                ['Nested Loops Join', 'Outer loop seeks inner table per row', 'Great for small-to-indexed joins'],
                ['Hash Match Join / Agg', 'Builds in-memory hash table (spills if tight)', 'Good for large unsorted sets'],
                ['Sort', 'Buffers & sorts rows (yellow icon = tempdb spill!)', 'Expensive — often fixed with index order'],
              ],
            },
          },
          {
            heading: '3. Watch Out for Implicit Conversions (Non-SARGable Filters)',
            body: [
              'One of the sneakiest causes of an unexpected **Index Scan** is passing an `NVARCHAR` literal (`N\'DELIVERED\'`) against a `VARCHAR` column, or wrapping an indexed column in a function like `WHERE YEAR(ordered_at) = 2025`. Both force SQL Server to scan every row! Rewrite date filters as half-open ranges (`>= \'2025-01-01\' AND < \'2026-01-01\'`).',
            ],
            codeBlocks: [
              {
                title: 'Turning a Non-SARGable Scan into an Index Seek',
                language: 'sql',
                code: `-- BAD: YEAR() wraps the column -> forces Clustered Index Scan!
SELECT COUNT(*)
FROM dbo.orders
WHERE YEAR(ordered_at) = 2025;

-- GOOD: SARGable range -> pure Index Seek on ordered_at!
SELECT COUNT(*)
FROM dbo.orders
WHERE ordered_at >= '2025-01-01'
  AND ordered_at <  '2026-01-01';`,
                expectedOutput: `-- Bad:  Clustered Index Scan | Logical reads: 48210
-- Good: Index Seek           | Logical reads:  3140`,
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Which visual clue inside an **Actual Execution Plan** immediately points to stale statistics or a bad cardinality estimate?',
          options: [
            'An Index Seek operator with thin arrows',
            'A huge mismatch between Estimated Number of Rows and Actual Number of Rows',
            'Using INNER JOIN instead of LEFT JOIN',
            'Having a Clustered Index on the primary key',
          ],
          answer: 'A huge mismatch between Estimated Number of Rows and Actual Number of Rows',
          explanation: 'Comparing Estimated vs Actual rows is the fastest way to spot bad statistics, parameter sniffing, or non-SARGable expressions causing poor join and memory grant choices.',
        },
        toolbox: ['Estimated vs Actual Plan', 'Index Seek vs Scan', 'Key Lookup', 'Hash Match', 'Sort Spill', 'SARGable Queries'],
      },
      {
        id: 'mssql-parameter-sniffing',
        title: 'Parameter Sniffing & SQL Server 2022 PSP Optimization',
        subtitle: 'Why the exact same stored procedure is blazing fast at 9 AM and times out at noon',
        readTimeMinutes: 10,
        storyHook:
          'A ByteBite stored procedure `usp_orders_by_status @status` runs in **12 ms** for `\'PREPARING\'` (200 rows), then suddenly freezes for **18 seconds** for `\'DELIVERED\'` (12 million rows). Rebooting fixes it — until the *reverse* happens and `\'PREPARING\'` slows down instead. Welcome to **Parameter Sniffing**.',
        sections: [
          {
            heading: '1. What Parameter Sniffing Actually Is (It\'s a Feature!)',
            body: [
              'When a stored procedure compiles for the **first time**, SQL Server "sniffs" the exact parameter value passed in and builds a tailored plan for that value. That plan is cached and **reused** for every later caller — even when the next caller passes a wildly skewed value.',
              'If `\'PREPARING\'` (200 rows) compiled first, the cached plan uses `Index Seek + Key Lookup + Nested Loops`. When `\'DELIVERED\'` (12 million rows) arrives next, it executes 12 million Key Lookups instead of one clean Scan + Hash Match!',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Think of Shoe Size Caching',
              text: 'If the first customer into ByteBite HQ wears size 5, caching a "one-size-5-fits-all" rule saves time for size-5 visitors — until a size-13 delivery rider walks in and gets jammed.',
            },
          },
          {
            heading: '2. Classic Fixes & When to Use Each',
            body: [
              'Before reaching for any query hint, check whether a **covering index** removes the Key Lookup so one plan works cleanly for both small and large inputs. If skewed plans are genuinely required, pick from the proven options below.',
            ],
            tablePreview: {
              title: 'Proven Fixes for Parameter Sniffing',
              columns: ['Fix', 'How It Works', 'Trade-off'],
              rows: [
                ['OPTION (RECOMPILE)', 'Compiles fresh plan every call', 'Best for infrequent/report procs; CPU spike at 10k req/sec'],
                ['OPTIMIZE FOR UNKNOWN', 'Ignores sniffed value, uses average density', 'Stable middle-ground plan; suboptimal for extreme skew'],
                ['OPTIMIZE FOR (@p = val)', 'Forces plan shape for the common case', 'Predictable; breaks if data distribution shifts'],
                ['SQL Server 2022 PSP', 'Caches multiple plans per param bucket automatically', 'Zero code changes! (compat level 160+)'],
              ],
            },
          },
          {
            heading: '3. SQL Server 2022 Parameter Sensitive Plan (PSP) Optimization',
            body: [
              'SQL Server 2022 (compatibility level **160**) finally solves classic skew automatically with **Parameter Sensitive Plan (PSP) Optimization**. When the engine detects skewed statistics on an equality predicate, it automatically caches up to **3 separate plans** (small, medium, large) under a dispatcher plan — picking the right one at runtime without needing `OPTION (RECOMPILE)`.',
            ],
            codeBlocks: [
              {
                title: 'Handling Skewed Parameters in T-SQL',
                language: 'sql',
                code: `-- Classic report fix: fresh plan for each parameter value
SELECT order_id, customer_id, total_amount
FROM dbo.orders
WHERE status = @status
OPTION (RECOMPILE);

-- Stable average plan: avoids extreme small/large sniffed plans
SELECT order_id, customer_id, total_amount
FROM dbo.orders
WHERE status = @status
OPTION (OPTIMIZE FOR UNKNOWN);

-- SQL Server 2022: Enable PSP automatically via Compatibility Level 160
ALTER DATABASE ByteBiteDB SET COMPATIBILITY_LEVEL = 160;`,
                expectedOutput: `-- With compat level 160, SQL Server 2022 automatically dispatches:
--   @status = 'PREPARING' (200 rows)  -> Index Seek plan
--   @status = 'DELIVERED' (12M rows)  -> Scan / Hash plan`,
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Which fix eliminates Parameter Sniffing for **high-skew equality predicates** automatically with **zero code changes** in SQL Server 2022?',
          options: [
            'Adding WITH (NOLOCK) to every table',
            'Parameter Sensitive Plan (PSP) optimization at Compatibility Level 160',
            'Replacing all WHERE clauses with HAVING',
            'Converting the table to a Heap',
          ],
          answer: 'Parameter Sensitive Plan (PSP) optimization at Compatibility Level 160',
          explanation: 'SQL Server 2022 PSP optimization (enabled at compatibility level 160) automatically stores multiple execution plans per parameter distribution bucket without requiring query hints.',
        },
        toolbox: ['Parameter Sniffing', 'OPTION (RECOMPILE)', 'OPTIMIZE FOR UNKNOWN', 'SQL Server 2022 PSP', 'Compatibility Level 160'],
      },
      {
        id: 'mssql-query-store-dmvs',
        title: 'Query Store, DMVs & SET STATISTICS IO, TIME ON',
        subtitle: 'Measure real logical reads, spot plan regressions, and force known-good plans in 1 click',
        readTimeMinutes: 9,
        storyHook:
          'After a Tuesday night deploy, ByteBite CPU jumps from 22% to 85%. Because the plan cache gets cleared on restarts or memory pressure, legacy DMVs alone cannot tell you what was fast last week. **Query Store** is SQL Server\'s built-in "flight data recorder" — capturing query text, execution plans, and runtime stats persistently across restarts.',
        sections: [
          {
            heading: '1. Immediate Micro-Benchmarking with STATISTICS IO & TIME',
            body: [
              'When tuning a single query in SSMS or Azure Data Studio, stop staring solely at wall-clock seconds — cache warmth makes wall-clock noisy! Run `SET STATISTICS IO, TIME ON;` and focus on **logical reads** (each read = one 8 KB page read from RAM). Reducing logical reads from `48,000` to `12` is an objective, repeatable win regardless of server load.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Golden Tuning Metric: Logical Reads',
              text: 'Every `1` logical read is `8 KB`. `12,800` logical reads = **100 MB** churned through the Buffer Pool just to answer one query. Always optimize logical reads first, then verify CPU time.',
            },
          },
          {
            heading: '2. Finding Top CPU & I/O Offenders with DMVs',
            body: [
              'Dynamic Management Views (DMVs) give you live snapshots of in-memory performance. **`sys.dm_exec_query_stats`** tracks every cached query\'s execution count, CPU time, and logical reads — pairing cleanly with `sys.dm_exec_sql_text()` to pull the actual SQL text. Remember DMVs reset whenever SQL Server restarts.',
            ],
            codeBlocks: [
              {
                title: 'SET STATISTICS IO, TIME + Top-5 Logical Read DMV Query',
                language: 'sql',
                code: `-- 1. Measure exact 8 KB page reads and CPU time for your query
SET STATISTICS IO, TIME ON;
SELECT order_id, total_amount
FROM dbo.orders
WHERE customer_id = 101;
SET STATISTICS IO, TIME OFF;

-- 2. Find top 5 heaviest cached queries by total logical reads
SELECT TOP (5)
  qs.execution_count,
  qs.total_logical_reads,
  qs.total_logical_reads / qs.execution_count AS avg_reads,
  SUBSTRING(st.text, (qs.statement_start_offset / 2) + 1,
    ((CASE qs.statement_end_offset WHEN -1 THEN DATALENGTH(st.text)
      ELSE qs.statement_end_offset END - qs.statement_start_offset) / 2) + 1
  ) AS query_text
FROM sys.dm_exec_query_stats AS qs
CROSS APPLY sys.dm_exec_sql_text(qs.sql_handle) AS st
ORDER BY qs.total_logical_reads DESC;`,
                expectedOutput: `Table 'orders'. Scan count 1, logical reads 4, physical reads 0.
SQL Server Execution Times: CPU time = 0 ms, elapsed time = 2 ms.`,
              },
            ],
          },
          {
            heading: '3. Query Store: Persistent History & Plan Forcing',
            body: [
              'Enabled by default on new **SQL Server 2022** databases (and Azure SQL), **Query Store** stores historical plans and stats inside the database itself. If a Tuesday plan change regresses performance, you can pinpoint the exact `query_id` and old fast `plan_id`, then lock the good plan in place with `sp_query_store_force_plan`. SQL Server 2022 even offers **Automatic Plan Correction** to do this rollback automatically.',
            ],
            codeBlocks: [
              {
                title: 'Enabling Query Store & Forcing a Known-Good Plan',
                language: 'sql',
                code: `-- Enable Query Store (default ON in SQL Server 2022)
ALTER DATABASE ByteBiteDB SET QUERY_STORE = ON
  (OPERATION_MODE = READ_WRITE, CLEANUP_POLICY = (STALE_QUERY_THRESHOLD_DAYS = 30));

-- If plan_id 19 regressed compared to yesterday's fast plan_id 12:
EXEC sp_query_store_force_plan @query_id = 407, @plan_id = 12;`,
                expectedOutput: `Command(s) completed successfully.
-- Plan 12 is now forced persistently for query_id 407 across restarts.`,
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Which built-in SQL Server feature acts as a persistent "flight data recorder" across restarts and lets you revert a regressed execution plan with `sp_query_store_force_plan`?',
          options: [
            'sys.dm_exec_query_stats alone',
            'Query Store',
            'SET NOCOUNT ON',
            'tempdb Window Spool',
          ],
          answer: 'Query Store',
          explanation: 'Unlike in-memory DMVs that clear on restart or memory pressure, Query Store persists query text, plans, and runtime stats inside the database and allows forcing a known-good plan.',
        },
        toolbox: ['Query Store', 'sp_query_store_force_plan', 'sys.dm_exec_query_stats', 'SET STATISTICS IO, TIME ON', 'Logical Reads'],
      },
    ],
  },
  {
    id: 'mssql-ch12-tx-sec-ha',
    track: 'sqlserver',
    numberLabel: 'Phase 3 · Lesson 12',
    title: 'Transactions, Security & High Availability',
    tagline: 'End reader-writer blocking with RCSI, debug deadlocks without NOLOCK bugs, and design Always On HA.',
    summary:
      'Compare all 5 SQL Server isolation levels plus RCSI, diagnose blocking and deadlocks (and why WITH NOLOCK corrupts reads), and implement Logins/Users/Roles, Row-Level Security (RLS), FULL/DIFF/LOG backups, and Always On Availability Groups.',
    topics: [
      {
        id: 'mssql-isolation-rcsi',
        title: 'Isolation Levels & Read Committed Snapshot Isolation (RCSI)',
        subtitle: 'Stop writers from blocking readers without paying Serializable lock costs',
        readTimeMinutes: 10,
        storyHook:
          'Unlike PostgreSQL and Oracle, **on-premises SQL Server defaults to pessimistic locking (`READ COMMITTED`)**: a writer updating an order blocks every dashboard reader trying to read that same order! Turning on **RCSI** switches SQL Server to Oracle/Postgres-style row versioning in `tempdb` — readers **never** block writers, and writers **never** block readers.',
        sections: [
          {
            heading: '1. All 5 Classic Isolation Levels vs RCSI',
            body: [
              'Isolation levels control which concurrency anomalies (dirty reads, non-repeatable reads, phantom reads) a transaction can see. Higher isolation prevents more anomalies but acquires stricter, longer-lived locks.',
            ],
            tablePreview: {
              title: 'SQL Server Isolation Levels & Anomalies',
              columns: ['Isolation Level', 'Dirty Read', 'Non-Repeatable Read', 'Phantom Read', 'Mechanism'],
              rows: [
                ['READ UNCOMMITTED', 'Possible', 'Possible', 'Possible', 'No shared locks (same as NOLOCK)'],
                ['READ COMMITTED (default)', 'Prevented', 'Possible', 'Possible', 'Short shared (S) locks'],
                ['RCSI (DB option)', 'Prevented', 'Possible', 'Possible', 'Row versioning in tempdb (no S locks!)'],
                ['REPEATABLE READ', 'Prevented', 'Prevented', 'Possible', 'Holds S locks until commit'],
                ['SERIALIZABLE', 'Prevented', 'Prevented', 'Prevented', 'Key-range locks (strictest)'],
                ['SNAPSHOT', 'Prevented', 'Prevented', 'Prevented', 'Row versioning (tx-consistent)'],
              ],
            },
          },
          {
            heading: '2. Why RCSI Is Azure SQL\'s Default (and a Huge On-Prem Win)',
            body: [
              'With `READ_COMMITTED_SNAPSHOT ON`, every `UPDATE` or `DELETE` copies the **previous version** of the row into `tempdb`\'s version store. Normal `READ COMMITTED` `SELECT` statements simply read the committed snapshot as of the **start of the statement** — zero shared locks, zero reader-writer blocking, and zero application code changes!',
              'Full `SNAPSHOT` isolation goes one step further: it gives a consistent view as of the **start of the entire transaction**, preventing non-repeatable and phantom reads too (with optimistic update-conflict detection, error `3960`, if two writers modify the same row).',
            ],
            callout: {
              type: 'watch-out',
              title: 'Plan Tempdb Headroom Before Enabling RCSI',
              text: 'Because RCSI writes pre-image row versions into `tempdb`, heavy bulk updates generate extra `tempdb` I/O and version-store growth. In SQL Server 2019+, consider **Accelerated Database Recovery (ADR)** alongside RCSI to keep persistent version store cleanup instant.',
            },
          },
          {
            heading: '3. Enabling RCSI Safely',
            body: [
              'Enabling RCSI requires an exclusive lock on the database (briefly disconnecting open sessions with `ROLLBACK IMMEDIATE` during a maintenance window). Once enabled, every existing app query using default `READ COMMITTED` automatically enjoys lock-free reads.',
            ],
            codeBlocks: [
              {
                title: 'Enabling RCSI on ByteBiteDB',
                language: 'sql',
                code: `-- Run during maintenance window (disconnects active sessions briefly)
ALTER DATABASE ByteBiteDB
SET READ_COMMITTED_SNAPSHOT ON WITH ROLLBACK IMMEDIATE;
GO

-- Verify RCSI and SNAPSHOT flags are active
SELECT name, is_read_committed_snapshot_on, snapshot_isolation_state_desc
FROM sys.databases
WHERE name = 'ByteBiteDB';`,
                expectedOutput: `name        is_read_committed_snapshot_on  snapshot_isolation_state_desc
----------  -----------------------------  -----------------------------
ByteBiteDB  1                              OFF`,
              },
            ],
          },
        ],
        exercise: {
          prompt: 'How does **RCSI** (`READ_COMMITTED_SNAPSHOT ON`) eliminate blocking between writers and default `READ COMMITTED` readers in SQL Server?',
          options: [
            'It allows dirty reads of uncommitted data like NOLOCK',
            'It stores prior committed row versions in tempdb so readers see a snapshot without acquiring shared locks',
            'It locks the entire table in exclusive mode',
            'It converts every transaction to SERIALIZABLE',
          ],
          answer: 'It stores prior committed row versions in tempdb so readers see a snapshot without acquiring shared locks',
          explanation: 'RCSI uses optimistic row versioning in tempdb instead of shared (S) locks, giving statement-level committed reads without blocking writers or reading dirty uncommitted rows.',
        },
        toolbox: ['READ COMMITTED', 'RCSI', 'SNAPSHOT Isolation', 'SERIALIZABLE', 'tempdb Version Store', 'Error 3960'],
      },
      {
        id: 'mssql-locks-deadlocks-nolock',
        title: 'Blocking, Deadlocks & Why WITH (NOLOCK) Corrupts Data',
        subtitle: 'Diagnose live lock chains with DMVs and stop shipping phantom duplicate bugs',
        readTimeMinutes: 9,
        storyHook:
          'When ByteBite\'s finance report runs slow due to blocking, someone suggests slapping **`WITH (NOLOCK)`** onto every `FROM` clause. Instantly the report speeds up — and two weeks later the CFO discovers a **$4,200 accounting discrepancy** because orders were **double-counted or skipped mid-scan**!',
        sections: [
          {
            heading: '1. Blocking vs Deadlocks',
            body: [
              '**Blocking** is normal concurrency wait: Session A holds an exclusive (`X`) lock on row 42; Session B waits patiently until Session A commits. If it waits too long, your dashboard looks frozen.',
              'A **Deadlock** is a circular stalemate: Session A locks `orders` row 1 and wants `customers` row 9; Session B locks `customers` row 9 and wants `orders` row 1. Neither can ever finish! SQL Server\'s lock monitor wakes up every ~5 seconds, picks the cheaper transaction to roll back as the **deadlock victim** (Error **1205**), and lets the survivor succeed. Prevent deadlocks by always accessing tables in the **same consistent order** across transactions and keeping transactions short.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Why WITH (NOLOCK) Is Almost Never the Right Answer',
              text: '`WITH (NOLOCK)` (equivalent to `READ UNCOMMITTED`) does **not** just risk dirty uncommitted reads. If another session triggers a **page split** during your scan, `NOLOCK` can read the **same row twice** OR **skip committed rows completely** — even raising Error 601 (`Could not continue scan with NOLOCK due to data movement`). Use **RCSI** instead!',
            },
          },
          {
            heading: '2. Diagnosing Live Blocking Chains',
            body: [
              'Old-school DBAs run `sp_who2` for a quick glance, looking at the `BlkBy` column. For surgical production diagnostics, query **`sys.dm_os_waiting_tasks`** joined to **`sys.dm_exec_requests`** to see the exact head blocker, wait type (e.g., `LCK_M_X`, `LCK_M_S`), wait duration in milliseconds, and SQL text.',
            ],
            codeBlocks: [
              {
                title: 'Finding Active Blocking Sessions & Wait Types',
                language: 'sql',
                code: `-- Quick legacy glance
EXEC sp_who2 'active';

-- Modern DMV query: pinpoints blocker, victim, wait type & duration
SELECT
  wt.session_id AS waiting_spid,
  wt.blocking_session_id AS blocker_spid,
  wt.wait_type,
  wt.wait_duration_ms,
  st.text AS waiting_sql
FROM sys.dm_os_waiting_tasks AS wt
INNER JOIN sys.dm_exec_requests AS er
  ON er.session_id = wt.session_id
CROSS APPLY sys.dm_exec_sql_text(er.sql_handle) AS st
WHERE wt.blocking_session_id IS NOT NULL
ORDER BY wt.wait_duration_ms DESC;`,
                expectedOutput: `waiting_spid  blocker_spid  wait_type  wait_duration_ms  waiting_sql
------------  ------------  ---------  ----------------  --------------------------------
64            52            LCK_M_S    8420              SELECT SUM(total_amount) FROM dbo.orders...`,
              },
            ],
          },
          {
            heading: '3. Checking Recent Deadlocks Quickly',
            body: [
              'SQL Server automatically captures deadlock graphs inside the built-in **`system_health` Extended Events** ring buffer — no manual trace needed. Always inspect the deadlock graph to find the exact two queries and missing indexes causing the cycle.',
            ],
            tablePreview: {
              title: 'Quick Blocking & Deadlock Playbook',
              columns: ['Symptom', 'First Tool', 'Permanent Fix'],
              rows: [
                ['Readers wait on writers', 'sys.dm_os_waiting_tasks (LCK_M_S)', 'Enable RCSI'],
                ['Long writer waits', 'sp_who2 / sys.dm_exec_requests', 'Shorten transactions, add missing index'],
                ['Error 1205 deadlocks', 'system_health Extended Events XML', 'Consistent table order + covering indexes'],
              ],
            },
          },
        ],
        exercise: {
          prompt: 'Which severe data-accuracy bug can `WITH (NOLOCK)` cause during an active table scan even if no transaction rolls back?',
          options: [
            'It permanently deletes rows from the clustered index',
            'Page splits mid-scan can cause rows to be read twice or skipped completely',
            'It upgrades the isolation level to SERIALIZABLE',
            'It disables all primary key constraints',
          ],
          answer: 'Page splits mid-scan can cause rows to be read twice or skipped completely',
          explanation: 'Beyond dirty reads, WITH (NOLOCK) scans pages without shared locks; page movement/splits during the scan cause missed rows, duplicate rows, or Error 601.',
        },
        toolbox: ['Blocking vs Deadlock', 'Error 1205', 'sp_who2', 'sys.dm_os_waiting_tasks', 'WITH (NOLOCK) Dangers', 'Extended Events'],
      },
      {
        id: 'mssql-security-backups-ag',
        title: 'Security (RLS), Backup Chain & Always On Availability Groups',
        subtitle: 'Lock down multi-tenant rows, survive disasters, and keep ByteBite online 99.99%',
        readTimeMinutes: 10,
        storyHook:
          'ByteBite is ready for enterprise scale: **restaurant partners** must only see their own orders (even inside ad-hoc queries), finance demands **point-in-time recovery** to any second after a human error, and SRE requires **automatic failover** if the primary SQL Server datacenter node dies.',
        sections: [
          {
            heading: '1. Logins vs Users vs Roles & Row-Level Security (RLS)',
            body: [
              'SQL Server separates identity into two layers: a **Login** (server-level authentication — can you enter the building?) maps to a **User** (database-level identity — which rooms can you open?). Always assign permissions to **Database Roles**, never directly to individual users.',
              '**Row-Level Security (RLS)** enforces tenant isolation inside the database engine itself using a `SCHEMA`-bound inline predicate function (`iTVF`) attached to a `SECURITY POLICY`. Restaurant #42 querying `SELECT * FROM dbo.orders` automatically sees only rows where `restaurant_id = 42` — impossible for an app bug to leak!',
            ],
            codeBlocks: [
              {
                title: 'Least-Privilege Role + Row-Level Security (RLS) Policy',
                language: 'sql',
                code: `-- 1. Role-based access inside ByteBiteDB
CREATE ROLE role_partner_readonly;
GRANT SELECT ON dbo.orders TO role_partner_readonly;

-- 2. RLS predicate iTVF (matches SESSION_CONTEXT tenant ID)
CREATE OR ALTER FUNCTION dbo.fn_tenant_filter (@restaurant_id INT)
RETURNS TABLE
WITH SCHEMABINDING
AS
RETURN (
  SELECT 1 AS allowed
  WHERE @restaurant_id = CAST(SESSION_CONTEXT(N'restaurant_id') AS INT)
     OR IS_MEMBER('db_owner') = 1
);
GO

-- 3. Bind predicate to dbo.orders (FILTER blocks reads!)
CREATE SECURITY POLICY dbo.sec_orders_tenant
ADD FILTER PREDICATE dbo.fn_tenant_filter(restaurant_id) ON dbo.orders
WITH (STATE = ON);`,
                expectedOutput: `-- App sets EXEC sp_set_session_context @key=N'restaurant_id', @value=42;
-- SELECT COUNT(*) FROM dbo.orders;  -> returns ONLY restaurant 42's orders!`,
              },
            ],
          },
          {
            heading: '2. The Backup Chain: FULL, DIFFERENTIAL & TRANSACTION LOG',
            body: [
              'Under the **FULL Recovery Model** (mandatory for production OLTP), SQL Server relies on three backup types to support **point-in-time recovery (PITR)** to the exact second before an accidental `DELETE`.',
            ],
            tablePreview: {
              title: 'SQL Server Backup Types & Restore Order',
              columns: ['Backup Type', 'What It Captures', 'Restore Step', 'Typical Schedule'],
              rows: [
                ['FULL', 'Complete database snapshot + active log', '1st (WITH NORECOVERY)', 'Weekly or nightly'],
                ['DIFFERENTIAL (DIFF)', 'All extents changed since last FULL', '2nd (latest DIFF only)', 'Every 4–6 hours'],
                ['TRANSACTION LOG (LOG)', 'All log records since last LOG backup', '3rd (ALL in sequence)', 'Every 5–15 minutes'],
              ],
              caption: 'You need: latest FULL + latest DIFF + every LOG backup since that DIFF to restore to a specific STOPAT timestamp.',
            },
            codeBlocks: [
              {
                title: 'Taking FULL / DIFF / LOG Backups & Point-in-Time Restore',
                language: 'sql',
                code: `-- Backup chain (FULL recovery model)
BACKUP DATABASE ByteBiteDB TO DISK = 'D:\\Backups\\BB_Full.bak' WITH COMPRESSION;
BACKUP DATABASE ByteBiteDB TO DISK = 'D:\\Backups\\BB_Diff.bak' WITH DIFFERENTIAL, COMPRESSION;
BACKUP LOG      ByteBiteDB TO DISK = 'D:\\Backups\\BB_Log1.trn' WITH COMPRESSION;

-- Point-in-Time Restore right before an accidental DELETE at 14:22:00
RESTORE DATABASE ByteBiteDB FROM DISK = 'D:\\Backups\\BB_Full.bak' WITH NORECOVERY;
RESTORE DATABASE ByteBiteDB FROM DISK = 'D:\\Backups\\BB_Diff.bak' WITH NORECOVERY;
RESTORE LOG      ByteBiteDB FROM DISK = 'D:\\Backups\\BB_Log1.trn'
  WITH RECOVERY, STOPAT = '2025-03-04T14:21:55';`,
                expectedOutput: `RESTORE LOG successfully processed 418 pages in 0.194 seconds.
-- ByteBiteDB recovered cleanly to 14:21:55!`,
              },
            ],
          },
          {
            heading: '3. High Availability: Always On Availability Groups (AG)',
            body: [
              '**Always On Availability Groups (AG)** is SQL Server\'s flagship High Availability and Disaster Recovery (HADR) solution. One **Primary Replica** handles writes while shipping transaction log records continuously to up to 8 **Secondary Replicas** (which can serve read-only reporting via `ApplicationIntent=ReadOnly`).',
              'Use **Synchronous Commit** within the same datacenter for **zero data loss (RPO = 0)** and automatic failover via Windows Server Failover Cluster (WSFC) or Pacemaker on Linux. Use **Asynchronous Commit** for cross-region DR replicas so network latency never slows down primary checkout writes.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Remember: HA Is Not a Backup!',
              text: 'If a developer runs `DROP TABLE dbo.orders` on the Primary Replica, Always On faithfully replicates that `DROP TABLE` to every Secondary Replica in milliseconds! Always pair AGs with tested **FULL/DIFF/LOG backups**.',
            },
          },
        ],
        exercise: {
          prompt: 'Which Always On Availability Group commit mode guarantees **zero data loss (RPO = 0)** and enables automatic failover inside the same datacenter?',
          options: [
            'Asynchronous Commit',
            'Synchronous Commit',
            'Log Shipping every 15 minutes',
            'WITH (NOLOCK) Replication',
          ],
          answer: 'Synchronous Commit',
          explanation: 'Synchronous Commit waits for the secondary replica to harden the transaction log record to disk before confirming commit on the primary, guaranteeing RPO = 0 and enabling automatic failover.',
        },
        toolbox: ['Logins vs Users', 'Database Roles', 'Row-Level Security (RLS)', 'FULL / DIFF / LOG Backups', 'STOPAT PITR', 'Always On AG'],
      },
    ],
  },
];

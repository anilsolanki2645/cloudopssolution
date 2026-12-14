import type { TrackId } from '../types/curriculum';

export type DialectId = 'postgres' | 'sqlserver' | 'mysql' | 'oracle' | 'snowflake';
export type ActiveDialectId = 'postgres' | 'sqlserver';

export const DIALECT_META: Record<ActiveDialectId, { name: string; badge: string }> = {
  postgres: { name: 'PostgreSQL', badge: 'PG 16+' },
  sqlserver: { name: 'SQL Server', badge: 'T-SQL' },
};

export interface CodeLine {
  text: string;
  changed?: boolean;
  changeLabel?: string;
}

export interface DialectSnippet {
  fullSql: string;
  lines: CodeLine[];
  engineNote: string;
}

export interface DialectComparison {
  id: string;
  title: string;
  businessQuestion: string;
  schemaLabel: string;
  inputColumns: string[];
  inputRows: (string | number | null)[][];
  dialects: Record<ActiveDialectId, DialectSnippet>;
  prediction?: {
    question: string;
    options: { id: string; label: string; correct: boolean }[];
    explanation: string;
  };
  expectedColumns: string[];
  expectedRows: (string | number | null)[][];
  keyTakeaways: string[];
  relatedTopics: { track: TrackId; chapterId: string; topicId: string; label: string }[];
}

export const DIALECT_COMPARISONS: DialectComparison[] = [
  {
    id: 'top-n-orders',
    title: '1. Top 5 Most Recent Orders (With Tie-Breaker)',
    businessQuestion:
      'Show the five most recent orders. If two orders have the same date, put the higher order ID first.',
    schemaLabel: 'orders(order_id INTEGER PRIMARY KEY, order_date DATE NOT NULL)',
    inputColumns: ['order_id', 'order_date'],
    // Deliberately unsorted input order
    inputRows: [
      [103, '2026-10-04'],
      [108, '2026-10-08'],
      [101, '2026-10-01'],
      [105, '2026-10-05'],
      [104, '2026-10-04'],
      [107, '2026-10-07'],
      [102, '2026-10-02'],
      [106, '2026-10-06'],
    ],
    dialects: {
      postgres: {
        fullSql: `SELECT order_id, order_date
FROM orders
ORDER BY order_date DESC, order_id DESC
LIMIT 5;`,
        lines: [
          { text: 'SELECT order_id, order_date' },
          { text: 'FROM orders' },
          { text: 'ORDER BY order_date DESC, order_id DESC' },
          { text: 'LIMIT 5;', changed: true, changeLabel: 'Changed: LIMIT 5 at end' },
        ],
        engineNote:
          'PostgreSQL places LIMIT 5 after ORDER BY. Standard SQL FETCH FIRST 5 ROWS ONLY also works in PostgreSQL.',
      },
      sqlserver: {
        fullSql: `SELECT TOP (5) order_id, order_date
FROM orders
ORDER BY order_date DESC, order_id DESC;`,
        lines: [
          {
            text: 'SELECT TOP (5) order_id, order_date',
            changed: true,
            changeLabel: 'Changed: TOP (5) after SELECT',
          },
          { text: 'FROM orders' },
          { text: 'ORDER BY order_date DESC, order_id DESC;' },
          { text: ' ' },
        ],
        engineNote:
          'This SQL Server example places TOP (5) right after SELECT. SQL Server also supports ORDER BY ... OFFSET 0 ROWS FETCH NEXT 5 ROWS ONLY (not the only option).',
      },
    },
    prediction: {
      question: 'Which order takes the fifth spot: 103 or 104?',
      options: [
        { id: '104', label: 'Order 104 (2026-10-04)', correct: true },
        { id: '103', label: 'Order 103 (2026-10-04)', correct: false },
      ],
      explanation:
        'Orders 103 and 104 tie on 2026-10-04 right at the 5-row cutoff. Because the second sort key is order_id DESC, 104 beats 103 consistently regardless of input row order.',
    },
    expectedColumns: ['order_id', 'order_date'],
    expectedRows: [
      [108, '2026-10-08'],
      [107, '2026-10-07'],
      [106, '2026-10-06'],
      [105, '2026-10-05'],
      [104, '2026-10-04'],
    ],
    keyTakeaways: [
      'The business rule and ORDER BY clause are identical in both engines.',
      'PostgreSQL places LIMIT 5 at the end; this SQL Server query places TOP (5) after SELECT (OFFSET/FETCH is another valid T-SQL option).',
      'Rows 103 and 104 tie on 2026-10-04 at the cutoff — order_id DESC makes 104 the deterministic 5th row.',
      'Neither LIMIT nor TOP alone guarantees which 5 rows return without ORDER BY, and internal execution plans can differ between engines.',
    ],
    relatedTopics: [
      { track: 'sql', chapterId: 'pg-p1-ch4-pagination', topicId: 'pg-limit-offset', label: 'PG: LIMIT & OFFSET' },
      { track: 'sqlserver', chapterId: 'mssql-ch3-querying', topicId: 'mssql-select-top-ties', label: 'SQL Server: TOP & Ties' },
    ],
  },
  {
    id: 'date-add-7-days',
    title: '2. Date Arithmetic: Add 7 Calendar Days',
    businessQuestion:
      'Compute a 7-day follow-up date from a fixed order_date (no clock functions like CURRENT_DATE or GETDATE()).',
    schemaLabel: 'orders(order_id INTEGER PRIMARY KEY, order_date DATE NOT NULL)',
    inputColumns: ['order_id', 'order_date'],
    inputRows: [
      [101, '2026-10-04'],
      [102, '2026-10-28'],
    ],
    dialects: {
      postgres: {
        fullSql: `SELECT order_id,
       order_date,
       (order_date + INTERVAL '7 days')::DATE AS follow_up_date
FROM orders
ORDER BY order_id;`,
        lines: [
          { text: 'SELECT order_id,' },
          { text: '       order_date,' },
          {
            text: "       (order_date + INTERVAL '7 days')::DATE AS follow_up_date",
            changed: true,
            changeLabel: "Changed: + INTERVAL '7 days' (cast ::DATE)",
          },
          { text: 'FROM orders' },
          { text: 'ORDER BY order_id;' },
        ],
        engineNote:
          "In PostgreSQL, DATE + INTERVAL '7 days' returns TIMESTAMP unless cast with ::DATE (whereas DATE + 7 returns DATE directly).",
      },
      sqlserver: {
        fullSql: `SELECT order_id,
       order_date,
       DATEADD(day, 7, order_date) AS follow_up_date
FROM orders
ORDER BY order_id;`,
        lines: [
          { text: 'SELECT order_id,' },
          { text: '       order_date,' },
          {
            text: '       DATEADD(day, 7, order_date) AS follow_up_date',
            changed: true,
            changeLabel: 'Changed: DATEADD(day, 7, date)',
          },
          { text: 'FROM orders' },
          { text: 'ORDER BY order_id;' },
        ],
        engineNote:
          'SQL Server DATEADD(day, 7, order_date) preserves the input DATE type when order_date is DATE.',
      },
    },
    expectedColumns: ['order_id', 'order_date', 'follow_up_date'],
    expectedRows: [
      [101, '2026-10-04', '2026-10-11'],
      [102, '2026-10-28', '2026-11-04'],
    ],
    keyTakeaways: [
      'Both queries add 7 calendar days deterministically using fixed column inputs.',
      "Watch output types: PostgreSQL DATE + INTERVAL returns TIMESTAMP unless cast to ::DATE; SQL Server DATEADD on a DATE returns DATE.",
      'Always test month-end rollovers (2026-10-28 → 2026-11-04).',
    ],
    relatedTopics: [
      { track: 'sql', chapterId: 'pg-p2-ch6-datatypes', topicId: 'pg-datatypes-text-dates', label: 'PG: Dates & INTERVAL' },
      { track: 'sqlserver', chapterId: 'mssql-ch2-datatypes', topicId: 'mssql-datetime2-identity', label: 'SQL Server: Dates' },
    ],
  },
  {
    id: 'missing-values-coalesce',
    title: '3. Handling Missing Values: Shared COALESCE',
    businessQuestion:
      "Replace missing coupon_code values (NULL) with 'NONE' across both PostgreSQL and SQL Server.",
    schemaLabel: 'orders(order_id INTEGER PRIMARY KEY, coupon_code VARCHAR(20) NULL)',
    inputColumns: ['order_id', 'coupon_code'],
    inputRows: [
      [101, 'SAVE10'],
      [102, null],
      [103, null],
    ],
    dialects: {
      postgres: {
        fullSql: `SELECT order_id,
       COALESCE(coupon_code, 'NONE') AS applied_coupon
FROM orders
ORDER BY order_id;`,
        lines: [
          { text: 'SELECT order_id,' },
          {
            text: "       COALESCE(coupon_code, 'NONE') AS applied_coupon",
            changed: false,
            changeLabel: 'Shared ANSI SQL: COALESCE works identically',
          },
          { text: 'FROM orders' },
          { text: 'ORDER BY order_id;' },
        ],
        engineNote:
          'Nothing needs changing! COALESCE is standard ANSI SQL supported identically in PostgreSQL and SQL Server.',
      },
      sqlserver: {
        fullSql: `SELECT order_id,
       COALESCE(coupon_code, 'NONE') AS applied_coupon
FROM orders
ORDER BY order_id;`,
        lines: [
          { text: 'SELECT order_id,' },
          {
            text: "       COALESCE(coupon_code, 'NONE') AS applied_coupon",
            changed: false,
            changeLabel: 'Shared ANSI SQL: COALESCE works identically',
          },
          { text: 'FROM orders' },
          { text: 'ORDER BY order_id;' },
        ],
        engineNote:
          "Prefer COALESCE over T-SQL ISNULL(col, 'NONE'): ISNULL takes only 2 arguments and truncates the fallback to the first argument's column length/type.",
      },
    },
    expectedColumns: ['order_id', 'applied_coupon'],
    expectedRows: [
      [101, 'SAVE10'],
      [102, 'NONE'],
      [103, 'NONE'],
    ],
    keyTakeaways: [
      'Sometimes the best cross-dialect lesson is that nothing needs changing — COALESCE is portable ANSI SQL.',
      'In SQL Server, ISNULL(a, b) is engine-specific, accepts only 2 arguments, and forces the return type/length of argument a (which can silently truncate!).',
      'COALESCE accepts 2 or more arguments and uses standard SQL type precedence.',
    ],
    relatedTopics: [
      { track: 'sql', chapterId: 'pg-p1-ch3-where', topicId: 'pg-three-valued-null', label: 'PG: NULL Logic' },
      { track: 'sqlserver', chapterId: 'mssql-ch3-querying', topicId: 'mssql-where-collations-nulls', label: 'SQL Server: NULLs' },
    ],
  },
];

/**
 * Pure reference model for the Top-N orders business rule:
 * Sort by order_date DESC, then order_id DESC, and take the first `limit` rows.
 */
export function computeTopNOrders(
  rows: (string | number | null)[][],
  limit = 5
): (string | number | null)[][] {
  return [...rows]
    .sort((a, b) => {
      const dateA = String(a[1] ?? '');
      const dateB = String(b[1] ?? '');
      if (dateA !== dateB) return dateB.localeCompare(dateA);
      return Number(b[0] ?? 0) - Number(a[0] ?? 0);
    })
    .slice(0, limit);
}

export type SqlCell = string | number | null;

export interface FixtureSpec {
  id: string;
  label: string;
  seedSql: string;
  expectedRows: SqlCell[][];
}

export type MistakeTag =
  | 'unmatched-rows'
  | 'filter-placement'
  | 'pending-row-leaked'
  | 'collapsed-multi-orders'
  | 'sort-order'
  | 'wrong-columns'
  | 'syntax-error';

export interface GradeFeedback {
  passed: boolean;
  message: string;
  details: string[];
  mistakeTags: MistakeTag[];
}

export const PRIMARY_FIXTURE: FixtureSpec = {
  id: 'primary-customers',
  label: 'Fixture 1 (Asha, Ravi, Mira)',
  seedSql: `
    CREATE TABLE customers (
      customer_id INTEGER PRIMARY KEY,
      name TEXT NOT NULL
    );
    CREATE TABLE orders (
      order_id INTEGER PRIMARY KEY,
      customer_id INTEGER NOT NULL,
      status TEXT NOT NULL
    );
    INSERT INTO customers (customer_id, name) VALUES
      (101, 'Asha'),
      (102, 'Ravi'),
      (103, 'Mira');
    INSERT INTO orders (order_id, customer_id, status) VALUES
      (501, 101, 'paid'),
      (502, 103, 'pending');
  `,
  expectedRows: [
    [101, 501],
    [102, null],
    [103, null],
  ],
};

export const SECONDARY_FIXTURE: FixtureSpec = {
  id: 'secondary-customers',
  label: 'Fixture 2 (Multi-order & Pending-only)',
  seedSql: `
    CREATE TABLE customers (
      customer_id INTEGER PRIMARY KEY,
      name TEXT NOT NULL
    );
    CREATE TABLE orders (
      order_id INTEGER PRIMARY KEY,
      customer_id INTEGER NOT NULL,
      status TEXT NOT NULL
    );
    INSERT INTO customers (customer_id, name) VALUES
      (201, 'Kiran'),
      (202, 'Neha'),
      (203, 'Dev');
    INSERT INTO orders (order_id, customer_id, status) VALUES
      (601, 201, 'paid'),
      (602, 201, 'paid'),
      (603, 202, 'pending');
  `,
  expectedRows: [
    [201, 601],
    [201, 602],
    [202, null],
    [203, null],
  ],
};

export const TRANSFER_FIXTURE: FixtureSpec = {
  id: 'transfer-accounts',
  label: 'Transfer Scenario (Accounts & Invoices)',
  seedSql: `
    CREATE TABLE accounts (
      account_id INTEGER PRIMARY KEY,
      company TEXT NOT NULL
    );
    CREATE TABLE invoices (
      invoice_id INTEGER PRIMARY KEY,
      account_id INTEGER NOT NULL,
      state TEXT NOT NULL
    );
    INSERT INTO accounts (account_id, company) VALUES
      (301, 'Northwind Bakery'),
      (302, 'Cedar Logistics'),
      (303, 'Summit Cafe');
    INSERT INTO invoices (invoice_id, account_id, state) VALUES
      (701, 301, 'settled'),
      (702, 301, 'settled'),
      (703, 302, 'void');
  `,
  expectedRows: [
    [301, 701],
    [301, 702],
    [302, null],
    [303, null],
  ],
};

export const BROKEN_STARTER_SQL = `SELECT c.customer_id, o.order_id
FROM customers AS c
LEFT JOIN orders AS o
  ON c.customer_id = o.customer_id
WHERE o.status = 'paid'
ORDER BY c.customer_id, o.order_id;`;

export const REFERENCE_SOLUTION_SQL = `SELECT c.customer_id, o.order_id
FROM customers AS c
LEFT JOIN orders AS o
  ON c.customer_id = o.customer_id
 AND o.status = 'paid'
ORDER BY c.customer_id, o.order_id;`;

export const TRANSFER_STARTER_SQL = `SELECT a.account_id, i.invoice_id
FROM accounts AS a
LEFT JOIN invoices AS i
  ON a.account_id = i.account_id
WHERE i.state = 'settled'
ORDER BY a.account_id, i.invoice_id;`;

export const TRANSFER_REFERENCE_SQL = `SELECT a.account_id, i.invoice_id
FROM accounts AS a
LEFT JOIN invoices AS i
  ON a.account_id = i.account_id
 AND i.state = 'settled'
ORDER BY a.account_id, i.invoice_id;`;

export const PREDICT_OPTIONS = [
  { id: '101-only', label: '101 only (1 row)', correct: true },
  { id: '101-103', label: '101 and 103 (2 rows)', correct: false },
  { id: 'all-three', label: '101, 102, and 103 (3 rows)', correct: false },
] as const;

export const HINTS_3_LEVEL = [
  {
    level: 1,
    title: 'Level 1 — Guiding Question',
    body: 'Which clause runs after LEFT JOIN has already padded unmatched rows with NULL on the right side?',
  },
  {
    level: 2,
    title: 'Level 2 — Core Concept',
    body: "Move o.status = 'paid' into the ON clause (or filter orders in a right-side subquery/CTE) so 'paid' restricts which orders match without discarding left-side customers.",
  },
  {
    level: 3,
    title: 'Level 3 — Full Reference Query',
    body: REFERENCE_SOLUTION_SQL,
    isSql: true,
  },
] as const;

function normCell(v: SqlCell): string {
  if (v === null || v === undefined) return 'NULL';
  return String(v);
}

function rowsMatchExactly(actual: SqlCell[][], expected: SqlCell[][]): boolean {
  if (actual.length !== expected.length) return false;
  for (let i = 0; i < expected.length; i++) {
    if (actual[i].length !== expected[i].length) return false;
    for (let j = 0; j < expected[i].length; j++) {
      if (normCell(actual[i][j]) !== normCell(expected[i][j])) return false;
    }
  }
  return true;
}

function sameMultisetUnsorted(actual: SqlCell[][], expected: SqlCell[][]): boolean {
  if (actual.length !== expected.length) return false;
  const sig = (r: SqlCell[]) => r.map(normCell).join('|');
  const a = actual.map(sig).sort();
  const b = expected.map(sig).sort();
  return a.every((val, idx) => val === b[idx]);
}

/**
 * Pure grading function that checks student query output against both Fixture 1 and Fixture 2
 * (or Transfer fixture), catching missing NULL rows, leaked pending IDs, lost multi-orders, and sort issues.
 */
export function gradeLeftJoinOutputs(
  primaryCols: string[],
  primaryRows: SqlCell[][],
  secondaryCols?: string[],
  secondaryRows?: SqlCell[][]
): GradeFeedback {
  const tags: MistakeTag[] = [];
  const details: string[] = [];

  if (primaryCols.length !== 2) {
    return {
      passed: false,
      message: `Expected 2 columns (customer_id, order_id), got ${primaryCols.length}.`,
      details: ['Select only the customer ID and order ID columns.'],
      mistakeTags: ['wrong-columns'],
    };
  }

  // Specific diagnostics for Fixture 1
  const custIds = new Set(primaryRows.map((r) => normCell(r[0])));
  const missingCusts = ['101', '102', '103'].filter((id) => !custIds.has(id));
  if (missingCusts.length > 0) {
    tags.push('unmatched-rows', 'filter-placement');
    details.push(
      `Customer${missingCusts.length > 1 ? 's' : ''} ${missingCusts.join(' and ')} ${
        missingCusts.length > 1 ? 'are' : 'is'
      } missing — a WHERE filter on the right table removes rows after LEFT JOIN.`
    );
  }

  const row103 = primaryRows.find((r) => normCell(r[0]) === '103');
  if (row103 && row103[1] !== null && row103[1] !== undefined) {
    tags.push('pending-row-leaked');
    details.push(
      `Customer 103 has pending order ID ${normCell(row103[1])}; expected NULL because pending orders must not match.`
    );
  }

  const primaryExact = rowsMatchExactly(primaryRows, PRIMARY_FIXTURE.expectedRows);
  if (!primaryExact && details.length === 0) {
    if (sameMultisetUnsorted(primaryRows, PRIMARY_FIXTURE.expectedRows)) {
      tags.push('sort-order');
      details.push('Your rows match, but sort order is off — add ORDER BY c.customer_id, o.order_id.');
    } else {
      tags.push('filter-placement');
      details.push('Output on Fixture 1 does not match expected rows (101→501, 102→NULL, 103→NULL).');
    }
  }

  if (secondaryCols && secondaryRows) {
    if (secondaryCols.length !== 2) {
      tags.push('wrong-columns');
      details.push(`Fixture 2 returned ${secondaryCols.length} columns instead of 2.`);
    } else {
      const secondaryExact = rowsMatchExactly(secondaryRows, SECONDARY_FIXTURE.expectedRows);
      if (!secondaryExact) {
        const count201 = secondaryRows.filter((r) => normCell(r[0]) === '201').length;
        if (count201 < 2) {
          tags.push('collapsed-multi-orders');
          details.push(
            'On Fixture 2, customer 201 has two paid orders (601 and 602) — avoid DISTINCT or GROUP BY that drops the second order.'
          );
        }
        const row202 = secondaryRows.find((r) => normCell(r[0]) === '202');
        if (!row202) {
          tags.push('unmatched-rows');
          details.push('On Fixture 2, customer 202 (pending-only) was dropped; expected (202, NULL).');
        } else if (row202[1] !== null) {
          tags.push('pending-row-leaked');
          details.push(`On Fixture 2, customer 202 returned order ${normCell(row202[1])}; expected NULL.`);
        }
        if (details.length === 0 && sameMultisetUnsorted(secondaryRows, SECONDARY_FIXTURE.expectedRows)) {
          tags.push('sort-order');
          details.push('Fixture 2 rows are correct but unsorted — sort by customer_id, then order_id.');
        } else if (details.length === 0) {
          tags.push('filter-placement');
          details.push('Fixture 2 check failed (handles multi-order 201 and pending-only 202).');
        }
      }
    }
  }

  const passed = details.length === 0 && primaryExact;
  return {
    passed,
    message: passed
      ? 'Passed both Fixture 1 and Fixture 2! All unmatched and pending-only customers are preserved with NULL, and multiple paid orders are kept.'
      : details[0],
    details,
    mistakeTags: Array.from(new Set(tags)),
  };
}

export function gradeTransferOutput(cols: string[], rows: SqlCell[][]): GradeFeedback {
  if (cols.length !== 2) {
    return {
      passed: false,
      message: `Expected 2 columns (account_id, invoice_id), got ${cols.length}.`,
      details: ['Select account_id and invoice_id.'],
      mistakeTags: ['wrong-columns'],
    };
  }
  if (rowsMatchExactly(rows, TRANSFER_FIXTURE.expectedRows)) {
    return {
      passed: true,
      message: 'Transfer Challenge solved! You applied the ON-clause rule to a new schema and status.',
      details: [],
      mistakeTags: [],
    };
  }
  if (sameMultisetUnsorted(rows, TRANSFER_FIXTURE.expectedRows)) {
    return {
      passed: false,
      message: 'Rows match, but sort by a.account_id, i.invoice_id.',
      details: ['Add ORDER BY a.account_id, i.invoice_id.'],
      mistakeTags: ['sort-order'],
    };
  }
  return {
    passed: false,
    message: 'Check accounts 302 (void invoice → NULL) and 303 (no invoice → NULL), and keep both settled invoices for 301.',
    details: ['Expected: (301, 701), (301, 702), (302, NULL), (303, NULL).'],
    mistakeTags: ['filter-placement'],
  };
}

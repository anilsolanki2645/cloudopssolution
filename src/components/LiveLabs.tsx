import { useEffect, useState } from 'react';
import { Play, RotateCcw, Database, Code2, Table as TableIcon, Loader2 } from 'lucide-react';
import {
  executeSqlQuery,
  getSeededDatabase,
  listTablesWithCounts,
  type SqlExecutionResult,
} from '../utils/sqlEngine';
import { executePythonCode, type PythonExecutionResult } from '../utils/pythonEngine';

interface LiveLabsProps {
  initialTab: 'sql' | 'python';
  initialSql: string;
  initialPython: string;
  onLabRun?: () => void;
}

const SQL_PRESETS: { label: string; sql: string }[] = [
  {
    label: 'Ch 1–2: SELECT from my_contacts',
    sql: `SELECT first_name, last_name, profession, location\nFROM my_contacts\nWHERE location LIKE '%CA'\nORDER BY first_name;`,
  },
  {
    label: 'Ch 2: Easy Drinks (IN & BETWEEN)',
    sql: `SELECT drink_name, cost, calories\nFROM drink_info\nWHERE calories BETWEEN 20 AND 100\n  AND color IN ('yellow', 'orange', 'green')\nORDER BY cost DESC;`,
  },
  {
    label: 'Ch 6: Cookie Sales GROUP BY',
    sql: `SELECT first_name,\n       ROUND(SUM(sales), 2) AS total_sales,\n       ROUND(AVG(sales), 2) AS avg_sale,\n       COUNT(*) AS days_sold\nFROM cookie_sales\nGROUP BY first_name\nORDER BY total_sales DESC;`,
  },
  {
    label: 'Ch 8 & 10: LEFT OUTER JOIN (boys & toys)',
    sql: `SELECT b.boy, t.toy\nFROM boys b\nLEFT OUTER JOIN toys t\n  ON b.toy_id = t.toy_id;`,
  },
  {
    label: 'Ch 10: Self-Join clown_info (bosses)',
    sql: `SELECT c1.name AS clown, c2.name AS boss\nFROM clown_info c1\nLEFT JOIN clown_info c2\n  ON c1.boss_id = c2.id;`,
  },
  {
    label: 'Ch 9: Subquery (job_listings)',
    sql: `SELECT mc.first_name, mc.last_name, jc.title AS current_role, jc.salary\nFROM my_contacts mc\nJOIN job_current jc ON mc.contact_id = jc.contact_id\nWHERE jc.salary < (SELECT AVG(salary) FROM job_listings);`,
  },
];

const PYTHON_PRESETS: { label: string; code: string }[] = [
  {
    label: 'Ch 2: panic.py ("Don\'t panic!")',
    code: `phrase = "Don't panic!"
plist = list(phrase)
print(phrase)
print(plist)

for i in range(4):
    plist.pop()
plist.pop(0)
plist.remove("'")
plist.extend([plist.pop(), plist.pop()])
plist.insert(2, plist.pop(3))

new_phrase = ''.join(plist)
print(plist)
print(new_phrase)`,
  },
  {
    label: 'Ch 3: Vowel Frequency Dict',
    code: `vowels = ['a', 'e', 'i', 'o', 'u']
word = "Milliways - The Restaurant at the End of the Universe"
found = {}

for letter in word.lower():
    if letter in vowels:
        found.setdefault(letter, 0)
        found[letter] += 1

for k, v in sorted(found.items()):
    print(f"{k} was found {v} time(s).")`,
  },
  {
    label: 'Ch 4: vsearch Module Functions',
    code: `import vsearch

phrase = "CloudOpsSolution builds SQL and Python skills"
print("Vowels found:", sorted(vsearch.search4vowels(phrase)))
print("Custom letters 'csp':", sorted(vsearch.search4letters(phrase.lower(), 'csp')))`,
  },
  {
    label: 'Ch 8–9: OOP CountFromBy Class',
    code: `class CountFromBy:
    def __init__(self, v: int = 0, i: int = 1) -> None:
        self.val = v
        self.incr = i

    def increase(self) -> None:
        self.val += self.incr

    def __repr__(self) -> str:
        return str(self.val)

c = CountFromBy(100, 10)
c.increase()
c.increase()
print("Counter value:", c)`,
  },
  {
    label: 'Ch 12: buzzers.csv Comprehensions',
    code: `import csv
from datetime import datetime

with open('buzzers.csv') as data:
    ignore = data.readline()
    flights = {}
    for line in data:
        k, v = line.strip().split(',')
        flights[k] = v

# Dictionary comprehension to transform AM/PM & title case
fts = {
    datetime.strptime(k, '%H:%M').strftime('%I:%M %p'): v.title()
    for k, v in flights.items()
}
print("Formatted schedule:", fts)

# Reverse lookup with nested comprehension
when = {dest: [k for k, v in fts.items() if v == dest] for dest in set(fts.values())}
print("Grouped by destination:", when)`,
  },
];

export function LiveLabs({ initialTab, initialSql, initialPython, onLabRun }: LiveLabsProps) {
  const [activeTab, setActiveTab] = useState<'sql' | 'python'>(initialTab);
  const [sqlText, setSqlText] = useState(initialSql || SQL_PRESETS[0].sql);
  const [pyText, setPyText] = useState(initialPython || PYTHON_PRESETS[0].code);

  const [sqlResult, setSqlResult] = useState<SqlExecutionResult | null>(null);
  const [tables, setTables] = useState<{ name: string; count: number }[]>([]);
  const [sqlLoading, setSqlLoading] = useState(false);

  const [pyResult, setPyResult] = useState<PythonExecutionResult | null>(null);
  const [pyLoading, setPyLoading] = useState(false);

  const refreshTables = async () => {
    const t = await listTablesWithCounts();
    setTables(t);
  };

  useEffect(() => {
    let cancelled = false;
    if (activeTab === 'sql') {
      listTablesWithCounts().then((t) => {
        if (!cancelled) setTables(t);
      });
    }
    return () => {
      cancelled = true;
    };
  }, [activeTab]);

  const runSql = async (queryOverride?: string) => {
    setSqlLoading(true);
    const res = await executeSqlQuery(queryOverride ?? sqlText);
    setSqlResult(res);
    if (!res.error) onLabRun?.();
    await refreshTables();
    setSqlLoading(false);
  };

  const resetSqlDb = async () => {
    setSqlLoading(true);
    await getSeededDatabase(true);
    await refreshTables();
    setSqlResult({ results: [], rowsModified: 0 });
    setSqlLoading(false);
  };

  const runPython = async () => {
    setPyLoading(true);
    const res = await executePythonCode(pyText);
    setPyResult(res);
    if (!res.error) onLabRun?.();
    setPyLoading(false);
  };

  return (
    <main className="container">
      <div className="section-header" style={{ marginTop: 0 }}>
        <div>
          <div className="section-kicker">Interactive Browser Sandboxes</div>
          <h2>CloudOpsSolution Live SQL &amp; Python 3 Labs</h2>
          <p className="section-sub">
            Practice queries directly on pre-seeded relational SQL tables (SQLite WASM) or run Python 3 code in real
            time (Pyodide WebAssembly).
          </p>
        </div>

        <div className="track-tabs">
          <button
            type="button"
            className={`track-tab-btn ${activeTab === 'sql' ? 'active' : ''}`}
            onClick={() => setActiveTab('sql')}
          >
            <Database size={15} style={{ verticalAlign: 'text-bottom', marginRight: 6 }} />
            SQL Lab (Pre-seeded DB)
          </button>
          <button
            type="button"
            className={`track-tab-btn ${activeTab === 'python' ? 'active' : ''}`}
            onClick={() => setActiveTab('python')}
          >
            <Code2 size={15} style={{ verticalAlign: 'text-bottom', marginRight: 6 }} />
            Python 3 Lab (Pyodide)
          </button>
        </div>
      </div>

      {activeTab === 'sql' ? (
        <div className="labs-grid">
          <div>
            <div className="chip-row">
              {SQL_PRESETS.map((p) => (
                <button
                  key={p.label}
                  type="button"
                  className="preset-chip"
                  onClick={() => setSqlText(p.sql)}
                >
                  {p.label}
                </button>
              ))}
            </div>

            <textarea
              className="editor-textarea"
              value={sqlText}
              onChange={(e) => setSqlText(e.target.value)}
              spellCheck={false}
              aria-label="SQL Query Editor"
            />

            <div style={{ display: 'flex', gap: '0.65rem', marginTop: '0.75rem', flexWrap: 'wrap' }}>
              <button type="button" className="btn-primary" onClick={() => runSql()} disabled={sqlLoading}>
                {sqlLoading ? <Loader2 size={16} /> : <Play size={16} />}
                Execute SQL
              </button>
              <button type="button" className="btn-secondary" onClick={resetSqlDb} disabled={sqlLoading}>
                <RotateCcw size={15} />
                Reset Seeded Database
              </button>
            </div>

            {sqlResult && (
              <div style={{ marginTop: '1.25rem' }}>
                {sqlResult.error ? (
                  <div className="callout callout-watch-out">
                    <div className="callout-title">SQL Error</div>
                    <p>
                      <code>{sqlResult.error}</code>
                    </p>
                  </div>
                ) : sqlResult.results.length === 0 ? (
                  <div className="callout callout-anatomy">
                    <div className="callout-title">Statement Executed</div>
                    <p>
                      Query succeeded. Rows modified: <strong>{sqlResult.rowsModified}</strong>. Click any table on
                      the right to inspect updated rows.
                    </p>
                  </div>
                ) : (
                  sqlResult.results.map((r, idx) => (
                    <div key={idx} className="table-card">
                      <div className="table-card-head">
                        <TableIcon size={15} color="var(--brand)" />
                        Result Set ({r.values.length} row{r.values.length === 1 ? '' : 's'})
                      </div>
                      <div className="table-scroll">
                        <table className="data-table">
                          <thead>
                            <tr>
                              {r.columns.map((c) => (
                                <th key={c}>{c}</th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {r.values.map((row, rIdx) => (
                              <tr key={rIdx}>
                                {row.map((cell, cIdx) => (
                                  <td key={cIdx}>
                                    {cell === null ? <span className="null-pill">NULL</span> : String(cell)}
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>

          {/* Seeded Schema Inspector */}
          <aside className="table-card" style={{ margin: 0 }}>
            <div className="table-card-head">
              <Database size={15} color="var(--accent-sql)" />
              Pre-Seeded Tables (Click to Preview)
            </div>
            <div style={{ padding: '0.75rem', display: 'grid', gap: '0.4rem' }}>
              {tables.map((t) => (
                <button
                  key={t.name}
                  type="button"
                  className="topic-nav-btn"
                  style={{ border: '1px solid var(--border)', background: 'var(--bg-subtle)' }}
                  onClick={() => {
                    const q = `SELECT * FROM ${t.name} LIMIT 25;`;
                    setSqlText(q);
                    runSql(q);
                  }}
                >
                  <code>{t.name}</code>
                  <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>{t.count} rows</span>
                </button>
              ))}
            </div>
            <div className="table-caption">
              Note: This live browser sandbox uses SQLite WASM. Minor MySQL syntax such as{' '}
              <code>AUTO_INCREMENT</code> or <code>DESC table</code> maps to <code>AUTOINCREMENT</code> and{' '}
              <code>PRAGMA table_info(table)</code>.
            </div>
          </aside>
        </div>
      ) : (
        <div className="labs-grid">
          <div>
            <div className="chip-row">
              {PYTHON_PRESETS.map((p) => (
                <button
                  key={p.label}
                  type="button"
                  className="preset-chip"
                  onClick={() => setPyText(p.code)}
                >
                  {p.label}
                </button>
              ))}
            </div>

            <textarea
              className="editor-textarea"
              value={pyText}
              onChange={(e) => setPyText(e.target.value)}
              spellCheck={false}
              aria-label="Python 3 Code Editor"
            />

            <div style={{ display: 'flex', gap: '0.65rem', marginTop: '0.75rem', alignItems: 'center' }}>
              <button type="button" className="btn-primary" onClick={runPython} disabled={pyLoading}>
                {pyLoading ? <Loader2 size={16} /> : <Play size={16} />}
                {pyLoading ? 'Starting Python 3 Runtime...' : 'Run Python 3'}
              </button>
              <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                First run downloads Pyodide WASM (~few seconds), subsequent runs are instant!
              </span>
            </div>

            {pyResult && (
              <div style={{ marginTop: '1.25rem' }}>
                {pyResult.error ? (
                  <div className="callout callout-watch-out">
                    <div className="callout-title">Runtime Notice</div>
                    <p>{pyResult.error}</p>
                  </div>
                ) : (
                  <div className="code-card">
                    <div className="code-card-head">
                      <span>
                        <strong>PYTHON 3 OUTPUT</strong>
                      </span>
                    </div>
                    <pre className="code-pre" style={{ color: '#86efac' }}>
                      {pyResult.stdout || '(No stdout printed)'}
                    </pre>
                    {pyResult.stderr && (
                      <div className="code-output-preview" style={{ color: '#fca5a5' }}>
                        {pyResult.stderr}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          <aside className="table-card" style={{ margin: 0 }}>
            <div className="table-card-head">
              <Code2 size={15} color="var(--accent-py)" />
              Pre-Loaded Virtual Files
            </div>
            <div style={{ padding: '0.9rem', fontSize: '0.84rem', color: 'var(--text-secondary)', display: 'grid', gap: '0.7rem' }}>
              <div>
                <strong><code>buzzers.csv</code></strong>
                <p style={{ margin: '0.2rem 0 0' }}>
                  Flight times &amp; destinations dataset for CSV parsing, comprehensions, and generator exercises!
                </p>
              </div>
              <div>
                <strong><code>todos.txt</code></strong>
                <p style={{ margin: '0.2rem 0 0' }}>
                  Sample text log file for testing <code>with open('todos.txt')</code> in Chapter 6.
                </p>
              </div>
              <div>
                <strong><code>vsearch.py</code></strong>
                <p style={{ margin: '0.2rem 0 0' }}>
                  Your reusable module from Chapter 4 exporting <code>search4vowels</code> and{' '}
                  <code>search4letters</code>.
                </p>
              </div>
            </div>
          </aside>
        </div>
      )}
    </main>
  );
}

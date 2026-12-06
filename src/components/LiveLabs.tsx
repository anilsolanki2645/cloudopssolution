import { useEffect, useState } from 'react';
import { Play, RotateCcw, Database, Code2, Table as TableIcon, Loader2, Trophy, CheckCircle2 } from 'lucide-react';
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

interface SqlChallenge {
  id: string;
  title: string;
  prompt: string;
  starterSql: string;
  expectedRowsJson: string;
  hint: string;
}

const SQL_CHALLENGES: SqlChallenge[] = [
  {
    id: 'sql-ch1',
    title: 'Challenge 1: Filter Austin Contacts',
    prompt: "Query `my_contacts` and return `first_name, last_name` for everyone in `'Austin, TX'`.",
    starterSql: `SELECT first_name, last_name\nFROM my_contacts\nWHERE location = '';`,
    expectedRowsJson: JSON.stringify([['Nigel', 'Funches']]),
    hint: "Set WHERE location = 'Austin, TX'",
  },
  {
    id: 'sql-ch2',
    title: 'Challenge 2: Top Cookie Seller',
    prompt: 'Return `first_name, ROUND(SUM(sales), 2) AS total_sales` for the #1 highest-selling person in `cookie_sales`.',
    starterSql: `SELECT first_name, ROUND(SUM(sales), 2) AS total_sales\nFROM cookie_sales\nGROUP BY first_name\nORDER BY total_sales DESC\nLIMIT 1;`,
    expectedRowsJson: JSON.stringify([['Lindsey', 58.8]]),
    hint: 'Group by first_name, order by total_sales DESC, and LIMIT 1.',
  },
  {
    id: 'sql-ch3',
    title: 'Challenge 3: 2nd Highest Salary',
    prompt: 'Classic interview question: Return the 2nd highest `salary` from `job_current` (single row, single column).',
    starterSql: `SELECT salary\nFROM job_current\nORDER BY salary DESC\nLIMIT 1 OFFSET 1;`,
    expectedRowsJson: JSON.stringify([[92000]]),
    hint: 'Sort salary DESC and use LIMIT 1 OFFSET 1 (or a subquery with < MAX(salary)).',
  },
  {
    id: 'sql-ch4',
    title: 'Challenge 4: Boys Without a Toy',
    prompt: 'Use a `LEFT JOIN` between `boys` and `toys` to return `b.boy` for any boy who has no toy (`t.toy_id IS NULL`).',
    starterSql: `SELECT b.boy\nFROM boys b\nLEFT JOIN toys t ON b.toy_id = t.toy_id\nWHERE t.toy_id IS NULL;`,
    expectedRowsJson: JSON.stringify([['Timmy']]),
    hint: 'Filter WHERE t.toy_id IS NULL after the LEFT JOIN.',
  },
  {
    id: 'sql-ch5',
    title: 'Challenge 5: Count Contacts per City',
    prompt: 'Return `location, COUNT(*) AS cnt` from `my_contacts` where `location = \'San Fran, CA\'`.',
    starterSql: `SELECT location, COUNT(*) AS cnt\nFROM my_contacts\nWHERE location = 'San Fran, CA'\nGROUP BY location;`,
    expectedRowsJson: JSON.stringify([['San Fran, CA', 4]]),
    hint: "Filter WHERE location = 'San Fran, CA' and GROUP BY location.",
  },
  {
    id: 'sql-ch6',
    title: 'Challenge 6: Low-Calorie Drinks Count',
    prompt: 'Count how many drinks in `drink_info` have `calories <= 50` (single row, single integer column).',
    starterSql: `SELECT COUNT(*)\nFROM drink_info\nWHERE calories <= 50;`,
    expectedRowsJson: JSON.stringify([[3]]),
    hint: 'Use SELECT COUNT(*) FROM drink_info WHERE calories <= 50.',
  },
  {
    id: 'sql-ch7',
    title: 'Challenge 7: Average Current Salary',
    prompt: 'Return `ROUND(AVG(salary), 0)` from `job_current` (single row, single column).',
    starterSql: `SELECT ROUND(AVG(salary), 0)\nFROM job_current;`,
    expectedRowsJson: JSON.stringify([[95667]]),
    hint: 'Use SELECT ROUND(AVG(salary), 0) FROM job_current.',
  },
  {
    id: 'sql-ch8',
    title: 'Challenge 8: Highest-Rated Doughnut Shop',
    prompt: 'Return `location` from `doughnut_ratings` for the highest `rating` (`ORDER BY rating DESC LIMIT 1`).',
    starterSql: `SELECT location\nFROM doughnut_ratings\nORDER BY rating DESC\nLIMIT 1;`,
    expectedRowsJson: JSON.stringify([['Krispy King']]),
    hint: 'Order by rating DESC and LIMIT 1.',
  },
];

interface PythonChallenge {
  id: string;
  title: string;
  prompt: string;
  starterCode: string;
  expectedStdout: string;
  hint: string;
}

const PYTHON_CHALLENGES: PythonChallenge[] = [
  {
    id: 'py-ch1',
    title: 'Challenge 1: Deduplicate & Sort Events',
    prompt: 'Given `events = ["e1", "e2", "e1", "e3", "e2"]`, print the sorted unique list.',
    starterCode: `events = ["e1", "e2", "e1", "e3", "e2"]\n# Print sorted unique event IDs\nprint(sorted(set(events)))`,
    expectedStdout: "['e1', 'e2', 'e3']",
    hint: 'Use sorted(set(events)) and print it.',
  },
  {
    id: 'py-ch2',
    title: 'Challenge 2: Count Word Frequency',
    prompt: 'Count how many times `"etl"` appears in `"etl sql etl python etl"` and print the integer count.',
    starterCode: `text = "etl sql etl python etl"\n# Print the count of "etl"\nprint(text.split().count("etl"))`,
    expectedStdout: '3',
    hint: 'Split the string on spaces and count "etl".',
  },
  {
    id: 'py-ch3',
    title: 'Challenge 3: Flatten Nested Batches',
    prompt: 'Flatten `batches = [[1, 2], [3, 4], [5]]` into a single list `[1, 2, 3, 4, 5]` and print it.',
    starterCode: `batches = [[1, 2], [3, 4], [5]]\nflat = [x for b in batches for x in b]\nprint(flat)`,
    expectedStdout: '[1, 2, 3, 4, 5]',
    hint: 'Use a nested list comprehension: [x for b in batches for x in b].',
  },
  {
    id: 'py-ch4',
    title: 'Challenge 4: Sum High-Value Orders',
    prompt: 'Sum `amt` for all orders where `amt >= 100` and print the total.',
    starterCode: `orders = [{"id": 1, "amt": 40}, {"id": 2, "amt": 150}, {"id": 3, "amt": 220}]\ntotal = sum(o["amt"] for o in orders if o["amt"] >= 100)\nprint(total)`,
    expectedStdout: '370',
    hint: 'Use sum(o["amt"] for o in orders if o["amt"] >= 100).',
  },
  {
    id: 'py-ch5',
    title: 'Challenge 5: Safe Nested Dict Lookup',
    prompt: 'Safely extract `country` from `payload = {"user": {"id": 9}}` defaulting to `"US"` when missing, and print it.',
    starterCode: `payload = {"user": {"id": 9}}\ncountry = payload.get("user", {}).get("country", "US")\nprint(country)`,
    expectedStdout: 'US',
    hint: 'Chain .get("user", {}).get("country", "US").',
  },
  {
    id: 'py-ch6',
    title: 'Challenge 6: Sort Tuples by Latency Desc',
    prompt: 'Sort `services = [("auth", 45), ("db", 210), ("cache", 12)]` by latency descending and print the slowest service name.',
    starterCode: `services = [("auth", 45), ("db", 210), ("cache", 12)]\nslowest = sorted(services, key=lambda x: x[1], reverse=True)[0][0]\nprint(slowest)`,
    expectedStdout: 'db',
    hint: 'Use sorted(..., key=lambda x: x[1], reverse=True)[0][0].',
  },
  {
    id: 'py-ch7',
    title: 'Challenge 7: Parse Clean Domain Name',
    prompt: 'Extract and print the lowercase domain (`example.com`) from `"  Alice@Example.COM  "`.',
    starterCode: `email = "  Alice@Example.COM  "\nprint(email.strip().split("@")[1].lower())`,
    expectedStdout: 'example.com',
    hint: 'Use .strip().split("@")[1].lower().',
  },
  {
    id: 'py-ch8',
    title: 'Challenge 8: Merge Config Dictionaries',
    prompt: 'Merge `defaults = {"retries": 3, "timeout": 10}` with `override = {"timeout": 30}` and print `merged["timeout"]`.',
    starterCode: `defaults = {"retries": 3, "timeout": 10}\noverride = {"timeout": 30}\nmerged = {**defaults, **override}\nprint(merged["timeout"])`,
    expectedStdout: '30',
    hint: 'Use {**defaults, **override} or defaults | override.',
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

  const [activeSqlChallengeId, setActiveSqlChallengeId] = useState<string | null>(null);
  const [activePyChallengeId, setActivePyChallengeId] = useState<string | null>(null);

  const activeSqlChallenge = SQL_CHALLENGES.find((c) => c.id === activeSqlChallengeId) ?? null;
  const activePyChallenge = PYTHON_CHALLENGES.find((c) => c.id === activePyChallengeId) ?? null;

  const sqlChallengePassed = Boolean(
    activeSqlChallenge &&
      sqlResult &&
      !sqlResult.error &&
      sqlResult.results[0] &&
      JSON.stringify(sqlResult.results[0].values) === activeSqlChallenge.expectedRowsJson
  );

  const pyChallengePassed = Boolean(
    activePyChallenge &&
      pyResult &&
      !pyResult.error &&
      pyResult.stdout.trim() === activePyChallenge.expectedStdout
  );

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
                  onClick={() => {
                    setActiveSqlChallengeId(null);
                    setSqlText(p.sql);
                  }}
                >
                  {p.label}
                </button>
              ))}
            </div>

            <div
              style={{
                border: '1px solid var(--border)',
                borderRadius: 'var(--radius-sm)',
                padding: '0.7rem 0.85rem',
                background: 'var(--bg-subtle)',
                marginBottom: '0.75rem',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.82rem', fontWeight: 700, marginBottom: '0.45rem' }}>
                <Trophy size={14} style={{ color: 'var(--accent-py)' }} />
                Auto-Graded SQL Practice Challenges
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                {SQL_CHALLENGES.map((ch) => (
                  <button
                    key={ch.id}
                    type="button"
                    className="preset-chip"
                    style={
                      activeSqlChallengeId === ch.id
                        ? { background: 'var(--brand)', color: '#fff', borderColor: 'var(--brand)' }
                        : undefined
                    }
                    onClick={() => {
                      setActiveSqlChallengeId(ch.id);
                      setSqlText(ch.starterSql);
                      setSqlResult(null);
                    }}
                  >
                    {ch.title}
                  </button>
                ))}
              </div>
              {activeSqlChallenge && (
                <div style={{ marginTop: '0.55rem', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                  <strong>Goal:</strong> {activeSqlChallenge.prompt}{' '}
                  <span style={{ color: 'var(--text-muted)' }}>({activeSqlChallenge.hint})</span>
                </div>
              )}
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
                {activeSqlChallenge && !sqlResult.error && (
                  <div
                    className={`callout ${sqlChallengePassed ? 'callout-anatomy' : 'callout-watch-out'}`}
                    style={{ marginBottom: '0.85rem' }}
                  >
                    <div className="callout-title" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <CheckCircle2 size={15} />
                      {sqlChallengePassed
                        ? 'Challenge Passed! (+10 XP)'
                        : 'Not quite yet — check your query'}
                    </div>
                    <p>
                      {sqlChallengePassed
                        ? 'Exact match with the expected result set!'
                        : `Hint: ${activeSqlChallenge.hint}`}
                    </p>
                  </div>
                )}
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
                  onClick={() => {
                    setActivePyChallengeId(null);
                    setPyText(p.code);
                  }}
                >
                  {p.label}
                </button>
              ))}
            </div>

            <div
              style={{
                border: '1px solid var(--border)',
                borderRadius: 'var(--radius-sm)',
                padding: '0.7rem 0.85rem',
                background: 'var(--bg-subtle)',
                marginBottom: '0.75rem',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.82rem', fontWeight: 700, marginBottom: '0.45rem' }}>
                <Trophy size={14} style={{ color: 'var(--accent-py)' }} />
                Auto-Graded Python Practice Challenges
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                {PYTHON_CHALLENGES.map((ch) => (
                  <button
                    key={ch.id}
                    type="button"
                    className="preset-chip"
                    style={
                      activePyChallengeId === ch.id
                        ? { background: 'var(--brand)', color: '#fff', borderColor: 'var(--brand)' }
                        : undefined
                    }
                    onClick={() => {
                      setActivePyChallengeId(ch.id);
                      setPyText(ch.starterCode);
                      setPyResult(null);
                    }}
                  >
                    {ch.title}
                  </button>
                ))}
              </div>
              {activePyChallenge && (
                <div style={{ marginTop: '0.55rem', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                  <strong>Goal:</strong> {activePyChallenge.prompt}{' '}
                  <span style={{ color: 'var(--text-muted)' }}>({activePyChallenge.hint})</span>
                </div>
              )}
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
                {activePyChallenge && !pyResult.error && (
                  <div
                    className={`callout ${pyChallengePassed ? 'callout-anatomy' : 'callout-watch-out'}`}
                    style={{ marginBottom: '0.85rem' }}
                  >
                    <div className="callout-title" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <CheckCircle2 size={15} />
                      {pyChallengePassed
                        ? 'Challenge Passed! (+10 XP)'
                        : 'Not quite yet — check your output'}
                    </div>
                    <p>
                      {pyChallengePassed
                        ? `Exact stdout match: ${activePyChallenge.expectedStdout}`
                        : `Expected stdout: ${activePyChallenge.expectedStdout} (${activePyChallenge.hint})`}
                    </p>
                  </div>
                )}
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

import { useState } from 'react';
import { CheckCircle2, KeyRound, Sparkles, XCircle } from 'lucide-react';

type ColKey = 'student_id' | 'email' | 'national_id' | 'full_name' | 'dept_id';

interface StudentRow {
  student_id: string;
  email: string;
  national_id: string;
  full_name: string;
  dept_id: string;
}

const COLUMNS: { id: ColKey; label: string }[] = [
  { id: 'student_id', label: 'student_id' },
  { id: 'email', label: 'email' },
  { id: 'national_id', label: 'national_id' },
  { id: 'full_name', label: 'full_name' },
  { id: 'dept_id', label: 'dept_id' },
];

const STUDENTS: StudentRow[] = [
  { student_id: '101', email: 'maya@uni.edu', national_id: 'IND-9001', full_name: 'Maya Patel', dept_id: 'CS' },
  { student_id: '102', email: 'rahul1@uni.edu', national_id: 'IND-9002', full_name: 'Rahul Sharma', dept_id: 'CS' },
  { student_id: '103', email: 'rahul2@uni.edu', national_id: 'IND-9003', full_name: 'Rahul Sharma', dept_id: 'EE' },
  { student_id: '104', email: 'ananya@uni.edu', national_id: 'IND-9004', full_name: 'Ananya Rao', dept_id: 'EE' },
];

function isUniqueCombo(cols: ColKey[]): boolean {
  if (cols.length === 0) return false;
  const seen = new Set<string>();
  for (const row of STUDENTS) {
    const key = cols.map((c) => row[c]).join('||');
    if (seen.has(key)) return false;
    seen.add(key);
  }
  return true;
}

function findDuplicateIndices(cols: ColKey[]): Set<number> {
  const dupes = new Set<number>();
  if (cols.length === 0) return dupes;
  const map = new Map<string, number[]>();
  STUDENTS.forEach((row, idx) => {
    const key = cols.map((c) => row[c]).join('||');
    const arr = map.get(key) ?? [];
    arr.push(idx);
    map.set(key, arr);
  });
  for (const idxs of map.values()) {
    if (idxs.length > 1) idxs.forEach((i) => dupes.add(i));
  }
  return dupes;
}

function findRedundantCol(cols: ColKey[]): ColKey | null {
  if (cols.length <= 1) return null;
  for (const col of cols) {
    const smaller = cols.filter((c) => c !== col);
    if (isUniqueCombo(smaller)) return col;
  }
  return null;
}

export function DbmsKeysLab() {
  const [selected, setSelected] = useState<ColKey[]>(['student_id', 'full_name']);

  const toggle = (col: ColKey) => {
    setSelected((prev) =>
      prev.includes(col) ? prev.filter((c) => c !== col) : [...prev, col]
    );
  };

  const unique = isUniqueCombo(selected);
  const dupes = findDuplicateIndices(selected);
  const redundant = unique ? findRedundantCol(selected) : null;
  const isCandidate = unique && redundant === null;
  const isPrimaryPick = isCandidate && selected.length === 1 && selected[0] === 'student_id';

  let verdictTitle = 'Pick at least one column';
  let verdictDetail = 'Click any column button above to test whether it uniquely identifies every student.';
  let verdictTone: 'ok' | 'warn' | 'bad' = 'warn';

  if (selected.length > 0 && !unique) {
    verdictTone = 'bad';
    verdictTitle = 'NOT a Key (Duplicate rows found!)';
    verdictDetail = `Rows highlighted in red share the exact same value for {${selected.join(', ')}} — PostgreSQL could not tell those students apart.`;
  } else if (isPrimaryPick) {
    verdictTone = 'ok';
    verdictTitle = 'Candidate Key & Best Primary Key!';
    verdictDetail = '`{student_id}` is unique, minimal (cannot shrink), short, and never changes — ideal as the Primary Key.';
  } else if (isCandidate) {
    verdictTone = 'ok';
    verdictTitle = 'Candidate Key (Unique & Minimal!)';
    verdictDetail = `{${selected.join(', ')}} uniquely identifies every student and has zero extra columns. If student_id is the Primary Key, this becomes an Alternate Key.`;
  } else if (unique && redundant) {
    verdictTone = 'warn';
    verdictTitle = 'Super Key ONLY (Not Minimal)';
    verdictDetail = `{${selected.join(', ')}} is unique, so it IS a Super Key — but try removing "${redundant}"! It stays unique without it, so it is NOT a Candidate Key.`;
  }

  return (
    <div className="lv-card" aria-label="Interactive DBMS Keys Tester">
      <div className="lv-head">
        <span className="lv-badge">
          <KeyRound size={13} /> Hands-On Lab · Click Columns to Test Keys
        </span>
        <span className="lv-inline-code">
          {selected.length > 0 ? `{${selected.join(', ')}}` : '{ }'}
        </span>
      </div>

      {/* Quick guided presets */}
      <div className="lv-pill-row">
        <button type="button" className="pg-step-pill" onClick={() => setSelected(['full_name'])}>
          <Sparkles size={12} /> Try full_name
        </button>
        <button type="button" className="pg-step-pill" onClick={() => setSelected(['student_id', 'full_name'])}>
          Try {'{student_id, full_name}'}
        </button>
        <button type="button" className="pg-step-pill" onClick={() => setSelected(['email'])}>
          Try email
        </button>
        <button type="button" className="pg-step-pill" onClick={() => setSelected(['student_id'])}>
          Try student_id
        </button>
      </div>

      {/* Column toggle checkboxes */}
      <div className="lv-toggles">
        {COLUMNS.map((c) => {
          const active = selected.includes(c.id);
          return (
            <label key={c.id} className="lv-toggle" style={active ? { borderColor: 'var(--brand)', background: 'var(--brand-soft)' } : undefined}>
              <input type="checkbox" checked={active} onChange={() => toggle(c.id)} />
              <code>{c.label}</code>
            </label>
          );
        })}
      </div>

      {/* Live table highlighting */}
      <div className="pg-table-scroll" style={{ marginBottom: '0.85rem' }}>
        <table className="pg-mini-table">
          <thead>
            <tr>
              {COLUMNS.map((c) => (
                <th
                  key={c.id}
                  style={selected.includes(c.id) ? { color: 'var(--brand)', background: 'var(--brand-soft)' } : undefined}
                >
                  {c.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {STUDENTS.map((row, idx) => {
              const isDupe = dupes.has(idx);
              return (
                <tr
                  key={row.student_id}
                  className={isDupe ? 'pg-row-dropped' : unique ? 'pg-row-winner' : ''}
                  style={isDupe ? { textDecoration: 'none', opacity: 1 } : undefined}
                >
                  {COLUMNS.map((c) => (
                    <td
                      key={c.id}
                      style={
                        selected.includes(c.id)
                          ? { fontWeight: 700 }
                          : { opacity: 0.72 }
                      }
                    >
                      {row[c.id]}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Live Verdict */}
      <div
        className="lv-upsert-box"
        style={{
          borderColor:
            verdictTone === 'ok'
              ? 'var(--success)'
              : verdictTone === 'bad'
              ? 'var(--danger)'
              : 'var(--warning)',
          background:
            verdictTone === 'ok'
              ? 'var(--success-soft)'
              : verdictTone === 'bad'
              ? 'var(--danger-soft)'
              : 'var(--warning-soft)',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.45rem',
            fontWeight: 700,
            fontSize: '0.92rem',
            marginBottom: '0.2rem',
          }}
        >
          {verdictTone === 'ok' ? (
            <CheckCircle2 size={16} color="var(--success)" />
          ) : verdictTone === 'bad' ? (
            <XCircle size={16} color="var(--danger)" />
          ) : (
            <KeyRound size={16} color="var(--warning)" />
          )}
          {verdictTitle}
        </div>
        <div style={{ fontSize: '0.85rem' }}>{verdictDetail}</div>
      </div>
    </div>
  );
}

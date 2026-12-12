import { useState } from 'react';
import { Award, CheckCircle2, KeyRound, Sparkles, XCircle } from 'lucide-react';

type ColKey = 'student_id' | 'email' | 'national_id' | 'full_name' | 'dept_id';

interface StudentRow {
  student_id: string;
  email: string;
  national_id: string | null;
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

const BASE_STUDENTS: StudentRow[] = [
  { student_id: '101', email: 'maya@uni.edu', national_id: 'IND-9001', full_name: 'Maya Patel', dept_id: 'CS' },
  { student_id: '102', email: 'rahul1@uni.edu', national_id: 'IND-9002', full_name: 'Rahul Sharma', dept_id: 'CS' },
  { student_id: '103', email: 'rahul2@uni.edu', national_id: 'IND-9003', full_name: 'Rahul Sharma', dept_id: 'EE' },
  { student_id: '104', email: 'ananya@uni.edu', national_id: 'IND-9004', full_name: 'Ananya Rao', dept_id: 'EE' },
];

function getRows(allowNullNationalId: boolean): StudentRow[] {
  if (!allowNullNationalId) return BASE_STUDENTS;
  return BASE_STUDENTS.map((r, i) => (i === 3 ? { ...r, national_id: null } : r));
}

function hasNullInCols(rows: StudentRow[], cols: ColKey[]): boolean {
  return rows.some((row) => cols.some((c) => row[c] === null));
}

function isUniqueCombo(rows: StudentRow[], cols: ColKey[]): boolean {
  if (cols.length === 0) return false;
  const seen = new Set<string>();
  for (const row of rows) {
    const key = cols.map((c) => row[c] ?? '__NULL__').join('||');
    if (seen.has(key)) return false;
    seen.add(key);
  }
  return true;
}

function findDuplicateIndices(rows: StudentRow[], cols: ColKey[]): Set<number> {
  const dupes = new Set<number>();
  if (cols.length === 0) return dupes;
  const map = new Map<string, number[]>();
  rows.forEach((row, idx) => {
    const key = cols.map((c) => row[c] ?? '__NULL__').join('||');
    const arr = map.get(key) ?? [];
    arr.push(idx);
    map.set(key, arr);
  });
  for (const idxs of map.values()) {
    if (idxs.length > 1) idxs.forEach((i) => dupes.add(i));
  }
  return dupes;
}

function findRedundantCol(rows: StudentRow[], cols: ColKey[]): ColKey | null {
  if (cols.length <= 1) return null;
  for (const col of cols) {
    const smaller = cols.filter((c) => c !== col);
    if (isUniqueCombo(rows, smaller)) return col;
  }
  return null;
}

export function DbmsKeysLab() {
  const [selected, setSelected] = useState<ColKey[]>(['student_id', 'full_name']);
  const [allowNullId, setAllowNullId] = useState(false);
  const [solved, setSolved] = useState<{ nonKey: boolean; superOnly: boolean; candidate: boolean }>({
    nonKey: false,
    superOnly: false,
    candidate: false,
  });

  const rows = getRows(allowNullId);
  const unique = isUniqueCombo(rows, selected);
  const containsNull = hasNullInCols(rows, selected);
  const dupes = findDuplicateIndices(rows, selected);
  const redundant = unique ? findRedundantCol(rows, selected) : null;
  const isCandidate = unique && redundant === null;
  const isPrimaryEligible = isCandidate && !containsNull;
  const isPrimaryPick = isPrimaryEligible && selected.length === 1 && selected[0] === 'student_id';

  const applySelection = (next: ColKey[], nextNull = allowNullId) => {
    setSelected(next);
    const r = getRows(nextNull);
    const u = isUniqueCombo(r, next);
    const red = u ? findRedundantCol(r, next) : null;
    if (next.length > 0 && !u) {
      setSolved((s) => ({ ...s, nonKey: true }));
    } else if (u && red !== null) {
      setSolved((s) => ({ ...s, superOnly: true }));
    } else if (u && red === null) {
      setSolved((s) => ({ ...s, candidate: true }));
    }
  };

  const toggleCol = (col: ColKey) => {
    const next = selected.includes(col)
      ? selected.filter((c) => c !== col)
      : [...selected, col];
    applySelection(next);
  };

  const toggleNull = (checked: boolean) => {
    setAllowNullId(checked);
    applySelection(selected, checked);
  };

  let ringStage: 'none' | 'super' | 'candidate' | 'primary' = 'none';
  if (isPrimaryPick) ringStage = 'primary';
  else if (isCandidate) ringStage = 'candidate';
  else if (unique) ringStage = 'super';

  let verdictTitle = 'Pick at least one column';
  let verdictDetail = 'Click any column button above to test whether it uniquely identifies every student.';
  let verdictTone: 'ok' | 'warn' | 'bad' = 'warn';

  if (selected.length > 0 && !unique) {
    verdictTone = 'bad';
    verdictTitle = 'NOT a Key (Duplicate rows found!)';
    verdictDetail = `Red rows share the exact same value for {${selected.join(', ')}} — PostgreSQL cannot tell those students apart.`;
  } else if (isPrimaryPick) {
    verdictTone = 'ok';
    verdictTitle = 'Candidate Key & Best Primary Key!';
    verdictDetail = '{student_id} is unique, minimal (cannot shrink), NOT NULL, short, and unchanging.';
  } else if (isCandidate && containsNull) {
    verdictTone = 'warn';
    verdictTitle = 'Alternate Key ONLY — Disqualified as Primary Key (Contains NULL)';
    verdictDetail = `Because row 104 has NULL in national_id, it cannot be a Primary Key! Primary Keys must NEVER contain NULL.`;
  } else if (isCandidate) {
    verdictTone = 'ok';
    verdictTitle = 'Candidate Key (Unique & Minimal!)';
    verdictDetail = `{${selected.join(', ')}} uniquely identifies every row with zero extra columns. If student_id is Primary Key, this becomes an Alternate Key.`;
  } else if (unique && redundant) {
    verdictTone = 'warn';
    verdictTitle = 'Super Key ONLY (Not Minimal)';
    verdictDetail = `It works as a Super Key — but remove "${redundant}" and it stays unique! That proves it is NOT a Candidate Key.`;
  }

  const solvedCount = Number(solved.nonKey) + Number(solved.superOnly) + Number(solved.candidate);

  return (
    <div className="lv-card" aria-label="Interactive DBMS Keys Tester">
      <div className="lv-head">
        <span className="lv-badge">
          <KeyRound size={13} /> Hands-On Lab · Test Keys Live
        </span>
        <span className="lv-inline-code">
          {selected.length > 0 ? `{${selected.join(', ')}}` : '{ }'}
        </span>
      </div>

      {/* Concentric Key Hierarchy SVG */}
      <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '0.85rem' }}>
        <svg viewBox="0 0 360 128" style={{ width: '100%', maxWidth: 360, height: 'auto' }} role="img" aria-label="Super Key contains Candidate Key contains Primary Key diagram">
          <rect
            x="6" y="6" width="348" height="116" rx="14"
            fill={ringStage === 'super' || ringStage === 'candidate' || ringStage === 'primary' ? 'var(--brand-soft)' : 'var(--bg-subtle)'}
            stroke={ringStage === 'super' ? 'var(--warning)' : 'var(--border-strong)'}
            strokeWidth={ringStage === 'super' ? 3 : 1.5}
          />
          <text x="18" y="25" fontSize="11" fontWeight="700" fill="var(--text-secondary)">
            Super Keys (any unique combo)
          </text>

          <rect
            x="24" y="34" width="312" height="76" rx="11"
            fill={ringStage === 'candidate' || ringStage === 'primary' ? 'var(--accent-sql-soft)' : 'var(--bg-elevated)'}
            stroke={ringStage === 'candidate' ? 'var(--accent-sql)' : 'var(--border-strong)'}
            strokeWidth={ringStage === 'candidate' ? 3 : 1.5}
          />
          <text x="36" y="52" fontSize="11" fontWeight="700" fill="var(--text-secondary)">
            Candidate Keys (minimal + unique)
          </text>

          <rect
            x="40" y="62" width="136" height="36" rx="8"
            fill={ringStage === 'primary' ? 'var(--success-soft)' : 'var(--bg-subtle)'}
            stroke={ringStage === 'primary' ? 'var(--success)' : 'var(--border-strong)'}
            strokeWidth={ringStage === 'primary' ? 2.5 : 1.2}
          />
          <text x="108" y="84" textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--text)">
            Primary Key (1)
          </text>

          <rect
            x="188" y="62" width="136" height="36" rx="8"
            fill={ringStage === 'candidate' && !isPrimaryPick ? 'var(--brand-soft)' : 'var(--bg-subtle)'}
            stroke={ringStage === 'candidate' && !isPrimaryPick ? 'var(--brand)' : 'var(--border-strong)'}
            strokeWidth={ringStage === 'candidate' && !isPrimaryPick ? 2.5 : 1.2}
          />
          <text x="256" y="84" textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--text)">
            Alternate Keys (rest)
          </text>
        </svg>
      </div>

      {/* Quick Presets + NULL toggle */}
      <div className="lv-pill-row">
        <button type="button" className="pg-step-pill" onClick={() => applySelection(['full_name'])}>
          <Sparkles size={12} /> Try full_name
        </button>
        <button type="button" className="pg-step-pill" onClick={() => applySelection(['student_id', 'full_name'])}>
          Try {'{student_id, full_name}'}
        </button>
        <button type="button" className="pg-step-pill" onClick={() => applySelection(['national_id'])}>
          Try national_id
        </button>
        <button type="button" className="pg-step-pill" onClick={() => applySelection(['student_id'])}>
          Try student_id
        </button>
      </div>

      {/* Column toggle checkboxes */}
      <div className="lv-toggles">
        {COLUMNS.map((c) => {
          const active = selected.includes(c.id);
          return (
            <label key={c.id} className="lv-toggle" style={active ? { borderColor: 'var(--brand)', background: 'var(--brand-soft)' } : undefined}>
              <input type="checkbox" checked={active} onChange={() => toggleCol(c.id)} />
              <code>{c.label}</code>
            </label>
          );
        })}
        <label className="lv-toggle" style={allowNullId ? { borderColor: 'var(--danger)', background: 'var(--danger-soft)' } : undefined}>
          <input type="checkbox" checked={allowNullId} onChange={(e) => toggleNull(e.target.checked)} />
          <span>Make national_id NULL</span>
        </label>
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
            {rows.map((row, idx) => {
              const isDupe = dupes.has(idx);
              return (
                <tr
                  key={row.student_id}
                  className={isDupe ? 'pg-row-dropped' : unique ? 'pg-row-winner' : ''}
                  style={isDupe ? { textDecoration: 'none', opacity: 1 } : undefined}
                >
                  {COLUMNS.map((c) => {
                    const val = row[c.id];
                    return (
                      <td
                        key={c.id}
                        className={val === null ? 'pg-null-cell' : ''}
                        style={selected.includes(c.id) ? { fontWeight: 700 } : { opacity: 0.72 }}
                      >
                        {val ?? 'NULL'}
                      </td>
                    );
                  })}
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
          marginBottom: '0.75rem',
          borderColor:
            verdictTone === 'ok' ? 'var(--success)' : verdictTone === 'bad' ? 'var(--danger)' : 'var(--warning)',
          background:
            verdictTone === 'ok' ? 'var(--success-soft)' : verdictTone === 'bad' ? 'var(--danger-soft)' : 'var(--warning-soft)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontWeight: 700, fontSize: '0.92rem', marginBottom: '0.2rem' }}>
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

      {/* 3 Mini Challenges */}
      <div className="lv-upsert-box" style={{ background: 'var(--bg-subtle)' }}>
        <div className="pg-data-stage-title" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <Award size={14} color="var(--accent-sql)" /> Mini Challenges ({solvedCount}/3 completed)
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem', fontSize: '0.8rem' }}>
          <span style={{ color: solved.nonKey ? 'var(--success)' : 'var(--text-secondary)', fontWeight: solved.nonKey ? 700 : 400 }}>
            {solved.nonKey ? '✓' : '○'} Trigger a duplicate (Not a Key)
          </span>
          <span style={{ color: solved.superOnly ? 'var(--success)' : 'var(--text-secondary)', fontWeight: solved.superOnly ? 700 : 400 }}>
            {solved.superOnly ? '✓' : '○'} Find a Super Key (Not Minimal)
          </span>
          <span style={{ color: solved.candidate ? 'var(--success)' : 'var(--text-secondary)', fontWeight: solved.candidate ? 700 : 400 }}>
            {solved.candidate ? '✓' : '○'} Find a Candidate Key
          </span>
        </div>
      </div>
    </div>
  );
}

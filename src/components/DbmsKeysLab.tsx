import { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  KeyRound,
  ShieldCheck,
  XCircle,
} from 'lucide-react';

const STUDENTS = [
  { id: 101, name: 'Maya Patel', dept: 'CS', email: 'maya@uni.edu', natId: 'IND-9001' },
  { id: 102, name: 'Rahul Sharma', dept: 'CS', email: 'rahul.cs@uni.edu', natId: 'IND-9002' },
  { id: 103, name: 'Rahul Sharma', dept: 'EE', email: 'rahul.ee@uni.edu', natId: 'IND-9003' },
  { id: 104, name: 'Ananya Rao', dept: 'EE', email: 'ananya@uni.edu', natId: 'NULL' },
];

const ACT_LABELS = [
  '1. The Problem',
  '2. Super Key',
  '3. Candidate Key',
  '4. Primary vs Alternate',
  '5. Foreign Key',
];

export function DbmsKeysLab() {
  const [act, setAct] = useState(0);

  // Act 1 state
  const [triedNameDelete, setTriedNameDelete] = useState(false);

  // Act 2 state
  const [superChoice, setSuperChoice] = useState<'name' | 'name_dept' | 'id_name' | null>(null);

  // Act 3 state
  const [droppedName, setDroppedName] = useState(false);
  const [droppedId, setDroppedId] = useState(false);

  // Act 4 state
  const [pkPick, setPkPick] = useState<'email' | 'natId' | 'id' | null>(null);

  // Act 5 state
  const [enrollTest, setEnrollTest] = useState<'valid' | 'ghost' | null>(null);

  return (
    <div className="lv-card" aria-label="Interactive 5-Act DBMS Keys Story">
      {/* Progress Act Tabs */}
      <div className="lv-head" style={{ marginBottom: '0.6rem' }}>
        <span className="lv-badge">
          <KeyRound size={13} /> Interactive Story · Step {act + 1} of 5
        </span>
      </div>

      <div className="lv-pill-row" role="tablist" aria-label="Lesson acts">
        {ACT_LABELS.map((label, i) => (
          <button
            key={label}
            type="button"
            role="tab"
            aria-selected={act === i}
            className={`pg-step-pill ${act === i ? 'active' : i < act ? 'done' : ''}`}
            onClick={() => setAct(i)}
          >
            {label}
          </button>
        ))}
      </div>

      {/* ACT 1: THE PROBLEM */}
      {act === 0 && (
        <div className="lv-explain" key="act-0" style={{ borderLeftColor: 'var(--danger)', background: 'var(--bg-subtle)' }}>
          <h3 style={{ margin: '0 0 0.4rem', fontSize: '1.05rem', color: 'var(--text)' }}>
            Act 1: Your professor says — “Delete Rahul Sharma’s record.”
          </h3>
          <p style={{ margin: '0 0 0.75rem', fontSize: '0.9rem' }}>
            Try running that command using only his <strong>name</strong> and watch what goes wrong:
          </p>

          <div className="pg-table-scroll" style={{ marginBottom: '0.75rem' }}>
            <table className="pg-mini-table">
              <thead>
                <tr><th>student_id</th><th>name</th><th>dept</th></tr>
              </thead>
              <tbody>
                {STUDENTS.map((s) => {
                  const hit = triedNameDelete && s.name === 'Rahul Sharma';
                  return (
                    <tr key={s.id} className={hit ? 'pg-row-dropped' : ''} style={hit ? { opacity: 1 } : undefined}>
                      <td>{s.id}</td>
                      <td>{s.name}</td>
                      <td>{s.dept}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <button
            type="button"
            className="pg-step-pill active"
            onClick={() => setTriedNameDelete(true)}
          >
            Run: DELETE FROM students WHERE name = &apos;Rahul Sharma&apos;
          </button>

          {triedNameDelete && (
            <div style={{ marginTop: '0.7rem', padding: '0.65rem 0.85rem', borderRadius: 8, background: 'var(--danger-soft)', border: '1px solid var(--danger)', fontSize: '0.86rem', color: 'var(--text)' }}>
              <XCircle size={15} color="var(--danger)" style={{ verticalAlign: 'middle', marginRight: 6 }} />
              <strong>Disaster!</strong> You just deleted <strong>TWO different students</strong> (ID 102 in CS <em>and</em> ID 103 in EE)!
              That is why <strong>names are NOT reliable identifiers</strong> — databases need <strong>Keys</strong>.
            </div>
          )}
        </div>
      )}

      {/* ACT 2: SUPER KEY */}
      {act === 1 && (
        <div className="lv-explain" key="act-1" style={{ borderLeftColor: 'var(--warning)', background: 'var(--bg-subtle)' }}>
          <h3 style={{ margin: '0 0 0.4rem', fontSize: '1.05rem', color: 'var(--text)' }}>
            Act 2: How do you guarantee you match ONLY 1 row?
          </h3>
          <p style={{ margin: '0 0 0.75rem', fontSize: '0.9rem' }}>
            Pick a column combo below to test if it uniquely identifies <strong>every</strong> student:
          </p>

          <div className="lv-pill-row">
            <button type="button" className={`pg-step-pill ${superChoice === 'name' ? 'active' : ''}`} onClick={() => setSuperChoice('name')}>
              {'{ name }'}
            </button>
            <button type="button" className={`pg-step-pill ${superChoice === 'name_dept' ? 'active' : ''}`} onClick={() => setSuperChoice('name_dept')}>
              {'{ name, dept }'}
            </button>
            <button type="button" className={`pg-step-pill ${superChoice === 'id_name' ? 'active' : ''}`} onClick={() => setSuperChoice('id_name')}>
              {'{ student_id, name }'}
            </button>
          </div>

          {superChoice === 'name' && (
            <div style={{ padding: '0.65rem 0.85rem', borderRadius: 8, background: 'var(--danger-soft)', border: '1px solid var(--danger)', fontSize: '0.86rem', color: 'var(--text)' }}>
              <strong>Fails!</strong> Two students are named Rahul Sharma. Not unique = <strong>NOT a Super Key</strong>.
            </div>
          )}
          {superChoice === 'name_dept' && (
            <div style={{ padding: '0.65rem 0.85rem', borderRadius: 8, background: 'var(--success-soft)', border: '1px solid var(--success)', fontSize: '0.86rem', color: 'var(--text)' }}>
              <strong>Works on this small table!</strong> (Rahul + CS ≠ Rahul + EE.) Any combo that uniquely identifies rows is called a <strong>Super Key</strong> — even if a second Rahul later joins CS!
            </div>
          )}
          {superChoice === 'id_name' && (
            <div style={{ padding: '0.65rem 0.85rem', borderRadius: 8, background: 'var(--success-soft)', border: '1px solid var(--success)', fontSize: '0.86rem', color: 'var(--text)' }}>
              <strong>Always works!</strong> Because <code>student_id</code> never repeats, adding <code>name</code> still keeps it unique. So <strong>{'{ student_id, name }'} IS a Super Key</strong> — just carrying extra baggage.
            </div>
          )}
          <p style={{ margin: '0.7rem 0 0', fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
            <strong>Rule to remember:</strong> A <strong>Super Key</strong> = <em>any</em> column combo that identifies a row uniquely (extra columns allowed!).
          </p>
        </div>
      )}

      {/* ACT 3: CANDIDATE KEY */}
      {act === 2 && (
        <div className="lv-explain" key="act-2" style={{ borderLeftColor: 'var(--accent-sql)', background: 'var(--bg-subtle)' }}>
          <h3 style={{ margin: '0 0 0.4rem', fontSize: '1.05rem', color: 'var(--text)' }}>
            Act 3: Trim the fat! Find the Candidate Key.
          </h3>
          <p style={{ margin: '0 0 0.75rem', fontSize: '0.9rem' }}>
            Start with Super Key <strong>{'{ student_id, name }'}</strong>. Try removing one column at a time:
          </p>

          <div className="lv-pill-row">
            <button
              type="button"
              className={`pg-step-pill ${droppedName ? 'done' : ''}`}
              onClick={() => { setDroppedName(true); setDroppedId(false); }}
            >
              Remove &quot;name&quot; → leaves {'{ student_id }'}
            </button>
            <button
              type="button"
              className={`pg-step-pill ${droppedId ? 'active' : ''}`}
              onClick={() => { setDroppedId(true); setDroppedName(false); }}
            >
              Remove &quot;student_id&quot; → leaves {'{ name }'}
            </button>
          </div>

          {droppedName && (
            <div style={{ padding: '0.7rem 0.85rem', borderRadius: 8, background: 'var(--success-soft)', border: '1px solid var(--success)', fontSize: '0.86rem', color: 'var(--text)' }}>
              <CheckCircle2 size={15} color="var(--success)" style={{ verticalAlign: 'middle', marginRight: 6 }} />
              <strong>Still unique!</strong> That proves <code>name</code> was useless extra baggage.
              Try shrinking <code>{'{ student_id }'}</code> further — you can’t! So <strong><code>{'{ student_id }'}</code> is a Candidate Key</strong> (minimal Super Key).
            </div>
          )}
          {droppedId && (
            <div style={{ padding: '0.7rem 0.85rem', borderRadius: 8, background: 'var(--danger-soft)', border: '1px solid var(--danger)', fontSize: '0.86rem', color: 'var(--text)' }}>
              <XCircle size={15} color="var(--danger)" style={{ verticalAlign: 'middle', marginRight: 6 }} />
              <strong>Broken!</strong> Without <code>student_id</code>, the two Rahul Sharmas collide again.
            </div>
          )}
        </div>
      )}

      {/* ACT 4: PRIMARY KEY VS ALTERNATE KEY */}
      {act === 3 && (
        <div className="lv-explain" key="act-3" style={{ borderLeftColor: 'var(--brand)', background: 'var(--bg-subtle)' }}>
          <h3 style={{ margin: '0 0 0.4rem', fontSize: '1.05rem', color: 'var(--text)' }}>
            Act 4: Three Candidate Keys walk into an interview. Pick ONE Primary Key!
          </h3>
          <p style={{ margin: '0 0 0.75rem', fontSize: '0.9rem' }}>
            Every table gets <strong>exactly ONE Primary Key</strong>. Click each candidate to test what happens in real life:
          </p>

          <div className="lv-pill-row">
            <button type="button" className={`pg-step-pill ${pkPick === 'email' ? 'active' : ''}`} onClick={() => setPkPick('email')}>
              Pick email
            </button>
            <button type="button" className={`pg-step-pill ${pkPick === 'natId' ? 'active' : ''}`} onClick={() => setPkPick('natId')}>
              Pick national_id
            </button>
            <button type="button" className={`pg-step-pill ${pkPick === 'id' ? 'done' : ''}`} onClick={() => setPkPick('id')}>
              Pick student_id
            </button>
          </div>

          {pkPick === 'email' && (
            <div style={{ padding: '0.65rem 0.85rem', borderRadius: 8, background: 'var(--warning-soft)', border: '1px solid var(--warning)', fontSize: '0.86rem', color: 'var(--text)' }}>
              <AlertTriangle size={15} color="var(--warning)" style={{ verticalAlign: 'middle', marginRight: 6 }} />
              <strong>Risky choice!</strong> Maya changes her email to <code>maya.patel@gmail.com</code> — now every linked table referencing her email must update! Better as an <strong>Alternate Key</strong> (<code>UNIQUE</code>).
            </div>
          )}
          {pkPick === 'natId' && (
            <div style={{ padding: '0.65rem 0.85rem', borderRadius: 8, background: 'var(--danger-soft)', border: '1px solid var(--danger)', fontSize: '0.86rem', color: 'var(--text)' }}>
              <XCircle size={15} color="var(--danger)" style={{ verticalAlign: 'middle', marginRight: 6 }} />
              <strong>Rejected!</strong> International student Ananya (Row 104) has <code>national_id = NULL</code>. A <strong>Primary Key can NEVER be NULL</strong>! Keep it as an <strong>Alternate Key</strong>.
            </div>
          )}
          {pkPick === 'id' && (
            <div style={{ padding: '0.65rem 0.85rem', borderRadius: 8, background: 'var(--success-soft)', border: '1px solid var(--success)', fontSize: '0.86rem', color: 'var(--text)' }}>
              <ShieldCheck size={15} color="var(--success)" style={{ verticalAlign: 'middle', marginRight: 6 }} />
              <strong>Perfect Primary Key!</strong> Short integer (8 bytes), <code>NOT NULL</code>, <code>UNIQUE</code>, and never changes for life.
              And <code>email</code> &amp; <code>national_id</code> remain the table’s <strong>Alternate Keys</strong>!
            </div>
          )}
        </div>
      )}

      {/* ACT 5: FOREIGN KEY */}
      {act === 4 && (
        <div className="lv-explain" key="act-4" style={{ borderLeftColor: 'var(--success)', background: 'var(--bg-subtle)' }}>
          <h3 style={{ margin: '0 0 0.4rem', fontSize: '1.05rem', color: 'var(--text)' }}>
            Act 5: Protecting Links Between Tables with a Foreign Key
          </h3>
          <p style={{ margin: '0 0 0.75rem', fontSize: '0.9rem' }}>
            The <code>enrollments</code> table has a <strong>Foreign Key</strong> pointing to <code>students.student_id</code> (valid IDs: 101, 102, 103, 104). Try inserting both rows:
          </p>

          <div className="lv-pill-row">
            <button type="button" className="pg-step-pill done" onClick={() => setEnrollTest('valid')}>
              INSERT (student_id = 101, course = &apos;CS-101&apos;)
            </button>
            <button type="button" className="pg-step-pill active" onClick={() => setEnrollTest('ghost')}>
              INSERT (student_id = 999, course = &apos;CS-101&apos;)
            </button>
          </div>

          {enrollTest === 'valid' && (
            <div style={{ padding: '0.65rem 0.85rem', borderRadius: 8, background: 'var(--success-soft)', border: '1px solid var(--success)', fontSize: '0.86rem', color: 'var(--text)' }}>
              <CheckCircle2 size={15} color="var(--success)" style={{ verticalAlign: 'middle', marginRight: 6 }} />
              <strong>Allowed!</strong> Student 101 (Maya Patel) exists in <code>students</code> — enrollment saved safely!
            </div>
          )}
          {enrollTest === 'ghost' && (
            <div style={{ padding: '0.65rem 0.85rem', borderRadius: 8, background: 'var(--danger-soft)', border: '1px solid var(--danger)', fontSize: '0.86rem', color: 'var(--text)' }}>
              <XCircle size={15} color="var(--danger)" style={{ verticalAlign: 'middle', marginRight: 6 }} />
              <strong>Blocked by Foreign Key!</strong> Student 999 does NOT exist in <code>students</code> — zero ghost enrollments allowed!
            </div>
          )}
        </div>
      )}

      {/* Prev / Next navigation */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.9rem', gap: '0.5rem' }}>
        <button
          type="button"
          className="pg-step-pill"
          disabled={act === 0}
          style={{ opacity: act === 0 ? 0.4 : 1 }}
          onClick={() => setAct((a) => Math.max(0, a - 1))}
        >
          <ArrowLeft size={14} /> Previous Act
        </button>
        <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
          {act + 1} / 5
        </span>
        <button
          type="button"
          className="pg-step-pill active"
          disabled={act === 4}
          style={{ opacity: act === 4 ? 0.4 : 1 }}
          onClick={() => setAct((a) => Math.min(4, a + 1))}
        >
          Next Act <ArrowRight size={14} />
        </button>
      </div>
    </div>
  );
}

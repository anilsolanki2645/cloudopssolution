import { useState } from 'react';
import { ShieldCheck, Info, FileText, Mail, CheckCircle2, Send } from 'lucide-react';

export type LegalPageId = 'about' | 'privacy-policy' | 'terms' | 'contact';

interface LegalPagesProps {
  page: LegalPageId;
  onNavigatePage: (page: LegalPageId) => void;
  onNavigateHome: () => void;
}

const CONTACT_EMAIL = 'anusolanki2645@gmail.com';

export function LegalPages({ page, onNavigatePage, onNavigateHome }: LegalPagesProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim() || sending) return;
    setSending(true);
    setSendError('');
    try {
      const res = await fetch(`https://formsubmit.co/ajax/${CONTACT_EMAIL}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          message: message.trim(),
          _subject: `CloudOpsSolution Contact from ${name.trim()}`,
          _template: 'table',
        }),
      });
      if (!res.ok) {
        throw new Error(`Request failed (${res.status})`);
      }
      setSubmitted(true);
    } catch {
      setSendError(
        `Could not send via form right now. Please email ${CONTACT_EMAIL} directly using the link above.`
      );
    } finally {
      setSending(false);
    }
  };

  return (
    <main className="container" style={{ maxWidth: 920 }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1.5rem' }}>
        <button type="button" className="preset-chip" onClick={onNavigateHome}>
          ← Back to Home
        </button>
        <button
          type="button"
          className={`track-tab-btn ${page === 'about' ? 'active' : ''}`}
          onClick={() => onNavigatePage('about')}
        >
          About
        </button>
        <button
          type="button"
          className={`track-tab-btn ${page === 'privacy-policy' ? 'active' : ''}`}
          onClick={() => onNavigatePage('privacy-policy')}
        >
          Privacy Policy
        </button>
        <button
          type="button"
          className={`track-tab-btn ${page === 'terms' ? 'active' : ''}`}
          onClick={() => onNavigatePage('terms')}
        >
          Terms of Use
        </button>
        <button
          type="button"
          className={`track-tab-btn ${page === 'contact' ? 'active' : ''}`}
          onClick={() => onNavigatePage('contact')}
        >
          Contact
        </button>
      </div>

      {page === 'about' && (
        <article className="pipeline-box">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.75rem' }}>
            <Info size={22} color="var(--brand)" />
            <h1 style={{ fontSize: '1.85rem' }}>About CloudOpsSolution</h1>
          </div>
          <p style={{ color: 'var(--text-secondary)' }}>
            <strong>CloudOpsSolution</strong> (`cloudopssolution.site`) is an interactive, brain-friendly technical
            learning platform built to help aspiring Cloud Engineers, Data Engineers, and Software Developers master
            four foundational pillars together:
          </p>
          <ul className="toolbox-list" style={{ marginBottom: '1.25rem' }}>
            <li>
              <strong>Cloud Computing &amp; CloudOps:</strong> Infrastructure models (IaaS, PaaS, Containers, Serverless),
              Multi-AZ high availability, Object Storage, Managed Databases, and IAM least-privilege security.
            </li>
            <li>
              <strong>Data Engineering:</strong> ETL vs. ELT pipelines, batch and streaming architectures, OLTP vs. OLAP
              analytics warehouses, data modeling, and ACID reliability.
            </li>
            <li>
              <strong>SQL Mastery:</strong> Complete structured lessons from database creation, filtering, and
              aggregation through 1NF–3NF normalization, joins, subqueries, views, transactions, and RBAC security.
            </li>
            <li>
              <strong>Python Programming:</strong> Core data structures, reusable modules, Flask web applications,
              DB-API database integration, OOP classes, context managers, decorators, exception handling, threading,
              comprehensions, and generators.
            </li>
          </ul>
          <h2 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>Learn by Doing—Right in Your Browser</h2>
          <p style={{ color: 'var(--text-secondary)', margin: 0 }}>
            Every concept pairs intuitive storytelling, annotated code breakdowns, Q&amp;A troubleshooting, and
            self-check quizzes with live browser-based SQL (SQLite WebAssembly) and Python 3 (Pyodide WebAssembly)
            sandboxes—no heavy local database or server setup required to start practicing.
          </p>
        </article>
      )}

      {page === 'privacy-policy' && (
        <article className="pipeline-box">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.75rem' }}>
            <ShieldCheck size={22} color="var(--brand)" />
            <h1 style={{ fontSize: '1.85rem' }}>Privacy Policy</h1>
          </div>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.86rem' }}>Last updated: December 2026</p>

          <h2 style={{ fontSize: '1.2rem', marginTop: '1.25rem', marginBottom: '0.4rem' }}>
            1. Overview &amp; Local Storage
          </h2>
          <p style={{ color: 'var(--text-secondary)' }}>
            CloudOpsSolution (`https://cloudopssolution.site`) respects your privacy. We do not require user accounts
            or collect personal passwords to read tutorials or run interactive code. Your theme preference (light/dark)
            and completed-topic checklist are stored strictly on your own device via browser <code>localStorage</code>.
          </p>

          <h2 style={{ fontSize: '1.2rem', marginTop: '1.25rem', marginBottom: '0.4rem' }}>
            2. In-Browser SQL &amp; Python Sandboxes
          </h2>
          <p style={{ color: 'var(--text-secondary)' }}>
            Queries and Python scripts you run in the Live Labs execute client-side inside your browser using
            WebAssembly (`sql.js` and `Pyodide`). Your practice queries and code snippets are not uploaded to or stored
            on CloudOpsSolution servers.
          </p>

          <h2 style={{ fontSize: '1.2rem', marginTop: '1.25rem', marginBottom: '0.4rem' }}>
            3. Google AdSense &amp; Advertising Cookies
          </h2>
          <p style={{ color: 'var(--text-secondary)' }}>
            We use third-party advertising companies, including <strong>Google AdSense</strong>, to serve ads when you
            visit our website. Google uses cookies (including the DoubleClick / advertising cookie) to serve ads based
            on a user&apos;s prior visits to this website or other websites on the internet.
          </p>
          <p style={{ color: 'var(--text-secondary)' }}>
            Google&apos;s use of advertising cookies enables it and its partners to serve ads to you based on your visit to
            CloudOpsSolution and/or other sites on the internet. You may opt out of personalized advertising by visiting{' '}
            <a
              href="https://adssettings.google.com"
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: 'var(--brand)', textDecoration: 'underline' }}
            >
              Google Ads Settings
            </a>{' '}
            or learn more at{' '}
            <a
              href="https://policies.google.com/technologies/ads"
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: 'var(--brand)', textDecoration: 'underline' }}
            >
              Google Advertising Policies
            </a>
            .
          </p>

          <h2 style={{ fontSize: '1.2rem', marginTop: '1.25rem', marginBottom: '0.4rem' }}>
            4. Log Data &amp; Hosting
          </h2>
          <p style={{ color: 'var(--text-secondary)' }}>
            Like most websites, our static hosting provider (Render) may automatically record standard technical server
            logs (such as IP address, browser user-agent, timestamp, and requested URL) for security, DDoS protection,
            and reliability monitoring.
          </p>

          <h2 style={{ fontSize: '1.2rem', marginTop: '1.25rem', marginBottom: '0.4rem' }}>5. Contact</h2>
          <p style={{ color: 'var(--text-secondary)', margin: 0 }}>
            If you have any questions about this Privacy Policy, please contact us via the{' '}
            <button type="button" className="link-btn" onClick={() => onNavigatePage('contact')}>
              Contact page
            </button>{' '}
            or email{' '}
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              style={{ color: 'var(--brand)', textDecoration: 'underline' }}
            >
              {CONTACT_EMAIL}
            </a>
            .
          </p>
        </article>
      )}

      {page === 'terms' && (
        <article className="pipeline-box">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.75rem' }}>
            <FileText size={22} color="var(--brand)" />
            <h1 style={{ fontSize: '1.85rem' }}>Terms of Use</h1>
          </div>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.86rem' }}>Last updated: December 2026</p>

          <h2 style={{ fontSize: '1.2rem', marginTop: '1.25rem', marginBottom: '0.4rem' }}>
            1. Educational Purpose
          </h2>
          <p style={{ color: 'var(--text-secondary)' }}>
            All tutorials, SQL schemas, Python examples, CloudOps guides, and interactive sandboxes on
            CloudOpsSolution are provided for educational and learning purposes. Always review security, IAM, and
            backup policies before running commands in production cloud or database environments.
          </p>

          <h2 style={{ fontSize: '1.2rem', marginTop: '1.25rem', marginBottom: '0.4rem' }}>
            2. Acceptable Use
          </h2>
          <p style={{ color: 'var(--text-secondary)' }}>
            You agree to use this website lawfully and not attempt to disrupt hosting infrastructure, scrape content
            abusively, or interfere with other visitors&apos; access.
          </p>

          <h2 style={{ fontSize: '1.2rem', marginTop: '1.25rem', marginBottom: '0.4rem' }}>
            3. Disclaimer of Warranties
          </h2>
          <p style={{ color: 'var(--text-secondary)', margin: 0 }}>
            CloudOpsSolution is provided &ldquo;as is&rdquo; without warranties of any kind. We continuously refine
            lessons and examples for accuracy, and welcome corrections through our Contact page.
          </p>
        </article>
      )}

      {page === 'contact' && (
        <article className="pipeline-box">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.75rem' }}>
            <Mail size={22} color="var(--brand)" />
            <h1 style={{ fontSize: '1.85rem' }}>Contact CloudOpsSolution</h1>
          </div>
          <p style={{ color: 'var(--text-secondary)' }}>
            Have a question about a SQL or Python lesson, spotted a typo, or want to suggest a Cloud &amp; Data
            Engineering topic? Reach out anytime at{' '}
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              style={{ color: 'var(--brand)', textDecoration: 'underline' }}
            >
              {CONTACT_EMAIL}
            </a>{' '}
            or send a message below.
          </p>

          {submitted ? (
            <div className="callout callout-anatomy" style={{ marginTop: '1rem' }}>
              <div className="callout-title">
                <CheckCircle2 size={16} /> Message Sent!
              </div>
              <p>
                Thanks, <strong>{name}</strong>! Your message has been sent to{' '}
                <a
                  href={`mailto:${CONTACT_EMAIL}`}
                  style={{ color: 'var(--brand)', textDecoration: 'underline' }}
                >
                  {CONTACT_EMAIL}
                </a>
                . You can also open an issue on{' '}
                <a
                  href="https://github.com/anilsolanki2645/cloudopssolution"
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ color: 'var(--brand)', textDecoration: 'underline' }}
                >
                  GitHub
                </a>
                .
              </p>
              <button
                type="button"
                className="btn-secondary"
                style={{ marginTop: '0.6rem' }}
                onClick={() => {
                  setName('');
                  setEmail('');
                  setMessage('');
                  setSubmitted(false);
                }}
              >
                Send Another Message
              </button>
            </div>
          ) : (
            <form
              onSubmit={handleContactSubmit}
              style={{ display: 'grid', gap: '0.9rem', marginTop: '1.1rem', maxWidth: 560 }}
            >
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: 4 }}>
                  Your Name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Jane Doe"
                  style={{
                    width: '100%',
                    padding: '0.65rem 0.85rem',
                    borderRadius: 10,
                    border: '1px solid var(--border-strong)',
                    background: 'var(--bg)',
                    color: 'var(--text)',
                  }}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: 4 }}>
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  style={{
                    width: '100%',
                    padding: '0.65rem 0.85rem',
                    borderRadius: 10,
                    border: '1px solid var(--border-strong)',
                    background: 'var(--bg)',
                    color: 'var(--text)',
                  }}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: 4 }}>
                  Message
                </label>
                <textarea
                  required
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="How can we help?"
                  style={{
                    width: '100%',
                    padding: '0.65rem 0.85rem',
                    borderRadius: 10,
                    border: '1px solid var(--border-strong)',
                    background: 'var(--bg)',
                    color: 'var(--text)',
                    fontFamily: 'inherit',
                  }}
                />
              </div>
              {sendError && (
                <div className="callout callout-watch-out" style={{ margin: 0 }}>
                  <p style={{ margin: 0 }}>{sendError}</p>
                </div>
              )}
              <div>
                <button type="submit" className="btn-primary" disabled={sending}>
                  <Send size={15} /> {sending ? 'Sending...' : 'Send Message'}
                </button>
              </div>
            </form>
          )}
        </article>
      )}
    </main>
  );
}

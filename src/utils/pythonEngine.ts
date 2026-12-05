// Browser Python 3 execution powered by Pyodide WebAssembly
// Lazy-loaded on demand and pre-populated with Head First Python sample data files!

export interface PythonExecutionResult {
  stdout: string;
  stderr: string;
  error?: string;
}

interface PyodideInstance {
  runPythonAsync: (code: string) => Promise<unknown>;
  FS: {
    writeFile: (path: string, data: string) => void;
  };
}

declare global {
  interface Window {
    loadPyodide?: (config: { indexURL: string }) => Promise<PyodideInstance>;
  }
}

let pyodidePromise: Promise<PyodideInstance> | null = null;

const VIRTUAL_FILES: Record<string, string> = {
  'buzzers.csv': `TIME,DESTINATION
09:35,FREEPORT
17:00,FREEPORT
09:55,WEST END
19:00,WEST END
10:45,TREASURE CAY
12:00,TREASURE CAY
11:45,ROCK SOUND
17:55,ROCK SOUND`,
  'todos.txt': `Put out the trash.
Feed the cat.
Prepare tax return.`,
  'vsearch.py': `def search4vowels(phrase: str) -> set:
    """Return any vowels found in a supplied phrase."""
    vowels = set('aeiou')
    return vowels.intersection(set(phrase))

def search4letters(phrase: str, letters: str = 'aeiou') -> set:
    """Return a set of the 'letters' found in 'phrase'."""
    return set(letters).intersection(set(phrase))
`,
};

function loadPyodideScript(): Promise<void> {
  if (typeof window.loadPyodide === 'function') {
    return Promise.resolve();
  }
  return new Promise((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>('script[data-pyodide="true"]');
    if (existing) {
      existing.addEventListener('load', () => resolve());
      existing.addEventListener('error', () => reject(new Error('Failed to load Pyodide runtime')));
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://cdn.jsdelivr.net/pyodide/v0.27.2/full/pyodide.js';
    script.async = true;
    script.dataset.pyodide = 'true';
    script.onload = () => resolve();
    script.onerror = () =>
      reject(new Error('Unable to load Pyodide from CDN. Check internet connectivity.'));
    document.head.appendChild(script);
  });
}

async function getPyodide(): Promise<PyodideInstance> {
  if (!pyodidePromise) {
    pyodidePromise = (async () => {
      await loadPyodideScript();
      if (!window.loadPyodide) {
        throw new Error('Pyodide loader not initialized');
      }
      const py = await window.loadPyodide({
        indexURL: 'https://cdn.jsdelivr.net/pyodide/v0.27.2/full/',
      });
      for (const [filename, content] of Object.entries(VIRTUAL_FILES)) {
        py.FS.writeFile(filename, content);
      }
      return py;
    })();
  }
  return pyodidePromise;
}

export function isPyodideReady(): boolean {
  return typeof window.loadPyodide === 'function' && pyodidePromise !== null;
}

export async function executePythonCode(code: string): Promise<PythonExecutionResult> {
  try {
    const py = await getPyodide();
    const wrapped = `
import io, sys, traceback
_stdout_buf = io.StringIO()
_stderr_buf = io.StringIO()
_orig_out, _orig_err = sys.stdout, sys.stderr
sys.stdout, sys.stderr = _stdout_buf, _stderr_buf
try:
    exec(${JSON.stringify(code)}, {"__name__": "__main__"})
except Exception:
    traceback.print_exc(file=_stderr_buf)
finally:
    sys.stdout, sys.stderr = _orig_out, _orig_err
(_stdout_buf.getvalue(), _stderr_buf.getvalue())
`;
    const res = (await py.runPythonAsync(wrapped)) as { toJs?: () => [string, string] } | [string, string];
    const arr = typeof (res as { toJs?: () => [string, string] })?.toJs === 'function'
      ? (res as { toJs: () => [string, string] }).toJs()
      : (res as [string, string]);
    return {
      stdout: arr[0] ?? '',
      stderr: arr[1] ?? '',
    };
  } catch (err) {
    return {
      stdout: '',
      stderr: '',
      error: err instanceof Error ? err.message : String(err),
    };
  }
}

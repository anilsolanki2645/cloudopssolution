import type { Chapter } from '../../types/curriculum';

export const pythonPart3Chapters: Chapter[] = [
  {
    id: 'py-ch10',
    track: 'python',
    numberLabel: 'Chapter 10',
    title: 'Function Decorators: Wrapping Functions',
    tagline:
      'Augment existing functions cleanly without rewriting their code—backed by stateful Flask sessions.',
    summary:
      'Discover why HTTP forgets everything between clicks and how Flask sessions restore per-user memory. Then unlock Python first-class function objects, nested functions, arbitrary *args and **kwargs, and functools.wraps to craft your own reusable @check_logged_in decorator.',
    topics: [
      {
        id: 'py-ch10-sessions',
        title: 'The Stateless Web & Flask Sessions',
        subtitle: 'Why global variables fail in production and how session cookies solve it',
        readTimeMinutes: 10,
        pdfPages: 'Book pp. 364–381 (PDF pp. 404–421)',
        storyHook:
          'You show off your shiny `vsearch4web.py` webapp to a colleague, and they immediately ask an awkward question: "Wait—can ANY random person on the internet open `/viewlog` and read everyone else’s searches?" Right now, every URL in your app is wide open. Tracking who is logged in sounds as easy as `logged_in = False`... until HTTP’s short-term memory loss ruins the plan.',
        sections: [
          {
            heading: 'HTTP Is Stateless (And Why Globals Betray You)',
            body: [
              'At its core, HTTP—the HyperText Transfer Protocol—is designed to respond quickly and forget fast. Send three rapid clicks from the same browser on the same computer, and the web server treats them as three completely unrelated strangers.',
              'Why not just track `logged_in = False` in a global Python variable? First, when a production web server (like PythonAnywhere) runs your app, it imports your module rather than executing `if __name__ == \'__main__\': app.run(debug=True)`. The server can unload and reload your code during quiet periods—silently resetting your global variable back to `False`!',
              'Second, there is only ONE copy of a global variable in memory. If Alice logs in and sets `logged_in = True`, suddenly Bob, Chuck, and the rest of the planet are logged in as Alice too.',
            ],
            callout: {
              type: 'cloud-bridge',
              title: 'Cloud & Serverless Architecture Rule',
              text: 'Production WSGI workers, containers, and serverless functions scale horizontally across multiple processes and machines. Never keep per-user state in module-level globals—always store it in signed cookies (`session`) or an external state store like Redis.',
            },
          },
          {
            heading: 'Layering State Over HTTP with Flask session',
            body: [
              'Flask solves both problems with `session`: think of it as a global Python dictionary with superpowers. Under the hood, Flask plants a small signed cookie in each user’s browser and ties it to that user’s own isolated dictionary.',
              'To switch sessions on, import `session` from `flask` and set `app.secret_key` to a hard-to-guess string so Flask can cryptographically sign and protect the cookie from tampering. Look at `quick_session.py`:',
            ],
            codeBlocks: [
              {
                title: 'quick_session.py — Isolated Per-Browser State',
                language: 'python',
                code: `from flask import Flask, session

app = Flask(__name__)

app.secret_key = 'YouWillNeverGuess'


@app.route('/setuser/<user>')
def setuser(user: str) -> str:
    session['user'] = user
    return 'User value set to: ' + session['user']


@app.route('/getuser')
def getuser() -> str:
    return 'User value is currently set to: ' + session['user']


if __name__ == '__main__':
    app.run(debug=True)`,
                explanation:
                  'Visit `/setuser/Alice` in Chrome, `/setuser/Bob` in Opera, and `/setuser/Chuck` in Safari: Flask’s cookie machinery ensures each browser sees only its own `session[\'user\']` value without stepping on anyone else’s toes.',
              },
            ],
          },
          {
            heading: 'Building /login, /logout & /status (And Dodging KeyError)',
            body: [
              'Before touching `vsearch4web.py`, let’s prototype login tracking in `simple_webapp.py` with `/login`, `/logout`, and `/status` routes.',
              'Notice one subtle Python trick: `/logout` calls `session.pop(\'logged_in\')` to remove the key completely instead of setting it to `False`, and `/status` checks `if \'logged_in\' in session:` rather than `if session[\'logged_in\']:`. Why? Because looking up a missing key in a Python dictionary crashes with `KeyError`—whereas `in` safely returns `False`!',
            ],
            codeBlocks: [
              {
                title: 'simple_webapp.py — Login, Logout & Status Routes',
                language: 'python',
                code: `from flask import Flask, session

app = Flask(__name__)


@app.route('/login')
def do_login() -> str:
    session['logged_in'] = True
    return 'You are now logged in.'


@app.route('/logout')
def do_logout() -> str:
    session.pop('logged_in')
    return 'You are now logged out.'


@app.route('/status')
def check_status() -> str:
    if 'logged_in' in session:
        return 'You are currently logged in.'
    return 'You are NOT logged in.'


app.secret_key = 'YouWillNeverGuessMySecretKey'`,
                explanation:
                  'Notice how `/status` tests key membership (`\'logged_in\' in session`) so a brand-new visitor with an empty session dictionary never triggers a `KeyError`.',
              },
              {
                title: 'Simulating session KeyError vs. Safe "in" Check',
                language: 'python',
                runnable: true,
                code: `session = dict()

try:
    if session['logged_in']:
        print('Found it.')
except KeyError as err:
    print('KeyError caught:', err)

if 'logged_in' in session:
    print('Found it.')
else:
    print('Not logged in (no KeyError!).')

session['logged_in'] = True
if 'logged_in' in session:
    print('Found it after login!')

session.pop('logged_in')
print('After pop, in session?', 'logged_in' in session)`,
                expectedOutput: `KeyError caught: 'logged_in'
Not logged in (no KeyError!).
Found it after login!
After pop, in session? False`,
                explanation:
                  'Test this yourself: direct bracket lookup `session[\'logged_in\']` explodes on an empty session dict, while `\'logged_in\' in session` works cleanly before login and after `session.pop(\'logged_in\')`.',
              },
            ],
            callout: {
              type: 'watch-out',
              title: 'Watch Out for KeyError on First Visit',
              text: 'If a visitor hits `/getuser` or `/status` before setting a key in `session`, `session[\'key\']` raises `KeyError`. Always check `\'key\' in session` (or use `session.get(\'key\')`) before reading it!',
            },
          },
        ],
        dumbQuestions: [
          {
            q: 'So each browser maintains its own copy of the `user` value, right?',
            a: 'Not quite—it all happens on the server in your Flask webapp! Flask plants a unique encrypted cookie in each browser and uses it to map incoming requests to that specific browser’s `session` dictionary.',
          },
          {
            q: 'Why can’t `/logout` just set `session[\'logged_in\'] = False` and let `/status` check `if session[\'logged_in\']:`?',
            a: 'Because a brand-new visitor who never visited `/login` or `/logout` doesn’t have a `logged_in` key in `session` at all! Checking `if session[\'logged_in\']:` would immediately crash with a `KeyError`. Checking `\'logged_in\' in session` avoids that crash.',
          },
        ],
        exercise: {
          prompt:
            'A user opens your Flask webapp for the first time and visits `/status` without visiting `/login` first. Which check prevents a `KeyError`?',
          options: [
            "if session['logged_in'] == True:",
            "if 'logged_in' in session:",
            "if session['logged_in'] is not False:",
            'if logged_in == True:',
          ],
          answer: "if 'logged_in' in session:",
          explanation:
            "Before `/login` runs, `'logged_in'` does not exist in `session`. The `in` operator safely evaluates to `False` without raising `KeyError`.",
        },
        toolbox: [
          'HTTP statelessness (no built-in memory across requests)',
          'from flask import session + app.secret_key',
          'Per-browser state via signed cookies',
          'session.pop("logged_in") to clear login state',
          '"logged_in" in session to dodge KeyError',
        ],
      },
      {
        id: 'py-ch10-functions-as-objects',
        title: 'Functions Are Objects Too (Pass, Nest, Return)',
        subtitle: 'Three Python superpowers you need before building a decorator',
        readTimeMinutes: 9,
        pdfPages: 'Book pp. 382–389 (PDF pp. 422–429)',
        storyHook:
          'Frank, Joe, and Jim are staring at `simple_webapp.py`. Joe suggests copying and pasting the login check into `/page1`, `/page2`, and `/page3`. Frank suggests a helper function `check_logged_in()`. Jim shakes his head at both: "Why pollute every page handler with login logic that has nothing to do with what that page does? Use a decorator!"',
        sections: [
          {
            heading: 'Why Copy-and-Paste (and Even Helper Calls) Fall Short',
            body: [
              'Copying `if \'logged_in\' in session:` into `/page1`, `/page2`, and `/page3` creates a maintenance nightmare if login rules ever change. Wrapping it in a helper function `if not check_logged_in(): return \'You are NOT logged in.\'` centralizes the check, yet still forces you to paste that `if` check into every restricted route—obscuring each function’s real job.',
              'You’ve actually been using a decorator since Chapter 5: `@app.route(\'/\')`! A function decorator lets you augment an existing function with extra behavior **without changing a single line inside that function**. To write your own, you need four skills (and you already know #1):',
            ],
            tablePreview: {
              title: 'The 4 Prerequisites for Writing a Decorator',
              columns: ['Step', 'Python Skill Needed', 'Status'],
              rows: [
                ['1', 'Create a function with def', 'Mastered in Chapter 4'],
                ['2', 'Pass a function as an argument to another function', 'Covered below'],
                ['3', 'Nest a function inside a function and return it', 'Covered below'],
                ['4', 'Accept any number/type of arguments (*args, **kwargs)', 'Covered in next topic'],
              ],
            },
          },
          {
            heading: 'Passing a Function Object as an Argument',
            body: [
              'Back in Chapter 2 you learned that "everything in Python is an object." That includes functions! Writing `hello()` **invokes** the function, whereas writing `hello` without parentheses hands you the function object itself—complete with a memory `id()` and `<class \'function\'>` type.',
              'Because a function is an object, you can pass it into another function like `apply(func, value)` and let `apply` invoke `func(value)`:',
            ],
            codeBlocks: [
              {
                title: 'Functions as First-Class Objects & apply()',
                language: 'python',
                runnable: true,
                code: `msg = "Hello from Head First Python 2e"
def hello():
    print(msg)

print('type(msg):', type(msg))
print('type(hello):', type(hello))
print('id(hello) is int?', isinstance(id(hello), int))
hello()

def apply(func: object, value: object) -> object:
    return func(value)

apply(print, 42)
print('apply(type, 42):', apply(type, 42))
print("apply(len, 'Marvin'):", apply(len, 'Marvin'))
print('apply(type, apply):', apply(type, apply))`,
                expectedOutput: `type(msg): <class 'str'>
type(hello): <class 'function'>
id(hello) is int? True
Hello from Head First Python 2e
42
apply(type, 42): <class 'int'>
apply(len, 'Marvin'): 6
apply(type, apply): <class 'function'>`,
                explanation:
                  'Notice how `apply` happily accepts `print`, `type`, `len`, or even `apply` itself! Leaving off `()` passes the function object instead of calling it.',
              },
            ],
            callout: {
              type: 'brain-tip',
              title: 'Parentheses = Call; No Parentheses = Object',
              text: 'Whenever you see a function name without `()`, Python is treating the function itself as a value you can store in a variable, pass as an argument, or `return` from another function.',
            },
          },
          {
            heading: 'Nesting Functions & Returning a Function Object',
            body: [
              'Python lets any function suite contain another `def`—creating a nested (or inner) function scoped strictly inside the outer function.',
              'Even better: instead of calling `inner()` immediately, `outer()` can execute `return inner` (again, NO parentheses!) to hand the newly created `inner` function object back to the caller:',
            ],
            codeBlocks: [
              {
                title: 'Nested outer() Calling vs. Returning inner',
                language: 'python',
                runnable: true,
                code: `def outer_call():
    def inner():
        print('This is inner.')
    print('This is outer, invoking inner.')
    inner()

outer_call()
print('---')

def outer():
    def inner():
        print('This is inner.')
    print('This is outer, returning inner.')
    return inner

i = outer()
print('type(i):', type(i))
i()`,
                expectedOutput: `This is outer, invoking inner.
This is inner.
---
This is outer, returning inner.
type(i): <class 'function'>
This is inner.`,
                explanation:
                  'When `i = outer()` runs, `outer` prints its message and returns the `inner` function object. Calling `i()` later executes `inner` on demand!',
              },
            ],
          },
        ],
        dumbQuestions: [
          {
            q: 'Can I invoke `inner()` directly from outside `outer()`?',
            a: 'No! Because `inner` is defined inside `outer`’s suite, its name is local to `outer`. The only way outside code can run it is if `outer` returns the `inner` function object and the caller saves it (like `i = outer()`) and calls `i()`.',
          },
          {
            q: 'Wait—in `return inner`, why aren’t there parentheses after `inner`?',
            a: 'Writing `return inner()` would invoke `inner` right away and return `None` (its return value). Writing `return inner` hands back the function object itself so the caller can run it later.',
          },
        ],
        exercise: {
          prompt: 'What happens when you execute `i = outer()` followed by `i()`?',
          codeSnippet: `def outer():
    def inner():
        print('This is inner.')
    print('This is outer, returning inner.')
    return inner

i = outer()
i()`,
          options: [
            "Only 'This is inner.' prints once.",
            "First 'This is outer, returning inner.' prints (during outer()), then 'This is inner.' prints (during i()).",
            "NameError: name 'inner' is not defined.",
            'TypeError: NoneType object is not callable.',
          ],
          answer:
            "First 'This is outer, returning inner.' prints (during outer()), then 'This is inner.' prints (during i()).",
          explanation:
            'Calling `outer()` executes its print statement and returns the `inner` function object into `i`. Calling `i()` then runs `inner()`.',
        },
        toolbox: [
          'First-class function objects (<class "function">)',
          'id(func) and type(func)',
          'Passing functions as arguments (apply(func, value))',
          'Nested inner functions (local scope)',
          'Returning a function object without ()',
        ],
      },
      {
        id: 'py-ch10-args-kwargs',
        title: 'Handling Any Signature with *args and **kwargs',
        subtitle: 'Accepting arbitrary positional lists and keyword dictionaries',
        readTimeMinutes: 9,
        pdfPages: 'Book pp. 390–395 (PDF pp. 430–435)',
        storyHook:
          'When you write a decorator, you have no idea ahead of time whether the function you’re wrapping takes zero arguments (like `view_the_log()`), two positional strings, or five keyword options. You need a universal wrapper signature that catches—and forwards—everything!',
        sections: [
          {
            heading: 'Accepting an Arbitrary List of Arguments (*args)',
            body: [
              'Prefixing a parameter with `*` (by convention `*args`) tells Python: "Pack zero or more positional arguments into a tuple named `args`." Inside the function, you can loop over `args` even if the caller passes zero, one, or seven mixed-type arguments.',
              'Just as cool: `*` works in reverse "on the way in" when calling a function! Calling `myfunc(values)` passes the list as a single argument, whereas `myfunc(*values)` unpacks each element into separate positional arguments:',
            ],
            codeBlocks: [
              {
                title: 'myfunc(*args) — Packing & Unpacking Positional Arguments',
                language: 'python',
                runnable: true,
                code: `def myfunc(*args):
    for a in args:
        print(a, end=' ')
    if args:
        print()

myfunc(10)
myfunc()
myfunc(10, 20, 30, 40, 50, 60, 70)
myfunc(1, 'two', 3, 'four', 5, 'six', 7)

values = [1, 2, 3, 5, 7, 11]
myfunc(values)
myfunc(*values)`,
                expectedOutput: `10 
10 20 30 40 50 60 70 
1 two 3 four 5 six 7 
[1, 2, 3, 5, 7, 11] 
1 2 3 5 7 11 `,
                explanation:
                  'Notice the difference between `myfunc(values)` (prints the whole list as 1 argument) and `myfunc(*values)` (expands the list into 6 separate arguments).',
              },
            ],
            callout: {
              type: 'anatomy',
              title: 'Think of * as "Expand to a List" (Really a Tuple)',
              text: 'Although Pythonistas loosely think of `*args` as a list of arguments, inside the function `args` is actually an immutable `tuple`. And remember: `args` is just convention—Python only cares about the `*`.',
            },
          },
          {
            heading: 'Accepting Arbitrary Keyword Arguments (**kwargs)',
            body: [
              'What if a caller passes named keyword arguments like `search4letters(letters=\'xyz\', phrase=\'galaxy\')`? Use `**kwargs` ("keyword arguments") to capture any number of `key=value` pairs inside a dictionary.',
              'And yes—`**` works on the way in too! Remember Chapter 7’s `mysql.connector.connect(**dbconfig)`? Prefixing a dictionary with `**` explodes its keys and values into individual keyword arguments:',
            ],
            codeBlocks: [
              {
                title: 'myfunc2(**kwargs) — Arbitrary Keyword Dictionaries',
                language: 'python',
                runnable: true,
                code: `def myfunc2(**kwargs):
    for k, v in kwargs.items():
        print(k, v, sep='->', end=' ')
    if kwargs:
        print()

myfunc2(a=10, b=20)
myfunc2()
myfunc2(a=10, b=20, c=30, d=40, e=50, f=60)

dbconfig = {'host': '127.0.0.1', 'user': 'vsearch', 'database': 'vsearchlogDB'}
myfunc2(**dbconfig)`,
                expectedOutput: `a->10 b->20 
a->10 b->20 c->30 d->40 e->50 f->60 
host->127.0.0.1 user->vsearch database->vsearchlogDB `,
                explanation:
                  'Calling `myfunc2(**dbconfig)` is equivalent to calling `myfunc2(host=\'127.0.0.1\', user=\'vsearch\', database=\'vsearchlogDB\')`.',
              },
            ],
          },
          {
            heading: 'Combining Both: (*args, **kwargs)',
            body: [
              'Put `*args` first and `**kwargs` second in a function’s `def` line (`def myfunc3(*args, **kwargs):`), and your function can accept EVERY possible call pattern: empty, positional only, keyword only, or both mixed together!',
            ],
            codeBlocks: [
              {
                title: 'myfunc3(*args, **kwargs) — The Universal Signature',
                language: 'python',
                runnable: true,
                code: `def myfunc3(*args, **kwargs):
    if args:
        for a in args:
            print(a, end=' ')
        print()
    if kwargs:
        for k, v in kwargs.items():
            print(k, v, sep='->', end=' ')
        print()

myfunc3()
myfunc3(1, 2, 3)
myfunc3(a=10, b=20, c=30)
myfunc3(1, 2, 3, a=10, b=20, c=30)`,
                expectedOutput: `1 2 3 
a->10 b->20 c->30 
1 2 3 
a->10 b->20 c->30 `,
                explanation:
                  'This exact `(*args, **kwargs)` signature is the final piece of the decorator puzzle: it lets a wrapper accept and forward any function’s arguments verbatim.',
              },
            ],
          },
        ],
        dumbQuestions: [
          {
            q: 'Do I have to name them `args` and `kwargs`?',
            a: 'Technically Python only cares about the `*` and `**` prefixes, so `*items` and `**options` work fine. In practice, almost every Python programmer uses `*args` and `**kwargs` so anyone reading the code recognizes the pattern instantly.',
          },
          {
            q: 'Can `*` and `**` be used when **calling** a normal function too?',
            a: 'Yes! That is how `mysql.connector.connect(**dbconfig)` worked back in Chapter 7: `*` unpacks a sequence into positional arguments, and `**` unpacks a dictionary into keyword arguments.',
          },
        ],
        exercise: {
          prompt:
            'Given `values = [1, 2, 3, 5, 7, 11]`, what is `len(args)` inside `def myfunc(*args):` for `myfunc(values)` vs. `myfunc(*values)`?',
          options: [
            '6 for myfunc(values), and 1 for myfunc(*values)',
            '1 for myfunc(values), and 6 for myfunc(*values)',
            '6 for both calls',
            'TypeError on myfunc(*values)',
          ],
          answer: '1 for myfunc(values), and 6 for myfunc(*values)',
          explanation:
            'Without `*`, the whole list is passed as one single positional argument (`args = ([1, 2, 3, 5, 7, 11],)`). With `*values`, the 6 items are unpacked into 6 separate arguments.',
        },
        toolbox: [
          '`*args` for zero or more positional arguments (tuple)',
          '`**kwargs` for zero or more keyword arguments (dict)',
          'Unpacking on the call side with `*seq` and `**mapping`',
          'Universal forwarding signature `(*args, **kwargs)`',
        ],
      },
      {
        id: 'py-ch10-checker-decorator',
        title: 'Building @check_logged_in with functools.wraps',
        subtitle: 'Putting checker.py together and locking down /viewlog',
        readTimeMinutes: 11,
        pdfPages: 'Book pp. 396–411 (PDF pp. 436–451)',
        storyHook:
          'All four ingredients are on the workbench. Now we build `checker.py`, patch a sneaky identity bug with `functools.wraps`, stack `@check_logged_in` onto `simple_webapp.py`, and finally lock the door on `vsearch4web.py`’s `/viewlog` URL!',
        sections: [
          {
            heading: 'The 4-Step Decorator Recipe & checker.py',
            body: [
              'Every Python function decorator follows four simple rules: (1) a decorator is a function (`def check_logged_in(func):`), (2) it takes the decorated function object `func` as its argument, (3) it defines and returns a nested `wrapper(*args, **kwargs)` function, and (4) `wrapper` runs extra logic before/after—or instead of—invoking `return func(*args, **kwargs)`.',
              'Inside `checker.py`, `wrapper` checks `if \'logged_in\' in session:`. If true, it calls and returns `func(*args, **kwargs)`. If false, `func` never runs at all—`wrapper` returns `\'You are NOT logged in.\'` instead!',
            ],
          },
          {
            heading: 'Preserving Function Identity with functools.wraps',
            body: [
              'There is one classic gotcha that trips up nearly every new decorator author: when `check_logged_in` returns `wrapper`, the decorated function forgets its own `__name__` and docstring—identifying itself as `wrapper` instead of `page1` or `view_the_log`! That confuses Flask’s route registry and debugging tools.',
              'Python’s standard library solves this in two lines: `from functools import wraps`, then decorate `wrapper` itself with `@wraps(func)`. Keep the reusable `tmpl_decorator.py` template handy whenever you build your own decorators:',
            ],
            codeBlocks: [
              {
                title: 'checker.py & tmpl_decorator.py — Production Decorator & Template',
                language: 'python',
                code: `# --- checker.py ---
from flask import session
from functools import wraps


def check_logged_in(func):
    @wraps(func)
    def wrapper(*args, **kwargs):
        if 'logged_in' in session:
            return func(*args, **kwargs)
        return 'You are NOT logged in.'
    return wrapper


# --- tmpl_decorator.py ---
from functools import wraps


def decorator_name(func):
    @wraps(func)
    def wrapper(*args, **kwargs):
        # 1. Code to execute BEFORE calling the decorated function.
        # 2. Call the decorated function as required, returning its results if needed.
        return func(*args, **kwargs)
        # 3. Code to execute INSTEAD of calling the decorated function.
    return wrapper`,
                explanation:
                  'Notice how `@wraps(func)` wraps `wrapper` inside your decorator so the decorated function keeps its original `__name__`, `__doc__`, and metadata.',
              },
              {
                title: 'Runnable Demo: Custom @check_logged_in Decorator with @wraps',
                language: 'python',
                runnable: true,
                code: `from functools import wraps

session = {}

def check_logged_in(func):
    @wraps(func)
    def wrapper(*args, **kwargs):
        if 'logged_in' in session:
            return func(*args, **kwargs)
        return 'You are NOT logged in.'
    return wrapper

@check_logged_in
def view_the_log(filter_by: str = 'all') -> str:
    """Return simulated log entries."""
    return f'Showing log entries (filter={filter_by})'

print('Before login:', view_the_log())
session['logged_in'] = True
print('After login:', view_the_log('errors'))
session.pop('logged_in')
print('After logout:', view_the_log())
print('Preserved __name__:', view_the_log.__name__)
print('Preserved __doc__:', view_the_log.__doc__)`,
                expectedOutput: `Before login: You are NOT logged in.
After login: Showing log entries (filter=errors)
After logout: You are NOT logged in.
Preserved __name__: view_the_log
Preserved __doc__: Return simulated log entries.`,
                explanation:
                  'Try deleting `@wraps(func)` and re-running! Without it, `__name__` becomes `wrapper` and `__doc__` becomes `None`.',
              },
            ],
            callout: {
              type: 'brain-tip',
              title: 'Why Decorators Feel Clean',
              text: 'Look at how `@check_logged_in` separates concerns: `page1`, `page2`, `page3`, and `view_the_log` contain ONLY their business logic, while auth logic lives in one reusable place inside `checker.py`.',
            },
          },
          {
            heading: 'Stacking Decorators in simple_webapp.py & Restricting /viewlog',
            body: [
              'In `simple_webapp.py`, we delete `check_status()` and stack `@check_logged_in` directly beneath `@app.route(...)` on `/page1`, `/page2`, and `/page3`. Notice that Flask’s `@app.route` must sit on top so Flask registers the auth-wrapped function!',
              'Applying the exact same protection to `vsearch4web.py` takes just three moves: add `/login` and `/logout`, `from checker import check_logged_in`, and drop `@check_logged_in` right above `def view_the_log() -> \'html\':`.',
            ],
            codeBlocks: [
              {
                title: 'simple_webapp.py & vsearch4web.py /viewlog Restriction',
                language: 'python',
                code: `# --- simple_webapp.py ---
from flask import Flask, session
from checker import check_logged_in

app = Flask(__name__)

@app.route('/')
def hello() -> str:
    return 'Hello from the simple webapp.'

@app.route('/page1')
@check_logged_in
def page1() -> str:
    return 'This is page 1.'

@app.route('/login')
def do_login() -> str:
    session['logged_in'] = True
    return 'You are now logged in.'

@app.route('/logout')
def do_logout() -> str:
    session.pop('logged_in')
    return 'You are now logged out.'

app.secret_key = 'YouWillNeverGuessMySecretKey'

# --- Restricting /viewlog in vsearch4web.py ---
@app.route('/viewlog')
@check_logged_in
def view_the_log() -> 'html':
    ...`,
                explanation:
                  'Stacking `@app.route(\'/viewlog\')` over `@check_logged_in` keeps `view_the_log()` completely focused on querying and rendering logs.',
              },
            ],
            callout: {
              type: 'watch-out',
              title: 'Decorators vs. Context Managers (Ch. 9)',
              text: 'Both wrap extra behavior around code, but with different jobs: context managers (`with`) guarantee setup before and cleanup after a code block, while decorators permanently wrap a function—and may even skip calling the original function altogether (as `check_logged_in` does when logged out).',
            },
          },
        ],
        dumbQuestions: [
          {
            q: 'Aren’t decorators just like Chapter 9’s context managers since both wrap extra logic around code?',
            a: 'Yes and no! Both augment code with extra behavior, but context managers (`with`) guarantee setup before and cleanup after a specific block, whereas decorators permanently wrap a function—and aren’t obligated to run anything after `func(*args, **kwargs)` (or even call `func` at all!).',
          },
          {
            q: 'Does it matter where on my system I save `checker.py`?',
            a: 'Yes—Python must be able to find it when your webapp runs `from checker import check_logged_in`. Keep `checker.py` in the same folder as your Flask webapp (or install it into site-packages).',
          },
        ],
        exercise: {
          prompt:
            'Complete the two blanks in `checker.py` so `wrapper` preserves the decorated function’s signature and forwards every argument to `func`:',
          codeSnippet: `def check_logged_in(func):
    @wraps(func)
    def wrapper(  [BLANK 1]  ):
        if 'logged_in' in session:
            return func(  [BLANK 2]  )
        return 'You are NOT logged in.'
    return wrapper`,
          options: [
            'Blank 1: args, kwargs | Blank 2: args, kwargs',
            'Blank 1: *args, **kwargs | Blank 2: *args, **kwargs',
            'Blank 1: *kwargs, **args | Blank 2: *kwargs, **args',
            'Blank 1: func | Blank 2: func',
          ],
          answer: 'Blank 1: *args, **kwargs | Blank 2: *args, **kwargs',
          explanation:
            '`*args, **kwargs` in `def wrapper(*args, **kwargs):` collects any positional and keyword arguments, and `*args, **kwargs` inside `func(*args, **kwargs)` unpacks them back out cleanly.',
        },
        toolbox: [
          'checker.py reusable auth module',
          'from functools import wraps + @wraps(func)',
          'tmpl_decorator.py 3-slot template',
          'Stacking @app.route(...) above @check_logged_in',
          'Restricting /viewlog in vsearch4web.py',
        ],
      },
    ],
  },
  {
    id: 'py-ch11',
    track: 'python',
    numberLabel: 'Chapter 11',
    title: 'Exception Handling: What to Do When Things Go Wrong',
    tagline:
      'Assume the worst in production: catch errors cleanly, decouple DB exceptions, and never show raw tracebacks to users.',
    summary:
      'Audit vsearch4web.py for real-world production failures, catch specific and catch-all exceptions with try/except and sys.exc_info(), avoid tight vendor coupling, and upgrade DBcm.py with custom ConnectionError, CredentialsError, and SQLError exceptions.',
    topics: [
      {
        id: 'py-ch11-why-code-fails',
        title: 'When Production Bites Back: 4 Real-World Hazards',
        subtitle: 'Database outages, SQLi/XSS attacks, slow I/O, and failed function calls',
        readTimeMinutes: 9,
        pdfPages: 'Book pp. 413–423 (PDF pp. 453–463)',
        storyHook:
          'Up through Chapter 10, every line we wrote assumed the database is always online, files always exist, and the network is instantaneous. In the real world, that’s naive—and dangerous. Put on your production reviewer hat and inspect `vsearch4web.py` for everything that can go south!',
        sections: [
          {
            heading: 'Auditing vsearch4web.py: The 4 Big Production Issues',
            body: [
              'When you examine `vsearch4web.py` carefully, four major questions jump off the page. Whenever your code talks to an external resource—a database, a file on disk, or a network socket—things outside your control can fail or stall.',
              'Interestingly, Issue #2 (security attacks) is already handled by a "happy accident": Jinja2 auto-escapes HTML strings by default (defeating Cross-Site Scripting / XSS), and Python’s DB-API `%s` parameterized queries prevent SQL Injection (SQLi)! Issues #1, #3, and #4, however, still leave your app vulnerable:',
            ],
            tablePreview: {
              title: 'Production Audit of vsearch4web.py',
              columns: ['#', 'Hazard in vsearch4web.py', 'What Happens Today', 'Fix Strategy'],
              rows: [
                [
                  '1',
                  'Database server is down or unreachable',
                  'Crashes with mysql.connector InterfaceError page',
                  'try/except + custom DBcm exceptions (Ch. 11)',
                ],
                [
                  '2',
                  'Web attacks (SQLi & XSS payloads)',
                  'Blocked automatically by DB-API params & Jinja2 escaping',
                  'Keep using parameterized SQL & Jinja2 templates',
                ],
                [
                  '3',
                  'Slow external I/O (e.g. sleep(15) in DB query)',
                  'Browser hangs for 15+ seconds waiting on INSERT',
                  'Offload non-blocking write to a Thread (Ch. 11¾)',
                ],
                [
                  '4',
                  'Function call like log_request() fails (raise)',
                  'Unfriendly HTTP 500 traceback shown to search user',
                  'Silently handle non-critical errors with try/except (Ch. 11)',
                ],
              ],
            },
          },
          {
            heading: 'What Happens When Code Hits an Uncaught Exception',
            body: [
              'When Python hits a runtime error—say, trying to open a missing file (`myfile.txt`), hitting a `raise` statement, or connecting to a stopped MySQL daemon (`InterfaceError`)—it triggers a controlled crash called a runtime exception and prints a traceback.',
              'Consider these three innocent lines: `with open(\'myfile.txt\') as fh: file_data = fh.read(); print(file_data)`. If `myfile.txt` isn’t there, Python halts with `FileNotFoundError`. Let’s learn how to catch that crash before your user ever sees it!',
            ],
            codeBlocks: [
              {
                title: 'vsearch4web.py Audit Highlights (Issues #1–#4)',
                language: 'python',
                code: `from time import sleep

def log_request(req: 'flask_request', res: str) -> None:
    # Issue #3: External DB I/O might stall (simulated with sleep(15))
    # Issue #4: Or fail mid-call (simulated with raise)
    with UseDatabase(app.config['dbconfig']) as cursor:
        _SQL = """insert into log
                  (phrase, letters, ip, browser_string, results)
                  values (%s, %s, %s, %s, %s)"""
        # Issue #2: Parameterized tuple guards against SQL injection!
        cursor.execute(_SQL, (req.form['phrase'],
                              req.form['letters'],
                              req.remote_addr,
                              req.user_agent.browser,
                              res, ))`,
                explanation:
                  'Notice how DB-API parameterized queries keep SQL values separate from the SQL statement itself—so malicious SQL typed into the form is harmlessly logged as plain text.',
              },
            ],
            callout: {
              type: 'brain-tip',
              title: 'How to Read an Ugly Traceback',
              text: 'Despite looking intimidating, tracebacks tell you exactly what broke and where. Always read the bottom line first (the exception class like `FileNotFoundError` or `InterfaceError`), then check the file and line number right above it.',
            },
          },
        ],
        dumbQuestions: [
          {
            q: 'Wait—we didn’t write any special security code for SQLi or XSS, so why did those simulated attacks fail?',
            a: 'It was a "happy accident" of good library design! Jinja2 automatically escapes HTML/JavaScript strings before rendering templates (blocking XSS), and MySQL Connector’s parameterized queries treat user input strictly as data rather than executable SQL (blocking SQLi).',
          },
          {
            q: 'Why would anyone type `raise` in their own code if we’re trying to avoid crashes?',
            a: 'You can use `raise` during testing to simulate failures on demand—and in modules like `DBcm.py`, you use `raise` to translate low-level driver errors into clean custom exceptions!',
          },
        ],
        exercise: {
          prompt:
            'In `vsearch4web.py`, which two mechanisms protect your app from SQL Injection (SQLi) and Cross-Site Scripting (XSS) by default?',
          options: [
            '@check_logged_in and app.secret_key',
            'DB-API parameterized queries and Jinja2 template auto-escaping',
            'Flask sessions and UseDatabase.__exit__',
            'try/except and sys.exc_info()',
          ],
          answer: 'DB-API parameterized queries and Jinja2 template auto-escaping',
          explanation:
            'DB-API placeholders (`%s` with a parameter tuple) neutralize SQL injection, while Jinja2 escapes HTML tags like `<script>` so browsers treat them as plain text.',
        },
        toolbox: [
          'Production failure audit (DB, network, disk, I/O)',
          'SQL Injection defense (DB-API parameterized SQL)',
          'XSS defense (Jinja2 auto-escaping)',
          'Traceback anatomy (exception type + line number)',
          'Simulating delays (sleep) and failures (raise)',
        ],
      },
      {
        id: 'py-ch11-try-except',
        title: 'Catching Errors with try/except & sys.exc_info()',
        subtitle: 'From FileNotFoundError and PermissionError to inspecting live exception tuples',
        readTimeMinutes: 10,
        pdfPages: 'Book pp. 424–431 (PDF pp. 464–471)',
        storyHook:
          'Catching a runtime exception is only half the battle—you also have to decide what your program should do next! Let’s wrap risky file I/O in `try`/`except`, stack specific handlers, and peek inside Python’s active exception state.',
        sections: [
          {
            heading: 'try Once, except Many Times',
            body: [
              'Put code that might fail inside a `try:` suite. If everything succeeds, Python skips all `except:` suites. If an exception is raised, the `try` block halts immediately and jumps to the matching `except` suite.',
              'One `try` can have multiple `except` suites: for example, handling `FileNotFoundError` when a file is missing, `PermissionError` when read permissions are denied, and a catch-all `except Exception as err:` when something totally unexpected happens (like `myfile.txt` actually being a directory -> `IsADirectoryError`!).',
            ],
            codeBlocks: [
              {
                title: 'try_example.py — Specific Handlers + Catch-All',
                language: 'python',
                runnable: true,
                code: `try:
    with open('myfile.txt') as fh:
        file_data = fh.read()
    print(file_data)
except FileNotFoundError:
    print('The data file is missing.')
except PermissionError:
    print('This is not allowed.')
except Exception as err:
    print('Some other error occurred:', str(err))`,
                expectedOutput: 'The data file is missing.',
                explanation:
                  'Because `myfile.txt` doesn’t exist in the sandbox, `open()` raises `FileNotFoundError`, which is caught gracefully—no traceback crash!',
              },
            ],
            callout: {
              type: 'watch-out',
              title: 'Never Write a Bare "except: pass"',
              text: 'It is tempting to silence every error with `except:\n    pass`. Please don’t! Swallowing exceptions blindly hides bugs and leaves you clueless when things break. At minimum, log or print the error.',
            },
          },
          {
            heading: 'Peeking Under the Hood with sys.exc_info()',
            body: [
              'If you write a bare `except:` without naming the exception, you hide what actually broke. Python’s `sys.exc_info()` function lets you inspect the live exception as a 3-value tuple: `(exception_type, exception_value, traceback_object)`. Outside an exception handler, it returns `(None, None, None)`.',
            ],
            codeBlocks: [
              {
                title: 'Inspecting sys.exc_info() on ZeroDivisionError',
                language: 'python',
                runnable: true,
                code: `import sys

try:
    1 / 0
except:
    err = sys.exc_info()
    print('Type:', err[0])
    print('Value:', err[1])
    print('Traceback present?', err[2] is not None)`,
                expectedOutput: `Type: <class 'ZeroDivisionError'>
Value: division by zero
Traceback present? True`,
                explanation:
                  '`sys.exc_info()` gives you the exact class, message value, and traceback object—the exact same 3 pieces of information Python later passes into a context manager’s `__exit__` method!',
              },
            ],
          },
          {
            heading: 'Python’s Exception Hierarchy & except Exception as err',
            body: [
              'Importing `sys` and unpacking a 3-tuple just to read an error message feels like extra work. That’s why Python organizes all built-in runtime errors into an inheritance hierarchy rooted at `Exception` (e.g., `ZeroDivisionError` and `OverflowError` inherit from `ArithmeticError`; `FileNotFoundError`, `PermissionError`, and `IsADirectoryError` inherit from `OSError`).',
              'Using `except Exception as err:` acts as a smart catch-all that avoids bare `except:` while binding the live exception object to `err` so you can report `str(err)`.',
            ],
            codeBlocks: [
              {
                title: 'Catching Hierarchy Parent Classes vs. Exception as err',
                language: 'python',
                runnable: true,
                code: `for divisor in (2, 0, 'bad'):
    try:
        result = 10 / divisor
        print(f'10 / {divisor} = {result}')
    except ArithmeticError as err:
        print('Caught via ArithmeticError:', err)
    except Exception as err:
        print('Caught via catch-all Exception:', type(err).__name__, '->', err)`,
                expectedOutput: `10 / 2 = 5.0
Caught via ArithmeticError: division by zero
Caught via catch-all Exception: TypeError -> unsupported operand type(s) for /: 'int' and 'str'`,
                explanation:
                  '`ZeroDivisionError` matches `ArithmeticError`, whereas `TypeError` falls through to the broader `Exception as err` handler.',
              },
            ],
          },
        ],
        dumbQuestions: [
          {
            q: 'Doesn’t wrapping 3 lines of code in 7 lines of `try/except` make my program harder to read?',
            a: 'At first, yes! With practice, your brain learns to scan the `try` suite first to see the happy-path logic, then skim the `except` suites only when checking how errors are handled.',
          },
          {
            q: 'Why put specific `except` clauses before `except Exception as err:`?',
            a: 'Python checks `except` clauses from top to bottom and stops at the first match. If `except Exception` came first, it would swallow `FileNotFoundError` and `PermissionError` before their specific handlers ever got a chance to run!',
          },
        ],
        exercise: {
          prompt: 'Inside an active `except` block, what does `sys.exc_info()` return?',
          options: [
            'A single string containing the formatted traceback.',
            'A 3-tuple: (exception type, exception value, traceback object).',
            'A dictionary mapping line numbers to variable values.',
            'The integer HTTP error code.',
          ],
          answer: 'A 3-tuple: (exception type, exception value, traceback object).',
          explanation:
            '`sys.exc_info()` returns `(exc_type, exc_value, exc_traceback)` for the exception currently being handled (or `(None, None, None)` if none is active).',
        },
        toolbox: [
          'try / except suites for controlled recovery',
          'Multiple specific except blocks ordered before catch-all',
          'sys.exc_info() -> (type, value, traceback)',
          'Exception inheritance hierarchy (ArithmeticError, OSError, Exception)',
          'except Exception as err: instead of bare except:',
        ],
      },
      {
        id: 'py-ch11-specific-vs-catchall',
        title: 'Specific vs. Catch-All Handlers & Avoiding Tight Coupling',
        subtitle: 'Silencing non-critical logging errors while keeping MySQL out of your webapp',
        readTimeMinutes: 9,
        pdfPages: 'Book pp. 433–442 (PDF pp. 473–482)',
        storyHook:
          'Now let’s apply `try/except` back inside `vsearch4web.py`. Search users don’t care if our backend log database hiccups, so `do_search` should absorb logging failures silently for the user while still alerting the admin. Meanwhile, `/viewlog` reveals a sneaky architectural trap!',
        sections: [
          {
            heading: 'Silently Handling log_request Errors in do_search',
            body: [
              'When a visitor submits `/search4`, all they want is their `search4letters` results page. Wrapping `log_request(request, results)` inside `try / except Exception as err: print(\'***** Logging failed with this error:\', str(err))` keeps the user’s HTTP `200` results flowing smoothly even if MySQL is offline (`2003 Connection refused`), the password is wrong (`1045 Access denied`), or the `log` table is missing (`1146`).',
              'Meanwhile, the server terminal prints the exact `***** Logging failed...` message so you—the developer—still know something went wrong.',
            ],
            codeBlocks: [
              {
                title: 'vsearch4web.py — Protecting log_request Without Breaking Search',
                language: 'python',
                code: `@app.route('/search4', methods=['POST'])
def do_search() -> 'html':
    phrase = request.form['phrase']
    letters = request.form['letters']
    title = 'Here are your results:'
    results = str(search4letters(phrase, letters))
    try:
        log_request(request, results)
    except Exception as err:
        print('***** Logging failed with this error:', str(err))
    return render_template('results.html',
                           the_title=title,
                           the_phrase=phrase,
                           the_letters=letters,
                           the_results=results,)`,
                explanation:
                  'Handling `log_request` errors "silently" means silent **to the end user**—the admin console still gets a clear diagnostic line.',
              },
            ],
          },
          {
            heading: 'Protecting view_the_log & Avoiding Tight Database Coupling',
            body: [
              'Unlike `log_request`, `vsearch4web.py` never calls `view_the_log()` directly—Flask invokes it for `/viewlog`. That means we have to place the `try/except` **inside** `view_the_log` around `with UseDatabase(...)`.',
              'Watch out for a tempting mistake here: if you write `import mysql.connector` at the top of `vsearch4web.py` and add `except mysql.connector.errors.InterfaceError as err:`, your webapp is now tightly coupled to MySQL! Why did we build `DBcm.py` in Chapter 9 if `vsearch4web.py` still has to import `mysql.connector`?',
            ],
            codeBlocks: [
              {
                title: 'Anti-Pattern: Tightly Coupled MySQL Exception in vsearch4web.py',
                language: 'python',
                code: `import mysql.connector  # <-- TIGHT COUPLING! Breaks DBcm abstraction!

@app.route('/viewlog')
@check_logged_in
def view_the_log() -> 'html':
    try:
        with UseDatabase(app.config['dbconfig']) as cursor:
            ...
    except mysql.connector.errors.InterfaceError as err:
        print('Is your database switched on? Error:', str(err))
    except Exception as err:
        print('Something went wrong:', str(err))
    return 'Error'`,
                explanation:
                  'If you ever swap MySQL for PostgreSQL or SQLite, every route referencing `mysql.connector.errors.InterfaceError` breaks. Keep vendor imports strictly inside `DBcm.py`!',
              },
            ],
            callout: {
              type: 'cloud-bridge',
              title: 'Clean Architectural Boundaries',
              text: 'In production Python services, your database adapter module (`DBcm.py`) should catch driver-specific exceptions (`mysql.connector`, `psycopg2`, `sqlite3`) and raise generic domain exceptions—so migrating databases only touches one file.',
            },
          },
        ],
        dumbQuestions: [
          {
            q: 'Isn’t handling `log_request` errors "silently" the same as ignoring them?',
            a: 'Not at all! Ignoring means `except: pass` where nobody ever learns it broke. Here, "silently" means your web user isn’t bothered with an ugly crash page—while your `print` (or logger) alerts the operator in the server logs.',
          },
          {
            q: 'Why can’t I wrap the call to `view_the_log()` in `try/except` like we did with `log_request()`?',
            a: 'Because Flask’s router calls `view_the_log()` on your behalf when someone visits `/viewlog`—you don’t call it yourself, so the `try/except` has to live inside `view_the_log()`’s own suite.',
          },
        ],
        exercise: {
          prompt:
            'Why should `vsearch4web.py` NOT import `mysql.connector` to catch `mysql.connector.errors.InterfaceError` directly?',
          options: [
            'Python forbids importing the same module in two files.',
            'It tightly couples your webapp to MySQL, defeating DBcm’s database-agnostic abstraction.',
            'InterfaceError is not a subclass of Exception.',
            'Flask only allows imports from flask and functools.',
          ],
          answer:
            'It tightly couples your webapp to MySQL, defeating DBcm’s database-agnostic abstraction.',
          explanation:
            'Keeping MySQL imports inside `DBcm.py` means switching to PostgreSQL later requires updating only `DBcm.py`, not `vsearch4web.py`.',
        },
        toolbox: [
          'Graceful degradation in do_search (user gets results, admin sees log)',
          'Protecting Flask route internals (try/except inside view_the_log)',
          'Avoiding tight vendor coupling in app code',
          'Isolating driver-specific exceptions inside DBcm.py',
        ],
      },
      {
        id: 'py-ch11-custom-dbcm-exceptions',
        title: 'Custom Exceptions in DBcm.py: ConnectionError, CredentialsError & SQLError',
        subtitle: 'Translating vendor errors inside __enter__ and __exit__',
        readTimeMinutes: 12,
        pdfPages: 'Book pp. 443–459 (PDF pp. 483–499)',
        storyHook:
          'Remember the three mysterious parameters on `UseDatabase.__exit__(self, exc_type, exc_value, exc_trace)` from Chapter 9? They’re the exact 3-tuple values you just saw from `sys.exc_info()`! Let’s use them—plus three custom exception classes—to make `DBcm.py` completely database-agnostic and bulletproof.',
        sections: [
          {
            heading: 'Defining Custom Exception Classes',
            body: [
              'Creating your own exception class takes two lines: choose a clear name and inherit from Python’s built-in `Exception` class with `pass` as the body. Even though the body looks "empty," inheriting from `Exception` gives your class everything needed for `raise` and `try/except`!',
            ],
            codeBlocks: [
              {
                title: 'Creating & Raising a Custom Exception',
                language: 'python',
                runnable: true,
                code: `class ConnectionError(Exception):
    pass

try:
    raise ConnectionError('Cannot connect... is it time to panic?')
except ConnectionError as err:
    print('Got:', str(err))`,
                expectedOutput: 'Got: Cannot connect... is it time to panic?',
                explanation:
                  'Inheriting from `Exception` lets you `raise` your custom error with a message and catch it cleanly by class name.',
              },
            ],
            callout: {
              type: 'watch-out',
              title: 'Shadowing Built-In ConnectionError',
              text: 'Python 3 also has a built-in `ConnectionError` (under `OSError`). Defining `class ConnectionError(Exception): pass` inside `DBcm.py` keeps it scoped to `DBcm`, though in brand-new projects using a distinct name like `DBConnectionError` avoids shadowing Python’s built-in.',
            },
          },
          {
            heading: 'Catching __enter__ Failures vs. __exit__ Failures (Code Order Matters!)',
            body: [
              'Three distinct things go wrong when using `UseDatabase`: (1) the database server is down (`InterfaceError` in `__enter__` -> raise `ConnectionError`), (2) the username/password is wrong (`ProgrammingError` in `__enter__` -> raise `CredentialsError`), or (3) the SQL query inside the `with` suite has a bug (`ProgrammingError` inside `with` -> sent to `__exit__` -> raise `SQLError`).',
              'Wait—notice how `__enter__` and `__exit__` behave very differently! If `__enter__` raises an exception, Python cancels `__exit__` automatically (because the connection was never opened). If an exception happens **inside** the `with` suite, Python jumps into `__exit__(self, exc_type, exc_value, exc_traceback)`.',
              'CRITICAL RULE: Put your `if exc_type is ...:` checks AFTER `self.conn.commit()`, `self.cursor.close()`, and `self.conn.close()` in `__exit__`! If you raise `SQLError` before closing the cursor and connection, cleanup never runs!',
            ],
            codeBlocks: [
              {
                title: 'DBcm.py (Exception-Savvy) & Updated view_the_log()',
                language: 'python',
                code: `# --- DBcm.py ---
import mysql.connector


class ConnectionError(Exception):
    pass


class CredentialsError(Exception):
    pass


class SQLError(Exception):
    pass


class UseDatabase:
    def __init__(self, config: dict) -> None:
        self.configuration = config

    def __enter__(self) -> 'cursor':
        try:
            self.conn = mysql.connector.connect(**self.configuration)
            self.cursor = self.conn.cursor()
            return self.cursor
        except mysql.connector.errors.InterfaceError as err:
            raise ConnectionError(err)
        except mysql.connector.errors.ProgrammingError as err:
            raise CredentialsError(err)

    def __exit__(self, exc_type, exc_value, exc_traceback) -> None:
        self.conn.commit()
        self.cursor.close()
        self.conn.close()
        if exc_type is mysql.connector.errors.ProgrammingError:
            raise SQLError(exc_value)
        elif exc_type:
            raise exc_type(exc_value)


# --- vsearch4web.py ---
from DBcm import UseDatabase, ConnectionError, CredentialsError, SQLError

@app.route('/viewlog')
@check_logged_in
def view_the_log() -> 'html':
    try:
        with UseDatabase(app.config['dbconfig']) as cursor:
            _SQL = """select phrase, letters, ip, browser_string, results
                      from log"""
            cursor.execute(_SQL)
            contents = cursor.fetchall()
        titles = ('Phrase', 'Letters', 'Remote_addr', 'User_agent', 'Results')
        return render_template('viewlog.html',
                               the_title='View Log',
                               the_row_titles=titles,
                               the_data=contents,)
    except ConnectionError as err:
        print('Is your database switched on? Error:', str(err))
    except CredentialsError as err:
        print('User-id/Password issues. Error:', str(err))
    except SQLError as err:
        print('Is your query correct? Error:', str(err))
    except Exception as err:
        print('Something went wrong:', str(err))
    return 'Error'`,
                explanation:
                  'Look how `DBcm.py` turns a single generic MySQL `ProgrammingError` into two meaningful domain errors: `CredentialsError` (during `__enter__`) vs. `SQLError` (during `__exit__`).',
              },
              {
                title: 'Runnable Simulation: DBcm __enter__ / __exit__ Exception Flow',
                language: 'python',
                runnable: true,
                code: `class DBConnectionError(Exception):
    pass

class CredentialsError(Exception):
    pass

class SQLError(Exception):
    pass

class MockDatabase:
    def __init__(self, mode: str) -> None:
        self.mode = mode

    def __enter__(self):
        if self.mode == 'down':
            raise DBConnectionError('2003: Cannot connect to MySQL server')
        if self.mode == 'bad_auth':
            raise CredentialsError('1045: Access denied for user')
        return self

    def execute(self, sql: str) -> None:
        if 'logwrong' in sql:
            raise SyntaxError("1146: Table 'vsearchlogdb.logwrong' doesn't exist")

    def __exit__(self, exc_type, exc_value, exc_traceback) -> None:
        print('  [__exit__] commit + close connection cleanly')
        if exc_type is SyntaxError:
            raise SQLError(exc_value)
        elif exc_type:
            raise exc_type(exc_value)

for scenario, sql in [('down', 'select 1'), ('bad_auth', 'select 1'), ('bad_sql', 'select * from logwrong')]:
    try:
        with MockDatabase(scenario) as cursor:
            cursor.execute(sql)
    except DBConnectionError as err:
        print('Is your database switched on? Error:', err)
    except CredentialsError as err:
        print('User-id/Password issues. Error:', err)
    except SQLError as err:
        print('Is your query correct? Error:', err)`,
                expectedOutput: `Is your database switched on? Error: 2003: Cannot connect to MySQL server
User-id/Password issues. Error: 1045: Access denied for user
  [__exit__] commit + close connection cleanly
Is your query correct? Error: 1146: Table 'vsearchlogdb.logwrong' doesn't exist`,
                explanation:
                  'Watch the output: `__exit__` is skipped when `__enter__` fails (`down` / `bad_auth`), but runs its cleanup BEFORE raising `SQLError` when the query fails inside `with`!',
              },
            ],
          },
        ],
        dumbQuestions: [
          {
            q: 'Why does positioning the `if exc_type is ...` check at the END of `__exit__` matter so much?',
            a: 'Because `__exit__`’s primary job is guaranteeing cleanup (`commit()`, `cursor.close()`, `conn.close()`). If your `if` block raises `SQLError` **before** those three lines, your database cursor and connection get leaked open!',
          },
          {
            q: 'How can MySQL’s single `ProgrammingError` become both `CredentialsError` and `SQLError`?',
            a: 'Timing! When `mysql.connector.connect(...)` raises `ProgrammingError` inside `__enter__`, the login failed (`CredentialsError`). When a `ProgrammingError` arrives in `__exit__` after connecting, the SQL query itself failed (`SQLError`).',
          },
        ],
        exercise: {
          prompt:
            'In `UseDatabase.__exit__(self, exc_type, exc_value, exc_traceback)`, what happens if `if exc_type is mysql.connector.errors.ProgrammingError: raise SQLError(exc_value)` is placed BEFORE `self.cursor.close()` and `self.conn.close()`?',
          options: [
            'Nothing changes; Python still closes the connection automatically.',
            'SQLError is raised immediately, skipping commit(), cursor.close(), and conn.close().',
            'Python converts SQLError into ConnectionError.',
            '__enter__ runs a second time.',
          ],
          answer: 'SQLError is raised immediately, skipping commit(), cursor.close(), and conn.close().',
          explanation:
            'Raising inside `__exit__` exits the method right away, bypassing any lines below it. Always finish cleanup first, then inspect and raise `exc_type`!',
        },
        toolbox: [
          'class CustomError(Exception): pass',
          'ConnectionError, CredentialsError, SQLError in DBcm.py',
          '__enter__ skipping __exit__ when connection fails',
          '__exit__(self, exc_type, exc_value, exc_traceback) cleanup-first ordering',
          'elif exc_type: raise exc_type(exc_value) for unexpected errors',
        ],
      },
    ],
  },
  {
    id: 'py-ch11-75',
    track: 'python',
    numberLabel: 'Chapter 11¾',
    title: 'A Little Bit of Threading: Dealing with Waiting',
    tagline:
      'Stop making users wait 15 seconds for background database writes—run slow tasks concurrently with Thread.',
    summary:
      'Solve Chapter 11’s slow-I/O hazard by distinguishing non-blocking INSERTs from blocking SELECTs, launching background work with threading.Thread, and preserving Flask HTTP request data across threads with @copy_current_request_context.',
    topics: [
      {
        id: 'py-ch11-75-blocking-vs-nonblocking',
        title: 'Write Wait vs. Read Wait: Blocking INSERTs vs. SELECTs',
        subtitle: 'Why log_request can run later while view_the_log must wait',
        readTimeMinutes: 7,
        pdfPages: 'Book pp. 461–464 (PDF pp. 501–504)',
        storyHook:
          'Remember Issue #3 from Chapter 11—when we dropped `sleep(15)` into `log_request`, clicking "Do it!" left the browser spinning for 15 excruciating seconds? Before reaching for concurrency, let’s ask a crucial question: is waiting on an SQL write the same as waiting on an SQL read?',
        sections: [
          {
            heading: 'What Makes Code "Blocking"?',
            body: [
              'Code that pauses execution while waiting on an external resource (disk, database, network API) is called blocking code. If a background job takes 30 seconds and nobody is watching, fine—but if a web user stares at a loading spinner for 15 seconds, they assume your site crashed and leave.',
              'Look at the two SQL queries in `vsearch4web.py`: `log_request` executes an `INSERT` as its very last action and returns `None`. `view_the_log` executes a `SELECT` and immediately passes `contents = cursor.fetchall()` to `render_template(\'viewlog.html\', ...)`.',
            ],
            tablePreview: {
              title: 'Why INSERT and SELECT Have Totally Different Wait Rules',
              columns: ['Function', 'SQL Operation', 'Does Caller Use Result?', 'Can It Run Concurrently?'],
              rows: [
                [
                  'log_request()',
                  'INSERT into log ...',
                  'No—returns None; search users don’t wait on logging',
                  'Yes! Fire in background thread',
                ],
                [
                  'view_the_log()',
                  'SELECT ... from log',
                  'Yes—needs contents for viewlog.html immediately',
                  'No—must block until data arrives',
                ],
              ],
            },
            callout: {
              type: 'cloud-bridge',
              title: 'Write Path vs. Read Path in Real Systems',
              text: 'Decoupling slow writes (audit logs, emails, analytics events) onto background threads or message queues keeps user-facing latency tiny, while slow reads typically need caching or database indexing instead.',
            },
          },
        ],
        dumbQuestions: [
          {
            q: 'Wait—so threads won’t help speed up a slow `SELECT` in `view_the_log`?',
            a: 'Not here! `view_the_log` literally cannot render `viewlog.html` until `cursor.fetchall()` returns the rows, so it has to block and wait for the read to finish.',
          },
          {
            q: 'If `log_request` runs independently, we don’t care if it takes 5ms or 15 seconds?',
            a: 'Right! As long as the request eventually gets logged to the database, the search user gets their results right away and never feels the delay.',
          },
        ],
        exercise: {
          prompt:
            'In `vsearch4web.py`, why is `log_request` a great candidate for running concurrently in a background thread while `view_the_log` is NOT?',
          options: [
            'MySQL locks SELECT queries so threads cannot run them.',
            'do_search() ignores log_request()’s return value, whereas view_the_log() needs SELECT’s rows to render HTML.',
            'SQL INSERTs never fail, whereas SELECTs can raise SQLError.',
            'Flask only supports threads on POST routes.',
          ],
          answer:
            'do_search() ignores log_request()’s return value, whereas view_the_log() needs SELECT’s rows to render HTML.',
          explanation:
            '`log_request` has no return value needed by `do_search`—it just needs to happen eventually. `view_the_log` cannot build its template until the database rows arrive.',
        },
        toolbox: [
          'Blocking vs. non-blocking code',
          'Write-after-response concurrency for SQL INSERTs',
          'Mandatory blocking for data-dependent SQL SELECTs',
        ],
      },
      {
        id: 'py-ch11-75-threading-thread',
        title: 'Scheduling Concurrent Work with threading.Thread',
        subtitle: 'Creating and starting background threads without blocking the caller',
        readTimeMinutes: 8,
        pdfPages: 'Book pp. 465–468 (PDF pp. 505–508)',
        storyHook:
          'Python’s standard library ships with `threading`—a high-level interface to your OS’s threads. Instead of calling a slow 30-second function directly and freezing your program, you hand it to a `Thread` object and tell it to `.start()`!',
        sections: [
          {
            heading: 'Preparing and Starting a Thread Object',
            body: [
              'Import `Thread` via `from threading import Thread`. Turning a blocking call like `execute_slowly(glacial, plodding, leaden)` into a concurrent background task takes two lines:',
              'First, instantiate `t = Thread(target=execute_slowly, args=(glacial, plodding, leaden))`. Nothing runs yet—that just schedules the target function object and its tuple of arguments. Second, call `t.start()`, which hands the task off to the OS thread scheduler and returns control to your code immediately!',
            ],
            codeBlocks: [
              {
                title: 'Blocking Call vs. Concurrent Thread in do_search()',
                language: 'python',
                code: `from threading import Thread

# Normal blocking call (waits 30s):
# execute_slowly(glacial, plodding, leaden)

# Concurrent Thread version (returns immediately):
t = Thread(target=execute_slowly, args=(glacial, plodding, leaden))
t.start()

# Applying the pattern inside vsearch4web.py's do_search():
@app.route('/search4', methods=['POST'])
def do_search() -> 'html':
    phrase = request.form['phrase']
    letters = request.form['letters']
    title = 'Here are your results:'
    results = str(search4letters(phrase, letters))
    try:
        t = Thread(target=log_request, args=(request, results))
        t.start()
    except Exception as err:
        print('***** Logging failed with this error:', str(err))
    return render_template('results.html',
                           the_title=title,
                           the_phrase=phrase,
                           the_letters=letters,
                           the_results=results,)`,
                explanation:
                  'Pass the function object `target=log_request` WITHOUT parentheses, supply arguments as a tuple in `args=(request, results)`, and call `t.start()` to launch it concurrently.',
              },
            ],
            callout: {
              type: 'watch-out',
              title: 'No Parentheses on target= & Trailing Comma for 1-Arg Tuples',
              text: 'Writing `Thread(target=log_request(request, results))` runs `log_request` synchronously BEFORE `Thread` is even created! Pass `target=log_request` without `()`, and if you only have one argument in `args`, remember the tuple trailing comma: `args=(single_arg,)`.',
            },
          },
        ],
        dumbQuestions: [
          {
            q: 'Does `t = Thread(target=log_request, args=(request, results))` start running `log_request` immediately?',
            a: 'No! Creating the `Thread` object only configures it. Execution begins only when you call `t.start()`.',
          },
          {
            q: 'Why can’t we run `threading.Thread` inside an in-browser Python sandbox?',
            a: 'Web browsers running WebAssembly (like Pyodide) are single-threaded unless special cross-origin thread pools are enabled—so `threading.Thread.start()` only launches real OS threads on desktop/server Python!',
          },
        ],
        exercise: {
          prompt:
            'Which line correctly schedules `log_request(request, results)` to run on a new background thread?',
          options: [
            't = Thread(target=log_request(request, results)); t.start()',
            't = Thread(target=log_request, args=(request, results)); t.start()',
            't = Thread(log_request, request, results); t.run()',
            'Thread.start(log_request, (request, results))',
          ],
          answer: 't = Thread(target=log_request, args=(request, results)); t.start()',
          explanation:
            '`Thread` expects `target=<function object>` (no parentheses) and `args=<tuple of arguments>`, followed by `t.start()`.',
        },
        toolbox: [
          'from threading import Thread',
          'Thread(target=func, args=(...))',
          't.start() to run concurrently without blocking',
        ],
      },
      {
        id: 'py-ch11-75-flask-request-context',
        title: 'Fixing Flask Threads with @copy_current_request_context',
        subtitle: 'Solving RuntimeError: Working outside of request context',
        readTimeMinutes: 10,
        pdfPages: 'Book pp. 469–476 (PDF pp. 509–516)',
        storyHook:
          'You fire up `vsearch4web.py`, submit a search, and—BAM!—results appear instantaneously instead of waiting 15 seconds! You’re reaching to pat yourself on the back when, 15 seconds later, your terminal explodes with `RuntimeError: Working outside of request context`! What on earth just died?!',
        sections: [
          {
            heading: 'Why the Background Thread Crashed 15 Seconds Later',
            body: [
              'Trace the timeline! The instant `do_search()` executes `t.start()`, `do_search()` keeps going, renders `results.html` in a blink, and returns the HTTP response to the browser.',
              'The moment `do_search()` finishes, Flask cleans up and destroys the active HTTP request context. Fifteen seconds later, `log_request` wakes up from `sleep(15)` inside its thread and tries to read `req.form[\'phrase\']`—only to discover the HTTP request context is already gone! Flask throws `RuntimeError: Working outside of request context`.',
            ],
          },
          {
            heading: 'Nesting log_request & Applying @copy_current_request_context',
            body: [
              'Thankfully, you don’t have to rewrite `log_request`! Flask ships with a decorator specifically for this problem: `from flask import copy_current_request_context`. It snapshots the active HTTP request context so the thread can still read `req.form`, `req.remote_addr`, and `req.user_agent` after `do_search` returns.',
              'There is just one rule to use `@copy_current_request_context`: the decorated function MUST be nested inside the view function (`do_search`) that handles the HTTP request!',
            ],
            codeBlocks: [
              {
                title: 'vsearch4web.py — Final Non-Blocking Threaded Version',
                language: 'python',
                code: `from flask import Flask, render_template, request, escape, session
from flask import copy_current_request_context
from vsearch import search4letters

from DBcm import UseDatabase, ConnectionError, CredentialsError, SQLError
from checker import check_logged_in

from threading import Thread
from time import sleep

app = Flask(__name__)


@app.route('/search4', methods=['POST'])
def do_search() -> 'html':

    @copy_current_request_context
    def log_request(req: 'flask_request', res: str) -> None:
        sleep(15)  # Simulated slow DB write — no longer blocks user!
        with UseDatabase(app.config['dbconfig']) as cursor:
            _SQL = """insert into log
                    (phrase, letters, ip, browser_string, results)
                    values
                    (%s, %s, %s, %s, %s)"""
            cursor.execute(_SQL, (req.form['phrase'],
                                  req.form['letters'],
                                  req.remote_addr,
                                  req.user_agent.browser,
                                  res, ))

    phrase = request.form['phrase']
    letters = request.form['letters']
    title = 'Here are your results:'
    results = str(search4letters(phrase, letters))
    try:
        t = Thread(target=log_request, args=(request, results))
        t.start()
    except Exception as err:
        print('***** Logging failed with this error:', str(err))
    return render_template('results.html',
                           the_title=title,
                           the_phrase=phrase,
                           the_letters=letters,
                           the_results=results,)`,
                explanation:
                  'Nesting `log_request` inside `do_search` and decorating it with `@copy_current_request_context` eliminates the `RuntimeError` completely—your user gets instant results AND the database logs the entry 15 seconds later!',
              },
            ],
            callout: {
              type: 'watch-out',
              title: 'Two Concurrency Warnings Before You Go Thread-Wild',
              text: 'First, `try/except` in `do_search` finishes before the background thread sleeps, so any DB errors inside `log_request` should ALSO be guarded by `try/except` inside `log_request` itself! Second, don’t overuse threads—complex multi-threaded code quickly becomes a nightmare to debug.',
            },
          },
        ],
        dumbQuestions: [
          {
            q: 'Does it still make sense to keep `try/except` around `t.start()` in `do_search`?',
            a: 'Yes, though not for catching errors inside `log_request` (since `do_search` exits before the thread finishes!). It protects against the OS failing to spawn a thread—and you should also add `try/except` inside `log_request` for database errors.',
          },
          {
            q: 'Is there any downside to nesting `log_request` inside `do_search`?',
            a: 'Not here, because `do_search` was the only function calling `log_request`. If another route ever needed `log_request` too, you’d pull the shared logic out or pass plain strings (`phrase`, `letters`, `ip`, `browser`) instead of Flask’s `request` proxy!',
          },
        ],
        exercise: {
          prompt:
            'Why did `Thread(target=log_request, args=(request, results))` raise `RuntimeError: Working outside of request context` 15 seconds later?',
          options: [
            'Flask only allows one thread per Python program.',
            'do_search() returned and Flask tore down the active HTTP request context before the thread accessed req.form.',
            'sleep(15) deleted the request dictionary.',
            'MySQL Connector cannot run inside a Thread.',
          ],
          answer:
            'do_search() returned and Flask tore down the active HTTP request context before the thread accessed req.form.',
          explanation:
            'Once `do_search` sends the HTTP response, Flask reclaims the request context. Nesting `log_request` inside `do_search` with `@copy_current_request_context` copies that context safely into the thread.',
        },
        toolbox: [
          'Flask HTTP request context lifecycle',
          'RuntimeError: Working outside of request context',
          'from flask import copy_current_request_context',
          'Nesting threaded helpers inside route handlers',
          'Guarding exceptions inside background threads',
        ],
      },
    ],
  },
  {
    id: 'py-ch12',
    track: 'python',
    numberLabel: 'Chapter 12',
    title: 'Advanced Iteration: Looping Like Crazy',
    tagline:
      'Turn verbose for-loops into crisp, blazingly fast comprehensions and lazy yield generators.',
    summary:
      'Load Bahamas Buzzers flight schedules from buzzers.csv with csv.reader, csv.DictReader, and .strip().split(",") method chains; transform data into dictionaries of lists with list, dict, and set comprehensions; and stream values lazily with generator expressions and yield.',
    topics: [
      {
        id: 'py-ch12-csv-reading',
        title: 'Reading Flight Schedules from buzzers.csv',
        subtitle: 'Raw file reads vs. csv.reader vs. csv.DictReader',
        readTimeMinutes: 8,
        pdfPages: 'Book pp. 477–480 (PDF pp. 517–520)',
        storyHook:
          'Operating out of Nassau, Bahamas Buzzers generates tomorrow’s island-hopping schedule in `buzzers.csv`—24-hour departure times paired with SHOUTING UPPERCASE airport names. Let’s read that CSV three different ways, right inside the live Python sandbox!',
        sections: [
          {
            heading: 'Meet buzzers.csv & Raw File Reading',
            body: [
              'Every line in `buzzers.csv` holds two comma-separated strings: a 24-hour `TIME` and an uppercase `DESTINATION`. Calling `raw_data.read()` slurps the entire file as one raw string:',
            ],
            tablePreview: {
              title: 'Contents of buzzers.csv (Pre-Loaded in Sandbox)',
              columns: ['TIME', 'DESTINATION'],
              rows: [
                ['09:35', 'FREEPORT'],
                ['17:00', 'FREEPORT'],
                ['09:55', 'WEST END'],
                ['19:00', 'WEST END'],
                ['10:45', 'TREASURE CAY'],
                ['12:00', 'TREASURE CAY'],
                ['11:45', 'ROCK SOUND'],
                ['17:55', 'ROCK SOUND'],
              ],
            },
            codeBlocks: [
              {
                title: 'Slurping Raw CSV Text with open()',
                language: 'python',
                runnable: true,
                code: `with open('buzzers.csv') as raw_data:
    print(raw_data.read().strip())`,
                expectedOutput: `TIME,DESTINATION
09:35,FREEPORT
17:00,FREEPORT
09:55,WEST END
19:00,WEST END
10:45,TREASURE CAY
12:00,TREASURE CAY
11:45,ROCK SOUND
17:55,ROCK SOUND`,
                explanation:
                  'Reading the entire file as one giant string shows the data, but you can’t easily look up times or destinations yet.',
              },
            ],
          },
          {
            heading: 'csv.reader: One List per Line',
            body: [
              'Python’s standard library includes the `csv` module. Wrapping the open file in `csv.reader(data)` reads line by line and automatically splits each line into a two-item list of strings (including the header row `[\'TIME\', \'DESTINATION\']`!).',
            ],
            codeBlocks: [
              {
                title: 'Reading buzzers.csv as Lists with csv.reader',
                language: 'python',
                runnable: true,
                code: `import csv

with open('buzzers.csv') as data:
    for line in csv.reader(data):
        print(line)`,
                expectedOutput: `['TIME', 'DESTINATION']
['09:35', 'FREEPORT']
['17:00', 'FREEPORT']
['09:55', 'WEST END']
['19:00', 'WEST END']
['10:45', 'TREASURE CAY']
['12:00', 'TREASURE CAY']
['11:45', 'ROCK SOUND']
['17:55', 'ROCK SOUND']`,
                explanation:
                  'Notice that EVERY item produced by `csv.reader` is a string—even times or numbers—and the header row is returned as the first list.',
              },
            ],
          },
          {
            heading: 'csv.DictReader: One Dictionary per Row',
            body: [
              'Switch `csv.reader` to `csv.DictReader` and Python automatically consumes the header row (`TIME,DESTINATION`) as dictionary keys for every row that follows!',
            ],
            codeBlocks: [
              {
                title: 'Reading buzzers.csv as Dictionaries with csv.DictReader',
                language: 'python',
                runnable: true,
                code: `import csv

with open('buzzers.csv') as data:
    for line in csv.DictReader(data):
        print(line)`,
                expectedOutput: `{'TIME': '09:35', 'DESTINATION': 'FREEPORT'}
{'TIME': '17:00', 'DESTINATION': 'FREEPORT'}
{'TIME': '09:55', 'DESTINATION': 'WEST END'}
{'TIME': '19:00', 'DESTINATION': 'WEST END'}
{'TIME': '10:45', 'DESTINATION': 'TREASURE CAY'}
{'TIME': '12:00', 'DESTINATION': 'TREASURE CAY'}
{'TIME': '11:45', 'DESTINATION': 'ROCK SOUND'}
{'TIME': '17:55', 'DESTINATION': 'ROCK SOUND'}`,
                explanation:
                  '`DictReader` gives you clean per-row dictionaries without writing any manual header-skipping code.',
              },
            ],
            callout: {
              type: 'brain-tip',
              title: 'Why Not Stop at DictReader?',
              text: 'Bahamas Buzzers Head Office wants two big transformations: converting times/casing on a **copy** of the data while preserving the raw dictionary, AND flipping the shape into a single dictionary mapping each destination to a list of departure times. A custom loop makes that super clean!',
            },
          },
        ],
        dumbQuestions: [
          {
            q: 'Does `csv.reader` convert timestamps or numbers into Python `time`/`int` objects automatically?',
            a: 'Nope! Everything returned by `csv.reader` and `csv.DictReader` is a plain `str`. Converting `09:35` into a time object is up to your code (which we’ll do with `datetime.strptime` next!).',
          },
          {
            q: 'Where does `csv.DictReader` get the keys `\'TIME\'` and `\'DESTINATION\'`?',
            a: 'From the very first line of `buzzers.csv`! `DictReader` automatically reads the header row once and uses those column names as the dictionary keys for every subsequent row.',
          },
        ],
        exercise: {
          prompt:
            'How many iterations does `for line in csv.DictReader(data):` execute on `buzzers.csv` (which has 1 header line + 8 flight rows), and what type is `line`?',
          options: [
            '9 iterations; each line is a list',
            '8 iterations; each line is a dict',
            '8 iterations; each line is a list',
            '9 iterations; each line is a dict',
          ],
          answer: '8 iterations; each line is a dict',
          explanation:
            '`csv.DictReader` consumes the first line (`TIME,DESTINATION`) for dictionary keys, so the loop runs 8 times—once per data row—yielding a dictionary each time.',
        },
        toolbox: [
          'with open("buzzers.csv") as data:',
          'csv.reader(data) -> list of strings per line',
          'csv.DictReader(data) -> dict per row using CSV headers',
        ],
      },
      {
        id: 'py-ch12-method-chaining',
        title: 'Method Chaining & Wrangling Flight Data',
        subtitle: 'Why .strip().split(",") works, .split(",").strip() crashes, and AM/PM conversion',
        readTimeMinutes: 10,
        pdfPages: 'Book pp. 481–489 (PDF pp. 521–529)',
        storyHook:
          'Head Office wants a raw `flights` dictionary (`{\'09:35\': \'FREEPORT\', ...}`) kept untouched for their legacy departures board, plus a converted `flights2` copy with friendly `05:00PM` times and `Titlecase` destinations. Watch what happens when you chain string methods in the wrong order!',
        sections: [
          {
            heading: 'Method Chaining: .strip().split(",") vs. .split(",").strip()',
            body: [
              'To build a single `flights` dictionary manually, we call `ignore = data.readline()` to discard the header row, then loop over each remaining line. Every line ends with a trailing newline (`\\n`), so calling `line.split(\',\')` alone leaves `\'FREEPORT\\n\'`!',
              'Chaining `line.strip().split(\',\')` strips whitespace (` `, `\\t`, `\\n`, `\\r`) from both ends FIRST (returning a clean `str`), then splits on `,` into a 2-item `list` that unpacks straight into `k, v`. Flip the order to `line.split(\',\').strip()`, and Python crashes with `AttributeError` because `.split()` turned your `str` into a `list`—and lists have no `.strip()` method!',
            ],
            codeBlocks: [
              {
                title: 'Method Chaining Order & Tuple Unpacking on buzzers.csv',
                language: 'python',
                runnable: true,
                code: `import pprint

with open('buzzers.csv') as data:
    ignore = data.readline()
    flights = {}
    for line in data:
        k, v = line.strip().split(',')
        flights[k] = v

pprint.pprint(flights)

print('\\nWhat happens if you reverse the chain?')
try:
    sample = '09:35,FREEPORT\\n'
    sample.split(',').strip()
except AttributeError as err:
    print('AttributeError:', err)`,
                expectedOutput: `{'09:35': 'FREEPORT',
 '09:55': 'WEST END',
 '10:45': 'TREASURE CAY',
 '11:45': 'ROCK SOUND',
 '12:00': 'TREASURE CAY',
 '17:00': 'FREEPORT',
 '17:55': 'ROCK SOUND',
 '19:00': 'WEST END'}

What happens if you reverse the chain?
AttributeError: 'list' object has no attribute 'strip'`,
                explanation:
                  'Every method in a chain acts on the return type of the method before it: `str.strip()` -> `str` -> `.split(\',\')` -> `list`.',
              },
            ],
            callout: {
              type: 'watch-out',
              title: 'Always Check Intermediate Return Types in a Method Chain',
              text: 'Method chains like `line.strip().split(\',\')` are idiomatic Python, but order is NOT interchangeable: `str -> str -> list` works, while `str -> list -> ???` blows up with `AttributeError`.',
            },
          },
          {
            heading: 'Converting Times & Casing in do_convert.py (And Spotting a Pattern)',
            body: [
              'Converting `\'FREEPORT\'` to `\'Freeport\'` is easy with `.title()`. Converting `\'19:00\'` to `\'07:00PM\'` is even cleaner when you let Python’s `datetime` module parse and reformat it via a method chain: `datetime.strptime(time24, \'%H:%M\').strftime(\'%I:%M%p\')`.',
              'Run `do_convert.py` below—and look closely at the shape of BOTH loops in the script. Can you spot the pattern? Both start with an empty dictionary, loop over existing data, and insert transformed values into the new dictionary!',
            ],
            codeBlocks: [
              {
                title: 'do_convert.py — Converting Keys to AM/PM & Values to Titlecase',
                language: 'python',
                runnable: true,
                code: `from datetime import datetime
import pprint

def convert2ampm(time24: str) -> str:
    return datetime.strptime(time24, '%H:%M').strftime('%I:%M%p')

with open('buzzers.csv') as data:
    ignore = data.readline()
    flights = {}
    for line in data:
        k, v = line.strip().split(',')
        flights[k] = v

pprint.pprint(flights)
print()

flights2 = {}
for k, v in flights.items():
    flights2[convert2ampm(k)] = v.title()

pprint.pprint(flights2)`,
                expectedOutput: `{'09:35': 'FREEPORT',
 '09:55': 'WEST END',
 '10:45': 'TREASURE CAY',
 '11:45': 'ROCK SOUND',
 '12:00': 'TREASURE CAY',
 '17:00': 'FREEPORT',
 '17:55': 'ROCK SOUND',
 '19:00': 'WEST END'}

{'05:00PM': 'Freeport',
 '05:55PM': 'Rock Sound',
 '07:00PM': 'West End',
 '09:35AM': 'Freeport',
 '09:55AM': 'West End',
 '10:45AM': 'Treasure Cay',
 '11:45AM': 'Rock Sound',
 '12:00PM': 'Treasure Cay'}`,
                explanation:
                  'Notice how `flights` stays raw while `flights2` gets converted! Look at `05:00PM` coming before `09:35AM` in `pprint.pprint(flights2)`—`pprint` sorts keys alphabetically by default (`\'05\' < \'09\'`).',
              },
            ],
            callout: {
              type: 'brain-tip',
              title: 'Note on Python 3.5 vs. Modern Python Dict Order',
              text: 'When Head First Python 2e was written (Python 3.5), dictionaries did not preserve insertion order. Since Python 3.7+, standard dicts DO preserve insertion order—while `pprint.pprint()` still sorts keys alphabetically by default (`sort_dicts=True`).',
            },
          },
        ],
        dumbQuestions: [
          {
            q: 'Why did we assign the header line to `ignore = data.readline()` instead of leaving it out?',
            a: 'File objects remember their reading position! Calling `data.readline()` once consumes the first line (`TIME,DESTINATION`), so the `for line in data:` loop starts cleanly on the second line (`09:35,FREEPORT`).',
          },
          {
            q: 'How does `k, v = line.strip().split(\',\')` assign two variables at once?',
            a: 'Tuple unpacking! Whenever the right side produces a sequence of 2 items (like `[\'09:35\', \'FREEPORT\']`), a 2-variable target `k, v` on the left binds the first item to `k` and the second to `v`.',
          },
        ],
        exercise: {
          prompt:
            'Given `line = "17:55,ROCK SOUND\\n"`, what does `line.split(\',\').strip()` raise and why?',
          options: [
            'ValueError, because \\n cannot be split.',
            "AttributeError, because split(',') returns a list and lists have no .strip() method.",
            'TypeError, because split() requires two arguments.',
            'Nothing—it returns ["17:55", "ROCK SOUND"].',
          ],
          answer:
            "AttributeError, because split(',') returns a list and lists have no .strip() method.",
          explanation:
            'Always strip whitespace from the string first (`line.strip().split(\',\')`), then split the resulting string into a list.',
        },
        toolbox: [
          'Method chaining (str.strip().split(","))',
          'Header skipping with data.readline()',
          'Tuple unpacking (k, v = ...)',
          'datetime.strptime(t, "%H:%M").strftime("%I:%M%p")',
          'str.title() + pprint.pprint()',
        ],
      },
      {
        id: 'py-ch12-comprehensions',
        title: 'List, Dictionary & Set Comprehensions (+ Filters)',
        subtitle: 'Collapsing multi-line loops into fast, expressive one-liners',
        readTimeMinutes: 12,
        pdfPages: 'Book pp. 490–506 (PDF pp. 530–546)',
        storyHook:
          'Start with an empty container, write a `for` loop, append or assign transformed items inside. Sound familiar? Python’s designers saw programmers writing that exact 3-line pattern everywhere and gave it a blazingly fast one-line shorthand: comprehensions!',
        sections: [
          {
            heading: 'List Comprehensions (listcomps) & Practice Drills',
            body: [
              'Take `destinations = []`, `for dest in flights.values(): destinations.append(dest.title())`. Collapse it into `[dest.title() for dest in flights.values()]`: square brackets for the new list, transformation on the left, `for` clause on the right (no colon, no `.append()`!).',
              'Need to filter items? Tack `if condition` onto the end—no colon there either! Let’s run the book’s three classic drill loops (`evens`, `words`, `title`) right now:',
            ],
            codeBlocks: [
              {
                title: 'List Comprehension Drills (With & Without if Filters)',
                language: 'python',
                runnable: true,
                code: `data = [1, 2, 3, 4, 5, 6, 7, 8]
evens = [num for num in data if not num % 2]
print('evens:', evens)

mixed = [1, 'one', 2, 'two', 3, 'three', 4, 'four']
words = [item for item in mixed if isinstance(item, str)]
print('words:', words)

phrase_words = list('So long and thanks for all the fish'.split())
title = [word.title() for word in phrase_words]
print('title:', title)`,
                expectedOutput: `evens: [2, 4, 6, 8]
words: ['one', 'two', 'three', 'four']
title: ['So', 'Long', 'And', 'Thanks', 'For', 'All', 'The', 'Fish']`,
                explanation:
                  'Not only are listcomps shorter to type—CPython optimizes comprehensions to execute faster than equivalent `for` + `.append()` loops, and they work inside expressions where statements aren’t allowed!',
              },
            ],
          },
          {
            heading: 'Dictionary Comprehensions (dictcomps), Filters & Nested Dict-of-Lists',
            body: [
              'Wrap a comprehension in `{}` with a `key: value` colon on the left and you’ve got a dictcomp: `fts = {convert2ampm(k): v.title() for k, v in flights.items()}`. Add `if v == \'FREEPORT\'` at the end to filter rows—and remember Python lets you split expressions inside `{}` across multiple lines for readability!',
              'Now solve Bahamas Buzzers’ grand finale: flipping `fts` into `when`, mapping each unique destination (`set(fts.values())`) to its list of AM/PM flight times (`[k for k, v in fts.items() if v == dest]`). Combining an outer dictcomp with an inner listcomp builds the entire structure in one expression!',
            ],
            codeBlocks: [
              {
                title: 'buzzers.csv Dictcomps, Filters & Nested Dict-of-Lists (when)',
                language: 'python',
                runnable: true,
                code: `from datetime import datetime
import pprint

def convert2ampm(time24: str) -> str:
    return datetime.strptime(time24, '%H:%M').strftime('%I:%M%p')

with open('buzzers.csv') as data:
    ignore = data.readline()
    flights = {}
    for line in data:
        k, v = line.strip().split(',')
        flights[k] = v

fts = {convert2ampm(k): v.title() for k, v in flights.items()}
print('All converted flights (fts):')
pprint.pprint(fts)

just_freeport2 = {
    convert2ampm(k): v.title()
    for k, v in flights.items()
    if v == 'FREEPORT'
}
print('\\nFiltered (Freeport only):')
pprint.pprint(just_freeport2)

when = {
    dest: [k for k, v in fts.items() if v == dest]
    for dest in set(fts.values())
}
print('\\nDestination -> flight times (when):')
pprint.pprint(when)`,
                expectedOutput: `All converted flights (fts):
{'05:00PM': 'Freeport',
 '05:55PM': 'Rock Sound',
 '07:00PM': 'West End',
 '09:35AM': 'Freeport',
 '09:55AM': 'West End',
 '10:45AM': 'Treasure Cay',
 '11:45AM': 'Rock Sound',
 '12:00PM': 'Treasure Cay'}

Filtered (Freeport only):
{'05:00PM': 'Freeport', '09:35AM': 'Freeport'}

Destination -> flight times (when):
{'Freeport': ['09:35AM', '05:00PM'],
 'Rock Sound': ['11:45AM', '05:55PM'],
 'Treasure Cay': ['10:45AM', '12:00PM'],
 'West End': ['09:55AM', '07:00PM']}`,
                explanation:
                  'Look at `when`: the outer dictcomp loops over unique destinations from `set(fts.values())`, while the inner listcomp collects every matching time `k` for that destination!',
              },
            ],
          },
          {
            heading: 'Set Comprehensions (setcomps) & Spotting Comprehension Types',
            body: [
              'Want unique items in a `set` instead of a `list`? Use curly braces WITHOUT a colon: `{v for v in vowels if v in message}`! Notice the quick visual spotting rule across all bracket types:',
            ],
            codeBlocks: [
              {
                title: 'Set Comprehension (setcomp) vs. for-Loop',
                language: 'python',
                runnable: true,
                code: `vowels = {'a', 'e', 'i', 'o', 'u'}
message = "Don't forget to pack your towel."

found = set()
for v in vowels:
    if v in message:
        found.add(v)

found2 = {v for v in vowels if v in message}
print('Sorted found via loop:', sorted(found))
print('Sorted found2 via setcomp:', sorted(found2))
print('Equal?', found == found2)`,
                expectedOutput: `Sorted found via loop: ['a', 'e', 'o', 'u']
Sorted found2 via setcomp: ['a', 'e', 'o', 'u']
Equal? True`,
                explanation:
                  'Curly braces with NO colon (`:`) produce a `set`, automatically deduplicating results.',
              },
            ],
            tablePreview: {
              title: 'How to Spot Any Comprehension at a Glance',
              columns: ['Delimiters', 'Has Key:Value Colon?', 'What It Creates'],
              rows: [
                ['[ ... ]', 'No', 'List comprehension (listcomp)'],
                ['{ k: v ... }', 'Yes', 'Dictionary comprehension (dictcomp)'],
                ['{ v ... }', 'No', 'Set comprehension (setcomp)'],
                ['( ... )', 'No', 'Generator expression (NOT a tuple comprehension!)'],
              ],
            },
            callout: {
              type: 'brain-tip',
              title: 'Readability Still Wins',
              text: 'Multi-line formatting turns dense nested comprehensions into clean, readable blocks. And remember: you never HAVE to cram a complicated nested loop into one line if a regular `for` loop is clearer for your team.',
            },
          },
        ],
        dumbQuestions: [
          {
            q: 'So a comprehension is just syntactic shorthand for a `for` loop?',
            a: 'Mostly yes—it replaces the create-empty-collection + `for`-loop + append/assign pattern, AND it runs faster in Python AND works anywhere an expression is expected (like inside a dictionary value or function argument).',
          },
          {
            q: 'If both dictcomps and setcomps use `{ }`, how do I tell them apart instantly?',
            a: 'Look for the colon `:` separating key and value on the left side! `{k: v for ...}` has a colon (dictcomp); `{v for ...}` has no colon (setcomp).',
          },
        ],
        exercise: {
          prompt:
            'Rewrite this loop as a single list comprehension:\n`words = []\nfor item in data:\n    if isinstance(item, str):\n        words.append(item)`',
          options: [
            '[words.append(item) for item in data if isinstance(item, str)]',
            '[item for item in data if isinstance(item, str)]',
            '[if isinstance(item, str) item for item in data]',
            '{item for item in data if isinstance(item, str)}',
          ],
          answer: '[item for item in data if isinstance(item, str)]',
          explanation:
            'Put the output expression (`item`) first, then `for item in data`, and finally the `if` filter at the end inside `[...]`.',
        },
        toolbox: [
          'List comprehensions: [expr for x in seq if cond]',
          'Dict comprehensions: {k: v for k, v in items if cond}',
          'Set comprehensions: {expr for x in seq if cond}',
          'Multi-line comprehension formatting inside brackets',
          'Nested dictcomp + listcomp (buzzers.csv "when" map)',
        ],
      },
      {
        id: 'py-ch12-generators',
        title: 'Generators & yield: Lazy Iteration Without the Wait',
        subtitle: 'Why there is no tuple comprehension, () vs. [], and url_utils.py',
        readTimeMinutes: 11,
        pdfPages: 'Book pp. 507–520 (PDF pp. 547–560)',
        storyHook:
          'You’ve got `[...]` for lists and `{...}` for sets and dicts—so `(...)` must be a tuple comprehension, right? Wrong! Tuples are immutable, so you can’t dynamically append to one. Instead, parentheses create something far cooler: a generator that streams data one piece at a time without hogging RAM or making you wait!',
        sections: [
          {
            heading: 'Why "Tuple Comprehensions" Don’t Exist — Meet Generators',
            body: [
              'If you replace `[x*3 for x in [1, 2, 3, 4, 5]]` with `(x*3 for x in [1, 2, 3, 4, 5])`, the `for` loop prints the exact same numbers—yet under the hood, they behave completely differently!',
              'A listcomp (`[...]`) is eager: it computes and stores EVERY item in memory before the surrounding `for` loop runs even once. If your list has 10 million items, you wait AND risk running out of RAM. A generator expression (`(...)`) is lazy: it yields one item on demand, passing it straight to your loop while holding only one item in memory at a time!',
            ],
            codeBlocks: [
              {
                title: 'List Comprehension [...] vs. Generator Expression (...)',
                language: 'python',
                runnable: true,
                code: `list_result = [x * 3 for x in [1, 2, 3, 4, 5]]
gen_result = (x * 3 for x in [1, 2, 3, 4, 5])

print('Listcomp:', list_result, type(list_result))
print('Is generator?', type(gen_result).__name__)

for i in gen_result:
    print(i, end=' ')
print()`,
                expectedOutput: `Listcomp: [3, 6, 9, 12, 15] <class 'list'>
Is generator? generator
3 6 9 12 15 `,
                explanation:
                  'Notice how `gen_result` isn’t a tuple at all—its type is `generator`, computing each `x * 3` lazily as the `for` loop asks for it!',
              },
            ],
          },
          {
            heading: 'Eager Listcomp vs. Lazy Generator on Network URLs',
            body: [
              'Imagine fetching three URLs with `requests.get(url)`: `[requests.get(url) for url in urls]` blocks until ALL three websites respond before printing anything. Swap `[]` for `()`: `(requests.get(url) for url in urls)` prints each website’s length and status code the moment that single URL finishes downloading!',
            ],
            codeBlocks: [
              {
                title: 'Listcomp (Waits for All URLs) vs. Generator (Streams Each Response)',
                language: 'python',
                code: `import requests

urls = ('http://headfirstlabs.com', 'http://oreilly.com', 'http://twitter.com')

# Eager listcomp: waits until ALL requests finish, holding all responses in RAM
for resp in [requests.get(url) for url in urls]:
    print(len(resp.content), '->', resp.status_code, '->', resp.url)

# Lazy generator: prints each response as soon as it arrives!
for resp in (requests.get(url) for url in urls):
    print(len(resp.content), '->', resp.status_code, '->', resp.url)`,
                explanation:
                  'If `urls` had 10,000 URLs, the listcomp would stall for minutes and eat gigabytes of memory, while the generator starts outputting after URL #1.',
              },
            ],
          },
          {
            heading: 'Generator Functions with yield & url_utils.py',
            body: [
              'How do you package a reusable generator inside a helper function like `gen_from_urls` in `url_utils.py`? If you used `return`, the function would terminate on the very first URL! Instead, use Python’s `yield` keyword.',
              'Each time `yield` executes, it hands a value back to the caller’s `for` loop and freezes the generator function in "suspended animation"—saving all local variables and loop position—until the next iteration wakes it up! And when unpacking a yielded tuple where you don’t need a field, Pythonistas assign it to `_` (the throwaway variable).',
            ],
            codeBlocks: [
              {
                title: 'url_utils.py — The Book’s gen_from_urls Generator Function',
                language: 'python',
                code: `# --- url_utils.py ---
import requests

def gen_from_urls(urls: tuple) -> tuple:
    for resp in (requests.get(url) for url in urls):
        yield len(resp.content), resp.status_code, resp.url

# --- Using gen_from_urls with a dictcomp & ignoring status with '_' ---
from url_utils import gen_from_urls

urls = ('http://talkpython.fm', 'http://pythonpodcast.com', 'http://python.org')
url_res = {url: size for size, _, url in gen_from_urls(urls)}`,
                explanation:
                  'Callers don’t even have to know `gen_from_urls` uses `requests` or a generator under the hood—it just plugs straight into any `for` loop or dictcomp!',
              },
              {
                title: 'Runnable yield Generator: Streaming buzzers.csv Lazily',
                language: 'python',
                runnable: true,
                code: `from datetime import datetime

def convert2ampm(time24: str) -> str:
    return datetime.strptime(time24, '%H:%M').strftime('%I:%M%p')

def gen_flights(csv_path: str):
    with open(csv_path) as data:
        ignore = data.readline()
        for line in data:
            time24, dest = line.strip().split(',')
            yield convert2ampm(time24), dest.upper(), dest.title()

for ampm, _, title_dest in gen_flights('buzzers.csv'):
    print(ampm, '->', title_dest)`,
                expectedOutput: `09:35AM -> Freeport
05:00PM -> Freeport
09:55AM -> West End
07:00PM -> West End
10:45AM -> Treasure Cay
12:00PM -> Treasure Cay
11:45AM -> Rock Sound
05:55PM -> Rock Sound`,
                explanation:
                  '`gen_flights` pauses at `yield` on every row of `buzzers.csv`, passing back `(ampm, uppercase, titlecase)` one flight at a time—while `_` cleanly discards the uppercase copy we didn’t need!',
              },
            ],
            callout: {
              type: 'anatomy',
              title: 'One Final Reflection: Significant Whitespace',
              text: 'Notice that by Chapter 12 you barely even think about Python’s indentation rules anymore! Guido designed significant whitespace intentionally because "code is read more than it’s written"—making code written 10 years ago instantly readable today.',
            },
          },
        ],
        dumbQuestions: [
          {
            q: 'Should I always replace every list comprehension with a generator?',
            a: 'Not always! If you need to index items (`results[0]`), check `len()`, or iterate over the results multiple times, a listcomp is what you want. Use a generator when processing big streams or slow I/O one item at a time.',
          },
          {
            q: 'What does the single underscore `_` mean in `for size, _, url in gen_from_urls(urls):`?',
            a: 'In Python, `_` is the conventional throwaway variable name signaling to other programmers: "A value is unpacked here, and we are intentionally ignoring it."',
          },
        ],
        exercise: {
          prompt:
            'Why MUST `gen_from_urls` use `yield` instead of `return` inside its `for` loop?',
          codeSnippet: `def gen_from_urls(urls: tuple) -> tuple:
    for resp in (requests.get(url) for url in urls):
        yield len(resp.content), resp.status_code, resp.url`,
          options: [
            'return cannot send back multiple comma-separated values as a tuple.',
            'return would terminate the function after the very first URL, whereas yield suspends and resumes for each URL.',
            'yield automatically runs each request in a separate OS thread.',
            'return is illegal inside a for loop in Python 3.',
          ],
          answer:
            'return would terminate the function after the very first URL, whereas yield suspends and resumes for each URL.',
          explanation:
            '`return` exits the function permanently on iteration 1; `yield` turns the function into a generator that pauses after yielding each item and resumes on the next loop step.',
        },
        toolbox: [
          'Generator expressions: (expr for x in seq)',
          'Lazy one-item-at-a-time streaming vs. eager lists',
          'yield keyword (suspends & resumes function state)',
          'Generator functions like gen_from_urls in url_utils.py',
          'Throwaway variable _ for unused unpacked values',
        ],
      },
    ],
  },
  {
    id: 'py-appendices',
    track: 'python',
    numberLabel: 'Appendices A–E',
    title: 'Appendices A–E: Setup, Cloud Deployment & Beyond',
    tagline:
      'Install Python 3 anywhere, ship Flask to PythonAnywhere in 10 minutes, explore 20 extra tools, and live by The Zen of Python.',
    summary:
      'Complete reference covering Python 3 installation across Windows/macOS/Linux, 6-step Flask cloud deployment on PythonAnywhere, 10 built-in standard-library capabilities, 10 essential third-party ecosystem projects, and the Python community + Zen of Python.',
    topics: [
      {
        id: 'py-app-a-install',
        title: 'Appendix A: Installing Python 3 (Windows, macOS & Linux)',
        subtitle: 'PATH configuration, IDLE, pyreadline, Homebrew, and apt-get',
        readTimeMinutes: 7,
        pdfPages: 'Book pp. 521–527 (PDF pp. 561–567)',
        storyHook:
          'Ready to run `vsearch4web.py` or `do_convert.py` locally outside your browser? Getting Python 3 installed cleanly takes two minutes—provided you don’t miss one infamous Windows checkbox!',
        sections: [
          {
            heading: 'Windows, macOS & Linux Setup Commands',
            body: [
              'On Windows, grab the Python 3 installer from `python.org` and CHECK **"Add Python to PATH"** before clicking "Install Now". That installs Python 3, IDLE, Docs, and `pip`—and you launch scripts with `py -3` (plus optional `pip install pyreadline` for interactive line editing).',
              'On macOS, legacy Python 2 used to be preinstalled, so download the macOS Python 3 package from `python.org` (and run `Update Shell Profile.command`), or use Homebrew (`brew install python3`) / MacPorts (`port install python3`). On Linux (Debian/Ubuntu), check `python3 -V` or install with `sudo apt-get install python3 idle3`.',
            ],
            tablePreview: {
              title: 'Python 3 Quick Setup & Launch Reference',
              columns: ['OS', 'Install Method', 'Terminal Command', 'IDE Included'],
              rows: [
                ['Windows', 'python.org installer (check Add to PATH)', 'py -3 myprog.py', 'IDLE (Start Menu)'],
                ['macOS', 'python.org .pkg or brew install python3', 'python3 myprog.py', 'IDLE (Applications/Python 3)'],
                ['Linux (Ubuntu/Debian)', 'sudo apt-get install python3 idle3', 'python3 myprog.py', 'idle3'],
              ],
            },
            codeBlocks: [
              {
                title: 'OS Terminal Verification & Package Install Commands',
                language: 'bash',
                code: `# Windows Command Prompt: check launcher & install pyreadline
py -3 -V
pip install pyreadline

# macOS Homebrew:
brew install python3

# Ubuntu / Debian Linux:
python3 -V
sudo apt-get install python3 idle3`,
                explanation:
                  'Remember to use `py -3` on Windows and `python3` on macOS/Linux to guarantee you invoke Python 3 rather than legacy Python 2.',
              },
            ],
            callout: {
              type: 'watch-out',
              title: 'Never Skip "Add Python to PATH" on Windows',
              text: 'If you forget the PATH checkbox during Windows installation, `python` and `pip` won’t be recognized in Command Prompt or PowerShell. Either use the `py -3` launcher or re-run the installer (`Modify`) to add Python to PATH.',
            },
          },
        ],
        dumbQuestions: [
          {
            q: 'What is IDLE and why does Head First Python mention it so much?',
            a: 'IDLE is Python’s lightweight, cross-platform GUI environment (built with `tkinter`). It gives beginners an interactive `>>>` shell, a basic editor, debugger, and docs right out of the box with zero setup.',
          },
          {
            q: 'If I already have Python 2 installed, will installing Python 3 break it?',
            a: 'No! Python 3 installs alongside Python 2 cleanly without overwriting or interfering with legacy Python 2 scripts.',
          },
        ],
        exercise: {
          prompt:
            'On Windows, what crucial installer option should you enable so the terminal can locate Python and `pip`, and what command runs Python 3 explicitly?',
          options: [
            'Enable "Install for Admin only"; run python2 -3',
            'Enable "Add Python to PATH"; run py -3',
            'Enable "Disable pip"; run idle3',
            'Enable "Replace Python 2"; run brew install python3',
          ],
          answer: 'Enable "Add Python to PATH"; run py -3',
          explanation:
            'Enabling "Add Python to PATH" registers Python/pip on your system path, and the `py -3` launcher explicitly targets Python 3 on Windows.',
        },
        toolbox: [
          'python.org official installers',
          'Add Python to PATH (Windows)',
          'py -3 (Windows) vs. python3 (macOS/Linux)',
          'IDLE & interactive >>> prompt',
        ],
      },
      {
        id: 'py-app-b-pythonanywhere',
        title: 'Appendix B: Deploying to the Cloud with PythonAnywhere',
        subtitle: 'Going from localhost to a public live Flask URL in 6 steps',
        readTimeMinutes: 9,
        pdfPages: 'Book pp. 529–537 (PDF pp. 569–577)',
        storyHook:
          'Back in Chapter 5 we promised you could deploy your Flask webapp to the cloud in about 10 minutes—for free! Now let’s ship `vsearch4web.py` and your `vsearch` package to PythonAnywhere so anyone with a browser can hit it.',
        sections: [
          {
            heading: 'Steps 0–3: Package, Upload & Install in the Cloud',
            body: [
              'Prep two archives locally (Step 0): `webapp.zip` containing `vsearch4web.py`, `static/`, and `templates/`, plus your `vsearch-1.0.tar.gz` (or `.zip` on Windows) distribution from Chapter 4.',
              'Sign up for a free Beginner account at `pythonanywhere.com` (Step 1), upload both archives via the **Files** tab (Step 2), and click **Open a bash console here** (Step 3) to install your module privately with `--user` and unpack your app into `mysite/`:',
            ],
            codeBlocks: [
              {
                title: 'PythonAnywhere Bash Console Deployment Commands (Step 3)',
                language: 'bash',
                code: `# 1. Install your custom vsearch module for your user account only
python3 -m pip install vsearch-1.0.tar.gz --user

# 2. Unpack your webapp code and move it into ~/mysite
unzip webapp.zip
mv webapp/* mysite`,
                explanation:
                  'Shared cloud hosts forbid system-wide `pip` installs, so passing `--user` installs `vsearch` cleanly into your private home directory.',
              },
            ],
          },
          {
            heading: 'Steps 4–6: Flask Setup, WSGI Config & Reload',
            body: [
              'Next, open the **Web** tab and click **Add a new web app** -> choose **Flask** and the newest Python 3 version (Step 4). Resist clicking the green Reload button just yet!',
              'Click the **WSGI configuration file** link (Step 5) and edit the final import line to point at `vsearch4web` (`from vsearch4web import app as application`) instead of the starter `flask_app`, hit **Save**, then press the big green **Reload** button (Step 6)—your app is live on `<username>.pythonanywhere.com`!',
            ],
            callout: {
              type: 'cloud-bridge',
              title: 'WSGI Connects Web Servers to Flask',
              text: 'Remember Chapter 10’s warning: WSGI servers **import** your `vsearch4web` module and grab the `app` object directly—your `if __name__ == \'__main__\': app.run(debug=True)` line never runs in cloud production!',
            },
          },
        ],
        dumbQuestions: [
          {
            q: 'Why do we pass `--user` to `pip install` on PythonAnywhere?',
            a: 'Because PythonAnywhere is a multi-tenant hosted platform—you don’t have permission to install packages globally for every user on the server, only into your own home environment with `--user`.',
          },
          {
            q: 'Why edit the WSGI configuration file instead of running `python3 vsearch4web.py` in bash?',
            a: 'A bash terminal session closes when you log out, and Flask’s built-in `app.run()` dev server isn’t built for production traffic. PythonAnywhere’s web server imports your app via WSGI and keeps it running 24/7 even after you sign out.',
          },
        ],
        exercise: {
          prompt:
            'After unpacking `vsearch4web.py` into `mysite/` on PythonAnywhere, what must you update before clicking the green Reload button?',
          options: [
            'Delete app.secret_key from vsearch4web.py.',
            'Update the WSGI configuration file to import your vsearch4web module instead of the starter flask_app.',
            'Run app.run(debug=True) inside the bash console forever.',
            'Rename vsearch4web.py to index.html.',
          ],
          answer:
            'Update the WSGI configuration file to import your vsearch4web module instead of the starter flask_app.',
          explanation:
            'The WSGI configuration file tells PythonAnywhere’s server which Python module contains your Flask `app` instance (`from vsearch4web import app as application`).',
        },
        toolbox: [
          'Zipping webapp/ + locating vsearch dist archive',
          'python3 -m pip install ... --user',
          'PythonAnywhere Files, Bash & Web tabs',
          'WSGI configuration file (imports app without __main__)',
        ],
      },
      {
        id: 'py-app-c-top10-builtins',
        title: "Appendix C: Top 10 Built-in Things We Didn't Cover",
        subtitle:
          'venv, OOP decorators, string formatting, sorted(), stdlib gems, async, tkinter, unittest & pdb',
        readTimeMinutes: 12,
        pdfPages: 'Book pp. 539–549 (PDF pp. 579–589)',
        storyHook:
          'Python’s famous "batteries included" standard library still packs a treasure chest of built-in tools we couldn’t squeeze into 12 chapters. Let’s tour all 10—and run live demos of string formatting, `sorted()`, `collections`, `itertools`, and `functools.partial`!',
        sections: [
          {
            heading: '1–3. Python 2 vs. 3, Virtual Environments (venv) & More OOP',
            body: [
              '**1. Python 2 vs. Python 3:** Python 2.7 reached official end-of-life in 2020—always start new projects in Python 3.',
              '**2. Virtual Environments (`venv` & `virtualenv`):** When Project A requires v1.0 of a library and Project B needs v2.0, create isolated environments with `python3 -m venv myenv` so third-party packages never collide.',
              '**3. More OOP Decorators:** Beyond basic classes from Chapter 8, Python includes `@staticmethod` (no `self`), `@classmethod` (receives class `cls`), `@property` (access methods like attributes), and `__slots__` (memory-lean objects).',
            ],
          },
          {
            heading: '4–5. String Formatting & Sorting Everything with sorted()',
            body: [
              '**4. String Formatting:** Instead of ugly `+ str(price)` concatenation or legacy `%` formatting, `.format()` (PEP 3101)—and modern Python 3.6+ **f-strings** (`f\'At {price:.2f}...\'`)—let you format values cleanly.',
              '**5. Getting Things Sorted (`sorted()`):** While `list.sort()` mutates a list in place, the `sorted()` BIF works on **any** iterable—and accepts `key=` and `reverse=True` to sort dictionaries by value!',
            ],
            codeBlocks: [
              {
                title: 'String Formatting Styles (+, %, .format, f-string)',
                language: 'python',
                runnable: true,
                code: `price = 49.99
tag = 'is a real bargain!'

msg1 = 'At ' + str(price) + ', Head First Python ' + tag
msg2 = 'At %2.2f, Head First Python %s' % (price, tag)
msg3 = 'At {}, Head First Python {}'.format(price, tag)
msg4 = f'At {price:.2f}, Head First Python {tag}'

print(msg1)
print(msg2)
print(msg3)
print(msg4)`,
                expectedOutput: `At 49.99, Head First Python is a real bargain!
At 49.99, Head First Python is a real bargain!
At 49.99, Head First Python is a real bargain!
At 49.99, Head First Python is a real bargain!`,
                explanation:
                  'The book highlights `+`, `%`, and `.format()`, and modern Python 3.6+ adds f-strings (`f"..."`) as the fastest, cleanest option of all.',
              },
              {
                title: 'Sorting Dictionaries by Key & Value with sorted()',
                language: 'python',
                runnable: true,
                code: `product = {
    'Book': 49.99,
    'PDF': 43.99,
    'Video': 199.99,
}

print('Sorted by key:')
for k in sorted(product):
    print(' ', k, '->', product[k])

print('Sorted by price (ascending):')
for k in sorted(product, key=product.get):
    print(' ', k, '->', product[k])

print('Sorted by price (descending):')
for k in sorted(product, key=product.get, reverse=True):
    print(' ', k, '->', product[k])`,
                expectedOutput: `Sorted by key:
  Book -> 49.99
  PDF -> 43.99
  Video -> 199.99
Sorted by price (ascending):
  PDF -> 43.99
  Book -> 49.99
  Video -> 199.99
Sorted by price (descending):
  Video -> 199.99
  Book -> 49.99
  PDF -> 43.99`,
                explanation:
                  'Passing `key=product.get` passes the dictionary lookup method (without `()`) so `sorted()` orders keys by their associated prices!',
              },
            ],
          },
          {
            heading: '6–7. Standard Library Gems & Concurrency Beyond Threads',
            body: [
              '**6. Standard Library Stars:** Explore `collections` (`OrderedDict`, `Counter`, `ChainMap`), `itertools` (`product`, `permutations`, `combinations`), and `functools.partial` (freezing arguments on a function).',
              '**7. Concurrency Beyond `threading`:** Look up `multiprocessing` (true multi-core CPU parallelism), `asyncio` (`async`/`await` coroutines for high-scale I/O), and `concurrent.futures`!',
            ],
            codeBlocks: [
              {
                title: 'collections.Counter, itertools.combinations & functools.partial',
                language: 'python',
                runnable: true,
                code: `from collections import Counter
from itertools import combinations
from functools import partial

counts = Counter('mississippi')
print('Counter:', dict(counts))

pairs = list(combinations(['Freeport', 'West End', 'Rock Sound'], 2))
print('Combinations:', pairs)

def power(base, exponent):
    return base ** exponent

square = partial(power, exponent=2)
print('partial square(9):', square(9))`,
                expectedOutput: `Counter: {'m': 1, 'i': 4, 's': 4, 'p': 2}
Combinations: [('Freeport', 'West End'), ('Freeport', 'Rock Sound'), ('West End', 'Rock Sound')]
partial square(9): 81`,
                explanation:
                  'Don’t reinvent the wheel—check `docs.python.org/3/library/` before writing utility loops from scratch.',
              },
            ],
            callout: {
              type: 'brain-tip',
              title: 'What Is the GIL (Global Interpreter Lock)?',
              text: 'CPython uses the GIL to keep memory management thread-safe, meaning only one thread runs Python bytecode at a time. That’s why `threading` and `asyncio` shine for I/O waiting (network/DB), while `multiprocessing` uses separate processes to saturate multiple CPU cores.',
            },
          },
          {
            heading: '8–10. GUIs (tkinter/turtle), Automated Testing (doctest/unittest) & pdb',
            body: [
              '**8. GUIs with `tkinter` & `turtle`:** IDLE itself is built with `tkinter`! And `turtle` lets you draw graphics on a `tkinter` canvas with `while True:` and `break`.',
              '**9. Automated Testing (`doctest` & `unittest`):** `doctest` validates examples embedded inside your docstrings, while `unittest` provides xUnit-style test classes (though many Pythonistas prefer `pytest` in Appendix D).',
              '**10. Built-in Debugger (`pdb`):** When `print()` calls aren’t enough, step through code and set breakpoints from your terminal with `python3 -m pdb myprog.py`!',
            ],
            codeBlocks: [
              {
                title: 'tksample.py (turtle GUI) & pdb / unittest CLI',
                language: 'python',
                code: `# --- tksample.py (local desktop GUI with tkinter/turtle) ---
from turtle import *

color('purple', 'cyan')
begin_fill()
while True:
    forward(200)
    left(170)
    if abs(pos()) < 1:
        break
end_fill()
done()

# --- Terminal commands for testing & debugging ---
# python3 -m unittest discover
# python3 -m doctest mymodule.py
# python3 -m pdb myprog.py`,
                explanation:
                  'Both `turtle` (GUI canvas) and `pdb` (interactive CLI debugger) come baked right into standard desktop Python installs.',
              },
            ],
          },
        ],
        dumbQuestions: [
          {
            q: 'Do I have to create a `venv` virtual environment for every single tiny Python script?',
            a: 'No! Virtual environments are a lifesaver when juggling multiple projects with conflicting third-party library versions, but quick experiments or standard-library scripts don’t strictly need one.',
          },
          {
            q: 'Why does `sorted(product, key=product.get)` omit parentheses on `product.get`?',
            a: 'Just like Chapter 10’s `apply(func, value)`, we are passing the `product.get` method **object** to `sorted()` so `sorted()` can call `product.get(k)` for every key `k`!',
          },
        ],
        exercise: {
          prompt:
            'Given `product = {\'Book\': 49.99, \'PDF\': 43.99, \'Video\': 199.99}`, which expression produces the keys ordered from highest price to lowest price (`[\'Video\', \'Book\', \'PDF\']`)?',
          options: [
            'sorted(product, reverse=True)',
            'sorted(product, key=product.get, reverse=True)',
            'product.sort(reverse=True)',
            'sorted(product.values(), reverse=True)',
          ],
          answer: 'sorted(product, key=product.get, reverse=True)',
          explanation:
            '`sorted(product, reverse=True)` sorts alphabetically by key (`Video`, `PDF`, `Book`). Adding `key=product.get` sorts the keys by their dictionary values instead!',
        },
        toolbox: [
          'python3 -m venv (isolated environments)',
          '@staticmethod, @classmethod, @property, __slots__',
          'str.format() and f-strings',
          'sorted(iterable, key=..., reverse=...)',
          'collections, itertools, functools.partial',
          'multiprocessing, asyncio (async/await), GIL',
          'tkinter/turtle, doctest/unittest, python3 -m pdb',
        ],
      },
      {
        id: 'py-app-d-top10-projects',
        title: "Appendix D: Top 10 Third-Party Projects Not Covered",
        subtitle:
          'Jupyter, pandas, NumPy, Django, Requests, SQLAlchemy, pytest, PyLint, Kivy & PyPy',
        readTimeMinutes: 10,
        pdfPages: 'Book pp. 551–561 (PDF pp. 591–601)',
        storyHook:
          'Built-in batteries are only the beginning. On PyPI (`pypi.org`), over hundreds of thousands of open-source Python packages power everything from rocket telemetry and machine learning to high-traffic web backends. Meet the 10 heavyweight projects every Python developer should know!',
        sections: [
          {
            heading: '1–4. Interactive Shells, Pro IDEs, Jupyter & Data Science',
            body: [
              '**1. Better REPLs (`ipython` & `ptpython`):** Colorized, numbered prompts with tab-completion and magic commands.',
              '**2. Full IDEs vs. IDLE:** `PyCharm` and `WingWare` offer project refactoring, git integration, and visual debuggers (alongside Eclipse/PyDev, Vim, and modern editors like VS Code).',
              '**3. `Jupyter Notebook` & `JupyterLab`:** Browser-based interactive notebooks mixing runnable Python cells, Markdown prose, and inline charts—beloved across engineering and research.',
              '**4. The Data Science Stack:** `numpy` (fast multidimensional arrays/matrices), `scipy` (scientific computing), `pandas` (DataFrames built atop NumPy), `matplotlib` / `seaborn` / `bokeh` (charts & interactive visuals), and `scikit-learn` (machine learning).',
            ],
            callout: {
              type: 'cloud-bridge',
              title: 'Cloud & Data Engineering Stack',
              text: 'If you’re also learning Cloud & Data Engineering on CloudOpsSolution, `pandas`, `numpy`, `Jupyter`, `requests`, and `SQLAlchemy` are the exact workhorses used daily for ETL pipelines, API ingestion, and analytics!',
            },
          },
          {
            heading: '5–10. Web, Databases, Quality Tools, Mobile & Runtimes',
            body: [
              'Explore the rest of the Python ecosystem in one clean directory:',
            ],
            tablePreview: {
              title: 'Appendix D: Complete Top 10 Ecosystem Catalog',
              columns: ['#', 'Category', 'Key Third-Party Projects', 'Why Developers Love Them'],
              rows: [
                ['1', 'REPL Alternatives', 'ipython, ptpython', 'Syntax highlighting, history & full-screen editing'],
                ['2', 'Pro IDEs', 'PyCharm, WingWare, Eclipse', 'Deep Python refactoring, git & project debugging'],
                ['3', 'Notebooks', 'Jupyter Notebook / JupyterLab', 'Live code cells + prose + visualizations in browser'],
                ['4', 'Data Science', 'numpy, pandas, scipy, matplotlib, scikit-learn', 'High-speed numerical arrays, DataFrames & ML'],
                ['5', 'Web Frameworks', 'Django (plus Pyramid, Bottle, web2py)', 'Batteries-included full-stack web apps'],
                ['6', 'Web Data & Scraping', 'requests, Beautiful Soup, Scrapy', 'Clean HTTP client & HTML/web data extraction'],
                ['7', 'Database Toolkits', 'SQLAlchemy, pymongo (MongoDB)', 'SQL abstraction / ORM & NoSQL JSON document access'],
                ['8', 'Linting & Testing', 'PyLint, pytest', 'Static bug detection & expressive Pythonic tests'],
                ['9', 'Mobile / Touch UI', 'Kivy', 'Write multitouch Python apps once, deploy cross-platform'],
                ['10', 'Alt Implementations', 'CPython vs. PyPy, IronPython, Jython, MicroPython', 'JIT speedups (PyPy), .NET/JVM & microcontroller boards'],
              ],
            },
          },
        ],
        dumbQuestions: [
          {
            q: 'If Django is the most famous Python web framework, why did this book teach Flask?',
            a: 'Django expects you to learn a lot of framework conventions upfront before building your first page. Flask lets you start in 5 lines of plain Python so you focus on learning Python itself first—and then graduate to Django whenever you need its full admin/ORM stack.',
          },
          {
            q: 'What is CPython vs. PyPy?',
            a: 'CPython is the standard Python interpreter downloaded from `python.org` (written in portable C). PyPy is an alternative Python interpreter with a Just-In-Time (JIT) compiler that can execute pure-Python loops dramatically faster.',
          },
        ],
        exercise: {
          prompt:
            'Which pair of PyPI projects serves as Python’s go-to HTTP client library and its go-to database toolkit across MySQL, PostgreSQL, and SQLite?',
          options: [
            'Kivy and PyLint',
            'requests and SQLAlchemy',
            'Beautiful Soup and turtle',
            'Django and MicroPython',
          ],
          answer: 'requests and SQLAlchemy',
          explanation:
            '`requests` gives you a clean, Pythonic API for HTTP calls, and `SQLAlchemy` provides a battle-tested toolkit/ORM across SQL databases.',
        },
        toolbox: [
          'PyPI (https://pypi.org/)',
          'IPython & Jupyter Notebook / JupyterLab',
          'NumPy, pandas, matplotlib, scikit-learn',
          'Django & Flask web frameworks',
          'requests, Beautiful Soup, SQLAlchemy, PyMongo',
          'PyLint, pytest, Kivy, CPython vs. PyPy / MicroPython',
        ],
      },
      {
        id: 'py-app-e-community-zen',
        title: 'Appendix E: The Python Community & The Zen of Python',
        subtitle: 'Guido van Rossum, PSF, PyCon, PyLadies, and import this',
        readTimeMinutes: 8,
        pdfPages: 'Book pp. 563–569 (PDF pp. 603–609)',
        storyHook:
          '"Come for the language, stay for the community." Before you close the book, discover the culture behind Python—and run the secret built-in Easter egg that captures Python’s entire design philosophy in 19 unforgettable lines!',
        sections: [
          {
            heading: 'BDFL, PSF, PyCon & an Inclusive Community',
            body: [
              'Dutch programmer **Guido van Rossum** created Python in the late 1980s (naming it after Monty Python’s Flying Circus—which is why Python docs use `spam` and `eggs`!). Long affectionately titled **BDFL** (Benevolent Dictator For Life), Guido helped shape a famously welcoming culture protected by the nonprofit **Python Software Foundation (PSF)**.',
              'Every year, thousands gather at **PyCon** and regional conferences worldwide—guided by an explicit Code of Conduct and backed by groups like **PyLadies** empowering women in open source. Keep growing through podcasts like "Talk Python To Me" and "Podcast.__init__", newsletters ("Pycoder’s Weekly", "Python Weekly", "Import Python"), and next-level books like "Python Cookbook" (Beazley & Jones) and "Fluent Python" (Luciano Ramalho).',
            ],
          },
          {
            heading: 'The Zen of Python (import this)',
            body: [
              'Years ago, Tim Peters distilled what makes Python **Python** into **The Zen of Python**—and tucked it inside every Python interpreter as an Easter egg! Run `import this` below right now (and on a machine with a browser, try `import antigravity` for a classic xkcd tribute):',
            ],
            codeBlocks: [
              {
                title: 'import this — The Zen of Python (By Tim Peters)',
                language: 'python',
                runnable: true,
                code: `import this`,
                expectedOutput: `The Zen of Python, by Tim Peters

Beautiful is better than ugly.
Explicit is better than implicit.
Simple is better than complex.
Complex is better than complicated.
Flat is better than nested.
Sparse is better than dense.
Readability counts.
Special cases aren't special enough to break the rules.
Although practicality beats purity.
Errors should never pass silently.
Unless explicitly silenced.
In the face of ambiguity, refuse the temptation to guess.
There should be one-- and preferably only one --obvious way to do it.
Although that way may not be obvious at first unless you're Dutch.
Now is better than never.
Although never is often better than *right* now.
If the implementation is hard to explain, it's a bad idea.
If the implementation is easy to explain, it may be a good idea.
Namespaces are one honking great idea -- let's do more of those!`,
                explanation:
                  'Re-read these 19 lines once a month! Notice how "Errors should never pass silently / Unless explicitly silenced" directly shaped Chapter 11, and "Readability counts" runs through every chapter you’ve finished.',
              },
            ],
            callout: {
              type: 'brain-tip',
              title: 'You Made It to the End of Head First Python!',
              text: 'You now know functions, modules, Flask webapps, MySQL context managers, custom decorators, exception handling, threads, comprehensions, and `yield` generators. Keep building real projects—and share what you learn with the Python community!',
            },
          },
        ],
        dumbQuestions: [
          {
            q: 'Is Python really named after a comedy troupe instead of the snake?',
            a: 'Yes! Guido van Rossum named Python after the British comedy troupe Monty Python’s Flying Circus—which is why official Python tutorials famously use `spam` and `eggs` instead of `foo` and `bar`.',
          },
          {
            q: 'Wait—`import this` actually works in every Python interpreter?',
            a: 'Yes! The `this` module is built right into Python’s standard library (PEP 20), and importing it prints Tim Peters’ Zen of Python straight to stdout.',
          },
        ],
        exercise: {
          prompt:
            'Which famous line from Tim Peters’ **The Zen of Python** (`import this`) directly summarizes Chapter 11’s warning against bare `except: pass`?',
          options: [
            'Flat is better than nested.',
            'Errors should never pass silently. Unless explicitly silenced.',
            'Sparse is better than dense.',
            'Now is better than never.',
          ],
          answer: 'Errors should never pass silently. Unless explicitly silenced.',
          explanation:
            'Chapter 11 stressed never ignoring exceptions with `except: pass`—and only silencing user-facing crashes (like `log_request`) explicitly while logging diagnostics for developers.',
        },
        toolbox: [
          'Guido van Rossum (BDFL) & Monty Python heritage',
          'Python Software Foundation (PSF), PyCon & PyLadies',
          'Podcasts (Talk Python To Me, Podcast.__init__)',
          'import this (The Zen of Python / PEP 20)',
          'Next reads: Python Cookbook & Fluent Python',
        ],
      },
    ],
  },
];

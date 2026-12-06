import type { Chapter } from '../../types/curriculum';

export const pythonPart2Chapters: Chapter[] = [
  {
    id: 'py-ch5',
    track: 'python',
    numberLabel: 'Chapter 5',
    title: 'Building a Webapp: Getting Real',
    tagline:
      'Put your Python code on the Web with Flask, HTML templates, Jinja2, and cloud-safe startup guards.',
    summary:
      'Take your search4letters function off the command line and onto the Web. Install Flask from PyPI, wire URLs to Python functions with @app.route decorators, build reusable HTML templates with Jinja2 inheritance, handle HTTP status codes and POST forms via request.form, and prepare vsearch4web.py for cloud deployment with if __name__ == "__main__":.',
    topics: [
      {
        id: 'py-ch5-t1',
        title: 'How the Web Works & Your First Flask App',
        subtitle: 'Requests, responses, PyPI, @app.route, and hello_flask.py',
        readTimeMinutes: 9,
        pdfPages: 'PDF pp. 235–251',
        storyHook:
          'At this stage, you know enough Python to be dangerous—built-in data structures, standard library modules, and your shiny `search4letters` function. Right now, though, it only runs in your terminal. What if anyone with a web browser could use it?',
        sections: [
          {
            heading: 'Webapps Up Close: Requests and Responses',
            body: [
              'No matter what you do on the Web, it all boils down to two messages: a web request sent by a browser and a web response sent back by a server.',
              'When a user types a URL or clicks a button, the browser sends a request over the Internet. Your web server checks what was asked for: if it is static content (like an HTML file or stylesheet on disk), the server reads and returns it. If it is dynamic content (like live search results), the server runs Python code, captures the output, and returns that response to the waiting browser.',
              'Could you write a Python web server completely from scratch? Technically yes—but it would be madness. Instead, Python developers use a web application framework, and for small, fast webapps, Flask is a favorite.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Micro-Framework vs. Kitchen-Sink Framework',
              text: 'Flask is called a micro web framework because it gives you just the essentials needed to serve web apps without heavyweight extras. Full-stack frameworks like Django pack an entire admin suite and ORM out of the box—great for huge sites, but overkill when all we need is a crisp two-page webapp.',
            },
          },
          {
            heading: 'Installing Flask from PyPI with pip',
            body: [
              'Unlike standard library modules (`sys`, `os`, `html`), third-party modules live on **PyPI** (the Python Package Index) and must be installed before you can `import` them.',
              'Running `pip install flask` downloads Flask along with four helper libraries it depends on: `Werkzeug`, `MarkupSafe`, `Jinja2`, and `itsdangerous`. Case matters here: the package name on PyPI is lowercase `flask`.',
            ],
            codeBlocks: [
              {
                title: 'Install Flask from your terminal (macOS/Linux vs. Windows)',
                language: 'bash',
                code: `# On macOS or Linux:
$ sudo -H python3 -m pip install flask

# On Windows (Command Prompt as Administrator):
C:\\> py -3 -m pip install flask`,
                explanation:
                  'Using `python3 -m pip` (or `py -3 -m pip`) guarantees you install Flask into the exact Python 3 interpreter you are running.',
                runnable: false,
                expectedOutput:
                  'Successfully installed Jinja2-2.8 MarkupSafe-0.23 Werkzeug-0.11 flask-0.10.1 itsdangerous-0.24',
              },
            ],
          },
          {
            heading: 'Inside hello_flask.py: Six Lines That Serve the Web',
            body: [
              'Create `hello_flask.py` in a new `webapp` folder and run it from your OS command line (not IDLE, which does not handle long-running servers well).',
              'Line 1 imports the `Flask` class (capital `F`) from the `flask` module (lowercase `f`). Line 2 creates an instance `app = Flask(__name__)`, passing Python’s built-in `__name__` ("dunder name"), which tells Flask the currently active module namespace.',
              'Then comes `@app.route(\'/\')`—a **function decorator**. Decorators adjust or register an existing function’s behavior without changing its inner code. Here `@app.route(\'/\')` tells Flask: whenever a browser requests `/`, call `hello()` and send its return value back over HTTP. Finally, `app.run()` starts Flask’s built-in development server on `http://127.0.0.1:5000/`.',
            ],
            callout: {
              type: 'anatomy',
              title: 'Dunders and Wonders',
              text: 'Names wrapped in double underscores like `__name__` are pronounced "dunder name" by Python programmers. Collectively, special interpreter names like `__name__` and `__main__` are called "the dunders." Single-underscore names like `_SQL` are sometimes jokingly called "wonders" (one underscore).',
            },
            codeBlocks: [
              {
                title: 'hello_flask.py — your first Flask webapp',
                language: 'python',
                code: `from flask import Flask

app = Flask(__name__)

@app.route('/')
def hello() -> str:
    return 'Hello world from Flask!'

app.run()`,
                explanation:
                  'Run this from your terminal with `python3 hello_flask.py` (or `py -3 hello_flask.py`). Visit `http://127.0.0.1:5000/` in your browser, or try a missing path like `/doesthiswork.html` to watch Flask log a 404.',
                runnable: false,
                expectedOutput: `* Running on http://127.0.0.1:5000/ (Press CTRL+C to quit)
127.0.0.1 - - [23/Nov/2015 20:15:46] "GET / HTTP/1.1" 200 -
127.0.0.1 - - [23/Nov/2015 21:30:26] "GET /doesthiswork.html HTTP/1.1" 404 -`,
              },
            ],
          },
          {
            heading: 'Exposing search4letters on /search4',
            body: [
              'To expose a second URL, add another `@app.route` decorator above a new function. Let’s import `search4letters` from our `vsearch` module and map `/search4` to `do_search()`.',
              'Watch out for one catch: `search4letters` returns a Python `set`, but a web browser expects text! Wrap the return value in `str(...)` before returning it to Flask. Also remember that after editing Python code, you must stop the server with `Ctrl+C` and restart it (until we enable debug auto-reload later in this chapter).',
            ],
            codeBlocks: [
              {
                title: 'Adding the /search4 route to hello_flask.py',
                language: 'python',
                code: `from flask import Flask
from vsearch import search4letters

app = Flask(__name__)

@app.route('/')
def hello() -> str:
    return 'Hello world from Flask!'

@app.route('/search4')
def do_search() -> str:
    return str(search4letters('life, the universe, and everything', 'eiru,!'))

app.run()`,
                explanation:
                  'Visiting `http://127.0.0.1:5000/search4` triggers `do_search()`, runs `search4letters`, and sends the stringified set back to the browser.',
                runnable: false,
                expectedOutput: "{',', 'e', 'i', 'r', 'u'}",
              },
              {
                title: 'Try importing vsearch and running do_search() logic live in Python',
                language: 'python',
                code: `from vsearch import search4letters

def do_search() -> str:
    return str(search4letters('life, the universe, and everything', 'eiru,!'))

print('HTTP body sent to browser:', do_search())`,
                explanation:
                  'Even without a Flask server running, `vsearch.py` is loaded right here in the Live Python Lab so you can run `do_search()` directly (set element order may vary).',
                runnable: true,
              },
            ],
          },
        ],
        dumbQuestions: [
          {
            q: "I'm a little confused by the `127.0.0.1` and `:5000` parts of the URL. What's the deal with those?",
            a: '`127.0.0.1` (also known as `localhost`) is the Internet loopback address—shorthand for "this exact computer, no matter what its real network IP is." `:5000` is the protocol port number. Production web servers normally listen on port `80` (which browsers assume automatically), while development servers pick high ports like `5000` or `8080` so they do not clash with system services.',
          },
          {
            q: 'Can I use a port other than 5000 when testing my Flask webapp?',
            a: 'Yes! `app.run(port=8080)` lets you pick another port, though sticking with Flask’s default `5000` keeps everything aligned with the test commands here.',
          },
        ],
        exercise: {
          prompt:
            'You want `do_search()` to respond to `/search4` and return the matching characters from `search4letters(...)` to the browser without Flask complaining about an unsupported return type. Which definition works?',
          options: [
            "@app.route('/search4') followed by return str(search4letters('life, the universe, and everything', 'eiru,!'))",
            "@app.route('search4') followed by return search4letters('life, the universe, and everything', 'eiru,!')",
            "@route('/search4') followed by return set(search4letters('life, the universe, and everything', 'eiru,!'))",
            "@app.route('/search4') followed by print(search4letters('life, the universe, and everything', 'eiru,!'))",
          ],
          answer:
            "@app.route('/search4') followed by return str(search4letters('life, the universe, and everything', 'eiru,!'))",
          explanation:
            'Routes in Flask must begin with `/` (`@app.route(\'/search4\')`), Flask views must `return` a response rather than only calling `print()`, and casting the returned `set` with `str(...)` gives Flask a string response it can send to the browser.',
        },
        toolbox: [
          'PyPI & pip install flask',
          'app = Flask(__name__)',
          '@app.route("/") function decorator',
          '127.0.0.1:5000 loopback & dev port',
          'str() cast for browser-ready responses',
        ],
      },
      {
        id: 'py-ch5-t2',
        title: 'HTML Forms & Jinja2 Template Inheritance',
        subtitle: 'base.html, entry.html, results.html, and render_template()',
        readTimeMinutes: 9,
        pdfPages: 'PDF pp. 252–260',
        storyHook:
          'Hardcoding `life, the universe, and everything` inside `do_search()` proves Flask works, but real users want a web form where they can type any phrase, pick custom letters, click "Do it!", and read a formatted results page.',
        sections: [
          {
            heading: 'Why Templates Beat Giant Python HTML Strings',
            body: [
              'One developer might try embedding huge multi-line HTML strings right inside Python functions. That works for three lines—then quickly turns into an unreadable mess when your app grows or when a designer wants to restyle the HTML.',
              'Instead, Flask ships with **Jinja2**, a text template engine that separates your Python logic from your HTML presentation. Even better, Jinja2 brings object-oriented **inheritance** to HTML: put shared page chrome in one `base.html` template, and let every other page extend it.',
            ],
            callout: {
              type: 'anatomy',
              title: 'Two Jinja2 Delimiters to Spot',
              text: '`{{ variable_name }}` marks a placeholder value injected when rendering—think of it like an argument passed into your HTML page. `{% statement %}` marks control directives such as `{% extends \'base.html\' %}` or `{% block body %} ... {% endblock %}`.',
            },
          },
          {
            heading: 'Building base.html, entry.html, and results.html',
            body: [
              'Our `base.html` sets up the standard HTML5 skeleton, injects `{{ the_title }}` in `<title>`, links `static/hf.css`, and reserves a replaceable `{% block body %}{% endblock %}` section.',
              'Both `entry.html` (our search input form) and `results.html` (our formatted output page) start with `{% extends \'base.html\' %}` and supply only the markup inside `{% block body %}`. Notice in `entry.html` that the form uses `<form method=\'POST\' action=\'/search4\'>` with input names `phrase` and `letters` (defaulting `value=\'aeiou\'`).',
            ],
            codeBlocks: [
              {
                title: 'templates/base.html — shared layout template',
                language: 'html',
                code: `<!doctype html>
<html>
    <head>
        <title>{{ the_title }}</title>
        <link rel="stylesheet" href="static/hf.css" />
    </head>
    <body>
        {% block body %}
        {% endblock %}
    </body>
</html>`,
                explanation:
                  'Any page inheriting from `base.html` automatically receives the stylesheet and HTML document shell.',
                runnable: false,
              },
              {
                title: 'templates/entry.html — HTML form inheriting base.html',
                language: 'html',
                code: `{% extends 'base.html' %}

{% block body %}

<h2>{{ the_title }}</h2>

<form method='POST' action='/search4'>
<table>
<p>Use this form to submit a search request:</p>
<tr><td>Phrase:</td><td><input name='phrase' type='TEXT' width='60'></td></tr>
<tr><td>Letters:</td><td><input name='letters' type='TEXT' value='aeiou'></td></tr>
</table>
<p>When you're ready, click this button:</p>
<p><input value='Do it!' type='SUBMIT'></p>
</form>

{% endblock %}`,
                explanation:
                  'Each `<input>` has a `name` attribute (`phrase`, `letters`). Those exact names become the keys Flask reads on submission!',
                runnable: false,
              },
              {
                title: 'templates/results.html — results display template',
                language: 'html',
                code: `{% extends 'base.html' %}

{% block body %}

<h2>{{ the_title }}</h2>

<p>You submitted the following data:</p>
<table>
<tr><td>Phrase:</td><td>{{ the_phrase }}</td></tr>
<tr><td>Letters:</td><td>{{ the_letters }}</td></tr>
</table>

<p>When "{{ the_phrase }}" is searched for "{{ the_letters }}", the following results are returned:</p>
<h3>{{ the_results }}</h3>

{% endblock %}`,
                explanation:
                  'Jinja2 replaces `{{ the_title }}`, `{{ the_phrase }}`, `{{ the_letters }}`, and `{{ the_results }}`—and automatically HTML-escapes special characters inside those values before sending the page.',
                runnable: false,
              },
            ],
          },
          {
            heading: 'Rendering Templates & Flask’s Required Folders',
            body: [
              'Let’s rename `hello_flask.py` to `vsearch4web.py` and import `render_template` from `flask`. Calling `render_template(\'entry.html\', the_title=\'...\')` reads the template, swaps in the Jinja2 arguments, and returns an HTML string.',
              'Before running `vsearch4web.py`, organize your `webapp/` directory carefully: Flask requires HTML templates to live inside a `templates/` folder and CSS/static assets to live inside a `static/` folder relative to your `.py` file.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Exact Folder Names Required',
              text: 'Flask looks specifically in `templates/` for `render_template()` files and in `static/` for URLs like `static/hf.css`. Put `entry.html` anywhere else and Flask will raise a `TemplateNotFound` error!',
            },
            codeBlocks: [
              {
                title: 'webapp/ folder layout and /entry route in vsearch4web.py',
                language: 'python',
                code: `# Expected folder structure:
# webapp/
#   vsearch4web.py
#   static/
#     hf.css
#   templates/
#     base.html
#     entry.html
#     results.html

from flask import Flask, render_template
from vsearch import search4letters

app = Flask(__name__)

@app.route('/')
def hello() -> str:
    return 'Hello world from Flask!'

@app.route('/search4')
def do_search() -> str:
    return str(search4letters('life, the universe, and everything', 'eiru,!'))

@app.route('/entry')
def entry_page() -> 'html':
    return render_template('entry.html',
                           the_title='Welcome to search4letters on the web!')

app.run()`,
                explanation:
                  'Visiting `http://127.0.0.1:5000/entry` renders the HTML form and automatically triggers a second browser GET for `/static/hf.css`.',
                runnable: false,
                expectedOutput: `127.0.0.1 - - [23/Nov/2015 21:55:59] "GET /entry HTTP/1.1" 200 -
127.0.0.1 - - [23/Nov/2015 21:55:59] "GET /static/hf.css HTTP/1.1" 304 -`,
              },
            ],
          },
        ],
        dumbQuestions: [
          {
            q: 'Is it possible to use Jinja2 to template textual data other than HTML?',
            a: 'Yes! Jinja2 is a general-purpose text template engine. Web apps are its most common use case, but you can just as easily use it to generate configuration files, emails, or Markdown reports.',
          },
          {
            q: 'Why did the terminal log show `304` instead of `200` for `static/hf.css`?',
            a: '`304` means "Not Modified"—your browser already had a cached copy of `hf.css` from an earlier page load, so Flask told it to reuse the cached stylesheet instead of downloading it again.',
          },
        ],
        exercise: {
          prompt:
            'In `entry.html`, which Jinja2 line pulls in the `<head>` and stylesheet wrapper from `base.html` without copying and pasting HTML boilerplate?',
          options: [
            "{% extends 'base.html' %}",
            "{{ extends 'base.html' }}",
            "{% include_base 'base.html' %}",
            "render_template('base.html')",
          ],
          answer: "{% extends 'base.html' %}",
          explanation:
            'Jinja2 template inheritance uses the statement tag `{% extends \'base.html\' %}` at the top of a child template, and then overrides named `{% block ... %}` regions.',
        },
        toolbox: [
          'Jinja2 template inheritance',
          'base.html / {% extends %} / {% block %}',
          '{{ placeholder }} template variables',
          'render_template() in Flask',
          'templates/ and static/ directory convention',
        ],
      },
      {
        id: 'py-ch5-t3',
        title: 'HTTP Status Codes, POST Data & request.form',
        subtitle: 'Fixing 405 Method Not Allowed, debug=True, and rendering results.html',
        readTimeMinutes: 9,
        pdfPages: 'PDF pp. 261–273',
        storyHook:
          'Your `/entry` page renders beautifully! You type `hitch-hiker`, click "Do it!"—and Flask slaps you with a `405 Method Not Allowed` error. Time to decode HTTP status codes and wire up `POST` properly.',
        sections: [
          {
            heading: 'Understanding HTTP Status Codes (100s–500s)',
            body: [
              'Every single HTTP response includes a three-digit status code explaining what happened on the server. When you clicked "Do it!", Flask logged `"POST /search4 HTTP/1.1" 405 -`.',
              'Codes in the 400s mean client errors—the server received a request it could not allow. Specifically, `405` means **Method Not Allowed**: your HTML form used `method=\'POST\'`, whereas `@app.route(\'/search4\')` only permits `GET` requests by default!',
            ],
            tablePreview: {
              title: 'The Five HTTP Status Code Categories',
              columns: ['Range', 'Category', 'Meaning', 'Examples in Our App'],
              rows: [
                ['100–199', 'Informational', 'Request received, server sharing protocol info', '100 Continue'],
                ['200–299', 'Success', 'Server understood and processed the request', '200 OK (/entry, /search4)'],
                ['300–399', 'Redirection', 'Resource handled elsewhere or cached', '302 Found (redirect), 304 Not Modified'],
                ['400–499', 'Client Error', 'Client asked for something invalid or disallowed', '404 Not Found, 405 Method Not Allowed'],
                ['500–599', 'Server Error', 'Server accepted request but crashed processing it', '500 Internal Server Error'],
              ],
              caption: 'Watch your Flask terminal log to inspect the HTTP status code on every request.',
            },
          },
          {
            heading: 'Accepting POST & Switching On Debug Mode',
            body: [
              'To let `/search4` accept form submissions, pass `methods=[\'POST\']` to `@app.route`: `@app.route(\'/search4\', methods=[\'POST\'])`. Notice HTML `<form>` uses singular `method=\'POST\'`, while Flask’s decorator uses plural `methods=[\'POST\']` (a Python list of strings).',
              'Tired of hitting `Ctrl+C` and restarting Python after every edit? Pass `debug=True` to `app.run(debug=True)`. Flask’s reloader watches your `.py` file and restarts automatically whenever you save valid code!',
            ],
            callout: {
              type: 'watch-out',
              title: 'Singular in HTML, Plural in Flask (and Watch Debug Mode!)',
              text: 'HTML forms write `method=\'POST\'`, while Flask requires `methods=[\'POST\']` as a list. Also remember: `debug=True` is fantastic for local development, because it shows interactive tracebacks and auto-reloads—never leave `debug=True` turned on in a public production server!',
            },
          },
          {
            heading: 'Reading Form Data via request.form & Rendering results.html',
            body: [
              'Once `/search4` accepts `POST`, our function is still returning hardcoded results! Import `request` from `flask`, then read `request.form[\'phrase\']` and `request.form[\'letters\']` using dictionary square-bracket syntax—each key matches the `name=` attribute in `entry.html`.',
              'Finally, change the annotation to `-> \'html\'`, store `title` and `results`, and return `render_template(\'results.html\', the_title=title, the_phrase=phrase, the_letters=letters, the_results=results,)`. Notice that optional trailing comma after `results`—Python allows it cleanly so adding arguments later creates cleaner diffs.',
              'Also notice: because `results.html` renders `{{ the_phrase }}` through Jinja2, Jinja2 automatically HTML-escapes special characters like `<` or `>` so user input cannot break your page structure (and in Chapter 6 you will call `escape()` directly when returning raw strings!).',
            ],
            codeBlocks: [
              {
                title: 'do_search() handling POST form data and rendering results.html',
                language: 'python',
                code: `from flask import Flask, render_template, request
from vsearch import search4letters

app = Flask(__name__)

@app.route('/search4', methods=['POST'])
def do_search() -> 'html':
    phrase = request.form['phrase']
    letters = request.form['letters']
    title = 'Here are your results:'
    results = str(search4letters(phrase, letters))
    return render_template('results.html',
                           the_title=title,
                           the_phrase=phrase,
                           the_letters=letters,
                           the_results=results,)`,
                explanation:
                  '`request.form` acts like a Python dictionary keyed by each HTML `<input>` element’s `name` attribute.',
                runnable: false,
                expectedOutput: `127.0.0.1 - - [23/Nov/2015 22:17:58] "POST /search4 HTTP/1.1" 200 -
Browser renders:
  Here are your results:
  Phrase: hitch-hiker
  Letters: aeiou
  When "hitch-hiker" is searched for "aeiou", the following results are returned:
  {'e', 'i'}`,
              },
              {
                title: 'Simulate request.form lookup + HTML escaping in Python',
                language: 'python',
                code: `import html
from vsearch import search4letters

# Simulated Flask request.form dictionary from POST body
form = {'phrase': 'hitch-hiker <script>', 'letters': 'aeiou'}

phrase = form['phrase']
letters = form['letters']
results = str(search4letters(phrase, letters))

print('Phrase (escaped like Jinja2):', html.escape(phrase))
print('Letters:', letters)
print('Results:', results)`,
                explanation:
                  'Run this in Python to see how dictionary lookup extracts form values and how Jinja2-style HTML escaping turns `<script>` into safe `&lt;script&gt;` text.',
                runnable: true,
              },
            ],
          },
        ],
        dumbQuestions: [
          {
            q: 'What if I need a Flask URL to support BOTH `GET` and `POST`?',
            a: 'Just list both strings in the `methods` list: `@app.route(\'/search4\', methods=[\'GET\', \'POST\'])`. Inside your function you can check `request.method` to tell them apart.',
          },
          {
            q: 'Wait—is the trailing comma after `the_results=results,` a syntax error?',
            a: 'Nope! Python explicitly allows (though does not require) a trailing comma in function calls, lists, tuples, and dictionaries. Many Python programmers include it on multi-line calls so adding another argument later never touches the previous line.',
          },
        ],
        exercise: {
          prompt:
            'After submitting `entry.html`, your Flask console prints `"POST /search4 HTTP/1.1" 405 -`. What fix resolves the `405` error?',
          options: [
            "Change @app.route('/search4') to @app.route('/search4', methods=['POST'])",
            "Change <form method='POST'> to <form methods='GET'>",
            'Pass debug=True to app.run()',
            'Wrap the return value of do_search() in str(...)',
          ],
          answer:
            "Change @app.route('/search4') to @app.route('/search4', methods=['POST'])",
          explanation:
            '`405 Method Not Allowed` happens because Flask routes default to `GET` only, while `entry.html` submits a `POST` request. Adding `methods=[\'POST\']` enables `POST` on `/search4`.',
        },
        toolbox: [
          'HTTP status codes (2xx, 3xx, 4xx, 5xx)',
          "methods=['POST'] on @app.route",
          'request.form["key"] dictionary access',
          'app.run(debug=True) auto-reloader',
          'Trailing commas in multi-line calls',
        ],
      },
      {
        id: 'py-ch5-t4',
        title: 'URL Routing Polish & Preparing for the Cloud',
        subtitle: 'Redirects vs. multiple routes, dunder.py, and if __name__ == "__main__":',
        readTimeMinutes: 8,
        pdfPages: 'PDF pp. 274–281',
        storyHook:
          'Right now, `/` still says `"Hello world from Flask!"` instead of showing your form. Even worse, if you upload `vsearch4web.py` straight to a cloud host like PythonAnywhere, your bare `app.run()` line will break deployment!',
        sections: [
          {
            heading: 'Redirect (302) vs. Decorating One Function with Two URLs',
            body: [
              'Most visitors type the root URL `/` expecting your main form. One quick fix is importing `redirect` from `flask` and returning `redirect(\'/entry\')` from `hello()`, which sends an HTTP `302` redirection telling the browser to make a second request to `/entry`.',
              'That works, but it costs two round-trips for every root visit (`GET /` -> `302`, then `GET /entry` -> `200`). Instead, Flask lets you stack multiple `@app.route` decorators right on top of `entry_page()`! Now both `/` and `/entry` serve the form in a single `200` response, and we can delete `hello()` and `redirect` completely.',
            ],
          },
          {
            heading: 'Why Cloud Hosts Hate Bare app.run()',
            body: [
              'When you deploy to a cloud platform like PythonAnywhere (hosted on AWS) or a production WSGI server, the platform does NOT run `python3 vsearch4web.py` directly.',
              'Instead, the cloud server **imports** your `vsearch4web.py` module and runs the `app` object itself. If `app.run(debug=True)` sits unguarded at the bottom of your file, importing your module tries to spin up Flask’s development server—and the cloud host refuses to start your app!',
              'Maintaining two separate copies of your file (one with `app.run()`, one without) is a recipe for bugs. Instead, Python gives us a clean one-line switch: `if __name__ == \'__main__\':`.',
            ],
            callout: {
              type: 'cloud-bridge',
              title: 'Cloud Deployment & WSGI Servers',
              text: 'Production Python web hosts (PythonAnywhere, AWS Elastic Beanstalk, Cloud Run with Gunicorn/uWSGI) import your module (`import vsearch4web`) to grab the `app` WSGI object. Wrapping `app.run(debug=True)` inside `if __name__ == \'__main__\':` guarantees local development starts the dev server while cloud WSGI servers cleanly import `app` without conflicts.',
            },
          },
          {
            heading: 'How "Dunder Name Dunder Main" Works (dunder.py)',
            body: [
              'Python automatically maintains the `__name__` variable in every file. When you execute `dunder.py` directly from the command line, Python sets `__name__` to `\'__main__\'`, so `if __name__ == \'__main__\':` evaluates to `True`.',
              'When another script (or a cloud WSGI server!) runs `import dunder`, Python sets `__name__` to the module’s name (`\'dunder\'`), so `if __name__ == \'__main__\':` evaluates to `False` and skips the local dev server!',
            ],
            codeBlocks: [
              {
                title: 'dunder.py — run directly vs. imported as a module',
                language: 'python',
                code: `print('We start off in:', __name__)
if __name__ == '__main__':
    print('And end up in:', __name__)`,
                explanation:
                  'Run directly here, `__name__` equals `\'__main__\'` so both `print()` statements execute. If another module ran `import dunder`, only the first line would print `We start off in: dunder`.',
                runnable: true,
              },
              {
                title: 'Complete Chapter 5 vsearch4web.py — local & cloud ready',
                language: 'python',
                code: `from flask import Flask, render_template, request
from vsearch import search4letters

app = Flask(__name__)

@app.route('/search4', methods=['POST'])
def do_search() -> 'html':
    phrase = request.form['phrase']
    letters = request.form['letters']
    title = 'Here are your results:'
    results = str(search4letters(phrase, letters))
    return render_template('results.html',
                           the_title=title,
                           the_phrase=phrase,
                           the_letters=letters,
                           the_results=results,)

@app.route('/')
@app.route('/entry')
def entry_page() -> 'html':
    return render_template('entry.html',
                           the_title='Welcome to search4letters on the web!')

if __name__ == '__main__':
    app.run(debug=True)`,
                explanation:
                  'With stacked `@app.route` decorators and the `if __name__ == \'__main__\':` guard, one single file works identically on your laptop and in the cloud.',
                runnable: false,
                expectedOutput: `* Running on http://127.0.0.1:5000/ (Press CTRL+C to quit)
127.0.0.1 - - [24/Nov/2015 16:59:10] "GET / HTTP/1.1" 200 -`,
              },
            ],
          },
        ],
        dumbQuestions: [
          {
            q: 'If a single function has two `@app.route` decorators, which URL actually triggers it?',
            a: 'Both! Flask checks the stacked routes (`/` and `/entry`) and invokes `entry_page()` whenever a request matches either one, returning a single `200` response without an extra `302` redirect.',
          },
          {
            q: 'Do I have to deploy to PythonAnywhere to follow along with the rest of the chapters?',
            a: 'Not at all—everything in Chapters 6–9 works right on your local computer, and the `if __name__ == \'__main__\':` guard keeps your app cloud-ready whenever you do decide to deploy.',
          },
        ],
        exercise: {
          prompt:
            'Suppose `vsearch4web.py` ends with `if __name__ == \'__main__\': app.run(debug=True)`. What happens when a cloud host runs `import vsearch4web`?',
          codeSnippet: `if __name__ == '__main__':
    app.run(debug=True)`,
          options: [
            "__name__ is 'vsearch4web', so the if condition is False and app.run() does NOT execute.",
            "__name__ is '__main__', so app.run(debug=True) launches the dev server immediately.",
            'Python raises a NameError because __name__ is only defined in scripts, not imported modules.',
            'Flask automatically removes debug=True whenever a module is imported.',
          ],
          answer:
            "__name__ is 'vsearch4web', so the if condition is False and app.run() does NOT execute.",
          explanation:
            'When Python imports a file as a module, `__name__` is set to the module name (`\'vsearch4web\'`), skipping the `if __name__ == \'__main__\':` block so the cloud WSGI server can manage serving `app`.',
        },
        toolbox: [
          'redirect() & 302 status',
          'Stacked @app.route decorators',
          "if __name__ == '__main__': guard",
          'Module import vs. direct execution',
        ],
      },
    ],
  },
  {
    id: 'py-ch6',
    track: 'python',
    numberLabel: 'Chapter 6',
    title: 'Storing and Manipulating Data: Where to Put Your Data',
    tagline:
      'Persist request logs in text files with open(), the with statement, escape(), split(), and Jinja2 tables.',
    summary:
      'Stop discarding webapp requests! Master Python file I/O using open/process/close and modes ("r", "w", "a", "x"), upgrade to automatic cleanup with the with statement, log Flask requests to vsearch.log, uncover disappearing <Request> tags via View Source and escape(), and parse pipe-delimited records with .split("|") to render a clean HTML table in viewlog.html.',
    topics: [
      {
        id: 'py-ch6-t1',
        title: 'File I/O Basics: Open, Process, Close & File Modes',
        subtitle: 'Writing and reading todos.txt with open(), print(file=...), and modes',
        readTimeMinutes: 8,
        pdfPages: 'PDF pp. 283–287',
        storyHook:
          'Every time someone searches with your webapp, `do_search()` computes the answer, sends back HTML, and immediately forgets everything. How many requests have we served? Which letters are most popular? To answer anything, we have to save our data first!',
        sections: [
          {
            heading: 'Python Supports Open, Process, Close',
            body: [
              'The simplest way to persist data in any language is a plain text file. Python supports the classic **open, process, close** workflow using the built-in `open()` function.',
              'Calling `todos = open(\'todos.txt\', \'a\')` opens `todos.txt` in **append mode** and returns a file stream (file handle). Passing `file=todos` to `print()` writes lines straight into that file stream instead of the screen, and calling `todos.close()` flushes and closes the file so no buffered data is lost.',
            ],
            callout: {
              type: 'watch-out',
              title: "Know Your Mode Before You Open: 'w' vs. 'a'!",
              text: 'Opening an existing file in write mode (`\'w\'`) immediately empties its contents before writing a single byte! Use append mode (`\'a\'`) to add lines onto the end, or exclusive creation (`\'x\'`) if you want Python to fail rather than overwrite an existing file.',
            },
            tablePreview: {
              title: 'Common Python open() File Modes',
              columns: ['Mode', 'Action', 'If File Does Not Exist', 'If File Already Exists'],
              rows: [
                ["'r'", 'Read text (default mode)', 'Raises FileNotFoundError', 'Reads from start of file'],
                ["'w'", 'Write text', 'Creates new empty file', 'Truncates (wipes!) file first'],
                ["'a'", 'Append text', 'Creates new empty file', 'Preserves data, writes at end'],
                ["'x'", 'Exclusive create & write', 'Creates new empty file', 'Raises FileExistsError'],
                ["'b' / '+'", 'Modifiers (e.g. wb, r+b)', 'Binary data / read+write', 'Depends on base mode'],
              ],
              caption: 'By default, Python opens files in text mode (\'rt\'); omit the second argument for \'r\'.',
            },
          },
          {
            heading: 'Reading Lines & Fixing the Extra-Newline Mystery',
            body: [
              'Because reading (`\'r\'`) is `open()`’s default mode, `tasks = open(\'todos.txt\')` opens the file for reading without needing a second argument. Passing `tasks` directly to a `for chore in tasks:` loop reads one line per iteration and stops cleanly at EOF.',
              'Notice one quirky detail: when you run `print(chore)`, your output gets double-spaced! Why? Each line read from the file already ends with a newline character (`\\n`), and `print()` adds a second newline by default. Pass `end=\'\'`—`print(chore, end=\'\')`—to suppress `print()`’s extra newline.',
            ],
            codeBlocks: [
              {
                title: 'Open, process, close with todos.txt (runnable in browser)',
                language: 'python',
                code: `# 1. Write/append tasks to todos.txt
todos = open('todos.txt', 'w')
print('Put out the trash.', file=todos)
print('Feed the cat.', file=todos)
todos.close()

todos = open('todos.txt', 'a')
print('Prepare tax return.', file=todos)
todos.close()

# 2. Read back line by line (suppressing extra newlines with end='')
tasks = open('todos.txt')
for chore in tasks:
    print(chore, end='')
tasks.close()`,
                explanation:
                  'Notice how `\'w\'` creates a fresh list, `\'a\'` appends `Prepare tax return.`, `close()` saves changes, and `end=\'\'` avoids blank lines between items.',
                runnable: true,
              },
            ],
          },
        ],
        dumbQuestions: [
          {
            q: "What's the deal with the extra blank lines when printing lines read from `todos.txt`?",
            a: 'Each line in `todos.txt` ends with `\\n`, and Python includes that `\\n` when reading `chore`. Since `print()` also appends a `\\n` by default, you get two newlines unless you pass `end=\'\'`.',
          },
          {
            q: 'Do I have to call `.close()` if I am only reading a file?',
            a: 'Closing is most critical when writing (forgetting `.close()` can leave data unwritten in a buffer), but it is still great habit to close read streams too—or even better, let `with` do it automatically on the next screen!',
          },
        ],
        exercise: {
          prompt:
            'Your webapp already has a `vsearch.log` file with yesterday’s searches, and you want to add today’s new searches to the bottom without erasing anything. Which `open()` call should you use?',
          options: [
            "open('vsearch.log', 'a')",
            "open('vsearch.log', 'w')",
            "open('vsearch.log', 'r')",
            "open('vsearch.log', 'x')",
          ],
          answer: "open('vsearch.log', 'a')",
          explanation:
            '`\'a\'` opens the file in append mode, preserving existing contents and adding new writes at the end. `\'w\'` would wipe the log, `\'r\'` cannot write, and `\'x\'` fails if the file already exists.',
        },
        toolbox: [
          'open(filename, mode)',
          "Modes: 'r', 'w', 'a', 'x'",
          'print(..., file=stream)',
          "end='' to suppress extra newlines",
          '.close() file stream',
        ],
      },
      {
        id: 'py-ch6-t2',
        title: 'The with Statement & Logging Requests to vsearch.log',
        subtitle: 'Automatic cleanup with `with`, log_request(), and building /viewlog',
        readTimeMinutes: 8,
        pdfPages: 'PDF pp. 287–295',
        storyHook:
          'Real Python code on GitHub almost never calls `.close()` manually—it uses the `with` statement instead. Let’s see why, and wire up `vsearch.log` logging and a `/viewlog` route inside `vsearch4web.py`!',
        sections: [
          {
            heading: 'A Better Open, Process, Close: The with Statement',
            body: [
              'Forgetting `.close()`—especially when an exception interrupts your function—can lose or corrupt written data. Python’s `with` statement solves this once and for all.',
              'Write `with open(\'todos.txt\') as tasks:` and indent your processing code underneath. The `with` statement hooks into Python’s **context management protocol** so Python automatically calls `tasks.close()` the instant the indented suite finishes—no manual `.close()` required!',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Why Pythonistas Always Use `with` for Files',
              text: '`with open(...) as var:` guarantees cleanup when the indented block exits, whether it finishes normally or hits an error. Less boilerplate, zero forgotten `.close()` calls.',
            },
            codeBlocks: [
              {
                title: 'Comparing open/close vs. the Pythonic `with` statement',
                language: 'python',
                code: `# Seed todos.txt cleanly using with, then read it back
with open('todos.txt', 'w') as todos:
    print('Put out the trash.', file=todos)
    print('Feed the cat.', file=todos)
    print('Prepare tax return.', file=todos)

# Read todos.txt with automatic close():
with open('todos.txt') as tasks:
    for chore in tasks:
        print(chore, end='')`,
                explanation:
                  'Notice `.close()` never appears anywhere—`with` automatically flushes and closes `todos` and `tasks` as each suite ends.',
                runnable: true,
              },
            ],
          },
          {
            heading: 'Logging Web Requests & Adding /viewlog',
            body: [
              'Let’s add `def log_request(req: \'flask_request\', res: str) -> None:` to `vsearch4web.py`. Inside, `with open(\'vsearch.log\', \'a\') as log:` calls `print(req, res, file=log)`, and `do_search()` invokes `log_request(request, results)` right before returning `render_template(...)`.',
              'Rather than leaving your browser to inspect `vsearch.log` in a text editor, let’s also add a `/viewlog` route (`view_the_log() -> str`) that opens `vsearch.log` and calls `log.read()` to pull the entire file into a string "in one go."',
              'Now submit three searches (`hitch-hiker` / `aeiou`, `life, the universe, and everything` / `aeiou`, `galaxy` / `xyz`), then visit `/viewlog`. Wait a second... only `{\'e\', \'i\'} {\'i\', \'e\', \'u\', \'a\'} {\'x\', \'y\'}` appears! Where did our request data go?!',
            ],
            callout: {
              type: 'anatomy',
              title: 'Function Annotations Are Documentation, Not Constraints',
              text: 'Annotations like `req: \'flask_request\'` and `-> None` tell fellow programmers what types a function expects and returns. The Python interpreter does not enforce them at runtime—they exist to make code readable.',
            },
            codeBlocks: [
              {
                title: 'Adding log_request() and /viewlog to vsearch4web.py',
                language: 'python',
                code: `def log_request(req: 'flask_request', res: str) -> None:
    with open('vsearch.log', 'a') as log:
        print(req, res, file=log)

@app.route('/search4', methods=['POST'])
def do_search() -> 'html':
    phrase = request.form['phrase']
    letters = request.form['letters']
    title = 'Here are your results:'
    results = str(search4letters(phrase, letters))
    log_request(request, results)
    return render_template('results.html',
                           the_title=title,
                           the_phrase=phrase,
                           the_letters=letters,
                           the_results=results,)

@app.route('/viewlog')
def view_the_log() -> str:
    with open('vsearch.log') as log:
        contents = log.read()
    return contents`,
                explanation:
                  'Logging writes both `req` and `res` to `vsearch.log`, yet `/viewlog` mysteriously hides the `req` data in your browser!',
                runnable: false,
                expectedOutput: `Browser displays at /viewlog:
{'e', 'i'} {'i', 'e', 'u', 'a'} {'x', 'y'}
(Wait... where did the request data go?!)`,
              },
            ],
          },
        ],
        dumbQuestions: [
          {
            q: 'I checked Python projects on GitHub and nearly all of them use `with` instead of calling `.close()`. Is `open`/`close` deprecated?',
            a: '`open()` and `.close()` still work fine, and `with` actually calls `.close()` for you behind the scenes! Programmers strongly prefer `with` because it prevents accidental resource leaks and data loss if you forget `.close()`.',
          },
          {
            q: 'What is the difference between `log.read()` and `for line in log:`?',
            a: '`log.read()` reads the entire file into one single string in memory at once. Iterating with `for line in log:` streams one line at a time, which is much friendlier on memory for large files.',
          },
        ],
        exercise: {
          prompt:
            'Look at `with open(\'vsearch.log\', \'a\') as log: print(req, res, file=log)`. When does `vsearch.log` get closed?',
          options: [
            'Automatically as soon as the indented with block finishes executing',
            'Only when the Flask server shuts down with Ctrl+C',
            'Never—you still have to add log.close() underneath',
            'Only when someone visits /viewlog',
          ],
          answer: 'Automatically as soon as the indented with block finishes executing',
          explanation:
            'The `with` statement follows the context management protocol and automatically calls `log.close()` the moment its suite ends.',
        },
        toolbox: [
          'with open(...) as var:',
          'Automatic file stream closing',
          'log_request(req, res)',
          'file.read() whole-file string read',
          '-> None return annotation',
        ],
      },
      {
        id: 'py-ch6-t3',
        title: 'View Source, HTML Escaping (escape) & dir(req)',
        subtitle: 'Solving the disappearing <Request> mystery and picking useful request attributes',
        readTimeMinutes: 8,
        pdfPages: 'PDF pp. 295–300',
        storyHook:
          'Your `/viewlog` page insists only `{\'e\', \'i\'}` is in the log—yet `vsearch.log` definitely contains the request object! Right-click in your browser and choose **View Page Source** to catch the invisible culprit red-handed.',
        sections: [
          {
            heading: 'Examine Raw Data with View Source & escape()',
            body: [
              'Viewing the page source reveals what really arrived: `<Request \'http://localhost:5000/search4\' [POST]> {\'i\', \'e\'}`—highlighted in angry red by the browser! Because it starts with `<` and ends with `>`, your browser thinks `<Request ...>` is an HTML tag, does not recognize it, and silently hides it.',
              'The fix is **HTML escaping**: translating `<` into `&lt;` and `>` into `&gt;` so browsers render literal angle brackets instead of treating them as tags. Import `escape` from `flask` (inherited from Jinja2/MarkupSafe) and return `escape(contents)` in `view_the_log()`. Note that `escape()` returns a `Markup` object that behaves just like a string.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Always Escape Untrusted or Raw Text in HTML',
              text: 'Returning unescaped raw text containing `<` or `>` does not just swallow `<Request>` tags—it also lets malicious `<script>` tags execute in a user’s browser (XSS). Calling `escape()` neutralizes HTML brackets into harmless `&lt;` and `&gt;` entities.',
            },
            codeBlocks: [
              {
                title: 'Using escape() in /viewlog to reveal raw request data',
                language: 'python',
                code: `from flask import Flask, render_template, request, escape
...
@app.route('/viewlog')
def view_the_log() -> str:
    with open('vsearch.log') as log:
        contents = log.read()
    return escape(contents)`,
                explanation:
                  'Calling `escape(contents)` translates `<Request ...>` into `&lt;Request ...&gt;`, making every logged line visible in the browser.',
                runnable: false,
                expectedOutput: `<Request 'http://localhost:5000/search4' [POST]> {'i', 'e'}
<Request 'http://localhost:5000/search4' [POST]> {'i', 'e', 'u', 'a'}
<Request 'http://localhost:5000/search4' [POST]> {'a'}`,
              },
              {
                title: 'Test HTML escaping and dir() introspection in Python',
                language: 'python',
                code: `import html

raw_line = "<Request 'http://localhost:5000/search4' [POST]> {'i', 'e'}"
print('Escaped for browser:', html.escape(raw_line))

# Just like calling dir(req) in Flask to discover attributes:
sample_attrs = [attr for attr in dir(raw_line) if not attr.startswith('_')]
print('First 8 public string attributes:', sample_attrs[:8])`,
                explanation:
                  'Python’s built-in `html.escape()` performs the same HTML entity translation outside Flask, and `dir()` reveals an object’s available attributes and methods.',
                runnable: true,
              },
            ],
          },
          {
            heading: 'Looking Inside the Request Object with dir(req)',
            body: [
              'Now that `<Request \'http://localhost:5000/search4\' [POST]>` actually renders, we realize a second problem: every single logged request looks identical! Logging the whole `req` object summary does not tell us what the user searched, what IP they came from, or what browser they used.',
              'Remember how `dir()` inspects any Python object? Temporarily logging `str(dir(req))` dumps all of `req`’s attributes—messy, yes, but it lets us cherry-pick the exact three attributes we want to log:',
              '`req.form` captures the submitted HTML form data (`ImmutableMultiDict`, which acts just like a Python dictionary).',
              '`req.remote_addr` captures the IP address the browser sent the request from.',
              '`req.user_agent` captures the identity string of the user’s web browser.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Inspect Unfamiliar Objects with dir()',
              text: 'Whenever a library hands you an unfamiliar object (like Flask’s `request`), `dir(obj)` lists all of its attributes and methods—skip the leading-underscore dunders to quickly spot useful properties like `.form`, `.remote_addr`, and `.user_agent`.',
            },
          },
        ],
        dumbQuestions: [
          {
            q: 'What is that `Markup(...)` type Flask’s `escape()` returns?',
            a: 'Flask/Jinja2’s `Markup` class is a subclass of `str` that marks text as already HTML-safe. You can treat it just like any normal Python string.',
          },
          {
            q: 'Wait—what is an `ImmutableMultiDict` when logging `req.form`?',
            a: 'It is Flask’s read-only dictionary-like wrapper for submitted form values. You access keys using regular square brackets like `req.form[\'phrase\']` and `req.form[\'letters\']`.',
          },
        ],
        exercise: {
          prompt:
            'Why did `<Request \'http://localhost:5000/search4\' [POST]>` disappear when `/viewlog` returned raw `vsearch.log` text without `escape()`?',
          options: [
            'The browser interpreted <Request ...> as an unknown HTML tag and ignored it during rendering.',
            'Flask strips any string containing http:// before sending HTTP responses.',
            'with open(...) skipped the request object when saving to vsearch.log.',
            'Python sets cannot be stored on the same line as a Request object.',
          ],
          answer:
            'The browser interpreted <Request ...> as an unknown HTML tag and ignored it during rendering.',
          explanation:
            'Anything inside `<` and `>` is parsed as an HTML tag by the browser unless you escape `<` to `&lt;` and `>` to `&gt;` using `escape()`.',
        },
        toolbox: [
          'Browser View Page Source debugging',
          'escape() -> Markup (&lt; / &gt;)',
          'std lib html.escape()',
          'dir(req) object inspection',
          'req.form, req.remote_addr, req.user_agent',
        ],
      },
      {
        id: 'py-ch6-t4',
        title: 'Pipe-Delimited Logs, .split("|") & HTML Tables in viewlog.html',
        subtitle: 'Single-line delimited logging, list of lists in one pass, and Jinja2 {% for %} loops',
        readTimeMinutes: 10,
        pdfPages: 'PDF pp. 301–320',
        storyHook:
          'Four separate `print()` lines per request makes parsing awkward, and dumping one huge escaped blob onto `/viewlog` makes your eyes bleed. Let’s pack each request onto one pipe-delimited line and turn it into a crisp HTML table!',
        sections: [
          {
            heading: "One Line Per Request with print(..., sep='|')",
            body: [
              'Logging `req.form`, `req.remote_addr`, `req.user_agent`, and `res` on four separate lines forces any reader to read four lines per request. Packing all four onto a single line with a **delimiter** makes each line one self-contained record.',
              'Spaces, commas, colons, and semicolons all appear naturally inside phrases or browser user-agent strings—so CloudOps Labs picked the vertical bar (`|`). Even better, instead of four `print(..., end=\'|\')` calls, pass `sep=\'|\'` to one `print()` call: `print(req.form, req.remote_addr, req.user_agent, res, file=log, sep=\'|\')`. (Yes, it is 80 characters vs. PEP 8’s 79-character guideline—a pragmatic trade-off!)',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Picking a Safe Delimiter (and PEP 8 Flexibility)',
              text: 'Choose a delimiter like `|` that rarely appears inside your data. And remember: PEP 8 is a style guide, not a strict compiler rule—an 80-character readable one-liner is fine when four clunky `print` calls would be worse.',
            },
          },
          {
            heading: 'Turning Lines into a List of Lists in a Single Pass',
            body: [
              'Just as `\'|\'.join(names)` combines a list of strings into one pipe-delimited string, `line.split(\'|\')` splits a delimited string back into a list of substrings!',
              'Why not call `contents = log.readlines()` and convert each string in a second loop? Because `readlines()` already loops through the file once—looping again doubles the work as your log grows. Instead, build a **list of lists** in one pass while iterating `for line in log:`: append an empty inner list `contents.append([])`, split on `\'|\'`, and run `contents[-1].append(escape(item))`.',
              'If `contents[-1].append(escape(item))` makes your head spin, read it from the inside out, right to left: take `item`, escape it with `escape(item)`, then `.append()` it to the newest inner list (`contents[-1]`).',
            ],
            codeBlocks: [
              {
                title: 'Pipe-delimited logging + single-pass split into a list of lists (runnable)',
                language: 'python',
                code: `import html

# Simulate log_request writing 2 pipe-delimited lines with sep='|'
sample_requests = [
    ("ImmutableMultiDict([('phrase', 'hitch-hiker'), ('letters', 'aeiou')])",
     '127.0.0.1', 'Mozilla/5.0 Safari/601.3.9', "{'e', 'i'}"),
    ("ImmutableMultiDict([('phrase', 'galaxy <test>'), ('letters', 'xyz')])",
     '127.0.0.1', 'Mozilla/5.0 Chrome/47.0', "{'x', 'y'}"),
]

with open('vsearch.log', 'w') as log:
    for form, ip, ua, res in sample_requests:
        print(form, ip, ua, res, file=log, sep='|')

# Single-pass parse into a list of lists with HTML escaping
contents = []
with open('vsearch.log') as log:
    for line in log:
        contents.append([])
        for item in line.split('|'):
            contents[-1].append(html.escape(item.strip()))

for row in contents:
    print(row)`,
                explanation:
                  'Run this to watch `sep=\'|\'` write single-line records and `line.split(\'|\')` + `contents[-1].append(...)` rebuild a structured list of lists in a single loop.',
                runnable: true,
              },
            ],
          },
          {
            heading: 'Rendering an HTML Table in viewlog.html with Jinja2',
            body: [
              'Now that `contents` is a list of rows (and each row is a list of 4 escaped fields), let’s hand it to a new Jinja2 template called `viewlog.html` that inherits from `base.html`.',
              'Inside `viewlog.html`, Jinja2 `{% for ... %}` loops build the `<table>`, `<tr>`, `<th>` header cells, and `<td>` data cells. Unlike Python, Jinja2 `for` loops do NOT use a trailing colon (`:`) and MUST end with `{% endfor %}` because HTML ignores indentation.',
              'In `vsearch4web.py`, `view_the_log()` creates `titles = (\'Form Data\', \'Remote_addr\', \'User_agent\', \'Results\')` and returns `render_template(\'viewlog.html\', ...)`. Still, notice what we have not solved yet: answering analytics questions like "which browser is used most?" from pipe-delimited text requires custom parsing code—which is why Chapter 7 upgrades us to a real SQL database!',
            ],
            tablePreview: {
              title: 'What /viewlog Renders in the Browser',
              columns: ['Form Data', 'Remote_addr', 'User_agent', 'Results'],
              rows: [
                [
                  "ImmutableMultiDict([('phrase', 'hitch-hiker'), ('letters', 'aeiou')])",
                  '127.0.0.1',
                  'Mozilla/5.0 ... Chrome/47.0.2526.106 Safari/537.36',
                  "{'e', 'i'}",
                ],
                [
                  "ImmutableMultiDict([('phrase', 'life, the universe, and everything'), ('letters', 'aeiou')])",
                  '127.0.0.1',
                  'Mozilla/5.0 ... Chrome/47.0.2526.106 Safari/537.36',
                  "{'e', 'a', 'u', 'i'}",
                ],
                [
                  "ImmutableMultiDict([('phrase', 'galaxy'), ('letters', 'xyz')])",
                  '127.0.0.1',
                  'Mozilla/5.0 ... Chrome/47.0.2526.106 Safari/537.36',
                  "{'x', 'y'}",
                ],
              ],
              caption: 'Each line from vsearch.log becomes one <tr> row and four <td> cells.',
            },
            codeBlocks: [
              {
                title: 'templates/viewlog.html — Jinja2 nested {% for %} table',
                language: 'html',
                code: `{% extends 'base.html' %}

{% block body %}

<h2>{{ the_title }}</h2>

<table>
    <tr>
        {% for row_title in the_row_titles %}
            <th>{{row_title}}</th>
        {% endfor %}
    </tr>
    {% for log_row in the_data %}
        <tr>
            {% for item in log_row %}
                <td>{{item}}</td>
            {% endfor %}
        </tr>
    {% endfor %}
</table>

{% endblock %}`,
                explanation:
                  'Notice how `viewlog.html` works for ANY number of columns or rows—a flexible design that pays off hugely in Chapter 9!',
                runnable: false,
              },
              {
                title: 'Final Chapter 6 log_request() and view_the_log() in vsearch4web.py',
                language: 'python',
                code: `def log_request(req: 'flask_request', res: str) -> None:
    with open('vsearch.log', 'a') as log:
        print(req.form, req.remote_addr, req.user_agent, res, file=log, sep='|')

@app.route('/viewlog')
def view_the_log() -> 'html':
    contents = []
    with open('vsearch.log') as log:
        for line in log:
            contents.append([])
            for item in line.split('|'):
                contents[-1].append(escape(item))
    titles = ('Form Data', 'Remote_addr', 'User_agent', 'Results')
    return render_template('viewlog.html',
                           the_title='View Log',
                           the_row_titles=titles,
                           the_data=contents,)`,
                explanation:
                  'Remember to update the return annotation on `view_the_log` from `str` to `\'html\'` now that it renders `viewlog.html`.',
                runnable: false,
                expectedOutput:
                  'Browser renders a styled 4-column HTML table at http://127.0.0.1:5000/viewlog',
              },
            ],
          },
        ],
        dumbQuestions: [
          {
            q: 'How are Jinja2 `{% for %}` loops different from normal Python `for` loops?',
            a: 'Two differences: Jinja2 does not put a colon (`:`) at the end of the `for` line because `%}` closes the tag, and Jinja2 requires an explicit `{% endfor %}` tag since HTML templates do not rely on indentation for block structure.',
          },
          {
            q: 'Why does `contents[-1]` always refer to the current row?',
            a: 'Right before the inner loop starts splitting `line`, `contents.append([])` pushes a brand-new empty list onto the end of `contents`. In Python indexing, `-1` always selects the last item—so `contents[-1]` is that newly added row list!',
          },
        ],
        exercise: {
          prompt:
            'Look at `contents[-1].append(escape(item))` inside the `for item in line.split(\'|\'):` loop. In what order does Python evaluate it?',
          options: [
            'Inside out, right to left: first escape(item), then .append(...) onto the last inner list in contents',
            'Left to right: first creates contents[-1], then calls split on escape',
            'It overwrites the first item contents[0] on every line of the file',
            'It joins all items back into a single string before appending',
          ],
          answer:
            'Inside out, right to left: first escape(item), then .append(...) onto the last inner list in contents',
          explanation:
            'Python evaluates the argument `escape(item)` first, then calls `.append()` on the list returned by `contents[-1]` (the most recently appended row).',
        },
        toolbox: [
          "print(..., sep='|') delimited logging",
          "line.split('|') & '|'.join()",
          'Single-pass list of lists',
          'contents[-1].append(escape(item))',
          'Jinja2 {% for %} / {% endfor %} tables',
        ],
      },
    ],
  },
  {
    id: 'py-ch7',
    track: 'python',
    numberLabel: 'Chapter 7',
    title: 'Using a Database: Putting Python’s DB-API to Use',
    tagline:
      'Replace flat log files with MySQL using Python’s standard DB-API, parameterized SQL, and clean setup/teardown.',
    summary:
      'Move your webapp log data from text files into a relational MySQL database. Learn Python’s database-agnostic DB-API layer, install mysql.connector, design vsearchlogDB and the log table, execute parameterized queries with %s placeholders, commit and fetch tuples cleanly—and discover the Setup/Do/Teardown pattern waiting to be reused.',
    topics: [
      {
        id: 'py-ch7-t1',
        title: 'Why a Relational Database & Python’s DB-API',
        subtitle: 'Avoiding database lock-in with DB-API and installing mysql.connector',
        readTimeMinutes: 7,
        pdfPages: 'PDF pp. 321–326',
        storyHook:
          'Sure, you could write 50 lines of Python loops to count browser types and popular letters inside `vsearch.log`—or you could let a relational database answer those questions in one SQL query! First, let’s see how Python talks to any SQL database cleanly.',
        sections: [
          {
            heading: 'Four Tasks to Database-Enable Your Webapp',
            body: [
              'Moving `vsearch4web.py` from `vsearch.log` to MySQL takes four concrete steps:',
              'Step 1: Install the MySQL (or MariaDB) database server.',
              'Step 2: Install a MySQL database driver for Python.',
              'Step 3: Create our webapp’s database (`vsearchlogDB`) and `log` table.',
              'Step 4: Write DB-API Python code to insert and query rows.',
            ],
          },
          {
            heading: 'How Python’s DB-API Prevents Lock-In',
            body: [
              'Python ships with a standardized specification for talking to relational databases called **DB-API**. DB-API gives you a consistent Python interface—`connect()`, `cursor()`, `execute()`, `commit()`, `fetchall()`, `close()`—no matter which database engine sits underneath.',
              'Your code talks to Python’s DB-API, DB-API talks through a database-specific driver (like Oracle’s `mysql.connector` or `PyMySQL`), and the driver speaks directly to MySQL. Because of that abstraction layer, swapping MySQL for MariaDB, PostgreSQL, or built-in SQLite mostly only changes your driver import and connection dictionary!',
            ],
            callout: {
              type: 'cloud-bridge',
              title: 'Databases in Cloud Architecture',
              text: 'In cloud deployments (AWS RDS, Google Cloud SQL, Azure Database for MySQL), storing logs on local disk inside `vsearch.log` fails the moment containers restart or scale across multiple servers. Moving logs to a central MySQL database keeps state durable and queryable across every web instance.',
            },
          },
          {
            heading: 'Installing the MySQL-Connector/Python Driver',
            body: [
              'Every major database vendor provides a DB-API driver for Python. For MySQL, Oracle maintains the official **MySQL-Connector/Python** driver (installed via `setup.py install` from Oracle’s Platform Independent archive in this lesson, or via `pip install mysql-connector-python` in modern Python environments).',
              'Do not worry if you see `"Not Installing C Extension"` during setup—that just means you installed the pure-Python driver, which runs everywhere without needing a C compiler.',
            ],
            codeBlocks: [
              {
                title: 'Installing MySQL-Connector/Python from the Platform Independent archive',
                language: 'bash',
                code: `# On Windows (Administrator prompt inside mysql-connector-python folder):
C:\\> py -3 setup.py install

# On macOS or Linux:
$ sudo -H python3 setup.py install`,
                explanation:
                  'Look for `running build_py` and `Writing ... mysql_connector_python` to confirm `mysql.connector` is installed.',
                runnable: false,
                expectedOutput: `running install
Not Installing C Extension
running build
running build_py
running install_lib`,
              },
            ],
          },
        ],
        dumbQuestions: [
          {
            q: 'Can I use MariaDB, PostgreSQL, or SQLite instead of MySQL?',
            a: 'MariaDB is a drop-in clone of MySQL (even the CloudOps Labs DevOps team loves MariaDB!) and works identically with `mysql.connector`. PostgreSQL and built-in single-user SQLite also speak SQL through Python’s DB-API, though driver names and minor SQL syntax details (like `%s` vs `?` placeholders or `auto_increment`) vary slightly.',
          },
          {
            q: 'Wait—is adding two layers (DB-API + driver) between Python and MySQL slow?',
            a: 'The overhead is negligible compared to network and disk I/O, and the payoff is huge: you avoid database lock-in and do not have to relearn a brand-new Python API for every database vendor.',
          },
        ],
        exercise: {
          prompt:
            'What is the main advantage of writing database code against Python’s standard DB-API instead of a proprietary vendor-only API?',
          options: [
            'Your Python database workflow stays consistent across MySQL, MariaDB, PostgreSQL, and SQLite, avoiding vendor lock-in.',
            'DB-API automatically converts Python text files into SQL databases without running a server.',
            'DB-API eliminates the need to write any SQL strings like SELECT or INSERT.',
            'DB-API automatically installs MySQL Server onto your operating system.',
          ],
          answer:
            'Your Python database workflow stays consistent across MySQL, MariaDB, PostgreSQL, and SQLite, avoiding vendor lock-in.',
          explanation:
            'DB-API provides a common Python abstraction (`connect`, `cursor`, `execute`, `commit`, `fetchall`, `close`) implemented by each database driver.',
        },
        toolbox: [
          'Python DB-API abstraction layer',
          'MySQL-Connector/Python driver',
          'Pure Python vs. C extension drivers',
          'Vendor-neutral connect/cursor/execute workflow',
        ],
      },
      {
        id: 'py-ch7-t2',
        title: 'Designing vsearchlogDB & Creating the log Table',
        subtitle: 'MySQL console setup, least-privilege user, and the 7-column log schema',
        readTimeMinutes: 7,
        pdfPages: 'PDF pp. 327–329',
        storyHook:
          'Remember how Chapter 6 crammed `phrase` and `letters` together inside `ImmutableMultiDict(...)`? Now that we have a real relational database, every field gets its own clean, typed column—plus automatic IDs and timestamps for free!',
        sections: [
          {
            heading: 'Creating the Database & a Dedicated App User',
            body: [
              'Start the MySQL console as administrator (`mysql -u root -p`), create the database with `create database vsearchlogDB;`, and then create a dedicated database account for our webapp instead of connecting as `root` (connecting apps as `root` is bad security practice).',
              '`grant all on vsearchlogDB.* to \'vsearch\' identified by \'vsearchpasswd\';` gives the `vsearch` user full privileges *only* inside `vsearchlogDB`. Remember: every command in the MySQL console must end with a semicolon (`;`)!',
            ],
            callout: {
              type: 'watch-out',
              title: 'Least Privilege & Trailing Semicolons',
              text: 'Never put `root` credentials in your webapp! Create a dedicated user (`vsearch`) scoped strictly to `vsearchlogDB.*`. Also remember that pressing Enter in the `mysql>` console prints `->` and waits until you type `;`.',
            },
          },
          {
            heading: 'Designing the 7-Column log Table Schema',
            body: [
              'Log back in as our new user (`mysql -u vsearch -p vsearchlogDB`) and create a single table named `log`. Alongside our five request columns (`phrase`, `letters`, `ip`, `browser_string`, `results`), add two database-managed columns:',
              '`id int auto_increment primary key` gives every logged search a unique sequential ID automatically.',
              '`ts timestamp default current_timestamp` automatically stamps the exact date and time MySQL inserts the row.',
            ],
            codeBlocks: [
              {
                title: 'MySQL console commands to create vsearchlogDB, user, and log table',
                language: 'sql',
                code: `-- As root:
CREATE DATABASE vsearchlogDB;
GRANT ALL ON vsearchlogDB.* TO 'vsearch' IDENTIFIED BY 'vsearchpasswd';

-- Logged in as vsearch (mysql -u vsearch -p vsearchlogDB):
CREATE TABLE log (
    id INT AUTO_INCREMENT PRIMARY KEY,
    ts TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    phrase VARCHAR(128) NOT NULL,
    letters VARCHAR(32) NOT NULL,
    ip VARCHAR(16) NOT NULL,
    browser_string VARCHAR(256) NOT NULL,
    results VARCHAR(64) NOT NULL
);

DESCRIBE log;`,
                explanation:
                  'Notice how `phrase` and `letters` are now separate columns instead of being buried inside one `ImmutableMultiDict` string.',
                runnable: false,
                expectedOutput: 'Query OK, 0 rows affected (0.02 sec)',
              },
            ],
            tablePreview: {
              title: 'MySQL Output of DESCRIBE log;',
              columns: ['Field', 'Type', 'Null', 'Key', 'Default', 'Extra'],
              rows: [
                ['id', 'int(11)', 'NO', 'PRI', null, 'auto_increment'],
                ['ts', 'timestamp', 'NO', '', 'CURRENT_TIMESTAMP', ''],
                ['phrase', 'varchar(128)', 'NO', '', null, ''],
                ['letters', 'varchar(32)', 'NO', '', null, ''],
                ['ip', 'varchar(16)', 'NO', '', null, ''],
                ['browser_string', 'varchar(256)', 'NO', '', null, ''],
                ['results', 'varchar(64)', 'NO', '', null, ''],
              ],
              caption: 'Verify the table structure matches your application expectations before writing Python DB code.',
            },
          },
        ],
        dumbQuestions: [
          {
            q: 'Do we have to compute `id` and `ts` in Python before inserting a row?',
            a: 'Nope! Because `id` has `auto_increment` and `ts` has `default current_timestamp`, MySQL fills both columns in automatically whenever we insert the other five fields.',
          },
          {
            q: 'Why make `phrase` `varchar(128)` instead of plain `text`?',
            a: '`varchar(N)` sets a variable-length string with a sensible maximum size (like 128 chars for phrases or 16 chars for IPv4 addresses), keeping storage tidy while validating schema limits.',
          },
        ],
        exercise: {
          prompt:
            'When inserting a new search record into `log`, which two columns does MySQL automatically populate for you?',
          options: [
            'id (auto_increment primary key) and ts (default current_timestamp)',
            'ip and browser_string',
            'phrase and letters',
            'ts and results',
          ],
          answer: 'id (auto_increment primary key) and ts (default current_timestamp)',
          explanation:
            'Your Python `INSERT` specifies `(phrase, letters, ip, browser_string, results)`, while MySQL automatically generates `id` and `ts`.',
        },
        toolbox: [
          'create database vsearchlogDB;',
          'Dedicated vsearch MySQL user',
          'create table log (...)',
          'auto_increment primary key',
          'default current_timestamp',
          'describe log;',
        ],
      },
      {
        id: 'py-ch7-t3',
        title: 'DB-API in Action: connect, cursor, execute (%s), commit, fetchall, close',
        subtitle: 'The 6-step DB-API workflow, **dbconfig unpacking, and parameterized SQL',
        readTimeMinutes: 9,
        pdfPages: 'PDF pp. 330–336',
        storyHook:
          'Your `log` table is waiting in MySQL! Now let’s walk through the six DB-API steps from Python’s `>>>` shell—from unpacking `**dbconfig` to sending reusable SQL queries with `%s` placeholders.',
        sections: [
          {
            heading: 'Steps 1–4: Connection Config, Driver Import, connect(**dbconfig), and cursor()',
            body: [
              'Step 1: Put your four connection keys (`host`, `user`, `password`, `database`) into a dictionary called `dbconfig`.',
              'Step 2: Run `import mysql.connector` to load the MySQL DB-API driver.',
              'Step 3: Open the connection via `conn = mysql.connector.connect(**dbconfig)`.',
              'Step 4: Open a cursor via `cursor = conn.cursor()`.',
              'If you come from C/C++, do not panic at `**dbconfig`! Python has no pointers—`**` expands a dictionary into keyword arguments (`host=\'127.0.0.1\', user=\'vsearch\', ...`). And think of `cursor` as the database equivalent of Chapter 6’s file stream: you send SQL through it and pull results back out.',
            ],
          },
          {
            heading: 'Step 5: _SQL Triple-Quoted Strings, %s Placeholders & fetchall()',
            body: [
              'Assign multi-line SQL to a triple-quoted string variable (`_SQL = """..."""`) and execute it via `cursor.execute(_SQL)`. Calling `cursor.fetchall()` returns all matching rows as a **list of tuples**—even a single value like `show tables` comes back as `[(\'log\',)]`!',
              'Never hardcode user values directly inside `_SQL`. Instead, place `%s` placeholders in the SQL string and pass a **single tuple** of values as the second argument to `cursor.execute(_SQL, (val1, val2, ...))`. Remember: `cursor.execute` takes at most two arguments, which is why the outer parentheses wrapping the 5 values into one tuple are mandatory!',
            ],
            callout: {
              type: 'watch-out',
              title: 'Two Arguments Only & Always Use Placeholders!',
              text: '`cursor.execute(_SQL, (phrase, letters, ip, browser, res))` passes ONE SQL string and ONE tuple of 5 items. Never glue user input directly into SQL strings with `+` or f-strings—parameter placeholders (`%s`) let DB-API safely substitute values and stop SQL injection!',
            },
          },
          {
            heading: 'Step 5b & 6: conn.commit(), cursor.close(), and conn.close()',
            body: [
              'Database writes are expensive, so drivers often buffer inserts inside a transaction until you explicitly call `conn.commit()`. If you run `INSERT` and immediately `SELECT` without `conn.commit()`, your new rows may not be visible yet!',
              'Finally, database servers have finite connection pools—always tidy up when finished by calling `cursor.close()` (which returns `True`) followed by `conn.close()`.',
            ],
            codeBlocks: [
              {
                title: 'Complete 6-step DB-API workflow with mysql.connector',
                language: 'python',
                code: `dbconfig = { 'host': '127.0.0.1',
             'user': 'vsearch',
             'password': 'vsearchpasswd',
             'database': 'vsearchlogDB', }

import mysql.connector

conn = mysql.connector.connect(**dbconfig)
cursor = conn.cursor()

_SQL = """insert into log
          (phrase, letters, ip, browser_string, results)
          values
          (%s, %s, %s, %s, %s)"""

cursor.execute(_SQL, ('galaxy', 'xyz', '127.0.0.1', 'Opera', "{'x', 'y'}"))
conn.commit()

_SQL = """select * from log"""
cursor.execute(_SQL)
for row in cursor.fetchall():
    print(row)

cursor.close()
conn.close()`,
                explanation:
                  'Notice how `fetchall()` returns a list of tuples, letting you index fields like `row[2]` (phrase) or `row[-1]` (results).',
                runnable: false,
                expectedOutput:
                  "(1, datetime.datetime(2016, 3, 9, 13, 40, 46), 'galaxy', 'xyz', '127.0.0.1', 'Opera', \"{'x', 'y'}\")",
              },
              {
                title: 'See **dbconfig unpacking & DB-API cursor tuple shapes in pure Python (runnable)',
                language: 'python',
                code: `# 1. How **dbconfig unpacks a dictionary into keyword arguments
def simulated_connect(host: str, user: str, password: str, database: str):
    print(f'Connecting as {user}@{host} -> database={database}')
    return {'pending': [], 'committed': []}

dbconfig = {
    'host': '127.0.0.1',
    'user': 'vsearch',
    'password': 'vsearchpasswd',
    'database': 'vsearchlogDB',
}

conn = simulated_connect(**dbconfig)

# 2. Simulate parameterized execute(_SQL, params_tuple), commit(), and fetchall()
_SQL = """insert into log (phrase, letters, ip, browser_string, results)
          values (%s, %s, %s, %s, %s)"""
params = ('galaxy', 'xyz', '127.0.0.1', 'Opera', "{'x', 'y'}")

print('Placeholders in SQL:', _SQL.count('%s'), '| Params tuple length:', len(params))
conn['pending'].append((1, *params))
print('Before commit -> committed rows:', conn['committed'])

conn['committed'].extend(conn['pending'])
conn['pending'].clear()
print('After commit -> fetchall() list of tuples:', conn['committed'])`,
                explanation:
                  'Run this in Python to see how `**dbconfig` unpacks dictionary keys into named arguments, why `params` must match the count of `%s` placeholders, and why `commit()` flushes buffered writes.',
                runnable: true,
              },
            ],
          },
        ],
        dumbQuestions: [
          {
            q: 'What does `**` in `mysql.connector.connect(**dbconfig)` actually mean?',
            a: 'It tells Python to unpack the `dbconfig` dictionary into separate keyword arguments: `host=\'127.0.0.1\', user=\'vsearch\', password=\'vsearchpasswd\', database=\'vsearchlogDB\'`. It has nothing to do with C pointers!',
          },
          {
            q: 'What is the difference between `fetchone()`, `fetchmany(n)`, and `fetchall()`?',
            a: '`fetchone()` pulls just the next single row tuple (or `None`), `fetchmany(n)` pulls a list of up to `n` row tuples, and `fetchall()` retrieves every remaining row in the query result as a list of tuples.',
          },
        ],
        exercise: {
          prompt:
            'Look at `_SQL = """insert into log (phrase, letters, ip, browser_string, results) values (%s, %s, %s, %s, %s)"""`. Which `cursor.execute` call is valid?',
          options: [
            "cursor.execute(_SQL, ('galaxy', 'xyz', '127.0.0.1', 'Chrome', \"{'x', 'y'}\"))",
            "cursor.execute(_SQL, 'galaxy', 'xyz', '127.0.0.1', 'Chrome', \"{'x', 'y'}\")",
            'cursor.execute(_SQL)',
            "cursor.execute(('galaxy', 'xyz', '127.0.0.1', 'Chrome', \"{'x', 'y'}\"), _SQL)",
          ],
          answer: "cursor.execute(_SQL, ('galaxy', 'xyz', '127.0.0.1', 'Chrome', \"{'x', 'y'}\"))",
          explanation:
            '`cursor.execute` accepts at most two arguments: the parameterized SQL string first, and a single tuple containing the five parameter values second.',
        },
        toolbox: [
          'dbconfig dictionary & ** unpacking',
          'mysql.connector.connect(**dbconfig)',
          'cursor = conn.cursor()',
          '%s SQL parameter placeholders',
          'conn.commit() to persist writes',
          'cursor.fetchall() -> list of tuples',
          'cursor.close() & conn.close()',
        ],
      },
      {
        id: 'py-ch7-t4',
        title: 'Logging to MySQL & The Setup–Do–Teardown Dilemma',
        subtitle: 'Updating log_request, moving imports out of functions, and spotting reusable code',
        readTimeMinutes: 7,
        pdfPages: 'PDF pp. 337–347',
        storyHook:
          'We now have everything needed to rewrite `log_request` to save web requests straight into MySQL! It works—yet experienced Python developers look at our function and gasp. Why, and how will we share this database logic with `view_the_log`?',
        sections: [
          {
            heading: 'Database-Enabling log_request (and Moving That Import!)',
            body: [
              'In `vsearch4web.py`, swap `with open(\'vsearch.log\', \'a\')` for our 6-step DB-API code. Notice one neat upgrade: instead of logging the verbose full user-agent header, `req.user_agent.browser` grabs just the clean browser name (`firefox`, `chrome`, `safari`).',
              'If you put `import mysql.connector` inside `log_request`, Python works—but wastes effort re-evaluating that import on every single web request! Experienced Python programmers always place `import` statements at the top of the module so Python imports the driver once.',
            ],
            callout: {
              type: 'watch-out',
              title: "Don't Put import Statements Inside Functions",
              text: 'While Python technically allows `import` inside a `def`, placing `import mysql.connector` inside `log_request` forces the interpreter to run import machinery on every single HTTP POST. Keep imports at module scope!',
            },
            tablePreview: {
              title: 'SELECT * FROM log; After Testing log_request',
              columns: ['id', 'ts', 'phrase', 'letters', 'ip', 'browser_string', 'results'],
              rows: [
                [1, '2016-03-09 13:40:46', 'life, the universe, and everything', 'aeiou', '127.0.0.1', 'firefox', "{'u', 'e', 'i', 'a'}"],
                [2, '2016-03-09 13:42:07', 'hitch-hiker', 'aeiou', '127.0.0.1', 'safari', "{'i', 'e'}"],
                [3, '2016-03-09 13:42:15', 'galaxy', 'xyz', '127.0.0.1', 'chrome', "{'y', 'x'}"],
                [4, '2016-03-09 13:43:07', 'hitch-hiker', 'xyz', '127.0.0.1', 'firefox', 'set()'],
              ],
              caption: 'Notice how MySQL populated id and ts automatically, and req.user_agent.browser logged clean browser names.',
            },
          },
          {
            heading: 'The Setup -> Do -> Teardown Pattern',
            body: [
              'Now look at `view_the_log`: it STILL reads from `vsearch.log` instead of MySQL! Before blindly copy-pasting our database code from `log_request`, group its lines by when they run:',
              '**Setup** (always identical): create `conn` and `cursor` from `dbconfig`.',
              '**Do** (unique to each function): assign `_SQL` and call `cursor.execute(...)`.',
              '**Teardown** (always identical): `conn.commit()`, `cursor.close()`, `conn.close()`.',
              'Wait a minute—Setup, Do, Teardown? You saw that exact pattern in Chapter 6 with `with open(...)`! Imagine writing `with UseDatabase(dbconfig) as cursor:` so `with` handles Setup and Teardown automatically! To create `UseDatabase`, Python requires one new skill: **classes** (coming right up in Chapter 8!).',
            ],
            callout: {
              type: 'anatomy',
              title: 'Setup -> Do -> Teardown',
              text: 'Every database interaction shares the same **Setup** (`connect` + `cursor`) and **Teardown** (`commit` + `close`). Only the middle **Do** block (`_SQL` + `execute` / `fetchall`) changes between `log_request` and `view_the_log`.',
            },
            codeBlocks: [
              {
                title: 'Current log_request() vs. our Chapter 9 goal with UseDatabase',
                language: 'python',
                code: `import mysql.connector

def log_request(req: 'flask_request', res: str) -> None:
    """Log details of the web request and the results."""
    # --- SETUP ---
    dbconfig = { 'host': '127.0.0.1',
                 'user': 'vsearch',
                 'password': 'vsearchpasswd',
                 'database': 'vsearchlogDB', }
    conn = mysql.connector.connect(**dbconfig)
    cursor = conn.cursor()

    # --- DO ---
    _SQL = """insert into log
              (phrase, letters, ip, browser_string, results)
              values
              (%s, %s, %s, %s, %s)"""
    cursor.execute(_SQL, (req.form['phrase'],
                          req.form['letters'],
                          req.remote_addr,
                          req.user_agent.browser,
                          res, ))

    # --- TEARDOWN ---
    conn.commit()
    cursor.close()
    conn.close()

# What we WANT to write once we learn classes & context managers:
# with UseDatabase(dbconfig) as cursor:
#     _SQL = """insert into log ..."""
#     cursor.execute(_SQL, (...))`,
                explanation:
                  'Putting Setup and Teardown inside a custom context manager (`UseDatabase`) will keep both `log_request` and `view_the_log` clean and DRY.',
                runnable: false,
                expectedOutput: 'Logs each POST request directly into MySQL table log.',
              },
            ],
          },
        ],
        dumbQuestions: [
          {
            q: 'Why not just copy and paste the Setup and Teardown lines into `view_the_log` and move on?',
            a: 'Copy-pasting duplicates connection credentials, commit logic, and cleanup code everywhere. If you later switch database drivers, add error handling, or forget `close()` in one function, bugs multiply fast.',
          },
          {
            q: 'Wait—can we just put Setup and Teardown in a regular helper function?',
            a: 'A helper function gets awkward when each caller needs to supply arbitrary SQL and optionally call `fetchall()` *before* closing the cursor and connection. Python’s `with` statement was invented specifically to wrap Setup and Teardown around any custom `Do` block!',
          },
        ],
        exercise: {
          prompt:
            'In the Setup -> Do -> Teardown breakdown of `log_request`, which lines make up the reusable Teardown step?',
          options: [
            'conn.commit(), cursor.close(), and conn.close()',
            'conn = mysql.connector.connect(**dbconfig) and cursor = conn.cursor()',
            '_SQL = """insert into log ...""" and cursor.execute(...)',
            'import mysql.connector at the top of the file',
          ],
          answer: 'conn.commit(), cursor.close(), and conn.close()',
          explanation:
            'Teardown always runs after the SQL query finishes: it flushes/commits pending writes and closes the cursor and database connection.',
        },
        toolbox: [
          'req.user_agent.browser',
          'Top-level vs. function-level imports',
          'Setup -> Do -> Teardown pattern',
          'Why context managers solve DB reuse',
        ],
      },
    ],
  },
  {
    id: 'py-ch8',
    track: 'python',
    numberLabel: 'Chapter 8',
    title: 'A Little Bit of Class: Abstracting Behavior and State',
    tagline:
      'Bundle methods (behavior) and attributes (state) into Python objects using self, __init__, and __repr__.',
    summary:
      'Step away from the webapp briefly to learn Python classes—the exact prerequisite for building our UseDatabase context manager. Understand methods vs. attributes, build CountFromBy from an empty pass class, trace how c.increase() passes self behind the scenes, tame local scope, and master __init__ defaults and __repr__ string formatting.',
    topics: [
      {
        id: 'py-ch8-t1',
        title: 'An Object-Oriented Primer: Behavior, State & CountFromBy',
        subtitle: 'Multi-paradigm Python, methods vs. attributes, and empty classes with pass',
        readTimeMinutes: 7,
        pdfPages: 'PDF pp. 349–355',
        storyHook:
          'You made it well past the halfway mark of this track without creating a single class! Now we need one to hook into Python’s `with` statement—and once you realize a class simply packages functions and variables together, all the OOP buzzwords become crystal clear.',
        sections: [
          {
            heading: 'Classes Bundle Behavior (Methods) and State (Attributes)',
            body: [
              'Unlike languages such as Java that force everything inside a class from line one, Python is multi-paradigm (procedural, functional, and object-oriented). Use functions when functions fit, and reach for a class when you need to package state and behavior together.',
              'Strip away the OOP jargon and only two translations matter:',
              '**Behavior = Methods**: functions defined inside a class.',
              '**State = Attributes**: variables belonging to an object created from that class.',
              'Think of a class as an **object factory** (a cookie-cutter template). Every object instantiated from `CountFromBy` **shares the class’s behavior** (one single copy of the method code), while maintaining **its own independent state** (its own attribute values).',
            ],
            callout: {
              type: 'brain-tip',
              title: 'The Golden Rule of Objects',
              text: 'Objects created from the same class **share behavior** (methods), **NOT state** (attributes). If `c` is at `3` and `d` is at `103`, both share the exact same `increase()` code while holding separate counter values.',
            },
          },
          {
            heading: 'Creating an Empty Class & Naming Conventions',
            body: [
              'Start a class with the `class` keyword, a **CamelCase** name (capitalizing concatenated words like `CountFromBy`, whereas functions use `lowercase_with_underscores`), and a colon. If you are not ready to fill in its body yet, use Python’s empty `pass` statement to avoid a syntax error.',
              'Instantiating objects (`a = CountFromBy()`, `b = CountFromBy()`) looks just like calling a function—that is why `CamelCase` matters! Python programmers immediately recognize `CountFromBy()` creates an object while `search4letters()` invokes a function.',
              'Our plan for `CountFromBy`: an incrementing counter that defaults to starting at `0` and incrementing by `1` via `.increase()`, while also accepting custom starting and increment values like `CountFromBy(100)` or `CountFromBy(100, 10)`.',
            ],
            codeBlocks: [
              {
                title: 'Starting CountFromBy as an empty class with pass (runnable)',
                language: 'python',
                code: `class CountFromBy:
    pass

a = CountFromBy()
b = CountFromBy()

print('a:', type(a), 'is b?', a is b)`,
                explanation:
                  '`pass` is a valid no-op statement; `a` and `b` are two distinct `CountFromBy` instances.',
                runnable: true,
              },
            ],
          },
        ],
        dumbQuestions: [
          {
            q: 'How can I tell if `CountFromBy()` creates an object or calls a regular function?',
            a: 'By Python community convention (PEP 8)! Functions use `lowercase_with_underscores` (e.g., `count_from_by()`), while classes use `CamelCase` (e.g., `CountFromBy()`).',
          },
          {
            q: 'Is Python strictly an object-oriented language?',
            a: 'Python supports object-oriented, procedural, and functional programming—and encourages mixing and matching whichever fits your problem cleanly.',
          },
        ],
        exercise: {
          prompt:
            'Suppose you instantiate two objects `c = CountFromBy()` and `d = CountFromBy(100)`. What do `c` and `d` share, and what do they keep separate?',
          options: [
            'They share the class methods (behavior), while each maintains its own copy of attribute values (state).',
            'They share both methods and attributes, so incrementing c also increments d.',
            'Each object gets its own duplicated copy of every method, while sharing global attributes.',
            'Neither methods nor attributes are associated with instances until pass is removed.',
          ],
          answer:
            'They share the class methods (behavior), while each maintains its own copy of attribute values (state).',
          explanation:
            'A class defines shared method code once, while every instance maintains its own attribute dictionary (`self.val`, `self.incr`).',
        },
        toolbox: [
          'class keyword & pass no-op statement',
          'Methods (behavior) vs. attributes (state)',
          'Object instantiation: obj = ClassName()',
          'CamelCase naming convention',
        ],
      },
      {
        id: 'py-ch8-t2',
        title: 'Methods, self, and Variable Scoping',
        subtitle: 'Why c.increase() becomes CountFromBy.increase(c) and why self. keeps state alive',
        readTimeMinutes: 8,
        pdfPages: 'PDF pp. 356–362',
        storyHook:
          'You call `c.increase()` with empty parentheses—so why on Earth does `def increase(self):` demand an extra parameter named `self`, and why does leaving `self.` off `self.val` wipe out your counter?',
        sections: [
          {
            heading: 'What Python Actually Executes Behind the Dot',
            body: [
              'When Python encounters `c.increase()`, behind the scenes it transforms that dot call into `CountFromBy.increase(c)`—passing the invoking object `c` as the very first argument!',
              'Because Python always passes the invoking object first, **every method inside a class must declare a first parameter to receive it**, conventionally named `self` (Python’s equivalent of `this` in Java/JS). Seeing `self` as the first parameter is also a handy visual cue that you are looking at a method, not a standalone function.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Forget self -> Instant TypeError!',
              text: 'If you write `def increase():` without `self`, calling `c.increase()` crashes with `TypeError: CountFromBy.increase() takes 0 positional arguments but 1 was given`—because Python secretly passed `c`!',
            },
          },
          {
            heading: 'Coping with Scoping: Why Variables Die When Functions End',
            body: [
              'Suppose you try writing `val += incr` inside `increase(self)` without `self.`. Even aside from needing initial values, variables created inside a function or method exist only in local **scope** while that function runs.',
              'The moment the function returns, its local variables go **out of scope** and are destroyed by the interpreter—any attempt to reference them outside raises a `NameError`. To make `val` and `incr` survive after `increase()` ends, you must attach them to the object via `self.val += self.incr` ("this object’s `val`").',
            ],
            codeBlocks: [
              {
                title: 'Demonstrating function scope (`soundbite`) & `c.increase()` == `Class.increase(c)` (runnable)',
                language: 'python',
                code: `# Part 1: Function local variables go out of scope when the function ends
def soundbite(from_outside):
    insider = 'Monty'
    outsider = from_outside
    print(insider, outsider)

name = 'Python'
soundbite(name)
print('Outside function, name still exists:', name)
try:
    print(insider)
except NameError as err:
    print('Accessing local insider outside failed:', err)

# Part 2: Prove c.increase() and DemoCounter.increase(c) do the exact same thing
class DemoCounter:
    def increase(self) -> None:
        self.val += self.incr

c = DemoCounter()
c.val = 0
c.incr = 1
c.increase()              # Standard dot notation
DemoCounter.increase(c)   # What Python runs behind the scenes
print('After two increases, c.val is:', c.val)`,
                explanation:
                  'Notice how `c.increase()` and `DemoCounter.increase(c)` both increment `c.val`, and notice we temporarily had to assign `c.val` and `c.incr` manually before calling `increase()`—which `__init__` fixes next!',
                runnable: true,
              },
            ],
          },
        ],
        dumbQuestions: [
          {
            q: 'Does the fact that Python converts `c.increase()` into `CountFromBy.increase(c)` mean I should write `CountFromBy.increase(c)` in my code?',
            a: 'You can, and it works, but nobody writes it that way! Let Python do the translation behind the scenes and stick to clean `c.increase()` dot notation.',
          },
          {
            q: 'Are you serious about typing `self` everywhere? Does it get less weird?',
            a: 'Yes! After a few classes your brain stops noticing `self` as noise and starts appreciating it: whenever you spot `self` as the first parameter, you instantly know "this is an object method."',
          },
        ],
        exercise: {
          prompt:
            'Why does writing `val += incr` inside `def increase(self):` fail to persist state on the object compared to `self.val += self.incr`?',
          options: [
            'Without self., val and incr are treated as temporary local variables scoped only to increase() rather than attributes stored on the object.',
            'Python forbids += on variables whose names are shorter than five characters.',
            'Without self., Python shares val across every class in the module.',
            'Attributes can only be read inside __repr__, not inside increase().',
          ],
          answer:
            'Without self., val and incr are treated as temporary local variables scoped only to increase() rather than attributes stored on the object.',
          explanation:
            'Prefixing attribute names with `self.` binds them to the object instance so their values survive long after the method finishes executing.',
        },
        toolbox: [
          'c.increase() -> Class.increase(c)',
          'Mandatory self first parameter',
          'Local scope vs. object attribute lifetime',
          'self.attribute syntax ("this object\'s ...")',
        ],
      },
      {
        id: 'py-ch8-t3',
        title: 'Magic Methods: __init__ Constructor & __repr__ Representation',
        subtitle: 'Initializing attributes on creation and replacing <CountFromBy object at 0x...> output',
        readTimeMinutes: 8,
        pdfPages: 'PDF pp. 363–369',
        storyHook:
          'Calling `c.increase()` before `val` and `incr` have starting values crashes with `NameError`! And printing a raw object spits out `<__main__.CountFromBy object at 0x105a13da0>`. Time to summon two of Python’s famous magic dunder methods: `__init__` and `__repr__`.',
        sections: [
          {
            heading: 'Magic Methods Inherited from object & Initializing with __init__',
            body: [
              'Remember all those `__dunders__` that popped up when we ran `dir(req)`? Every Python class automatically inherits from a built-in base class called `object`, giving your class hooks into standard Python behaviors—called **magic methods** (`__eq__`, `__ge__`, `__init__`, `__repr__`, and more).',
              'In Python, the interpreter creates the empty object automatically, then calls `__init__` ("dunder init") to initialize its attributes. Any arguments you pass when instantiating `CountFromBy(100, 10)` get forwarded straight into `def __init__(self, v: int, i: int) -> None:` where `self.val = v` and `self.incr = i` store them onto the object!',
              'Notice also that in Python you can read `h.val` and `h.incr` directly with dot notation—no mandatory getter/setter boilerplate required.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'How Object Arguments Reach __init__',
              text: 'When you write `h = CountFromBy(100, 10)`, Python allocates the new object, passes it as `self`, and maps `100` -> `v` and `10` -> `i`. Inside `__init__`, `v` and `i` vanish when `__init__` ends—so saving them onto `self.val` and `self.incr` keeps them alive!',
            },
          },
          {
            heading: 'Decoding <CountFromBy object at 0x...> & Overriding __repr__',
            body: [
              'If you print an object without defining `__repr__`, Python falls back on `object`’s default representation: `<__main__.CountFromBy object at 0x105a13da0>`. Where did that come from? It combines `type(j)` (the class) with `hex(id(j))` (its memory address in hexadecimal)!',
              'To replace that cryptic string, override `def __repr__(self) -> str: return str(self.val)`. Now whenever the Python shell, `repr(obj)`, or `print(obj)` needs to display a `CountFromBy` instance, Python calls your `__repr__` method and prints the counter’s value cleanly!',
            ],
            callout: {
              type: 'anatomy',
              title: 'Anatomy of Default Object Output',
              text: '`type(j)` gives `<class \'__main__.CountFromBy\'>` and `hex(id(j))` gives `0x105a13da0`. Overriding `__repr__(self) -> str` tells Python how to format your object as a clean string.',
            },
            codeBlocks: [
              {
                title: 'Inspecting default representation vs. overriding __init__ and __repr__ (runnable)',
                language: 'python',
                code: `# Without __repr__, Python displays type + hex(id(...)):
class RawCount:
    def __init__(self, v: int, i: int) -> None:
        self.val = v
        self.incr = i

j = RawCount(100, 10)
print('Default output:', j)
print('Type:', type(j), '| Hex ID:', hex(id(j)))

# With __repr__ overridden:
class CountFromBy:
    def __init__(self, v: int, i: int) -> None:
        self.val = v
        self.incr = i

    def increase(self) -> None:
        self.val += self.incr

    def __repr__(self) -> str:
        return str(self.val)

h = CountFromBy(100, 10)
print('h.val:', h.val, 'h.incr:', h.incr)
h.increase()
print('With __repr__, print(h) shows:', h)`,
                explanation:
                  'Watch `print(j)` show the memory address while `print(h)` displays `110` cleanly after `__repr__` is added.',
                runnable: true,
              },
            ],
          },
        ],
        dumbQuestions: [
          {
            q: 'After writing `def __init__(self, v: int, i: int):`, why did `g = CountFromBy()` raise a `TypeError`?',
            a: 'Because `v` and `i` do not have default values yet! When you call `CountFromBy()` with no arguments, Python invokes `__init__(g)` and complains that `v` and `i` are missing—which we fix on the very next page.',
          },
          {
            q: 'Does `print(h)` automatically call `__repr__`?',
            a: 'Yes! When a class defines `__repr__` (and does not separately override `__str__`), both `print(h)` and evaluating `h` in the interactive `>>>` prompt call `__repr__(h)` to get a string.',
          },
        ],
        exercise: {
          prompt:
            'What happens when you call `print(h)` on a `CountFromBy` object if `CountFromBy` defines `def __repr__(self) -> str: return str(self.val)`?',
          options: [
            'Python calls h.__repr__() and prints the stringified value of h.val.',
            'Python prints <__main__.CountFromBy object at 0x...> regardless of __repr__.',
            'Python prints h.incr instead of h.val.',
            'Python raises a TypeError because __repr__ returns a string instead of an integer.',
          ],
          answer: 'Python calls h.__repr__() and prints the stringified value of h.val.',
          explanation:
            '`__repr__` must return a `str` representing the object; `print()` and the interactive prompt use it instead of the default class + hex memory address output.',
        },
        toolbox: [
          'Magic dunder methods from object',
          '__init__(self, ...) attribute initialization',
          'Direct attribute access (h.val, h.incr)',
          'type(obj), id(obj), hex(id(obj))',
          '__repr__(self) -> str',
        ],
      },
      {
        id: 'py-ch8-t4',
        title: 'Sensible Defaults (v=0, i=1) & Complete CountFromBy',
        subtitle: 'Default method parameters, keyword instantiation, and testing countfromby.py',
        readTimeMinutes: 6,
        pdfPages: 'PDF pp. 370–373',
        storyHook:
          'Right now `CountFromBy()` refuses to run unless you pass two numbers every time. Let’s give `__init__` sensible defaults (`v=0, i=1`) and put the complete `countfromby.py` class through its final Test Drive!',
        sections: [
          {
            heading: 'Adding Default Parameter Values to __init__',
            body: [
              'Since methods are just functions defined inside a class, default parameter values work identically to regular functions! Update `__init__` to `def __init__(self, v: int=0, i: int=1) -> None:`.',
              'Now callers get maximum flexibility with one tiny method:',
              '`CountFromBy()` starts at `0` and steps by `1`.',
              '`CountFromBy(100)` starts at `100` and steps by `1`.',
              '`CountFromBy(100, 10)` starts at `100` and steps by `10`.',
              '`CountFromBy(i=15)` uses a keyword argument to keep `v=0` while stepping by `15`!',
            ],
            callout: {
              type: 'watch-out',
              title: 'Match Parameter Names for Keyword Arguments',
              text: 'Earlier on our paper sketch we mentioned `increment=15`, while in `countfromby.py` we named the parameter `i: int=1`. Always match the exact parameter name (`CountFromBy(i=15)`) when passing keyword arguments!',
            },
          },
          {
            heading: 'Test Driving Complete countfromby.py (and Looking Ahead to Chapter 9)',
            body: [
              'Instantiate four counters (`k`, `l`, `m`, `n`) and call `.increase()` on each. Notice how all four objects share the same `increase`, `__init__`, and `__repr__` methods yet hold totally independent state.',
              'And remember why we took this detour into classes: now that you know how `class`, `self`, and `__init__` work, you have every skill required to build the `UseDatabase` context manager in Chapter 9!',
            ],
            codeBlocks: [
              {
                title: 'Complete countfromby.py with k, l, m, n test drive (runnable)',
                language: 'python',
                code: `class CountFromBy:
    def __init__(self, v: int=0, i: int=1) -> None:
        self.val = v
        self.incr = i

    def increase(self) -> None:
        self.val += self.incr

    def __repr__(self) -> str:
        return str(self.val)

k = CountFromBy()
k.increase()
print('k (defaults 0, +1):', k)

l = CountFromBy(100)
l.increase()
print('l (start 100, +1):', l)

m = CountFromBy(100, 10)
m.increase()
print('m (start 100, +10):', m)

n = CountFromBy(i=15)
for _ in range(3):
    n.increase()
print('n (start 0, +15 x3):', n)`,
                explanation:
                  'Notice all four instances (`k`, `l`, `m`, `n`) share one class definition while tracking separate counter values.',
                runnable: true,
              },
            ],
          },
        ],
        dumbQuestions: [
          {
            q: 'Wait—remind me why we learned classes right in the middle of building our Flask database webapp?',
            a: 'To hook into Python’s `with` statement via the Context Management Protocol! Writing `UseDatabase` as a class lets us store connection config in `__init__` and share `conn` and `cursor` on `self` between `__enter__` (setup) and `__exit__` (teardown).',
          },
        ],
        exercise: {
          prompt:
            'Given `m = CountFromBy(100, 10)` using `def __init__(self, v: int=0, i: int=1):`, what does `print(m)` output after calling `m.increase()` twice?',
          codeSnippet: `m = CountFromBy(100, 10)
m.increase()
m.increase()
print(m)`,
          options: ['120', '102', '20', '<__main__.CountFromBy object>'],
          answer: '120',
          explanation:
            '`m.val` starts at `100` and `m.incr` is `10`. Two calls to `m.increase()` add `10` twice (`100 -> 110 -> 120`), and `__repr__` returns `str(self.val)` -> `\'120\'`.',
        },
        toolbox: [
          'Default method arguments (v=0, i=1)',
          'Keyword arguments on object creation',
          'Complete CountFromBy class',
          'Independent instance state verification',
        ],
      },
      {
        id: 'py-ch8-t5',
        title: 'Inheritance & Polymorphism: Overriding vs. Overloading',
        subtitle: 'Plain-English OOP with real-life Vehicle & Payment examples (and interview traps to avoid)',
        readTimeMinutes: 7,
        storyHook:
          'Think of a universal "Pay" button at checkout: whether you tap Credit Card, UPI, or Cash, you click the same "Pay" action, yet each payment method handles it differently under the hood. That everyday idea—one shared action name, different behaviors—is Polymorphism!',
        sections: [
          {
            heading: 'Inheritance & Method Overriding (`Vehicle -> Car`, `Payment -> CreditCardPayment`)',
            body: [
              '**Inheritance** means a specific child class reuses and customizes a general parent class—only when the child truly **"is a"** permanent type of the parent (for example, a `Car` **is a** `Vehicle`, or a `CreditCardPayment` **is a** `Payment`).',
              '**Method Overriding** happens when the child class keeps the exact same method name from the parent (`pay(amount)` or `start()`), but writes its own version of what happens inside.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Real-Life Design & Interview Tip: Avoid Role-Switching Inheritance!',
              text: 'Making `SpiderMan` inherit from `PeterParker` can get tricky because one person **switches between roles** rather than being a permanent subtype. In interviews and production code, stick to clean, permanent "is-a" examples like `Vehicle -> Car` or `Payment -> CreditCardPayment` when writing code on a whiteboard.',
            },
            codeBlocks: [
              {
                title: 'Method Overriding in Action: Payment -> CreditCardPayment & UPIPayment',
                language: 'python',
                code: `class Payment:
    def pay(self, amount: float) -> str:
        return f"Processing generic payment of \${amount:.2f}"

class CreditCardPayment(Payment):
    def pay(self, amount: float) -> str:
        fee = amount * 0.02
        return f"Charged \${amount + fee:.2f} to Credit Card (includes 2% fee)"

class UPIPayment(Payment):
    def pay(self, amount: float) -> str:
        return f"Instant UPI transfer of \${amount:.2f} with \$0 fee"

# Polymorphism: the same loop calls .pay() without caring which subtype it has!
checkout_methods = [CreditCardPayment(), UPIPayment()]
for method in checkout_methods:
    print(method.pay(100))`,
                explanation:
                  'Notice how the `for` loop simply calls `method.pay(100)`. Each object runs its own overridden `pay()` method—no messy `if/elif` chains needed!',
                runnable: true,
                expectedOutput:
                  'Charged $102.00 to Credit Card (includes 2% fee)\nInstant UPI transfer of $100.00 with $0 fee',
              },
            ],
          },
          {
            heading: 'Method Overloading: Same Name, Different Inputs',
            body: [
              '**Method Overloading** means calling the same method name with different numbers or types of inputs—like ordering coffee with `brew("latte")` or `brew("latte", extra_shot=True)`.',
              'In languages like Java or C++, you write two separate methods with the same name and different parameter lists. In **Python**, writing a second `def` with the same name overwrites the first one—so Python achieves clean overloading using **default arguments** (`extra_shot: bool = False`) or **`*args`**!',
            ],
            tablePreview: {
              title: 'Method Overriding vs. Method Overloading',
              columns: ['Feature', 'Method Overriding', 'Method Overloading'],
              rows: [
                ['Where it happens', 'Parent class -> Child class', 'Inside the same class'],
                ['Real-life analogy', 'TV vs. Speaker both have a "Play" button', 'Coffee machine "Brew" with 1 option or 3 options'],
                ['Parameters', 'Same method name and parameters', 'Same name, different parameter count/defaults'],
                ['Python style', 'Redefine method in subclass', 'Use default values (x=0) or *args / **kwargs'],
              ],
            },
            codeBlocks: [
              {
                title: 'Python-Style Overloading with Default Arguments (`Vehicle -> Car`)',
                language: 'python',
                code: `class Vehicle:
    def move(self, speed: int = 40, mode: str = 'normal') -> str:
        return f"Moving at {speed} km/h in {mode} mode"

class Car(Vehicle):
    # Overrides move() AND supports flexible arguments!
    def move(self, speed: int = 60, mode: str = 'eco') -> str:
        return f"Car cruising at {speed} km/h ({mode} mode)"

car = Car()
print(car.move())
print(car.move(110, 'sport'))`,
                explanation:
                  'One `move()` method handles both `car.move()` (zero args) and `car.move(110, "sport")` (two args), while overriding `Vehicle.move()`.',
                runnable: true,
                expectedOutput: 'Car cruising at 60 km/h (eco mode)\nCar cruising at 110 km/h (sport mode)',
              },
            ],
          },
        ],
        dumbQuestions: [
          {
            q: 'Why is `Vehicle -> Car` better than `PeterParker -> SpiderMan`?',
            a: 'Because a `Car` is *always* a `Vehicle`, whereas Peter Parker *takes on* the Spider-Man role temporarily (better modeled as composition or a role/state attribute rather than inheritance).',
          },
        ],
        exercise: {
          prompt:
            'In Python, if `CreditCardPayment` inherits from `Payment` and defines its own `pay(self, amount)` method, what is this called?',
          options: [
            'Method Overriding',
            'Method Overloading',
            'Variable Shadowing',
            'Infinite Recursion',
          ],
          answer: 'Method Overriding',
          explanation:
            'Redefining an inherited parent method (`pay`) inside a child class (`CreditCardPayment`) is **Method Overriding**.',
        },
        toolbox: [
          'Polymorphism: one interface/method name (`pay()`), different behaviors per object type.',
          'Method Overriding: a child class replaces a parent method (`Vehicle -> Car`, `Payment -> CreditCardPayment`).',
          'Method Overloading in Python: handled cleanly with default arguments or `*args`/`**kwargs`.',
        ],
      },
    ],
  },
  {
    id: 'py-ch9',
    track: 'python',
    numberLabel: 'Chapter 9',
    title: 'The Context Management Protocol: Hooking into Python’s with Statement',
    tagline:
      'Build UseDatabase in DBcm.py and refactor log_request and view_the_log with clean with blocks.',
    summary:
      'Unite Chapter 7’s DB-API knowledge and Chapter 8’s class skills to implement Python’s Context Management Protocol. Write UseDatabase in DBcm.py with __init__, __enter__, and __exit__, refactor log_request and view_the_log using app.config["dbconfig"], and answer all four webapp analytics questions with clean SQL.',
    topics: [
      {
        id: 'py-ch9-t1',
        title: 'How the Context Management Protocol Works',
        subtitle: '__init__, __enter__, and __exit__ lifecycle behind Python’s with statement',
        readTimeMinutes: 7,
        pdfPages: 'PDF pp. 375–379',
        storyHook:
          'Copy-pasting database setup and teardown is messy, and a plain helper function struggles to wrap arbitrary SQL in the middle. Python’s **Context Management Protocol** lets any class plug straight into the `with` statement!',
        sections: [
          {
            heading: 'What Makes a Class a Context Manager?',
            body: [
              'A **protocol** in Python is simply an agreed set of rules (methods) that a class implements. Although the standard library also offers `contextlib` helpers for simple cases, creating a class that implements the Context Management Protocol is the recommended approach for managing external stateful resources like database connections.',
              'To hook your class into Python’s `with` statement, define two magic methods:',
              '`__enter__(self)`: runs **Setup** right before the `with` suite starts, and optionally returns a resource bound to the `as` variable.',
              '`__exit__(self, exc_type, exc_value, exc_trace)`: ALWAYS runs **Teardown** as soon as the `with` suite ends—even if an exception occurs inside the block!',
              'You can also add `__init__(self, ...)` to separate initialization (saving credentials) from setup (opening the connection).',
            ],
            callout: {
              type: 'anatomy',
              title: 'Exact `with` Execution Timeline',
              text: 'When Python executes `with UseDatabase(dbconfig) as cursor:`, it runs: (1) `__init__` creates and initializes the manager object -> (2) `__enter__` runs setup and binds its return value to `cursor` -> (3) your indented `with` suite runs -> (4) `__exit__` runs teardown automatically!',
            },
            codeBlocks: [
              {
                title: 'Trace the exact __init__ -> __enter__ -> suite -> __exit__ order (runnable)',
                language: 'python',
                code: `class TraceResource:
    def __init__(self, label: str) -> None:
        print(f'1. __init__: saving config for {label}')
        self.label = label

    def __enter__(self) -> str:
        print(f'2. __enter__: setting up {self.label}')
        return f'<cursor for {self.label}>'

    def __exit__(self, exc_type, exc_value, exc_trace) -> None:
        print(f'4. __exit__: tearing down {self.label} (exc_type={exc_type})')

with TraceResource('vsearchlogDB') as cursor:
    print(f'3. Inside with suite using {cursor}')`,
                explanation:
                  'Run this to watch the interpreter call `__init__`, then `__enter__`, then execute the body of `with`, and finally guarantee `__exit__` runs!',
                runnable: true,
              },
            ],
          },
        ],
        dumbQuestions: [
          {
            q: 'Is `__init__` strictly required for a class to be a context manager?',
            a: 'No—only `__enter__` and `__exit__` are required by the protocol. However, adding `__init__` keeps configuration initialization neatly separated from connection setup in `__enter__`.',
          },
          {
            q: 'Why does `__exit__` accept three extra parameters (`exc_type, exc_value, exc_trace`)?',
            a: 'If code inside the `with` suite raises an exception, Python passes the exception type, value, and traceback into `__exit__` so teardown still runs and can inspect or handle the failure.',
          },
        ],
        exercise: {
          prompt:
            'In what exact order does Python invoke methods when executing `with UseDatabase(dbconfig) as cursor:` followed by `cursor.execute(_SQL)`?',
          options: [
            '__init__ -> __enter__ -> with suite (cursor.execute) -> __exit__',
            '__enter__ -> __init__ -> with suite -> __exit__',
            '__init__ -> with suite -> __enter__ -> __exit__',
            '__enter__ -> with suite -> __exit__ -> __init__',
          ],
          answer: '__init__ -> __enter__ -> with suite (cursor.execute) -> __exit__',
          explanation:
            'First `UseDatabase(dbconfig)` calls `__init__`, then `with` invokes `__enter__` (binding its return value to `cursor`), executes the body, and finally invokes `__exit__`.',
        },
        toolbox: [
          'Context Management Protocol',
          '__init__ (initialization)',
          '__enter__ (setup & return resource)',
          '__exit__ (guaranteed teardown)',
          'with ... as ... lifecycle',
        ],
      },
      {
        id: 'py-ch9-t2',
        title: 'Building UseDatabase in DBcm.py',
        subtitle: 'Putting __init__, __enter__, and __exit__ together in a reusable module',
        readTimeMinutes: 9,
        pdfPages: 'PDF pp. 380–387',
        storyHook:
          'Putting our new `UseDatabase` class into its own file—`DBcm.py` ("database context manager")—makes it an importable Python module that `vsearch4web.py` (and any future project!) can reuse cleanly.',
        sections: [
          {
            heading: 'Step-by-Step Construction of UseDatabase',
            body: [
              'Create `DBcm.py` in your `webapp/` folder with `import mysql.connector` at the top and `class UseDatabase:` underneath. Let’s drop each piece of Chapter 7’s Setup and Teardown into the three methods:',
              '1. `__init__(self, config: dict) -> None:` saves the connection dictionary on `self`: `self.configuration = config`.',
              '2. `__enter__(self) -> \'cursor\':` opens `self.conn = mysql.connector.connect(**self.configuration)`, creates `self.cursor = self.conn.cursor()`, and returns `self.cursor`.',
              '3. `__exit__(self, exc_type, exc_value, exc_trace) -> None:` executes `self.conn.commit()`, `self.cursor.close()`, and `self.conn.close()`.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Why self.conn and self.cursor Must Use self.',
              text: 'If `__enter__` created plain `conn` and `cursor` without `self.`, both variables would go out of scope and vanish the moment `__enter__` returned! Prefixing them with `self.` stores them on the `UseDatabase` instance so `__exit__` can commit and close them later.',
            },
            codeBlocks: [
              {
                title: 'DBcm.py — the completed UseDatabase context manager',
                language: 'python',
                code: `import mysql.connector

class UseDatabase:

    def __init__(self, config: dict) -> None:
        self.configuration = config

    def __enter__(self) -> 'cursor':
        self.conn = mysql.connector.connect(**self.configuration)
        self.cursor = self.conn.cursor()
        return self.cursor

    def __exit__(self, exc_type, exc_value, exc_trace) -> None:
        self.conn.commit()
        self.cursor.close()
        self.conn.close()`,
                explanation:
                  'For now we accept `(exc_type, exc_value, exc_trace)` in `__exit__` without special handling—exception handling inside `__exit__` comes in Chapter 11!',
                runnable: false,
                expectedOutput: `[('log',)]`,
              },
              {
                title: 'Testing UseDatabase with a quick query in IDLE / Python shell',
                language: 'python',
                code: `from DBcm import UseDatabase

dbconfig = { 'host': '127.0.0.1',
             'user': 'vsearch',
             'password': 'vsearchpasswd',
             'database': 'vsearchlogDB', }

with UseDatabase(dbconfig) as cursor:
    _SQL = """show tables"""
    cursor.execute(_SQL)
    data = cursor.fetchall()

print(data)`,
                explanation:
                  'Look how clean the caller becomes: all connect, commit, and close boilerplate happens automatically behind the scenes.',
                runnable: false,
                expectedOutput: `[('log',)]`,
              },
              {
                title: 'Test the exact UseDatabase class architecture in pure Python (runnable)',
                language: 'python',
                code: `# Pure-Python mock of MySQL connection/cursor to test UseDatabase's lifecycle!
class MockCursor:
    def __init__(self, store: list) -> None:
        self._store = store
        self._closed = False

    def execute(self, sql: str, params: tuple = ()) -> None:
        if sql.strip().lower().startswith('insert'):
            self._store.append(params)

    def fetchall(self) -> list:
        return list(self._store)

    def close(self) -> bool:
        self._closed = True
        print('Teardown: cursor.close() -> True')
        return True

class MockConnection:
    def __init__(self, db_store: list) -> None:
        self._db_store = db_store
        self._staged: list = []

    def cursor(self) -> MockCursor:
        print('Setup: conn.cursor() opened')
        return MockCursor(self._staged)

    def commit(self) -> None:
        self._db_store.extend(self._staged)
        self._staged.clear()
        print('Teardown: conn.commit() saved changes')

    def close(self) -> None:
        print('Teardown: conn.close() closed connection')

SHARED_TABLE: list = []

class UseDatabase:
    def __init__(self, config: dict) -> None:
        self.configuration = config

    def __enter__(self) -> MockCursor:
        print(f"Setup: connecting to {self.configuration['database']}...")
        self.conn = MockConnection(SHARED_TABLE)
        self.cursor = self.conn.cursor()
        return self.cursor

    def __exit__(self, exc_type, exc_value, exc_trace) -> None:
        self.conn.commit()
        self.cursor.close()
        self.conn.close()

dbconfig = {'host': '127.0.0.1', 'user': 'vsearch', 'database': 'vsearchlogDB'}

with UseDatabase(dbconfig) as cursor:
    cursor.execute('insert into log ...', ('hitch-hiker', 'aeiou', '127.0.0.1', 'chrome', "{'e', 'i'}"))

print('Persisted rows after with block:', SHARED_TABLE)`,
                explanation:
                  'Watch `UseDatabase` automatically run Setup in `__enter__`, execute the `insert`, and run `commit()` + `close()` inside `__exit__`!',
                runnable: true,
              },
            ],
          },
        ],
        dumbQuestions: [
          {
            q: 'Why does `__enter__` return `self.cursor` instead of `self.conn`?',
            a: 'Because the caller’s `Do` block only needs the cursor to run `cursor.execute(...)` and `cursor.fetchall()`. Keeping `self.conn` hidden inside `UseDatabase` means `__exit__` handles `commit()` and `close()` cleanly on the caller’s behalf.',
          },
          {
            q: 'What if an error happens inside the `with` suite right now?',
            a: 'Python still calls `__exit__(exc_type, exc_value, exc_trace)` so `cursor.close()` and `conn.close()` run, then re-raises the exception. Chapter 11 covers custom exception handling inside `__exit__`.',
          },
        ],
        exercise: {
          prompt:
            'Inside `UseDatabase.__enter__`, why do we write `self.conn = ...` and `self.cursor = ...` instead of plain `conn = ...` and `cursor = ...`?',
          options: [
            'So conn and cursor persist as attributes on self and remain accessible inside __exit__ to commit and close.',
            'Because mysql.connector.connect raises a SyntaxError unless assigned to self.conn.',
            'So Flask can read conn directly inside Jinja2 templates.',
            'Because Python requires every variable inside a class to start with self. even for local temporaries.',
          ],
          answer:
            'So conn and cursor persist as attributes on self and remain accessible inside __exit__ to commit and close.',
          explanation:
            'Local variables created in `__enter__` disappear when `__enter__` returns. Attaching them to `self` lets `__exit__` call `self.conn.commit()`, `self.cursor.close()`, and `self.conn.close()`.',
        },
        toolbox: [
          'DBcm.py module',
          'UseDatabase class',
          'self.configuration = config',
          '__enter__ returning self.cursor',
          '__exit__(self, exc_type, exc_value, exc_trace)',
        ],
      },
      {
        id: 'py-ch9-t3',
        title: 'Refactoring log_request & view_the_log with app.config',
        subtitle: 'Sharing dbconfig in Flask’s app.config and upgrading /viewlog to 5 structured columns',
        readTimeMinutes: 8,
        pdfPages: 'PDF pp. 388–397',
        storyHook:
          'With `UseDatabase` tested and waiting in `DBcm.py`, let’s clean house in `vsearch4web.py`: remove `import mysql.connector`, move `dbconfig` into Flask’s `app.config`, and finally switch `view_the_log` from `vsearch.log` to MySQL!',
        sections: [
          {
            heading: 'Sharing Credentials in app.config["dbconfig"] & Refactoring log_request',
            body: [
              'At the top of `vsearch4web.py`, replace `import mysql.connector` with `from DBcm import UseDatabase` (we do not need to import `mysql.connector` twice since `DBcm.py` already imports it).',
              'Rather than duplicating `dbconfig` inside every function or cluttering Python’s global namespace, Flask gives every app a built-in dictionary called `app.config`. Assign `app.config[\'dbconfig\'] = { ... }` once near the top, then shrink `log_request` down to one crystal-clear `with UseDatabase(app.config[\'dbconfig\']) as cursor:` block!',
            ],
            callout: {
              type: 'cloud-bridge',
              title: 'Centralized Config in Production Webapps',
              text: 'Storing database settings inside `app.config[\'dbconfig\']` is standard Flask architecture: in cloud environments, you can populate `app.config` from environment variables (`os.environ`) or secret managers without touching `log_request` or `view_the_log`.',
            },
          },
          {
            heading: 'Upgrading view_the_log to Query MySQL (Zero HTML Changes!)',
            body: [
              'Remember all that Chapter 6 code in `view_the_log` looping over `vsearch.log`, calling `line.split(\'|\')`, and building `contents[-1].append(escape(item))`? Delete ALL of it!',
              'Why? Because MySQL already stores structured columns, and `cursor.fetchall()` returns a list of tuples directly! Even better, because `phrase` and `letters` live in separate database columns, we can upgrade `titles` from 4 columns to 5: `(\'Phrase\', \'Letters\', \'Remote_addr\', \'User_agent\', \'Results\')`.',
              'Best of all? We do not have to touch a single character in `viewlog.html`, because its Jinja2 `{% for %}` loops adapt dynamically to 5 columns just as easily as 4!',
            ],
            tablePreview: {
              title: '5-Column /viewlog Output Backed by MySQL',
              columns: ['Phrase', 'Letters', 'Remote_addr', 'User_agent', 'Results'],
              rows: [
                ['life, the universe, and everything', 'aeiou', '127.0.0.1', 'firefox', "{'u', 'e', 'i', 'a'}"],
                ['hitch-hiker', 'aeiou', '127.0.0.1', 'safari', "{'i', 'e'}"],
                ['galaxy', 'xyz', '127.0.0.1', 'chrome', "{'y', 'x'}"],
                ['hitch-hiker', 'xyz', '127.0.0.1', 'firefox', 'set()'],
              ],
              caption: 'Notice Jinja2 automatically escapes tuple items in {{item}}, and Phrase and Letters now appear in separate columns!',
            },
            codeBlocks: [
              {
                title: 'Complete refactored Chapter 9 vsearch4web.py',
                language: 'python',
                code: `from flask import Flask, render_template, request, escape
from vsearch import search4letters

from DBcm import UseDatabase

app = Flask(__name__)

app.config['dbconfig'] = {'host': '127.0.0.1',
                          'user': 'vsearch',
                          'password': 'vsearchpasswd',
                          'database': 'vsearchlogDB', }

def log_request(req: 'flask_request', res: str) -> None:
    """Log details of the web request and the results."""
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

@app.route('/search4', methods=['POST'])
def do_search() -> 'html':
    """Extract the posted data; perform the search; return results."""
    phrase = request.form['phrase']
    letters = request.form['letters']
    title = 'Here are your results:'
    results = str(search4letters(phrase, letters))
    log_request(request, results)
    return render_template('results.html',
                           the_title=title,
                           the_phrase=phrase,
                           the_letters=letters,
                           the_results=results,)

@app.route('/')
@app.route('/entry')
def entry_page() -> 'html':
    """Display this webapp's HTML form."""
    return render_template('entry.html',
                           the_title='Welcome to search4letters on the web!')

@app.route('/viewlog')
def view_the_log() -> 'html':
    """Display the contents of the log table as a HTML table."""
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

if __name__ == '__main__':
    app.run(debug=True)`,
                explanation:
                  'Both `log_request` and `view_the_log` now share `UseDatabase` and `app.config[\'dbconfig\']` cleanly—make sure `DBcm.py` sits alongside `vsearch4web.py`.',
                runnable: false,
                expectedOutput:
                  'Visiting http://127.0.0.1:5000/viewlog displays a clean 5-column HTML table populated live from MySQL.',
              },
            ],
          },
        ],
        dumbQuestions: [
          {
            q: 'Why did we not have to change `viewlog.html` when going from 4 columns to 5?',
            a: 'Because `viewlog.html` iterates dynamically over `the_row_titles` (`{% for row_title in the_row_titles %}`) and each tuple in `the_data` (`{% for item in log_row %}`). Passing 5 column titles and 5-item tuples works automatically!',
          },
          {
            q: 'Wait—in `view_the_log`, we stopped calling `escape()` explicitly. What if a user types `<script>` as a phrase?',
            a: 'Good eye! In `view_the_log`, we moved from returning raw text to rendering `viewlog.html` via `render_template()`, and Jinja2 automatically HTML-escapes every `{{item}}` when rendering `.html` templates! (Note `escape` remains in the top import list in the full Chapter 9 listing.)',
          },
        ],
        exercise: {
          prompt:
            'In the refactored `view_the_log()`, which snippet retrieves the 5-column rows from MySQL using your context manager?',
          codeSnippet: `@app.route('/viewlog')
def view_the_log() -> 'html':
    # ???
    titles = ('Phrase', 'Letters', 'Remote_addr', 'User_agent', 'Results')
    return render_template('viewlog.html', the_title='View Log',
                           the_row_titles=titles, the_data=contents,)`,
          options: [
            "with UseDatabase(app.config['dbconfig']) as cursor: cursor.execute('select phrase, letters, ip, browser_string, results from log'); contents = cursor.fetchall()",
            "with open('vsearchlogDB') as cursor: contents = cursor.readlines()",
            "with UseDatabase(app.config['dbconfig']) as conn: contents = conn.select('log')",
            "contents = UseDatabase(app.config['dbconfig']).fetchall()",
          ],
          answer:
            "with UseDatabase(app.config['dbconfig']) as cursor: cursor.execute('select phrase, letters, ip, browser_string, results from log'); contents = cursor.fetchall()",
          explanation:
            '`UseDatabase(app.config[\'dbconfig\'])` returns the DB-API cursor in `__enter__`; inside the `with` suite you run `cursor.execute(_SQL)` and assign `cursor.fetchall()` to `contents`.',
        },
        toolbox: [
          "app.config['dbconfig']",
          'from DBcm import UseDatabase',
          "with UseDatabase(app.config['dbconfig']) as cursor:",
          'Refactored log_request & view_the_log',
          'Dynamic 5-column Jinja2 rendering',
        ],
      },
      {
        id: 'py-ch9-t4',
        title: 'Answering Your Data Questions with SQL',
        subtitle: 'Knowing when not to code Python: count(*), distinct, group by, and limit 1',
        readTimeMinutes: 6,
        pdfPages: 'PDF pp. 398–401',
        storyHook:
          'Remember those four questions from Chapter 6 that kicked off this whole database journey? Now that `log` lives in MySQL, you do not need a single Python loop to answer them—let SQL do what SQL was built for!',
        sections: [
          {
            heading: 'Knowing When to Use Python—and When to Use SQL',
            body: [
              'Yes, you could pull all rows into Python and write `for` loops and counters to answer analytics questions. In almost every real project, that is the wrong move: databases are built to filter, group, and aggregate data cleanly in milliseconds.',
              'Part of becoming a strong Python engineer is knowing **when not to write Python**. Here are all four Chapter 6 questions answered directly at the `mysql>` prompt with four crisp SQL queries:',
              '1. **How many requests have been responded to?** -> `select count(*) from log;`',
              '2. **Which IP addresses are requests coming from?** -> `select distinct ip from log;`',
              '3. **What is the most common list of letters?** -> `group by letters`, sort descending, `limit 1`.',
              '4. **Which browser is being used the most?** -> `group by browser_string`, sort descending, `limit 1`.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Python vs. SQL: Pick the Right Tool',
              text: 'Python shines at web routing, application logic, and resource orchestration (like `UseDatabase`), while SQL shines at set-based counting (`COUNT`), deduplication (`DISTINCT`), and ranking (`GROUP BY ... ORDER BY ... DESC LIMIT 1`).',
            },
            codeBlocks: [
              {
                title: 'Four analytical SQL queries for the MySQL console',
                language: 'sql',
                code: `-- 1. How many requests have been responded to?
SELECT COUNT(*) FROM log;

-- 2. Which IP addresses are the requests coming from?
SELECT DISTINCT ip FROM log;

-- 3. What's the most common list of letters?
SELECT COUNT(letters) AS 'count', letters
FROM log
GROUP BY letters
ORDER BY count DESC
LIMIT 1;

-- 4. Which browser is being used the most?
SELECT browser_string, COUNT(browser_string) AS 'count'
FROM log
GROUP BY browser_string
ORDER BY count DESC
LIMIT 1;`,
                explanation:
                  'Run these directly at your `mysql>` prompt (or inside a DB query tool) to answer all four questions instantly.',
                runnable: false,
                expectedOutput: `COUNT(*): 4
DISTINCT ip: 127.0.0.1
Most common letters: (2, 'aeiou')
Most used browser: ('firefox', 2)`,
              },
              {
                title: 'Why SQL beats manual Python aggregation loops (runnable comparison)',
                language: 'python',
                code: `# Compare what Python has to write manually if you don't push aggregation to SQL:
rows = [
    ('life, the universe, and everything', 'aeiou', '127.0.0.1', 'firefox', "{'u', 'e', 'i', 'a'}"),
    ('hitch-hiker', 'aeiou', '127.0.0.1', 'safari', "{'i', 'e'}"),
    ('galaxy', 'xyz', '127.0.0.1', 'chrome', "{'y', 'x'}"),
    ('hitch-hiker', 'xyz', '10.0.0.5', 'firefox', 'set()'),
    ("don't panic", 'aeiou', '127.0.0.1', 'firefox', "{'o', 'a', 'i'}"),
]

print('Total requests (vs SELECT COUNT(*)):', len(rows))
print('Distinct IPs (vs SELECT DISTINCT ip):', sorted({r[2] for r in rows}))

letter_counts = {}
browser_counts = {}
for _, letters, _, browser, _ in rows:
    letter_counts[letters] = letter_counts.get(letters, 0) + 1
    browser_counts[browser] = browser_counts.get(browser, 0) + 1

top_letters = max(letter_counts.items(), key=lambda item: item[1])
top_browser = max(browser_counts.items(), key=lambda item: item[1])
print('Top letters:', top_letters, '| Top browser:', top_browser)`,
                explanation:
                  'Look how much boilerplate Python requires compared to a 4-line `GROUP BY ... ORDER BY ... LIMIT 1` SQL query—knowing when to let the database aggregate saves code and scales far better.',
                runnable: true,
              },
            ],
          },
        ],
        dumbQuestions: [
          {
            q: 'Why does `ORDER BY count DESC LIMIT 1` give the most common item?',
            a: '`GROUP BY` collapses identical values (like `\'aeiou\'` or `\'firefox\'`) into one group per value and `COUNT(...)` tallies each group. Sorting descending (`DESC`) puts the largest count first, and `LIMIT 1` returns just that top winner!',
          },
          {
            q: 'What comes next after context managers?',
            a: 'Now that you have mastered building classes and hooking into `with`, you are ready to build your own **function decorators** (Chapter 10) and handle database errors inside `__exit__` (Chapter 11)!',
          },
        ],
        exercise: {
          prompt:
            'Which SQL query finds the single most commonly searched `letters` string in `log`?',
          options: [
            "SELECT COUNT(letters) AS 'count', letters FROM log GROUP BY letters ORDER BY count DESC LIMIT 1;",
            'SELECT DISTINCT letters FROM log LIMIT 1;',
            'SELECT COUNT(*) FROM log ORDER BY letters ASC;',
            'SELECT letters FROM log GROUP BY ip LIMIT 1;',
          ],
          answer:
            "SELECT COUNT(letters) AS 'count', letters FROM log GROUP BY letters ORDER BY count DESC LIMIT 1;",
          explanation:
            '`GROUP BY letters` groups rows by each searched letter string, `COUNT(letters)` counts occurrences per group, `ORDER BY count DESC` ranks highest first, and `LIMIT 1` grabs the top row.',
        },
        toolbox: [
          'SELECT COUNT(*) FROM log',
          'SELECT DISTINCT ip FROM log',
          'GROUP BY + ORDER BY ... DESC LIMIT 1',
          'Right tool for the job: Python vs. SQL',
        ],
      },
    ],
  },
];

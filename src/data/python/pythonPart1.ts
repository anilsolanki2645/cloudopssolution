import type { Chapter } from '../../types/curriculum';

export const pythonPart1Chapters: Chapter[] = [
  {
    id: 'py-intro',
    track: 'python',
    numberLabel: 'Intro',
    title: 'How Head First Python Works',
    tagline: 'Why pictures, puzzles, and weird stories wire Python into your brain faster than dry reference manuals.',
    summary:
      'Before writing a single line of Python 3, learn why traditional textbooks bounce right off your brain, how metacognition tricks your memory into treating code like a hungry tiger, and the ground rules for getting the most out of this hands-on course.',
    topics: [
      {
        id: 'py-intro-t1',
        title: 'Brain-Friendly Python 3 Learning',
        subtitle: 'Why your brain ignores boring lectures — and what actually makes technical concepts stick',
        readTimeMinutes: 5,
        pdfPages: 'pp. xxvii–xxx',
        storyHook:
          '“I can’t believe they put THAT in a Python book.” Your brain craves novelty and filters out ordinary, dull text as “obviously not important.” If we want Python 3 to survive that filter, we can’t just lecture you.',
        sections: [
          {
            heading: 'Who Is This Course For? (And Who Should Back Away)',
            body: [
              'If you prefer actually doing things and applying what you learn over sitting through a monotonous lecture, you are in the right place. This track assumes you already know the basics of programming in some language — variables, conditionals, loops — and want to add Python 3 to your toolkit fast.',
              'Just as importantly, this is NOT an exhaustive reference manual packed with endless operator-precedence tables. Whenever a detail isn’t needed right now, we deliberately leave it out of your way so the core ideas stay razor sharp.'
            ],
            tablePreview: {
              title: 'Quick Brain-Check: Is This Python Track Right for You?',
              columns: ['Question', 'If Your Answer Is...', 'Verdict'],
              rows: [
                ['Do you prefer building and experimenting over long lectures?', 'Yes', 'This course is for you'],
                ['Do you already know basic programming in another language?', 'Yes', 'This course is for you'],
                ['Are you hunting for an encyclopedia of every obscure Python rule?', 'Yes', 'Back away — grab a reference book'],
                ['Would you rather pull toenails out than learn through puzzles?', 'Yes', 'Definitely back away']
              ],
              caption: 'Adapted from Head First Python (2nd Ed.) Intro, p. xxviii.'
            }
          },
          {
            heading: 'The Hungry Tiger Problem',
            body: [
              'Imagine you are out on a hike and a tiger leaps onto the trail in front of you. Neurons fire, emotions crank up, chemicals surge — and your brain instantly tags the moment: THIS MATTERS! Don’t forget it!',
              'Now imagine sitting in a warm, safe, tiger-free study room reading 450 dry pages of technical prose. Your brain tries to do you a favor by protecting scarce memory slots from “unimportant” routine text. Without surprise, visuals, and active problem solving, Python bounces straight off.'
            ],
            callout: {
              type: 'brain-tip',
              title: 'Conversational Style Boosts Recall by Up to 40%',
              text: 'Cognitive science studies cited in Head First show learners score up to 40% better when material uses a first-person conversational tone rather than formal textbook prose — your brain treats reading like holding up your end of a lively conversation.'
            }
          },
          {
            heading: 'Six Head First Learning Principles Built Into Every Chapter',
            body: [
              '1. Make it visual: Pairing diagrams and tables directly with the words they explain helps recall and problem-solving dramatically.',
              '2. Keep it conversational and personal: Stories beat lectures every single time.',
              '3. Force deep thinking: Exercises, code magnets, and open questions flex neurons on both sides of your brain.',
              '4. Catch and keep attention: Unexpected examples (like Hitchhiker’s Guide characters and a 99-bottles countdown) break the “asleep on page one” curse.',
              '5. Touch your emotions: Curiosity, surprise, bad jokes you groan at, and the “I rule!” rush when a script works lock concepts in.',
              '6. Use real people and real scenarios: Your brain pays far more attention to people (like Tom and Sarah arguing over function arguments) than abstract boxes.'
            ]
          }
        ],
        dumbQuestions: [
          {
            q: 'How can a tutorial with jokes, stories, and puzzles be a serious Python course?',
            a: 'Head First is engineered around neurobiology, cognitive science, and educational psychology. Humor, surprise, and visual puzzles force more neurons to fire simultaneously, encoding Python into multiple areas of your brain.'
          },
          {
            q: 'Why does the course assume I have programmed before?',
            a: 'Because you already understand what a loop or variable is conceptually, we don’t waste chapters explaining what RAM or binary numbers are — we jump straight into Python 3 idioms and real scripts.'
          }
        ],
        exercise: {
          prompt:
            'Why does Head First Python deliberately skip long tables of Python operators and precedence rules at the start of the book?',
          options: [
            'Because Python has no operator precedence rules',
            'Because dumping reference details upfront triggers your brain’s “this isn’t urgent” filter and clutters learning',
            'Because operator precedence only applies to Python 2',
            'Because IDLE automatically rewrites expressions for you'
          ],
          answer: 'Because dumping reference details upfront triggers your brain’s “this isn’t urgent” filter and clutters learning',
          explanation:
            'Head First strips out anything that isn’t immediately useful at that point in your journey so your working memory stays focused on building real Python 3 skills.'
        },
        toolbox: [
          'Visual + verbal dual coding',
          'Conversational active reading',
          'Novelty & curiosity hooks',
          'Learning experience vs. reference book'
        ]
      },
      {
        id: 'py-intro-t2',
        title: 'Metacognition: Thinking About Thinking',
        subtitle: 'Nine concrete ways to trick your brain into remembering Python 3 for the long haul',
        readTimeMinutes: 5,
        pdfPages: 'pp. xxxi–xxxiii',
        storyHook:
          '“I wonder how I can trick my brain into remembering this stuff...” If you want to learn Python faster and deeper, pay attention to how you pay attention. That skill is called metacognition.',
        sections: [
          {
            heading: 'Two Ways to Make Python Stick (Slow vs. Fast)',
            body: [
              'The slow, tedious way to learn is brute-force repetition: staring at the same syntax until your brain finally surrenders and saves it. The faster, far more effective way is mixing multiple kinds of brain activity — reading, drawing, predicting, typing code, and talking ideas out loud.',
              'Think of learning Python like getting in shape at the gym: watching someone else lift weights won’t build your muscles. You have to work through the challenges yourself.'
            ]
          },
          {
            heading: 'Bend Your Brain Into Submission: The 9 Fridge Rules',
            body: [
              '1. Slow down — the more deeply you understand, the less you have to memorize.',
              '2. Do the exercises and write notes — never skip straight to the solution before trying.',
              '3. Read EVERY “There Are No Dumb Questions” section — they are core curriculum, not optional sidebars!',
              '4. Make Python the last challenging thing you study before bed so your brain transfers it to long-term memory overnight.',
              '5. Talk about concepts out loud (even to yourself or a rubber duck) — speaking activates a completely different brain region.',
              '6. Listen to your brain — once you start skimming or forgetting the paragraph you just read, take a break.',
              '7. Feel something — get invested in the puzzles; even groaning at a bad pun beats feeling nothing.',
              '8. Drink plenty of water — mild dehydration drops cognitive performance before you even feel thirsty.',
              '9. Write a LOT of code! Coding is a skill, and running the real scripts yourself is non-negotiable.'
            ],
            callout: {
              type: 'brain-tip',
              title: 'Why Sleeping After Study Works Wonders',
              text: 'A huge chunk of long-term memory consolidation happens after you close your laptop. If you cram unrelated media right after studying, you interfere with that transfer — ending your night with Python gives your brain uninterrupted processing time.'
            }
          }
        ],
        dumbQuestions: [
          {
            q: 'Can I skip the exercises and just read the answers when I’m short on time?',
            a: 'Please don’t! The struggle before checking the solution is what signals your brain that the concept matters. Even 60 seconds of genuine effort before peeking multiplies retention.'
          },
          {
            q: 'Why do the same ideas keep popping up in multiple chapters?',
            a: 'Intentional redundancy! Seeing lists in Chapter 1, mastering them in Chapter 2, replacing them with sets in Chapter 3, and wrapping them into functions in Chapter 4 wires them into multiple neural pathways.'
          }
        ],
        exercise: {
          prompt: 'Which study habit BEST activates a different part of your brain to uncover hidden gaps in your understanding?',
          options: [
            'Re-reading the same page silently five times',
            'Highlighting every sentence in neon yellow',
            'Explaining the concept out loud in your own words to someone else (or yourself)',
            'Memorizing the table of contents'
          ],
          answer: 'Explaining the concept out loud in your own words to someone else (or yourself)',
          explanation:
            'Speaking engages separate speech and auditory processing regions and immediately exposes fuzzy spots where you thought you understood something until you tried to say it.'
        },
        toolbox: [
          'Metacognition',
          'Active problem solving before peeking',
          'Speaking explanations out loud',
          'Nighttime memory consolidation'
        ]
      },
      {
        id: 'py-intro-t3',
        title: 'Read Me: Python 3 Ground Rules',
        subtitle: 'Python 3 only, lean examples, and how to work through the interactive scripts',
        readTimeMinutes: 4,
        pdfPages: 'pp. xxxiv–xxxv',
        storyHook:
          'Before we crack open IDLE and write odd.py, let’s set four clear ground rules so nothing catches you off guard — starting with why Python 2 is nowhere to be found here.',
        sections: [
          {
            heading: 'This Curriculum Targets Python 3 (Not Python 2)',
            body: [
              'Everything in these chapters uses Python 3. You’ll use print() as a function, modern Unicode strings, Python 3’s built-in type annotations, and setuptools + pip packaging. Don’t run these examples under a legacy Python 2 interpreter.',
              'We also keep every example as lean as possible. Instead of wading through 200 lines of boilerplate to find the 2 lines that matter, each script isolates the exact concept you’re learning right now.'
            ]
          },
          {
            heading: 'Start at the Beginning and Run Every Script',
            body: [
              'Because each chapter builds directly on scripts from the previous chapter — evolving odd.py into odd2.py, then vowels.py through vowels7.py, and finally packaging vsearch.py into an installable module — work through the chapters in order.',
              'Throughout this platform, pure Python scripts are marked runnable right in your browser so you can tweak values and test ideas immediately, while interactive shell transcripts and terminal packaging commands show exact prompts and outputs to mirror locally.'
            ],
            callout: {
              type: 'cloud-bridge',
              title: 'Why Python 3 Fluency Powers Cloud & Data Engineering',
              text: 'Every modern CloudOps and Data Engineering stack — AWS Lambda, GCP Cloud Functions, boto3 automation, Apache Airflow DAGs, and PySpark pipelines — runs on Python 3. Building muscle memory with Python 3’s standard library, built-in collections, and clean packaging prepares you directly for production cloud work.'
            }
          }
        ],
        dumbQuestions: [
          {
            q: 'Should I copy-paste the code blocks or type them out myself?',
            a: 'Type them whenever possible (and modify the runnable browser snippets to test edge cases!). Typing trains your eyes to spot colons, indentation levels, and mismatched quotes.'
          },
          {
            q: 'Are the early examples meant to be production-hardened?',
            a: 'No — the book deliberately keeps early examples lean so the learning point shines without 100 lines of error handling distracting you. Robustness, exceptions, and packaging arrive step by step.'
          }
        ],
        exercise: {
          prompt: 'Which Python version and workflow rule does this curriculum follow?',
          options: [
            'Python 2.7 for backward compatibility, starting from any random chapter',
            'Python 3 only, working sequentially from Chapter 1 so each script builds on the last',
            'Python 3 mixed with Java main() classes in every file',
            'Reference-first theory for 3 chapters before writing any code'
          ],
          answer: 'Python 3 only, working sequentially from Chapter 1 so each script builds on the last',
          explanation:
            'Head First Python (2nd Ed.) strictly targets Python 3 and puts you to work writing and running real scripts right away in Chapter 1.'
        },
        toolbox: [
          'Python 3 standard',
          'Lean focused examples',
          'Sequential project evolution',
          'Browser + local IDLE practice'
        ]
      }
    ]
  },
  {
    id: 'py-ch1',
    track: 'python',
    numberLabel: 'Chapter 1',
    title: 'The Basics: Getting Started Quickly',
    tagline: 'Skip Hello World, jump straight into IDLE, explore the Standard Library, and tame Python suites and loops.',
    summary:
      'Write and run odd.py in IDLE, learn how the Python interpreter executes top-to-bottom without main(), explore sys/os/datetime/time/random/html with dir() and help(), master colon-and-indentation suites (if/elif/else), and count down 99 bottles with range() and beersong.py.',
    topics: [
      {
        id: 'py-ch1-t1',
        title: 'IDLE Shell vs. Edit Window & odd.py',
        subtitle: 'Breaking with Hello World tradition to run your first real Python 3 program',
        readTimeMinutes: 8,
        pdfPages: 'pp. 1–8, 13–15',
        storyHook:
          '“I knew it — you’re starting with Hello World, aren’t you?” Nope! In Python, Hello World is a single print() call that teaches almost nothing. Instead, let’s jump straight into odd.py and check whether this exact minute is an odd number.',
        sections: [
          {
            heading: 'IDLE’s Two Windows: The Shell (REPL) vs. The Edit Window',
            body: [
              'When you install Python 3, you also get IDLE — Python’s built-in IDE. Opening IDLE and choosing File -> New File... gives you two windows: the Python Shell (with the >>> prompt) and an untitled text Edit Window.',
              'The Shell is a REPL (Read-Eval-Print-Loop) built for testing single statements interactively. The Edit Window is where you type complete programs, save them with a .py extension (like odd.py), and press F5 to execute them. If you forget to save first, IDLE insists you save before running; if you have a syntax error, IDLE highlights the trouble spot with a red block.'
            ],
            callout: {
              type: 'brain-tip',
              title: 'Python vs. IDLE vs. The Interpreter',
              text: '“Python” is the language. “IDLE” is the built-in IDE. “The Python interpreter” is the engine that actually reads and executes your code (though everyone lazily calls it “Python” too). There’s no manual edit-compile-link-run cycle — just save and press F5!'
            }
          },
          {
            heading: 'Top-to-Bottom Execution with No main() Function',
            body: [
              'If you’re coming from C, Java, or Go, notice something shocking about odd.py: there is NO main() function! The interpreter starts at line 1 and executes straight down to the bottom.',
              'Line 1 imports datetime from the datetime module. Next, odds creates a list of odd numbers wrapped in square brackets [] — Python allows a single statement to span multiple lines until the matching closing ] appears. Python variables are dynamically assigned: odds becomes a list simply because you assigned a list to it, with no type predeclaration.'
            ],
            callout: {
              type: 'anatomy',
              title: 'Dissecting from datetime import datetime',
              text: 'The first datetime is the name of the Standard Library module; the second datetime after import is the specific submodule inside it. Yes, naming a submodule the exact same thing as its parent module is confusing — at least now you know why you see datetime twice!'
            },
            codeBlocks: [
              {
                title: 'odd.py — Check If the Current Minute Is Odd',
                language: 'python',
                code: `from datetime import datetime

odds = [ 1,  3,  5,  7,  9, 11, 13, 15, 17, 19,
        21, 23, 25, 27, 29, 31, 33, 35, 37, 39,
        41, 43, 45, 47, 49, 51, 53, 55, 57, 59 ]

right_this_minute = datetime.today().minute

if right_this_minute in odds:
    print("This minute seems a little odd.")
else:
    print("Not an odd minute.")`,
                explanation:
                  'Run this in your browser! Depending on the current minute on the clock, it prints either "This minute seems a little odd." or "Not an odd minute." Wait 60 seconds and run it again to see the other branch execute.',
                runnable: true,
                expectedOutput: 'This minute seems a little odd.  (or "Not an odd minute." depending on the current minute)'
              }
            ]
          },
          {
            heading: 'Dot Notation & the Super-Handy in Operator',
            body: [
              'Look at right_this_minute = datetime.today().minute. Calling datetime.today() returns a time object, and appending .minute grabs its minute attribute immediately without creating a throwaway time_now temporary variable.',
              'Next, if right_this_minute in odds: uses Python’s in operator to ask whether one object sits inside another, returning True or False. Try running the chained vs. split version below.'
            ],
            codeBlocks: [
              {
                title: 'Chained Dot Notation vs. Temporary Variable',
                language: 'python',
                code: `from datetime import datetime

# Most Python programmers chain attributes directly:
right_this_minute = datetime.today().minute

# Which produces the exact same value as splitting into two lines:
time_now = datetime.today()
also_this_minute = time_now.minute

print("Chained:", right_this_minute, "| Split:", also_this_minute)`,
                explanation:
                  'Unless you actually need time_now again later in your script, Pythonistas skip the temporary variable and chain .minute right onto today().',
                runnable: true
              }
            ]
          }
        ],
        dumbQuestions: [
          {
            q: 'Is the Python interpreter similar to the Java VM?',
            a: 'Yes and no. Both execute your code, but unlike the JVM, you never explicitly compile source code into .class binaries before running. Python handles compilation invisibly under the hood whenever you run a script.'
          },
          {
            q: 'Why didn’t we have to declare the type of odds or right_this_minute?',
            a: 'In Python, variables spring into existence the moment you assign to them and dynamically take on the type of whatever object they refer to.'
          }
        ],
        exercise: {
          prompt:
            'Suppose your system clock reads 14:22:45 when you press F5 on odd.py. What happens when the interpreter executes odd.py?',
          codeSnippet: `right_this_minute = datetime.today().minute
if right_this_minute in odds:
    print("This minute seems a little odd.")
else:
    print("Not an odd minute.")`,
          options: [
            'It throws a compile error because there is no main() function',
            'right_this_minute is 22, which is not in odds, so it prints "Not an odd minute."',
            'right_this_minute is 14, so it prints "Not an odd minute."',
            'right_this_minute is 45, so it prints "This minute seems a little odd."'
          ],
          answer: 'right_this_minute is 22, which is not in odds, so it prints "Not an odd minute."',
          explanation:
            'datetime.today().minute extracts the minute component (22). Since 22 is even and absent from odds, the in operator returns False and the else suite runs.'
        },
        toolbox: [
          'IDLE Shell (REPL) vs. Edit Window',
          'F5 to run saved .py files',
          'Python interpreter (top-to-bottom execution)',
          'Dynamic variable assignment',
          'datetime.today().minute',
          'in membership operator'
        ]
      },
      {
        id: 'py-ch1-t2',
        title: 'Batteries Included: The Standard Library, dir() & help()',
        subtitle: 'Exploring sys, os, datetime, time, random, html — and inspecting docs inside the shell',
        readTimeMinutes: 8,
        pdfPages: 'pp. 9–12, 28–31',
        storyHook:
          'Ever open a shiny new gadget only to discover “batteries not included”? Python never disappoints you like that. Right out of the box, Python ships with a huge Standard Library of reusable modules — plus interactive docs right inside the >>> shell.',
        sections: [
          {
            heading: 'Functions Live Inside Modules Inside the Standard Library',
            body: [
              'Think of a module as a collection of related functions and attributes. Python’s Standard Library bundles dozens of battle-tested modules for dates, files, OS calls, HTML escaping, random numbers, email, ZIP archives, web servers, and even SQLite databases.',
              'Beyond the Standard Library, the Python community also maintains tens of thousands of third-party packages on PyPI (pypi.python.org) — we’ll package and install our own with pip in Chapter 4!'
            ],
            tablePreview: {
              title: 'Up Close with Six Everyday Standard Library Modules',
              columns: ['Module', 'Key Function / Attribute', 'What It Gives Your Code'],
              rows: [
                ['sys', 'sys.platform, sys.version', 'Identifies your OS kernel (e.g., win32, darwin, linux) and Python build'],
                ['os', 'os.getcwd(), os.environ, os.getenv()', 'Cross-platform working directory and environment variables'],
                ['datetime', 'datetime.date.today(), .isoformat()', 'Current date objects, .day/.month/.year fields, and ISO strings'],
                ['time', 'time.strftime("%H:%M"), time.sleep(5)', 'Formatted timestamps ("%A %p") and execution pauses'],
                ['random', 'random.randint(1, 60)', 'Generates random integers within an inclusive [a, b] range'],
                ['html', 'html.escape(), html.unescape()', 'Safely encodes <script> tags into HTML entities and decodes them back']
              ],
              caption: 'All six modules come preinstalled with Python 3 — zero downloads needed.'
            }
          },
          {
            heading: 'Try the Standard Library Live',
            body: [
              'Notice how some modules primarily expose preset attributes (like sys.platform and os.environ), while others expose functions you invoke with parentheses () (like os.getcwd() or html.escape(...)). Run the sampler below to see them all work together.'
            ],
            codeBlocks: [
              {
                title: 'Standard Library Sampler (sys, os, datetime, time, random, html)',
                language: 'python',
                code: `import sys
import os
import datetime
import time
import random
import html

print("Platform:", sys.platform)
print("CWD:", os.getcwd())
print("Today ISO:", datetime.date.isoformat(datetime.date.today()))
print("Clock:", time.strftime("%H:%M — %A %p"))
print("Lucky roll:", random.randint(1, 60))

safe = html.escape("This HTML fragment contains a <script>script</script> tag.")
print("Escaped:", safe)
print("Unescaped:", html.unescape("I &hearts; Python's &lt;standard library&gt;."))`,
                explanation:
                  'Every one of these imports comes straight from Python 3’s built-in Standard Library and runs cleanly across Windows, macOS, Linux, and browser runtimes.',
                runnable: true
              }
            ]
          },
          {
            heading: 'Two Ways to import (and How to Avoid Name Collisions)',
            body: [
              'Python has only one import statement, used in two styles: `from os import getcwd` imports getcwd directly into your program’s namespace so you call `getcwd()` unqualified. By contrast, `import time` brings in the module object, so you qualify calls with dot notation: `time.sleep(5)`.',
              'Which should you choose? Watch out for collisions: if modules A and B both define a function named F, writing `from A import F` and `from B import F` causes the second import to clobber the first! Importing `import A` and `import B` lets you call `A.F()` and `B.F()` unambiguously.'
            ]
          },
          {
            heading: 'Introspecting Anything at the >>> Prompt with dir() and help()',
            body: [
              'Forgot what functions live inside random or what arguments randint expects? Don’t break focus searching the web — ask the shell! `dir(random)` lists every attribute and function on the module, and `help(random.randint)` prints its official docstring right in your terminal.',
              'Pro tip for IDLE’s >>> prompt: press Alt-P (Windows/Linux) or Ctrl-P (macOS) to cycle back through previous commands instead of retyping them.'
            ],
            callout: {
              type: 'cloud-bridge',
              title: 'os.getenv() & sys in Production CloudOps Scripts',
              text: 'Every real CloudOps and ETL pipeline relies on os.getenv("AWS_REGION") or os.getenv("DATABASE_URL") to inject configuration safely from environment variables instead of hardcoding secrets, and uses html.escape() when rendering untrusted strings into web dashboards.'
            },
            codeBlocks: [
              {
                title: 'Inspecting random in the IDLE Shell with dir() and help()',
                language: 'python',
                code: `>>> import random
>>> dir(random)
['BPF', 'LOG4', ..., 'randint', 'random', 'randrange', 'sample', 'seed', ...]
>>> help(random.randint)
Help on method randint in module random:

randint(a, b) method of random.Random instance
    Return random integer in range [a, b], including both end points.

>>> random.randint(1, 60)
27`,
                explanation:
                  'dir() and help() are built for interactive exploration at the >>> REPL rather than inside production scripts.',
                runnable: false
              }
            ]
          }
        ],
        dumbQuestions: [
          {
            q: 'Is there one strictly “correct” way to write import statements?',
            a: 'Usually it’s preference, except when two modules define functions with the same name. Using `import mod` + `mod.func()` keeps namespaces separate and prevents silent overwrites.'
          },
          {
            q: 'Where can I browse the complete Standard Library documentation?',
            a: 'Head to https://docs.python.org/3/library/index.html — or inspect any loaded module offline right inside the shell using dir() and help().'
          }
        ],
        exercise: {
          prompt:
            'Both module `alpha` and module `beta` define a function called `parse()`. How should you import them so you can safely call both functions in the same script?',
          options: [
            'from alpha import parse; from beta import parse',
            'import alpha; import beta — then call alpha.parse() and beta.parse()',
            'import parse from alpha, beta',
            'Python forbids importing two modules that share a function name'
          ],
          answer: 'import alpha; import beta — then call alpha.parse() and beta.parse()',
          explanation:
            'Using `from ... import parse` twice overwrites the first `parse` in your namespace. Qualifying calls with `alpha.parse()` and `beta.parse()` avoids any collision.'
        },
        toolbox: [
          'Standard Library (“batteries included”)',
          'import mod vs. from mod import fn',
          'sys & os (getcwd, environ, getenv)',
          'datetime & time.strftime',
          'html.escape() & html.unescape()',
          'dir() & help() introspection'
        ]
      },
      {
        id: 'py-ch1-t3',
        title: 'Indentation, Colons & Suites: if, elif, else',
        subtitle: 'Why Python ditched curly braces for code blocks — and the #1 whitespace trap to avoid',
        readTimeMinutes: 7,
        pdfPages: 'pp. 15–19, 39–40, 45',
        storyHook:
          '“Wait — what happened to my curly braces?!” Coming from C, Java, or JavaScript, seeing blocks controlled purely by indentation feels downright disorienting at first. Give it 48 hours and you’ll wonder why you ever typed {} around code.',
        sections: [
          {
            heading: 'No Curly Braces: Colons Introduce Indented Suites',
            body: [
              'Python DOES use curly braces {} — just not for code blocks (you’ll use {} for dictionaries and sets in Chapter 3!). Instead, Python groups statements into a **suite** (Python-speak for a code block) using indentation.',
              'Two visual rules govern every suite: first, the header line (`if`, `elif`, `else`, `for`, `def`) MUST end with a colon (`:`). Second, every line belonging to that suite MUST be indented consistently beneath it. Forget the colon or forget to indent, and the interpreter raises a SyntaxError immediately.'
            ]
          },
          {
            heading: 'Decision Chains with if, elif, and else',
            body: [
              'Need more than two branches? Other languages spell it `else if` or `elseif`, but Python spells it `elif` — aligned at the exact same indentation level as `if` and `else`. You can chain as many `elif` clauses as you need.',
              'Suites can also hold embedded (nested) suites at deeper indentation levels: level zero for top-level code, level one for the outer suite, level two for an inner suite, and so on. Just remember: two blocks at the same indentation level belong to the **same** suite only if no unindented line sits between them.'
            ],
            codeBlocks: [
              {
                title: 'Embedded Suites Across Indentation Levels 0, 1, and 2',
                language: 'python',
                code: `today = 'Sunday'
condition = 'Headache'

if today == 'Saturday':
    print('Party!')
elif today == 'Sunday':
    if condition == 'Headache':
        print('Recover, then rest.')
    else:
        print('Rest.')
else:
    print('Work, work, work.')`,
                explanation:
                  'Try changing `today` to "Saturday" or "Monday", or changing `condition` to "Great", and re-run to watch which suite executes.',
                runnable: true,
                expectedOutput: 'Recover, then rest.'
              }
            ]
          },
          {
            heading: 'The Golden Rule: Never Mix Tabs and Spaces',
            body: [
              'Indentation is the reason Python code looks clean and readable everywhere — Guido van Rossum designed the language knowing code is read far more often than it is written.',
              'There is just one classic newbie trap: mixing Tab characters with Spaces! Because different editors render tab stops differently, code can look perfectly aligned on your screen while Python refuses to run it (or worse, groups statements wrong). Configure your editor to insert 4 spaces when you tap Tab. In IDLE, highlight code and use Format -> Indent Region, Dedent Region, or Edit -> Select All followed by Format -> Untabify Region to convert any stray tabs into spaces.'
            ],
            callout: {
              type: 'watch-out',
              title: 'Two Silent Slip-Ups: Missing Colons & Misspelled Variables',
              text: 'Forgetting the trailing `:` after if/else/for trips up every Python newcomer at least once. Even trickier: if you accidentally assign to `nwe_num` instead of `new_num`, Python won’t warn you — because variables are created dynamically on assignment, it assumes you meant a brand-new variable!'
            }
          }
        ],
        dumbQuestions: [
          {
            q: 'Is all this indentation really the only catch to Python’s readable syntax?',
            a: 'Yes! Once you spend a couple of days with 4-space indentation, you’ll stop noticing you’re doing it — and reading other people’s Python becomes vastly faster because nobody can hide mismatched braces behind misleading indentation.'
          },
          {
            q: 'My code looks completely lined up in IDLE, yet Python keeps complaining about indentation!',
            a: 'You almost certainly mixed tabs and spaces. In IDLE, choose Edit -> Select All, then Format -> Untabify Region to convert every tab into spaces in one click.'
          }
        ],
        exercise: {
          prompt:
            'In the weekend-planner snippet above, what prints if `today = "Sunday"` and `condition = "Energized"`?',
          options: [
            'Party!',
            'Recover, then rest.',
            'Rest.',
            'Work, work, work.'
          ],
          answer: 'Rest.',
          explanation:
            'today == "Sunday" enters the elif suite (level 1). Inside, condition == "Headache" is False, so the inner else suite (level 2) runs and prints "Rest.".'
        },
        toolbox: [
          'Suites (indented code blocks)',
          'Colon (:) suite introducer',
          'if / elif / else',
          'Nested indentation levels (0, 1, 2)',
          '4 spaces per indent (no mixed tabs)',
          'IDLE Indent Region & Untabify Region'
        ]
      },
      {
        id: 'py-ch1-t4',
        title: 'for Loops, range(), odd2.py & beersong.py',
        subtitle: 'Repeating suites with for, controlling start/stop/step in range(), and singing 99 bottles',
        readTimeMinutes: 9,
        pdfPages: 'pp. 20–27, 30–38, 41–46',
        storyHook:
          'Running odd.py once is fine, but what if we want it to check five times with a random pause between runs — and then tackle Head First’s classic serious business application: singing all 99 verses of the Beer Song?',
        sections: [
          {
            heading: 'Experiment First at >>>: for Loops Over Any Sequence',
            body: [
              'Most Python developers prototype snippets at the >>> prompt before touching working files. When you know ahead of time how many times to loop, reach for `for` (save `while` for loops where the iteration count isn’t known upfront).',
              'Python’s `for` loop iterates automatically over any **sequence** — an ordered collection like a list `[1, 2, 3]` or a string `"Hi!"` — and stops automatically when it reaches the end. To loop an exact number of times, pass `range(5)`! Tip: when typing a multi-line suite at the >>> prompt, press Enter twice at the end to execute it.'
            ],
            codeBlocks: [
              {
                title: 'Three Ways to Loop with for (List, String, range)',
                language: 'python',
                code: `for i in [1, 2, 3]:
    print(i)

for ch in "Hi!":
    print(ch)

for num in range(5):
    print('Head First Rocks!')`,
                explanation:
                  'Notice that in the third loop we never even use `num` inside the suite — Python doesn’t care whether you reference the loop variable or just let it drive 5 iterations.',
                runnable: true,
                expectedOutput: `1
2
3
H
i
!
Head First Rocks!
Head First Rocks!
Head First Rocks!
Head First Rocks!
Head First Rocks!`
              }
            ]
          },
          {
            heading: 'Upgrading odd.py to odd2.py with sleep() and randint()',
            body: [
              'Using our shell experiments, we can extend odd.py in one go: select the 5 lines you want to repeat in IDLE and choose Format -> Indent Region, wrap them in `for i in range(5):`, and add `import random` and `import time` at the top.',
              'Inside the loop, `wait_time = random.randint(1, 60)` generates a random integer between 1 and 60 inclusive, and `time.sleep(wait_time)` pauses execution for that many seconds.'
            ],
            codeBlocks: [
              {
                title: 'odd2.py — Exact Book Program (Pauses 1–60 Seconds Per Loop)',
                language: 'python',
                code: `from datetime import datetime

import random
import time

odds = [ 1,  3,  5,  7,  9, 11, 13, 15, 17, 19,
        21, 23, 25, 27, 29, 31, 33, 35, 37, 39,
        41, 43, 45, 47, 49, 51, 53, 55, 57, 59 ]

for i in range(5):
    right_this_minute = datetime.today().minute
    if right_this_minute in odds:
        print("This minute seems a little odd.")
    else:
        print("Not an odd minute.")
    wait_time = random.randint(1, 60)
    time.sleep(wait_time)`,
                explanation:
                  'In IDLE this runs for up to 5 minutes across 5 random pauses. Rather than freezing your browser tab for minutes, run the quick simulated version right below!',
                runnable: false
              },
              {
                title: 'Browser Test Drive: odd2.py with Quick 0.1s Pause',
                language: 'python',
                code: `from datetime import datetime
import random
import time

odds = [ 1,  3,  5,  7,  9, 11, 13, 15, 17, 19,
        21, 23, 25, 27, 29, 31, 33, 35, 37, 39,
        41, 43, 45, 47, 49, 51, 53, 55, 57, 59 ]

for i in range(5):
    right_this_minute = datetime.today().minute
    if right_this_minute in odds:
        print("This minute seems a little odd.")
    else:
        print("Not an odd minute.")
    wait_time = random.randint(1, 60)
    print(f"  (Would sleep {wait_time}s in IDLE)")
    time.sleep(0.1)`,
                explanation:
                  'Same exact logic and random wait generation, just using a brisk 0.1s sleep so you can see all 5 iterations immediately in the browser.',
                runnable: true
              }
            ]
          },
          {
            heading: 'Mastering range(start, stop, step) & beersong.py',
            body: [
              'Calling `help(range)` reveals its full signature: `range(start, stop[, step])`. START is where counting begins (default 0); STOP is where it ends **up to, but NOT including**, stop; STEP is the stride (default 1) — and a negative step counts backward!',
              'Feed `range(...)` into `list(...)` to inspect the generated integers. Watch out: `list(range(10, 0, 2))` gives `[]` because start > stop with a positive step. Once `range(99, 0, -1)` clicks, you’re ready for `beersong.py` — complete with nested `if/else` logic switching `"bottles"` to `"bottle"` right before the final verse!'
            ],
            callout: {
              type: 'brain-tip',
              title: 'Remember START, STOP, STEP — They Return in Chapter 2!',
              text: 'START (where to begin), STOP (up-to-but-not-including), and STEP (stride / direction) aren’t just for range(). In Chapter 2 you’ll drop the exact same three values inside square brackets [start:stop:step] to slice lists and strings!'
            },
            codeBlocks: [
              {
                title: 'Experimenting with range(start, stop, step)',
                language: 'python',
                code: `print("range(5):", list(range(5)))
print("range(5, 10):", list(range(5, 10)))
print("range(0, 10, 2):", list(range(0, 10, 2)))
print("range(10, 0, -2):", list(range(10, 0, -2)))
print("range(10, 0, 2):", list(range(10, 0, 2)))`,
                explanation:
                  'Notice how stop is never included in the output — and when start > stop with a positive step, Python politely returns an empty sequence [].',
                runnable: true,
                expectedOutput: `range(5): [0, 1, 2, 3, 4]
range(5, 10): [5, 6, 7, 8, 9]
range(0, 10, 2): [0, 2, 4, 6, 8]
range(10, 0, -2): [10, 8, 6, 4, 2]
range(10, 0, 2): []`
              },
              {
                title: 'beersong.py — Head First Classic Countdown (99 to 1)',
                language: 'python',
                code: `word = "bottles"
for beer_num in range(99, 0, -1):
    print(beer_num, word, "of beer on the wall.")
    print(beer_num, word, "of beer.")
    print("Take one down.")
    print("Pass it around.")
    if beer_num == 1:
        print("No more bottles of beer on the wall.")
    else:
        new_num = beer_num - 1
        if new_num == 1:
            word = "bottle"
        print(new_num, word, "of beer on the wall.")
    print()`,
                explanation:
                  'A handful of readable Python lines sings all 99 verses — handling singular "1 bottle" cleanly when new_num reaches 1 and ending on "No more bottles of beer on the wall."',
                runnable: true
              }
            ]
          }
        ],
        dumbQuestions: [
          {
            q: 'In `for num in range(5):`, what if I don’t use `num` inside the loop body?',
            a: 'Totally fine! Python happily assigns each integer to `num` and lets you ignore it whenever you just want to repeat a suite N times.'
          },
          {
            q: 'Why does `list(range(99, 0, -1))` stop at 1 instead of 0?',
            a: 'Because `stop` (0) is always excluded! Counting down by -1 from 99 stops right before 0, giving 99 down through 1.'
          }
        ],
        exercise: {
          prompt: 'What does `list(range(10, 0, 2))` return, and why?',
          options: [
            '[10, 8, 6, 4, 2] because Python automatically flips the sign',
            '[10, 12, 14] before timing out',
            '[] (an empty list) because start (10) is already past stop (0) when stepping positively (+2)',
            'ValueError: step must be negative'
          ],
          answer: '[] (an empty list) because start (10) is already past stop (0) when stepping positively (+2)',
          explanation:
            'Python won’t stop you from writing a mismatched range! With a positive step (+2), starting at 10 can never move toward 0, so range yields zero values.'
        },
        toolbox: [
          'for loop over lists, strings & ranges',
          'range(start, stop, step)',
          'Negative step countdowns',
          'time.sleep() & random.randint()',
          'beersong.py'
        ]
      }
    ]
  },
  {
    id: 'py-ch2',
    track: 'python',
    numberLabel: 'Chapter 2',
    title: 'List Data: Working with Ordered Data',
    tagline: 'Meet Python’s four built-in data structures, grow and shrink lists dynamically, and slice without destroying your data.',
    summary:
      'Discover why everything in Python is an object, preview all four built-in collections (list, tuple, dict, set), build vowels.py through vowels3.py with append and not in, master remove/pop/extend/insert in panic.py, avoid the assignment-vs-copy trap, slice sequences in panic2.py and marvin.py, and see when lists hit their limits.',
    topics: [
      {
        id: 'py-ch2-t1',
        title: 'Objects, Variables & the Four Built-in Data Structures',
        subtitle: 'Why “everything is an object” matters — and meeting list, tuple, dictionary, and set',
        readTimeMinutes: 7,
        pdfPages: 'pp. 47–55',
        storyHook:
          'Programming is all about acquiring, storing, and transforming data. Before we dive deep into lists, step back and meet the four built-in data structures that handle roughly 80% of every Python program’s data needs.',
        sections: [
          {
            heading: 'Numbers, Strings... and “Everything Is an Object”',
            body: [
              'Assign `wait_time = random.randint(1, 60)` or `word = "bottles"`, and the variable automatically adopts the type of the assigned value. No predeclaration needed!',
              'Even more important: in Python, **everything is an object** — numbers, strings, lists, functions, even modules. Every object has state (data) and behavior (methods), and ANY object can be assigned to ANY variable or stored inside a collection.'
            ],
            callout: {
              type: 'brain-tip',
              title: 'Is Python Object-Oriented? Sort of!',
              text: 'Unlike Java, Python never forces you to wrap code inside classes — none of our Chapter 1 scripts used a class, and OOP is optional. Yet under the hood every value behaves like a class-derived object, making Python deeply object-based.'
            }
          },
          {
            heading: 'Meet the Four Built-in Data Structures (No import Required)',
            body: [
              'Python builds four powerhouse collections straight into the language: **list**, **tuple**, **dictionary**, and **set**. Together they cover ~80% of everyday programming needs (the specialized 20% comes from custom classes and libraries later).',
              'Don’t confuse Python’s `list` with a linked list! A Python `list` works like a supercharged, dynamically resizing array with 0-based slots that can even mix different object types in the same list.'
            ],
            tablePreview: {
              title: 'Python’s Four Built-in Data Structures at a Glance',
              columns: ['Structure', 'Delimiters', 'Ordered?', 'Mutable?', 'Duplicates?', 'Best Used For'],
              rows: [
                ['list', '[ ... ]', 'Yes (0-indexed)', 'Yes (grow/shrink)', 'Allowed', 'Ordered collection of related items (e.g., temps, vowels)'],
                ['tuple', '( ... )', 'Yes (0-indexed)', 'No (immutable)', 'Allowed', 'Constant lists that must never change'],
                ['dictionary', '{ k: v }', 'Key-based lookup', 'Yes', 'Keys unique', 'Two-column key/value records & frequency counts'],
                ['set', '{ a, b } / set()', 'No', 'Yes', 'Forbidden', 'Fast membership checks, deduplication, union/intersection']
              ],
              caption: 'We master lists in Chapter 2, then dive deep into dict, set, and tuple in Chapter 3.'
            }
          },
          {
            heading: 'Spotting & Creating Literal Lists in Code',
            body: [
              'Lists are enclosed in square brackets `[]` with items separated by commas. When you write items directly in code, it’s called a **literal list**. Because lists themselves are objects, you can even nest lists inside other lists!'
            ],
            codeBlocks: [
              {
                title: 'Literal Lists: Empty, Homogeneous, Mixed & Nested',
                language: 'python',
                code: `prices = []
temps = [32.0, 212.0, 0.0, 81.6, 100.0, 45.3]
words = ['hello', 'world']
car_details = ['Toyota', 'RAV4', 2.2, 60807]

everything = [prices, temps, words, car_details]
odds_and_ends = [[1, 2, 3], ['a', 'b', 'c'], ['One', 'Two', 'Three']]

print("Car:", car_details)
print("Nested:", odds_and_ends)
print("Everything length:", len(everything))`,
                explanation:
                  'Notice car_details freely mixes strings, a float, and an integer — Python lists are both dynamic and heterogeneous.',
                runnable: true,
                expectedOutput: `Car: ['Toyota', 'RAV4', 2.2, 60807]
Nested: [[1, 2, 3], ['a', 'b', 'c'], ['One', 'Two', 'Three']]
Everything length: 4`
              }
            ]
          }
        ],
        dumbQuestions: [
          {
            q: 'I thought a “list” in computer science meant a linked list of nodes and pointers. Is Python’s list a linked list?',
            a: 'Nope! Python’s `list` is an indexed, array-like sequence whose slots are numbered from 0 upward and resize dynamically in memory.'
          },
          {
            q: 'What good is a tuple if it’s just a list that can never change?',
            a: 'Guaranteeing data can’t mutate prevents nasty side-effect bugs and lets Python optimize memory/performance for fixed collections.'
          }
        ],
        exercise: {
          prompt:
            'Which built-in data structure is best when you have a list of travel destinations where order matters AND you plan to add/remove stops as the trip evolves?',
          options: ['tuple', 'list', 'set', 'dictionary'],
          answer: 'list',
          explanation:
            'A travel itinerary requires preserving insertion order AND mutability (adding/removing stops). A tuple is immutable, a set is unordered, and a dictionary maps key/value pairs.'
        },
        toolbox: [
          'Everything is an object',
          'list, tuple, dict, set overview',
          'The 80/20 data structure rule',
          'Literal lists [] & mixed types',
          'Nested lists'
        ]
      },
      {
        id: 'py-ch2-t2',
        title: 'Growing Lists with vowels, append() & in / not in',
        subtitle: 'Building lists dynamically at runtime from vowels.py to vowels3.py',
        readTimeMinutes: 7,
        pdfPages: 'pp. 56–61',
        storyHook:
          'Writing a literal list works when you already know every element. But what when you’re scanning a word like “Milliways” and don’t know which vowels you’ll discover until the code runs?',
        sections: [
          {
            heading: 'Checking for Vowels with in (vowels.py)',
            body: [
              'Start with a literal list `vowels = [\'a\', \'e\', \'i\', \'o\', \'u\']` (for simplicity in Chapters 2–4, we ignore `y`). Loop over `"Milliways"` character by character and test `if letter in vowels:`.',
              'Wait: `"Milliways"` prints `i`, `i`, `a` — repeating `i` twice! What if we want to display each unique vowel only once? When copying code from the Shell into IDLE’s Edit Window to build `vowels.py`, remember to strip out any `>>>` prompts or Python will raise a SyntaxError.'
            ],
            codeBlocks: [
              {
                title: 'vowels.py — Find Every Vowel in "Milliways"',
                language: 'python',
                code: `vowels = ['a', 'e', 'i', 'o', 'u']
word = "Milliways"
for letter in word:
    if letter in vowels:
        print(letter)`,
                explanation:
                  'This prints every vowel as it is encountered, including duplicates.',
                runnable: true,
                expectedOutput: `i
i
a`
              }
            ]
          },
          {
            heading: 'Growing an Empty List at Runtime with append() & not in',
            body: [
              'To remember found vowels without duplicates, create a second empty list `found = []` (`len(found)` starts at `0`). You add items onto the end of a list using dot notation with the `.append()` method: `found.append(\'a\')`.',
              'Before appending a vowel, check `if letter not in found:` — the `not in` operator ensures we only append a vowel if it isn’t already recorded! Then a second `for` loop at indentation level zero prints the deduplicated list (`vowels2.py`). Finally, swap `"Milliways"` for `input("Provide a word to search for vowels: ")` to make `vowels3.py` interactive!'
            ],
            callout: {
              type: 'brain-tip',
              title: 'Wait — Wouldn’t a Set Be Better for Avoiding Duplicates?',
              text: 'Sharp eyes! A set IS specifically designed to forbid duplicates — and we’ll refactor vowels3.py into a sleek set-based vowels7.py in Chapter 3. For now, focus on mastering runtime list growth with append() and not in.'
            },
            codeBlocks: [
              {
                title: 'vowels2.py — Unique Vowels Only with append() & not in',
                language: 'python',
                code: `vowels = ['a', 'e', 'i', 'o', 'u']
word = "Milliways"
found = []
for letter in word:
    if letter in vowels:
        if letter not in found:
            found.append(letter)
for vowel in found:
    print(vowel)`,
                explanation:
                  'Try changing word to "hitchhiker" or "rhythm" and re-running! Only unique vowels appear, in the order they were first seen.',
                runnable: true,
                expectedOutput: `i
a`
              },
              {
                title: 'vowels3.py — Making It Interactive with input()',
                language: 'python',
                code: `vowels = ['a', 'e', 'i', 'o', 'u']
word = input("Provide a word to search for vowels: ")
found = []
for letter in word:
    if letter in vowels:
        if letter not in found:
            found.append(letter)
for vowel in found:
    print(vowel)`,
                explanation:
                  'Python’s built-in input() function pauses in IDLE and waits for the user to type a word and press Enter.',
                runnable: false
              }
            ]
          }
        ],
        dumbQuestions: [
          {
            q: 'Does len() only work on lists?',
            a: 'No! len() is a built-in function (BIF) that returns the item count for strings, lists, tuples, dictionaries, and sets alike.'
          },
          {
            q: 'Why does the second `for` loop in vowels2.py sit flush with the left margin instead of indented under the first loop?',
            a: 'Because we want the first loop to finish collecting **all** unique vowels first, and only **then** run the second loop once to print the collected results.'
          }
        ],
        exercise: {
          prompt: 'What does `found` contain after running vowels2.py with `word = "hitch-hiker"`?',
          options: [
            "['i', 'i', 'e']",
            "['i', 'e']",
            "['e', 'i']",
            "['a', 'e', 'i', 'o', 'u']"
          ],
          answer: "['i', 'e']",
          explanation:
            'Lists preserve insertion order! `"hitch-hiker"` encounters `i` first, ignores the second `i` because of `not in found`, and then appends `e`.'
        },
        toolbox: [
          'Empty list [] & len()',
          'list.append(obj)',
          'in & not in membership checks',
          'input() prompt function',
          'vowels.py -> vowels2.py -> vowels3.py'
        ]
      },
      {
        id: 'py-ch2-t3',
        title: 'Modifying Lists, panic.py & .copy() vs. Assignment',
        subtitle: 'Shrinking and reshaping lists with remove, pop, extend, insert — and avoiding the aliasing trap',
        readTimeMinutes: 9,
        pdfPages: 'pp. 62–73',
        storyHook:
          'You’ve mastered appending to the end of a list. Now grab remove(), pop(), extend(), and insert(), transform “Don’t panic!” into “on tap” in panic.py, and learn why `second = first` introduces a sneaky bug.',
        sections: [
          {
            heading: 'Four Essential List Methods: remove, pop, extend, insert',
            body: [
              '1. `remove(value)`: deletes the **first** occurrence matching `value` (NOT an index!). Raises an error if the value isn’t in the list.',
              '2. `pop([index])`: removes AND **returns** the object at `index` (or the last item if you omit `index`). Assign the popped item to a variable or use it inline; otherwise Python reclaims its memory.',
              '3. `extend(other_list)`: loops through `other_list` and appends each of its items onto the end of your list. Watch out: `nums.extend([])` does nothing, whereas `nums.append([])` appends an empty nested list!',
              '4. `insert(index, obj)`: inserts `obj` **before** slot `index` — great for prepending at index `0` or sliding items into the middle.'
            ],
            codeBlocks: [
              {
                title: 'Shrinking & Regrowing nums with remove, pop, extend, insert',
                language: 'python',
                code: `nums = [1, 2, 3, 4]
nums.remove(3)
print("After remove(3):", nums)

last = nums.pop()
first = nums.pop(0)
print("Popped:", last, "and", first, "| Remaining:", nums)

nums.extend([3, 4])
nums.insert(0, 1)
print("Restored:", nums)

nums.insert(2, "two-and-a-half")
print("With middle string:", nums)`,
                explanation:
                  'Notice how `pop()` returns the removed element while `remove(3)` searches by value instead of position.',
                runnable: true,
                expectedOutput: `After remove(3): [1, 2, 4]
Popped: 4 and 1 | Remaining: [2]
Restored: [1, 2, 3, 4]
With middle string: [1, 2, 'two-and-a-half', 3, 4]`
              }
            ]
          },
          {
            heading: 'Challenge Solved: panic.py (“Don’t panic!” -> “on tap”)',
            body: [
              'Turn `"Don\'t panic!"` into a list of characters with `list(phrase)`, reshape `plist` using only list methods and a loop, then turn the list back into a string with `\'\'.join(plist)`.',
              'Trace the last two manipulation lines carefully! In `plist.extend([plist.pop(), plist.pop()])`, both `pop()` calls run **first** from left to right (popping `a`, then `p`), building `[\'a\', \'p\']` which `extend()` appends onto `[\'o\', \'n\', \'t\', \' \']`. Then `plist.insert(2, plist.pop(3))` pops the space at index 3 and inserts it before index 2 (`\'t\'`). Ta da: `on tap`!'
            ],
            codeBlocks: [
              {
                title: 'panic.py — Transforming "Don\'t panic!" into "on tap"',
                language: 'python',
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
                explanation:
                  'Run panic.py and watch plist shrink from 12 characters down to 6 characters in place before joining back into "on tap".',
                runnable: true,
                expectedOutput: `Don't panic!
['D', 'o', 'n', "'", 't', ' ', 'p', 'a', 'n', 'i', 'c', '!']
['o', 'n', ' ', 't', 'a', 'p']
on tap`
              }
            ]
          },
          {
            heading: 'What Looks Like a Copy, But Isn’t: = vs. .copy()',
            body: [
              'Want to copy a list `first` into `second`? It’s tempting to write `second = first`. DON’T DO IT if you want an independent copy! Assignment (`=`) makes both variables point to the **exact same list object in memory** — appending `6` to `second` mutates `first` too!',
              'Instead, call `third = second.copy()`. That creates a fresh list object containing copies of the items so modifying `third` leaves `first` and `second` untouched.'
            ],
            callout: {
              type: 'watch-out',
              title: 'Assignment Copies the Reference, Not the List',
              text: 'In Python, `second = first` creates an alias to the same underlying list. Only use `=` when you intentionally want two names sharing the same object; otherwise always use `.copy()`!'
            },
            codeBlocks: [
              {
                title: 'Aliasing Bug (=) vs. Real Copy (.copy())',
                language: 'python',
                code: `first = [1, 2, 3, 4, 5]
second = first
second.append(6)

print("second:", second)
print("first mutated too!:", first)

third = second.copy()
third.append(7)
print("third:", third)
print("second stays safe:", second)`,
                explanation:
                  'first and second share one list in memory; third gets its own separate list via .copy().',
                runnable: true,
                expectedOutput: `second: [1, 2, 3, 4, 5, 6]
first mutated too!: [1, 2, 3, 4, 5, 6]
third: [1, 2, 3, 4, 5, 6, 7]
second stays safe: [1, 2, 3, 4, 5, 6]`
              }
            ]
          }
        ],
        dumbQuestions: [
          {
            q: 'How can I check all the built-in methods on lists inside IDLE?',
            a: 'Run `help(list)` at the >>> prompt for the full list reference, or `help(list.insert)` to check a single method’s signature.'
          },
          {
            q: 'Why does `nums.extend([3, 4])` produce `[2, 3, 4]` while `nums.append([3, 4])` produces `[2, [3, 4]]`?',
            a: 'append() treats whatever argument you pass as ONE single object to tack onto the end. extend() unpacks an iterable and appends each item individually.'
          }
        ],
        exercise: {
          prompt: 'What does `print(a, c)` output after running this code?',
          codeSnippet: `a = [10, 20, 30]
b = a
c = a.copy()
b.pop(0)
c.append(40)
print(a, c)`,
          options: [
            '[10, 20, 30] [10, 20, 30, 40]',
            '[20, 30] [10, 20, 30, 40]',
            '[20, 30] [20, 30, 40]',
            '[10, 20, 30, 40] [10, 20, 30, 40]'
          ],
          answer: '[20, 30] [10, 20, 30, 40]',
          explanation:
            '`b = a` makes `b` point to the same list as `a`, so `b.pop(0)` removes 10 from `a` too. Meanwhile `c = a.copy()` already snapshot `[10, 20, 30]` independently, so `c` becomes `[10, 20, 30, 40]`.'
        },
        toolbox: [
          'list.remove(val) vs. list.pop([idx])',
          'list.extend(list) vs. list.append(obj)',
          'list.insert(idx, obj)',
          "''.join(list)",
          'panic.py in-place mutations',
          'list.copy() vs. reference assignment'
        ]
      },
      {
        id: 'py-ch2-t4',
        title: 'Indexing, Slicing [start:stop:step], panic2.py & marvin.py',
        subtitle: 'Negative indices, nondestructive slices, iterating slices — and where lists fall short',
        readTimeMinutes: 9,
        pdfPages: 'pp. 74–93',
        storyHook:
          'All those pop() and remove() calls in panic.py destroyed the original list! Now unlock Python’s supercharged square-bracket slicing [start:stop:step] to copy fragments cleanly — and discover why Ford Prefect’s napkin breaks lists.',
        sections: [
          {
            heading: 'Positive (0..N-1) and Negative (-1..-N) Indexing',
            body: [
              'Like arrays in other languages, Python lists start at index `0` counting left to right. Unlike most other languages, Python ALSO counts right to left using negative indices: `-1` is always the last object in the list, `-2` the second-to-last, and so on!'
            ],
            tablePreview: {
              title: 'Dual Indexing on letters = list("Don\'t panic!")',
              columns: ['Slot', '0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11'],
              rows: [
                ['Character', 'D', 'o', 'n', "'", 't', "' '", 'p', 'a', 'n', 'i', 'c', '!'],
                ['Negative', -12, -11, -10, -9, -8, -7, -6, -5, -4, -3, -2, -1]
              ],
              caption: 'Positive indices run 0 -> 11; negative indices run -12 -> -1.'
            }
          },
          {
            heading: 'Slicing Any Sequence with [start:stop:step]',
            body: [
              'Remember `start`, `stop`, and `step` from `range()`? Drop them straight inside square brackets separated by colons: `letters[start:stop:step]`. All three are optional: `start` defaults to `0`, `stop` defaults to the list’s maximum length (and is **up-to-but-not-including**), and `step` defaults to `1`.',
              'Use `[::-1]` to reverse a sequence, `[::2]` to grab every second item, or slice any subrange. Even better: slicing works identically on strings and tuples — ANY Python sequence!'
            ],
            codeBlocks: [
              {
                title: 'Slice Playground on letters and "The Hitchhiker\'s Guide to the Galaxy"',
                language: 'python',
                code: `letters = list("Don't panic!")
print("letters[0:10:3]:", letters[0:10:3])
print("letters[3:]:", letters[3:])
print("letters[:10]:", letters[:10])
print("letters[::2]:", letters[::2])

booklist = list("The Hitchhiker's Guide to the Galaxy")
print("First word:", ''.join(booklist[0:3]))
print("Last word:", ''.join(booklist[-6:]))
print("Reversed:", ''.join(booklist[::-1]))
print("Hitchhiker:", ''.join(booklist[4:14]))
print("Backward:", ''.join(booklist[13:3:-1]))`,
                explanation:
                  'Notice how booklist[13:3:-1] slices backward from index 13 down to (but NOT including) index 3!',
                runnable: true,
                expectedOutput: `letters[0:10:3]: ['D', "'", 'p', 'i']
letters[3:]: ["'", 't', ' ', 'p', 'a', 'n', 'i', 'c', '!']
letters[:10]: ['D', 'o', 'n', "'", 't', ' ', 'p', 'a', 'n', 'i']
letters[::2]: ['D', 'n', 't', 'p', 'n', 'c']
First word: The
Last word: Galaxy
Reversed: yxalaG eht ot ediuG s'rekihhctiH ehT
Hitchhiker: Hitchhiker
Backward: rekihhctiH`
              }
            ]
          },
          {
            heading: 'Nondestructive Slicing (panic2.py) & Loop Slicing (marvin.py)',
            body: [
              'Refactor panic.py using slices (`panic2.py`): both output `"on tap"`, yet `panic.py` permanently shrank `plist` to `[\'o\', \'n\', \' \', \'t\', \'a\', \'p\']`, whereas `panic2.py` leaves `plist` 100% untouched! Slicing is **nondestructive** — it returns a fresh copy of the fragment.',
              'Python’s `for` loop works seamlessly with both full lists (`marvin.py`) and slices (`marvin2.py`). Notice `\'\\t\' * 2` multiplies the tab string cleanly!'
            ],
            codeBlocks: [
              {
                title: 'panic2.py — Nondestructive Slicing to "on tap"',
                language: 'python',
                code: `phrase = "Don't panic!"
plist = list(phrase)
print(phrase)
print(plist)

new_phrase = ''.join(plist[1:3])
new_phrase = new_phrase + ''.join([plist[5], plist[4], plist[7], plist[6]])

print(plist)
print(new_phrase)`,
                explanation:
                  'Compare the third line of output with panic.py: plist remains all 12 original characters!',
                runnable: true,
                expectedOutput: `Don't panic!
['D', 'o', 'n', "'", 't', ' ', 'p', 'a', 'n', 'i', 'c', '!']
['D', 'o', 'n', "'", 't', ' ', 'p', 'a', 'n', 'i', 'c', '!']
on tap`
              },
              {
                title: 'marvin.py & marvin2.py — Looping Over Lists and Slices',
                language: 'python',
                code: `# marvin.py
paranoid_android = "Marvin"
letters = list(paranoid_android)
for char in letters:
    print('\\t', char)

print("--- marvin2.py slices ---")
# marvin2.py
paranoid_android = "Marvin, the Paranoid Android"
letters = list(paranoid_android)
for char in letters[:6]:
    print('\\t', char)
print()
for char in letters[-7:]:
    print('\\t'*2, char)
print()
for char in letters[12:20]:
    print('\\t'*3, char)`,
                explanation:
                  'marvin2.py slices out "Marvin", "Android", and "Paranoid" without ever touching the original letters list.',
                runnable: true
              }
            ]
          },
          {
            heading: 'When NOT to Use Lists: The Ford Prefect Napkin Problem',
            body: [
              'Lists are fantastic for homogeneous or similar collections (`vowels`, `temps`, `odds`). But suppose you scribble structured person data on a napkin: `Name: Ford Prefect`, `Gender: Male`, `Occupation: Researcher`, `Home Planet: Betelgeuse Seven`.',
              'If you shove just the values into `person1`, you have to remember that `person1[1]` is Gender and `person1[2]` is Occupation — horribly brittle! If you mix labels and values into `person2`, now even indices are tags and odd indices are values — two problems instead of one! Structured key/value data screams for Chapter 3’s **dictionary**.'
            ],
            callout: {
              type: 'watch-out',
              title: 'Don’t Force Key/Value Records Into Numeric Indices',
              text: 'Whenever you find yourself memorizing “index 0 is name, index 1 is gender, index 2 is occupation...” stop! Lists are for ordered sequences, not labeled fields. Dictionaries solve this cleanly in the very next chapter.'
            }
          }
        ],
        dumbQuestions: [
          {
            q: 'I noticed Python wraps some single characters in single quotes and the apostrophe in double quotes (`"\'"`). Is there a rule I have to follow?',
            a: 'Either single or double quotes work for any Python string (single-character strings are just `str` of length 1). Most Pythonistas prefer single quotes by default and switch to double quotes when a string contains an apostrophe to avoid escaping `\\\'`.'
          },
          {
            q: 'Wait — which is “better”, panic.py or panic2.py?',
            a: 'It depends on your goal! Use list methods (`panic.py`) when you want to transform the list in place; use slices (`panic2.py`) when you need the original list preserved intact.'
          }
        ],
        exercise: {
          prompt: 'Using `letters = list("Marvin, the Paranoid Android")`, which slice extracts `[\'P\', \'a\', \'r\', \'a\', \'n\', \'o\', \'i\', \'d\']`?',
          options: [
            'letters[12:19]',
            'letters[12:20]',
            'letters[11:19]',
            'letters[-16:-9]'
          ],
          answer: 'letters[12:20]',
          explanation:
            '`P` sits at index 12 and `d` sits at index 19. Since stop is exclusive (up-to-but-not-including), you need `letters[12:20]`.'
        },
        toolbox: [
          'Positive (0+) vs. negative (-1) indices',
          'Slice notation [start:stop:step]',
          'Reversing sequences with [::-1]',
          'Nondestructive slicing (panic2.py)',
          'Looping over slices (marvin2.py)',
          'String multiplication ("\\t" * 2)',
          'Knowing when lists are the wrong fit'
        ]
      }
    ]
  },
  {
    id: 'py-ch3',
    track: 'python',
    numberLabel: 'Chapter 3',
    title: 'Structured Data: Working with Structured Data',
    tagline: 'Tame key/value records with dictionaries, count frequencies safely with setdefault(), deduplicate with sets, lock down data with tuples, and build nested tables.',
    summary:
      'Replace brittle list indices with hash-backed dictionaries (person3), build vowel frequency counters with sorted() and .items() (vowels4.py), prevent KeyError crashes with setdefault() (vowels5.py -> vowels6.py), collapse 5 lines of loops into one set intersection (vowels7.py), guard against single-item tuple bugs, and pretty-print a nested dictionary of dictionaries.',
    topics: [
      {
        id: 'py-ch3-t1',
        title: 'Dictionaries {}: Key/Value Pairs, person3 & Fast Lookups',
        subtitle: 'Putting Ford Prefect’s napkin into a fast two-column lookup table',
        readTimeMinutes: 7,
        pdfPages: 'pp. 95–101',
        storyHook:
          '“Does person[1] refer to gender or occupation? I can never remember!” Leave brittle numeric slots behind and meet Python’s dictionary (dict) — a lookup table where meaningful keys take you straight to their values.',
        sections: [
          {
            heading: 'Mapping Two-Column Napkin Data to a Dictionary',
            body: [
              'Other languages call this structure an associative array, `map` (C++/Java), or `hash` (Perl/Ruby). In Python, it’s a **dictionary** (`dict`). Each row is a **key/value pair**: keys (typically strings, though any immutable object works) sit to the left of a colon `:`, values (any Python object!) sit to the right, pairs are separated by commas, and everything sits inside curly braces `{}`.',
              'Always format multi-key dictionaries one row per line so your future self six months from now can read them instantly.'
            ],
            tablePreview: {
              title: 'Ford Prefect’s Napkin -> person3 Key/Value Pairs',
              columns: ['Key', 'Associated Value'],
              rows: [
                ['Name', 'Ford Prefect'],
                ['Gender', 'Male'],
                ['Occupation', 'Researcher'],
                ['Home Planet', 'Betelgeuse Seven']
              ],
              caption: 'Two columns, multiple rows — the unmistakable shape of a Python dictionary.'
            }
          },
          {
            heading: 'Bracket Key Lookup, Hash Tables & Insertion Order',
            body: [
              'Dictionaries also use square brackets `[]` — except instead of passing a number index, you pass the **key**: `person3[\'Home Planet\']` returns `\'Betelgeuse Seven\'`. Because Python implements `dict` as a heavily optimized hash table, lookups stay lightning-fast no matter how large the dictionary grows.',
              'Need to add a new field at runtime? Just assign to a new key: `person3[\'Age\'] = 33` grows the dictionary dynamically on the spot.'
            ],
            callout: {
              type: 'brain-tip',
              title: 'Insertion Order Note: HF Python 2e (3.4) vs. Modern Python (3.7+)',
              text: 'In Head First Python 2nd Ed. (written on Python 3.4), printing `person3` displayed keys in seemingly random hash order — because dicts back then didn’t preserve insertion order. Starting in Python 3.7+, dicts DO preserve insertion order! Even so, never assume positional order: always access dictionary values by key.'
            },
            codeBlocks: [
              {
                title: 'Creating, Reading & Extending person3',
                language: 'python',
                code: `person3 = { 'Name': 'Ford Prefect',
            'Gender': 'Male',
            'Occupation': 'Researcher',
            'Home Planet': 'Betelgeuse Seven' }

print("Home:", person3['Home Planet'])
print("Name:", person3['Name'])

person3['Age'] = 33
print("Updated dict:", person3)`,
                explanation:
                  'Notice how clean person3[\'Home Planet\'] is compared to remembering numeric slots in a list!',
                runnable: true,
                expectedOutput: `Home: Betelgeuse Seven
Name: Ford Prefect
Updated dict: {'Name': 'Ford Prefect', 'Gender': 'Male', 'Occupation': 'Researcher', 'Home Planet': 'Betelgeuse Seven', 'Age': 33}`
              }
            ]
          }
        ],
        dumbQuestions: [
          {
            q: 'Is “dictionary” just Python’s odd word for a two-column lookup table?',
            a: 'Yes! Most Python programmers shorten it to `dict`, and conceptually it’s a lookup table with unique keys in column 1 and any Python object in column 2.'
          },
          {
            q: 'Wait — why did the book stress that insertion order isn’t maintained if Python 3.7+ keeps insertion order?',
            a: 'Because the 2nd edition targeted Python 3.4/3.5, before CPython made insertion-ordered dicts an official language guarantee in Python 3.7! Knowing both explains why older Python code calls sorted() explicitly.'
          }
        ],
        exercise: {
          prompt: 'How do you look up Ford Prefect’s occupation from `person3` and add a new key `"Species"` set to `"Betelgeusian"`?',
          options: [
            "person3[2] and person3.append('Species', 'Betelgeusian')",
            "person3['Occupation'] and person3['Species'] = 'Betelgeusian'",
            "person3.get(2) and person3.insert('Species', 'Betelgeusian')",
            "person3{'Occupation'} and person3{'Species'} = 'Betelgeusian'"
          ],
          answer: "person3['Occupation'] and person3['Species'] = 'Betelgeusian'",
          explanation:
            'Dictionaries always use square brackets with the key name both to read an existing key and to insert or update a key/value pair.'
        },
        toolbox: [
          'Dictionary {key: value} syntax',
          'Multiline dict formatting',
          'Square-bracket key lookup',
          'Hash-table O(1) lookup speed',
          'Dynamic key insertion'
        ]
      },
      {
        id: 'py-ch3-t2',
        title: 'Frequency Counters (vowels4.py), sorted() & .items()',
        subtitle: 'Counting how often each vowel appears and iterating keys and values cleanly',
        readTimeMinutes: 8,
        pdfPages: 'pp. 102–113',
        storyHook:
          'vowels3.py lists which vowels appeared in a word, but what if you need a frequency count — how many times each vowel appeared in “hitchhiker”? Time to swap our found list for a found dictionary.',
        sections: [
          {
            heading: 'Initializing Counts & Incrementing with +=',
            body: [
              'Create an empty dictionary `found = {}` and initialize each of the five vowel keys to `0`. To bump `e`’s count, `found[\'e\'] = found[\'e\'] + 1` works, but repeating `found[\'e\']` gets old fast — use the shorthand `found[\'e\'] += 1` instead.',
              'Heads up if you come from C, Java, or JavaScript: Python does NOT have `++` or `--` operators! Always write `+= 1` and `-= 1`.'
            ]
          },
          {
            heading: 'Iterating Over Keys vs. Unpacking with sorted(found.items())',
            body: [
              'Surprise: running `for kv in found:` only loops over the **keys** (`a`, `e`, `i`, `o`, `u`), NOT the values! You can look up each value inside the loop via `found[k]`, and pass `found` to `sorted(found)` so keys display in alphabetical order.',
              'Even cleaner — and the idiomatic Python pattern — is calling `found.items()`. The `.items()` method yields each `(key, value)` pair so your `for` loop unpacks BOTH variables directly: `for k, v in sorted(found.items()):`!'
            ],
            callout: {
              type: 'watch-out',
              title: 'sorted() Returns a Sorted Copy — It Never Mutates found',
              text: 'Calling sorted(found) or sorted(found.items()) returns an alphabetically ordered list for that loop while leaving the original dictionary untouched. Any time you need sorted output, wrap the dict in sorted() again.'
            },
            codeBlocks: [
              {
                title: 'Keys-Only Loop vs. Idiomatic sorted(found.items())',
                language: 'python',
                code: `found = {'o': 0, 'u': 0, 'a': 0, 'i': 0, 'e': 2}

print("--- Keys only ---")
for kv in found:
    print(kv)

print("--- Idiomatic sorted .items() ---")
for k, v in sorted(found.items()):
    print(k, 'was found', v, 'time(s).')`,
                explanation:
                  'Notice how clean k and v make the print() call compared to indexing found[k] manually!',
                runnable: true,
                expectedOutput: `--- Keys only ---
o
u
a
i
e
--- Idiomatic sorted .items() ---
a was found 0 time(s).
e was found 2 time(s).
i was found 0 time(s).
o was found 0 time(s).
u was found 0 time(s).`
              },
              {
                title: 'vowels4.py — Vowel Frequency Counter',
                language: 'python',
                code: `vowels = ['a', 'e', 'i', 'o', 'u']
word = "hitch-hiker"  # In IDLE: input("Provide a word to search for vowels: ")
found = {}
found['a'] = 0
found['e'] = 0
found['i'] = 0
found['o'] = 0
found['u'] = 0

for letter in word:
    if letter in vowels:
        found[letter] += 1

for k, v in sorted(found.items()):
    print(k, 'was found', v, 'time(s).')`,
                explanation:
                  'Try changing word to "galaxy" or "Milliways" and running! Next up: what happens if we try to hide those 0-count lines?',
                runnable: true,
                expectedOutput: `a was found 0 time(s).
e was found 1 time(s).
i was found 2 time(s).
o was found 0 time(s).
u was found 0 time(s).`
              }
            ]
          }
        ],
        dumbQuestions: [
          {
            q: 'Does Python have `++` and `--` operators like C or Java?',
            a: 'No — trying `x++` causes a SyntaxError. Use `x += 1` and `x -= 1` instead.'
          },
          {
            q: 'If I call `sorted(found)` once, doesn’t that permanently sort `found`?',
            a: 'Nope! `sorted()` is non-mutating: it creates and returns a sorted list snapshot without changing the dictionary itself.'
          }
        ],
        exercise: {
          prompt:
            'What does `for x in {\'apples\': 10, \'pears\': 2}: print(x)` output?',
          options: [
            '10 then 2',
            "('apples', 10) then ('pears', 2)",
            'apples then pears',
            'TypeError: dict is not iterable'
          ],
          answer: 'apples then pears',
          explanation:
            'Iterating directly over a dictionary yields its keys only. Use `.items()` when you want both keys and values.'
        },
        toolbox: [
          'Empty dictionary {}',
          '+= and -= operators',
          'Iterating keys vs. found[k]',
          'sorted() non-mutating sort',
          'dict.items() tuple unpacking',
          'vowels4.py'
        ]
      },
      {
        id: 'py-ch3-t3',
        title: 'Avoiding KeyError: in, not in & setdefault()',
        subtitle: 'Why vowels5.py crashes with KeyError — and how setdefault() cures it in one line',
        readTimeMinutes: 8,
        pdfPages: 'pp. 114–121',
        storyHook:
          '“Do I really need to be told `a was found 0 time(s)`? Let’s just delete those five `found[\'a\'] = 0` lines in vowels5.py and let the dynamic dictionary do its magic!” ...Uh oh. Welcome to your first KeyError.',
        sections: [
          {
            heading: 'Why Uninitialized Keys Raise KeyError (vowels5.py)',
            body: [
              'Deleting the five `found[...] = 0` lines causes `vowels5.py` to crash immediately on `found[letter] += 1` with `KeyError: \'i\'`! Why? Because `found[\'i\'] += 1` means `found[\'i\'] = found[\'i\'] + 1` — Python tries to **read** `found[\'i\']` before incrementing, and `\'i\'` isn’t in `found` yet.',
              'Sure, initializing 5 vowels by hand isn’t terrible, but what if you were counting 10,000 different words or log events? We need a way to initialize keys on the fly, right when they first appear.'
            ],
            codeBlocks: [
              {
                title: 'vowels5.py — Intentional KeyError Crash Demo',
                language: 'python',
                code: `vowels = ['a', 'e', 'i', 'o', 'u']
word = "hitch-hiker"
found = {}
for letter in word:
    if letter in vowels:
        found[letter] += 1   # <-- Crashes with KeyError: 'i'!
for k, v in sorted(found.items()):
    print(k, 'was found', v, 'time(s).')`,
                explanation:
                  'Because found starts empty, reading found["i"] inside += 1 raises KeyError before 1 can ever be added.',
                runnable: false,
                expectedOutput: `Traceback (most recent call last):
  ...
KeyError: 'i'`
              }
            ]
          },
          {
            heading: 'From in / not in Guards to the One-Line setdefault() Idiom',
            body: [
              'Just like lists, dictionaries support `in` and `not in` (checking keys, returning `True` or `False` — note the mandatory leading uppercase!). You can guard `fruits` with a 4-line `if/else`, shorten it to 2 lines with `if \'pears\' not in fruits: fruits[\'pears\'] = 0`, or collapse that entire pattern into a single built-in method: `fruits.setdefault(\'pears\', 0)`.',
              'Calling `found.setdefault(letter, 0)` guarantees the key exists before `+= 1` runs: if `letter` is missing, it sets `letter: 0`; if `letter` already exists, `setdefault()` does nothing at all! Adding that single line turns broken `vowels5.py` into rock-solid `vowels6.py`.'
            ],
            callout: {
              type: 'cloud-bridge',
              title: 'Counting Arbitrary Cloud Events Safely with setdefault()',
              text: 'In CloudOps log analyzers, you never pre-initialize every possible HTTP status code, Kubernetes pod event, or IAM API call. `counts.setdefault(event, 0); counts[event] += 1` dynamically tracks only the keys that actually occur with zero KeyError crashes.'
            },
            codeBlocks: [
              {
                title: 'Guarding keys with in, not in, and setdefault() on fruits',
                language: 'python',
                code: `fruits = {}
fruits['apples'] = 10
print("'apples' in fruits:", 'apples' in fruits)

# 4-line if/else guard
if 'bananas' in fruits:
    fruits['bananas'] += 1
else:
    fruits['bananas'] = 1

# 2-line not in guard
if 'pears' not in fruits:
    fruits['pears'] = 0
fruits['pears'] += 1

# 1-line setdefault() idiom (leaves existing keys intact!)
fruits.setdefault('pears', 0)
fruits['pears'] += 1

print("fruits:", fruits)`,
                explanation:
                  'Notice how calling fruits.setdefault(\'pears\', 0) when pears is already 1 leaves it at 1 so += 1 cleanly advances it to 2.',
                runnable: true,
                expectedOutput: `'apples' in fruits: True
fruits: {'apples': 10, 'bananas': 1, 'pears': 2}`
              },
              {
                title: 'vowels6.py — KeyError Solved with setdefault()',
                language: 'python',
                code: `vowels = ['a', 'e', 'i', 'o', 'u']
word = "hitch-hiker"  # In IDLE: input("Provide a word to search for vowels: ")
found = {}

for letter in word:
    if letter in vowels:
        found.setdefault(letter, 0)
        found[letter] += 1

for k, v in sorted(found.items()):
    print(k, 'was found', v, 'time(s).')`,
                explanation:
                  'Only vowels that actually appear in word are created in found — no wasted 0-count entries and no KeyError!',
                runnable: true,
                expectedOutput: `e was found 1 time(s).
i was found 2 time(s).`
              }
            ]
          }
        ],
        dumbQuestions: [
          {
            q: 'Does case matter when writing `True` and `False` in Python?',
            a: 'Yes! `True` and `False` MUST start with a capital letter. Lowercase `true` and `false` are treated as ordinary variable names and cause a `NameError`.'
          },
          {
            q: 'What does `setdefault(key, 0)` return or do if `key` is already in the dictionary with value 5?',
            a: 'It leaves the existing value `5` completely alone (never resetting it to `0`) and returns `5`.'
          }
        ],
        exercise: {
          prompt: 'Which line placed right before `counts[word] += 1` prevents a `KeyError` without resetting existing word counts?',
          options: [
            'counts[word] = 0',
            'counts.setdefault(word, 0)',
            'if word in counts: counts[word] = 0',
            'counts.append(word)'
          ],
          answer: 'counts.setdefault(word, 0)',
          explanation:
            '`counts.setdefault(word, 0)` initializes `counts[word]` to `0` ONLY when `word` is missing, leaving existing counts intact.'
        },
        toolbox: [
          'KeyError runtime exception',
          'True / False capitalization',
          'key in dict & key not in dict',
          'dict.setdefault(key, default)',
          'vowels5.py -> vowels6.py'
        ]
      },
      {
        id: 'py-ch3-t4',
        title: 'Sets set(): Uniqueness, union, difference & intersection',
        subtitle: 'Replacing 5 lines of vowel-filtering list loops with one declarative set operation (vowels7.py)',
        readTimeMinutes: 7,
        pdfPages: 'pp. 122–131',
        storyHook:
          '“Wait... we wrote nested `if`s and `not in` loops back in Chapter 2 to strip duplicates, and Python has a built-in data structure that eliminates duplicates and compares collections without a single `for` loop?!” Meet Python’s set.',
        sections: [
          {
            heading: 'Spotting Sets & Creating Them with set()',
            body: [
              'Sets also use curly braces `{}` — which trips people up at first — EXCEPT sets never contain colons `:`, only comma-separated objects like `{\'a\', \'e\', \'e\', \'i\', \'o\', \'u\', \'u\'}`. Python automatically strips duplicates and stores items in an unordered hash-backed structure.',
              'That hashing gives sets two huge perks: automatic deduplication (e.g., turning a giant list of duplicate names into unique names in one shot) and blazingly fast membership lookups compared to sequential list searches. Even shorter: pass any sequence (like a string) straight to `set(\'aeiou\')`!'
            ],
            callout: {
              type: 'watch-out',
              title: 'An Empty Set Is set(), NEVER {}!',
              text: 'Because dictionaries already claimed `{}` for an empty dictionary, Python represents an empty set as `set()`. Don’t get caught off guard when `vowels.intersection(set("sky"))` returns `set()`!'
            }
          },
          {
            heading: 'Set Superpowers: union, difference, intersection (vowels7.py)',
            body: [
              'Sets bring mathematical set operations straight to your code — telling Python **what** you want instead of writing `for` loops to tell it **how**:',
              '• `vowels.union(set(word))` -> all unique elements appearing in EITHER set.',
              '• `vowels.difference(set(word))` -> elements in `vowels` that are NOT in `set(word)`.',
              '• `vowels.intersection(set(word))` -> elements present in BOTH sets!',
              'With `intersection()`, `vowels3.py` shrinks into the crisp 4-line `vowels7.py`!'
            ],
            codeBlocks: [
              {
                title: 'Set Creation, union(), difference(), and intersection()',
                language: 'python',
                code: `vowels = set('aeeiouu')   # Duplicates automatically vanish!
print("Unique vowels:", sorted(vowels))

word = 'hello'
u = vowels.union(set(word))
d = vowels.difference(set(word))
i = vowels.intersection(set(word))

print("Union (sorted):", sorted(u))
print("Difference (vowels not in 'hello'):", sorted(d))
print("Intersection (vowels in 'hello'):", sorted(i))`,
                explanation:
                  'Notice how we wrapped outputs in sorted() so they display deterministically — sets themselves are unordered.',
                runnable: true,
                expectedOutput: `Unique vowels: ['a', 'e', 'i', 'o', 'u']
Union (sorted): ['a', 'e', 'h', 'i', 'l', 'o', 'u']
Difference (vowels not in 'hello'): ['a', 'i', 'u']
Intersection (vowels in 'hello'): ['e', 'o']`
              },
              {
                title: 'vowels7.py — Four Lines Using Set Intersection',
                language: 'python',
                code: `vowels = set('aeiou')
word = "hitch-hiker"  # In IDLE: input("Provide a word to search for vowels: ")
found = vowels.intersection(set(word))
for vowel in sorted(found):
    print(vowel)`,
                explanation:
                  'One line of intersection() replaced five lines of list-building loops from vowels3.py! (Calling sorted(found) keeps display order tidy.)',
                runnable: true,
                expectedOutput: `e
i`
              }
            ]
          }
        ],
        dumbQuestions: [
          {
            q: 'I feel cheated! Was using a list in Chapter 2 and a dictionary earlier in Chapter 3 a waste of time?',
            a: 'Not at all! No built-in collection is “one-size-fits-all.” Lists track ordered duplicates (`vowels.py`/`2.py`), dictionaries track frequency counts (`vowels4.py`/`6.py`), and sets track unique membership (`vowels7.py`). Knowing how to pick the right tool is the whole superpower.'
          },
          {
            q: 'Wait — both sets and dictionaries use `{}`! How do I tell them apart quickly?',
            a: 'Look for a colon `:`! Pairs with colons (`{\'a\': 0}`) are dictionaries; comma-only items inside `{...}` are sets — and when empty, `{}` is a `dict` while `set()` is a `set`.'
          }
        ],
        exercise: {
          prompt: 'Given `a = set("cloud")` and `b = set("code")`, what does `sorted(a.difference(b))` produce?',
          options: [
            "['c', 'd', 'o']",
            "['l', 'u']",
            "['e']",
            "['c', 'd', 'e', 'l', 'o', 'u']"
          ],
          answer: "['l', 'u']",
          explanation:
            '`a.difference(b)` returns characters in `a` (`c, l, o, u, d`) that are NOT in `b` (`c, o, d, e`) — leaving `l` and `u`.'
        },
        toolbox: [
          'set() & { ... } literal sets',
          'Automatic deduplication & fast lookup',
          'set.union()',
          'set.difference()',
          'set.intersection()',
          'Empty set() vs. {}',
          'vowels7.py'
        ]
      },
      {
        id: 'py-ch3-t5',
        title: 'Tuples (\'a\',) & Combining Nested Structures (people)',
        subtitle: 'Immutable constant lists, the 1-item tuple comma trap, and pretty-printing a dict of dicts',
        readTimeMinutes: 8,
        pdfPages: 'pp. 132–144',
        storyHook:
          'Why on earth does Python have a list you can’t edit — and what happens when we stuff dictionaries INSIDE another dictionary to model a full character database?',
        sections: [
          {
            heading: 'Tuples: Immutable Lists & the Single-Object Comma Trap',
            body: [
              'A **tuple** is an immutable list — wrapped in parentheses `()` instead of `[]`. You can read slots with `vowels2[0]` just like a list, and inspect types with `type()`, but trying `vowels2[2] = \'I\'` triggers `TypeError: \'tuple\' object does not support item assignment`. Why use tuples? Whenever data shouldn’t change (like the 5 vowels!), a tuple protects against accidental mutations and avoids mutable list overhead.',
              'Watch out for Python’s famous single-item tuple quirk: `t = (\'Python\')` creates a `str`, NOT a tuple! Python requires **at least one comma inside the parentheses** for a tuple to be a tuple: `t2 = (\'Python\',)` gives `<class \'tuple\'>`!'
            ],
            callout: {
              type: 'watch-out',
              title: 'Every Tuple Needs at Least One Comma!',
              text: 'Parentheses alone like `(\'Python\')` just group an expression and leave you with a string. Always include the trailing comma `(\'Python\',)` for single-item tuples — you’ll see this constantly when functions accept or return tuples.'
            },
            codeBlocks: [
              {
                title: 'Tuples vs. Lists, Immutability & the Single-Item Comma Rule',
                language: 'python',
                code: `vowels_list = ['a', 'e', 'i', 'o', 'u']
vowels_tuple = ('a', 'e', 'i', 'o', 'u')
print(type(vowels_list), type(vowels_tuple))

# Trying to mutate a tuple raises TypeError:
try:
    vowels_tuple[2] = 'I'
except TypeError as err:
    print("Caught error:", err)

# Single-object tuple gotcha:
not_a_tuple = ('Python')
real_tuple = ('Python',)
print("('Python') is:", type(not_a_tuple), not_a_tuple)
print("('Python',) is:", type(real_tuple), real_tuple)`,
                explanation:
                  'That tiny trailing comma in (\'Python\',) makes all the difference between a string and a 1-element tuple.',
                runnable: true,
                expectedOutput: `<class 'list'> <class 'tuple'>
Caught error: 'tuple' object does not support item assignment
('Python') is: <class 'str'> Python
('Python',) is: <class 'tuple'> ('Python',)`
              }
            ]
          },
          {
            heading: 'Combining Built-ins: A Dictionary of Dictionaries (people)',
            body: [
              'Remember: everything in Python is an object — including lists, dicts, sets, and tuples! That means you can nest ANY built-in data structure inside ANY other built-in data structure (as long as your brain can still visualize it).',
              'A super useful pattern is a **dictionary of dictionaries** acting as a mutable table. Let’s store four Hitchhiker characters inside `people`, pretty-print the ugly raw nested output with the Standard Library’s `pprint` module, and query cells using double square brackets: `people[\'Arthur\'][\'Occupation\']`!'
            ],
            tablePreview: {
              title: 'The Character Table Stored in people',
              columns: ['Outer Key', 'Name', 'Gender', 'Occupation', 'Home Planet'],
              rows: [
                ['Ford', 'Ford Prefect', 'Male', 'Researcher', 'Betelgeuse Seven'],
                ['Arthur', 'Arthur Dent', 'Male', 'Sandwich-Maker', 'Earth'],
                ['Trillian', 'Tricia McMillan', 'Female', 'Mathematician', 'Earth'],
                ['Robot', 'Marvin', 'Unknown', 'Paranoid Android', 'Unknown']
              ],
              caption: 'Each outer key maps to an embedded dictionary representing one row.'
            },
            codeBlocks: [
              {
                title: 'Building, Pretty-Printing & Querying the people Dict of Dicts',
                language: 'python',
                code: `import pprint

people = {}
people['Ford'] = { 'Name': 'Ford Prefect',
                   'Gender': 'Male',
                   'Occupation': 'Researcher',
                   'Home Planet': 'Betelgeuse Seven' }
people['Arthur'] = { 'Name': 'Arthur Dent',
                     'Gender': 'Male',
                     'Occupation': 'Sandwich-Maker',
                     'Home Planet': 'Earth' }
people['Trillian'] = { 'Name': 'Tricia McMillan',
                       'Gender': 'Female',
                       'Occupation': 'Mathematician',
                       'Home Planet': 'Earth' }
people['Robot'] = { 'Name': 'Marvin',
                    'Gender': 'Unknown',
                    'Occupation': 'Paranoid Android',
                    'Home Planet': 'Unknown' }

pprint.pprint(people)
print("\\nArthur's job:", people['Arthur']['Occupation'])`,
                explanation:
                  'The first pair of brackets selects the row (outer key); the second selects the column (inner key).',
                runnable: true
              }
            ]
          }
        ],
        dumbQuestions: [
          {
            q: 'Can I combine other data structures too — like a list of dictionaries or a tuple of sets?',
            a: 'Yes! Because every built-in collection is an object, you can mix and match freely. (Just note: dict keys and set members must be immutable/hashable, so a tuple can be a dict key while a list cannot.)'
          },
          {
            q: 'Why didn’t Chapter 3 have a standalone `vowels` script using tuples?',
            a: 'Tuples really come into their own alongside functions (like returning multiple values or unpacking arguments) and database rows — which starts right in Chapter 4!'
          }
        ],
        exercise: {
          prompt: 'Using the `people` dictionary of dictionaries above, which expression returns `"Betelgeuse Seven"`?',
          options: [
            "people['Ford Prefect']['Home Planet']",
            "people['Ford']['Home Planet']",
            "people['Home Planet']['Ford']",
            "people[0][3]"
          ],
          answer: "people['Ford']['Home Planet']",
          explanation:
            'Ford’s row is stored under the outer key `\'Ford\'`, and within that inner dict the planet is stored under `\'Home Planet\'`.'
        },
        toolbox: [
          'tuple () syntax & immutability',
          'type() built-in function',
          "Single-item tuple ('x',)",
          'Dictionary of dictionaries',
          'pprint.pprint()',
          'Double-bracket access table[row][col]'
        ]
      }
    ]
  },
  {
    id: 'py-ch4',
    track: 'python',
    numberLabel: 'Chapter 4',
    title: 'Code Reuse: Functions and Modules',
    tagline: 'Bundle reusable code into annotated functions, solve the 5-minute argument-passing mystery, package a module with setuptools, and pass PEP 8.',
    summary:
      'Refactor vowels7.py into vsearch.py functions with def, docstrings, and PEP 3107 type annotations; master return, bool() truthiness, default values, and keyword arguments (search4letters); solve Tom and Sarah’s call-by-value vs. call-by-object-reference mystery; and install your module into site-packages with setup.py and pip while validating PEP 8 compliance.',
    topics: [
      {
        id: 'py-ch4-t1',
        title: 'Defining Functions with def, Docstrings & Type Annotations',
        subtitle: 'Packaging reusable code blocks in vsearch.py with PEP 257 docstrings and PEP 3107 hints',
        readTimeMinutes: 8,
        pdfPages: 'pp. 145–153, 162–163',
        storyHook:
          'What started as a 20-line script just ballooned to 500 lines and you’re copy-pasting the same vowel check everywhere. Stop repeating yourself! Wrap named chunks of code into functions with `def`.',
        sections: [
          {
            heading: 'Anatomy of a Function & Docstrings (PEP 257)',
            body: [
              'Recall our Chapter 1 hierarchy: functions live inside modules inside the Standard Library. You create your own function using the `def` keyword (short for **define**), a descriptive name, parentheses `()` containing optional parameter names, a trailing colon `:`, and an indented suite of code.',
              'Document every function’s purpose right underneath `def` using a triple-quoted **docstring** (`"""..."""`, PEP 257 style). Unlike `#` single-line comments, docstrings can span multiple lines — and Python’s `help()` BIF displays them automatically! Note: when a function lives inside a class (Chapter 8), Python calls it a **method**.'
            ],
            callout: {
              type: 'anatomy',
              title: 'Reading def search4vowels(phrase: str) -> set:',
              text: '`def` introduces the function; `phrase: str` documents that callers should pass a string; `-> set` documents that a set comes back; `:` opens the indented suite; `"""..."""` supplies the docstring shown by help(search4vowels).'
            }
          },
          {
            heading: 'Dynamic Typing + Informational Type Annotations (PEP 3107)',
            body: [
              'Notice Python doesn’t force parameter or return types — a function accepts **any** object and returns **any** object! Still, Python 3 supports optional **annotations** (type hints) like `word: str` and `-> set`.',
              'Crucial rule: annotations are purely **informational documentation** (PEP 3107) to help human callers and `help()` know what types to expect without reading your code. The Python interpreter does NOT enforce them at runtime.'
            ]
          },
          {
            heading: 'String Quote Consistency & PEP 8 Style Guidelines',
            body: [
              'Python accepts single quotes `\'...\'`, double quotes `"..."`, and triple quotes `"""..."""` for docstrings. Mixing single and double quotes arbitrarily inside one function looks messy. **PEP 8** (Python’s official style guide) recommends picking one style consistently (most Pythonistas favor single quotes for normal strings, `"""` for docstrings) and placing two blank lines around top-level functions.',
              'PEP 8 is a set of community guidelines, not compiler rules — for instance, `snake_case` prefers `search_for_vowels`, though we like `search4vowels`!'
            ],
            codeBlocks: [
              {
                title: 'vsearch.py (Part 1) — Annotated search4vowels with PEP 257 Docstring',
                language: 'python',
                code: `def search4vowels(phrase: str) -> set:
    """Return any vowels found in a supplied phrase."""
    vowels = set('aeiou')
    return vowels.intersection(set(phrase))

print("Vowels in 'hitch-hiker':", sorted(search4vowels('hitch-hiker')))
print("Vowels in 'galaxy':", sorted(search4vowels('galaxy')))
help(search4vowels)`,
                explanation:
                  'Pressing F5 on a file containing only a `def` defines the function in memory without printing anything until you actually invoke it! Look at help(search4vowels) displaying both your annotations and docstring.',
                runnable: true
              }
            ]
          }
        ],
        dumbQuestions: [
          {
            q: 'If Python doesn’t enforce type annotations at runtime, why bother adding `: str` and `-> set`?',
            a: 'To help human users (and editors/type checkers) see immediately from `help()` what inputs your function expects and what type it returns — without having to read your function’s source code.'
          },
          {
            q: 'When I press F5 in IDLE on a file containing only `def search4vowels(): ...`, nothing prints. Is my code broken?',
            a: 'Not at all! `def` defines the function and loads it into memory; you still have to invoke `search4vowels(...)` from the >>> shell or another line of code to run its suite.'
          }
        ],
        exercise: {
          prompt:
            'Which function signature follows PEP 3107 annotations and PEP 257 docstrings for a function taking `text` (a string) and returning an integer?',
          options: [
            'int count_chars(str text): # counts chars',
            'def count_chars(text: str) -> int:\n    """Return the character count of text."""',
            'def count_chars(str text) -> int:\n    "Return count"',
            'function count_chars(text: str) returns int:'
          ],
          answer: 'def count_chars(text: str) -> int:\n    """Return the character count of text."""',
          explanation:
            'Python uses `def`, `param: Type` annotations, `-> ReturnType` before the colon, and triple-double-quoted `"""..."""` docstrings.'
        },
        toolbox: [
          'def keyword & parameter list',
          'PEP 257 triple-quoted docstrings',
          'PEP 3107 annotations (param: T -> R)',
          'help() on user functions',
          'PEP 8 quote & spacing consistency'
        ]
      },
      {
        id: 'py-ch4-t2',
        title: 'Returning Values, bool(), Default & Keyword Arguments',
        subtitle: 'Truthiness, empty BIF constructors, and generalizing to search4letters',
        readTimeMinutes: 9,
        pdfPages: 'pp. 154–172',
        storyHook:
          'Printing inside a function traps results on the screen. Returning values lets callers reuse them anywhere — and adding default plus keyword arguments lets one flexible function (`search4letters`) replace `search4vowels` cleanly.',
        sections: [
          {
            heading: 'return Statements, bool() Truthiness & Empty Constructors',
            body: [
              'When Python hits `return`, the function stops immediately and sends one object back to the caller (no parentheses needed around `return` — it’s a statement, not a function!). To return multiple items, return a single collection such as a `set`, `list`, `dict`, or `tuple`.',
              'Need a boolean result like `return bool(found)`? Python’s `bool()` BIF evaluates ANY object: `0`, `0.0`, `""`, `[]`, `{}`, `set()`, `()`, and `None` are all `False`; every non-zero number and non-empty string or collection is `True`! And remember: an empty set displays as `set()`, because `{}` belongs to empty dictionaries.'
            ],
            tablePreview: {
              title: 'Empty Constructors (BIFs) & Python bool() Truthiness',
              columns: ['Data Structure', 'Literal Empty', 'BIF Empty', 'bool(empty)', 'bool(non-empty)'],
              rows: [
                ['list', '[]', 'list()', 'False', 'True (e.g. [42])'],
                ['dictionary', '{}', 'dict()', 'False', "True (e.g. {'a': 42})"],
                ['set', 'None (use set())', 'set()', 'False', "True (e.g. {'a'})"],
                ['tuple', '()', 'tuple()', 'False', 'True (e.g. (1, 2))']
              ],
              caption: 'Any zero, None, empty string "", or empty data structure evaluates to False.'
            },
            codeBlocks: [
              {
                title: 'Truthiness Up Close with bool()',
                language: 'python',
                code: `for falsy in [0, 0.0, '', [], {}, set(), None]:
    print(repr(falsy), "->", bool(falsy))

print("---")
for truthy in [1, -1, 0.000001, 'Panic', [42], {'a': 42}]:
    print(repr(truthy), "->", bool(truthy))`,
                explanation:
                  'Even -1 or 0.000001 is True because it isn’t zero; any non-empty collection or string is True.',
                runnable: true,
                expectedOutput: `0 -> False
0.0 -> False
'' -> False
[] -> False
{} -> False
set() -> False
None -> False
---
1 -> True
-1 -> True
1e-06 -> True
'Panic' -> True
[42] -> True
{'a': 42} -> True`
              }
            ]
          },
          {
            heading: 'Generalizing to search4letters with Default & Keyword Arguments',
            body: [
              'Why stop at vowels? Let’s create `search4letters(phrase: str, letters: str=\'aeiou\') -> set:`! Even though its body is a single line — `return set(letters).intersection(set(phrase))` — wrapping it in a well-named function hides complexity behind clear intent.',
              'Giving `letters` the default value `\'aeiou\'` makes the second argument optional: callers can pass 1 argument (`search4letters(\'galaxy\')`) or 2 positional arguments (`search4letters(\'galaxy\', \'xyz\')`). Better still, **keyword assignment** lets callers pass arguments by name in ANY order: `search4letters(letters=\'xyz\', phrase=\'galaxy\')`!'
            ],
            callout: {
              type: 'brain-tip',
              title: 'Why Abstract a One-Line Function?',
              text: 'Reading `search4letters("Don\'t panic!")` tells any developer instantly what the code intends. Seeing `set("aeiou").intersection(set("Don\'t panic!"))` copy-pasted everywhere forces every reader to mentally decode it from scratch.'
            },
            codeBlocks: [
              {
                title: 'search4letters — Default, Positional & Keyword Calls',
                language: 'python',
                code: `def search4letters(phrase: str, letters: str='aeiou') -> set:
    """Return a set of the 'letters' found in 'phrase'."""
    return set(letters).intersection(set(phrase))

# 1. Default argument (uses 'aeiou'):
print("Default:", sorted(search4letters('life, the universe, and everything')))

# 2. Positional arguments:
print("Positional:", sorted(search4letters('galaxy', 'xyz')))

# 3. Keyword arguments (order doesn't matter!):
print("Keyword:", sorted(search4letters(letters='xyz', phrase='galaxy')))`,
                explanation:
                  'Notice how positional order matches (phrase, letters), whereas keyword arguments work in any order without ambiguity.',
                runnable: true,
                expectedOutput: `Default: ['a', 'e', 'i', 'u']
Positional: ['x', 'y']
Keyword: ['x', 'y']`
              }
            ]
          }
        ],
        dumbQuestions: [
          {
            q: 'Can a function return multiple values without wrapping them in a list or set?',
            a: 'A `return` statement always returns one object — when you write `return a, b`, Python automatically packs `a` and `b` into a single `tuple` `(a, b)` for you!'
          },
          {
            q: 'What happens if I call `search4letters()` with zero arguments?',
            a: 'Python raises `TypeError` because `phrase` has no default value, so at least one argument (`phrase`) is required.'
          }
        ],
        exercise: {
          prompt:
            'Given `def search4letters(phrase: str, letters: str=\'aeiou\') -> set:`, what does `bool(search4letters(letters=\'xyz\', phrase=\'sky\'))` evaluate to?',
          options: [
            'False, because intersection returns set() which is falsy',
            "True, because {'y'} is a non-empty set",
            'TypeError because keyword arguments are in the wrong order',
            "True, because 'sky' is a non-empty string"
          ],
          answer: "True, because {'y'} is a non-empty set",
          explanation:
            'Keyword arguments work in any order. Both `\'xyz\'` and `\'sky\'` contain `\'y\'`, so `search4letters` returns `{\'y\'}`, and `bool({\'y\'})` is `True`.'
        },
        toolbox: [
          'return statement (no parens needed)',
          'bool() truthiness rules',
          'Empty BIFs: list(), dict(), set(), tuple()',
          'Default argument values',
          'Positional vs. keyword assignment',
          'search4letters()'
        ]
      },
      {
        id: 'py-ch4-t3',
        title: 'Call-by-Value vs. Call-by-Object-Reference (mystery.py)',
        subtitle: 'Solving the Five-Minute Mystery: why double() leaves lists alone while change() mutates them',
        readTimeMinutes: 7,
        pdfPages: 'pp. 184–187',
        storyHook:
          'Coding buddies Tom and Sarah are furious with each other over `mystery.py`. Tom insists Python passes arguments by value (`double(arg)`). Sarah insists Python passes by reference (`change(arg)`). Who’s right?',
        sections: [
          {
            heading: 'Tom’s double() vs. Sarah’s change()',
            body: [
              'Tom tests `double(arg)` with an int (`10`), a string (`\'Hello \'`), and even a list (`numbers = [42, 256, 16]`). Inside `double`, `arg = arg * 2` doubles the list, yet back in the caller `numbers` is STILL `[42, 256, 16]`! “See?” Tom grins. “Call-by-value!”',
              'Sarah grabs the keyboard, passes the exact same `numbers` list to `change(arg)` (`arg.append(\'More data\')`), and checks `numbers` afterward: it changed to `[42, 256, 16, \'More data\']`! “Explain THAT if it’s call-by-value!” Tom is speechless.'
            ],
            codeBlocks: [
              {
                title: 'mystery.py — Run Tom’s double() and Sarah’s change() Side by Side',
                language: 'python',
                code: `def double(arg):
    print('Before: ', arg)
    arg = arg * 2
    print('After:  ', arg)


def change(arg: list):
    print('Before: ', arg)
    arg.append('More data')
    print('After:  ', arg)


numbers = [42, 256, 16]
print("=== Tom's double(numbers) ===")
double(numbers)
print("Caller numbers:", numbers)

print("\\n=== Sarah's change(numbers) ===")
change(numbers)
print("Caller numbers:", numbers)`,
                explanation:
                  'Same list argument, completely opposite effects on the caller! Run it and look closely at = vs .append().',
                runnable: true,
                expectedOutput: `=== Tom's double(numbers) ===
Before:  [42, 256, 16]
After:   [42, 256, 16, 42, 256, 16]
Caller numbers: [42, 256, 16]

=== Sarah's change(numbers) ===
Before:  [42, 256, 16]
After:   [42, 256, 16, 'More data']
Caller numbers: [42, 256, 16, 'More data']`
              }
            ]
          },
          {
            heading: 'Mystery Solved: Call-by-Object-Reference',
            body: [
              'Here is the secret: both Tom and Sarah are partly right — because Python actually uses **call-by-object-reference**. Remember that Python variables hold **object references** (memory addresses), not raw value boxes, and Python passes that object reference into the function.',
              '• **Mutable objects (`list`, `dict`, `set`)**: mutating the object in place (like Sarah’s `arg.append(...)`) modifies the shared object at that address, so the caller sees the change — behaving like call-by-reference.',
              '• **Immutable objects (`str`, `int`, `tuple`)**: cannot be changed in place, so they behave like call-by-value.',
              '• **Why didn’t Tom’s `arg = arg * 2` mutate `numbers`?** Because `=` is assignment! Python computes `arg * 2` as a **brand-new** list object in memory and rebinds the local `arg` name to that new address, leaving the caller’s `numbers` pointing safely at the original list!'
            ],
            callout: {
              type: 'watch-out',
              title: 'In-Place Mutation vs. Local Rebinding (=)',
              text: 'Calling a mutating method like `arg.append()` or `arg.pop()` changes the caller’s list too! If you want to protect the caller’s list from functions like `change()`, pass a copy: `change(numbers.copy())`.'
            }
          }
        ],
        dumbQuestions: [
          {
            q: 'So should I tell interviewers Python is call-by-value or call-by-reference?',
            a: 'Neither! Tell them Python is **call-by-object-reference** (also called call-by-sharing): the reference to the object is passed, so in-place mutations on mutable objects affect the caller while `=` reassignments only rebind the local parameter name.'
          },
          {
            q: 'How can I call `change(numbers)` safely without altering `numbers`?',
            a: 'Pass `numbers.copy()` (or a full slice `numbers[:]`) so `change` mutates a fresh list copy instead of your original list.'
          }
        ],
        exercise: {
          prompt: 'What does `print(data)` output at the end of this snippet?',
          codeSnippet: `def tricky(items):
    items.append(99)
    items = [0, 0]

data = [1, 2]
tricky(data)
print(data)`,
          options: [
            '[1, 2]',
            '[0, 0]',
            '[1, 2, 99]',
            '[0, 0, 99]'
          ],
          answer: '[1, 2, 99]',
          explanation:
            '`items.append(99)` mutates the shared `[1, 2]` list in place to `[1, 2, 99]`. The next line `items = [0, 0]` only rebinds the local `items` name to a new list, leaving `data` at `[1, 2, 99]`.'
        },
        toolbox: [
          'Object references (memory addresses)',
          'Call-by-object-reference',
          'Mutable vs. immutable argument behavior',
          'In-place mutation vs. = rebinding',
          'mystery.py (double vs. change)'
        ]
      },
      {
        id: 'py-ch4-t4',
        title: 'Modules, Packaging (setup.py & pip) & PEP 8 Compliance',
        subtitle: 'Installing vsearch into site-packages via sdist & pip — and checking style with pytest-pep8',
        readTimeMinutes: 8,
        pdfPages: 'pp. 173–183, 188–194',
        storyHook:
          'Any `.py` file containing functions is already a Python module! Problem is, the instant you `cd` out of its folder, `import vsearch` crashes with `ImportError`. Let’s install it cleanly into `site-packages` and verify zero PEP 8 violations.',
        sections: [
          {
            heading: 'Where Python Searches on import (and Why ImportError Happens)',
            body: [
              'When you write `import vsearch`, Python searches three locations in order: (1) your **current working directory**, (2) **`site-packages`** (installed third-party & custom modules), and (3) the **Standard Library**.',
              'If `vsearch.py` sits inside a `mymodules` folder and you launch Python from somewhere else, Python won’t find it and raises `ImportError: No module named \'vsearch\'` (across Windows, macOS, and Linux alike). Never try hardcoding OS file paths in `import` statements (that’s illegal and unportable), and never drop personal modules into the Standard Library folder — install into `site-packages` instead!'
            ]
          },
          {
            heading: 'The 3-Step setuptools + pip Packaging Workflow',
            body: [
              'Python 3.4+ includes `setuptools` and `pip` so installing your module into `site-packages` takes three straightforward steps:',
              '1. **Create a distribution description**: put `setup.py` and `README.txt` (can be empty at first) in the same folder as `vsearch.py`.',
              '2. **Generate a source distribution (`sdist`)**: run `py -3 setup.py sdist` (Windows) or `python3 setup.py sdist` (macOS/Linux) to build `dist/vsearch-1.0.zip` or `.tar.gz`.',
              '3. **Install with `pip`**: run `py -3 -m pip install vsearch-1.0.zip` (Windows) or `sudo python3 -m pip install vsearch-1.0.tar.gz` (macOS/Linux). Now `import vsearch` works from ANY directory — and you can share that archive privately or publish it formally on **PyPI** (`pypi.python.org`)!'
            ],
            callout: {
              type: 'cloud-bridge',
              title: 'How Internal CloudOps Python Libraries Are Built',
              text: 'Every reusable internal CloudOps package — wrapping AWS boto3 clients, BigQuery connectors, or validation utilities — follows this exact packaging pattern so Dockerfiles, CI runners, and teammates can `pip install` it cleanly into `site-packages`.'
            },
            codeBlocks: [
              {
                title: 'setup.py — Describing the vsearch Distribution',
                language: 'python',
                code: `from setuptools import setup

setup(
    name='vsearch',
    version='1.0',
    description='The Head First Python Search Tools',
    author='HF Python 2e',
    author_email='hfpy2e@gmail.com',
    url='headfirstlabs.com',
    py_modules=['vsearch'],
)`,
                explanation:
                  'Notice how setup() uses keyword arguments across multiple lines for readability, with py_modules listing every .py module to bundle.',
                runnable: false
              },
              {
                title: 'Terminal Commands: Build sdist & Install into site-packages',
                language: 'bash',
                code: `# Windows (inside mymodules folder):
py -3 setup.py sdist
cd dist
py -3 -m pip install vsearch-1.0.zip

# macOS / Linux (inside mymodules folder):
python3 setup.py sdist
cd dist
sudo python3 -m pip install vsearch-1.0.tar.gz`,
                explanation:
                  'Once installed into site-packages, `import vsearch` succeeds no matter what your current working directory is. (If you edit vsearch.py later, bump version in setup.py and repeat!)',
                runnable: false
              }
            ]
          },
          {
            heading: 'Automated PEP 8 Testing with pytest & pytest-pep8',
            body: [
              'Can a tool automatically verify PEP 8 compliance? Yes! Install third-party tools `pytest` and `pytest-pep8` with `pip`, then run `py.test --pep8 vsearch.py`.',
              'Running it on our earlier `vsearch.py` catches three classic whitespace mistakes (`E231`, `W291`, `E302`). Fix those three details and `py.test --pep8` turns all green!'
            ],
            tablePreview: {
              title: 'PEP 8 Issues Caught by pytest --pep8 on vsearch.py',
              columns: ['Code', 'What Was Wrong', 'How We Fixed It'],
              rows: [
                ['E231', 'missing whitespace after ":" in annotations (phrase:str)', 'Add one space after the colon: phrase: str'],
                ['W291', 'trailing whitespace left at the end of docstring line', 'Delete trailing spaces at end of lines'],
                ['E302', 'expected 2 blank lines, found 1 between top-level defs', 'Put TWO blank lines between top-level functions']
              ],
              caption: 'PEP 8 says “Readability counts” — code is read far more often than it is written.'
            },
            codeBlocks: [
              {
                title: 'Final PEP 8-Compliant vsearch.py + Usage Test',
                language: 'python',
                code: `def search4vowels(phrase: str) -> set:
    """Returns the set of vowels found in 'phrase'."""
    return set('aeiou').intersection(set(phrase))


def search4letters(phrase: str, letters: str='aeiou') -> set:
    """Returns the set of 'letters' found in 'phrase'."""
    return set(letters).intersection(set(phrase))


print(sorted(search4vowels('hitch-hiker')))
print(sorted(search4letters('galaxy', 'xyz')))`,
                explanation:
                  'Two blank lines separate top-level functions, single spaces follow annotation colons, and zero trailing spaces remain. (Modern PEP 8 also puts spaces around `=` when combined with an annotation: `letters: str = \'aeiou\'`.)',
                runnable: true,
                expectedOutput: `['e', 'i']
['x', 'y']`
              }
            ]
          }
        ],
        dumbQuestions: [
          {
            q: 'Can’t I skip packaging and just write `import C:\\mymodules\\vsearch`?',
            a: 'No — Python’s `import` statement doesn’t accept filesystem paths, and hardcoding directory paths breaks the moment anyone runs your code on another machine or OS.'
          },
          {
            q: 'If I update `vsearch.py` later, do my other scripts see the changes right away?',
            a: 'Not automatically once it’s installed in `site-packages`! Bump `version` in `setup.py`, regenerate `sdist`, and re-run `pip install` on the new archive.'
          }
        ],
        exercise: {
          prompt:
            'Look at these lines in a Python module: `def add(a:int, b:int) -> int:` followed immediately on the next function by a single blank line before `def sub():`. Which two PEP 8 codes will `pytest --pep8` report?',
          options: [
            'E231 (missing whitespace after ":") and E302 (expected 2 blank lines between top-level functions)',
            'W291 (trailing whitespace) and NameError',
            'ImportError and SyntaxError',
            'None — PEP 8 ignores annotations and blank lines'
          ],
          answer: 'E231 (missing whitespace after ":") and E302 (expected 2 blank lines between top-level functions)',
          explanation:
            'E231 flags `a:int` and `b:int` for missing spaces after `:`, and E302 flags separating top-level functions with only 1 blank line instead of 2.'
        },
        toolbox: [
          'Module = .py file of functions',
          '3 import search locations (CWD, site-packages, stdlib)',
          'ImportError diagnosis',
          'setup.py + README.txt + sdist',
          'pip install into site-packages',
          'PyPI package sharing',
          'PEP 8 checks (E231, W291, E302)'
        ]
      }
    ]
  }
];

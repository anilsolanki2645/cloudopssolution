import type { Chapter } from '../../types/curriculum';

export const python3Part1Chapters: Chapter[] = [
  {
    id: 'py3-ch1-basics',
    track: 'python',
    numberLabel: 'Lesson 1',
    title: 'Python Basics & Data Types',
    tagline: 'Labels, exact money arithmetic, slicing, and truthiness — building rock-solid ByteBite order primitives.',
    summary:
      'Learn how Python 3.12 really treats variables as object references, why floating-point math quietly breaks ByteBite invoices, how to format receipts cleanly with f-strings, and why `is None` always beats `== None`.',
    topics: [
      {
        id: 'py3-variables-types',
        title: 'Variables, Dynamic Typing & Object References',
        subtitle: 'Why Python variables are sticky notes attached to objects, not fixed-size memory boxes',
        readTimeMinutes: 7,
        storyHook:
          'When ByteBite spins up a new checkout request, `order_total = 24.50` does not carve out a box named `order_total`. It creates a float object in memory and slaps a sticky note called `order_total` onto it.',
        sections: [
          {
            heading: 'Sticky Notes, Not Boxes: Names Bind to Objects',
            body: [
              'In statically typed languages like C or Java, declaring a variable reserves a typed slot in memory. Python works the opposite way: values live as objects on the heap, and variable names are references (labels) pointing to those objects. That is why you can assign `customer_id = 4082` and later rebind `customer_id = "VIP-4082"` without a compiler error — the type belongs to the object, never the name.',
              'Dynamic typing is flexible, yet Python is still strongly typed. It refuses to silently concatenate a string and an integer like `"Order #" + 4082`. Instead, it raises a `TypeError`, forcing you to be explicit with `str(4082)` or an f-string so hidden coercion bugs never sneak into ByteBite billing.'
            ],
            callout: {
              type: 'brain-tip',
              title: 'Check Inheritance With isinstance(), Not type()',
              text: '`type(x) is int` only matches exact `int` objects. `isinstance(x, int)` also recognizes subclasses — which is why `isinstance(True, int)` returns `True` in Python because `bool` subclasses `int`! Use `isinstance()` for almost every runtime check.'
            },
            codeBlocks: [
              {
                title: 'Inspecting dynamic bindings, identity, and types',
                language: 'python',
                code: `order_id = 9012
receipt_label = order_id
print(type(order_id), id(order_id) == id(receipt_label))

# Rebinding moves the sticky note to a brand-new object
order_id = "BB-9012"
print(type(order_id), isinstance(order_id, str))
print(receipt_label, type(receipt_label))

# Multiple types in one isinstance check (Python 3.10+ union syntax)
tip = 3.5
print(isinstance(tip, int | float))`,
                expectedOutput: `<class 'int'> True
<class 'str'> True
9012 <class 'int'>
True`,
                explanation:
                  'Rebinding `order_id` to `"BB-9012"` leaves `receipt_label` untouched because it still points at the integer object `9012`.'
              }
            ]
          },
          {
            heading: 'Strong Typing & Explicit Conversions',
            body: [
              'Data arriving from ByteBite web forms, CSV exports, and environment variables almost always starts as `str`. Converting deliberately with `int()`, `float()`, or `str()` at the boundary keeps arithmetic clean downstream. Notice that `int("42")` succeeds while `int("42.50")` raises a `ValueError` — you must parse decimal strings carefully instead of guessing.'
            ],
            tablePreview: {
              title: 'Core Built-in Types in ByteBite Order Payloads',
              columns: ['Type', 'Example Value', 'Mutable?', 'Typical ByteBite Role'],
              rows: [
                ['int', '1042', 'No', 'Order IDs, loyalty points, quantities'],
                ['float', '4.8', 'No', 'Ratings, delivery ETA minutes, distances'],
                ['str', '"Spicy Ramen"', 'No', 'Menu names, addresses, promo codes'],
                ['bool', 'True', 'No', 'Is paid, contactless drop-off flag'],
                ['NoneType', 'None', 'No', 'Missing coupon or unassigned courier']
              ],
              caption: 'Every primitive scalar type in Python 3.12 is immutable.'
            }
          },
          {
            heading: 'Naming Rules & Assignment Shortcuts',
            body: [
              'PEP 8 names variables and functions in `snake_case`, constants like `MAX_FREE_DELIVERY_KM = 5` in `UPPER_SNAKE_CASE`, and classes in `PascalCase`. Python also supports tuple unpacking on assignment (`lat, lon = 12.97, 77.59`) and chained binding (`subtotal = discount = 0`) — just avoid chained binding with mutable lists or dicts because every name shares the exact same object.'
            ],
            callout: {
              type: 'watch-out',
              title: 'Never Shadow Built-in Names',
              text: 'Naming a variable `id`, `list`, `dict`, `str`, or `sum` quietly overrides Python’s built-in functions in that scope. Use `order_id`, `menu_items`, and `order_total` instead so built-ins keep working.'
            },
            codeBlocks: [
              {
                title: 'Clean ByteBite unpacking and safe conversions',
                language: 'python',
                code: `raw_qty, raw_item = "3", "Garlic Naan"
qty = int(raw_qty)
print(f"Kitchen ticket: {qty}x {raw_item}")

# Swap courier assignments without a temp variable
primary, backup = "Asha", "Dev"
primary, backup = backup, primary
print(primary, backup)`,
                expectedOutput: `Kitchen ticket: 3x Garlic Naan
Dev Asha`,
                explanation: 'Python evaluates the right-hand tuple completely before binding names on the left.'
              }
            ]
          }
        ],
        exercise: {
          prompt:
            'After running `a = 100`, `b = a`, `a = "delivered"`, what is the value and type of `b`?',
          options: [
            '"delivered" (str)',
            '100 (int)',
            'None (NoneType)',
            'Raises a TypeError on reassignment'
          ],
          answer: '100 (int)',
          explanation:
            'Variables are references to objects. Rebinding `a` points only `a` at `"delivered"`; `b` keeps pointing to the integer `100`.'
        },
        toolbox: [
          'type(obj) vs isinstance(obj, int | float)',
          'id(obj) for object identity checks',
          'Explicit int(), float(), str() conversions',
          'PEP 8 snake_case & avoid shadowing built-ins'
        ]
      },
      {
        id: 'py3-numbers-strings-fstrings',
        title: 'Numbers, Decimal Money, Strings & f-Strings',
        subtitle: 'Stopping 0.1 + 0.2 rounding leaks and crafting crisp ByteBite receipts',
        readTimeMinutes: 8,
        storyHook:
          'One Friday night, ByteBite’s finance alert screams that 10,000 combo discounts are off by a penny. The culprit is binary floating point: `0.1 + 0.2` evaluates to `0.30000000000000004` in IEEE 754.',
        sections: [
          {
            heading: 'int, float, Division & Decimal for Money',
            body: [
              'Python integers have arbitrary precision, so loyalty points never overflow. Division has two distinct operators: `/` always returns a `float` (`7 / 2 == 3.5`), while `//` performs floor division (`7 // 2 == 3`) and `%` returns the remainder. Underscores like `1_000_000` make large numbers readable without changing their value.',
              'For currency, tax rates, and ByteBite invoices, never trust `float`. Import `Decimal` from the standard library and pass string literals (`Decimal("12.99")`), never floats (`Decimal(12.99)` carries the binary inaccuracy right inside!). Combine `Decimal` with `ROUND_HALF_UP` when matching standard retail rounding.'
            ],
            callout: {
              type: 'watch-out',
              title: 'Pass Strings to Decimal, Never Floats',
              text: '`Decimal(0.1)` stores `0.100000000000000005551115123...`. Always quote the number as `Decimal("0.1")` or convert integer cents directly.'
            },
            codeBlocks: [
              {
                title: 'Exact ByteBite checkout math with Decimal',
                language: 'python',
                code: `from decimal import Decimal, ROUND_HALF_UP

print("float:", 0.1 + 0.2)

burger = Decimal("8.10")
fries = Decimal("3.20")
tax_rate = Decimal("0.08")

subtotal = burger + fries
total = (subtotal * (Decimal("1") + tax_rate)).quantize(
    Decimal("0.01"), rounding=ROUND_HALF_UP
)
print(f"subtotal={subtotal}, total={total}")`,
                expectedOutput: `float: 0.30000000000000004
subtotal=11.30, total=12.20`,
                explanation:
                  'Base-10 `Decimal` arithmetic keeps every cent exact and applies deterministic rounding at invoice generation.'
              }
            ]
          },
          {
            heading: 'Strings Are Immutable Sequences With Powerful Slicing',
            body: [
              'Strings support indexing and `[start:stop:step]` slicing, where `start` is inclusive and `stop` is exclusive. Negative indices count from the end, so `promo[-4:]` extracts the last four characters and `code[::-1]` reverses a string. Because strings are immutable, methods like `.strip()`, `.lower()`, `.replace()`, and `.split()` always return a brand-new string rather than mutating the original.'
            ],
            codeBlocks: [
              {
                title: 'Cleaning and slicing ByteBite promo codes',
                language: 'python',
                code: `raw_code = "  bb-fest-2026  "
clean = raw_code.strip().upper()
prefix = clean[:2]
year = clean[-4:]
parts = clean.split("-")
print(clean, prefix, year, parts)`,
                expectedOutput: `BB-FEST-2026 BB 2026 ['BB', 'FEST', '2026']`,
                explanation:
                  'Chaining `.strip().upper()` normalizes user input cleanly before extracting prefix and year segments.'
              }
            ]
          },
          {
            heading: 'Modern f-Strings & Debug Formatting (Python 3.12+)',
            body: [
              'Formatted string literals (`f"..."`) evaluate expressions inline and support a concise format specification after a colon: `:,.2f` for thousands separators and two decimals, `:>10` for right alignment, and `:.1%` for percentages. Python 3.8+ even adds the self-documenting `=` specifier (`f"{qty=}"`), and Python 3.12 lifted old restrictions so you can freely reuse matching quotes and write multiline expressions inside `{}`.'
            ],
            tablePreview: {
              title: 'Essential f-String Format Specifiers',
              columns: ['Expression', 'Rendered Output', 'Meaning'],
              rows: [
                ['f"{1499.5:,.2f}"', '1,499.50', 'Comma grouping + 2 decimals'],
                ['f"{0.184:.1%}"', '18.4%', 'Convert ratio to percentage'],
                ['f"{42:05d}"', '00042', 'Zero-pad integer to width 5'],
                ['f"{item:<12}"', 'Pizza       ', 'Left-align in 12 chars'],
                ['f"{eta=}"', 'eta=18', 'Print variable name and value']
              ]
            },
            codeBlocks: [
              {
                title: 'Rendering a neat ByteBite receipt line',
                language: 'python',
                code: `item, qty, unit_price = "Paneer Wrap", 2, Decimal("6.50")
line_total = qty * unit_price
discount_pct = 0.15
print(f"{qty}x {item:<14} | USD {line_total:>6.2f} | off={discount_pct:.0%}")
print(f"Debug: {qty=}, {line_total=}")`,
                expectedOutput: `2x Paneer Wrap    | USD  13.00 | off=15%
Debug: qty=2, line_total=Decimal('13.00')`,
                explanation:
                  'Format specs align columns cleanly in terminal logs and kitchen printer tickets without manual space counting.'
              }
            ]
          }
        ],
        exercise: {
          prompt: 'Which expression safely computes an exact subtotal of ten cents plus twenty cents in Python?',
          options: [
            '0.1 + 0.2',
            'Decimal(0.1) + Decimal(0.2)',
            'Decimal("0.1") + Decimal("0.2")',
            'float("0.1") + float("0.2")'
          ],
          answer: 'Decimal("0.1") + Decimal("0.2")',
          explanation:
            'Passing string literals to `Decimal` avoids binary floating-point representation error entirely.'
        },
        toolbox: [
          'decimal.Decimal with string inputs & ROUND_HALF_UP',
          'String slicing [start:stop:step] and negative indices',
          'str methods: .strip(), .upper(), .split(), .join()',
          'f-strings with :,.2f, :05d, :<14, and {var=}'
        ]
      },
      {
        id: 'py3-booleans-none',
        title: 'Booleans, Truthiness & None Identity Checks',
        subtitle: 'Avoiding subtle falsy zero bugs and knowing when to use `is None`',
        readTimeMinutes: 6,
        storyHook:
          'A new ByteBite developer writes `if order["tip"]:` to check whether a customer left a tip record. Suddenly, orders with a `$0.00` tip vanish from the driver payout report because Python treats `0` as falsy.',
        sections: [
          {
            heading: 'Truthy vs. Falsy Values in Python',
            body: [
              'Every object in Python can be evaluated in a boolean context (`bool(x)` or an `if` statement). Rather than memorizing what is truthy, memorize the tiny list of built-in falsy values: `False`, `None`, numeric zero (`0`, `0.0`, `Decimal("0")`), and empty containers (`""`, `[]`, `()`, `{}`, `set()`). Everything else is truthy — including `"0"` and `[False]`!',
              'Boolean operators `and` and `or` short-circuit and return one of their actual operands, not necessarily `True` or `False`. For example, `nickname = user_input or "Valued Foodie"` picks the first truthy value without an extra `if` block.'
            ],
            tablePreview: {
              title: 'Quick Truthiness Cheat Sheet',
              columns: ['Expression', 'bool(expr)', 'Why'],
              rows: [
                ['0, 0.0, Decimal("0")', 'False', 'Numeric zero'],
                ['""', 'False', 'Empty string'],
                ['"False" or "0"', 'True', 'Non-empty string!'],
                ['[], {}, set(), ()', 'False', 'Empty container'],
                ['[0]', 'True', 'Container has length 1'],
                ['None', 'False', 'Absence of a value']
              ]
            },
            callout: {
              type: 'watch-out',
              title: 'Zero Is a Valid Value, Not a Missing Value',
              text: 'For discounts, tips, or retry counts where `0` carries real meaning, never write `if tip:`. Write `if tip is not None:` so a zero tip is handled cleanly instead of skipped.'
            }
          },
          {
            heading: 'Why `is None` Beats `== None`',
            body: [
              'There is only one `None` singleton object in a running Python interpreter. The `is` operator tests object identity (exact same memory address), whereas `==` invokes a class’s custom `__eq__()` method. Libraries like pandas or NumPy or custom ORM models can override `__eq__()` to return non-booleans or raise exceptions when compared with `== None`, while `x is None` is always fast, unambiguous, and PEP 8 compliant.'
            ],
            codeBlocks: [
              {
                title: 'Distinguishing missing values from zero and empty containers',
                language: 'python',
                code: `orders = [
    {"id": 1, "tip": 0.0, "coupon": None},
    {"id": 2, "tip": 4.5, "coupon": "SAVE10"},
    {"id": 3, "tip": None, "coupon": ""},
]

for order in orders:
    tip_status = "missing" if order["tip"] is None else f"tip={order['tip']:.2f}"
    coupon = order["coupon"] or "NONE"
    print(f"Order {order['id']}: {tip_status}, coupon={coupon}")`,
                expectedOutput: `Order 1: tip=0.00, coupon=NONE
Order 2: tip=4.50, coupon=SAVE10
Order 3: missing, coupon=NONE`,
                explanation:
                  'Using `is None` distinguishes a `$0.00` tip from a missing tip, while `or "NONE"` cleanly treats both `None` and `""` as no coupon.'
              }
            ]
          },
          {
            heading: 'Equality (`==`) vs. Identity (`is`)',
            body: [
              'Reserve `is` and `is not` strictly for singletons (`None`, `True`, `False`, or custom sentinel objects). For numbers, strings, lists, and dicts, always use `==`. Even though CPython caches small integers (`-5` to `256`), relying on `is` for values causes bizarre bugs the moment an ID crosses `257`.'
            ],
            codeBlocks: [
              {
                title: 'Short-circuiting guards and safe comparisons',
                language: 'python',
                code: `a = 1000
b = int("1000")
print("equal:", a == b, "| same object:", a is b)

# Guard before dividing avoids ZeroDivisionError
total_orders = 0
avg = (250.0 / total_orders) if total_orders > 0 else 0.0
print("avg:", avg)`,
                expectedOutput: `equal: True | same object: False
avg: 0.0`,
                explanation:
                  'Value equality is `True` for two distinct `1000` objects, while identity is `False`.'
              }
            ]
          }
        ],
        exercise: {
          prompt: 'What does `bool("0")` evaluate to in Python?',
          options: [
            'False, because 0 is falsy',
            'True, because it is a non-empty string',
            'None',
            'Raises a ValueError'
          ],
          answer: 'True, because it is a non-empty string',
          explanation:
            'Only the empty string `""` is falsy. Any string with length >= 1, including `"0"` and `"False"`, is truthy.'
        },
        toolbox: [
          'Falsy values: False, None, 0, 0.0, "", [], {}, (), set()',
          'is None / is not None for singleton checks',
          '== for value equality, is for object identity',
          'Short-circuit defaults with `a or b`'
        ]
      }
    ]
  },
  {
    id: 'py3-ch2-control',
    track: 'python',
    numberLabel: 'Lesson 2',
    title: 'Control Flow & Loops',
    tagline: 'Routing ByteBite order events with match/case, enumerate, zip, and clean loop exits.',
    summary:
      'Write expressive branching with `if`/`elif`/`else` and Python 3.10+ structural pattern matching (`match`/`case`), pair indices and parallel lists safely with `enumerate()` and `zip()`, and master `while`, `break`, `continue`, and `for...else`.',
    topics: [
      {
        id: 'py3-if-match-case',
        title: 'Conditionals, Ternary Expressions & match/case',
        subtitle: 'Replacing tangled elif ladders with readable structural pattern matching',
        readTimeMinutes: 7,
        storyHook:
          'ByteBite receives webhook events as dictionaries with different shapes: placed orders, courier assignments, cancellations, and refunds. A 12-branch `if/elif` chain gets unreadable fast — Python 3.10+ `match/case` turns it into a crystal-clear routing table.',
        sections: [
          {
            heading: 'if / elif / else, Chained Comparisons & Ternary',
            body: [
              'Python lets you chain comparisons naturally like `10 <= eta <= 30` without repeating the variable name. For simple two-branch assignments, a single-line conditional expression (`fee = 0 if is_vip else 2.99`) keeps code tight and readable. Avoid nesting ternary expressions inside other ternaries — if someone needs to squint to trace it, use a regular `if/else` block.'
            ],
            callout: {
              type: 'brain-tip',
              title: 'Use Guard Clauses to Flatten Nesting',
              text: 'Instead of wrapping an entire function in four nested `if` blocks, check invalid cases first and return early (`if not order: return`). Flat code reads top-to-bottom like a checklist.'
            },
            codeBlocks: [
              {
                title: 'Chained comparisons and ternary fee calculation',
                language: 'python',
                code: `order_total = 35.0
is_vip = False
eta_mins = 22

fee = 0.0 if (is_vip or order_total >= 30.0) else 3.99
sla_status = "on-time" if 1 <= eta_mins <= 30 else "delayed"
print(f"fee={fee:.2f}, sla={sla_status}")`,
                expectedOutput: `fee=0.00, sla=on-time`,
                explanation:
                  'Chained comparison `1 <= eta_mins <= 30` compiles cleanly and reads just like math.'
              }
            ]
          },
          {
            heading: 'Structural Pattern Matching With match / case',
            body: [
              'Added in Python 3.10, `match/case` is far more than a C `switch`. It destructures dictionaries, tuples, lists, and class instances while binding extracted fields to variables and checking optional `if` guards. Cases are tested strictly top to bottom, and the first match runs — no `break` statement needed and zero fall-through bugs. Always finish with a wildcard `case _:` to handle unexpected payloads.'
            ],
            codeBlocks: [
              {
                title: 'Routing ByteBite webhook events with match/case',
                language: 'python',
                code: `def route_event(event: dict) -> str:
    match event:
        case {"type": "placed", "total": amount} if amount >= 100:
            return f"VIP alert: large order ({amount:.2f})"
        case {"type": "placed", "total": amount}:
            return f"Send to kitchen ({amount:.2f})"
        case {"type": "assigned", "courier": name}:
            return f"Courier {name} heading to restaurant"
        case {"type": "cancelled", "reason": reason}:
            return f"Refund triggered: {reason}"
        case _:
            return "Unknown event ignored"

print(route_event({"type": "placed", "total": 125.0}))
print(route_event({"type": "assigned", "courier": "Maya"}))
print(route_event({"type": "ping"}))`,
                expectedOutput: `VIP alert: large order (125.00)
Courier Maya heading to restaurant
Unknown event ignored`,
                explanation:
                  'Mapping patterns match required keys while binding values directly into `amount`, `name`, and `reason`.'
              }
            ]
          },
          {
            heading: 'When to Pick if/elif vs. match/case',
            body: [
              'Reach for `if/elif` for simple boolean logic and numeric range checks. Reach for `match/case` when inspecting nested structures, tagged tuples like `("move", x, y)`, or JSON event payloads with varied schemas. Remember that inside a `case` pattern, a bare variable name captures any value — to compare against a constant, make it a dotted attribute like `Status.PAID`.'
            ],
            callout: {
              type: 'watch-out',
              title: 'Bare Names Capture, They Do Not Compare',
              text: 'Writing `expected = 200; match code: case expected:` binds `expected` to whatever `code` is — it ALWAYS matches! Use `if code == expected:` or a class constant like `HTTPStatus.OK`.'
            }
          }
        ],
        exercise: {
          prompt:
            'In Python `match/case`, what does `case _:` represent?',
          options: [
            'A syntax error unless placed first',
            'A wildcard fallback that matches anything not caught by earlier cases',
            'A match for only the underscore string "_"',
            'A break statement that exits an outer loop'
          ],
          answer: 'A wildcard fallback that matches anything not caught by earlier cases',
          explanation:
            '`_` is the wildcard pattern in structural pattern matching; it catches any remaining value without binding it to a variable.'
        },
        toolbox: [
          'Chained comparisons: 1 <= eta <= 30',
          'Ternary: x if cond else y',
          'match / case with dict/tuple destructuring & guards',
          'Wildcard case _: fallback'
        ]
      },
      {
        id: 'py3-for-enumerate-zip',
        title: 'for Loops, range(), enumerate() & zip()',
        subtitle: 'Writing Pythonic loops without ugly manual index counters',
        readTimeMinutes: 7,
        storyHook:
          'If you catch yourself writing `for i in range(len(items)):`, pause — Python’s `for` loop already iterates directly over items, and `enumerate()` plus `zip()` handle indices and parallel sequences far more cleanly.',
        sections: [
          {
            heading: 'Direct Iteration & range()',
            body: [
              'A `for` loop in Python iterates over any iterable — lists, strings, tuples, dicts, sets, or file handles. When you genuinely need a numeric sequence (like generating retry delays or page offsets), use `range(start, stop, step)`, which lazily produces numbers on demand without allocating a list in memory.'
            ],
            codeBlocks: [
              {
                title: 'Iterating directly and using range()',
                language: 'python',
                code: `items = ["Tacos", "Burrito", "Churros"]
for item in items:
    print(f"Preparing {item}")

# Step through 15-minute delivery slots
slots = list(range(9, 15, 2))
print("Open hours:", slots)`,
                expectedOutput: `Preparing Tacos
Preparing Burrito
Preparing Churros
Open hours: [9, 11, 13]`,
                explanation:
                  '`range(9, 15, 2)` yields 9, 11, and 13, stopping before 15.'
              }
            ]
          },
          {
            heading: 'Numbered Output With enumerate()',
            body: [
              'Whenever you need both position and value — such as printing a numbered kitchen ticket or tracking row numbers during CSV ingestion — wrap the iterable in `enumerate(items, start=1)`. It yields `(index, value)` pairs cleanly with zero off-by-one bugs.'
            ],
            codeBlocks: [
              {
                title: 'Printing a 1-based ByteBite kitchen ticket',
                language: 'python',
                code: `cart = ["Margherita Pizza", "Garlic Bread", "Iced Tea"]
for pos, item in enumerate(cart, start=1):
    print(f"#{pos} {item}")`,
                expectedOutput: `#1 Margherita Pizza
#2 Garlic Bread
#3 Iced Tea`,
                explanation:
                  'Setting `start=1` avoids awkward `i + 1` arithmetic inside the loop body.'
              }
            ]
          },
          {
            heading: 'Parallel Iteration With zip(..., strict=True)',
            body: [
              'Need to pair menu items with their prices and quantities? `zip(items, prices, qtys)` walks all sequences side by side. By default, `zip()` stops silently at the shortest input — a classic source of dropped rows in data pipelines! In Python 3.10+, pass `strict=True` so a length mismatch immediately raises a `ValueError` instead of hiding lost order lines.'
            ],
            callout: {
              type: 'watch-out',
              title: 'Always Prefer zip(..., strict=True) for Coupled Data',
              text: 'If `prices` accidentally has one fewer item than `items`, plain `zip()` drops the last item silently. `strict=True` fails loudly right where the bug starts.'
            },
            codeBlocks: [
              {
                title: 'Calculating order total from parallel lists safely',
                language: 'python',
                code: `names = ["Burger", "Fries", "Soda"]
prices = [9.0, 3.5, 2.0]
qtys = [2, 1, 2]

total = 0.0
for name, price, qty in zip(names, prices, qtys, strict=True):
    line = price * qty
    total += line
    print(f"{qty}x {name}: {line:.2f}")
print(f"Total: {total:.2f}")`,
                expectedOutput: `2x Burger: 18.00
1x Fries: 3.50
2x Soda: 4.00
Total: 25.50`,
                explanation:
                  '`zip(..., strict=True)` guarantees all three lists share the exact same length before totaling the invoice.'
              }
            ]
          }
        ],
        exercise: {
          prompt:
            'What happens in Python 3.12 when you run `list(zip(["a", "b"], [1], strict=True))`?',
          options: [
            'Returns [("a", 1)]',
            'Returns [("a", 1), ("b", None)]',
            'Raises a ValueError because the iterables differ in length',
            'Repeats 1 to match ["a", "b"]'
          ],
          answer: 'Raises a ValueError because the iterables differ in length',
          explanation:
            '`strict=True` turns silent truncation into an explicit `ValueError`, protecting data integrity.'
        },
        toolbox: [
          'Direct `for item in iterable` loops',
          'range(start, stop, step) lazy integer sequences',
          'enumerate(iterable, start=1)',
          'zip(a, b, strict=True) for aligned sequences'
        ]
      },
      {
        id: 'py3-while-break-else',
        title: 'while Loops, break, continue & for...else',
        subtitle: 'Controlling retries cleanly and spotting Python’s most misunderstood else clause',
        readTimeMinutes: 6,
        storyHook:
          'When ByteBite pings a flaky payment gateway, you want a bounded retry loop with `break` on success and a clean fallback if every attempt fails. That is literally what Python’s `for...else` and `while...else` clauses were built for.',
        sections: [
          {
            heading: 'while Loops & Avoiding Infinite Spins',
            body: [
              'Use `while` when you do not know upfront how many iterations you need — polling a queue, draining a buffer, or retrying a request until a condition holds. Always guarantee progress toward the exit condition (or cap iterations with a counter) so a bad API response never locks up your worker forever.'
            ],
            codeBlocks: [
              {
                title: 'Bounded retry loop with continue and break',
                language: 'python',
                code: `responses = ["timeout", "busy", "ok", "ok"]
attempt = 0

while attempt < len(responses):
    status = responses[attempt]
    attempt += 1
    if status != "ok":
        print(f"Attempt {attempt}: {status}, retrying...")
        continue
    print(f"Attempt {attempt}: payment captured!")
    break`,
                expectedOutput: `Attempt 1: timeout, retrying...
Attempt 2: busy, retrying...
Attempt 3: payment captured!`,
                explanation:
                  '`continue` skips straight to the next iteration on transient failures, while `break` exits the loop as soon as payment succeeds.'
              }
            ]
          },
          {
            heading: 'The for...else Search Pattern',
            body: [
              'Many developers assume the `else:` attached to a `for` loop runs when the loop body never executed. Wrong! It runs only if the loop completed **without hitting `break`**. Think of it mentally as `nobreak:`. It shines for search and validation loops: break immediately when you find a match or bad row, and run the fallback or "all clear" handler in `else:` without needing a clumsy `found = False` boolean flag.'
            ],
            callout: {
              type: 'brain-tip',
              title: 'Read for...else as "if no break occurred"',
              text: 'If you mentally replace the keyword `else:` on a loop with `nobreak:`, the control flow makes instant sense every time you read it.'
            },
            codeBlocks: [
              {
                title: 'Searching couriers with for...else',
                language: 'python',
                code: `couriers = [
    {"name": "Asha", "zone": "north"},
    {"name": "Leo", "zone": "west"},
]

target_zone = "east"
for c in couriers:
    if c["zone"] == target_zone:
        print(f"Assigned {c['name']}")
        break
else:
    print(f"No courier available in {target_zone}; queueing order")`,
                expectedOutput: `No courier available in east; queueing order`,
                explanation:
                  'Because no courier matched `"east"`, `break` never executed, so the `else:` block ran cleanly without a `found` flag.'
              }
            ]
          },
          {
            heading: 'Walrus Operator (:=) for Cleaner while Loops',
            body: [
              'Python 3.8 introduced the assignment expression operator `:=` (walrus operator), which assigns a value and returns it in the same expression. It removes duplicate reads when looping over chunks from a stream or queue.'
            ],
            callout: {
              type: 'watch-out',
              title: 'Use := Sparingly for Readability',
              text: 'Inside `while (chunk := stream.read(4096)):` the walrus operator eliminates boilerplate. Jamming multiple `:=` assignments into a single `if` expression hurts readability.'
            },
            codeBlocks: [
              {
                title: 'Draining a ByteBite kitchen queue with :=',
                language: 'python',
                code: `queue = ["Order-1", "Order-2", "Order-3"]
while queue and (next_order := queue.pop(0)):
    print(f"Dispatching {next_order}")`,
                expectedOutput: `Dispatching Order-1
Dispatching Order-2
Dispatching Order-3`,
                explanation:
                  'Note: for high-throughput queues in production, prefer `collections.deque.popleft()` (O(1)) over `list.pop(0)` (O(n)).'
              }
            ]
          }
        ],
        exercise: {
          prompt: 'When does the `else:` block attached to a `for` loop execute?',
          options: [
            'Only when the loop iterates zero times',
            'Only when the loop exits via `break`',
            'Only when the loop finishes normally without hitting `break`',
            'After every single iteration of the loop'
          ],
          answer: 'Only when the loop finishes normally without hitting `break`',
          explanation:
            'A loop `else:` clause behaves like `nobreak:` — it runs if and only if no `break` interrupted the loop.'
        },
        toolbox: [
          'while loops with explicit bounds or exit conditions',
          'break to exit early, continue to skip an iteration',
          'for...else ("nobreak") search pattern',
          'Walrus operator := for stream-reading loops'
        ]
      }
    ]
  },
  {
    id: 'py3-ch3-structures',
    track: 'python',
    numberLabel: 'Lesson 3',
    title: 'Core Data Structures',
    tagline: 'Lists, mutability traps, O(1) sets, tuples, and hashable dictionaries.',
    summary:
      'Pick the right built-in container for every ByteBite workload: master list slicing and shallow vs. deep copying, unpack immutable tuples, deduplicate at O(1) speed with sets, and harness dicts, `defaultdict`, and `Counter`.',
    topics: [
      {
        id: 'py3-lists-mutability',
        title: 'Lists, Slicing, Aliasing & Shallow vs. Deep Copy',
        subtitle: 'Why copying a nested ByteBite cart with `.copy()` can still mutate the original',
        readTimeMinutes: 8,
        visualId: 'py-mutability',
        storyHook:
          'A customer hits "Duplicate Yesterday’s Order" in ByteBite and removes extra cheese from the new cart. Suddenly yesterday’s order history loses extra cheese too! That classic bug happens when two lists share the same inner dictionaries.',
        sections: [
          {
            heading: 'Lists Are Ordered, Mutable Sequences',
            body: [
              'A Python `list` stores object references in order, grows dynamically, and supports fast O(1) amortized `.append()` and `.pop()` at the tail. Mutating methods like `.append()`, `.extend()`, `.sort()`, and `.reverse()` modify the list in place and return **`None`** — never write `items = items.sort()` unless you want to overwrite your list with `None`!'
            ],
            callout: {
              type: 'watch-out',
              title: 'items.sort() Returns None — sorted(items) Returns a New List',
              text: 'Forgetting that `.sort()` mutates in place is one of the top beginner bugs in Python. Use `sorted(items)` whenever you need to preserve the original order.'
            },
            codeBlocks: [
              {
                title: 'Safe in-place vs. non-mutating list operations',
                language: 'python',
                code: `menu = ["Sushi", "Ramen", "Gyoza"]
menu.append("Miso Soup")
alphabetical = sorted(menu)
print("Original:", menu)
print("Sorted:  ", alphabetical)

# Last two items using slicing
print("Tail 2:  ", menu[-2:])`,
                expectedOutput: `Original: ['Sushi', 'Ramen', 'Gyoza', 'Miso Soup']
Sorted:   ['Gyoza', 'Miso Soup', 'Ramen', 'Sushi']
Tail 2:   ['Gyoza', 'Miso Soup']`,
                explanation:
                  '`sorted(menu)` leaves `menu` intact and returns a new list with the items in alphabetical order.'
              }
            ]
          },
          {
            heading: 'Aliasing vs. Shallow Copy vs. Deep Copy',
            body: [
              'Assigning `cart_b = cart_a` creates an **alias**: both names point to the exact same outer list. Calling `cart_a.copy()` (or `cart_a[:]`) creates a **shallow copy**: a new outer list, yet every nested dict or sublist inside is still shared! Only `copy.deepcopy(cart_a)` recursively clones nested mutable objects so edits to the copy stay 100% isolated.'
            ],
            tablePreview: {
              title: 'Comparing Copy Strategies on Nested Order Lists',
              columns: ['Technique', 'New Outer List?', 'New Inner Dicts?', 'Best When'],
              rows: [
                ['b = a', 'No (alias)', 'No', 'You intentionally share state'],
                ['b = a.copy() / a[:]', 'Yes', 'No (shared refs)', 'Flat list of ints/strings'],
                ['b = copy.deepcopy(a)', 'Yes', 'Yes (cloned)', 'Nested carts, JSON trees, configs']
              ]
            },
            codeBlocks: [
              {
                title: 'Watching shallow copy leak vs. deepcopy isolate',
                language: 'python',
                code: `import copy

original = [{"item": "Pizza", "extra_cheese": True}]
shallow = original.copy()
deep = copy.deepcopy(original)

shallow[0]["extra_cheese"] = False
print("Original after shallow edit:", original)
print("Deep copy stays untouched:  ", deep)`,
                expectedOutput: `Original after shallow edit: [{'item': 'Pizza', 'extra_cheese': False}]
Deep copy stays untouched:   [{'item': 'Pizza', 'extra_cheese': True}]`,
                explanation:
                  'Modifying the nested dict through `shallow` mutated `original` too, whereas `deep` remained completely independent.'
              }
            ]
          },
          {
            heading: 'Slicing & List Multiplication Gotcha',
            body: [
              'Never build a 2D grid with `grid = [[0] * 3] * 3`: Python repeats references to the exact same inner row, so setting `grid[0][0] = 9` updates column 0 in every single row. Use a list comprehension instead: `[[0] * 3 for _ in range(3)]`.'
            ],
            codeBlocks: [
              {
                title: 'The list-multiplication reference trap',
                language: 'python',
                code: `bad_grid = [[0] * 2] * 3
bad_grid[0][0] = 9
print("Bad grid: ", bad_grid)

good_grid = [[0] * 2 for _ in range(3)]
good_grid[0][0] = 9
print("Good grid:", good_grid)`,
                expectedOutput: `Bad grid:  [[9, 0], [9, 0], [9, 0]]
Good grid: [[9, 0], [0, 0], [0, 0]]`,
                explanation:
                  'Each iteration of the list comprehension creates a distinct inner list object.'
              }
            ]
          }
        ],
        exercise: {
          prompt:
            'If `a = [[1, 2], [3, 4]]` and `b = a.copy()`, what happens to `a` after running `b[0].append(99)`?',
          options: [
            'Nothing — `.copy()` isolates all nested lists',
            '`a` becomes `[[1, 2, 99], [3, 4]]` because `.copy()` is shallow',
            'Raises a TypeError',
            '`a` becomes `[[1, 2], [3, 4], 99]`'
          ],
          answer: '`a` becomes `[[1, 2, 99], [3, 4]]` because `.copy()` is shallow',
          explanation:
            'A shallow copy duplicates only the outer list; both `a[0]` and `b[0]` still reference the same inner list.'
        },
        toolbox: [
          'list.sort() in-place (returns None) vs sorted()',
          'Aliasing (=) vs shallow (.copy() / [:]) vs deepcopy()',
          'Safe 2D grids via comprehension, not [[0]*n]*m',
          'Negative slicing [-2:] and step [::2]'
        ]
      },
      {
        id: 'py3-tuples-sets',
        title: 'Tuples, Unpacking & O(1) Set Operations',
        subtitle: 'Locking coordinates into immutable records and finding overlaps in microseconds',
        readTimeMinutes: 7,
        storyHook:
          'Checking whether a customer’s allergen is inside a 50,000-item list scans element by element (O(n)). Switching to a Python `set` turns that lookup into a constant-time O(1) hash jump.',
        sections: [
          {
            heading: 'Tuples: Immutable Records & Star Unpacking',
            body: [
              'Tuples look like lists with parentheses, yet they cannot be appended to or reassigned. Use tuples for fixed-structure records like GPS coordinates `(12.9716, 77.5946)` or returning multiple values from a function. Remember the single-element trailing comma trap: `(42)` is just the integer `42`, whereas `(42,)` is a 1-tuple. Star unpacking (`first, *middle, last = row`) grabs variable-length tails effortlessly.'
            ],
            codeBlocks: [
              {
                title: 'Tuple packing, single-item comma, and star unpacking',
                language: 'python',
                code: `coords = (12.9716, 77.5946)
lat, lon = coords
print(f"Drop-off at {lat}, {lon}")

single_val = (42)
single_tuple = (42,)
print(type(single_val), type(single_tuple))

order_id, *items, status = ("ORD-77", "Taco", "Salsa", "Drink", "delivered")
print(order_id, items, status)`,
                expectedOutput: `Drop-off at 12.9716, 77.5946
<class 'int'> <class 'tuple'>
ORD-77 ['Taco', 'Salsa', 'Drink'] delivered`,
                explanation:
                  'Starred unpacking always collects zero or more middle elements into a `list`.'
              }
            ]
          },
          {
            heading: 'Sets: Deduplication & Fast Membership',
            body: [
              'A `set` stores unique, hashable items with average O(1) lookup (`x in blocked_users`). Notice that `{}` creates an empty **dict**, never an empty set — always write `set()` for an empty set. Sets also mirror mathematical set algebra with ultra-readable operators: union (`|`), intersection (`&`), difference (`-`), and symmetric difference (`^`).'
            ],
            tablePreview: {
              title: 'Set Algebra for ByteBite Menu & Allergen Checks',
              columns: ['Operator', 'Method', 'Meaning'],
              rows: [
                ['a | b', 'a.union(b)', 'Items in either set'],
                ['a & b', 'a.intersection(b)', 'Items in both sets (e.g., allergen hit!)'],
                ['a - b', 'a.difference(b)', 'In a, not in b'],
                ['a ^ b', 'a.symmetric_difference(b)', 'In exactly one set']
              ]
            },
            codeBlocks: [
              {
                title: 'Instant allergen intersection and cuisine deduplication',
                language: 'python',
                code: `dish_allergens = {"gluten", "dairy", "sesame"}
user_allergies = {"peanuts", "dairy"}

hits = dish_allergens & user_allergies
safe_extras = user_allergies - dish_allergens
print("Allergen conflict:", hits)
print("Not in dish:      ", safe_extras)`,
                expectedOutput: `Allergen conflict: {'dairy'}
Not in dish:       {'peanuts'}`,
                explanation:
                  'Hash-based intersection runs in O(min(len(a), len(b))) time instead of nested loops.'
              }
            ]
          },
          {
            heading: 'Preserving Order While Deduplicating',
            body: [
              'Converting a list to `set(items)` drops duplicates fast, yet loses original order. When order matters (like preserving the first time each cuisine appears in a user’s feed), use `list(dict.fromkeys(items))` — since Python 3.7+, dictionaries strictly preserve insertion order!'
            ],
            callout: {
              type: 'brain-tip',
              title: 'dict.fromkeys() Deduplicates in Order',
              text: '`list(dict.fromkeys(["Thai", "Indian", "Thai", "Pizza"]))` gives `["Thai", "Indian", "Pizza"]` in O(n) time without writing a helper loop.'
            }
          }
        ],
        exercise: {
          prompt: 'How do you create an empty set in Python?',
          options: ['{}', 'set()', '[]', 'tuple()'],
          answer: 'set()',
          explanation:
            'Empty braces `{}` always create an empty dictionary in Python; `set()` is required for an empty set.'
        },
        toolbox: [
          'Immutable tuples & single-item trailing comma (x,)',
          'Star unpacking: head, *rest = seq',
          'set() for O(1) membership & |, &, -, ^ algebra',
          'list(dict.fromkeys(seq)) for ordered deduplication'
        ]
      },
      {
        id: 'py3-dicts-hash',
        title: 'Dicts, defaultdict, Counter & Hashability',
        subtitle: 'Building fast lookup tables and understanding why lists cannot be dict keys',
        readTimeMinutes: 8,
        storyHook:
          'Every time ByteBite tallies orders by restaurant, sums revenue by zip code, or merges config overrides, a hash table (`dict`) is doing the heavy lifting in average O(1) time.',
        sections: [
          {
            heading: 'Safe Lookups, Iteration & Dict Merging',
            body: [
              'Indexing a missing key with `order["note"]` raises a `KeyError`. When a key is optional, use `order.get("note", "")` to return a fallback cleanly. Iterate over both keys and values with `.items()` instead of repeatedly indexing `d[k]`. In Python 3.9+, merge dictionaries cleanly with the union operator `merged = defaults | overrides` (where the right-hand dict wins on conflicts).'
            ],
            codeBlocks: [
              {
                title: 'Safe .get(), .items(), and dict merge operator |',
                language: 'python',
                code: `defaults = {"currency": "USD", "tip_pct": 0.15, "contactless": True}
user_pref = {"tip_pct": 0.20}
effective = defaults | user_pref

print("note:", user_pref.get("note", "no special note"))
for key, val in effective.items():
    print(f"  {key}: {val}")`,
                expectedOutput: `note: no special note
  currency: USD
  tip_pct: 0.2
  contactless: True`,
                explanation:
                  'Using `|` returns a brand-new merged dict without mutating `defaults` or `user_pref`.'
              }
            ]
          },
          {
            heading: 'defaultdict & Counter From collections',
            body: [
              'Instead of writing awkward `if key not in groups: groups[key] = []` boilerplate, reach for `collections.defaultdict(list)` to auto-initialize missing buckets on first access. For counting frequencies — like top menu items sold today — `collections.Counter` does it in one line and exposes `.most_common(n)`.'
            ],
            codeBlocks: [
              {
                title: 'Grouping orders and finding top-selling dishes',
                language: 'python',
                code: `from collections import Counter, defaultdict

orders = [
    ("north", "Ramen"),
    ("south", "Taco"),
    ("north", "Ramen"),
    ("north", "Sushi"),
    ("south", "Taco"),
]

by_zone: dict[str, list[str]] = defaultdict(list)
counts = Counter()
for zone, dish in orders:
    by_zone[zone].append(dish)
    counts[dish] += 1

print("Zones:", dict(by_zone))
print("Top 2:", counts.most_common(2))`,
                expectedOutput: `Zones: {'north': ['Ramen', 'Ramen', 'Sushi'], 'south': ['Taco', 'Taco']}
Top 2: [('Ramen', 2), ('Taco', 2)]`,
                explanation:
                  '`defaultdict(list)` removes manual initialization checks, while `Counter.most_common(2)` ranks frequencies cleanly.'
              }
            ]
          },
          {
            heading: 'The Hashability Rule',
            body: [
              'Dictionary keys and set elements must be **hashable**: their hash value must never change during their lifetime, and equal objects must share the same hash. Immutable types (`int`, `float`, `str`, `tuple` of hashables, `frozenset`) are hashable; mutable types (`list`, `dict`, `set`) are **not** and raise `TypeError: unhashable type` if used as keys. That is why a GPS pair must be stored as a tuple key `cache[(12.97, 77.59)]`, never a list key `cache[[12.97, 77.59]]`.'
            ],
            callout: {
              type: 'watch-out',
              title: 'Tuples Containing Lists Are NOT Hashable',
              text: '`hash((1, [2, 3]))` raises `TypeError` because the inner list can mutate. Every nested element inside a tuple key must itself be hashable.'
            }
          }
        ],
        exercise: {
          prompt: 'Which of the following can be used as a Python dictionary key?',
          options: [
            '["north", 94107]',
            '("north", 94107)',
            '{"zone": "north"}',
            '("north", [94107])'
          ],
          answer: '("north", 94107)',
          explanation:
            'Only immutable, recursively hashable objects can be dictionary keys. A tuple of a `str` and an `int` is hashable.'
        },
        toolbox: [
          'dict.get(key, default) and dict.items()',
          'Merge dicts with d1 | d2 (Python 3.9+)',
          'collections.defaultdict(list) & Counter.most_common()',
          'Hashability: immutable keys only (no list/dict/set)'
        ]
      }
    ]
  },
  {
    id: 'py3-ch4-functions',
    track: 'python',
    numberLabel: 'Lesson 4',
    title: 'Functions, Scope & Type Hints',
    tagline: 'Defeating the mutable default trap, mastering LEGB scope, and typing ByteBite APIs cleanly.',
    summary:
      'Build clean, predictable functions with `*args`/`**kwargs` and safe defaults, trace variable resolution across Local/Enclosing/Global/Built-in scopes, craft closures and lambdas, and add Python 3.12 type hints checked by `mypy` and Ruff.',
    topics: [
      {
        id: 'py3-def-args-mutable',
        title: 'def, *args/**kwargs & the Mutable Default Trap',
        subtitle: 'Why `def add_item(item, cart=[])` silently leaks one customer’s pizza into the next order',
        readTimeMinutes: 8,
        storyHook:
          'This is Python’s most notorious production bug: two completely different ByteBite customers place separate orders, yet the second customer’s receipt mysteriously includes the first customer’s Garlic Bread. The culprit is a single `=[]` in the function signature.',
        sections: [
          {
            heading: 'Positional, Keyword & Variadic Arguments',
            body: [
              'Python functions accept positional arguments, keyword arguments with defaults, arbitrary positional args (`*args`, collected as a `tuple`), and arbitrary keyword args (`**kwargs`, collected as a `dict`). Using a bare `*` in a signature forces callers to pass everything after it as explicit keyword arguments — a great habit for boolean flags like `charge_order(amount, *, dry_run=False)` so callers never mix up positional values.'
            ],
            codeBlocks: [
              {
                title: 'Keyword-only flags plus *args and **kwargs',
                language: 'python',
                code: `def create_order(customer: str, *items: str, rush: bool = False, **meta: str) -> dict:
    return {
        "customer": customer,
        "items": list(items),
        "rush": rush,
        "meta": meta,
    }

order = create_order("Maya", "Ramen", "Gyoza", rush=True, gate_code="4410")
print(order)`,
                expectedOutput: `{'customer': 'Maya', 'items': ['Ramen', 'Gyoza'], 'rush': True, 'meta': {'gate_code': '4410'}}`,
                explanation:
                  '`*items` packs extra positional arguments into a tuple, while `**meta` packs extra keyword arguments into a dict.'
              }
            ]
          },
          {
            heading: 'The Famous Mutable Default Argument Trap',
            body: [
              'Default argument expressions are evaluated **once at function definition time**, not each time the function is called. If you write `def add_item(item, cart=[]):`, Python creates one single list when `def` runs and reuses that exact same list on every subsequent call! Always default to `None` and allocate a fresh container inside the function body.'
            ],
            callout: {
              type: 'watch-out',
              title: 'Never Use [] or {} as a Default Parameter Value',
              text: 'Always write `cart: list[str] | None = None` and then `if cart is None: cart = []` inside the function. Every call gets a clean, isolated list.'
            },
            codeBlocks: [
              {
                title: 'Broken mutable default vs. the safe None sentinel',
                language: 'python',
                code: `def add_bad(item, cart=[]):
    cart.append(item)
    return cart

print("Bad 1:", add_bad("Pizza"))
print("Bad 2:", add_bad("Salad"))  # Leaks Pizza!

def add_safe(item, cart=None):
    if cart is None:
        cart = []
    cart.append(item)
    return cart

print("Safe 1:", add_safe("Pizza"))
print("Safe 2:", add_safe("Salad"))`,
                expectedOutput: `Bad 1: ['Pizza']
Bad 2: ['Pizza', 'Salad']
Safe 1: ['Pizza']
Safe 2: ['Salad']`,
                explanation:
                  'Using `None` as the sentinel guarantees a brand-new list is created each time the caller omits `cart`.'
              }
            ]
          },
          {
            heading: 'Unpacking Arguments at Call Sites',
            body: [
              'The same `*` and `**` operators work in reverse when calling a function: `apply_promo(*args_tuple)` unpacks positional values, and `build_receipt(**payload_dict)` unpacks dictionary keys as keyword arguments. This makes forwarding configuration dicts between ByteBite microservices effortless.'
            ],
            tablePreview: {
              title: 'Parameter Order Rules in Python',
              columns: ['Slot', 'Syntax', 'Example'],
              rows: [
                ['1. Positional-only', 'a, /', 'def log(msg, /):'],
                ['2. Standard', 'a, b=1', 'def tip(total, pct=0.15):'],
                ['3. Var-positional', '*args', 'def add_all(*items):'],
                ['4. Keyword-only', '*, flag=False', 'def bill(x, *, dry_run=False):'],
                ['5. Var-keyword', '**kwargs', 'def tag(**labels):']
              ]
            }
          }
        ],
        exercise: {
          prompt: 'When does Python evaluate the default value in `def fn(items=[]):`?',
          options: [
            'Every time `fn()` is called with no argument',
            'Once when the `def` statement is executed',
            'Only the first time `fn()` is called',
            'During garbage collection'
          ],
          answer: 'Once when the `def` statement is executed',
          explanation:
            'Because default values are bound once at definition time, a mutable default like `[]` is shared across every call that omits it.'
        },
        toolbox: [
          'def fn(a, *args, kw_only=False, **kwargs)',
          'Use None sentinel instead of [] or {} defaults',
          'Unpack at call site with *seq and **mapping',
          'Return early with guard clauses for flat logic'
        ]
      },
      {
        id: 'py3-legb-closures-lambda',
        title: 'LEGB Scope, Closures & lambda Functions',
        subtitle: 'Tracing exactly where Python looks up every variable name',
        readTimeMinutes: 8,
        visualId: 'py-legb',
        storyHook:
          'You read a global tax rate inside a function and it works fine. You try to increment it inside the same function and Python explodes with `UnboundLocalError`. Understanding LEGB turns that surprise into instant clarity.',
        sections: [
          {
            heading: 'The LEGB Lookup Order',
            body: [
              'Whenever Python reads a variable name, it searches four scopes strictly in order: **L**ocal (inside the current function), **E**nclosing (any outer nested function), **G**lobal (module top level), and **B**uilt-in (names like `len`, `sum`, `ValueError`). First match wins. If Python sees an assignment (`x = ...`) anywhere inside a function body, it marks `x` as local for the **entire** function unless declared `global` or `nonlocal`.'
            ],
            callout: {
              type: 'brain-tip',
              title: 'Avoid global — Return Values Instead',
              text: 'Mutating module-level globals makes functions hard to test and unsafe under concurrency. Prefer passing inputs as parameters and returning new values; reserve `nonlocal` for tiny stateful closures or decorators.'
            },
            codeBlocks: [
              {
                title: 'Closures remembering state with nonlocal',
                language: 'python',
                code: `def make_discount_engine(rate: float):
    applied_count = 0

    def apply(amount: float) -> float:
        nonlocal applied_count
        applied_count += 1
        return round(amount * (1 - rate), 2)

    def stats() -> int:
        return applied_count

    return apply, stats

apply_vip, vip_count = make_discount_engine(0.20)
print(apply_vip(50.0), apply_vip(25.0), "uses:", vip_count())`,
                expectedOutput: `40.0 20.0 uses: 2`,
                explanation:
                  'Both inner functions close over `rate` and `applied_count`; `nonlocal` lets `apply` update the enclosing counter cleanly.'
              }
            ]
          },
          {
            heading: 'Why Closures Capture Variables, Not Values',
            body: [
              'In a loop creating lambdas (`[lambda x: x + i for i in range(3)]`), every lambda looks up `i` **when it is called**, not when it was created — so all three return `x + 2`! Fix this late-binding trap by capturing the current value as a default argument: `lambda x, i=i: x + i`.'
            ],
            callout: {
              type: 'watch-out',
              title: 'Late Binding in Loop Closures',
              text: 'If you build callbacks in a `for` loop, bind loop variables early using a default parameter (`i=i`) or `functools.partial`.'
            },
            codeBlocks: [
              {
                title: 'Fixing late binding in lambda callbacks',
                language: 'python',
                code: `bad_adders = [lambda x: x + i for i in range(3)]
good_adders = [lambda x, i=i: x + i for i in range(3)]

print("Bad: ", [f(10) for f in bad_adders])
print("Good:", [f(10) for f in good_adders])`,
                expectedOutput: `Bad:  [12, 12, 12]
Good: [10, 11, 12]`,
                explanation:
                  'Default parameter `i=i` freezes each iteration’s value at creation time.'
              }
            ]
          },
          {
            heading: 'Using lambda Cleanly',
            body: [
              'A `lambda` is a tiny single-expression anonymous function: `lambda order: order["total"]`. It shines as a short `key=` argument to `sorted()`, `min()`, or `max()`. If the logic needs a second line, an `if/elif`, or a docstring, give it a real `def` name instead — PEP 8 discourages assigning lambdas directly to variables like `f = lambda x: x * 2`.'
            ]
          }
        ],
        exercise: {
          prompt: 'In what order does Python search scopes when resolving a variable name?',
          options: [
            'Global -> Local -> Enclosing -> Built-in',
            'Local -> Enclosing -> Global -> Built-in',
            'Built-in -> Global -> Enclosing -> Local',
            'Local -> Global -> Built-in -> Enclosing'
          ],
          answer: 'Local -> Enclosing -> Global -> Built-in',
          explanation:
            'Python strictly follows LEGB: Local first, then Enclosing functions, then module Global, then Built-ins.'
        },
        toolbox: [
          'LEGB: Local, Enclosing, Global, Built-in',
          'nonlocal for updating enclosing closure state',
          'Capture loop vars early with i=i',
          'lambda for short one-expression sort keys'
        ]
      },
      {
        id: 'py3-type-hints-docstrings',
        title: 'Type Hints, Docstrings, mypy & Ruff Basics',
        subtitle: 'Catching type mismatches before ByteBite ships to production',
        readTimeMinutes: 7,
        storyHook:
          'Python still runs dynamically at runtime, yet modern Python 3.12 teams annotate function signatures with `list[str]` and `str | None` so editors, `mypy`, and AI tools catch broken calls *before* a single test even runs.',
        sections: [
          {
            heading: 'Modern Python 3.12 Type Syntax',
            body: [
              'Gone are the old days of importing `List`, `Dict`, and `Optional` from `typing`. Since Python 3.9/3.10, use built-in generics directly (`list[str]`, `dict[str, float]`) and the pipe union operator (`str | None` instead of `Optional[str]`). Type hints do not slow down runtime execution or enforce checks by themselves — they power IDE autocomplete and static type checkers like `mypy` or `pyright`.'
            ],
            codeBlocks: [
              {
                title: 'Cleanly typed ByteBite helper with docstring',
                language: 'python',
                code: `def calc_loyalty_points(
    subtotal: float,
    *,
    tier: str = "standard",
    promo_bonus: int | None = None,
) -> int:
    """Calculate ByteBite loyalty points earned for an order.

    Args:
        subtotal: Order subtotal before tax.
        tier: Customer tier ("standard" or "vip").
        promo_bonus: Optional flat bonus points from a coupon.

    Returns:
        Whole loyalty points awarded.
    """
    multiplier = 2 if tier == "vip" else 1
    return int(subtotal) * multiplier + (promo_bonus or 0)

print(calc_loyalty_points(42.90, tier="vip", promo_bonus=15))`,
                expectedOutput: `99`,
                explanation:
                  'Notice how `str`, `int | None`, and `-> int` document the contract while Google-style docstrings explain edge behavior.'
              }
            ]
          },
          {
            heading: 'Type Aliases & Static Checking With mypy and Ruff',
            body: [
              'Python 3.12 introduced the crisp `type` statement for type aliases (e.g., `type OrderId = int`). Pair your codebase with **Ruff** (an ultra-fast Rust-based linter and formatter replacing flake8/black/isort) and **mypy** (static type checker). Running both in CI catches typos, unused imports, mutable defaults, and mismatched `None` checks in milliseconds.'
            ],
            codeBlocks: [
              {
                title: 'Running Ruff and mypy from the terminal',
                language: 'bash',
                code: `ruff check src/
ruff format --check src/
mypy --strict src/orders.py`,
                expectedOutput: `All checks passed!
12 files already formatted
Success: no issues found in 1 source file`,
                explanation:
                  '`ruff` enforces style and bug rules while `mypy --strict` verifies every function has accurate type annotations.'
              }
            ]
          },
          {
            heading: 'Remember: Hints Are Documentation + Static Safety',
            body: [
              'At runtime Python ignores type annotations, so calling `calc_loyalty_points("not-a-number")` will still execute until `int("not-a-number")` raises a `ValueError`. When validating untrusted external JSON from ByteBite clients, pair type hints with runtime validators like **Pydantic**.'
            ],
            callout: {
              type: 'watch-out',
              title: 'Type Hints Do Not Validate External Input at Runtime',
              text: 'Use `mypy` to verify your own code calls itself correctly, and use Pydantic or explicit checks to validate incoming HTTP/CSV payloads.'
            }
          }
        ],
        exercise: {
          prompt: 'In modern Python 3.12, how do you annotate a parameter that accepts either a string or `None`?',
          options: [
            'str | None',
            'str && None',
            'nullable[str]',
            'str?'
          ],
          answer: 'str | None',
          explanation:
            'Python 3.10+ supports the concise union syntax `str | None`, replacing the older `typing.Optional[str]`.'
        },
        toolbox: [
          'Built-in generics: list[str], dict[str, int]',
          'Union syntax: str | None (Python 3.10+)',
          'Python 3.12 type aliases: type OrderId = int',
          'ruff check / ruff format + mypy --strict'
        ]
      }
    ]
  },
  {
    id: 'py3-ch5-comprehensions',
    track: 'python',
    numberLabel: 'Lesson 5',
    title: 'Comprehensions & Generators',
    tagline: 'Transforming orders in one readable line and streaming gigabytes on constant RAM.',
    summary:
      'Replace verbose accumulator loops with list, dict, and set comprehensions, build lazy `yield` generators that never blow up memory on huge logs, and master `any()`, `all()`, `sorted(..., key=)`, and `functools`.',
    topics: [
      {
        id: 'py3-list-dict-set-comp',
        title: 'List, Dict & Set Comprehensions',
        subtitle: 'Declarative data transforms — and knowing when to go back to a regular loop',
        readTimeMinutes: 7,
        storyHook:
          'A clean comprehension reads like English: "give me the uppercased dish name for every dish under $15." It also runs faster than calling `.append()` repeatedly in a Python loop.',
        sections: [
          {
            heading: 'One Pattern, Three Containers',
            body: [
              'Comprehensions share a single structure: `[expr for item in iterable if condition]`. Swap square brackets `[]` for curly braces `{k: v ...}` to build a dictionary, or `{expr ...}` to build a deduplicated set. Use them for straightforward map + filter transforms.'
            ],
            codeBlocks: [
              {
                title: 'Filtering and reshaping ByteBite menu data',
                language: 'python',
                code: `menu = [
    {"name": "tacos", "price": 9.5, "cuisine": "Mexican"},
    {"name": "steak", "price": 28.0, "cuisine": "Grill"},
    {"name": "ramen", "price": 13.0, "cuisine": "Japanese"},
    {"name": "burrito", "price": 11.0, "cuisine": "Mexican"},
]

budget_names = [m["name"].title() for m in menu if m["price"] <= 15]
price_lookup = {m["name"]: m["price"] for m in menu}
cuisines = {m["cuisine"] for m in menu}

print("Budget:", budget_names)
print("Lookup:", price_lookup)
print("Cuisines:", sorted(cuisines))`,
                expectedOutput: `Budget: ['Tacos', 'Ramen', 'Burrito']
Lookup: {'tacos': 9.5, 'steak': 28.0, 'ramen': 13.0, 'burrito': 11.0}
Cuisines: ['Grill', 'Japanese', 'Mexican']`,
                explanation:
                  'List, dict, and set comprehensions each eliminate boilerplate container setup and `.append()`/`.add()` calls.'
              }
            ]
          },
          {
            heading: 'Conditional Expressions Inside vs. Filter After',
            body: [
              'A trailing `if` (`[x for x in seq if x > 0]`) **filters** items out. A ternary `if/else` before `for` (`["VIP" if x >= 50 else "Std" for x in totals]`) **transforms** every single item without dropping any.'
            ],
            codeBlocks: [
              {
                title: 'Tagging every order with a ternary comprehension',
                language: 'python',
                code: `totals = [18, 65, 42, 120]
tiers = ["VIP" if t >= 50 else "Standard" for t in totals]
print(tiers)`,
                expectedOutput: `['Standard', 'VIP', 'Standard', 'VIP']`,
                explanation:
                  'Every order stays in the output list; only its label changes.'
              }
            ]
          },
          {
            heading: 'Readability Limits: Do Not Write Golfed Monster Lines',
            body: [
              'If a comprehension spans three nested `for` loops, calls mutating functions like `print()`, or takes more than two lines to decode, stop and write a normal `for` loop. Comprehensions are for **building new collections cleanly**, never for side effects.'
            ],
            callout: {
              type: 'watch-out',
              title: 'Never Use a List Comprehension Solely for Side Effects',
              text: 'Writing `[send_email(u) for u in users]` wastes memory allocating a list of `None`s just to loop. Use a plain `for u in users: send_email(u)`!'
            }
          }
        ],
        exercise: {
          prompt: 'Which comprehension produces a **set** of unique cuisines from a list of menu dicts?',
          options: [
            '[m["cuisine"] for m in menu]',
            '{m["cuisine"] for m in menu}',
            '{m["cuisine"]: m["price"] for m in menu}',
            '(m["cuisine"] for m in menu)'
          ],
          answer: '{m["cuisine"] for m in menu}',
          explanation:
            'Curly braces without a `key: value` colon create a set comprehension, automatically deduplicating values.'
        },
        toolbox: [
          'List [x for x in seq if cond]',
          'Dict {k: v for k, v in pairs}',
          'Set {x for x in seq} for unique values',
          'Never nest 3+ levels or abuse for side effects'
        ]
      },
      {
        id: 'py3-generators-yield',
        title: 'Iterators, yield Generators & Lazy Evaluation',
        subtitle: 'Processing a 12 GB ByteBite order log using only a few kilobytes of RAM',
        readTimeMinutes: 8,
        storyHook:
          'Loading 20 million historical order rows into a Python `list` crashes your worker with `MemoryError` (OOM). Turning that function into a `yield` generator streams one order at a time on practically zero RAM.',
        sections: [
          {
            heading: 'How yield Pauses and Resumes Execution',
            body: [
              'A function containing `yield` returns a **generator object** instead of computing everything upfront. Each call to `next(gen)` (or each step of a `for` loop) runs the function until the next `yield`, hands back that single value, and freezes all local variables right where they stand until the next value is requested.'
            ],
            codeBlocks: [
              {
                title: 'Streaming ByteBite orders lazily with yield',
                language: 'python',
                code: `def high_value_orders(orders, threshold: float):
    for order in orders:
        if order["total"] >= threshold:
            yield f"{order['id']}: {order['total']:.2f}"

sample = [
    {"id": "O1", "total": 14.0},
    {"id": "O2", "total": 85.0},
    {"id": "O3", "total": 22.0},
    {"id": "O4", "total": 110.0},
]

gen = high_value_orders(sample, 50.0)
print("First match:", next(gen))
print("Remaining:  ", list(gen))`,
                expectedOutput: `First match: O2: 85.00
Remaining:   ['O4: 110.00']`,
                explanation:
                  'Notice how `next(gen)` yields only `"O2: 85.00"` without even inspecting `"O3"` or `"O4"` yet!'
              }
            ]
          },
          {
            heading: 'Generator Expressions: Zero-Allocation Pipelines',
            body: [
              'Swap square brackets for parentheses in a comprehension and you get a **generator expression**: `(o["total"] for o in orders)`. Pass it directly into `sum()`, `max()`, `any()`, or `all()` without allocating a temporary intermediate list.'
            ],
            tablePreview: {
              title: 'List Comprehension vs. Generator Expression (10M Rows)',
              columns: ['Feature', 'List [x for x in ...]', 'Generator (x for x in ...)'],
              rows: [
                ['Memory usage', '~800 MB+ (stores all items)', '~200 bytes (constant O(1))'],
                ['Reusable?', 'Yes, iterate many times', 'No, exhausted after one pass'],
                ['Indexing / len()', 'Supported', 'Not supported'],
                ['Best for', 'Small data, random access', 'Large files, ETL pipelines, sum/any']
              ]
            }
          },
          {
            heading: 'Generators Are Single-Use Iterators',
            body: [
              'Once a generator is exhausted, looping over it a second time yields **nothing** — silently! If you need to iterate over the same results twice, materialize a `list` (when small) or call the generator function again to get a fresh iterator.'
            ],
            callout: {
              type: 'watch-out',
              title: 'Exhausted Generators Do Not Rewind',
              text: 'If you run `total = sum(gen)` and then `count = len(list(gen))`, `count` will always be `0`! Compute both in a single pass or re-create the generator.'
            }
          }
        ],
        exercise: {
          prompt: 'Why does `(x * 2 for x in range(10_000_000))` use almost no memory compared to `[x * 2 for x in range(10_000_000)]`?',
          options: [
            'It compresses the numbers with gzip',
            'It computes one value lazily on demand instead of storing all 10 million in RAM',
            'It writes the list automatically to /tmp',
            'Python discards duplicate integers'
          ],
          answer: 'It computes one value lazily on demand instead of storing all 10 million in RAM',
          explanation:
            'Generator expressions yield values one at a time, keeping memory usage constant regardless of stream length.'
        },
        toolbox: [
          'yield functions for lazy streaming ETL',
          'Generator expressions inside sum(), any(), all()',
          'next(gen, default) to pull one item safely',
          'Remember: generators are single-pass'
        ]
      },
      {
        id: 'py3-map-filter-functools',
        title: 'any(), all(), sorted(key=), map/filter & functools',
        subtitle: 'Composing concise functional helpers for ByteBite analytics',
        readTimeMinutes: 7,
        storyHook:
          'Need to check whether *every* item in a cart is in stock, or *any* item contains peanuts, and then rank restaurants by rating descending and ETA ascending? Python’s built-in higher-order tools solve each in one crystal-clear line.',
        sections: [
          {
            heading: 'Short-Circuit Checks With any() & all()',
            body: [
              'Both `any(iterable)` and `all(iterable)` stop scanning the instant the answer is known! `any()` returns `True` on the very first truthy item, while `all()` returns `False` on the very first falsy item. Always feed them a generator expression so you never waste time scanning the rest of a huge list.'
            ],
            codeBlocks: [
              {
                title: 'Fast cart validation with any() and all()',
                language: 'python',
                code: `cart = [
    {"name": "Noodles", "in_stock": True, "spicy": True},
    {"name": "Soup", "in_stock": True, "spicy": False},
    {"name": "Tea", "in_stock": False, "spicy": False},
]

all_ready = all(item["in_stock"] for item in cart)
has_spicy = any(item["spicy"] for item in cart)
print("all_ready:", all_ready, "| has_spicy:", has_spicy)`,
                expectedOutput: `all_ready: False | has_spicy: True`,
                explanation:
                  'Both built-ins short-circuit cleanly with generator expressions.'
              }
            ]
          },
          {
            heading: 'Multi-Field Sorting With sorted(..., key=)',
            body: [
              'Python’s Timsort is guaranteed **stable** and accepts a `key=` function returning a tuple for tie-breaking. To sort restaurants by rating **descending** and delivery ETA **ascending**, negate the numeric rating: `key=lambda r: (-r["rating"], r["eta"])`.'
            ],
            codeBlocks: [
              {
                title: 'Ranking ByteBite restaurants by rating desc, then ETA asc',
                language: 'python',
                code: `spots = [
    {"name": "Taco Lab", "rating": 4.7, "eta": 25},
    {"name": "Wok Box", "rating": 4.9, "eta": 30},
    {"name": "Naan Hub", "rating": 4.9, "eta": 18},
]

ranked = sorted(spots, key=lambda r: (-r["rating"], r["eta"]))
print([r["name"] for r in ranked])`,
                expectedOutput: `['Naan Hub', 'Wok Box', 'Taco Lab']`,
                explanation:
                  '`Naan Hub` beats `Wok Box` on the tie-breaker ETA (18 vs 30) while both sit above `Taco Lab` (4.7).'
              }
            ]
          },
          {
            heading: 'map, filter & functools.partial / reduce',
            body: [
              'While comprehensions are generally more Pythonic than `map()`/`filter()`, `map(str.strip, names)` is super clean when passing an existing function directly. From `functools`, `partial(fn, fixed_arg=...)` pre-fills arguments to create specialized functions, and `reduce()` folds a sequence into one value (though `sum()`, `math.prod()`, and explicit loops are usually clearer).'
            ],
            callout: {
              type: 'brain-tip',
              title: 'Cache Expensive Pure Functions With @lru_cache',
              text: 'Also inside `functools`, `@lru_cache(maxsize=128)` memoizes pure lookup functions (like distance or tax zone calculations) in one decorator line.'
            },
            codeBlocks: [
              {
                title: 'Specializing a fee calculator with functools.partial',
                language: 'python',
                code: `from functools import partial

def apply_tax(amount: float, rate: float) -> float:
    return round(amount * (1 + rate), 2)

ca_tax = partial(apply_tax, rate=0.0825)
clean_names = list(map(str.strip, ["  Pizza ", " Sushi  "]))
print(ca_tax(20.0), clean_names)`,
                expectedOutput: `21.65 ['Pizza', 'Sushi']`,
                explanation:
                  '`partial` freezes `rate=0.0825`, giving a reusable single-argument `ca_tax()` function.'
              }
            ]
          }
        ],
        exercise: {
          prompt: 'How do you sort a list of dicts by `rating` descending and break ties by `eta` ascending?',
          options: [
            'sorted(spots, key=lambda r: (r["rating"], r["eta"]), reverse=True)',
            'sorted(spots, key=lambda r: (-r["rating"], r["eta"]))',
            'spots.sort(reverse="rating")',
            'sorted(spots, cmp=lambda a, b: a - b)'
          ],
          answer: 'sorted(spots, key=lambda r: (-r["rating"], r["eta"]))',
          explanation:
            'Using `reverse=True` would reverse `eta` too! Negating the numeric `rating` gives descending rating while keeping `eta` ascending.'
        },
        toolbox: [
          'any() and all() with short-circuit generator exprs',
          'sorted(seq, key=lambda r: (-r["score"], r["tie"]))',
          'map(existing_fn, seq) for clean transforms',
          'functools.partial & @lru_cache'
        ]
      }
    ]
  },
  {
    id: 'py3-ch6-files-errors',
    track: 'python',
    numberLabel: 'Lesson 6',
    title: 'Files, Serialization & Exceptions',
    tagline: 'Safe pathlib paths, UTF-8 JSON/CSV pipelines, and rock-solid error handling.',
    summary:
      'Replace fragile string path concatenation with `pathlib.Path`, guarantee closed handles with `with open(...)`, serialize UTF-8 JSON and CSV files cleanly, and design structured `try/except/else/finally` blocks with custom domain exceptions.',
    topics: [
      {
        id: 'py3-files-pathlib-with',
        title: 'pathlib.Path, with Context Managers & Streaming',
        subtitle: 'Cross-platform file handling that never leaks descriptors or blows up RAM',
        readTimeMinutes: 7,
        storyHook:
          'Hardcoding `"data\\\\orders\\\\today.csv"` breaks immediately on Linux Docker containers. Using `pathlib.Path` works seamlessly across Windows, macOS, and Linux, and `with open(...)` guarantees files close even when an exception fires.',
        sections: [
          {
            heading: 'Modern Paths With pathlib.Path',
            body: [
              'Prefer `pathlib.Path` over legacy `os.path.join`. The `/` operator joins path segments cleanly (`base / "exports" / "orders.csv"`), and handy properties expose `.name`, `.stem`, `.suffix`, and `.parent`. Methods like `.mkdir(parents=True, exist_ok=True)` and `.glob("*.csv")` remove dozens of lines of boilerplate.'
            ],
            codeBlocks: [
              {
                title: 'Inspecting and constructing paths safely with pathlib',
                language: 'python',
                code: `from pathlib import Path

export_dir = Path("data") / "2026" / "orders"
csv_path = export_dir / "daily_summary.csv"

print("Path:  ", csv_path.as_posix())
print("Stem:  ", csv_path.stem)
print("Suffix:", csv_path.suffix)
print("Parent:", csv_path.parent.as_posix())`,
                expectedOutput: `Path:   data/2026/orders/daily_summary.csv
Stem:   daily_summary
Suffix: .csv
Parent: data/2026/orders`,
                explanation:
                  '`.as_posix()` renders forward slashes consistently for logs and cloud S3 keys.'
              }
            ]
          },
          {
            heading: 'Always Use with open(..., encoding="utf-8")',
            body: [
              'A `with` statement wraps a context manager whose `__exit__()` closes the file automatically — even if parsing crashes halfway through. Always pass `encoding="utf-8"` explicitly because Windows defaults to `cp1252`, which chokes on restaurant names with accents or emojis.'
            ],
            callout: {
              type: 'watch-out',
              title: 'Always Specify encoding="utf-8"',
              text: 'Omitting `encoding=` works on Linux and silently crashes with `UnicodeDecodeError` when a teammate runs the exact same ByteBite script on Windows!'
            }
          },
          {
            heading: 'Streaming Large Files Line-by-Line',
            body: [
              'Calling `f.read()` loads the entire file into RAM at once. For multi-gigabyte logs, iterate directly over the file object (`for line in f:`): Python streams one line at a time in constant memory.'
            ],
            codeBlocks: [
              {
                title: 'Safe streaming line counter pattern',
                language: 'python',
                code: `from io import StringIO

fake_log = StringIO("OK order-1\\nERR timeout\\nOK order-2\\n")
error_lines = [line.strip() for line in fake_log if line.startswith("ERR")]
print("Errors found:", error_lines)`,
                expectedOutput: `Errors found: ['ERR timeout']`,
                explanation:
                  'In real scripts replace `StringIO(...)` with `with Path("app.log").open("r", encoding="utf-8") as f:` — the exact same streaming iteration works!'
              }
            ]
          }
        ],
        exercise: {
          prompt: 'Why should you always pass `encoding="utf-8"` to `open()` on text files?',
          options: [
            'UTF-8 skips blank lines automatically',
            'Default system encoding varies across OSes (e.g. cp1252 on Windows), causing UnicodeDecodeError',
            'Python 3.12 raises a SyntaxError without it',
            'It compresses files on disk'
          ],
          answer: 'Default system encoding varies across OSes (e.g. cp1252 on Windows), causing UnicodeDecodeError',
          explanation:
            'Explicit `encoding="utf-8"` makes file I/O predictable across Linux containers, macOS laptops, and Windows machines.'
        },
        toolbox: [
          'pathlib.Path with / operator and .mkdir(parents=True, exist_ok=True)',
          'with path.open("r", encoding="utf-8") as f:',
          'Stream line-by-line via `for line in f:`',
          'Avoid legacy os.path.join and bare open()'
        ]
      },
      {
        id: 'py3-json-csv',
        title: 'JSON & CSV Serialization (UTF-8 Clean)',
        subtitle: 'Round-tripping nested ByteBite payloads and spreadsheet exports reliably',
        readTimeMinutes: 7,
        storyHook:
          'Half of data engineering is moving structured payloads between APIs (JSON) and vendor reports (CSV). Master Python’s built-in `json` and `csv` modules and stop splitting CSV lines with `.split(",")` forever!',
        sections: [
          {
            heading: 'json.loads / dumps vs. load / dump',
            body: [
              'Remember the `s` suffix: `loads` / `dumps` operate on **s**trings, while `load` / `dump` read and write file objects directly. Pass `indent=2` when writing human-readable configs, and remember JSON only supports dicts, lists, strings, numbers, booleans, and `null` — use `default=str` to serialize `Decimal` or `datetime` objects gracefully when logging.'
            ],
            codeBlocks: [
              {
                title: 'Serializing and parsing a ByteBite order payload',
                language: 'python',
                code: `import json
from decimal import Decimal

payload = {"order_id": 501, "items": ["Pho", "Roll"], "total": Decimal("18.50")}
text = json.dumps(payload, indent=2, default=str)
parsed = json.loads(text)
print(text)
print("Parsed id:", parsed["order_id"])`,
                expectedOutput: `{
  "order_id": 501,
  "items": [
    "Pho",
    "Roll"
  ],
  "total": "18.50"
}
Parsed id: 501`,
                explanation:
                  'Passing `default=str` prevents `TypeError: Object of type Decimal is not JSON serializable`.'
              }
            ]
          },
          {
            heading: 'csv.DictReader & csv.DictWriter',
            body: [
              'Never parse CSV manually with `.split(",")` — quoted restaurant names like `"Pasta, Wine & Co."` will shatter your columns! `csv.DictReader` parses RFC 4180 quotes correctly and maps each row to a dictionary keyed by header name. When writing CSV files with `csv.DictWriter`, always open the file with **`newline=""`** so Python does not insert blank extra rows on Windows.'
            ],
            callout: {
              type: 'watch-out',
              title: 'Always Pass newline="" When Using csv Module',
              text: 'The `csv` module handles line endings internally. Forgetting `newline=""` in `open(..., "w", newline="", encoding="utf-8")` doubles every newline on Windows.'
            },
            codeBlocks: [
              {
                title: 'Parsing quoted CSV fields safely with DictReader',
                language: 'python',
                code: `import csv
from io import StringIO

raw_csv = """restaurant,city,revenue
"Pasta, Wine & Co.",Austin,420.50
Sushi Zen,Seattle,315.00
"""

reader = csv.DictReader(StringIO(raw_csv))
for row in reader:
    print(f"{row['restaurant']} ({row['city']}): {float(row['revenue']):.2f}")`,
                expectedOutput: `Pasta, Wine & Co. (Austin): 420.50
Sushi Zen (Seattle): 315.00`,
                explanation:
                  '`DictReader` keeps the comma inside `"Pasta, Wine & Co."` intact as part of the restaurant name.'
              }
            ]
          },
          {
            heading: 'JSON Lines (.jsonl) for Streaming Big Data',
            body: [
              'A huge JSON array `[...]` cannot be parsed until the entire file is read. Storing one self-contained JSON object per line (`.jsonl` / NDJSON) lets you stream millions of ByteBite events line-by-line with `json.loads(line)` on tiny memory.'
            ],
            tablePreview: {
              title: 'Picking the Right Text Format',
              columns: ['Format', 'Nested Data?', 'Streamable?', 'Best Use Case'],
              rows: [
                ['JSON', 'Yes', 'No (single root)', 'API payloads, small configs'],
                ['JSONL / NDJSON', 'Yes', 'Yes (line by line)', 'Event logs, ETL dumps'],
                ['CSV', 'No (flat)', 'Yes (row by row)', 'Spreadsheets, vendor exports']
              ]
            }
          }
        ],
        exercise: {
          prompt: 'Which `json` function parses a JSON **string** into a Python dict?',
          options: ['json.load()', 'json.loads()', 'json.dump()', 'json.dumps()'],
          answer: 'json.loads()',
          explanation:
            '`loads` stands for "load string". `load()` reads from a file-like object; `dumps()` serializes to a string.'
        },
        toolbox: [
          'json.loads / dumps (strings) & load / dump (files)',
          'default=str for Decimal / datetime JSON dumps',
          'csv.DictReader / DictWriter with newline=""',
          'JSONL (one JSON object per line) for streaming'
        ]
      },
      {
        id: 'py3-exceptions-try',
        title: 'Exceptions, try/except/else/finally & Custom Errors',
        subtitle: 'Failing loudly, catching specifically, and designing ByteBite domain exceptions',
        readTimeMinutes: 8,
        storyHook:
          'Writing a bare `except:` swallows everything — including `KeyboardInterrupt` and typos! Well-structured exception handling catches only the failures you can genuinely recover from and lets unexpected bugs surface with full tracebacks.',
        sections: [
          {
            heading: 'Full Anatomy: try / except / else / finally',
            body: [
              'Keep the `try:` block as tiny as possible so you only wrap the exact line that might fail. Catch specific exception types (`ValueError`, `KeyError`, `TimeoutError`). Put code that should run **only when no exception occurred** inside `else:`, and put guaranteed cleanup (closing sockets, releasing locks) inside `finally:`.'
            ],
            codeBlocks: [
              {
                title: 'Precise try / except / else / finally flow',
                language: 'python',
                code: `def parse_quantity(raw: str) -> int | None:
    try:
        qty = int(raw)
        if qty <= 0:
            raise ValueError("Quantity must be positive")
    except ValueError as err:
        print(f"Rejected '{raw}': {err}")
        return None
    else:
        print(f"Valid quantity: {qty}")
        return qty
    finally:
        print("Validation step complete")

parse_quantity("3")
parse_quantity("-1")`,
                expectedOutput: `Valid quantity: 3
Validation step complete
Rejected '-1': Quantity must be positive
Validation step complete`,
                explanation:
                  '`else:` runs only when parsing succeeded, while `finally:` runs in both success and failure branches.'
              }
            ]
          },
          {
            heading: 'Custom Domain Exception Hierarchies',
            body: [
              'Defining a small base exception like `class ByteBiteError(Exception): pass` and subclasses (`PaymentDeclinedError`, `OutOfStockError`) lets callers distinguish business failures cleanly from programming bugs like `AttributeError`. When wrapping a lower-level error, always preserve the original traceback using exception chaining: `raise PaymentDeclinedError("card rejected") from err`.'
            ],
            codeBlocks: [
              {
                title: 'Custom ByteBite exceptions with chaining',
                language: 'python',
                code: `class ByteBiteError(Exception):
    """Base error for all ByteBite domain failures."""

class CouponExpiredError(ByteBiteError):
    """Raised when a promo code is past its validity window."""

def apply_coupon(code: str) -> None:
    expired = {"SUMMER20", "NEWYEAR10"}
    if code in expired:
        raise CouponExpiredError(f"Coupon {code} has expired")

try:
    apply_coupon("SUMMER20")
except CouponExpiredError as err:
    print(f"Handled domain error: {err}")`,
                expectedOutput: `Handled domain error: Coupon SUMMER20 has expired`,
                explanation:
                  'Catching `CouponExpiredError` handles expired promos cleanly without accidentally hiding unrelated bugs.'
              }
            ]
          },
          {
            heading: 'Anti-Pattern: Never Swallow Exceptions Silently',
            body: [
              'The worst pattern in Python is `except Exception: pass` — it turns a crashing checkout pipeline into silent data loss. If you truly must skip a bad record in a batch job, log the exception with context (`logger.exception(...)`) or route it to a dead-letter queue.'
            ],
            callout: {
              type: 'watch-out',
              title: 'Never Write Bare except: or except Exception: pass',
              text: 'Catch the narrowest exception type you know how to handle, preserve cause with `raise NewError(...) from err`, and always log skipped errors.'
            }
          }
        ],
        exercise: {
          prompt: 'Which keyword chains a new custom exception while preserving the original exception traceback?',
          options: ['using', 'from', 'with', 'cause'],
          answer: 'from',
          explanation:
            '`raise CustomError("message") from err` attaches the original exception as `__cause__` so debugging keeps the full root traceback.'
        },
        toolbox: [
          'Narrow try/except/else/finally blocks',
          'Never use bare except: or silent pass',
          'Custom base exception class (ByteBiteError)',
          'Exception chaining: raise NewErr(...) from err'
        ]
      }
    ]
  }
];

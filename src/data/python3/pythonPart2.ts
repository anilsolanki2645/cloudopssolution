import type { Chapter } from '../../types/curriculum';

export const python3Part2Chapters: Chapter[] = [
  {
    id: 'py3-ch7-oop',
    track: 'python',
    numberLabel: 'Lesson 7',
    title: 'Object-Oriented Programming (OOP)',
    tagline: 'Model ByteBite orders, vehicles, and payments cleanly with classes, polymorphism, and dataclasses.',
    summary:
      'Go from loose dictionaries to expressive Python 3.12+ objects. Build classes with __init__ and self, master inheritance and polymorphism with Vehicle -> Car and Payment -> CreditCardPayment, and eliminate boilerplate with @property and @dataclass.',
    topics: [
      {
        id: 'py3-classes-init-self',
        title: 'Classes, __init__, self & Attributes',
        subtitle: 'Turn messy ByteBite order dicts into self-contained blueprints with clear state and behavior',
        readTimeMinutes: 7,
        storyHook:
          'When ByteBite started, every order was a loose dictionary: {"id": 101, "total": 24.5, "status": "new"}. One typo — "totla" instead of "total" — silently crashed the checkout service at dinner rush. Classes lock down the blueprint and bundle behavior right alongside the data.',
        sections: [
          {
            heading: 'What a Class Actually Is (Blueprint vs Instance)',
            body: [
              'A class is a blueprint; an instance (object) is a concrete item built from it. When you call DeliveryOrder(101, "Maya", 24.50), Python allocates a fresh object in memory and immediately calls its initializer method, __init__.',
              'The first parameter, self, is just a reference to the specific instance being created or used. Python passes self automatically when you call order.mark_delivered(), so order.mark_delivered() is really DeliveryOrder.mark_delivered(order) under the hood.'
            ],
            callout: {
              type: 'brain-tip',
              title: 'Think of self as "this specific order"',
              text: 'If you create order_a and order_b, self inside __init__ points to order_a during the first call and order_b during the second. That is why self.customer keeps Maya and Liam from overwriting each other.'
            },
            codeBlocks: [
              {
                title: 'ByteBite DeliveryOrder class with __init__ and methods',
                language: 'python',
                runnable: true,
                code: `class DeliveryOrder:
    # Class attribute shared by EVERY instance
    platform_fee: float = 2.99

    def __init__(self, order_id: int, customer: str, subtotal: float) -> None:
        # Instance attributes unique to THIS object
        self.order_id = order_id
        self.customer = customer
        self.subtotal = subtotal
        self.status = "pending"

    def total(self) -> float:
        return round(self.subtotal + self.platform_fee, 2)

    def mark_delivered(self) -> None:
        self.status = "delivered"

order_a = DeliveryOrder(101, "Maya", 24.50)
order_b = DeliveryOrder(102, "Liam", 18.00)
order_a.mark_delivered()

print(order_a.customer, order_a.total(), order_a.status)
print(order_b.customer, order_b.total(), order_b.status)`,
                expectedOutput: `Maya 27.49 delivered
Liam 20.99 pending`
              }
            ]
          },
          {
            heading: 'Class Attributes vs Instance Attributes',
            body: [
              'Attributes defined directly inside the class body (like platform_fee = 2.99) live on the class itself and are shared by every instance until an instance shadows them. Attributes assigned on self inside __init__ live in each instance dictionary (__dict__).',
              'When you read order_a.platform_fee, Python checks order_a.__dict__ first. If it is not there, it falls back to DeliveryOrder.__dict__. Assigning order_a.platform_fee = 0.0 creates a brand-new instance attribute on order_a without touching order_b or the class.'
            ],
            callout: {
              type: 'watch-out',
              title: 'Never put a mutable list or dict as a class attribute for instance data',
              text: 'If you write items = [] directly on the class body instead of self.items = [] inside __init__, every ByteBite order will share the exact same list! Maya ordering tacos will magically drop tacos into Liam’s bag.'
            },
            tablePreview: {
              title: 'Class Attribute vs Instance Attribute',
              columns: ['Aspect', 'Class Attribute', 'Instance Attribute'],
              rows: [
                ['Defined where?', 'Directly inside class body', 'On self inside __init__ or method'],
                ['Memory', 'One copy shared across all objects', 'Separate copy per instance'],
                ['Best used for', 'Constants, defaults, counters', 'Order ID, customer name, items list'],
                ['Shadowing effect', 'Reading falls back to class', 'self.x = val creates/updates instance only']
              ]
            }
          },
          {
            heading: 'Tracking State Safely with Methods',
            body: [
              'Bundling validation and state transitions inside methods keeps your business rules in one place. Instead of letting arbitrary scripts mutate order.status = "banana", a transition method checks valid states and updates consistently.',
              'Use type annotations on __init__ and methods (like subtotal: float and -> None). Editors and tools like mypy or pyright catch mismatched types before the code ever hits production.'
            ],
            callout: {
              type: 'brain-tip',
              title: 'Methods are functions attached to a namespace',
              text: 'A method cannot be called without an instance (unless decorated with @classmethod or @staticmethod). Always read def add_item(self, item) as "an action an order knows how to perform on itself."'
            },
            codeBlocks: [
              {
                title: 'Instance-local mutable list and state guard',
                language: 'python',
                runnable: true,
                code: `class Cart:
    def __init__(self, owner: str) -> None:
        self.owner = owner
        self.items: list[str] = []

    def add(self, item: str) -> None:
        if not item.strip():
            raise ValueError("Item name cannot be empty")
        self.items.append(item.strip())

c1 = Cart("Maya")
c2 = Cart("Liam")
c1.add("Spicy Ramen")
c2.add("Veggie Taco")

print(c1.owner, c1.items)
print(c2.owner, c2.items)`,
                expectedOutput: `Maya ['Spicy Ramen']
Liam ['Veggie Taco']`
              }
            ]
          }
        ],
        exercise: {
          prompt: 'If items = [] is defined directly on class Cart (outside __init__) and c1.items.append("Ramen") runs, what is c2.items?',
          options: [
            '[] — each instance gets its own empty list',
            '["Ramen"] — both instances share the same class-level list',
            'AttributeError — lists cannot be class attributes',
            'None'
          ],
          answer: '["Ramen"] — both instances share the same class-level list',
          explanation: 'Mutating a class-level list with .append() does not create an instance attribute; it mutates the single list object living on the class.'
        },
        toolbox: ['class', '__init__', 'self', 'Class attribute', 'Instance attribute', '__dict__']
      },
      {
        id: 'py3-inheritance-polymorphism',
        title: 'Inheritance, super() & Polymorphism',
        subtitle: 'Reuse shared structure cleanly with Vehicle -> Car and Payment -> CreditCardPayment',
        readTimeMinutes: 8,
        storyHook:
          'ByteBite delivers using bikes, cars, and electric scooters — and accepts credit cards, UPI, and cash on delivery. Writing giant if/elif chains for every new vehicle or payment method quickly turns into spaghetti. Inheritance and polymorphism let one clean function handle every type without knowing the exact subclass.',
        sections: [
          {
            heading: 'Inheritance and super(): Vehicle -> Car',
            body: [
              'Inheritance models an "is-a" relationship: a Car IS A Vehicle, so Car automatically inherits attributes and methods from Vehicle without duplicating code. When Car defines its own __init__, it calls super().__init__(...) to reuse the parent initialization logic.',
              'Method overriding happens when a subclass defines a method with the same name as the parent class to customize its behavior. Using super().describe() lets you extend the parent output rather than rewriting it from scratch.'
            ],
            callout: {
              type: 'brain-tip',
              title: 'Always pass the "is-a" test before inheriting',
              text: 'A Car IS A Vehicle — great inheritance. An Order is NOT a Customer, it just HAS a Customer — use composition (self.customer = customer) instead of inheritance whenever the relationship is "has-a."'
            },
            codeBlocks: [
              {
                title: 'Vehicle base class and Car subclass using super()',
                language: 'python',
                runnable: true,
                code: `class Vehicle:
    def __init__(self, plate: str, max_load_kg: float) -> None:
        self.plate = plate
        self.max_load_kg = max_load_kg

    def describe(self) -> str:
        return f"Vehicle({self.plate}, max {self.max_load_kg}kg)"

class Car(Vehicle):
    def __init__(self, plate: str, max_load_kg: float, fuel_type: str) -> None:
        super().__init__(plate, max_load_kg)
        self.fuel_type = fuel_type

    def describe(self) -> str:
        base = super().describe()
        return f"{base} [{self.fuel_type} car]"

class ElectricScooter(Vehicle):
    def describe(self) -> str:
        return f"Scooter({self.plate}, max {self.max_load_kg}kg) [zero-emission]"

fleet: list[Vehicle] = [
    Car("KA-01-BB-404", 120.0, "EV"),
    ElectricScooter("SC-88", 15.0),
]

for v in fleet:
    print(v.describe())`,
                expectedOutput: `Vehicle(KA-01-BB-404, max 120.0kg) [EV car]
Scooter(SC-88, max 15.0kg) [zero-emission]`
              }
            ]
          },
          {
            heading: 'Polymorphism: Payment -> CreditCardPayment',
            body: [
              'Polymorphism literally means "many forms." A single checkout function can accept any Payment object and call payment.charge(amount). At runtime, Python dispatches to the right override — CreditCardPayment charges the card with a processing fee, while CashOnDelivery logs a pending collection.',
              'To enforce a contract so nobody forgets to implement charge(), Python provides Abstract Base Classes via abc.ABC and @abstractmethod. Trying to instantiate an incomplete subclass raises a TypeError immediately.'
            ],
            callout: {
              type: 'watch-out',
              title: 'Do not write if isinstance(p, CreditCardPayment) chains',
              text: 'If your checkout code checks the concrete class with if/elif isinstance(...), you defeat polymorphism. Put the varying logic inside each subclass method so adding a new WalletPayment requires zero edits to process_checkout().'
            },
            codeBlocks: [
              {
                title: 'Polymorphic Payment hierarchy with ABC',
                language: 'python',
                runnable: true,
                code: `from abc import ABC, abstractmethod

class Payment(ABC):
    @abstractmethod
    def charge(self, amount: float) -> str:
        raise NotImplementedError

class CreditCardPayment(Payment):
    def __init__(self, last4: str) -> None:
        self.last4 = last4

    def charge(self, amount: float) -> str:
        fee = round(amount * 0.025, 2)
        return f"Charged \${amount + fee:.2f} (incl. \${fee:.2f} fee) to card *{self.last4}"

class CashOnDelivery(Payment):
    def charge(self, amount: float) -> str:
        return f"Collect \${amount:.2f} in cash upon delivery"

def process_checkout(payment: Payment, amount: float) -> None:
    print(payment.charge(amount))

for method in [CreditCardPayment("4242"), CashOnDelivery()]:
    process_checkout(method, 40.00)`,
                expectedOutput: `Charged $41.00 (incl. $1.00 fee) to card *4242
Collect $40.00 in cash upon delivery`
              }
            ]
          },
          {
            heading: 'Duck Typing & Structural Protocols',
            body: [
              'Python also supports duck typing: "if it walks like a duck and has a .charge() method, call it." In modern Python 3.12+, typing.Protocol gives you static type-checking for duck typing without forcing unrelated classes to inherit from a shared base class.',
              'Use ABC inheritance when subclasses genuinely share code or identity (Payment -> CreditCardPayment). Use Protocol when third-party or unrelated classes simply need to expose the same method signature.'
            ],
            callout: {
              type: 'brain-tip',
              title: 'Favor shallow hierarchies (1–2 levels deep)',
              text: 'Deep 5-level inheritance trees are fragile and hard to debug. Keep base classes minimal and compose helper objects (like a PricingCalculator or TaxPolicy) for reusable logic.'
            },
            tablePreview: {
              title: 'When to Use Inheritance vs Composition vs Protocol',
              columns: ['Pattern', 'Relationship', 'Example'],
              rows: [
                ['Inheritance (ABC)', 'Strict "is-a" + shared contract', 'Vehicle -> Car, Payment -> CreditCardPayment'],
                ['Composition', '"has-a" helper object', 'DeliveryOrder has a Payment & Vehicle'],
                ['typing.Protocol', '"behaves-like" without coupling', 'Any class exposing charge(amount) -> str']
              ]
            }
          }
        ],
        exercise: {
          prompt: 'Which object-oriented principle lets process_checkout(payment, 40.0) work identically for CreditCardPayment, UPIPayment, and CashOnDelivery without if/elif checks?',
          options: ['Encapsulation', 'Polymorphism', 'Recursion', 'Name mangling'],
          answer: 'Polymorphism',
          explanation: 'Polymorphism allows a single interface (payment.charge(amount)) to invoke different concrete implementations depending on the runtime object type.'
        },
        toolbox: ['super()', 'Method overriding', 'Polymorphism', 'abc.ABC', '@abstractmethod', 'typing.Protocol']
      },
      {
        id: 'py3-encapsulation-dataclasses',
        title: 'Encapsulation, Dunders & @dataclass',
        subtitle: 'Protect invariants with @property and crush boilerplate using modern Python 3.12 dataclasses',
        readTimeMinutes: 7,
        storyHook:
          'Half the bugs in data models come from ugly boilerplate: writing the same __init__, __repr__, and __eq__ across twenty classes. Python solves both safety and brevity — @property guards your invariants, and @dataclass generates clean, readable value objects in three lines.',
        sections: [
          {
            heading: 'Privacy Conventions (_x, __x) and @property',
            body: [
              'Python trusts developers ("we are all consenting adults"). A single leading underscore (_balance) signals "internal — do not poke this from outside." A double leading underscore (__pin) triggers name mangling to _ClassName__pin to avoid accidental collisions in subclasses.',
              'Whenever reading or writing an attribute needs validation or computation, wrap the internal field with @property and @name.setter. Callers keep using clean attribute syntax (order.tip = 5.0), while your setter rejects negative tips.'
            ],
            callout: {
              type: 'watch-out',
              title: 'Do not write Java-style get_x() / set_x() up front',
              text: 'In Python, start with a plain attribute (self.tip = tip). You can always upgrade it to a @property later without breaking a single caller.'
            },
            codeBlocks: [
              {
                title: 'Validating tip with @property and setter',
                language: 'python',
                runnable: true,
                code: `class Bill:
    def __init__(self, subtotal: float, tip: float = 0.0) -> None:
        self.subtotal = subtotal
        self._tip = 0.0
        self.tip = tip  # runs the setter validation

    @property
    def tip(self) -> float:
        return self._tip

    @tip.setter
    def tip(self, value: float) -> None:
        if value < 0:
            raise ValueError("Tip cannot be negative")
        self._tip = round(value, 2)

    @property
    def total(self) -> float:
        return round(self.subtotal + self._tip, 2)

b = Bill(30.0, 4.5)
print(b.tip, b.total)
b.tip = 6.0
print(b.tip, b.total)`,
                expectedOutput: `4.5 34.5
6.0 36.0`
              }
            ]
          },
          {
            heading: 'Dunder Methods: __repr__ and __eq__',
            body: [
              'By default, printing a custom object shows a useless memory address like <Order object at 0x0001F2A>, and comparing two orders with == compares memory identity (is) rather than values.',
              'Implementing __repr__ gives developers a crisp, unambiguous string for logs and debugging. Implementing __eq__ defines value equality so two records with the same ID and amount compare equal.'
            ],
            callout: {
              type: 'brain-tip',
              title: 'A great __repr__ looks like valid Python',
              text: 'Aim for output such as MenuItem(sku="RAM-01", price=14.5). When a production stack trace prints that, you know the exact state in half a second.'
            },
            codeBlocks: [
              {
                title: 'Custom __repr__ and __eq__',
                language: 'python',
                runnable: true,
                code: `class MenuItem:
    def __init__(self, sku: str, price: float) -> None:
        self.sku = sku
        self.price = price

    def __repr__(self) -> str:
        return f"MenuItem(sku={self.sku!r}, price={self.price})"

    def __eq__(self, other: object) -> bool:
        if not isinstance(other, MenuItem):
            return NotImplemented
        return (self.sku, self.price) == (other.sku, other.price)

a = MenuItem("RAM-01", 14.5)
b = MenuItem("RAM-01", 14.5)
print(a)
print("Equal?", a == b)`,
                expectedOutput: `MenuItem(sku='RAM-01', price=14.5)
Equal? True`
              }
            ]
          },
          {
            heading: 'Eliminate Boilerplate with @dataclass',
            body: [
              'The standard-library @dataclass decorator auto-generates __init__, __repr__, and __eq__ from type-annotated class attributes. Use field(default_factory=list) for mutable defaults so every instance gets its own fresh list.',
              'Add frozen=True for immutable value objects (like coordinates or money) that can even be stored inside sets and used as dictionary keys. Add slots=True in Python 3.10+ to slash per-instance memory usage.'
            ],
            callout: {
              type: 'brain-tip',
              title: 'Use @dataclass(frozen=True, slots=True) for DTOs',
              text: 'For events, coordinates, and pipeline records that never mutate after creation, frozen=True + slots=True gives you immutability, hashability, speed, and low memory in one line.'
            },
            codeBlocks: [
              {
                title: 'Immutable dataclass with default_factory',
                language: 'python',
                runnable: true,
                code: `from dataclasses import dataclass, field

@dataclass(frozen=True, slots=True)
class GeoPoint:
    lat: float
    lon: float

@dataclass
class OrderRecord:
    order_id: int
    dropoff: GeoPoint
    tags: list[str] = field(default_factory=list)

o1 = OrderRecord(501, GeoPoint(12.97, 77.59), ["priority"])
o2 = OrderRecord(501, GeoPoint(12.97, 77.59), ["priority"])
print(o1)
print("Value equal?", o1 == o2)`,
                expectedOutput: `OrderRecord(order_id=501, dropoff=GeoPoint(lat=12.97, lon=77.59), tags=['priority'])
Value equal? True`
              }
            ]
          }
        ],
        exercise: {
          prompt: 'Inside a @dataclass, how do you safely give every instance its own empty list default?',
          options: [
            'tags: list[str] = []',
            'tags: list[str] = field(default_factory=list)',
            'tags: list[str] = list()',
            'tags = None'
          ],
          answer: 'tags: list[str] = field(default_factory=list)',
          explanation: 'Python dataclasses raise a ValueError if you assign a mutable default like [] directly. field(default_factory=list) invokes list() separately for each new instance.'
        },
        toolbox: ['@property', '_private', '__mangled', '__repr__', '__eq__', '@dataclass', 'field(default_factory=...)']
      }
    ]
  },
  {
    id: 'py3-ch8-advanced',
    track: 'python',
    numberLabel: 'Lesson 8',
    title: 'Decorators, Context Managers & Memory',
    tagline: 'Wrap behavior cleanly, guarantee resource cleanup, and understand how CPython manages memory.',
    summary:
      'Unlock the features that separate Python beginners from senior engineers. Write reusable @timer and @retry decorators with @functools.wraps, build deterministic context managers, and cut memory bloat with __slots__.',
    topics: [
      {
        id: 'py3-decorators',
        title: 'Decorators & @functools.wraps',
        subtitle: 'Add timing, logging, and retries to ByteBite functions without repeating a single line',
        readTimeMinutes: 8,
        storyHook:
          'You want to measure how long twelve ByteBite API functions take — without copy-pasting time.perf_counter() into all twelve. Because Python functions are first-class objects, you can wrap any function inside another function and slap @timer right above def.',
        sections: [
          {
            heading: 'Functions Are First-Class Objects',
            body: [
              'In Python, a function is an object just like an int or string: you can assign it to a variable, pass it as an argument, and return it from another function. A decorator is simply a function that takes a function (func) and returns a new wrapper function.',
              'Writing @timer above def fetch_menu(): is exact syntactic sugar for fetch_menu = timer(fetch_menu). Inside wrapper(*args, **kwargs), you run extra logic before and after calling the original function, then return its result.'
            ],
            callout: {
              type: 'watch-out',
              title: 'Always return result from your wrapper!',
              text: 'Forgetting return result inside wrapper silently turns every decorated function into one that returns None. That bug has burned every Python engineer at least once.'
            },
            codeBlocks: [
              {
                title: '@timer decorator preserving metadata with @functools.wraps',
                language: 'python',
                runnable: true,
                code: `import functools
import time
from typing import Callable, ParamSpec, TypeVar

P = ParamSpec("P")
R = TypeVar("R")

def timer(func: Callable[P, R]) -> Callable[P, R]:
    @functools.wraps(func)
    def wrapper(*args: P.args, **kwargs: P.kwargs) -> R:
        start = time.perf_counter()
        result = func(*args, **kwargs)
        elapsed_ms = (time.perf_counter() - start) * 1000
        print(f"{func.__name__} took {elapsed_ms:.2f} ms")
        return result
    return wrapper

@timer
def compute_batch(n: int) -> int:
    """Sum squares up to n."""
    return sum(i * i for i in range(n))

print("Result:", compute_batch(10_000))
print("Preserved name:", compute_batch.__name__)
print("Preserved doc:", compute_batch.__doc__)`,
                expectedOutput: `compute_batch took 0.65 ms
Result: 333283335000
Preserved name: compute_batch
Preserved doc: Sum squares up to n.`
              }
            ]
          },
          {
            heading: 'Why @functools.wraps Matters',
            body: [
              'Without @functools.wraps(func), your decorated function loses its original __name__, __doc__, and type hints — every function in stack traces, FastAPI docs, and pytest reports suddenly shows up as "wrapper."',
              'Adding @functools.wraps(func) copies those metadata attributes and sets __wrapped__ so debuggers and introspection tools still see the real function.'
            ],
            callout: {
              type: 'brain-tip',
              title: 'Muscle memory rule: never write a wrapper without @functools.wraps',
              text: 'Treat def wrapper and @functools.wraps(func) as a single inseparable unit. There is almost never a valid reason to omit it.'
            },
            tablePreview: {
              title: 'Effect of @functools.wraps(func)',
              columns: ['Attribute', 'Without @wraps', 'With @wraps'],
              rows: [
                ['fn.__name__', '"wrapper"', '"compute_batch"'],
                ['fn.__doc__', 'None', '"Sum squares up to n."'],
                ['fn.__wrapped__', 'Missing', 'Points to original function']
              ]
            }
          },
          {
            heading: 'Parameterized Decorators: @retry(attempts=3)',
            body: [
              'Network calls flake. To pass arguments to a decorator like @retry(attempts=3), you add one outer factory function that accepts the configuration and returns the actual decorator.',
              'That creates three nested levels: retry(attempts) -> decorator(func) -> wrapper(*args, **kwargs). Once written, decorating any flaky ByteBite courier webhook becomes a one-liner.'
            ],
            callout: {
              type: 'brain-tip',
              title: 'Only retry transient errors',
              text: 'Retrying ValueError or 400 Bad Request wastes time and hides bugs. Catch specific transient exceptions like ConnectionError or TimeoutError.'
            },
            codeBlocks: [
              {
                title: 'Reusable @retry decorator factory',
                language: 'python',
                runnable: true,
                code: `import functools

def retry(attempts: int = 3):
    def decorator(func):
        @functools.wraps(func)
        def wrapper(*args, **kwargs):
            for attempt in range(1, attempts + 1):
                try:
                    return func(*args, **kwargs)
                except ConnectionError as exc:
                    print(f"Attempt {attempt} failed: {exc}")
                    if attempt == attempts:
                        raise
        return wrapper
    return decorator

calls = 0

@retry(attempts=3)
def ping_courier_api() -> str:
    global calls
    calls += 1
    if calls < 3:
        raise ConnectionError("network blip")
    return "OK"

print("Final status:", ping_courier_api())`,
                expectedOutput: `Attempt 1 failed: network blip
Attempt 2 failed: network blip
Final status: OK`
              }
            ]
          }
        ],
        exercise: {
          prompt: 'What happens if you omit @functools.wraps(func) on a custom decorator?',
          options: [
            'Python raises a SyntaxError',
            'The decorated function loses its original __name__ and __doc__ (showing "wrapper")',
            'The decorator stops accepting *args and **kwargs',
            'The wrapped function runs twice'
          ],
          answer: 'The decorated function loses its original __name__ and __doc__ (showing "wrapper")',
          explanation: '@functools.wraps copies metadata (__name__, __doc__, __module__, annotations) from the original function onto the wrapper function.'
        },
        toolbox: ['@decorator', '@functools.wraps', '*args, **kwargs', 'Decorator factory', '@retry', 'ParamSpec']
      },
      {
        id: 'py3-context-managers',
        title: 'Context Managers (__enter__ / __exit__)',
        subtitle: 'Guarantee files, locks, and database transactions always clean up — even when exceptions strike',
        readTimeMinutes: 7,
        storyHook:
          'A ByteBite script crashed halfway through updating order statuses, leaving a database connection open and locking the table for ten minutes. Context managers (the with statement) guarantee teardown code runs reliably whether the block succeeds or blows up.',
        sections: [
          {
            heading: 'The Protocol Behind the with Statement',
            body: [
              'Any class that implements __enter__ and __exit__ is a context manager. When Python enters a with block, it calls __enter__() and binds its return value to the variable after as.',
              'When the block exits — normally or via an exception — Python ALWAYS calls __exit__(exc_type, exc_val, exc_tb). Returning False (or None) lets any exception propagate; returning True suppresses it.'
            ],
            callout: {
              type: 'watch-out',
              title: 'Rarely return True from __exit__',
              text: 'Suppressing exceptions silently inside __exit__ makes production bugs vanish without a trace. Only return True when you explicitly intend to swallow a specific expected exception.'
            },
            codeBlocks: [
              {
                title: 'Class-based context manager for a DB transaction',
                language: 'python',
                runnable: true,
                code: `class Transaction:
    def __init__(self, name: str) -> None:
        self.name = name

    def __enter__(self) -> "Transaction":
        print(f"BEGIN {self.name}")
        return self

    def __exit__(self, exc_type, exc_val, exc_tb) -> bool:
        if exc_type is None:
            print(f"COMMIT {self.name}")
        else:
            print(f"ROLLBACK {self.name} (reason: {exc_val})")
        return False  # let exceptions propagate

with Transaction("order_501"):
    print("  updating inventory")

try:
    with Transaction("order_502"):
        print("  charging card")
        raise RuntimeError("card declined")
except RuntimeError:
    print("Handled outside with-block")`,
                expectedOutput: `BEGIN order_501
  updating inventory
COMMIT order_501
BEGIN order_502
  charging card
ROLLBACK order_502 (reason: card declined)
Handled outside with-block`
              }
            ]
          },
          {
            heading: 'Short & Sweet with @contextmanager',
            body: [
              'For 90% of use cases, writing a full class is overkill. The @contextmanager decorator from contextlib turns a single generator function with one yield into a full context manager.',
              'Everything before yield acts as __enter__. The yielded value becomes the as target. Everything inside the finally block runs as __exit__, guaranteed even when an exception occurs inside the with body.'
            ],
            callout: {
              type: 'brain-tip',
              title: 'Always wrap yield in try ... finally',
              text: 'If you forget try/finally inside a @contextmanager function and the caller raises an exception, cleanup code placed after yield will never run!'
            },
            codeBlocks: [
              {
                title: 'Generator-based timer context manager',
                language: 'python',
                runnable: true,
                code: `import time
from contextlib import contextmanager

@contextmanager
def timed_block(label: str):
    start = time.perf_counter()
    try:
        yield
    finally:
        elapsed_ms = (time.perf_counter() - start) * 1000
        print(f"[{label}] finished in {elapsed_ms:.2f} ms")

with timed_block("tax_calc"):
    total = sum(x * 0.08 for x in range(5_000))
    print(f"Tax total: {total:.2f}")`,
                expectedOutput: `Tax total: 999800.00
[tax_calc] finished in 0.42 ms`
              }
            ]
          },
          {
            heading: 'Combining Multiple Resources Cleanly',
            body: [
              'Python lets you open several context managers in one parenthesized with statement — great for reading from an input CSV while writing to an output Parquet or error log. They tear down in reverse order (last opened, first closed).',
              'When the number of resources is dynamic (like opening a list of N shard files), reach for contextlib.ExitStack so every opened handle is closed automatically.'
            ],
            callout: {
              type: 'brain-tip',
              title: 'Context managers work great for temp files & mocks',
              text: 'Standard library gems like tempfile.TemporaryDirectory(), threading.Lock(), and contextlib.suppress(FileNotFoundError) are all built on this exact protocol.'
            },
            tablePreview: {
              title: 'Class-Based vs @contextmanager',
              columns: ['Approach', 'Lines of Code', 'Best For'],
              rows: [
                ['__enter__ / __exit__ class', 'More boilerplate', 'Stateful objects, reusable clients, complex teardown'],
                ['@contextmanager generator', 'Compact (~8 lines)', 'Quick setup/teardown blocks, timers, temp state']
              ]
            }
          }
        ],
        exercise: {
          prompt: 'In a @contextmanager function, why should the yield statement sit inside a try ... finally block?',
          options: [
            'To make the generator run faster',
            'So cleanup code in finally still executes if an exception is raised inside the with block',
            'Because yield is illegal outside try in Python 3.12',
            'To automatically suppress all exceptions'
          ],
          answer: 'So cleanup code in finally still executes if an exception is raised inside the with block',
          explanation: 'When the body of a with statement raises an exception, Python throws it back into the generator at yield. Without finally, teardown lines after yield are skipped.'
        },
        toolbox: ['with', '__enter__', '__exit__', 'contextlib.contextmanager', 'try / finally', 'ExitStack']
      },
      {
        id: 'py3-memory-slots-gc',
        title: 'Reference Counting, GC & __slots__',
        subtitle: 'Understand how CPython frees memory and trim millions of objects with __slots__',
        readTimeMinutes: 7,
        storyHook:
          'ByteBite’s ETL job loaded 5 million GPS ping objects into RAM and blew past the container’s 2 GB limit — even though each ping only held three numbers. Understanding CPython’s per-object dictionary overhead and __slots__ cut RAM usage by more than half.',
        sections: [
          {
            heading: 'Reference Counting + Cyclic Garbage Collector',
            body: [
              'CPython’s primary memory manager is reference counting: every object tracks how many names, containers, or stack frames point to it. The instant that count hits zero, Python immediately frees the object.',
              'Reference counting alone cannot free reference cycles (Object A points to Object B, and B points back to A). Python’s cyclic garbage collector (gc module) runs periodically to detect and collect unreachable cycles.'
            ],
            callout: {
              type: 'brain-tip',
              title: 'Inspect counts with sys.getrefcount (minus 1)',
              text: 'Passing an object to sys.getrefcount(x) temporarily adds one extra reference for the function argument itself — so a freshly created object typically reports a count of 2.'
            },
            codeBlocks: [
              {
                title: 'Watching reference count drop and cyclic GC run',
                language: 'python',
                runnable: true,
                code: `import gc
import sys

payload = [1, 2, 3]
alias = payload
print("Refs with 2 names:", sys.getrefcount(payload) - 1)
del alias
print("Refs after del alias:", sys.getrefcount(payload) - 1)

# Reference cycle example
a = {}
b = {}
a["peer"] = b
b["peer"] = a
del a, b
collected = gc.collect()
print("Cyclic objects collected:", collected)`,
                expectedOutput: `Refs with 2 names: 2
Refs after del alias: 1
Cyclic objects collected: 2`
              }
            ]
          },
          {
            heading: 'Why Normal Instances Eat RAM (Per-Object __dict__)',
            body: [
              'By default, every Python instance carries a hidden hash table (__dict__) so you can attach arbitrary attributes at runtime. That flexibility is awesome, but a hash table costs roughly 100–240 bytes per object even when storing only three fields.',
              'When you declare __slots__ = ("lat", "lon", "ts"), Python skips creating __dict__ and stores those three references in a compact, fixed-size C array right inside the object header.'
            ],
            callout: {
              type: 'watch-out',
              title: 'With __slots__, you cannot invent new attributes on the fly',
              text: 'Trying to run ping.extra_note = "late" raises AttributeError because there is no __dict__. Also note that classes with __slots__ do not support weakrefs unless you include "__weakref__" in __slots__.'
            },
            codeBlocks: [
              {
                title: 'Memory comparison: regular class vs __slots__',
                language: 'python',
                runnable: true,
                code: `import sys

class RegularPing:
    def __init__(self, lat: float, lon: float, ts: int) -> None:
        self.lat = lat
        self.lon = lon
        self.ts = ts

class SlottedPing:
    __slots__ = ("lat", "lon", "ts")
    def __init__(self, lat: float, lon: float, ts: int) -> None:
        self.lat = lat
        self.lon = lon
        self.ts = ts

r = RegularPing(12.97, 77.59, 1700000000)
s = SlottedPing(12.97, 77.59, 1700000000)

reg_bytes = sys.getsizeof(r) + sys.getsizeof(r.__dict__)
slot_bytes = sys.getsizeof(s)
print(f"Regular (obj + __dict__): {reg_bytes} bytes")
print(f"Slotted (obj only):       {slot_bytes} bytes")`,
                expectedOutput: `Regular (obj + __dict__): 344 bytes
Slotted (obj only):       56 bytes`
              }
            ]
          },
          {
            heading: 'When Should You Actually Use __slots__?',
            body: [
              'For a class that only has 10 or 500 instances (like a Config or AppService), __slots__ saves kilobytes — totally not worth bothering. Reach for __slots__ when you instantiate hundreds of thousands or millions of tiny objects (telemetry pings, AST nodes, log entries).',
              'In Python 3.10+, @dataclass(slots=True) gives you both zero boilerplate and compact memory layout automatically.'
            ],
            callout: {
              type: 'brain-tip',
              title: 'Measure before optimizing',
              text: 'Use tracemalloc from the standard library to pinpoint which exact line allocates the most memory before rewriting classes with __slots__.'
            },
            tablePreview: {
              title: 'Regular Class vs __slots__',
              columns: ['Feature', 'Regular Class', '__slots__ Class'],
              rows: [
                ['Per-instance __dict__', 'Yes (~200+ extra bytes)', 'No (fixed compact array)'],
                ['Dynamic attribute assignment', 'Allowed', 'Raises AttributeError'],
                ['Attribute lookup speed', 'Hash table lookup', 'Direct C-offset (slightly faster)'],
                ['Best fit', 'General app objects', 'Millions of small data records']
              ]
            }
          }
        ],
        exercise: {
          prompt: 'Why does adding __slots__ dramatically reduce memory usage for millions of small Python objects?',
          options: [
            'It compresses strings with gzip automatically',
            'It eliminates the per-instance __dict__ hash table and stores fields in a compact fixed array',
            'It turns off Python garbage collection',
            'It stores instances on disk instead of RAM'
          ],
          answer: 'It eliminates the per-instance __dict__ hash table and stores fields in a compact fixed array',
          explanation: 'Every standard instance allocates a flexible __dict__ hash table. __slots__ reserves fixed slots directly in the object struct, saving hundreds of bytes per instance.'
        },
        toolbox: ['sys.getrefcount', 'gc.collect()', '__slots__', '@dataclass(slots=True)', 'tracemalloc', '__dict__']
      }
    ]
  },
  {
    id: 'py3-ch9-tooling-testing',
    track: 'python',
    numberLabel: 'Lesson 9',
    title: 'Modules, Environments & Testing',
    tagline: 'Organize multi-file packages, manage dependencies fast with uv, and ship confident pytest suites.',
    summary:
      'Move beyond single-file scripts into real engineering projects. Structure clean packages with __init__.py and __main__ guards, replace brittle global installs with uv + pyproject.toml, and write parameterized, isolated pytest tests.',
    topics: [
      {
        id: 'py3-modules-main',
        title: 'Modules, Packages & __main__',
        subtitle: 'Split growing ByteBite code into clean importable modules without side-effect bugs',
        readTimeMinutes: 6,
        storyHook:
          'A junior engineer imported pricing.py just to reuse one calculate_tax() helper — and accidentally triggered a script at the bottom of pricing.py that emailed 400 customers. The __name__ == "__main__" guard exists specifically to prevent that nightmare.',
        sections: [
          {
            heading: 'Modules, Packages, and __init__.py',
            body: [
              'Every .py file is a module. A folder containing an __init__.py file (even an empty one) is a regular package, letting you organize code into clean namespaces like bytebite/billing/tax.py.',
              'You can import a module directly (import math) or import specific symbols (from decimal import Decimal). Prefer explicit imports over from module import * so readers always know where each name came from.'
            ],
            callout: {
              type: 'brain-tip',
              title: 'Use __init__.py to expose your clean public API',
              text: 'Re-exporting key helpers in bytebite/billing/__init__.py lets callers write from bytebite.billing import calculate_tax instead of coupling to deep internal file paths.'
            },
            codeBlocks: [
              {
                title: 'Recommended ByteBite package layout',
                language: 'text',
                code: `bytebite_app/
  pyproject.toml
  src/
    bytebite/
      __init__.py
      models.py
      billing/
        __init__.py
        tax.py
  tests/
    test_tax.py`,
                expectedOutput: `(src/ layout prevents accidentally importing uninstalled local folders)`
              }
            ]
          },
          {
            heading: 'The if __name__ == "__main__": Guard',
            body: [
              'Python sets a built-in variable __name__ on every module. When you run python tax.py directly, Python sets __name__ to "__main__". When another file runs import tax, Python sets __name__ to "bytebite.billing.tax".',
              'Wrapping your CLI entry point or demo print statements inside if __name__ == "__main__": lets the same file serve cleanly as both a runnable script and a side-effect-free library module.'
            ],
            callout: {
              type: 'watch-out',
              title: 'Keep top-level module code strictly declarative',
              text: 'Avoid opening DB connections, reading env vars, or making HTTP calls at import time. Put side effects inside functions called from main().'
            },
            codeBlocks: [
              {
                title: 'Reusable tax.py module with safe entry point',
                language: 'python',
                runnable: true,
                code: `def calculate_tax(subtotal: float, rate: float = 0.08) -> float:
    if subtotal < 0:
        raise ValueError("Subtotal cannot be negative")
    return round(subtotal * rate, 2)

def main() -> None:
    print("Demo tax on 50.00:", calculate_tax(50.00))

if __name__ == "__main__":
    main()`,
                expectedOutput: `Demo tax on 50.00: 4.0`
              }
            ]
          },
          {
            heading: 'Relative vs Absolute Imports',
            body: [
              'Absolute imports (from bytebite.models import OrderRecord) spell out the full path from the package root and are the clearest default. Relative imports (from .models import OrderRecord) work inside a package and keep internal refactors short.',
              'If you run python src/bytebite/billing/tax.py directly, relative imports can fail with ImportError. Run package modules with python -m bytebite.billing.tax instead so Python knows the package root.'
            ],
            callout: {
              type: 'brain-tip',
              title: 'Prefer python -m package.module over raw file paths',
              text: 'Using -m puts the right package context on sys.path and eliminates almost every "attempted relative import with no known parent package" error.'
            },
            codeBlocks: [
              {
                title: 'Running a module cleanly with -m',
                language: 'bash',
                code: `python -m bytebite.billing.tax`,
                expectedOutput: `Demo tax on 50.00: 4.0`
              }
            ]
          }
        ],
        exercise: {
          prompt: 'When another script runs import tax, what is the value of __name__ inside tax.py?',
          options: [
            '"__main__"',
            '"tax" (or its dotted package path like "bytebite.billing.tax")',
            'None',
            '"import"'
          ],
          answer: '"tax" (or its dotted package path like "bytebite.billing.tax")',
          explanation: '__name__ is only "__main__" for the file executed as the top-level script. Imported modules receive their module/package name.'
        },
        toolbox: ['import', '__init__.py', 'if __name__ == "__main__"', 'python -m', 'src/ layout', 'sys.path']
      },
      {
        id: 'py3-venv-uv-pyproject',
        title: 'venv, pip, uv & pyproject.toml',
        subtitle: 'Isolate project dependencies cleanly and build reproducible installs in milliseconds',
        readTimeMinutes: 7,
        storyHook:
          '"It works on my machine!" usually means Project A needs pandas 1.5 while Project B needs pandas 2.2, and both were dumped into the same global Python folder. Virtual environments isolate every project, and modern uv makes setup 10–100× faster.',
        sections: [
          {
            heading: 'Classic Virtual Environments (venv + pip)',
            body: [
              'A virtual environment (.venv) is a lightweight folder holding an isolated Python interpreter and its own site-packages directory. Installing pytest or requests inside .venv never touches the system Python or other projects.',
              'Always create one .venv per project, add .venv/ to .gitignore, and pin exact dependency versions so CI and teammates install the exact same tree you tested.'
            ],
            callout: {
              type: 'watch-out',
              title: 'Never commit .venv/ to Git!',
              text: 'Virtual environments contain thousands of platform-specific binaries. Commit pyproject.toml and the lockfile (uv.lock or requirements.txt) — never the .venv folder.'
            },
            codeBlocks: [
              {
                title: 'Creating and activating a venv (classic workflow)',
                language: 'bash',
                code: `# Create isolated environment
python -m venv .venv

# Activate (Windows PowerShell)
.venv\\Scripts\\Activate.ps1

# Activate (macOS / Linux)
source .venv/bin/activate

pip install httpx pytest
pip freeze > requirements.txt`,
                expectedOutput: `Successfully installed httpx pytest ...`
              }
            ]
          },
          {
            heading: 'Modern Python with uv (Fast All-in-One)',
            body: [
              'uv (written in Rust) replaces venv, pip, pip-tools, and pyenv with a single blazing-fast CLI. It automatically creates .venv, resolves dependencies in milliseconds, and writes a cross-platform uv.lock file for deterministic builds.',
              'Running uv run pytest automatically executes pytest inside the project virtual environment — you do not even have to remember to activate it.'
            ],
            callout: {
              type: 'brain-tip',
              title: 'uv respects standard pyproject.toml',
              text: 'There is no proprietary lock-in: uv reads and writes standard PEP 621 pyproject.toml files used across the entire Python ecosystem.'
            },
            codeBlocks: [
              {
                title: 'Setting up a ByteBite project with uv',
                language: 'bash',
                code: `uv init bytebite-etl
cd bytebite-etl
uv add httpx psycopg[binary]
uv add --dev pytest ruff
uv run pytest`,
                expectedOutput: `Resolved 18 packages in 42ms
Installed 18 packages in 65ms
======================== 0 passed in 0.01s ========================`
              }
            ]
          },
          {
            heading: 'Inside pyproject.toml & Dependency Pinning',
            body: [
              'pyproject.toml is the single modern configuration file for Python projects. It declares project metadata, Python version constraints (requires-python = ">=3.12"), runtime dependencies, dev extras, and tool configs like ruff and pytest.',
              'Use minimum/compatible ranges in pyproject.toml (like "httpx>=0.27,<1") and exact pinned hashes/versions in your lockfile (uv.lock) so libraries stay flexible while deployed apps stay 100% reproducible.'
            ],
            callout: {
              type: 'brain-tip',
              title: 'Split runtime deps from dev deps',
              text: 'Keep pytest, ruff, and mypy in optional/dev dependency groups so your production Docker image stays slim and fast to pull.'
            },
            tablePreview: {
              title: 'Classic vs Modern Python Tooling',
              columns: ['Task', 'Classic Tool', 'Modern Standard'],
              rows: [
                ['Project metadata', 'setup.py + setup.cfg', 'pyproject.toml (PEP 621)'],
                ['Create venv & install', 'python -m venv + pip', 'uv venv / uv add'],
                ['Exact reproducible lock', 'pip freeze > requirements.txt', 'uv.lock'],
                ['Lint & format', 'flake8 + black + isort', 'ruff check & ruff format']
              ]
            }
          }
        ],
        exercise: {
          prompt: 'Which file should you commit to Git to ensure every teammate and CI runner installs the exact same dependency versions?',
          options: [
            'The entire .venv/ folder',
            'pyproject.toml and the lockfile (uv.lock or pinned requirements.txt)',
            '__pycache__/',
            'Only main.py'
          ],
          answer: 'pyproject.toml and the lockfile (uv.lock or pinned requirements.txt)',
          explanation: '.venv/ and __pycache__/ are machine-specific build artifacts. pyproject.toml plus a lockfile define reproducible installs across environments.'
        },
        toolbox: ['venv', 'pip', 'uv', 'pyproject.toml', 'uv.lock', 'dependency pinning']
      },
      {
        id: 'py3-pytest-mocking',
        title: 'pytest: Fixtures, Parametrize & Mocking',
        subtitle: 'Write crisp automated tests that catch regressions before your code ever hits production',
        readTimeMinutes: 8,
        storyHook:
          'Testing by printing values in the terminal works until a Friday refactor breaks discounts for orders over 50. pytest turns manual spot checks into fast, repeatable assertions you can run in half a second on every commit.',
        sections: [
          {
            heading: 'Plain assert Statements & Rich Failure Diffs',
            body: [
              'Unlike older unittest frameworks filled with self.assertEqual boilerplate, pytest uses Python’s native assert keyword. When a test fails, pytest rewrites the AST to display the exact left-hand and right-hand values with a colorized diff.',
              'Name test files test_*.py and test functions test_*. Use pytest.raises(ValueError) to verify that invalid inputs actually fail with the right exception.'
            ],
            callout: {
              type: 'brain-tip',
              title: 'Follow the AAA pattern in every test',
              text: 'Arrange (build test inputs), Act (call the function once), Assert (check the output). Short single-purpose tests make failures immediately obvious.'
            },
            codeBlocks: [
              {
                title: 'Testing happy path and error handling with pytest',
                language: 'python',
                code: `import pytest
from bytebite.billing.tax import calculate_tax

def test_calculate_tax_default_rate() -> None:
    assert calculate_tax(50.00) == 4.00

def test_calculate_tax_rejects_negative() -> None:
    with pytest.raises(ValueError, match="negative"):
        calculate_tax(-10.00)`,
                expectedOutput: `2 passed in 0.02s`
              }
            ]
          },
          {
            heading: 'DRY Tests with @pytest.fixture & @pytest.mark.parametrize',
            body: [
              'A @pytest.fixture creates reusable setup data (like a sample OrderRecord or in-memory SQLite DB) and injects it into any test that names it as a parameter. Adding yield inside a fixture gives you automatic teardown.',
              '@pytest.mark.parametrize runs one test function across dozens of input/expected pairs — reporting each case independently so you know the exact edge case that failed.'
            ],
            callout: {
              type: 'watch-out',
              title: 'Do not put loops inside a test function for multiple cases',
              text: 'A for loop aborts on the first failing case and hides the rest. @pytest.mark.parametrize runs every single row independently and labels each failure clearly.'
            },
            codeBlocks: [
              {
                title: 'Fixture + parametrized discount test',
                language: 'python',
                code: `import pytest

def apply_promo(subtotal: float, code: str) -> float:
    discounts = {"SAVE10": 0.10, "VIP20": 0.20}
    return round(subtotal * (1 - discounts.get(code, 0.0)), 2)

@pytest.fixture
def sample_subtotal() -> float:
    return 100.00

@pytest.mark.parametrize(
    "code, expected",
    [
        ("SAVE10", 90.00),
        ("VIP20", 80.00),
        ("UNKNOWN", 100.00),
    ],
)
def test_apply_promo(sample_subtotal: float, code: str, expected: float) -> None:
    assert apply_promo(sample_subtotal, code) == expected`,
                expectedOutput: `3 passed in 0.02s`
              }
            ]
          },
          {
            heading: 'Isolating External Calls with monkeypatch & Mock',
            body: [
              'Unit tests must never hit real Stripe APIs, send real SMS messages, or depend on the live clock. pytest’s built-in monkeypatch fixture temporarily swaps environment variables, functions, or attributes and automatically restores them after the test.',
              'For verifying that a collaborator was called with specific arguments, unittest.mock.Mock (or MagicMock) tracks call counts and payloads cleanly.'
            ],
            callout: {
              type: 'brain-tip',
              title: 'Mock at the boundary you import, not deep inside stdlib',
              text: 'If your module calls requests.get, patch bytebite.client.requests.get (or pass an injectable client) so tests stay decoupled from internals.'
            },
            codeBlocks: [
              {
                title: 'Using monkeypatch to override env vars and API calls',
                language: 'python',
                code: `import os

def get_api_base() -> str:
    return os.environ["BYTEBITE_API_URL"]

def test_get_api_base(monkeypatch) -> None:
    monkeypatch.setenv("BYTEBITE_API_URL", "https://sandbox.bytebite.local")
    assert get_api_base() == "https://sandbox.bytebite.local"`,
                expectedOutput: `1 passed in 0.01s`
              }
            ]
          }
        ],
        exercise: {
          prompt: 'Which pytest decorator runs the same test function across a table of multiple input/output pairs as separate test cases?',
          options: [
            '@pytest.fixture',
            '@pytest.mark.parametrize',
            '@functools.wraps',
            '@pytest.raises'
          ],
          answer: '@pytest.mark.parametrize',
          explanation: '@pytest.mark.parametrize generates an independent test invocation per parameter tuple, giving clear per-case pass/fail reporting.'
        },
        toolbox: ['pytest', 'assert', 'pytest.raises', '@pytest.fixture', '@pytest.mark.parametrize', 'monkeypatch']
      }
    ]
  },
  {
    id: 'py3-ch10-concurrency',
    track: 'python',
    numberLabel: 'Lesson 10',
    title: 'Concurrency & Asyncio',
    tagline: 'Stop waiting sequentially — pick threads, processes, or asyncio for maximum throughput.',
    summary:
      'Master Python concurrency without guesswork. Understand how the GIL separates I/O-bound and CPU-bound workloads, write structured async code with asyncio.TaskGroup, and eliminate race conditions, deadlocks, and blocking traps.',
    topics: [
      {
        id: 'py3-gil-threads-processes',
        title: 'The GIL, Threads & Processes',
        subtitle: 'Why threads crush I/O waits, processes crush heavy math, and how the GIL rules them all',
        readTimeMinutes: 8,
        visualId: 'py-concurrency',
        storyHook:
          'ByteBite needed to fetch delivery ETAs from 20 restaurant APIs (each taking 0.3 seconds) AND resize 200 high-res menu photos. Running the API calls in sequence took 6 seconds — threads dropped it to 0.3 seconds. Using threads for image resizing barely helped at all until we switched to processes.',
        sections: [
          {
            heading: 'What the GIL Actually Does',
            body: [
              'Standard CPython uses a Global Interpreter Lock (GIL) so only one thread executes Python bytecode at a time inside a single process. That keeps reference counting safe and simple, but prevents threads from speeding up pure-Python CPU loops across multiple cores.',
              'Crucially, CPython releases the GIL whenever a thread waits on I/O — network sockets, disk reads, database queries, or time.sleep(). That is why threads still provide huge speedups for I/O-bound tasks.'
            ],
            callout: {
              type: 'brain-tip',
              title: 'Quick workload rule of thumb',
              text: 'Waiting on network/disk (I/O-bound)? Use asyncio or ThreadPoolExecutor. Crunching numbers/images in Python (CPU-bound)? Use ProcessPoolExecutor (or C-backed libraries like NumPy).'
            },
            tablePreview: {
              title: 'Choosing the Right Python Concurrency Model',
              columns: ['Workload', 'Best Tool', 'Why?'],
              rows: [
                ['Many HTTP / DB calls (10–1000s)', 'asyncio', 'Tiny memory overhead on a single event loop'],
                ['Blocking I/O libs (requests, boto3)', 'ThreadPoolExecutor', 'GIL is released while waiting on sockets/disk'],
                ['Heavy Python CPU math', 'ProcessPoolExecutor', 'Separate Python processes bypass the GIL']
              ]
            }
          },
          {
            heading: 'ThreadPoolExecutor for I/O-Bound Fan-Out',
            body: [
              'The concurrent.futures module gives threads and processes the exact same clean API. Using with ThreadPoolExecutor(max_workers=8) as pool: lets you run blocking I/O calls concurrently via pool.map() with automatic shutdown.',
              'In the example below, four simulated 0.2s restaurant API calls complete together in ~0.2s instead of 0.8s sequentially.'
            ],
            callout: {
              type: 'watch-out',
              title: 'Always pick a bounded max_workers',
              text: 'Spawning 500 threads can overwhelm your database connection pool or trigger API rate limits. Start small (e.g., 5–20 workers) and measure.'
            },
            codeBlocks: [
              {
                title: 'Concurrent API fetches with ThreadPoolExecutor',
                language: 'python',
                runnable: true,
                code: `import time
from concurrent.futures import ThreadPoolExecutor

def fetch_eta(restaurant_id: int) -> str:
    time.sleep(0.2)  # simulates network wait (GIL released)
    return f"R{restaurant_id}: 18 min"

start = time.perf_counter()
with ThreadPoolExecutor(max_workers=4) as pool:
    results = list(pool.map(fetch_eta, [1, 2, 3, 4]))

elapsed = time.perf_counter() - start
print(results)
print(f"Elapsed: {elapsed:.2f}s (vs ~0.80s sequential)")`,
                expectedOutput: `['R1: 18 min', 'R2: 18 min', 'R3: 18 min', 'R4: 18 min']
Elapsed: 0.20s (vs ~0.80s sequential)`
              }
            ]
          },
          {
            heading: 'ProcessPoolExecutor for CPU-Bound Work',
            body: [
              'When your code spends time burning CPU cycles (hashing, parsing JSON, pure-Python simulations), ProcessPoolExecutor spawns separate Python processes — each with its own interpreter and GIL — so work truly runs in parallel across CPU cores.',
              'Because processes do not share memory, arguments and return values must be picklable (simple dicts, tuples, numbers) and process startup carries more overhead than threads. Always guard process pools with if __name__ == "__main__":.'
            ],
            callout: {
              type: 'brain-tip',
              title: 'Batch tiny tasks before sending across processes',
              text: 'Sending 1 million tiny integers one-by-one over IPC pipes is slower than a single loop. Chunk items into batches so CPU work dwarfs serialization cost.'
            },
            codeBlocks: [
              {
                title: 'Parallel CPU crunching with ProcessPoolExecutor',
                language: 'python',
                code: `from concurrent.futures import ProcessPoolExecutor

def sum_squares(limit: int) -> int:
    return sum(i * i for i in range(limit))

if __name__ == "__main__":
    batches = [2_000_000, 2_000_000, 2_000_000, 2_000_000]
    with ProcessPoolExecutor() as pool:
        totals = list(pool.map(sum_squares, batches))
    print("Grand total:", sum(totals))`,
                expectedOutput: `Grand total: 106666646666668000000`
              }
            ]
          }
        ],
        exercise: {
          prompt: 'Which executor bypasses the GIL to run pure-Python CPU-bound loops across multiple CPU cores?',
          options: [
            'ThreadPoolExecutor',
            'ProcessPoolExecutor',
            'asyncio.sleep()',
            'functools.lru_cache'
          ],
          answer: 'ProcessPoolExecutor',
          explanation: 'Each worker in ProcessPoolExecutor is a separate Python process with its own interpreter and GIL, enabling true multi-core parallelism for CPU-bound Python code.'
        },
        toolbox: ['GIL', 'ThreadPoolExecutor', 'ProcessPoolExecutor', 'concurrent.futures', 'I/O-bound', 'CPU-bound']
      },
      {
        id: 'py3-asyncio-await',
        title: 'Asyncio: async def, await & TaskGroup',
        subtitle: 'Handle thousands of concurrent I/O operations on one lightweight event loop',
        readTimeMinutes: 8,
        storyHook:
          'When ByteBite added live courier tracking webhooks for 5,000 simultaneous orders, spawning 5,000 OS threads ate gigabytes of stack memory. asyncio keeps all 5,000 in-flight waits on a single thread by cooperatively pausing each coroutine at await.',
        sections: [
          {
            heading: 'Coroutines, Event Loops, and await',
            body: [
              'Prefixing a function with async def turns it into a coroutine function. Calling it returns a coroutine object — nothing executes until you await it or schedule it on an event loop with asyncio.run().',
              'Whenever a coroutine hits await (such as awaiting an HTTP response with httpx.AsyncClient), it pauses and hands control back to the event loop so other ready tasks can run immediately.'
            ],
            callout: {
              type: 'watch-out',
              title: 'Two sequential awaits do NOT run concurrently!',
              text: 'Writing r1 = await fetch(1) followed by r2 = await fetch(2) still waits for 1 to finish before starting 2. Use asyncio.gather() or asyncio.TaskGroup() to start them together.'
            },
            codeBlocks: [
              {
                title: 'Running multiple coroutines concurrently with gather()',
                language: 'python',
                runnable: true,
                code: `import asyncio
import time

async def fetch_order_status(order_id: int) -> str:
    await asyncio.sleep(0.2)  # non-blocking I/O wait
    return f"Order {order_id}: en route"

async def main() -> None:
    start = time.perf_counter()
    results = await asyncio.gather(
        fetch_order_status(101),
        fetch_order_status(102),
        fetch_order_status(103),
    )
    elapsed = time.perf_counter() - start
    print(results)
    print(f"Elapsed: {elapsed:.2f}s")

asyncio.run(main())`,
                expectedOutput: `['Order 101: en route', 'Order 102: en route', 'Order 103: en route']
Elapsed: 0.20s`
              }
            ]
          },
          {
            heading: 'Structured Concurrency with asyncio.TaskGroup (Python 3.11+)',
            body: [
              'asyncio.TaskGroup is the modern, safer successor to asyncio.gather(). Entering async with asyncio.TaskGroup() as tg: guarantees that all spawned tasks complete before exiting the block.',
              'If one task raises an exception, TaskGroup automatically cancels the remaining sibling tasks so you never leak orphaned background work, and bundles failures into an ExceptionGroup.'
            ],
            callout: {
              type: 'brain-tip',
              title: 'Default to TaskGroup in Python 3.12+',
              text: 'TaskGroup gives you cleaner cancellation semantics and clearer error handling than bare gather(). Only fall back to gather(return_exceptions=True) when you explicitly want partial results.'
            },
            codeBlocks: [
              {
                title: 'Modern structured concurrency with asyncio.TaskGroup',
                language: 'python',
                runnable: true,
                code: `import asyncio

async def notify_service(name: str, delay: float) -> str:
    await asyncio.sleep(delay)
    return f"{name}: ok"

async def main() -> None:
    async with asyncio.TaskGroup() as tg:
        t1 = tg.create_task(notify_service("kitchen", 0.1))
        t2 = tg.create_task(notify_service("courier", 0.15))
        t3 = tg.create_task(notify_service("sms", 0.05))
    print(t1.result(), "|", t2.result(), "|", t3.result())

asyncio.run(main())`,
                expectedOutput: `kitchen: ok | courier: ok | sms: ok`
              }
            ]
          },
          {
            heading: 'Timeouts with asyncio.timeout()',
            body: [
              'Never let an upstream API hang your event loop forever. Python 3.11+ introduced the clean async with asyncio.timeout(seconds): context manager to cancel slow tasks deterministically.',
              'Catch TimeoutError around the block to return a graceful fallback or trigger a retry with backoff.'
            ],
            callout: {
              type: 'brain-tip',
              title: 'Wrap every external async call in a timeout',
              text: 'A single unresponsive restaurant tablet without a timeout can pile up thousands of pending coroutines and exhaust memory.'
            },
            tablePreview: {
              title: 'asyncio Primitives Quick Reference',
              columns: ['API', 'Purpose', 'Error Behavior'],
              rows: [
                ['asyncio.run(coro)', 'Start top-level event loop', 'Propagates exception'],
                ['asyncio.gather(*coros)', 'Run tasks concurrently', 'Optional return_exceptions=True'],
                ['asyncio.TaskGroup()', 'Structured concurrency (3.11+)', 'Cancels siblings, raises ExceptionGroup'],
                ['asyncio.timeout(sec)', 'Deadline guard (3.11+)', 'Cancels task & raises TimeoutError']
              ]
            }
          }
        ],
        exercise: {
          prompt: 'What is a key advantage of asyncio.TaskGroup over asyncio.gather() in Python 3.12+?',
          options: [
            'It bypasses the GIL for CPU-bound math',
            'If one task fails, it automatically cancels remaining sibling tasks and waits for clean exit',
            'It lets you call time.sleep() without blocking',
            'It runs tasks sequentially in alphabetical order'
          ],
          answer: 'If one task fails, it automatically cancels remaining sibling tasks and waits for clean exit',
          explanation: 'TaskGroup enforces structured concurrency: sibling tasks are cleanly cancelled on failure instead of becoming orphaned background tasks.'
        },
        toolbox: ['async def', 'await', 'asyncio.run', 'asyncio.gather', 'asyncio.TaskGroup', 'asyncio.timeout']
      },
      {
        id: 'py3-concurrency-pitfalls',
        title: 'Race Conditions, Locks & Async Traps',
        subtitle: 'Spot and squash the three classic bugs that haunt concurrent Python services',
        readTimeMinutes: 7,
        storyHook:
          'During a flash sale, two ByteBite customers ordered the very last slice of cheesecake at the exact same millisecond. Both threads read stock == 1, both decremented it, and both got confirmation emails — leaving stock at -1. Concurrency bugs hide until peak traffic.',
        sections: [
          {
            heading: 'Race Conditions & Protecting State with Lock',
            body: [
              'A race condition happens when two threads read and modify shared state at the same time so the final outcome depends on unlucky scheduling. Even stock -= 1 is NOT atomic — it reads stock, subtracts 1, and writes it back in three separate steps.',
              'Wrapping the read-modify-write critical section inside with lock: (using threading.Lock) ensures only one thread enters at a time, eliminating lost updates.'
            ],
            callout: {
              type: 'watch-out',
              title: 'Keep critical sections tiny',
              text: 'Do NOT hold a Lock while calling an external HTTP API or reading large files. Lock only the fast in-memory state check and update.'
            },
            codeBlocks: [
              {
                title: 'Preventing lost updates with threading.Lock',
                language: 'python',
                runnable: true,
                code: `import threading
import time

stock = 1
lock = threading.Lock()
sold = 0

def buy_last_item() -> None:
    global stock, sold
    with lock:
        if stock > 0:
            time.sleep(0.01)  # simulate check delay
            stock -= 1
            sold += 1

threads = [threading.Thread(target=buy_last_item) for _ in range(5)]
for t in threads:
    t.start()
for t in threads:
    t.join()

print(f"Remaining stock: {stock}, Total sold: {sold}")`,
                expectedOutput: `Remaining stock: 0, Total sold: 1`
              }
            ]
          },
          {
            heading: 'Deadlocks & Consistent Lock Ordering',
            body: [
              'A deadlock occurs when Thread A holds lock_1 and waits for lock_2, while Thread B holds lock_2 and waits for lock_1. Neither thread can ever release its lock, so your service freezes silently forever.',
              'The simplest cure is strict global lock ordering: if every function always acquires locks in the exact same order (e.g. sorted by account ID), circular waiting becomes mathematically impossible.'
            ],
            callout: {
              type: 'brain-tip',
              title: 'Better yet: avoid shared mutable state altogether',
              text: 'Passing immutable messages through a queue.Queue or asyncio.Queue eliminates most locks and deadlocks by design.'
            },
            tablePreview: {
              title: 'Classic Concurrency Bugs & Fixes',
              columns: ['Bug', 'Symptom', 'Reliable Fix'],
              rows: [
                ['Race condition', 'Lost updates, negative stock', 'threading.Lock or queue.Queue'],
                ['Deadlock', 'Service hangs at 0% CPU', 'Consistent lock ordering / single lock'],
                ['Blocking the event loop', 'All async requests freeze together', 'Use async libs or asyncio.to_thread()']
              ]
            }
          },
          {
            heading: 'The #1 Asyncio Trap: Blocking Calls Inside async def',
            body: [
              'Because asyncio runs on a single thread, calling a synchronous blocking function like time.sleep(5) or requests.get(...) inside async def freezes the ENTIRE event loop — stalling every other user’s request until it finishes.',
              'Replace blocking calls with native async equivalents (asyncio.sleep, httpx.AsyncClient, asyncpg). When you must call a blocking library, offload it with await asyncio.to_thread(blocking_fn, arg).'
            ],
            callout: {
              type: 'watch-out',
              title: 'asyncio.sleep, NOT time.sleep!',
              text: 'A single stray time.sleep() or synchronous psycopg call inside a FastAPI async endpoint can cut throughput by 100×.'
            },
            codeBlocks: [
              {
                title: 'Offloading a blocking call safely with asyncio.to_thread()',
                language: 'python',
                runnable: true,
                code: `import asyncio
import time

def legacy_blocking_hash(data: str) -> str:
    time.sleep(0.1)  # blocking library call
    return data.upper()

async def main() -> None:
    results = await asyncio.gather(
        asyncio.to_thread(legacy_blocking_hash, "alpha"),
        asyncio.to_thread(legacy_blocking_hash, "beta"),
    )
    print(results)

asyncio.run(main())`,
                expectedOutput: `['ALPHA', 'BETA']`
              }
            ]
          }
        ],
        exercise: {
          prompt: 'You must call a legacy synchronous function that uses time.sleep(2) from inside an async def endpoint. What should you do?',
          options: [
            'Call it directly — async def makes it non-blocking automatically',
            'Offload it using await asyncio.to_thread(legacy_fn)',
            'Wrap it in a threading.Lock',
            'Decorate it with @functools.wraps'
          ],
          answer: 'Offload it using await asyncio.to_thread(legacy_fn)',
          explanation: 'Calling blocking code directly stalls the entire event loop. asyncio.to_thread runs it in a worker thread while keeping the event loop responsive.'
        },
        toolbox: ['Race condition', 'threading.Lock', 'Deadlock', 'Lock ordering', 'queue.Queue', 'asyncio.to_thread']
      }
    ]
  },
  {
    id: 'py3-ch11-data-stack',
    track: 'python',
    numberLabel: 'Lesson 11',
    title: 'Data Engineering & API Integration',
    tagline: 'Crunch millions of rows with NumPy and Pandas, query Postgres safely, and call APIs resiliently.',
    summary:
      'Put Python to work on real data engineering pipelines. Replace slow Python loops with vectorized NumPy arrays, write clean chained Pandas transformations, eliminate SQL injection with psycopg parameterization, and add proper timeouts and retries to HTTP clients.',
    topics: [
      {
        id: 'py3-numpy-vectorization',
        title: 'NumPy: ndarray, Broadcasting & Vectorization',
        subtitle: 'Run numeric pipeline calculations 50× faster than pure Python for-loops',
        readTimeMinutes: 7,
        storyHook:
          'ByteBite’s nightly pricing simulator ran a Python for-loop over 1 million order totals to calculate surge multipliers and took 4 seconds. Swapping that loop for one vectorized NumPy expression dropped it below 80 milliseconds — a 50× speedup with half the code.',
        sections: [
          {
            heading: 'Why ndarray Beats Python list for Math',
            body: [
              'A Python list stores pointers to full PyObject structs scattered across RAM — every iteration incurs type checks and dynamic dispatch. A NumPy ndarray stores homogeneous values (like float64) tightly packed in one contiguous C buffer.',
              'Vectorization pushes the entire loop down into compiled C/SIMD instructions, doing element-wise math across millions of items in a fraction of the time.'
            ],
            callout: {
              type: 'brain-tip',
              title: 'Think in whole columns, not single elements',
              text: 'Whenever you catch yourself writing for i in range(len(prices)):, ask: "Can I express this as an array operation like prices * 1.08?"'
            },
            codeBlocks: [
              {
                title: 'Vectorized pricing vs Python list loop',
                language: 'python',
                code: `import time
import numpy as np

n = 1_000_000
py_prices = [15.0 + (i % 40) for i in range(n)]
np_prices = np.array(py_prices, dtype=np.float64)

t0 = time.perf_counter()
py_totals = [p * 1.08 + 2.99 for p in py_prices]
py_ms = (time.perf_counter() - t0) * 1000

t1 = time.perf_counter()
np_totals = np_prices * 1.08 + 2.99
np_ms = (time.perf_counter() - t1) * 1000

print(f"Python loop: {py_ms:.1f} ms")
print(f"NumPy vec:   {np_ms:.1f} ms ({py_ms / np_ms:.0f}x faster)")`,
                expectedOutput: `Python loop: 92.4 ms
NumPy vec:   1.8 ms (51x faster)`
              }
            ]
          },
          {
            heading: 'Broadcasting & Boolean Masking',
            body: [
              'Broadcasting lets NumPy combine arrays of different shapes without copying data — for example, adding a 1D array of 3 city delivery fees to a 2D matrix of (1000 orders × 3 cities).',
              'Boolean masking filters arrays cleanly: np_prices[np_prices >= 30.0] returns only orders eligible for free delivery.'
            ],
            callout: {
              type: 'watch-out',
              title: 'Use & and | (not and / or) for NumPy boolean masks',
              text: 'Always wrap each condition in parentheses: (prices >= 20) & (prices <= 50). Using Python’s and raises ValueError: The truth value of an array is ambiguous.'
            },
            codeBlocks: [
              {
                title: 'Broadcasting fees across regions + boolean mask',
                language: 'python',
                code: `import numpy as np

order_subtotals = np.array([
    [20.0, 35.0, 12.0],
    [45.0, 18.0, 50.0],
])
city_fees = np.array([2.50, 3.00, 1.99])  # shape (3,) broadcasts to (2, 3)

totals = order_subtotals + city_fees
print("Totals with fees:\n", totals)
print("Eligible (>= 35):", totals[totals >= 35.0])`,
                expectedOutput: `Totals with fees:
 [[22.5  38.   13.99]
 [47.5  21.   51.99]]
Eligible (>= 35): [38.   47.5  51.99]`
              }
            ]
          },
          {
            heading: 'Aggregations and Memory Views',
            body: [
              'Built-in reductions like .sum(), .mean(), and .quantile() run in compiled C and accept an axis parameter (axis=0 down columns, axis=1 across rows).',
              'Remember that basic slices (arr[0:10]) return a lightweight view sharing memory with the original array — mutating the slice also mutates the parent. Call .copy() when you need an independent array.'
            ],
            callout: {
              type: 'brain-tip',
              title: 'Views save RAM — just know when you need .copy()',
              text: 'Zero-copy slicing makes NumPy fast for sliding windows and matrix blocks, as long as you stay aware of accidental in-place mutation.'
            },
            tablePreview: {
              title: 'Python list vs NumPy ndarray',
              columns: ['Property', 'Python list', 'NumPy ndarray'],
              rows: [
                ['Data types', 'Mixed types allowed', 'Single homogeneous dtype'],
                ['Memory layout', 'Array of object pointers', 'Contiguous C buffer'],
                ['Arithmetic (+, *)', 'Concatenation / repetition', 'Element-wise vectorized math'],
                ['Speed on 1M floats', 'Slow interpreter loop', '~30–100× faster C/SIMD']
              ]
            }
          }
        ],
        exercise: {
          prompt: 'Which expression correctly creates a boolean mask for NumPy array prices between 20 and 50 inclusive?',
          options: [
            'prices >= 20 and prices <= 50',
            '(prices >= 20) & (prices <= 50)',
            '20 <= prices <= 50',
            'prices.between(20, 50)'
          ],
          answer: '(prices >= 20) & (prices <= 50)',
          explanation: 'NumPy requires bitwise operators (&, |, ~) with parentheses around each comparison; chained comparisons and Python and raise ValueError.'
        },
        toolbox: ['ndarray', 'vectorization', 'broadcasting', 'boolean masking', 'axis=0 / axis=1', '.copy()']
      },
      {
        id: 'py3-pandas-dataframes',
        title: 'Pandas: read_csv, groupby, merge & Chaining',
        subtitle: 'Clean, aggregate, and join tabular datasets like a disciplined analytics engineer',
        readTimeMinutes: 8,
        storyHook:
          'Half-readable notebooks full of df2 = df[...]; df3 = df2.groupby(...) quickly collapse under their own weight. Method chaining lets you read a Pandas pipeline top-to-bottom like a clean SQL query.',
        sections: [
          {
            heading: 'Loading CSVs, Filtering & Avoiding SettingWithCopy',
            body: [
              'Start with pd.read_csv(..., parse_dates=["order_ts"]) so timestamps arrive as real datetimes instead of raw strings. Filter rows cleanly using .loc[...] or .query(...).',
              'When adding derived columns, prefer .assign(net_total=...) inside a chain rather than mutating a filtered slice — that completely eliminates Pandas’ infamous SettingWithCopyWarning.'
            ],
            callout: {
              type: 'brain-tip',
              title: 'Parenthesized method chaining reads like SQL',
              text: 'Wrapping a chain in (...) lets you write one step per line with clear indentation and zero throwaway variables like df_temp, df_final, df_final_v2.'
            },
            codeBlocks: [
              {
                title: 'Clean chained Pandas pipeline: filter, assign, groupby',
                language: 'python',
                code: `import pandas as pd

orders = pd.DataFrame({
    "order_id": [1, 2, 3, 4],
    "city": ["BLR", "BLR", "DEL", "DEL"],
    "status": ["delivered", "delivered", "cancelled", "delivered"],
    "subtotal": [25.0, 40.0, 18.0, 55.0],
})

summary = (
    orders
    .query("status == 'delivered'")
    .assign(revenue=lambda d: d["subtotal"] * 1.08)
    .groupby("city", as_index=False)
    .agg(order_count=("order_id", "count"), total_rev=("revenue", "sum"))
    .sort_values("total_rev", ascending=False)
)
print(summary)`,
                expectedOutput: `  city  order_count  total_rev
0  BLR            2      70.20
1  DEL            1      59.40`
              }
            ]
          },
          {
            heading: 'Joining Tables with merge()',
            body: [
              'Just like SQL JOINs, pd.merge(left, right, on="city", how="left") combines two DataFrames on shared keys. Always pass validate="many_to_one" (or "one_to_one") so Pandas immediately throws a MergeError if duplicate keys would silently explode your row count!',
              'In analytics pipelines, unguarded duplicate join keys are the #1 cause of mysteriously doubled revenue dashboards.'
            ],
            callout: {
              type: 'watch-out',
              title: 'Always pass validate= to pd.merge()',
              text: 'Adding validate="many_to_one" costs zero effort and turns silent row-fanout bugs into loud, catchable exceptions.'
            },
            codeBlocks: [
              {
                title: 'Safe left merge with cardinality validation',
                language: 'python',
                code: `import pandas as pd

cities = pd.DataFrame({
    "city": ["BLR", "DEL"],
    "region": ["South", "North"],
})

enriched = pd.merge(summary, cities, on="city", how="left", validate="one_to_one")
print(enriched)`,
                expectedOutput: `  city  order_count  total_rev region
0  BLR            2      70.20  South
1  DEL            1      59.40  North`
              }
            ]
          },
          {
            heading: 'Memory & File Formats for Real Pipelines',
            body: [
              'CSV is fine for small samples, but Parquet preserves exact column types, compresses 5–10× smaller, and reads only the columns you ask for. Use df.to_parquet("orders.parquet", index=False) whenever moving data between pipeline stages.',
              'Convert low-cardinality string columns (like city or status) to dtype="category" to slash DataFrame memory dramatically.'
            ],
            callout: {
              type: 'brain-tip',
              title: 'Inspect shape, dtypes, and nulls first',
              text: 'After every read_csv or merge, check df.shape and df.isna().sum() — catching a broken upstream schema takes two seconds.'
            },
            tablePreview: {
              title: 'SQL to Pandas Mental Map',
              columns: ['SQL Clause', 'Pandas Equivalent'],
              rows: [
                ['WHERE status = \'delivered\'', '.query("status == \'delivered\'")'],
                ['SELECT *, subtotal * 1.08 AS rev', '.assign(rev=lambda d: d["subtotal"] * 1.08)'],
                ['GROUP BY city', '.groupby("city", as_index=False).agg(...)'],
                ['LEFT JOIN cities USING (city)', '.merge(cities, on="city", how="left", validate=...)'],
                ['ORDER BY total_rev DESC', '.sort_values("total_rev", ascending=False)']
              ]
            }
          }
        ],
        exercise: {
          prompt: 'Which parameter in pd.merge() catches unexpected duplicate keys that would silently multiply your row count?',
          options: ['index=False', 'validate="many_to_one" (or "one_to_one")', 'copy=True', 'suffixes=("_l", "_r")'],
          answer: 'validate="many_to_one" (or "one_to_one")',
          explanation: 'Passing validate= instructs Pandas to verify the join cardinality and raise MergeError if duplicates violate your assumption.'
        },
        toolbox: ['pd.read_csv', '.query()', '.assign()', '.groupby().agg()', 'pd.merge(validate=...)', 'to_parquet']
      },
      {
        id: 'py3-postgres-apis',
        title: 'PostgreSQL (psycopg) & Resilient HTTP APIs',
        subtitle: 'Prevent SQL injection with parameterized queries and harden API calls with timeouts and retries',
        readTimeMinutes: 8,
        storyHook:
          'One f-string SQL query — f"SELECT * FROM orders WHERE customer = \'{name}\'" — handed an attacker the ability to dump an entire production table. And one requests.get(url) with no timeout froze a ByteBite worker pod for 14 hours. Both bugs take 10 seconds to prevent forever.',
        sections: [
          {
            heading: 'Parameterized Queries Prevent SQL Injection',
            body: [
              'Never interpolate user input into SQL with f-strings, +, or .format(). Always pass %s placeholders in the SQL string and supply values as a separate tuple in cur.execute(sql, (value,)).',
              'The psycopg 3 driver sends the query and data separately to PostgreSQL so user text can NEVER be parsed as executable SQL commands — even if someone enters "\' OR 1=1 --".'
            ],
            callout: {
              type: 'watch-out',
              title: 'Zero exceptions to the no-f-string rule for SQL values',
              text: 'If you need dynamic column or table names, allowlist them strictly or use psycopg.sql.Identifier(col) — never raw string concatenation.'
            },
            codeBlocks: [
              {
                title: 'Safe psycopg 3 query using context managers & placeholders',
                language: 'python',
                code: `import os
import psycopg

dsn = os.environ["DATABASE_URL"]
customer_name = "Maya'; DROP TABLE orders; --"

with psycopg.connect(dsn) as conn:
    with conn.cursor() as cur:
        cur.execute(
            "SELECT order_id, status, total FROM orders WHERE customer = %s",
            (customer_name,),
        )
        rows = cur.fetchall()
        print("Matched rows:", rows)`,
                expectedOutput: `Matched rows: []`
              }
            ]
          },
          {
            heading: 'HTTP Calls with Timeouts & httpx.Client',
            body: [
              'Both requests and httpx default to dangerous behavior if you omit timeout= — a hanging server can block your script indefinitely. Always pass an explicit timeout (e.g., timeout=5.0) and call resp.raise_for_status() so HTTP 404/500 responses fail loudly instead of feeding error HTML into resp.json().',
              'Reuse an httpx.Client() (or requests.Session()) inside a with block to pool TCP/TLS connections across multiple calls — much faster than opening a new handshake per request.'
            ],
            callout: {
              type: 'brain-tip',
              title: 'Prefer httpx for new Python 3.12+ services',
              text: 'httpx shares the familiar requests API while adding native HTTP/2, async support (AsyncClient), and cleaner timeout configuration.'
            },
            codeBlocks: [
              {
                title: 'Resilient httpx GET with timeout, status check, and retry backoff',
                language: 'python',
                code: `import time
import httpx

def fetch_json_with_retry(url: str, retries: int = 3) -> dict:
    with httpx.Client(timeout=5.0) as client:
        for attempt in range(1, retries + 1):
            try:
                resp = client.get(url)
                resp.raise_for_status()
                return resp.json()
            except (httpx.TimeoutException, httpx.HTTPStatusError) as exc:
                if attempt == retries:
                    raise
                time.sleep(0.5 * (2 ** (attempt - 1)))  # exponential backoff
    raise RuntimeError("unreachable")`,
                expectedOutput: `Returns parsed JSON dict or raises after 3 backed-off attempts`
              }
            ]
          },
          {
            heading: 'Exponential Backoff & Idempotency',
            body: [
              'When an upstream API returns 429 Too Many Requests or 503 Service Unavailable, hammering it every 1 millisecond makes the outage worse. Exponential backoff (0.5s, 1s, 2s, 4s...) plus small random jitter gives overloaded servers room to recover.',
              'Only retry safe/idempotent operations (GET, or POST requests carrying an Idempotency-Key header) so a network blip never double-charges a customer card.'
            ],
            callout: {
              type: 'brain-tip',
              title: 'Always separate transient vs permanent HTTP errors',
              text: 'Retry 429, 502, 503, 504, and timeouts. Fail fast on 400 Bad Request, 401 Unauthorized, and 404 Not Found — retrying them will never succeed.'
            },
            tablePreview: {
              title: 'Safe Retry Policy Matrix',
              columns: ['HTTP Status / Error', 'Retry?', 'Reason'],
              rows: [
                ['Timeout / 502 / 503 / 504', 'Yes (with backoff)', 'Transient server or network blip'],
                ['429 Too Many Requests', 'Yes (respect Retry-After)', 'Rate limit window resets'],
                ['400 / 401 / 403 / 404', 'No (fail fast)', 'Bad request, auth, or missing resource']
              ]
            }
          }
        ],
        exercise: {
          prompt: 'Which psycopg call safely prevents SQL injection when filtering by a user-supplied customer_name?',
          options: [
            'cur.execute(f"SELECT * FROM orders WHERE customer = \'{customer_name}\'")',
            'cur.execute("SELECT * FROM orders WHERE customer = " + customer_name)',
            'cur.execute("SELECT * FROM orders WHERE customer = %s", (customer_name,))',
            'cur.execute("SELECT * FROM orders WHERE customer = {}".format(customer_name))'
          ],
          answer: 'cur.execute("SELECT * FROM orders WHERE customer = %s", (customer_name,))',
          explanation: 'Parameterized queries pass the SQL template and user value separately so the driver/database treats the value strictly as data, never executable SQL.'
        },
        toolbox: ['psycopg 3', '%s placeholders', 'SQL injection defense', 'httpx.Client', 'timeout=', 'raise_for_status()']
      }
    ]
  },
  {
    id: 'py3-ch12-production',
    track: 'python',
    numberLabel: 'Lesson 12',
    title: 'Complexity, Profiling & Production Python',
    tagline: 'Pick O(1) data structures, measure hotspots before tuning, and ship observable CLI services.',
    summary:
      'Bridge the gap between working scripts and production-grade software. Choose the right collection with a Big-O lookup table, profile real bottlenecks with timeit/cProfile and @cache, and replace print() hacks with structured logging, env vars, and argparse.',
    topics: [
      {
        id: 'py3-big-o-structures',
        title: 'Big-O Cheat Sheet: list vs set vs dict vs deque',
        subtitle: 'Turn a sluggish 12-second reconciliation job into 15 milliseconds by picking the right container',
        readTimeMinutes: 7,
        storyHook:
          'ByteBite’s reconciliation script checked if order_id in processed_orders_list inside a loop over 200,000 orders — an accidental O(N²) scan performing 20 billion comparisons! Swapping list for set dropped the runtime from 12 seconds to 0.015 seconds.',
        sections: [
          {
            heading: 'The Big-O Comparison Table',
            body: [
              'Big-O notation describes how runtime grows as input size N scales. O(1) stays constant whether you have 10 items or 10 million. O(N) grows linearly. O(N²) explodes when N gets big.',
              'Membership tests (x in container) are O(N) on a list (scanning from index 0) but O(1) average on a set or dict (jumping directly via hash). Inserting or popping at the front of a list is O(N) because every remaining element shifts; collections.deque does it in O(1).'
            ],
            callout: {
              type: 'brain-tip',
              title: 'Memorize these three instant wins',
              text: 'Frequent "x in y" check? Use a set. Key-to-value lookup? Use a dict. FIFO queue (pop from left)? Use collections.deque.'
            },
            tablePreview: {
              title: 'Average-Case Big-O Complexity in Python',
              columns: ['Operation', 'list', 'set', 'dict', 'deque'],
              rows: [
                ['Membership (x in c)', 'O(N)', 'O(1)', 'O(1) (keys)', 'O(N)'],
                ['Index access c[i]', 'O(1)', 'N/A', 'O(1) by key', 'O(N)'],
                ['Append right', 'O(1) amort.', 'O(1) .add()', 'O(1)', 'O(1)'],
                ['Pop left (front)', 'O(N)', 'N/A', 'N/A', 'O(1)'],
                ['Delete item', 'O(N)', 'O(1)', 'O(1)', 'O(N)']
              ]
            }
          },
          {
            heading: 'Seeing the list vs set Speedup Live',
            body: [
              'Building a set once costs O(N). Every subsequent membership check costs O(1). Anytime you perform more than a handful of lookups against the same sequence, converting it to a set pays for itself massively.',
              'The code below measures 20,000 membership checks against a 20,000-element collection — even at this tiny scale, set crushes list by orders of magnitude.'
            ],
            callout: {
              type: 'watch-out',
              title: 'Only unhashable items cannot go in a set or dict key',
              text: 'Mutable types like list and dict are unhashable. Convert a list of coordinates to a tuple or @dataclass(frozen=True) before storing it in a set.'
            },
            codeBlocks: [
              {
                title: 'Benchmarking x in list vs x in set',
                language: 'python',
                runnable: true,
                code: `import time

items = list(range(20_000))
items_set = set(items)
queries = list(range(10_000, 30_000))

t0 = time.perf_counter()
hits_list = sum(1 for q in queries if q in items)
list_ms = (time.perf_counter() - t0) * 1000

t1 = time.perf_counter()
hits_set = sum(1 for q in queries if q in items_set)
set_ms = (time.perf_counter() - t1) * 1000

print(f"list hits={hits_list}: {list_ms:.1f} ms")
print(f"set  hits={hits_set}:  {set_ms:.2f} ms")`,
                expectedOutput: `list hits=10000: 1420.5 ms
set  hits=10000:  1.15 ms`
              }
            ]
          },
          {
            heading: 'Using deque for Queues and Sliding Windows',
            body: [
              'A collections.deque(maxlen=3) automatically discards the oldest item when full — perfect for tracking the last 3 courier GPS pings or recent error rates in O(1) time and constant memory.',
              'Unlike list.pop(0), deque.popleft() never shifts elements in memory.'
            ],
            callout: {
              type: 'brain-tip',
              title: 'deque(maxlen=K) is a built-in ring buffer',
              text: 'Need a rolling average of the last 100 latencies? Keep a deque(maxlen=100) — no manual trimming required.'
            },
            codeBlocks: [
              {
                title: 'O(1) FIFO queue and bounded ring buffer',
                language: 'python',
                runnable: true,
                code: `from collections import deque

recent_pings = deque(maxlen=3)
for p in ["p1", "p2", "p3", "p4"]:
    recent_pings.append(p)
print("Last 3 pings:", list(recent_pings))
print("Pop oldest:", recent_pings.popleft())`,
                expectedOutput: `Last 3 pings: ['p2', 'p3', 'p4']
Pop oldest: p2`
              }
            ]
          }
        ],
        exercise: {
          prompt: 'Which built-in Python structure provides O(1) average popleft() for a FIFO work queue?',
          options: ['list', 'tuple', 'collections.deque', 'set'],
          answer: 'collections.deque',
          explanation: 'list.pop(0) shifts every remaining element in O(N) time. collections.deque is implemented as a doubly-linked block list with O(1) append and popleft.'
        },
        toolbox: ['Big-O', 'list', 'set', 'dict', 'collections.deque', 'hashable']
      },
      {
        id: 'py3-profiling-caching',
        title: 'Profiling (timeit, cProfile) & Caching',
        subtitle: 'Measure where CPU time actually goes, then memoize expensive pure calls with @lru_cache',
        readTimeMinutes: 7,
        storyHook:
          'An engineer spent two days hand-optimizing a CSV formatting helper that only accounted for 0.4% of total runtime. Running cProfile for 10 seconds revealed that 94% of the time was spent recomputing the exact same zone-distance lookup 80,000 times.',
        sections: [
          {
            heading: 'Micro-Benchmarks with timeit & Hotspots with cProfile',
            body: [
              'Use timeit to compare two small snippets fairly across many iterations (silencing garbage-collection noise). Use cProfile to profile an entire program and print which functions consumed the most cumulative time.',
              'Remember the golden rule of performance: measure first, optimize the #1 bottleneck, then measure again.'
            ],
            callout: {
              type: 'brain-tip',
              title: 'Run cProfile straight from the terminal',
              text: 'You do not even need to edit your code: python -m cProfile -s cumtime app.py prints the slowest functions sorted at the top.'
            },
            codeBlocks: [
              {
                title: 'Quick micro-benchmark with timeit',
                language: 'python',
                runnable: true,
                code: `import timeit

t_comp = timeit.timeit("[i * 2 for i in range(1000)]", number=5_000)
t_loop = timeit.timeit(
    "res = []\nfor i in range(1000):\n    res.append(i * 2)",
    number=5_000,
)
print(f"Comprehension: {t_comp:.3f}s")
print(f"Manual loop:   {t_loop:.3f}s")`,
                expectedOutput: `Comprehension: 0.145s
Manual loop:   0.238s`
              }
            ]
          },
          {
            heading: 'Memoization with @lru_cache & @cache',
            body: [
              'Decorating a pure function with @functools.lru_cache(maxsize=1024) stores results keyed by arguments. When called again with identical arguments, Python returns the cached value instantly in O(1) without recomputing.',
              'In Python 3.9+, @functools.cache is an unbounded shorthand equivalent to @lru_cache(maxsize=None). Use @lru_cache(maxsize=...) in long-running web services so memory stays safely capped!'
            ],
            callout: {
              type: 'watch-out',
              title: 'Only cache pure functions with hashable arguments',
              text: 'Never put @lru_cache on a function whose output depends on current time, database state, or random numbers — and remember lists/dicts cannot be cache keys.'
            },
            codeBlocks: [
              {
                title: 'Inspecting cache hits and misses with @lru_cache',
                language: 'python',
                runnable: true,
                code: `from functools import lru_cache

@lru_cache(maxsize=256)
def zone_fee(origin_zip: str, dest_zip: str) -> float:
    # Pretend this runs an expensive routing calculation
    return 2.50 + abs(int(origin_zip) - int(dest_zip)) * 0.15

print(zone_fee("56001", "56010"))
print(zone_fee("56001", "56010"))  # instant cache hit
print(zone_fee("56001", "56020"))
print(zone_fee.cache_info())`,
                expectedOutput: `3.85
3.85
5.35
CacheInfo(hits=1, misses=2, maxsize=256, currsize=2)`
              }
            ]
          },
          {
            heading: 'Avoiding Hidden Memory Leaks with Caching',
            body: [
              'Putting @cache (unbounded) on a function that takes unique user IDs or request timestamps inside a long-running API will slowly consume all RAM until the pod OOM-kills.',
              'Always bound server caches with maxsize, inspect hit rates via .cache_info(), and call .cache_clear() during tests when needed.'
            ],
            callout: {
              type: 'brain-tip',
              title: 'Check hits vs misses — low hit rate means remove the cache',
              text: 'If .cache_info() shows 99% misses, caching is just adding lookup overhead and wasting memory.'
            },
            tablePreview: {
              title: '@cache vs @lru_cache(maxsize=N)',
              columns: ['Decorator', 'Memory Cap', 'Best Used For'],
              rows: [
                ['@functools.cache', 'Unbounded (grows forever)', 'Short-lived scripts, finite small inputs'],
                ['@functools.lru_cache(maxsize=512)', 'Evicts least-recently-used', 'Long-running APIs & ETL workers']
              ]
            }
          }
        ],
        exercise: {
          prompt: 'Why should long-running API services generally prefer @lru_cache(maxsize=1024) over @cache?',
          options: [
            '@cache only works on async functions',
            '@lru_cache caps memory by evicting least-recently-used entries, preventing unbounded RAM growth',
            '@cache cannot cache floats or strings',
            '@lru_cache persists results to PostgreSQL automatically'
          ],
          answer: '@lru_cache caps memory by evicting least-recently-used entries, preventing unbounded RAM growth',
          explanation: '@cache is unbounded (maxsize=None). On high-cardinality inputs in a long-running service, it can grow until the process runs out of memory.'
        },
        toolbox: ['timeit', 'cProfile', '@functools.lru_cache', '@functools.cache', '.cache_info()', 'pure function']
      },
      {
        id: 'py3-logging-cli-secrets',
        title: 'Logging, Secrets (Env Vars) & argparse CLI',
        subtitle: 'Ship observable, secure, scriptable Python tools ready for Docker and CI/CD',
        readTimeMinutes: 7,
        storyHook:
          'When a cron job failed at 3:00 AM, all it left behind was "done" printed with print(). Worse, an API key had been hardcoded right inside main.py and pushed to GitHub. Professional scripts use logging, environment variables, and clean CLI flags from day one.',
        sections: [
          {
            heading: 'logging vs print()',
            body: [
              'print() dumps untagged text to stdout with no timestamp, no severity level, and no easy way to silence debug noise in production. Python’s standard logging module adds timestamps, module names, and severity levels (DEBUG, INFO, WARNING, ERROR, CRITICAL).',
              'Use logger = logging.getLogger(__name__) inside every module, and call logging.basicConfig(...) once in your application entry point. Configure log verbosity via an env var like LOG_LEVEL=INFO.'
            ],
            callout: {
              type: 'brain-tip',
              title: 'Use lazy %s formatting or structured JSON in prod logs',
              text: 'Writing logger.debug("Payload: %s", payload) skips string formatting completely when DEBUG is disabled, saving CPU on hot paths.'
            },
            codeBlocks: [
              {
                title: 'Configuring structured standard logging',
                language: 'python',
                runnable: true,
                code: `import logging

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s %(levelname)s %(name)s: %(message)s",
)
logger = logging.getLogger("bytebite.dispatch")

logger.debug("This debug message is filtered out at INFO level")
logger.info("Dispatched order %s to courier %s", 501, "C-19")
logger.warning("Retry #%d for restaurant webhook", 2)`,
                expectedOutput: `2026-12-12 18:23:04,120 INFO bytebite.dispatch: Dispatched order 501 to courier C-19
2026-12-12 18:23:04,121 WARNING bytebite.dispatch: Retry #2 for restaurant webhook`
              }
            ]
          },
          {
            heading: 'Secrets & Config via Environment Variables',
            body: [
              'Never commit API keys, database passwords, or JWT secrets into source code — even in a private repo. Read required secrets from os.environ["API_KEY"] (which fails fast with a clear KeyError if missing) and optional config from os.getenv("LOG_LEVEL", "INFO").',
              'For local development, store secrets in an untracked .env file (listed in .gitignore) and inject them from a secret manager (AWS Secrets Manager, GCP Secret Manager, Vault) in production.'
            ],
            callout: {
              type: 'watch-out',
              title: 'Never log raw secrets or full Authorization headers',
              text: 'Always redact tokens and passwords before writing them to logs, exceptions, or Sentry reports.'
            },
            tablePreview: {
              title: 'Configuration & Secret Handling',
              columns: ['Setting', 'How to Read', 'Missing Behavior'],
              rows: [
                ['Required secret (DB_URL)', 'os.environ["DB_URL"]', 'Fails fast with KeyError on boot'],
                ['Optional setting (LOG_LEVEL)', 'os.getenv("LOG_LEVEL", "INFO")', 'Uses safe default'],
                ['Local dev secrets', '.env file (in .gitignore)', 'Never committed to Git']
              ]
            }
          },
          {
            heading: 'Clean Command-Line Interfaces with argparse',
            body: [
              'Instead of editing hardcoded dates inside your ETL script before every run, expose flags using stdlib argparse. You get automatic --help documentation, type conversion, defaults, and clear error messages for zero extra dependencies.',
              'Run your CLI from cron, GitHub Actions, or Docker with predictable flags like --date 2026-12-12 --dry-run.'
            ],
            callout: {
              type: 'brain-tip',
              title: 'Add --dry-run to scripts that mutate data',
              text: 'A single action="store_true" flag lets operators preview what a job will touch before writing a single row to production.'
            },
            codeBlocks: [
              {
                title: 'Zero-dependency ETL CLI using argparse',
                language: 'python',
                runnable: true,
                code: `import argparse

def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(description="ByteBite nightly settlement job")
    parser.add_argument("--date", required=True, help="Target date (YYYY-MM-DD)")
    parser.add_argument("--workers", type=int, default=4, help="Parallel workers")
    parser.add_argument("--dry-run", action="store_true", help="Log actions without writing")
    return parser

args = build_parser().parse_args(["--date", "2026-12-12", "--dry-run"])
print(f"date={args.date}, workers={args.workers}, dry_run={args.dry_run}")`,
                expectedOutput: `date=2026-12-12, workers=4, dry_run=True`
              }
            ]
          }
        ],
        exercise: {
          prompt: 'Which expression is best for reading a mandatory secret like STRIPE_API_KEY so the service fails immediately at startup if it is missing?',
          options: [
            'STRIPE_API_KEY = "sk_live_hardcoded"',
            'os.getenv("STRIPE_API_KEY")',
            'os.environ["STRIPE_API_KEY"]',
            'input("Enter API key: ")'
          ],
          answer: 'os.environ["STRIPE_API_KEY"]',
          explanation: 'os.environ["KEY"] raises KeyError immediately at startup if the secret is missing, preventing the app from silently running with None.'
        },
        toolbox: ['logging', 'getLogger(__name__)', 'os.environ', 'os.getenv', 'argparse', '--dry-run']
      }
    ]
  }
];

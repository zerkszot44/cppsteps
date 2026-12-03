@chapter 1 | C++ basics
@intro Statements, printing, comments, variables, reading input and simple math.

@lesson 1.1 | Statements and the main function
## Statements
A **statement** is one step in your program. It is like one sentence.

```cpp
std::cout << "Hi!\n";   // one statement
int age = 12;           // another statement
```

Most statements end with a semicolon `;`.

## The main function
Statements live inside **functions**. A function is a named group of statements.

Every C++ program must have exactly one function called `main`. When your program starts, it runs `main`, top to bottom.

```cpp
#include <iostream>

int main()
{
    std::cout << "Step 1\n";
    std::cout << "Step 2\n";
    std::cout << "Step 3\n";
    return 0;
}
```

```output
Step 1
Step 2
Step 3
```

:::key
The program starts at the top of `main` and runs one statement at a time, in order.
:::

## The shape of a program
- `#include <...>` lines go at the top. They load tools.
- `int main()` starts the main function.
- `{` opens the body. `}` closes it.
- `return 0;` ends `main` and says "everything went fine".

:::term Syntax
The grammar rules of a language. A **syntax error** means you broke a rule, like forgetting a `;` or a `}`. The compiler will tell you.
:::

## Spaces and new lines
C++ mostly ignores extra spaces and blank lines. These two do the same thing:

```cpp
std::cout << "Hello\n";
std::cout    <<    "Hello\n"   ;
```

We use spaces and indenting (moving code to the right) to make code easy for **people** to read.

:::best
Indent everything inside `{ }` by 4 spaces. It makes it easy to see what belongs where.
:::

@lesson 1.2 | Printing with std::cout
## Showing text
`std::cout` means "character output". It shows things on the screen.

Use `<<` to send things to it. Think of `<<` as an arrow pointing to the screen.

```cpp
std::cout << "Hello!";
```

## Printing numbers
Numbers do not need quotes.

```cpp
std::cout << 42;
```

```output
42
```

## Chaining
You can send many things in one line with more `<<`.

```cpp
std::cout << "Score: " << 100 << " points";
```

```output
Score: 100 points
```

## New lines
Text does not move to a new line by itself. Use `\n` (inside quotes) to start a new line.

```cpp
std::cout << "Line one\n";
std::cout << "Line two\n";
```

```output
Line one
Line two
```

You may also see `std::endl`. It also ends the line:

```cpp
std::cout << "Hello" << std::endl;
```

:::best
Prefer `'\n'` or `"\n"` over `std::endl`. `std::endl` also forces the text out right away, which makes printing slower. You almost never need that.
:::

## Tired of typing std::?
`std::` means "from the **standard library**" — the toolbox that comes with C++.

You might see `using namespace std;` at the top of some code. Then you can write `cout` instead of `std::cout`.

:::warn
This guide always writes `std::`. In big programs, `using namespace std;` can cause name clashes. Writing `std::` is clearer and safer.
:::

@lesson 1.3 | Comments
## Notes for people
A **comment** is a note in your code. The computer ignores it completely.

```cpp
// This is a one-line comment.
std::cout << "Hi\n"; // a comment can go at the end of a line too
```

Everything after `//` on that line is ignored.

## Many-line comments
Use `/*` to start and `*/` to end.

```cpp
/* This comment
   goes over
   many lines. */
```

## What makes a good comment?
Good comments explain **why**, not just what.

```cpp bad
x = x + 1; // add one to x
```

```cpp good
lives = lives + 1; // bonus life for finishing the level
```

The code already says *what* happens. The comment tells us *why*.

## Turning code off
You can put `//` in front of a line to switch it off for a moment. This is called **commenting out**.

```cpp
std::cout << "This shows\n";
// std::cout << "This does not\n";
```

:::tip
Commenting out is great when looking for a bug. Switch a line off, run again, and see what changes.
:::

@lesson 1.4 | Variables: a labeled box
## A box with a name
A **variable** is a box in memory that holds a value. It has a **name** so you can use it later.

```cpp
int age = 12;
```

- `int` = the **type**. What kind of thing the box holds (here: a whole number).
- `age` = the **name** of the box.
- `= 12` = the value we put in.

## Using a variable
Write the name, and C++ uses the value inside.

```cpp
#include <iostream>

int main()
{
    int age = 12;
    std::cout << "I am " << age << " years old.\n";
    return 0;
}
```

```output
I am 12 years old.
```

## Every box has a type
In C++, you must say what type a variable holds. Here are the most common:

| Type | Holds | Example |
|---|---|---|
| `int` | whole numbers | `42` |
| `double` | numbers with decimals | `3.14` |
| `char` | one single character | `'A'` |
| `bool` | true or false | `true` |
| `std::string` | text | `"hello"` |

```cpp
int lives = 3;
double price = 4.99;
char grade = 'A';
bool isGameOver = false;
std::string name = "Sam";   // needs #include <string>
```

:::key
The type never changes. A box made for `int` always holds whole numbers.
:::

:::term Object
In C++, a piece of memory that holds a value is called an **object**. A variable is simply an object with a name.
:::

## Making many at once
You can make several variables of the same type in one line:

```cpp
int a = 1, b = 2, c = 3;
```

:::best
Make one variable per line. It is easier to read and harder to get wrong.
:::

@lesson 1.5 | Giving variables a value
## Two ways to put a value in
1. **Initialize**: give a value when you make the box.
2. **Assign**: put a new value in later.

```cpp
int score = 0;   // initialize: score starts at 0
score = 50;      // assign: now score is 50
```

When you assign, the old value is thrown away.

## Brace initialization
Modern C++ has another way to initialize, using `{ }`:

```cpp
int lives { 3 };
double speed { 2.5 };
```

This does the same as `=`, but it is safer. It stops you from losing data by accident:

```cpp
int a = 4.9;   // compiles, but a is 4 — the .9 is silently lost!
int b { 4.9 }; // error: the compiler stops you
```

:::best
Prefer `{ }` to initialize variables. It catches mistakes for you.
:::

## Empty braces
`{ }` with nothing inside gives a sensible starting value. For numbers, that is `0`.

```cpp
int count {};   // count is 0
```

## = means "put into", not "equals"
In math, `=` means two things are equal. In C++, `=` means **put the value on the right into the box on the left**.

```cpp
int x { 5 };
x = x + 1;   // take x (5), add 1, put 6 back into x
```

This looks odd in math, but it makes total sense in C++.

@lesson 1.6 | Reading input with std::cin
## Asking the user
`std::cin` means "character input". It reads what the user types.

Use `>>` — the arrows point *into* the variable.

```cpp
#include <iostream>

int main()
{
    std::cout << "How old are you? ";
    int age {};
    std::cin >> age;
    std::cout << "Next year you will be " << age + 1 << "!\n";
    return 0;
}
```

```output
How old are you? 12
Next year you will be 13!
```

## Reading several values
```cpp
int a {};
int b {};
std::cout << "Enter two numbers: ";
std::cin >> a >> b;
std::cout << "Sum: " << a + b << '\n';
```

The user can type `3 4` and press Enter.

## Easy way to remember
- `std::cout << x` — data goes **out** to the screen.
- `std::cin >> x` — data comes **in** to `x`.

:::warn
`std::cin >> name` with a `std::string` only reads **one word**. "Sam Smith" becomes just "Sam". To read a whole line, see [[8.5]].
:::

:::tip
If the user types letters when you asked for a number, `std::cin` fails and the variable becomes `0`. We will learn to handle that later. For now, type numbers when asked for numbers!
:::

@lesson 1.7 | Uninitialized variables
## Boxes full of junk
If you make a variable without giving it a value, it may hold **garbage**: whatever was left in that memory before.

```cpp bad
int x;              // no value given!
std::cout << x;     // could print 0, or 21857, or anything
```

:::term Undefined behavior
When a program does something the rules do not allow — like using a variable that has no value — anything can happen. It might work, crash, or act strangely. This is called **undefined behavior**.
:::

## The easy fix
Always give your variables a starting value.

```cpp good
int x {};   // x is 0
int y { 7 };
```

:::best
Always initialize your variables. It is one of the easiest ways to avoid strange bugs.
:::

@lesson 1.8 | Naming things
## Rules for names
Names for variables (and functions) are called **identifiers**. The rules:

- Use letters, numbers and underscores `_`.
- Do not start with a number.
- No spaces.
- Upper and lower case matter. `score` and `Score` are different.
- You cannot use C++'s own **keywords** like `int`, `return` or `if`.

```cpp
int playerScore { 0 };   // ok
int player_score { 0 };  // ok
int 2players { 0 };      // error: starts with a number
int my score { 0 };      // error: has a space
int return { 0 };        // error: return is a keyword
```

## Good names
A good name says what is inside the box.

```cpp bad
int x { 30 };
int tt { 5 };
```

```cpp good
int secondsLeft { 30 };
int totalTries { 5 };
```

:::best
Pick names that explain themselves. `secondsLeft` is better than `s`, even though it takes longer to type.
:::

## Common styles
- **camelCase**: `playerScore` — this guide uses this for variables.
- **snake_case**: `player_score` — also very common.

Pick one style and stick to it.

@lesson 1.9 | Simple math
## Math operators
C++ can do math, just like a calculator.

| Symbol | Meaning | Example | Result |
|---|---|---|---|
| `+` | add | `7 + 2` | `9` |
| `-` | subtract | `7 - 2` | `5` |
| `*` | multiply | `7 * 2` | `14` |
| `/` | divide | `7 / 2` | `3` (!) |
| `%` | remainder | `7 % 2` | `1` |

## Expressions
An **expression** is anything that makes a value. `2 + 3` is an expression. So is `age * 12`.

```cpp
int apples { 5 };
int pears { 3 };
int fruit { apples + pears };
std::cout << "Fruit: " << fruit << '\n';
```

```output
Fruit: 8
```

## The integer division surprise
When you divide two whole numbers, C++ throws away the decimal part.

```cpp
std::cout << 7 / 2;    // prints 3, not 3.5
std::cout << 7.0 / 2;  // prints 3.5
```

:::warn
`int / int` gives an `int`. If you want decimals, make at least one number a decimal, like `7.0`.
:::

## Order of math
C++ follows normal math order: `*` and `/` before `+` and `-`. Use brackets `( )` to choose the order yourself.

```cpp
std::cout << 2 + 3 * 4;    // 14
std::cout << (2 + 3) * 4;  // 20
```

More about operators in [[3.1]].

@lesson 1.x | Chapter 1 summary and quiz
## Quick review
- A **statement** is one step. Most end with `;`.
- Every program starts at `main`.
- `std::cout <<` prints. `std::cin >>` reads.
- `//` starts a comment. The computer ignores it.
- A **variable** is a named box that holds a value of one **type**.
- Initialize your variables, preferably with `{ }`.
- Using a variable with no value is **undefined behavior**.
- `int / int` throws away the decimal part.

## Quick check
Pick an answer. You find out right away if it is right.

:::choice
Which line correctly prints `Hi` and ends the line?
- [ ] `std::cout >> "Hi\n";`
- [x] `std::cout << "Hi\n";`
- [ ] `std::cin << "Hi\n";`
- [ ] `cout("Hi")`
---why
`std::cout` prints, and `<<` points toward the screen. `>>` is used with `std::cin` for reading.
:::

:::choice
What is the value of `x` after `int x {};`?
- [ ] Random garbage
- [ ] `1`
- [x] `0`
- [ ] It doesn't compile
---why
Empty braces give a sensible starting value. For numbers, that's `0`.
:::

:::choice
Which of these is **not** a valid variable name?
- [ ] `playerScore`
- [ ] `_count`
- [x] `2ndPlace`
- [ ] `total_2`
---why
Names can't start with a number.
:::

## Quiz time
:::question
What is wrong with this program?

```cpp norun
#include <iostream>

int main()
{
    std::cout << "Hello\n"
    return 0;
}
```
---answer
The first `std::cout` line is missing a semicolon `;` at the end.
:::

:::question
What does this print?

```cpp
int x { 10 };
x = x + 5;
x = x * 2;
std::cout << x;
```
---answer
`30`. First `x` is 10. Then 10 + 5 = 15. Then 15 × 2 = 30.
:::

:::question
What does `std::cout << 9 / 2;` print, and why?
---answer
It prints `4`. Both numbers are `int`, so the decimal part (`.5`) is thrown away. Use `9.0 / 2` to get `4.5`.
:::

:::question
Write a program that asks the user for two whole numbers, then prints their sum and their product.
---answer
```cpp
#include <iostream>

int main()
{
    std::cout << "Enter a number: ";
    int a {};
    std::cin >> a;

    std::cout << "Enter another number: ";
    int b {};
    std::cin >> b;

    std::cout << a << " + " << b << " = " << a + b << '\n';
    std::cout << a << " * " << b << " = " << a * b << '\n';
    return 0;
}
```
:::

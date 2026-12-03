@chapter 4 | Making choices
@intro Let your program decide what to do with if, else and switch.

@lesson 4.1 | if: make a choice
## Do it only if...
An `if` statement runs code **only when** something is true.

```cpp
int temperature { 30 };

if (temperature > 25)
{
    std::cout << "It's hot! Drink water.\n";
}
```

```output
It's hot! Drink water.
```

If `temperature` were 20, nothing would print.

## The shape of an if
- `if` = the keyword.
- `( ... )` = the question (the **condition**). It must give `true` or `false`.
- `{ ... }` = the code that runs if the answer is `true`.

## Using bools
A `bool` variable can go straight into an `if`:

```cpp
bool hasKey { true };

if (hasKey)
{
    std::cout << "The door opens.\n";
}
```

`if (hasKey)` reads like English: "if has key".

:::best
Always use `{ }` after an `if`, even for one line. It prevents a nasty kind of mistake (see [[4.4]]).
:::

@lesson 4.2 | else and else if
## else: otherwise
`else` runs when the `if` condition is **false**.

```cpp
int age {};
std::cin >> age;

if (age >= 18)
{
    std::cout << "You can vote.\n";
}
else
{
    std::cout << "Not yet!\n";
}
```

Exactly one of the two blocks runs. Never both.

## else if: more choices
Chain more questions with `else if`. C++ checks them from top to bottom and runs the **first** one that is true.

```cpp
int score { 72 };

if (score >= 90)
{
    std::cout << "Grade A\n";
}
else if (score >= 70)
{
    std::cout << "Grade B\n";
}
else if (score >= 50)
{
    std::cout << "Grade C\n";
}
else
{
    std::cout << "Keep practising!\n";
}
```

```output
Grade B
```

:::key
Only the first true branch runs. Score 72 is also `>= 50`, but C++ already stopped at "Grade B".
:::

## Nesting
You can put an `if` inside another `if`:

```cpp
if (isLoggedIn)
{
    if (isAdmin)
    {
        std::cout << "Welcome, boss.\n";
    }
    else
    {
        std::cout << "Welcome back.\n";
    }
}
```

:::tip
Too many nested `if`s get hard to read. Often `&&` can join them: `if (isLoggedIn && isAdmin)`.
:::

@lesson 4.3 | switch: many choices
## Picking from a list
When you check one variable against many exact values, `switch` is neat and tidy.

```cpp
int day { 3 };

switch (day)
{
case 1:
    std::cout << "Monday\n";
    break;
case 2:
    std::cout << "Tuesday\n";
    break;
case 3:
    std::cout << "Wednesday\n";
    break;
default:
    std::cout << "Some other day\n";
    break;
}
```

```output
Wednesday
```

## The parts
- `switch (day)` = the value to check.
- `case 3:` = "if the value is 3, start here".
- `break;` = "stop, leave the switch".
- `default:` = "if no case matched".

## Do not forget break
Without `break`, C++ keeps going into the next case! This is called **fall-through**.

```cpp bad
switch (2)
{
case 1:
    std::cout << "one ";
case 2:
    std::cout << "two ";
case 3:
    std::cout << "three ";
}
```

```output
two three
```

:::warn
End every case with `break;` unless you really want fall-through.
:::

## Sharing code between cases
Stacking cases on purpose is fine:

```cpp
char c { 'e' };

switch (c)
{
case 'a':
case 'e':
case 'i':
case 'o':
case 'u':
    std::cout << "vowel\n";
    break;
default:
    std::cout << "consonant\n";
    break;
}
```

:::tip When to use switch
`switch` only works with whole numbers, `char`s and enums (see [[10.1]]). It cannot check ranges like `> 10`, and it cannot check strings. Use `if` for those.
:::

@lesson 4.4 | Common if mistakes
## 1. Using = instead of ==
```cpp bad
if (lives = 0)   // sets lives to 0! never true
```

```cpp good
if (lives == 0)
```

## 2. A semicolon after the if
```cpp bad
if (isHungry);
{
    std::cout << "Eat a snack\n";   // ALWAYS runs!
}
```

The `;` ends the `if` right away. The `{ }` block then runs no matter what.

## 3. Missing braces
```cpp bad
if (isRaining)
    std::cout << "Take umbrella\n";
    std::cout << "Wear boots\n";     // always runs, despite the indent!
```

Without `{ }`, only **one** statement belongs to the `if`. The indent lies.

```cpp good
if (isRaining)
{
    std::cout << "Take umbrella\n";
    std::cout << "Wear boots\n";
}
```

## 4. Chained comparisons
```cpp bad
if (1 <= x <= 10)
```

```cpp good
if (x >= 1 && x <= 10)
```

## 5. Comparing decimals with ==
```cpp bad
if (0.1 + 0.2 == 0.3)   // false!
```

Decimals are not exact (see [[2.3]]). Check if they are close enough instead:

```cpp good
if (std::abs((0.1 + 0.2) - 0.3) < 0.000001)   // needs <cmath>
```

@lesson 4.x | Chapter 4 summary and quiz
## Quick review
- `if (condition) { }` runs code only when the condition is true.
- `else` runs when it is false. `else if` adds more choices.
- Only the **first** true branch runs.
- `switch` picks from exact values. End each `case` with `break;`.
- Always use `{ }` and `==` (not `=`). Never put `;` right after `if (...)`.

## Quick check
Pick an answer. You find out right away if it is right.

:::choice
In an `if` / `else if` chain, how many branches can run?
- [ ] All that are true
- [x] At most one — the first true one
- [ ] Exactly two
- [ ] Only the `else`
---why
C++ checks from the top and runs only the first branch whose condition is true.
:::

:::choice
What does `break;` do inside a `switch`?
- [ ] Crashes the program
- [ ] Goes to the next case
- [x] Leaves the switch
- [ ] Restarts the switch
---why
Without `break`, C++ "falls through" into the next case.
:::

:::choice
What's wrong with `if (score = 10)`?
- [ ] Nothing
- [ ] It should be `if score == 10`
- [x] It puts 10 into `score` instead of comparing
- [ ] `if` can't use numbers
---why
`=` assigns. To compare, use `==`.
:::

## Quiz time
:::question
What prints when `x` is 7?

```cpp
if (x > 10)
{
    std::cout << "big";
}
else if (x > 5)
{
    std::cout << "medium";
}
else if (x > 0)
{
    std::cout << "small";
}
```
---answer
`medium`. 7 is not > 10, but it is > 5. It is also > 0, but C++ stops at the first true branch.
:::

:::question
Find the bug:

```cpp
if (password == "secret");
{
    std::cout << "Access granted\n";
}
```
---answer
There is a semicolon `;` right after the `if (...)`. It ends the `if`, so "Access granted" always prints. Remove the `;`.
:::

:::question
Write a program that asks for a number and prints whether it is positive, negative, or zero.
---answer
```cpp
#include <iostream>

int main()
{
    std::cout << "Enter a number: ";
    int n {};
    std::cin >> n;

    if (n > 0)
    {
        std::cout << "positive\n";
    }
    else if (n < 0)
    {
        std::cout << "negative\n";
    }
    else
    {
        std::cout << "zero\n";
    }
    return 0;
}
```
:::

:::question
Write a tiny calculator: ask for two numbers and an operator (`+`, `-`, `*` or `/`), then print the answer. Use a `switch`. Don't forget about dividing by zero!
---answer
```cpp
#include <iostream>

int main()
{
    double a {};
    double b {};
    char op {};

    std::cout << "Enter: number operator number (e.g. 4 * 5): ";
    std::cin >> a >> op >> b;

    switch (op)
    {
    case '+':
        std::cout << a + b << '\n';
        break;
    case '-':
        std::cout << a - b << '\n';
        break;
    case '*':
        std::cout << a * b << '\n';
        break;
    case '/':
        if (b == 0)
        {
            std::cout << "Can't divide by zero!\n";
        }
        else
        {
            std::cout << a / b << '\n';
        }
        break;
    default:
        std::cout << "Unknown operator\n";
        break;
    }
    return 0;
}
```
:::

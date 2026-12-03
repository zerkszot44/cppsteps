@chapter 3 | Operators
@intro Math, shortcuts, comparing things, and combining yes/no questions.

@lesson 3.1 | Math operators
## The basics
| Operator | Name | Example | Result |
|---|---|---|---|
| `+` | add | `5 + 2` | `7` |
| `-` | subtract | `5 - 2` | `3` |
| `*` | multiply | `5 * 2` | `10` |
| `/` | divide | `5 / 2` | `2` |
| `%` | remainder | `5 % 2` | `1` |
| `-x` | make negative | `-5` | `-5` |

## Remainder (%)
`%` gives what is **left over** after dividing. It is called **modulo** or **remainder**.

```cpp
std::cout << 10 % 3;   // 1, because 10 = 3 + 3 + 3, with 1 left over
std::cout << 12 % 4;   // 0, because 4 fits exactly
```

A very common use: checking if a number is even.

```cpp
int n { 8 };
bool isEven { n % 2 == 0 };   // true
```

## Dividing by zero
```cpp bad
int x { 10 / 0 };   // crash or undefined behavior!
```

:::warn
Never divide by zero. If a number comes from the user, check it first.
:::

## Powers and square roots
C++ has no "power" operator. Use the `<cmath>` tools:

```cpp
#include <cmath>

std::cout << std::pow(2, 10);   // 1024
std::cout << std::sqrt(81);     // 9
```

@lesson 3.2 | Shortcuts for changing numbers
## Compound assignment
Changing a variable using its own value is so common that C++ has shortcuts.

| Shortcut | Same as |
|---|---|
| `x += 5` | `x = x + 5` |
| `x -= 5` | `x = x - 5` |
| `x *= 5` | `x = x * 5` |
| `x /= 5` | `x = x / 5` |
| `x %= 5` | `x = x % 5` |

```cpp
int score { 10 };
score += 5;   // 15
score *= 2;   // 30
```

## Add one, take one
`++` adds 1. `--` takes away 1.

```cpp
int lives { 3 };
++lives;   // 4
--lives;   // 3
```

## ++x vs x++
- `++x` adds one, then gives the **new** value.
- `x++` gives the **old** value, then adds one.

```cpp
int a { 5 };
std::cout << ++a;   // prints 6 (a is now 6)

int b { 5 };
std::cout << b++;   // prints 5 (b is now 6)
```

:::best
Use `++x` by default. Only use `x++` if you really need the old value. And never use `++` on the same variable twice in one line — the result can be undefined.
:::

@lesson 3.3 | Comparing things
## Comparison operators
These compare two values and give back a `bool` (`true` or `false`).

| Operator | Means | Example | Result |
|---|---|---|---|
| `==` | equal to | `3 == 3` | `true` |
| `!=` | not equal to | `3 != 3` | `false` |
| `<` | less than | `2 < 5` | `true` |
| `>` | greater than | `2 > 5` | `false` |
| `<=` | less than or equal | `5 <= 5` | `true` |
| `>=` | greater than or equal | `4 >= 5` | `false` |

```cpp
int age { 16 };
std::cout << std::boolalpha;
std::cout << (age >= 18) << '\n';   // false
std::cout << (age == 16) << '\n';   // true
```

## = vs ==
This is the most famous beginner mistake.

- `=` **puts** a value in a box.
- `==` **asks** "are these equal?"

```cpp bad
if (score = 100)   // puts 100 into score! always true
```

```cpp good
if (score == 100)  // asks: is score 100?
```

:::warn
When comparing, always double-check you typed `==`, not `=`. Turn on compiler warnings (`-Wall`) to catch this.
:::

## Comparing text
`std::string` can be compared with `==` too:

```cpp
std::string password { "open sesame" };
bool correct { password == "open sesame" };   // true
```

Text comparison is exact. `"Hello"` and `"hello"` are **not** equal.

@lesson 3.4 | And, or, not
## Combining questions
Sometimes one question is not enough. "Is it sunny **and** warm?" C++ has three **logical operators**:

| Operator | Means | True when... |
|---|---|---|
| `&&` | and | **both** sides are true |
| `\|\|` | or | **at least one** side is true |
| `!` | not | flips true ↔ false |

## && (and)
```cpp
int age { 20 };
bool hasTicket { true };
bool canEnter { age >= 18 && hasTicket };   // true
```

## || (or)
```cpp
bool isWeekend { false };
bool isHoliday { true };
bool dayOff { isWeekend || isHoliday };   // true
```

## ! (not)
```cpp
bool isRaining { false };
bool goOutside { !isRaining };   // true
```

## Checking a range
To check if a number is between two values, you need `&&`:

```cpp good
bool isTeen { age >= 13 && age <= 19 };
```

```cpp bad
bool isTeen { 13 <= age <= 19 };   // does NOT work like math!
```

:::warn
C++ cannot chain comparisons like math does. Always split them up with `&&`.
:::

@lesson 3.5 | Which goes first? (precedence)
## Order matters
When an expression has many operators, C++ follows rules to decide which goes first. This is called **precedence**.

A simplified order (top goes first):

| Goes first | Operators |
|---|---|
| 1 | `( )` brackets |
| 2 | `!` `++` `--` `-x` |
| 3 | `*` `/` `%` |
| 4 | `+` `-` |
| 5 | `<` `<=` `>` `>=` |
| 6 | `==` `!=` |
| 7 | `&&` |
| 8 | `\|\|` |
| 9 | `=` `+=` `-=` and friends |

```cpp
int x { 2 + 3 * 4 };   // 14, because * goes before +
```

## When in doubt, use brackets
```cpp
bool ok { (age > 12 && age < 20) || isVip };
```

Brackets make the order obvious, even if you don't remember the table.

:::best
You do not need to memorise this table. Use `( )` whenever the order is not obvious. It helps people reading your code too.
:::

@lesson 3.x | Chapter 3 summary and quiz
## Quick review
- `+ - * /` do math. `%` gives the remainder.
- `x += 5` is short for `x = x + 5`. `++x` adds one.
- `== != < > <= >=` compare and give `true` or `false`.
- `=` puts a value in. `==` asks if equal.
- `&&` = and, `||` = or, `!` = not.
- Use brackets when the order isn't obvious.

## Quick check
Pick an answer. You find out right away if it is right.

:::choice
What is `17 % 5`?
- [ ] `3.4`
- [ ] `3`
- [x] `2`
- [ ] `5`
---why
5 goes into 17 three times (15), with 2 left over. `%` gives the remainder.
:::

:::choice
Which checks if `x` is between 1 and 10 (inclusive)?
- [ ] `1 <= x <= 10`
- [x] `x >= 1 && x <= 10`
- [ ] `x >= 1 || x <= 10`
- [ ] `x == 1..10`
---why
C++ can't chain comparisons like math. Use `&&` — both parts must be true. (`||` would be true for every number!)
:::

:::choice
After `int a { 5 }; int b { a++ };` what are `a` and `b`?
- [ ] `a` is 5, `b` is 6
- [x] `a` is 6, `b` is 5
- [ ] both are 6
- [ ] both are 5
---why
`a++` gives the **old** value (5) to `b`, then adds one to `a`.
:::

## Quiz time
:::question
What are the values of these?

1. `17 % 5`
2. `20 % 4`
3. `3 + 4 * 2`
4. `(3 + 4) * 2`
---answer
1. `2`
2. `0`
3. `11`
4. `14`
:::

:::question
What does this print?

```cpp
int x { 5 };
x += 3;
x *= 2;
--x;
std::cout << x;
```
---answer
`15`. 5 + 3 = 8, then 8 × 2 = 16, then 16 − 1 = 15.
:::

:::question
Write a `bool` expression that is `true` when `n` is between 1 and 100 (including both), **or** when `n` is exactly -1.
---answer
```cpp
bool valid { (n >= 1 && n <= 100) || n == -1 };
```
:::

:::question
Write a program that asks for a whole number and prints `true` if it is odd and `false` if it is even.
---answer
```cpp
#include <iostream>

int main()
{
    std::cout << "Enter a number: ";
    int n {};
    std::cin >> n;
    std::cout << std::boolalpha << (n % 2 != 0) << '\n';
    return 0;
}
```

We use `!= 0` instead of `== 1` because a negative odd number gives a remainder of `-1`.
:::

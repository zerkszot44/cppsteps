@chapter 2 | Types of data
@intro Whole numbers, decimals, true/false, characters, text, and values that never change.

@lesson 2.1 | What is a type?
## Everything is 0s and 1s
Inside the computer, every value is stored as 0s and 1s, called **bits**. Eight bits make one **byte**.

The pattern `01000001` could mean the number 65, or the letter `A`. How does the computer know which?

The **type** tells it.

:::key
A type tells C++ two things: how much memory a value needs, and how to read the 0s and 1s.
:::

## The basic types
| Type | What it holds | Example |
|---|---|---|
| `int` | whole numbers | `-3`, `0`, `250` |
| `double` | decimal numbers | `3.14`, `-0.5` |
| `bool` | true or false | `true`, `false` |
| `char` | one character | `'a'`, `'7'`, `'!'` |
| `std::string` | text (many characters) | `"hello there"` |

## How big is a type?
`sizeof` tells you how many bytes a type uses on your computer:

```cpp
std::cout << sizeof(int) << '\n';
std::cout << sizeof(double) << '\n';
std::cout << sizeof(char) << '\n';
```

```output
4
8
1
```

(Your numbers may be a bit different. They are usually these.)

@lesson 2.2 | Whole numbers (int)
## int
`int` holds whole numbers: no decimals. They can be negative.

```cpp
int temperature { -5 };
int year { 2026 };
```

## How big can an int be?
An `int` is usually 4 bytes. That holds numbers from about **-2.1 billion** to **+2.1 billion**.

Need bigger? Use `long long`:

```cpp
long long worldPopulation { 8'100'000'000 };
```

:::tip
You can put `'` inside long numbers to make them easier to read. `8'100'000'000` is the same as `8100000000`.
:::

## Overflow
If a number gets too big for its type, it **overflows**. The result is wrong, and for `int` it is undefined behavior.

```cpp bad
int big { 2'147'483'647 };   // the biggest int
big = big + 1;               // overflow! do not do this
```

:::warn
Pick a type big enough for your numbers. For counting things that may get huge, use `long long`.
:::

## unsigned (only zero and up)
`unsigned int` cannot hold negative numbers. Beginners should mostly avoid it: subtracting below zero wraps around to a giant number.

```cpp
unsigned int a { 2 };
unsigned int b { 3 };
std::cout << a - b;   // prints 4294967295, not -1!
```

:::best
Use plain `int` for normal numbers, even ones that "can't be negative".
:::

@lesson 2.3 | Decimal numbers (double)
## double
`double` holds numbers with a decimal point.

```cpp
double price { 4.99 };
double gravity { 9.81 };
double half { 0.5 };
```

:::tip
Always write a decimal number with a point, like `2.0`, even if it is a whole number. It tells C++ "this is a decimal".
:::

## float
`float` is a smaller, less exact version of `double`. Write an `f` at the end of the number:

```cpp
float speed { 3.5f };
```

:::best
Use `double` by default. Use `float` only when you have a good reason (like some game or graphics code).
:::

## Decimals are not perfect
Computers store decimals in binary. Some numbers can't be stored exactly — just like 1/3 can't be written exactly as 0.333...

```cpp
double x { 0.1 + 0.2 };
std::cout << std::setprecision(17) << x;   // needs #include <iomanip>
```

```output
0.30000000000000004
```

:::warn
Do not use `==` to compare decimals. Tiny errors make "equal" numbers slightly different. Check if they are *close* instead.
:::

@lesson 2.4 | True or false (bool)
## bool
A `bool` holds only two values: `true` or `false`.

```cpp
bool isRaining { true };
bool hasKey { false };
```

## Questions give bools
When you compare things, you get a `bool` back:

```cpp
int age { 15 };
bool canDrive { age >= 17 };   // false
```

## Printing bools
By default, `true` prints as `1` and `false` as `0`. Use `std::boolalpha` to print words:

```cpp
std::cout << true << '\n';
std::cout << std::boolalpha << true << '\n';
```

```output
1
true
```

:::best
Name bools like yes/no questions: `isReady`, `hasWon`, `canJump`. The code reads like English: `if (hasWon)`.
:::

We will use bools a lot in [[4.1]].

@lesson 2.5 | Single characters (char)
## char
A `char` holds **one** character. Use **single** quotes.

```cpp
char grade { 'A' };
char symbol { '#' };
char digit { '7' };   // the character 7, not the number 7
```

## Single vs double quotes
- `'A'` = one character (`char`).
- `"A"` = text (a string) that happens to be one letter long.

```cpp bad
char letter { "A" };   // error: double quotes means text
```

## chars are secretly numbers
Each character has a number code (called **ASCII**). `'A'` is 65, `'B'` is 66, `'a'` is 97.

```cpp
char letter { 'A' };
std::cout << static_cast<int>(letter);   // 65
```

## Special characters
Some characters are written with a backslash `\`:

| Write | Means |
|---|---|
| `'\n'` | new line |
| `'\t'` | tab (a big space) |
| `'\''` | a single quote |
| `'\"'` | a double quote |
| `'\\'` | a backslash |

@lesson 2.6 | Text (std::string)
## std::string
A `std::string` holds text: any number of characters. Use **double** quotes.

```cpp
#include <iostream>
#include <string>

int main()
{
    std::string name { "Alex" };
    std::cout << "Hello, " << name << "!\n";
    return 0;
}
```

```output
Hello, Alex!
```

:::key
Remember `#include <string>` when you use `std::string`.
:::

## Joining strings
Use `+` to stick strings together:

```cpp
std::string first { "Ice" };
std::string second { "cream" };
std::string food { first + " " + second };   // "Ice cream"
```

## How long is it?
```cpp
std::string word { "pizza" };
std::cout << word.length();   // 5
```

## Reading a whole line
`std::cin >> name` stops at the first space. To read a full line (with spaces), use `std::getline`:

```cpp
std::string fullName {};
std::cout << "Full name: ";
std::getline(std::cin >> std::ws, fullName);
std::cout << "Hi, " << fullName << '\n';
```

:::adv Why std::ws?
`std::ws` skips leftover spaces and new lines from earlier input. Without it, `getline` might read an empty line left over from a previous `std::cin >>`.
:::

Many more string tools are in [[8.5]].

@lesson 2.7 | Values that never change (const)
## const
Some values should never change. Add `const` and C++ will stop anyone (including you!) from changing it.

```cpp
const double pi { 3.14159 };
const int maxLives { 3 };

maxLives = 5;   // error: maxLives is const
```

:::best
If a value should not change, make it `const`. It prevents bugs and tells readers "this stays the same".
:::

## constexpr
`constexpr` is like `const`, but stronger: the value must be known **before** the program runs (when compiling).

```cpp
constexpr int daysInWeek { 7 };
constexpr double gravity { 9.81 };
```

- Use `constexpr` for fixed numbers you know while writing the code.
- Use `const` for values that come from the user or are worked out while running.

```cpp
int age {};
std::cin >> age;
const int ageNextYear { age + 1 };   // const, not constexpr — depends on input
```

## No magic numbers
A **magic number** is a number in the code with no explanation.

```cpp bad
int total { price * 1.2 };
```

```cpp good
constexpr double taxRate { 1.2 };
double total { price * taxRate };
```

Now the reader knows what `1.2` means, and you only need to change it in one place.

@lesson 2.8 | Changing types (casting)
## Automatic changes
C++ sometimes changes a type for you. This is called a **conversion**.

```cpp
double d { 5 };     // the int 5 becomes 5.0
int i = 3.9;        // the double 3.9 becomes 3 (decimals lost!)
```

## static_cast: changing on purpose
To change a type on purpose, use `static_cast<new_type>(value)`.

```cpp
int apples { 7 };
int people { 2 };

std::cout << apples / people << '\n';                       // 3
std::cout << static_cast<double>(apples) / people << '\n';  // 3.5
```

## char ↔ int
```cpp
char c { 'B' };
std::cout << static_cast<int>(c);   // 66

int n { 67 };
std::cout << static_cast<char>(n);  // C
```

:::key
`static_cast` says clearly: "I am changing this type on purpose." Readers (and the compiler) know it is not a mistake.
:::

## Turning text into numbers
Text and numbers are different. `"42"` is not `42`. To convert:

```cpp
int n { std::stoi("42") };              // string to int
double d { std::stod("3.5") };          // string to double
std::string s { std::to_string(99) };   // number to string
```

@lesson 2.x | Chapter 2 summary and quiz
## Quick review
- A **type** decides what a value is and how much memory it uses.
- `int` for whole numbers, `double` for decimals, `bool` for true/false, `char` for one character, `std::string` for text.
- `'A'` is a `char`. `"A"` is a string.
- Numbers can **overflow** if they get too big for their type.
- Decimals are not exact. Don't compare them with `==`.
- `const` and `constexpr` make values that cannot change.
- `static_cast<type>(value)` changes a type on purpose.

## Quick check
Pick an answer. You find out right away if it is right.

:::choice
Which type is best for storing a price like `4.99`?
- [ ] `int`
- [x] `double`
- [ ] `char`
- [ ] `bool`
---why
`double` holds numbers with a decimal point. `int` would throw the `.99` away.
:::

:::choice
What's the difference between `'A'` and `"A"`?
- [x] `'A'` is a `char`, `"A"` is text (a string)
- [ ] They are exactly the same
- [ ] `"A"` is a `char`, `'A'` is text
- [ ] `'A'` is a number
---why
Single quotes = one character. Double quotes = text.
:::

:::choice
What happens here? `const int lives { 3 }; lives = 4;`
- [ ] `lives` becomes 4
- [ ] `lives` becomes 7
- [x] Compile error — `lives` is `const`
- [ ] Undefined behavior
---why
A `const` variable can never be changed after it's made. The compiler stops you.
:::

## Quiz time
:::question
Which type would you use for each?

1. The number of students in a class
2. The price of a book
3. Whether a door is locked
4. A person's name
5. A grade from A to F
---answer
1. `int`
2. `double`
3. `bool`
4. `std::string`
5. `char`
:::

:::question
What is wrong here?

```cpp
char answer { "y" };
```
---answer
`"y"` uses double quotes, so it is text (a string), not a `char`. Use single quotes: `char answer { 'y' };`
:::

:::question
This prints `2`. How do you make it print `2.5`?

```cpp
int total { 5 };
int count { 2 };
std::cout << total / count;
```
---answer
Convert one of them to `double` first:

```cpp
std::cout << static_cast<double>(total) / count;
```
:::

:::question
Write a program that asks for a temperature in Celsius (it may have decimals) and prints it in Fahrenheit. The formula is F = C × 9 / 5 + 32.
---answer
```cpp
#include <iostream>

int main()
{
    std::cout << "Temperature in Celsius: ";
    double celsius {};
    std::cin >> celsius;

    double fahrenheit { celsius * 9.0 / 5.0 + 32.0 };
    std::cout << celsius << " C is " << fahrenheit << " F\n";
    return 0;
}
```

Note the `.0` on the numbers so the math uses decimals.
:::

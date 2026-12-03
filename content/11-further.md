@chapter 11 | Going further
@intro Templates, algorithms, inheritance, exceptions and files — your next steps.

@lesson 11.1 | Templates: code for any type
## Write once, use with any type
In [[6.6]] we wrote `largest` twice: once for `int`, once for `double`. A **template** lets us write it once.

```cpp
template <typename T>
T largest(T a, T b)
{
    return (a > b) ? a : b;
}

int main()
{
    std::cout << largest(3, 9) << '\n';          // int
    std::cout << largest(2.5, 1.5) << '\n';      // double
    std::cout << largest<std::string>("ant", "bee") << '\n';  // string
    return 0;
}
```

## How it works
- `template <typename T>` = "`T` stands for some type, to be filled in later".
- When you call `largest(3, 9)`, C++ sees two `int`s and makes an `int` version for you.

:::key
You've already used templates! `std::vector<int>` is a template — the `<int>` fills in the type.
:::

## Class templates
Your own types can be templates too:

```cpp
template <typename T>
struct Pair
{
    T first {};
    T second {};
};

Pair<int> scores { 90, 85 };
Pair<std::string> names { "Ana", "Ben" };
```

@lesson 11.2 | The algorithm toolbox
## Don't write it yourself
The `<algorithm>` library has dozens of ready-made tools for lists. They're tested, fast, and save you writing loops.

```cpp
#include <algorithm>
#include <vector>

std::vector<int> v { 5, 2, 8, 2, 9 };
```

## The most useful ones
| Code | What it does |
|---|---|
| `std::sort(v.begin(), v.end())` | sort small → big |
| `std::reverse(v.begin(), v.end())` | flip the order |
| `std::find(v.begin(), v.end(), 8)` | find the first `8` |
| `std::count(v.begin(), v.end(), 2)` | how many `2`s (here: 2) |
| `std::max_element(v.begin(), v.end())` | the biggest item |
| `std::min(a, b)` / `std::max(a, b)` | smaller / bigger of two |

## Using find
`find` gives back an **iterator** — a position marker. If it equals `v.end()`, nothing was found:

```cpp
auto it { std::find(v.begin(), v.end(), 8) };
if (it != v.end())
{
    std::cout << "Found 8!\n";
}
```

## Lambdas: tiny functions on the spot
Some tools take a small function to decide things. Write it right there with a **lambda**:

```cpp
// sort big → small
std::sort(v.begin(), v.end(), [](int a, int b) { return a > b; });

// count the even numbers
auto evens { std::count_if(v.begin(), v.end(), [](int x) { return x % 2 == 0; }) };
```

`[](int x) { ... }` is a function with no name. The `[]` starts it.

:::adv Ranges (C++20)
Newer C++ lets you skip `begin()`/`end()`: `std::ranges::sort(v);` does the same as `std::sort(v.begin(), v.end());`.
:::

@lesson 11.3 | Inheritance: building on a class
## "is a" relationships
A dog **is an** animal. A cat **is an** animal. **Inheritance** lets a class take everything from another class, then add more.

```cpp
class Animal
{
public:
    Animal(std::string name)
        : m_name { name }
    {
    }

    std::string name() const { return m_name; }

private:
    std::string m_name {};
};

class Dog : public Animal
{
public:
    Dog(std::string name)
        : Animal { name }
    {
    }

    void fetch() const
    {
        std::cout << name() << " fetches the ball!\n";
    }
};

int main()
{
    Dog rex { "Rex" };
    std::cout << rex.name() << '\n';   // from Animal
    rex.fetch();                        // from Dog
    return 0;
}
```

- `Animal` is the **base** class (the parent).
- `Dog` is the **derived** class (the child).
- `: public Animal` means "Dog is an Animal".

## Virtual functions
To let each child do something its own way, mark the parent's function `virtual` and the child's `override`:

```cpp
class Animal
{
public:
    virtual ~Animal() = default;
    virtual void speak() const { std::cout << "...\n"; }
};

class Cat : public Animal
{
public:
    void speak() const override { std::cout << "Meow\n"; }
};

class Cow : public Animal
{
public:
    void speak() const override { std::cout << "Moo\n"; }
};

void makeNoise(const Animal& a)
{
    a.speak();   // calls the right version!
}
```

`makeNoise(Cat{})` prints `Meow`. `makeNoise(Cow{})` prints `Moo`. This is called **polymorphism**: one function call, many behaviours.

:::warn
If a class has virtual functions, give it a `virtual` destructor (like `virtual ~Animal() = default;`). Otherwise cleanup can go wrong.
:::

@lesson 11.4 | Exceptions: handling errors
## When things go wrong
Sometimes a function can't do its job: a file is missing, or the input is bad. It can **throw** an exception to say "something went wrong".

```cpp
#include <stdexcept>

double divide(double a, double b)
{
    if (b == 0)
        throw std::invalid_argument { "can't divide by zero" };
    return a / b;
}
```

## try and catch
Code that might throw goes in a `try` block. The `catch` block handles the problem:

```cpp
try
{
    std::cout << divide(10, 0) << '\n';
    std::cout << "This line is skipped.\n";
}
catch (const std::exception& e)
{
    std::cout << "Error: " << e.what() << '\n';
}
```

```output
Error: can't divide by zero
```

When something is thrown, C++ jumps straight to the matching `catch`, skipping everything in between.

## Exceptions you'll meet
- `std::stoi("abc")` throws `std::invalid_argument`.
- `v.at(99)` on a small vector throws `std::out_of_range`.

:::best
Catch exceptions by `const&`. Use exceptions for real problems, not for normal choices that an `if` can handle.
:::

@lesson 11.5 | Reading and writing files
## Writing to a file
`std::ofstream` ("output file stream") works just like `std::cout`, but writes to a file:

```cpp
#include <fstream>

int main()
{
    std::ofstream out { "scores.txt" };
    out << "Ana 90\n";
    out << "Ben 75\n";
    return 0;   // the file is closed automatically
}
```

## Reading from a file
`std::ifstream` ("input file stream") works like `std::cin`:

```cpp
#include <fstream>
#include <iostream>
#include <string>

int main()
{
    std::ifstream in { "scores.txt" };
    if (!in)
    {
        std::cout << "Could not open the file.\n";
        return 1;
    }

    std::string name {};
    int score {};
    while (in >> name >> score)
    {
        std::cout << name << " scored " << score << '\n';
    }
    return 0;
}
```

```output
Ana scored 90
Ben scored 75
```

## Reading line by line
```cpp
std::string line {};
while (std::getline(in, line))
{
    std::cout << line << '\n';
}
```

:::tip
The file is looked for in the program's **working folder**. If it "can't be found", that folder may be different from where your `.cpp` file is. Try a full path to check.
:::

@lesson 11.x | Chapter 11 summary and where to go next
## Quick review
- **Templates** let one piece of code work with many types.
- `<algorithm>` has ready-made tools: `sort`, `find`, `count`, and more. **Lambdas** are tiny on-the-spot functions.
- **Inheritance** builds a class on top of another. `virtual` + `override` let each child behave its own way.
- `throw`, `try` and `catch` handle errors.
- `std::ifstream` and `std::ofstream` read and write files.

## Quick check
Pick an answer. You find out right away if it is right.

:::choice
What does `template <typename T>` let you do?
- [ ] Make a variable that can change type
- [x] Write one function or class that works with many types
- [ ] Speed up loops
- [ ] Include a library
---why
`T` is a placeholder. C++ fills in the real type when you use it.
:::

:::choice
What does `std::sort(v.begin(), v.end())` do?
- [ ] Shuffles `v`
- [x] Sorts `v` from small to big
- [ ] Sorts `v` from big to small
- [ ] Returns a sorted copy and leaves `v` alone
---why
It sorts the vector itself, smallest first.
:::

:::choice
Where does code go that might `throw` an exception?
- [ ] In a `catch` block
- [x] In a `try` block
- [ ] In `main` only
- [ ] In a header
---why
`try` holds the risky code. `catch` handles the problem if something is thrown.
:::

## Quiz time
:::question
Write a template function `swapIfBigger(T& a, T& b)` that swaps `a` and `b` only if `a` is bigger than `b`.
---answer
```cpp
template <typename T>
void swapIfBigger(T& a, T& b)
{
    if (a > b)
        std::swap(a, b);
}
```
:::

:::question
Sort a `std::vector<std::string>` by length, shortest first, using `std::sort` and a lambda.
---answer
```cpp
std::sort(words.begin(), words.end(),
    [](const std::string& a, const std::string& b) { return a.length() < b.length(); });
```
:::

## What next?
You now know the core of C++. Here are good next steps:

- **Build something!** A text adventure, a to-do list saved to a file, a quiz game, a tiny bank system.
- Carry on to [[12.1|chapter 12]] for power tools and two full projects.
- Re-read the chapters that felt hard. They'll make more sense now.
- Keep the [[R.6|cheat sheet]] open while you code.
- Try a graphics library like **SFML** or **raylib** to make simple games.

:::key
Nobody learns programming by reading alone. Pick a small project and write it, one box at a time. You've got this! 🚀
:::

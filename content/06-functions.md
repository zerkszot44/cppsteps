@chapter 6 | Functions
@intro Save a set of steps under a name, give it inputs, and get answers back.

@lesson 6.1 | What is a function?
## A saved action
A **function** is a group of steps with a name. You write it once, then use it as many times as you like.

You already know one function: `main`. Now let's make our own.

```cpp
#include <iostream>

void sayHello()
{
    std::cout << "Hello there!\n";
}

int main()
{
    sayHello();
    sayHello();
    return 0;
}
```

```output
Hello there!
Hello there!
```

## The parts
- `void` = this function gives nothing back (more on that soon).
- `sayHello` = the function's name.
- `()` = where inputs go. Empty means no inputs.
- `{ }` = the steps.

## Calling a function
Writing `sayHello();` is called **calling** the function. The program jumps into the function, runs its steps, then comes back to where it was.

:::key
Functions let you name a job and reuse it. If the same code appears twice, it probably wants to be a function.
:::

:::warn
You cannot put a function **inside** another function. Write them one after another, at the top level of the file.
:::

@lesson 6.2 | Giving back a value (return)
## Functions that answer
A function can work something out and **return** the answer.

```cpp
int getFavouriteNumber()
{
    return 7;
}

int main()
{
    int n { getFavouriteNumber() };
    std::cout << n << '\n';   // 7
    return 0;
}
```

- The type before the name (`int`) is the **return type**: what kind of value comes back.
- `return 7;` sends the value back and ends the function.

## void means nothing back
If a function does not return anything, its return type is `void`.

```cpp
void printLine()
{
    std::cout << "----------\n";
}
```

## Using the answer
The returned value can be used anywhere a value fits:

```cpp
std::cout << getFavouriteNumber() * 2;   // 14
```

:::warn
A function that says it returns `int` **must** return a value. Forgetting `return` is undefined behavior. Your compiler will usually warn you.
:::

## Why main returns 0
`main` returns an `int` to the operating system. `0` means "all good". Any other number usually means "something went wrong".

@lesson 6.3 | Inputs: parameters
## Sending values in
**Parameters** let you send values into a function. They go inside the `( )`.

```cpp
void greet(std::string name)
{
    std::cout << "Hi, " << name << "!\n";
}

int main()
{
    greet("Ana");
    greet("Ben");
    return 0;
}
```

```output
Hi, Ana!
Hi, Ben!
```

:::term Parameter vs argument
The **parameter** is the box in the function (`name`). The **argument** is the value you send in when calling (`"Ana"`).
:::

## Many parameters
Separate them with commas:

```cpp
int add(int a, int b)
{
    return a + b;
}

int main()
{
    std::cout << add(3, 4) << '\n';          // 7
    std::cout << add(add(1, 2), 10) << '\n'; // 13
    return 0;
}
```

## Copies go in
By default, the function gets a **copy** of the value. Changing the copy does not change the original.

```cpp
void tryToChange(int x)
{
    x = 100;   // only changes the copy
}

int main()
{
    int n { 5 };
    tryToChange(n);
    std::cout << n;   // still 5
    return 0;
}
```

This is called **pass by value**. To change the original, you need a reference — see [[9.3]].

## Default values
Parameters can have a default value, used when you leave them out:

```cpp
void printStars(int count = 10)
{
    for (int i { 0 }; i < count; ++i)
        std::cout << '*';
    std::cout << '\n';
}

printStars(3);   // ***
printStars();    // **********
```

@lesson 6.4 | Where variables live (scope)
## Local variables
A variable made inside a function (or any `{ }` block) only exists **inside** that block. This is called its **scope**.

```cpp bad
void test()
{
    int secret { 42 };
}

int main()
{
    test();
    std::cout << secret;   // error: secret does not exist here
    return 0;
}
```

When the block ends, the variable is destroyed.

:::key
Each function has its own private variables. Two functions can both have a variable called `x`, and they won't affect each other.
:::

## Blocks inside blocks
```cpp bad
int main()
{
    int a { 1 };
    {
        int b { 2 };
        std::cout << a + b;   // fine: both visible here
    }
    std::cout << b;   // error: b is gone
    return 0;
}
```

## Global variables
A variable made outside of all functions is **global**. Every function can see and change it.

```cpp
int score { 0 };   // global

void addPoint()
{
    ++score;
}
```

:::best
Avoid global variables (except constants). When any code anywhere can change a value, bugs become very hard to find. Pass values in and return them out instead.
:::

@lesson 6.5 | Declare before you use
## Order matters
C++ reads your file from top to bottom. If you call a function before it has been seen, you get an error.

```cpp bad
int main()
{
    std::cout << add(2, 3);   // error: what is add?
    return 0;
}

int add(int a, int b)
{
    return a + b;
}
```

## Fix 1: put it above
Move `add` above `main`. Simple!

## Fix 2: a forward declaration
Or tell C++ "this function exists, details later" with a **forward declaration**. It is just the first line, with a `;`:

```cpp good
int add(int a, int b);   // forward declaration

int main()
{
    std::cout << add(2, 3);   // fine now
    return 0;
}

int add(int a, int b)
{
    return a + b;
}
```

:::term Declaration vs definition
A **declaration** says a thing exists (its name and type). A **definition** also includes the body — the actual steps.
:::

@lesson 6.6 | Same name, different inputs (overloading)
## Function overloading
Two functions can share a name if their parameters are different. C++ picks the right one based on what you pass in.

```cpp
int largest(int a, int b)
{
    return (a > b) ? a : b;
}

double largest(double a, double b)
{
    return (a > b) ? a : b;
}

int main()
{
    std::cout << largest(3, 9) << '\n';      // uses the int version
    std::cout << largest(2.5, 1.5) << '\n';  // uses the double version
    return 0;
}
```

:::term Conditional operator (? :)
`condition ? a : b` is a tiny if/else that gives a value: "if condition, then `a`, otherwise `b`". It is called the **conditional operator**.
:::

## What counts as different?
- A different **number** of parameters, or
- Different **types** of parameters.

A different return type alone is **not** enough.

:::tip
Instead of writing the same function for every type, you can write it once with a **template**. See [[11.1]].
:::

@lesson 6.7 | Splitting code into files
## Why split?
Big programs get long. We split them into many files, each with one job.

## Header and source files
- A **header** file (`.h`) holds declarations: "these functions exist".
- A **source** file (`.cpp`) holds definitions: the actual code.

**math.h**

```cpp
#pragma once

int add(int a, int b);
int multiply(int a, int b);
```

**math.cpp**

```cpp
#include "math.h"

int add(int a, int b)
{
    return a + b;
}

int multiply(int a, int b)
{
    return a * b;
}
```

**main.cpp**

```cpp norun
#include <iostream>
#include "math.h"

int main()
{
    std::cout << add(2, 3) << '\n';
    std::cout << multiply(2, 3) << '\n';
    return 0;
}
```

## The include rules
- `#include <iostream>` with `< >` = a library file that came with C++.
- `#include "math.h"` with `" "` = your own file.
- `#pragma once` at the top of a header stops it being included twice.

## Compiling many files
In an IDE, add all `.cpp` files to the project. In a terminal, list them all:

```text
g++ -std=c++20 main.cpp math.cpp -o app
```

:::warn
Never `#include` a `.cpp` file. Only include headers.
:::

@lesson 6.x | Chapter 6 summary and quiz
## Quick review
- A **function** is a named group of steps. Call it with `name();`.
- The **return type** says what comes back. `void` = nothing.
- **Parameters** are inputs. By default the function gets copies.
- Variables live only inside their `{ }` block (**scope**).
- Declare a function before you call it.
- **Overloading**: same name, different parameters.
- Headers (`.h`) declare, source files (`.cpp`) define.

## Quick check
Pick an answer. You find out right away if it is right.

:::choice
What does a function with return type `void` give back?
- [ ] `0`
- [ ] An empty string
- [x] Nothing
- [ ] `true`
---why
`void` means the function returns no value.
:::

:::choice
By default, what does a function get when you pass it an `int`?
- [x] A copy of the value
- [ ] The original variable
- [ ] The variable's address
- [ ] Nothing
---why
This is "pass by value". Changing the parameter doesn't change the original.
:::

:::choice
Where should function **declarations** usually go when splitting code into files?
- [ ] In `main.cpp` only
- [x] In a header file (`.h`)
- [ ] In a `.txt` file
- [ ] Anywhere after `main`
---why
Headers hold declarations. `.cpp` files hold the definitions.
:::

## Quiz time
:::question
What is wrong here?

```cpp
int doubleIt(int x)
{
    int result { x * 2 };
}
```
---answer
The function says it returns an `int`, but it never returns anything. Add `return result;` at the end.
:::

:::question
What does this print?

```cpp
void change(int n)
{
    n = n * 10;
}

int main()
{
    int x { 3 };
    change(x);
    std::cout << x;
}
```
---answer
`3`. The function changes a **copy** of `x`, not `x` itself.
:::

:::question
Write a function `isEven` that takes an `int` and returns `true` if it is even.
---answer
```cpp
bool isEven(int n)
{
    return n % 2 == 0;
}
```
:::

:::question
Write a function `getNumber()` that asks the user for a number and returns it. Then use it in `main` to read two numbers and print their sum.
---answer
```cpp
#include <iostream>

int getNumber()
{
    std::cout << "Enter a number: ";
    int n {};
    std::cin >> n;
    return n;
}

int main()
{
    int a { getNumber() };
    int b { getNumber() };
    std::cout << "Sum: " << a + b << '\n';
    return 0;
}
```

See how `getNumber` saved us from writing the same three lines twice?
:::

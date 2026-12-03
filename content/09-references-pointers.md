@chapter 9 | References and pointers
@intro Share the same box (references), point at a box (pointers), and manage memory safely.

@lesson 9.1 | Memory and addresses
## Every box has an address
Your computer's memory is like a very long street of boxes. Each box has a number: its **address**.

When you make a variable, C++ picks a box (or a few boxes) for it.

```cpp
int x { 42 };
std::cout << &x;   // prints the address of x
```

```output
0x7ffd5b2c4a1c
```

The `&` in front of a variable means **"address of"**. Addresses are usually shown in hexadecimal (base 16), starting with `0x`.

:::key
A variable has a **value** (what's inside the box) and an **address** (where the box is).
:::

## Why care?
Addresses let different parts of a program share the **same** box instead of making copies. That is what references and pointers are for.

@lesson 9.2 | References: another name for the same box
## A second name tag
A **reference** is a second name for an existing variable. Not a copy — the **same** box.

```cpp
int score { 10 };
int& ref { score };   // ref is another name for score

ref = 99;
std::cout << score;   // 99!
```

`int&` reads as "reference to int".

## Rules
- A reference must be connected to something when it is made.
- It can never be switched to a different variable later.

```cpp bad
int& r;   // error: a reference must refer to something
```

## const references
A `const` reference lets you **look** but not **change**:

```cpp
int lives { 3 };
const int& view { lives };

std::cout << view;   // fine
view = 5;            // error: it's const
```

:::term & (ampersand) has two jobs
In a type (`int& r`), `&` means **reference**. In front of a variable (`&x`), it means **address of**. Same symbol, different jobs.
:::

@lesson 9.3 | Passing by reference
## Letting a function change things
Remember: functions normally get a **copy** ([[6.3]]). With a reference parameter, they get the **real** variable.

```cpp
void addBonus(int& points)
{
    points += 50;
}

int main()
{
    int score { 100 };
    addBonus(score);
    std::cout << score;   // 150
    return 0;
}
```

## Swapping two values
```cpp
void swapValues(int& a, int& b)
{
    int temp { a };
    a = b;
    b = temp;
}
```

(C++ has this built in as `std::swap`.)

## Fast and safe: const reference
Copying a big string or vector takes time. A `const&` parameter avoids the copy, and still promises not to change it:

```cpp
void printAll(const std::vector<std::string>& names)
{
    for (const auto& n : names)
        std::cout << n << '\n';
}
```

:::best
Pass small things (`int`, `double`, `char`, `bool`) by value. Pass big things (`std::string`, `std::vector`, your own structs) by `const&`. Use plain `&` only when the function needs to change the original.
:::

@lesson 9.4 | Pointers: a note with an address
## What is a pointer?
A **pointer** is a variable that holds an **address**. It's like a note that says where a box is.

```cpp
int x { 5 };
int* ptr { &x };   // ptr holds the address of x
```

`int*` reads as "pointer to int".

## Following the pointer
Put `*` in front of a pointer to reach the box it points at. This is called **dereferencing**.

```cpp
std::cout << *ptr;   // 5 — the value at that address

*ptr = 20;           // change the box ptr points to
std::cout << x;      // 20
```

## Pointers can move
Unlike a reference, a pointer can point to a different box later:

```cpp
int a { 1 };
int b { 2 };
int* p { &a };
p = &b;          // now points to b
std::cout << *p; // 2
```

## Reference vs pointer
| | Reference | Pointer |
|---|---|---|
| Can be empty? | No | Yes (`nullptr`) |
| Can switch target? | No | Yes |
| How to use the value | just use its name | put `*` in front |

:::best
Prefer references when you can. Use pointers when something might be "nothing", or needs to change what it points to.
:::

@lesson 9.5 | nullptr: pointing at nothing
## The empty pointer
A pointer can point at nothing. We write that as `nullptr`.

```cpp
int* p { nullptr };   // points nowhere
```

## Check before using
Dereferencing `nullptr` crashes the program (or worse).

```cpp bad
int* p { nullptr };
std::cout << *p;   // crash!
```

```cpp good
if (p != nullptr)
{
    std::cout << *p;
}
```

You can also write simply `if (p)` — a pointer counts as `true` when it isn't `nullptr`.

:::warn
Always initialize pointers. An uninitialized pointer holds a random address, and using it is undefined behavior. If you have nothing to point at yet, use `nullptr`.
:::

## Dangling pointers
A pointer to a variable that no longer exists is **dangling**:

```cpp bad
int* makeBad()
{
    int local { 5 };
    return &local;   // local is destroyed when the function ends!
}
```

The pointer points at a box that's been thrown away. Never return the address of a local variable.

@lesson 9.6 | Dynamic memory and smart pointers
## Asking for memory while running
Sometimes you need to create something while the program runs, and keep it alive longer than one function. Old C++ used `new` and `delete`:

```cpp bad
int* p { new int { 5 } };   // ask for memory
// ... use *p ...
delete p;                   // give it back — easy to forget!
```

If you forget `delete`, the memory is never given back. That's a **memory leak**.

## Smart pointers do it for you
A **smart pointer** cleans up automatically when it's no longer needed.

```cpp
#include <memory>

auto p { std::make_unique<int>(5) };
std::cout << *p;   // 5
// no delete needed! freed automatically at the end of the block
```

## The two main kinds
- `std::unique_ptr` = one owner. When it goes away, the memory is freed. **Use this by default.**
- `std::shared_ptr` = many owners. Freed when the **last** owner goes away. Make with `std::make_shared`.

```cpp
auto a { std::make_shared<std::string>("hi") };
auto b { a };   // a and b share it
```

:::best
In modern C++, you almost never need `new` and `delete`. Use `std::vector` for lists, and `std::make_unique` when you need a single object created dynamically.
:::

@lesson 9.x | Chapter 9 summary and quiz
## Quick review
- Every variable has a value and an **address**. `&x` gives the address.
- A **reference** (`int&`) is another name for the same variable.
- Pass big things by `const&`. Use `&` when a function must change the original.
- A **pointer** (`int*`) holds an address. `*p` reaches the value.
- `nullptr` means "points at nothing". Check before using.
- Use smart pointers (`std::unique_ptr`) instead of `new`/`delete`.

## Quick check
Pick an answer. You find out right away if it is right.

:::choice
After `int a { 1 }; int& r { a }; r = 7;` what is `a`?
- [ ] `1`
- [x] `7`
- [ ] `8`
- [ ] It doesn't compile
---why
`r` is another name for `a`. Changing `r` changes `a`.
:::

:::choice
What does `*p` mean when `p` is a pointer?
- [ ] Multiply `p`
- [ ] The address of `p`
- [x] The value at the address `p` holds
- [ ] Make `p` empty
---why
`*` in front of a pointer "follows" it to the box it points at (dereferencing).
:::

:::choice
Which is the modern, safe way to create a single dynamic object?
- [ ] `new` and `delete`
- [x] `std::make_unique`
- [ ] `malloc`
- [ ] a global variable
---why
`std::make_unique` gives a `std::unique_ptr` that frees the memory automatically.
:::

## Quiz time
:::question
What does this print?

```cpp
int a { 3 };
int& r { a };
r = r * 4;
std::cout << a;
```
---answer
`12`. `r` is another name for `a`, so changing `r` changes `a`.
:::

:::question
What does this print?

```cpp
int x { 1 };
int y { 2 };
int* p { &x };
*p = 10;
p = &y;
*p = 20;
std::cout << x << ' ' << y;
```
---answer
`10 20`. First `p` points at `x` and sets it to 10. Then it points at `y` and sets it to 20.
:::

:::question
Write a function `doubleAll` that doubles every number in a `std::vector<int>`, changing the original list.
---answer
```cpp
void doubleAll(std::vector<int>& v)
{
    for (int& x : v)
    {
        x *= 2;
    }
}
```

Two references are needed: one for the parameter (so we change the caller's vector) and one in the loop (so we change the real items).
:::

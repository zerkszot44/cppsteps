@chapter 12 | Power tools and projects
@intro Operator overloading, move semantics, lambdas, threads — and two full projects to build.

@lesson 12.1 | Operator overloading
## Teach + and << about your types
`3 + 4` works because C++ knows how to add `int`s. But what about your own types?

```cpp
struct Money
{
    int dollars {};
    int cents {};
};

Money a { 2, 50 };
Money b { 1, 75 };
Money c { a + b };   // error: C++ doesn't know how to add Money
```

**Operator overloading** lets you teach it. You write a function named `operator+`.

## Writing operator+
```cpp
Money operator+(const Money& a, const Money& b)
{
    int totalCents { (a.dollars + b.dollars) * 100 + a.cents + b.cents };
    return Money { totalCents / 100, totalCents % 100 };
}
```

Now `a + b` works, and gives `Money { 4, 25 }`.

## Printing with <<
To print with `std::cout`, overload `operator<<`:

```cpp
std::ostream& operator<<(std::ostream& out, const Money& m)
{
    out << '$' << m.dollars << '.' << (m.cents < 10 ? "0" : "") << m.cents;
    return out;
}
```

```cpp
std::cout << a + b << '\n';
```

```output
$4.25
```

:::key
`operator<<` takes the stream by reference and **returns** it. That is what lets you chain: `std::cout << a << b`.
:::

## Comparing: ==
```cpp
bool operator==(const Money& a, const Money& b)
{
    return a.dollars == b.dollars && a.cents == b.cents;
}
```

:::adv The spaceship operator (C++20)
Adding `auto operator<=>(const Money&) const = default;` inside the struct gives you `==`, `!=`, `<`, `>`, `<=` and `>=` all at once.
:::

:::best
Only overload an operator when its meaning is obvious. `+` on Money is clear. `+` on a `Player` would be confusing — use a named function instead.
:::

@lesson 12.2 | Move semantics
## Copying can be slow
Copying an `int` is instant. Copying a `std::vector` with a million items means copying a million items.

```cpp
std::vector<int> big(1'000'000, 7);
std::vector<int> copy { big };   // copies all 1,000,000 numbers
```

## Moving instead of copying
Often we don't need the old one any more. Then we can **move** it: hand over the insides instead of copying them. Like giving someone your box instead of filling a new one item by item.

```cpp
#include <utility>

std::vector<int> big(1'000'000, 7);
std::vector<int> taken { std::move(big) };   // super fast

std::cout << taken.size() << '\n';   // 1000000
std::cout << big.size() << '\n';     // usually 0 — big was emptied
```

:::warn
After `std::move(x)`, don't use `x`'s value again. It is still valid (you can give it a new value), but what's inside is unknown.
:::

## Where moves happen for free
You often get moves without writing anything:

```cpp
std::vector<std::string> makeNames()
{
    std::vector<std::string> names { "Ana", "Ben" };
    return names;   // moved (or even skipped entirely), not copied
}
```

:::key
Returning a local variable from a function is cheap. You do not need to avoid returning vectors or strings.
:::

## unique_ptr can only move
A `std::unique_ptr` has exactly one owner, so it can't be copied — only moved:

```cpp
auto a { std::make_unique<int>(5) };
auto b { a };              // error: can't copy
auto c { std::move(a) };   // fine: c owns it now, a is empty
```

:::tip
As a beginner, you rarely need to write `std::move`. Knowing that it exists helps you read other people's code and understand error messages.
:::

@lesson 12.3 | Lambdas in depth
## A quick recap
A **lambda** is a function with no name, written right where you need it ([[11.2]]).

```cpp
auto square { [](int x) { return x * x; } };
std::cout << square(5);   // 25
```

## The parts
```cpp
[capture](parameters) { body }
```

- `[ ]` = the **capture list**: which outside variables the lambda can use.
- `( )` = parameters, just like a normal function.
- `{ }` = the steps.

## Capturing variables
A lambda can't see the variables around it unless you capture them.

```cpp
int limit { 10 };

auto isBig { [limit](int x) { return x > limit; } };   // copy of limit
std::cout << std::boolalpha << isBig(15);              // true
```

| Capture | Meaning |
|---|---|
| `[]` | capture nothing |
| `[x]` | a copy of `x` |
| `[&x]` | `x` itself, by reference (changes stick) |
| `[=]` | copies of everything used |
| `[&]` | everything used, by reference |

## Changing a captured variable
Capture by reference to change it:

```cpp
int clicks { 0 };
auto click { [&clicks]() { ++clicks; } };

click();
click();
std::cout << clicks;   // 2
```

## Lambdas + algorithms
```cpp
std::vector<std::string> names { "Ana", "Bartholomew", "Cleo" };

auto longOne { std::find_if(names.begin(), names.end(),
    [](const std::string& n) { return n.length() > 5; }) };

if (longOne != names.end())
    std::cout << *longOne << '\n';   // Bartholomew
```

:::warn
Be careful with `[&]` if the lambda is kept and used later. If the variables it refers to are gone by then, the references dangle.
:::

:::best
List captures by name (`[limit]`, `[&clicks]`) rather than `[=]` or `[&]`. It makes clear exactly what the lambda uses.
:::

@lesson 12.4 | Project: a text adventure game
Time to build something real! We'll make a tiny text adventure using things from the whole guide: structs, vectors, maps, functions, loops and `switch`.

## The plan
- The world is a list of **rooms**.
- Each room has a name, a description, and **exits** (like "north" → room 2).
- The player types commands: `go north`, `look`, `quit`.

## The full program
```cpp
#include <iostream>
#include <map>
#include <string>
#include <vector>

struct Room
{
    std::string name {};
    std::string description {};
    std::map<std::string, int> exits {};   // direction -> room index
};

std::vector<Room> makeWorld()
{
    return {
        { "Hall", "A dusty hall. Doors lead north and east.", { { "north", 1 }, { "east", 2 } } },
        { "Library", "Books everywhere. A door leads south.", { { "south", 0 } } },
        { "Kitchen", "It smells of old soup. Doors lead west and north.", { { "west", 0 }, { "north", 3 } } },
        { "Garden", "Sunlight! You found the way out. You win!", {} },
    };
}

void describe(const Room& room)
{
    std::cout << "\n== " << room.name << " ==\n" << room.description << '\n';
}

int main()
{
    std::vector<Room> world { makeWorld() };
    int here { 0 };
    describe(world[here]);

    while (true)
    {
        if (world[here].exits.empty())
            break;   // no exits = the end

        std::cout << "\n> ";
        std::string command {};
        std::cin >> command;

        if (command == "quit")
            break;
        else if (command == "look")
            describe(world[here]);
        else if (command == "go")
        {
            std::string direction {};
            std::cin >> direction;
            auto exit { world[here].exits.find(direction) };
            if (exit == world[here].exits.end())
                std::cout << "You can't go " << direction << ".\n";
            else
            {
                here = exit->second;
                describe(world[here]);
            }
        }
        else
            std::cout << "Try: go <direction>, look, quit\n";
    }
    std::cout << "\nThanks for playing!\n";
    return 0;
}
```

## How it works
- `Room` is a struct ([[10.2]]). Its `exits` map links a direction to a room number ([[8.6]]).
- `here` is the number of the room the player is in.
- `exits.find(direction)` looks up the direction. `exit->second` is the room number it leads to.
- The loop keeps asking for commands until the player wins or types `quit`.

## Ideas to extend it
- Add **items**: a `std::vector<std::string>` in each room, and `take` / `inventory` commands.
- Lock a door until the player has a key.
- Load the rooms from a file ([[11.5]]).

:::tip
Build it in small steps. First make two rooms and `go` work. Then add more. Compile after every few lines!
:::

@lesson 12.5 | Project: a to-do list app
A to-do list that **remembers** your tasks between runs, by saving them to a file.

## Features
- `add` a task
- `list` all tasks
- `done` a task by number
- tasks are saved to `todo.txt` and loaded at start

## The full program
```cpp
#include <fstream>
#include <iostream>
#include <string>
#include <vector>

struct Task
{
    std::string text {};
    bool done { false };
};

std::vector<Task> load(const std::string& file)
{
    std::vector<Task> tasks {};
    std::ifstream in { file };
    std::string line {};
    while (std::getline(in, line))
    {
        if (line.size() < 2)
            continue;
        tasks.push_back({ line.substr(2), line[0] == 'x' });   // "x Buy milk" or "- Buy milk"
    }
    return tasks;
}

void save(const std::string& file, const std::vector<Task>& tasks)
{
    std::ofstream out { file };
    for (const auto& t : tasks)
        out << (t.done ? 'x' : '-') << ' ' << t.text << '\n';
}

void list(const std::vector<Task>& tasks)
{
    if (tasks.empty())
        std::cout << "Nothing to do. Nice!\n";
    for (std::size_t i { 0 }; i < tasks.size(); ++i)
        std::cout << i + 1 << ". [" << (tasks[i].done ? 'x' : ' ') << "] " << tasks[i].text << '\n';
}

int main()
{
    const std::string file { "todo.txt" };
    std::vector<Task> tasks { load(file) };
    std::cout << "Commands: add <task>, list, done <number>, quit\n";

    std::string command {};
    while (std::cout << "> " && std::cin >> command && command != "quit")
    {
        if (command == "add")
        {
            std::string text {};
            std::getline(std::cin >> std::ws, text);
            tasks.push_back({ text, false });
        }
        else if (command == "list")
            list(tasks);
        else if (command == "done")
        {
            int n {};
            std::cin >> n;
            if (n >= 1 && n <= static_cast<int>(tasks.size()))
                tasks[n - 1].done = true;
            else
                std::cout << "No task number " << n << '\n';
        }
        else
            std::cout << "Unknown command\n";
        save(file, tasks);
    }
    return 0;
}
```

```output
Commands: add <task>, list, done <number>, quit
> add Learn pointers
> add Build a game
> done 1
> list
1. [x] Learn pointers
2. [ ] Build a game
> quit
```

## How it works
- Each task is a `Task` struct with text and a done flag.
- The file stores one task per line: `x` for done, `-` for not done.
- `load` reads the file with `std::getline` ([[11.5]]). If the file doesn't exist yet, it just returns an empty list.
- After every command, `save` writes the whole list back.

:::tip
Online compilers usually can't keep files between runs. Run this one on your own computer to see the saving work.
:::

## Ideas to extend it
- A `remove <number>` command (use `tasks.erase`).
- Due dates, or priorities with an `enum class`.
- `clear` to delete all finished tasks.

@lesson 12.6 | Intro to multithreading
## Doing two things at once
Modern computers have several **cores**: little brains that can work at the same time. A **thread** is one line of work. Using several threads lets a program do several things at once.

## Starting a thread
```cpp
#include <iostream>
#include <thread>

void countTo(int n, char tag)
{
    for (int i { 1 }; i <= n; ++i)
        std::cout << tag << i << ' ';
}

int main()
{
    std::jthread worker { countTo, 5, 'A' };   // runs at the same time as main
    countTo(5, 'B');
    return 0;   // a jthread waits for its work to finish automatically
}
```

```output
B1 A1 B2 B3 A2 A3 B4 A4 A5 B5
```

The order changes every run — the two threads really are running side by side.

:::term std::jthread
A thread that automatically waits ("joins") for its work to finish when it goes away (C++20). The older `std::thread` needs you to call `.join()` yourself.
:::

## The big danger: sharing
If two threads change the same variable at the same time, the result can be wrong. This is called a **data race**.

```cpp bad
int counter { 0 };
auto addLots { [&counter]() { for (int i { 0 }; i < 100'000; ++i) ++counter; } };

{
    std::jthread a { addLots };
    std::jthread b { addLots };
}
std::cout << counter;   // should be 200000, but often isn't!
```

## Fix: std::atomic
For simple counters, `std::atomic` makes each change safe:

```cpp good
#include <atomic>

std::atomic<int> counter { 0 };
// ... same code as before ...
std::cout << counter;   // always 200000
```

For bigger shared data, a `std::mutex` lets only one thread at a time into a piece of code.

:::warn
Threads are powerful but tricky. Bugs can appear only sometimes, which makes them very hard to find. Get comfortable with the rest of C++ first, and share as little data between threads as you can.
:::

@lesson 12.x | Chapter 12 summary and quiz
## Quick review
- **Operator overloading** teaches operators like `+`, `==` and `<<` to work with your types.
- **Moving** hands over the insides of an object instead of copying. `std::move` asks for a move.
- A **lambda**'s `[ ]` captures outside variables, by copy `[x]` or by reference `[&x]`.
- Projects combine everything: structs, vectors, maps, files and loops.
- **Threads** run work side by side. Shared data needs `std::atomic` or a `std::mutex`.

## Quick check
Pick an answer. You find out right away if it is right.

:::choice
What does `std::move(v)` do?
- [ ] Deletes `v`
- [ ] Copies `v`
- [x] Lets `v`'s insides be handed over instead of copied
- [ ] Moves `v` to another file
---why
A move transfers the contents cheaply. Don't rely on `v`'s value afterwards.
:::

:::choice
In a lambda, what does `[&count]` mean?
- [ ] A copy of `count`
- [x] `count` itself, by reference
- [ ] The address of `count`
- [ ] Ignore `count`
---why
`&` in the capture list means "use the real variable", so changes stick.
:::

:::choice
Two threads add to the same `int` at the same time. What's the problem called?
- [ ] An overflow
- [ ] A memory leak
- [x] A data race
- [ ] An off-by-one error
---why
A data race can give wrong results. `std::atomic` or a `std::mutex` fixes it.
:::

## Quiz time
:::question
Write `operator==` for this struct:

```cpp
struct Point
{
    int x {};
    int y {};
};
```
---answer
```cpp
bool operator==(const Point& a, const Point& b)
{
    return a.x == b.x && a.y == b.y;
}
```
:::

:::question
What does this print?

```cpp
int total { 0 };
auto add { [&total](int n) { total += n; } };
add(5);
add(10);
std::cout << total;
```
---answer
`15`. `total` is captured by reference, so each call changes the real `total`.
:::

:::question
Add a `remove <number>` command to the to-do app from [[12.5]].
---answer
Add this branch inside the loop:

```cpp
else if (command == "remove")
{
    int n {};
    std::cin >> n;
    if (n >= 1 && n <= static_cast<int>(tasks.size()))
        tasks.erase(tasks.begin() + (n - 1));
    else
        std::cout << "No task number " << n << '\n';
}
```
:::

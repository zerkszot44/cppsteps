@chapter 10 | Grouping data: enums, structs and classes
@intro Make your own types: named options, groups of values, and objects with behaviour.

@lesson 10.1 | enum class: a set of named options
## Named choices
Sometimes a value can only be one of a few options: a traffic light is red, yellow or green. An **enum** gives each option a name.

```cpp
enum class Light
{
    red,
    yellow,
    green,
};

Light now { Light::red };

if (now == Light::red)
{
    std::cout << "Stop!\n";
}
```

## Why not just use numbers?
`if (light == 2)` — what is 2? Nobody knows. `if (light == Light::green)` explains itself.

## enum class + switch
Enums and `switch` are a great team:

```cpp
void describe(Light l)
{
    switch (l)
    {
    case Light::red:    std::cout << "Stop\n";       break;
    case Light::yellow: std::cout << "Slow down\n";  break;
    case Light::green:  std::cout << "Go\n";         break;
    }
}
```

:::best
Use `enum class` (not plain `enum`). Its option names don't leak out and clash with other names, and it won't silently turn into a number.
:::

@lesson 10.2 | struct: a group of values
## Bundling data together
A **struct** groups related values into one new type.

```cpp
struct Player
{
    std::string name {};
    int health { 100 };
    int level { 1 };
};
```

Each value inside is called a **member**.

## Using a struct
```cpp
Player hero { "Ana", 80, 3 };

std::cout << hero.name << " has " << hero.health << " health.\n";

hero.health -= 10;   // use a dot . to reach a member
```

```output
Ana has 80 health.
```

## Default values
We gave the members starting values above. So this works too:

```cpp
Player newbie {};
newbie.name = "Ben";   // health is 100, level is 1
```

## Structs and functions
Pass structs by `const&` to avoid copies:

```cpp
void printPlayer(const Player& p)
{
    std::cout << p.name << " (level " << p.level << ")\n";
}
```

## Lists of structs
```cpp
std::vector<Player> team {
    { "Ana", 80, 3 },
    { "Ben", 100, 1 },
};

for (const auto& p : team)
    printPlayer(p);
```

:::key
A struct lets you treat several values as **one thing**. A `Player` is easier to pass around than three separate variables.
:::

@lesson 10.3 | Classes: objects with behaviour
## Data + actions
A **class** is like a struct, but it also holds **functions** that work on its data. These are called **member functions**.

```cpp
class Counter
{
public:
    void increase()
    {
        ++m_count;
    }

    int get() const
    {
        return m_count;
    }

private:
    int m_count { 0 };
};

int main()
{
    Counter clicks {};
    clicks.increase();
    clicks.increase();
    std::cout << clicks.get();   // 2
    return 0;
}
```

## Words to know
- A **class** is the blueprint (like the plan for a house).
- An **object** is one thing made from it (like an actual house). `clicks` is an object.
- `public:` = anyone can use these.
- `private:` = only the class's own functions can use these.

:::tip
Many people start private member names with `m_` (for "member"). It makes them easy to spot.
:::

## The const after get()
`int get() const` promises that `get` won't change the object. Mark every member function that only **reads** data as `const`.

## struct or class?
They're almost the same in C++. By habit:

- Use a **struct** for simple bundles of data with everything public.
- Use a **class** when the data has rules to protect, with private members and public functions.

@lesson 10.4 | Constructors: setting up an object
## The setup function
A **constructor** is a special member function that runs automatically when an object is created. It has the same name as the class and no return type.

```cpp
class BankAccount
{
public:
    BankAccount(std::string owner, double balance)
        : m_owner { owner }, m_balance { balance }
    {
        std::cout << "Account opened for " << m_owner << '\n';
    }

    double balance() const { return m_balance; }

private:
    std::string m_owner {};
    double m_balance {};
};

int main()
{
    BankAccount acc { "Ana", 50.0 };
    std::cout << acc.balance() << '\n';
    return 0;
}
```

```output
Account opened for Ana
50
```

## The member initializer list
The part after the `:` — `m_owner { owner }, m_balance { balance }` — sets the members' starting values. This is the preferred way to set them.

## Default constructor
A constructor with no parameters lets you write `BankAccount acc {};`:

```cpp
BankAccount()
    : m_owner { "nobody" }, m_balance { 0.0 }
{
}
```

## Destructors (a quick look)
A **destructor** runs when an object is destroyed. Its name is `~` plus the class name. You rarely need to write one yourself — `std::string`, `std::vector` and smart pointers clean up after themselves.

@lesson 10.5 | Keeping data safe (encapsulation)
## Why private?
If anyone can change a member, anyone can break it:

```cpp bad
struct Account
{
    double balance {};
};

Account a {};
a.balance = -1000000;   // oops, nothing stops this
```

## Guard the data
Make data `private`, and only allow changes through functions that check the rules:

```cpp good
class Account
{
public:
    void deposit(double amount)
    {
        if (amount > 0)
            m_balance += amount;
    }

    bool withdraw(double amount)
    {
        if (amount <= 0 || amount > m_balance)
            return false;   // not allowed
        m_balance -= amount;
        return true;
    }

    double balance() const { return m_balance; }

private:
    double m_balance { 0.0 };
};
```

Now the balance can never go below zero. The class protects its own rules.

:::term Encapsulation
Hiding an object's data and only allowing access through its functions. It keeps objects in a valid state and lets you change the inside later without breaking other code.
:::

## Getters and setters
- A **getter** reads a value: `balance()`.
- A **setter** changes a value (usually with checks): `deposit()`.

:::best
Keep data members private. Give a class the smallest set of public functions that does the job.
:::

@lesson 10.x | Chapter 10 summary and quiz
## Quick review
- `enum class` gives names to a fixed set of options.
- A `struct` groups values into one type. Use `.` to reach members.
- A `class` holds data **and** functions. An **object** is one made from it.
- `public` = anyone can use. `private` = only the class itself.
- A **constructor** sets up a new object. Use the member initializer list.
- Mark read-only member functions `const`.

## Quick check
Pick an answer. You find out right away if it is right.

:::choice
What is an **object**?
- [ ] The blueprint for a class
- [x] One thing made from a class
- [ ] A kind of loop
- [ ] A header file
---why
The class is the blueprint. An object is one actual thing built from it.
:::

:::choice
Who can use `private` members of a class?
- [ ] Everyone
- [ ] Only `main`
- [x] Only the class's own member functions
- [ ] Nobody
---why
That's the point of `private`: the class guards its own data.
:::

:::choice
When does a **constructor** run?
- [x] Automatically, when an object is created
- [ ] Only when you call it by name
- [ ] When the program ends
- [ ] Never
---why
The constructor sets up each new object as soon as it's made.
:::

## Quiz time
:::question
Make an `enum class` called `Direction` with the options up, down, left and right.
---answer
```cpp
enum class Direction
{
    up,
    down,
    left,
    right,
};
```
:::

:::question
Make a `struct Point` with two `double` members, `x` and `y`. Then write a function that takes two points and returns the distance between them. (Distance = square root of (dx² + dy²).)
---answer
```cpp
#include <cmath>

struct Point
{
    double x {};
    double y {};
};

double distance(const Point& a, const Point& b)
{
    double dx { b.x - a.x };
    double dy { b.y - a.y };
    return std::sqrt(dx * dx + dy * dy);
}
```
:::

:::question
Write a class `Timer` with a private `int` for seconds, a constructor that takes the starting seconds, a `tick()` function that takes away one second (but never below zero), and a `bool isDone() const`.
---answer
```cpp
class Timer
{
public:
    Timer(int seconds)
        : m_seconds { seconds }
    {
    }

    void tick()
    {
        if (m_seconds > 0)
            --m_seconds;
    }

    bool isDone() const
    {
        return m_seconds == 0;
    }

private:
    int m_seconds {};
};
```
:::

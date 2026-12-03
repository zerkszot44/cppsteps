@chapter 8 | Holding lots of data
@intro Lists that grow (vector), fixed lists (array), text tools, and key-value maps.

@lesson 8.1 | vector: a list that grows
## Many values in one box
What if you have 100 test scores? 100 variables would be silly. Use a **vector**: one name, many values.

```cpp
#include <iostream>
#include <vector>

int main()
{
    std::vector<int> scores { 90, 72, 85 };
    std::cout << scores[0] << '\n';   // 90
    std::cout << scores[2] << '\n';   // 85
    return 0;
}
```

- `std::vector<int>` = a list of `int`s.
- `{ 90, 72, 85 }` = the starting values.
- `scores[0]` = the **first** item.

## Counting starts at 0
Each item has a position number called an **index**. The first index is **0**, not 1.

| Index | 0 | 1 | 2 |
|---|---|---|---|
| Value | 90 | 72 | 85 |

:::key
A list with 3 items has indexes 0, 1, 2. The last index is always `size - 1`.
:::

## Changing and growing
```cpp
std::vector<std::string> names { "Ana", "Ben" };

names[1] = "Bob";          // change an item
names.push_back("Cleo");   // add to the end

std::cout << names.size(); // 3
```

## Going out of bounds
```cpp bad
std::vector<int> v { 1, 2, 3 };
std::cout << v[3];   // there is no index 3! undefined behavior
```

:::warn
`v[i]` does not check if `i` is valid. Use `v.at(i)` while learning — it stops the program with a clear error if `i` is out of range.
:::

@lesson 8.2 | Going through a list
## The range-based for loop
The easiest way to visit every item:

```cpp
std::vector<int> scores { 90, 72, 85 };

for (int s : scores)
{
    std::cout << s << ' ';
}
```

```output
90 72 85
```

Read it as: "for each `s` in `scores`".

## Changing items in a loop
Add `&` to work on the **real** items, not copies (more about `&` in [[9.2]]):

```cpp
for (int& s : scores)
{
    s += 5;   // everyone gets 5 bonus points
}
```

## Avoid copies of big things
For strings or other big items, use `const auto&`. It's fast and safe:

```cpp
std::vector<std::string> names { "Ana", "Ben", "Cleo" };
for (const auto& name : names)
{
    std::cout << "Hi " << name << '\n';
}
```

:::term auto
`auto` tells C++ "work out the type for me". Here it becomes `std::string`.
:::

## When you need the index
Use a normal `for` loop:

```cpp
for (std::size_t i { 0 }; i < names.size(); ++i)
{
    std::cout << i + 1 << ". " << names[i] << '\n';
}
```

```output
1. Ana
2. Ben
3. Cleo
```

## Example: average score
```cpp
std::vector<double> scores { 90, 72, 85, 64 };
double total { 0.0 };
for (double s : scores)
{
    total += s;
}
std::cout << "Average: " << total / scores.size() << '\n';
```

@lesson 8.3 | vector tools
## Handy vector functions
| Code | What it does |
|---|---|
| `v.push_back(x)` | add `x` to the end |
| `v.pop_back()` | remove the last item |
| `v.size()` | how many items |
| `v.empty()` | `true` if there are no items |
| `v.clear()` | remove everything |
| `v.front()` / `v.back()` | first / last item |
| `v.at(i)` | item at `i`, with safety check |
| `v.insert(v.begin() + i, x)` | put `x` at position `i` |
| `v.erase(v.begin() + i)` | remove the item at `i` |

```cpp
std::vector<int> v {};
v.push_back(10);
v.push_back(20);
v.push_back(30);   // v is {10, 20, 30}

v.erase(v.begin() + 1);   // v is {10, 30}
v.pop_back();             // v is {10}
std::cout << v.size();    // 1
```

## Starting with a size
```cpp
std::vector<int> zeros(5);       // {0, 0, 0, 0, 0}
std::vector<int> sevens(3, 7);   // {7, 7, 7}
```

:::warn
Note the **round** brackets. `std::vector<int> v(5)` makes 5 zeros. But `std::vector<int> v{ 5 }` makes a list with one item: 5.
:::

## Sorting and searching
The `<algorithm>` library has ready-made tools:

```cpp
#include <algorithm>

std::vector<int> v { 4, 1, 3 };
std::sort(v.begin(), v.end());      // {1, 3, 4}
std::reverse(v.begin(), v.end());   // {4, 3, 1}
```

More in [[11.2]].

@lesson 8.4 | Fixed-size lists (array)
## std::array
If your list size never changes, use `std::array`. You must give the size up front.

```cpp
#include <array>

std::array<int, 7> dailySteps { 3000, 4500, 8000, 2000, 6000, 9000, 7000 };
std::cout << dailySteps.size();   // 7
```

It works almost like a vector: `[ ]`, `.at()`, `.size()`, and range-for loops all work. But it can't grow or shrink.

## C-style arrays
You will see older code use plain arrays:

```cpp
int numbers[3] { 1, 2, 3 };
```

They work, but they don't know their own size and have fewer safety features.

:::best
Use `std::vector` by default. Use `std::array` when the size is fixed and known in advance. Avoid C-style arrays in new code.
:::

## Grids (2D lists)
A list of lists makes a grid:

```cpp
std::vector<std::vector<char>> board {
    { 'X', 'O', 'X' },
    { ' ', 'X', 'O' },
    { 'O', ' ', 'X' },
};

std::cout << board[1][2];   // row 1, column 2: 'O'
```

@lesson 8.5 | String tools
## Strings are lists of characters
A `std::string` works a lot like a vector of `char`s.

```cpp
std::string word { "hello" };
std::cout << word[0];          // h
std::cout << word.length();    // 5

for (char c : word)
    std::cout << c << '-';     // h-e-l-l-o-
```

## Handy string functions
| Code | What it does | Example result |
|---|---|---|
| `s.length()` / `s.size()` | number of characters | `5` |
| `s.empty()` | is it empty? | `false` |
| `s + t` / `s += t` | join text | `"hello world"` |
| `s.substr(1, 3)` | 3 chars starting at index 1 | `"ell"` |
| `s.find("ll")` | where `"ll"` starts | `2` |
| `s.replace(0, 1, "J")` | swap 1 char at 0 for "J" | `"Jello"` |
| `s.at(i)` / `s[i]` | one character | `'e'` |
| `std::toupper(c)` | uppercase one char (`<cctype>`) | `'H'` |

## Searching text
`find` returns the position, or `std::string::npos` if it's not there:

```cpp
std::string text { "I like C++" };

if (text.find("C++") != std::string::npos)
{
    std::cout << "Found it!\n";
}
```

## Reading a whole line
`std::cin >> s` stops at a space. `std::getline` reads everything up to Enter:

```cpp
std::string sentence {};
std::getline(std::cin >> std::ws, sentence);
```

## Numbers ↔ text
```cpp
int n { std::stoi("123") };           // "123" -> 123
double d { std::stod("2.5") };        // "2.5" -> 2.5
std::string s { std::to_string(42) }; // 42 -> "42"
```

@lesson 8.6 | map: look things up by name
## Key → value
A **map** stores pairs: a **key** you look up, and a **value** you get back. Like a dictionary: word → meaning.

```cpp
#include <iostream>
#include <map>
#include <string>

int main()
{
    std::map<std::string, int> ages {
        { "Ana", 12 },
        { "Ben", 15 },
    };

    ages["Cleo"] = 11;               // add a new pair
    std::cout << ages["Ben"] << '\n'; // 15
    return 0;
}
```

## Does it have a key?
```cpp
if (ages.contains("Dan"))   // C++20
{
    std::cout << "Dan is " << ages["Dan"] << '\n';
}
else
{
    std::cout << "No Dan here.\n";
}
```

:::warn
`ages["Dan"]` **adds** Dan (with age 0) if he isn't there yet! Check with `contains` (or `find`) first if you only want to look.
:::

## Looping through a map
A `std::map` keeps its keys sorted.

```cpp
for (const auto& [name, age] : ages)
{
    std::cout << name << " is " << age << '\n';
}
```

```output
Ana is 12
Ben is 15
Cleo is 11
```

## Example: counting words
```cpp
std::map<std::string, int> counts {};
std::string word {};
while (std::cin >> word)
{
    ++counts[word];   // new words start at 0, then become 1
}
```

:::tip
`std::unordered_map` (from `<unordered_map>`) works the same way but is usually faster. It just doesn't keep keys in order.
:::

@lesson 8.x | Chapter 8 summary and quiz
## Quick review
- `std::vector<T>` is a list that can grow. Use `push_back` to add.
- Indexes start at **0**. The last one is `size() - 1`.
- `for (const auto& x : list)` visits every item.
- `std::array<T, N>` is a fixed-size list.
- Strings have tools: `length`, `substr`, `find`, `+`.
- `std::map<Key, Value>` looks up values by key.

## Quick check
Pick an answer. You find out right away if it is right.

:::choice
For `std::vector<int> v { 4, 8, 15 };` what is `v[1]`?
- [ ] `4`
- [x] `8`
- [ ] `15`
- [ ] out of bounds
---why
Indexes start at 0, so `v[1]` is the second item.
:::

:::choice
Which adds `16` to the end of `v`?
- [ ] `v.add(16);`
- [ ] `v += 16;`
- [x] `v.push_back(16);`
- [ ] `v[3] = 16;`
---why
`push_back` adds to the end and grows the vector. `v[3]` would be out of bounds.
:::

:::choice
What does a `std::map<std::string, int>` store?
- [ ] A list of numbers
- [x] Pairs of a text key and a number value
- [ ] A grid of strings
- [ ] Only one string
---why
A map links each key (here a `std::string`) to a value (here an `int`).
:::

## Quiz time
:::question
What does this print?

```cpp
std::vector<int> v { 5, 10, 15, 20 };
std::cout << v[1] + v[3];
```
---answer
`30`. `v[1]` is 10 and `v[3]` is 20.
:::

:::question
What's wrong here?

```cpp
std::vector<int> v { 1, 2, 3 };
for (std::size_t i { 0 }; i <= v.size(); ++i)
    std::cout << v[i];
```
---answer
`i <= v.size()` goes one step too far: it tries `v[3]`, which doesn't exist. Use `i < v.size()`.
:::

:::question
Write a function that takes a `std::vector<int>` and returns the biggest number in it. (Assume the list is not empty.)
---answer
```cpp
int biggest(const std::vector<int>& v)
{
    int best { v[0] };
    for (int x : v)
    {
        if (x > best)
            best = x;
    }
    return best;
}
```

(There's also a ready-made tool: `*std::max_element(v.begin(), v.end())`.)
:::

:::question
Write a program that reads a word and prints it backwards.
---answer
```cpp
#include <iostream>
#include <string>

int main()
{
    std::string word {};
    std::cin >> word;

    for (int i { static_cast<int>(word.length()) - 1 }; i >= 0; --i)
    {
        std::cout << word[i];
    }
    std::cout << '\n';
    return 0;
}
```

Or with `<algorithm>`: `std::reverse(word.begin(), word.end());`
:::

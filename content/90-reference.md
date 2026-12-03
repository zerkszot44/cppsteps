@chapter R | Quick reference
@intro Look-up pages for the most-used tools. Short and to the point.

@lesson R.1 | iostream: printing and reading
## std::cout
Print to the screen.

```cpp
std::cout << "Score: " << 10 << '\n';
```

## std::cin
Read from the keyboard into a variable. Stops at spaces.

```cpp
int age {};
std::cin >> age;
```

## std::getline
Read a whole line, spaces included.

```cpp
std::string line {};
std::getline(std::cin >> std::ws, line);
```

## std::cerr
Print errors and debug messages. Shows up right away.

```cpp
std::cerr << "Something went wrong!\n";
```

## Formatting numbers
Needs `#include <iomanip>`.

```cpp
std::cout << std::fixed << std::setprecision(2) << 3.14159;   // 3.14
std::cout << std::setw(5) << 42;                              // "   42"
std::cout << std::boolalpha << true;                          // true
```

@lesson R.2 | string functions
All need `#include <string>`.

| Code | What it does |
|---|---|
| `s.length()` / `s.size()` | number of characters |
| `s.empty()` | `true` if no characters |
| `s[i]` / `s.at(i)` | one character (`at` checks the index) |
| `s + t`, `s += t` | join text |
| `s.substr(start, count)` | part of the text |
| `s.find(t)` | position of `t`, or `std::string::npos` |
| `s.replace(pos, count, t)` | replace part of the text |
| `s.insert(pos, t)` | insert `t` at `pos` |
| `s.erase(pos, count)` | remove characters |
| `s.front()` / `s.back()` | first / last character |
| `s.clear()` | make it empty |
| `std::stoi(s)` / `std::stod(s)` | text → `int` / `double` |
| `std::to_string(n)` | number → text |

```cpp
std::string s { "Hello, world" };
std::cout << s.substr(7, 5);   // world
std::cout << s.find("o");      // 4
```

## Character tools
Need `#include <cctype>`.

| Code | What it does |
|---|---|
| `std::isdigit(c)` | is it `0`–`9`? |
| `std::isalpha(c)` | is it a letter? |
| `std::isspace(c)` | is it a space, tab or new line? |
| `std::toupper(c)` / `std::tolower(c)` | change case |

@lesson R.3 | vector functions
All need `#include <vector>`.

| Code | What it does |
|---|---|
| `std::vector<int> v { 1, 2, 3 };` | make a list |
| `v.push_back(x)` | add to the end |
| `v.pop_back()` | remove the last item |
| `v.size()` | number of items |
| `v.empty()` | `true` if no items |
| `v[i]` / `v.at(i)` | item at index `i` |
| `v.front()` / `v.back()` | first / last item |
| `v.insert(v.begin() + i, x)` | insert at index `i` |
| `v.erase(v.begin() + i)` | remove item at index `i` |
| `v.clear()` | remove everything |
| `v.resize(n)` | change the size to `n` |

```cpp
for (const auto& item : v)
    std::cout << item << ' ';
```

@lesson R.4 | algorithm functions
All need `#include <algorithm>`.

| Code | What it does |
|---|---|
| `std::sort(v.begin(), v.end())` | sort small → big |
| `std::sort(v.begin(), v.end(), std::greater{})` | sort big → small |
| `std::reverse(v.begin(), v.end())` | reverse |
| `std::find(v.begin(), v.end(), x)` | find `x` (compare with `v.end()`) |
| `std::count(v.begin(), v.end(), x)` | how many times `x` appears |
| `std::count_if(b, e, test)` | how many pass a test |
| `std::max_element(b, e)` / `std::min_element(b, e)` | biggest / smallest (gives an iterator; use `*`) |
| `std::max(a, b)` / `std::min(a, b)` | bigger / smaller of two |
| `std::swap(a, b)` | swap two values |
| `std::accumulate(b, e, 0)` | add them all up (`<numeric>`) |

```cpp
std::vector<int> v { 4, 1, 3 };
std::sort(v.begin(), v.end());
int biggest { *std::max_element(v.begin(), v.end()) };   // 4
```

@lesson R.5 | cmath: number tools
All need `#include <cmath>`.

| Code | What it does | Example |
|---|---|---|
| `std::sqrt(x)` | square root | `std::sqrt(25)` → `5` |
| `std::pow(a, b)` | `a` to the power of `b` | `std::pow(2, 3)` → `8` |
| `std::abs(x)` | remove the minus sign | `std::abs(-7)` → `7` |
| `std::round(x)` | round to nearest | `std::round(2.5)` → `3` |
| `std::floor(x)` | round down | `std::floor(2.9)` → `2` |
| `std::ceil(x)` | round up | `std::ceil(2.1)` → `3` |
| `std::sin(x)`, `std::cos(x)` | trig (x in radians) | |

## Random numbers
Needs `#include <random>`.

```cpp
std::mt19937 rng { std::random_device{}() };
std::uniform_int_distribution<int> dist { 1, 6 };
int roll { dist(rng) };
```

@lesson R.6 | Cheat sheet
## Program shape
```cpp
#include <iostream>

int main()
{
    // your code here
    return 0;
}
```

## Variables
```cpp
int whole { 42 };
double decimal { 3.14 };
bool flag { true };
char letter { 'A' };
std::string text { "hello" };
const int fixedValue { 10 };
```

## Choices
```cpp
if (x > 0)
{
}
else if (x < 0)
{
}
else
{
}
```

## Loops
```cpp
for (int i { 0 }; i < 10; ++i) { }
while (condition) { }
for (const auto& item : list) { }
```

## Functions
```cpp
int add(int a, int b)
{
    return a + b;
}
```

## Lists and maps
```cpp
std::vector<int> nums { 1, 2, 3 };
nums.push_back(4);

std::map<std::string, int> ages { { "Ana", 12 } };
ages["Ben"] = 15;
```

## Structs and classes
```cpp
struct Point
{
    double x {};
    double y {};
};

class Counter
{
public:
    void add() { ++m_n; }
    int get() const { return m_n; }
private:
    int m_n { 0 };
};
```

## Operators at a glance
| Kind | Operators |
|---|---|
| math | `+ - * / %` |
| shortcuts | `+= -= *= /= ++ --` |
| compare | `== != < > <= >=` |
| logic | `&& \|\| !` |

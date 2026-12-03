@chapter P | Practice problems
@intro Extra exercises with hints and answers. ⭐ = easy, ⭐⭐ = medium, ⭐⭐⭐ = challenge.

@lesson P.1 | Warm-up problems (chapters 1–4)
Try each problem yourself first. Stuck? Press **Show hint**. Still stuck? That's fine — read the answer, then try again tomorrow without looking.

:::tip
Every answer has a **▶ Run** button. Change the code and run it again to see what happens.
:::

## Problems
:::question ⭐ Seconds to minutes
Ask the user for a number of seconds. Print it as minutes and seconds. For `135`, print `2 minutes and 15 seconds`.
---hint
Integer division `/` gives the minutes. The remainder `%` gives the seconds left over.
---answer
```cpp
#include <iostream>

int main()
{
    std::cout << "Seconds: ";
    int total {};
    std::cin >> total;

    std::cout << total / 60 << " minutes and " << total % 60 << " seconds\n";
    return 0;
}
```
:::

:::question ⭐ Biggest of three
Ask for three whole numbers and print the biggest one.
---hint
Start by assuming the first one is the biggest. Then check the other two with `if`.
---answer
```cpp
#include <iostream>

int main()
{
    int a {}, b {}, c {};
    std::cout << "Enter three numbers: ";
    std::cin >> a >> b >> c;

    int biggest { a };
    if (b > biggest)
        biggest = b;
    if (c > biggest)
        biggest = c;

    std::cout << "Biggest: " << biggest << '\n';
    return 0;
}
```
:::

:::question ⭐ Leap year
A year is a leap year if it can be divided by 4, **except** years divided by 100, **unless** they can also be divided by 400. Ask for a year and say whether it's a leap year. (2024 → yes, 1900 → no, 2000 → yes.)
---hint
"Can be divided by 4" means `year % 4 == 0`. Combine the three rules with `&&` and `||`.
---answer
```cpp
#include <iostream>

int main()
{
    std::cout << "Year: ";
    int year {};
    std::cin >> year;

    bool leap { (year % 4 == 0 && year % 100 != 0) || year % 400 == 0 };
    std::cout << year << (leap ? " is" : " is not") << " a leap year.\n";
    return 0;
}
```
:::

:::question ⭐⭐ Grade calculator
Ask for a test score from 0 to 100. Print the grade: 90+ is A, 80+ is B, 70+ is C, 60+ is D, below 60 is F. If the number is outside 0–100, print an error instead.
---hint
Check for the error first. Then use an `if` / `else if` chain from the **highest** grade down.
---answer
```cpp
#include <iostream>

int main()
{
    std::cout << "Score (0-100): ";
    int score {};
    std::cin >> score;

    if (score < 0 || score > 100)
        std::cout << "That's not a valid score.\n";
    else if (score >= 90)
        std::cout << "A\n";
    else if (score >= 80)
        std::cout << "B\n";
    else if (score >= 70)
        std::cout << "C\n";
    else if (score >= 60)
        std::cout << "D\n";
    else
        std::cout << "F\n";
    return 0;
}
```
:::

:::question ⭐⭐ Change maker
Ask for an amount of cents (like `287`). Print how many quarters (25), dimes (10), nickels (5) and pennies (1) make it, using as few coins as possible.
---hint
Use `/` to count how many of the biggest coin fit, then `%` to keep what's left over for the next coin.
---answer
```cpp
#include <iostream>

int main()
{
    std::cout << "Cents: ";
    int cents {};
    std::cin >> cents;

    std::cout << "Quarters: " << cents / 25 << '\n';
    cents %= 25;
    std::cout << "Dimes: " << cents / 10 << '\n';
    cents %= 10;
    std::cout << "Nickels: " << cents / 5 << '\n';
    cents %= 5;
    std::cout << "Pennies: " << cents << '\n';
    return 0;
}
```
:::

@lesson P.2 | Building skills (chapters 5–8)
Loops, functions and lists. These take a bit longer — that's the point!

## Problems
:::question ⭐ Countdown
Print a countdown from 10 to 1, then `Liftoff! 🚀`.
---hint
A `for` loop can count **down**: start at 10, keep going while `i >= 1`, and use `--i`.
---answer
```cpp
#include <iostream>

int main()
{
    for (int i { 10 }; i >= 1; --i)
    {
        std::cout << i << "...\n";
    }
    std::cout << "Liftoff! 🚀\n";
    return 0;
}
```
:::

:::question ⭐⭐ Is it prime?
Write a function `bool isPrime(int n)`. A prime number is bigger than 1 and can only be divided by 1 and itself. Print all primes from 1 to 50.
---hint
Try dividing `n` by every number from 2 up. If any divides evenly (`n % d == 0`), it's not prime. You only need to check up to `d * d <= n`.
---answer
```cpp
#include <iostream>

bool isPrime(int n)
{
    if (n < 2)
        return false;
    for (int d { 2 }; d * d <= n; ++d)
    {
        if (n % d == 0)
            return false;
    }
    return true;
}

int main()
{
    for (int n { 1 }; n <= 50; ++n)
    {
        if (isPrime(n))
            std::cout << n << ' ';
    }
    std::cout << '\n';
    return 0;
}
```
:::

:::question ⭐⭐ Palindrome checker
Write `bool isPalindrome(const std::string& word)`. A palindrome reads the same backwards, like `racecar` or `level`.
---hint
Compare the first character with the last, the second with the second-last, and so on. Stop in the middle.
---answer
```cpp
#include <iostream>
#include <string>

bool isPalindrome(const std::string& word)
{
    if (word.empty())
        return true;
    std::size_t left { 0 };
    std::size_t right { word.length() - 1 };
    while (left < right)
    {
        if (word[left] != word[right])
            return false;
        ++left;
        --right;
    }
    return true;
}

int main()
{
    std::cout << std::boolalpha;
    std::cout << isPalindrome("racecar") << '\n';   // true
    std::cout << isPalindrome("pizza") << '\n';     // false
    return 0;
}
```
:::

:::question ⭐⭐ Score statistics
Put these scores in a `std::vector<int>`: `72, 95, 88, 61, 79, 93`. Print the lowest, highest and average score.
---hint
Loop through once. Keep a running total, plus the smallest and biggest seen so far (start both at the first score).
---answer
```cpp
#include <iostream>
#include <vector>

int main()
{
    std::vector<int> scores { 72, 95, 88, 61, 79, 93 };

    int lowest { scores[0] };
    int highest { scores[0] };
    int total { 0 };
    for (int s : scores)
    {
        if (s < lowest)
            lowest = s;
        if (s > highest)
            highest = s;
        total += s;
    }

    std::cout << "Lowest: " << lowest << '\n';
    std::cout << "Highest: " << highest << '\n';
    std::cout << "Average: " << static_cast<double>(total) / scores.size() << '\n';
    return 0;
}
```
:::

:::question ⭐⭐⭐ Letter counter
Count how many times each letter appears in a sentence, ignoring upper/lower case and anything that isn't a letter. Print the counts in alphabetical order.
---hint
Use a `std::map<char, int>`. For each character, skip it if `std::isalpha` is false, otherwise do `++counts[std::tolower(c)]`. A map keeps its keys sorted for you.
---answer
```cpp
#include <cctype>
#include <iostream>
#include <map>
#include <string>

int main()
{
    std::string text { "Hello, World! C++ is fun." };
    std::map<char, int> counts {};

    for (char c : text)
    {
        unsigned char uc { static_cast<unsigned char>(c) };
        if (std::isalpha(uc))
            ++counts[static_cast<char>(std::tolower(uc))];
    }

    for (const auto& [letter, count] : counts)
        std::cout << letter << ": " << count << '\n';
    return 0;
}
```
:::

@lesson P.3 | Challenge projects (chapters 9–12)
Bigger problems that use structs, classes and more. Take your time — each one might take an evening.

## Problems
:::question ⭐⭐ Swap and sort three
Write `void sortThree(int& a, int& b, int& c)` that puts the three values in order, smallest first, by changing the originals.
---hint
Use references so the function changes the caller's variables. Compare pairs and `std::swap` them when they're in the wrong order — three compares are enough.
---answer
```cpp
#include <iostream>
#include <utility>

void sortThree(int& a, int& b, int& c)
{
    if (a > b) std::swap(a, b);
    if (b > c) std::swap(b, c);
    if (a > b) std::swap(a, b);
}

int main()
{
    int x { 9 }, y { 2 }, z { 5 };
    sortThree(x, y, z);
    std::cout << x << ' ' << y << ' ' << z << '\n';   // 2 5 9
    return 0;
}
```
:::

:::question ⭐⭐ Rectangle class
Make a class `Rectangle` with a private width and height, a constructor, `area()`, `perimeter()`, and `isSquare()`. All three functions should be `const`.
---hint
Store the sizes as `double` members (`m_width`, `m_height`). Set them in the constructor's member initializer list.
---answer
```cpp
#include <iostream>

class Rectangle
{
public:
    Rectangle(double width, double height)
        : m_width { width }, m_height { height }
    {
    }

    double area() const { return m_width * m_height; }
    double perimeter() const { return 2 * (m_width + m_height); }
    bool isSquare() const { return m_width == m_height; }

private:
    double m_width {};
    double m_height {};
};

int main()
{
    Rectangle r { 4.0, 2.5 };
    std::cout << "Area: " << r.area() << '\n';
    std::cout << "Perimeter: " << r.perimeter() << '\n';
    std::cout << std::boolalpha << "Square? " << r.isSquare() << '\n';
    return 0;
}
```
:::

:::question ⭐⭐⭐ Bank account with history
Make a class `Account` with `deposit`, `withdraw` (which refuses to go below zero), `balance`, and `printHistory`, which lists every successful transaction.
---hint
Keep a `std::vector<std::string>` of history lines as a private member. Add a line each time `deposit` or a successful `withdraw` happens.
---answer
```cpp
#include <iostream>
#include <string>
#include <vector>

class Account
{
public:
    void deposit(double amount)
    {
        if (amount <= 0)
            return;
        m_balance += amount;
        m_history.push_back("Deposit  +" + std::to_string(amount));
    }

    bool withdraw(double amount)
    {
        if (amount <= 0 || amount > m_balance)
            return false;
        m_balance -= amount;
        m_history.push_back("Withdraw -" + std::to_string(amount));
        return true;
    }

    double balance() const { return m_balance; }

    void printHistory() const
    {
        for (const auto& line : m_history)
            std::cout << line << '\n';
    }

private:
    double m_balance { 0.0 };
    std::vector<std::string> m_history {};
};

int main()
{
    Account acc {};
    acc.deposit(100);
    acc.withdraw(30);
    acc.withdraw(500);   // refused
    acc.printHistory();
    std::cout << "Balance: " << acc.balance() << '\n';
    return 0;
}
```
:::

:::question ⭐⭐⭐ Tic-tac-toe winner
Given a 3×3 board as `std::array<std::array<char, 3>, 3>` filled with `'X'`, `'O'` or `' '`, write `char winner(const Board& b)` that returns `'X'`, `'O'`, or `' '` if nobody has won.
---hint
Check the 3 rows, the 3 columns and the 2 diagonals. A line wins if all three cells match and aren't `' '`. A small helper `line(a, b, c)` makes this neat.
---answer
```cpp
#include <array>
#include <iostream>

using Board = std::array<std::array<char, 3>, 3>;

char line(char a, char b, char c)
{
    return (a != ' ' && a == b && b == c) ? a : ' ';
}

char winner(const Board& b)
{
    for (int i { 0 }; i < 3; ++i)
    {
        if (char w { line(b[i][0], b[i][1], b[i][2]) }; w != ' ') return w;   // row
        if (char w { line(b[0][i], b[1][i], b[2][i]) }; w != ' ') return w;   // column
    }
    if (char w { line(b[0][0], b[1][1], b[2][2]) }; w != ' ') return w;
    return line(b[0][2], b[1][1], b[2][0]);
}

int main()
{
    Board b { {
        { 'X', 'O', 'O' },
        { ' ', 'X', 'O' },
        { 'O', ' ', 'X' },
    } };
    std::cout << "Winner: " << winner(b) << '\n';   // X
    return 0;
}
```

`using Board = ...` gives a long type a short name. The `if (init; condition)` form makes a variable that only lives inside that `if`.
:::

@lesson P.4 | Reverse engineering puzzles (chapter 13)
Read the assembly and work out the C++. All of these are real GCC `-O1` output for x86-64 Linux, so arguments arrive in `edi`, `esi`, `edx`... and the answer goes back in `eax`.

:::tip
After answering, paste your C++ into [Compiler Explorer](https://godbolt.org/) with `-O1` and see if you get the same assembly!
:::

## Puzzles
:::question ⭐ Puzzle 1
```asm
puzzle1(int):
        lea     eax, [rdi+1]
        ret
```
---hint
`lea` is doing simple math here: `rdi + 1`.
---answer
```cpp
int puzzle1(int x)
{
    return x + 1;
}
```
:::

:::question ⭐⭐ Puzzle 2
```asm
puzzle2(int, int):
        cmp     edi, esi
        mov     eax, esi
        cmovge  eax, edi
        ret
```
---hint
`cmovge` means "move if greater or equal". It picks one of the two arguments.
---answer
It returns the bigger of the two numbers:

```cpp
int puzzle2(int a, int b)
{
    return (a >= b) ? a : b;
}
```
:::

:::question ⭐⭐ Puzzle 3
```asm
puzzle3(int):
        mov     eax, edi
        and     eax, 1
        ret
```
---hint
`and eax, 1` keeps only the lowest bit of the number. When is the lowest bit 1?
---answer
The lowest bit is 1 for odd numbers, so this returns 1 for odd and 0 for even:

```cpp
bool puzzle3(int x)
{
    return x & 1;   // compilers turn x % 2 != 0 into similar code
}
```
:::

:::question ⭐⭐⭐ Puzzle 4
```asm
puzzle4(int const*, int):
        test    esi, esi
        jle     .L4
        mov     rax, rdi
        movsx   rsi, esi
        lea     rcx, [rdi+rsi*4]
        mov     edx, 0
.L3:
        add     edx, DWORD PTR [rax]
        add     rax, 4
        cmp     rax, rcx
        jne     .L3
.L1:
        mov     eax, edx
        ret
.L4:
        mov     edx, 0
        jmp     .L1
```
---hint
The first argument is a **pointer to ints**, the second is a count. `.L3` is a loop (it jumps backwards). Each trip reads `[rax]` and moves `rax` forward by 4 bytes — the size of one `int`.
---answer
It adds up `count` numbers from an array:

```cpp
int puzzle4(const int* data, int count)
{
    int total = 0;
    for (int i = 0; i < count; ++i)
        total += data[i];
    return total;
}
```

`rcx` is set to the address just past the end (`data + count`), and the loop stops when `rax` reaches it.
:::

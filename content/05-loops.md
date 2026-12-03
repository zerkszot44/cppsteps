@chapter 5 | Repeating things (loops)
@intro while, for, break and continue — plus random numbers and a guessing game.

@lesson 5.1 | while loops
## Repeat while true
A `while` loop repeats its code **as long as** the condition is true.

```cpp
int count { 1 };

while (count <= 5)
{
    std::cout << count << ' ';
    ++count;
}
```

```output
1 2 3 4 5
```

## How it works
1. Check the condition. Is `count <= 5`?
2. If **true**: run the code inside `{ }`, then go back to step 1.
3. If **false**: skip the loop and carry on below it.

Each trip through the loop is called an **iteration**.

## Infinite loops
If the condition never becomes false, the loop never ends.

```cpp bad
int count { 1 };
while (count <= 5)
{
    std::cout << count;
    // forgot ++count! count is always 1
}
```

:::warn
Make sure something inside the loop moves it toward the end. If your program freezes, press **Ctrl + C** in the terminal to stop it.
:::

## Looping until the user is done
```cpp
int number {};
std::cout << "Enter numbers to add (0 to stop):\n";

int total { 0 };
std::cin >> number;
while (number != 0)
{
    total += number;
    std::cin >> number;
}
std::cout << "Total: " << total << '\n';
```

@lesson 5.2 | for loops
## Counting loops
A `for` loop is the neatest way to repeat something a **set number of times**.

```cpp
for (int i { 1 }; i <= 5; ++i)
{
    std::cout << i << ' ';
}
```

```output
1 2 3 4 5
```

## The three parts
Inside `( )` there are three parts, split by `;`:

- `int i { 1 }` = **start**: make a counter. Runs once.
- `i <= 5` = **check**: keep going while this is true.
- `++i` = **step**: runs after each trip.

It does the same as this `while` loop, but tidier:

```cpp
int i { 1 };
while (i <= 5)
{
    std::cout << i << ' ';
    ++i;
}
```

## Counting in other ways
```cpp
for (int i { 0 }; i < 10; i += 2)   // 0 2 4 6 8
for (int i { 10 }; i > 0; --i)      // 10 9 8 ... 1
```

:::tip
Programmers usually start counting at `0` and use `<`: `for (int i { 0 }; i < 5; ++i)` runs 5 times: 0, 1, 2, 3, 4. You will see why in [[8.1]].
:::

## Example: times table
```cpp
int n { 7 };
for (int i { 1 }; i <= 10; ++i)
{
    std::cout << n << " x " << i << " = " << n * i << '\n';
}
```

:::best
Use `for` when you know how many times to loop. Use `while` when you loop "until something happens".
:::

@lesson 5.3 | break and continue
## break: leave now
`break` jumps out of the loop right away.

```cpp
for (int i { 1 }; i <= 10; ++i)
{
    if (i == 4)
    {
        break;
    }
    std::cout << i << ' ';
}
```

```output
1 2 3
```

## continue: skip to the next round
`continue` skips the rest of this trip and starts the next one.

```cpp
for (int i { 1 }; i <= 6; ++i)
{
    if (i % 2 == 0)
    {
        continue;   // skip even numbers
    }
    std::cout << i << ' ';
}
```

```output
1 3 5
```

## Loop forever, break when done
A common pattern: loop "forever" and `break` when you are finished.

```cpp
while (true)
{
    std::cout << "Type a positive number: ";
    int n {};
    std::cin >> n;

    if (n > 0)
    {
        std::cout << "Thanks!\n";
        break;
    }
    std::cout << "That's not positive. Try again.\n";
}
```

@lesson 5.4 | do-while loops
## Run at least once
A `do-while` loop checks the condition at the **end**. So the code always runs at least once.

```cpp
int choice {};
do
{
    std::cout << "1) Play\n2) Quit\nChoose: ";
    std::cin >> choice;
} while (choice != 1 && choice != 2);
```

The menu shows once, then repeats while the choice is not 1 or 2.

:::warn
Note the `;` after `while (...)` at the end. A `do-while` needs it.
:::

:::tip
`do-while` is not used often. A `while (true)` with `break` usually does the same job and is easier to read.
:::

@lesson 5.5 | Loops inside loops
## Nested loops
You can put a loop inside another loop. The inner loop runs fully for **each** trip of the outer loop.

```cpp
for (int row { 1 }; row <= 3; ++row)
{
    for (int col { 1 }; col <= 4; ++col)
    {
        std::cout << '*';
    }
    std::cout << '\n';
}
```

```output
****
****
****
```

## A triangle
Make the inner loop depend on the outer one:

```cpp
for (int row { 1 }; row <= 4; ++row)
{
    for (int i { 0 }; i < row; ++i)
    {
        std::cout << '#';
    }
    std::cout << '\n';
}
```

```output
#
##
###
####
```

:::key
3 outer trips × 4 inner trips = 12 stars. Nested loops multiply.
:::

@lesson 5.6 | Random numbers
## Making random numbers
Games need dice rolls, card shuffles and surprises. Modern C++ uses `<random>`:

```cpp
#include <iostream>
#include <random>

int main()
{
    std::mt19937 rng { std::random_device{}() };       // the random engine
    std::uniform_int_distribution<int> die { 1, 6 };   // numbers 1 to 6

    for (int i { 0 }; i < 5; ++i)
    {
        std::cout << die(rng) << ' ';
    }
    return 0;
}
```

```output
4 1 6 6 2
```

(Your numbers will be different every time.)

## The parts
- `std::mt19937 rng { ... }` = a random number **engine**. Make it once.
- `std::random_device{}()` = a random starting point (called a **seed**), so each run is different.
- `uniform_int_distribution<int> die { 1, 6 }` = "give me whole numbers from 1 to 6, all equally likely".
- `die(rng)` = roll once.

:::best
Make the engine **once** at the start, then use it many times. Do not make a new engine for every roll.
:::

## Project: guess the number
```cpp
#include <iostream>
#include <random>

int main()
{
    std::mt19937 rng { std::random_device{}() };
    std::uniform_int_distribution<int> pick { 1, 100 };
    int secret { pick(rng) };

    std::cout << "I'm thinking of a number from 1 to 100.\n";
    int tries { 0 };

    while (true)
    {
        std::cout << "Your guess: ";
        int guess {};
        std::cin >> guess;
        ++tries;

        if (guess < secret)
        {
            std::cout << "Too low!\n";
        }
        else if (guess > secret)
        {
            std::cout << "Too high!\n";
        }
        else
        {
            std::cout << "Correct! You got it in " << tries << " tries.\n";
            break;
        }
    }
    return 0;
}
```

:::tip
Try adding a limit of 7 guesses. Or ask "Play again?" at the end with a `do-while`.
:::

@lesson 5.x | Chapter 5 summary and quiz
## Quick review
- `while (condition)` repeats while the condition is true.
- `for (start; check; step)` is great for counting.
- `break` leaves a loop. `continue` skips to the next trip.
- `do { } while ( );` always runs at least once.
- Nested loops: the inner loop runs fully for each outer trip.
- `<random>` makes random numbers: one engine, many rolls.

## Quick check
Pick an answer. You find out right away if it is right.

:::choice
How many times does `for (int i { 0 }; i < 3; ++i)` loop?
- [ ] 2
- [x] 3
- [ ] 4
- [ ] forever
---why
`i` is 0, 1, then 2. When it reaches 3, `i < 3` is false.
:::

:::choice
What does `continue;` do in a loop?
- [ ] Leaves the loop
- [x] Skips to the next trip of the loop
- [ ] Pauses the program
- [ ] Repeats the same trip
---why
`continue` skips the rest of this trip. `break` leaves the loop completely.
:::

:::choice
Which loop always runs its body at least once?
- [ ] `while`
- [ ] `for`
- [x] `do-while`
- [ ] range-based `for`
---why
`do-while` checks its condition at the **end**, after running once.
:::

## Quiz time
:::question
How many times does this print "Hi"?

```cpp
for (int i { 0 }; i < 4; ++i)
{
    std::cout << "Hi\n";
}
```
---answer
4 times (for `i` = 0, 1, 2, 3).
:::

:::question
What does this print?

```cpp
int n { 10 };
while (n > 0)
{
    std::cout << n << ' ';
    n -= 3;
}
```
---answer
`10 7 4 1`. After 1, `n` becomes -2, which is not `> 0`, so the loop ends.
:::

:::question
Write a loop that adds up all numbers from 1 to 100 and prints the total.
---answer
```cpp
int total { 0 };
for (int i { 1 }; i <= 100; ++i)
{
    total += i;
}
std::cout << total << '\n';   // 5050
```
:::

:::question
**FizzBuzz!** Print the numbers 1 to 30. But for multiples of 3 print `Fizz`, for multiples of 5 print `Buzz`, and for multiples of both print `FizzBuzz`.
---answer
```cpp
#include <iostream>

int main()
{
    for (int i { 1 }; i <= 30; ++i)
    {
        if (i % 15 == 0)
            std::cout << "FizzBuzz\n";
        else if (i % 3 == 0)
            std::cout << "Fizz\n";
        else if (i % 5 == 0)
            std::cout << "Buzz\n";
        else
            std::cout << i << '\n';
    }
    return 0;
}
```

The trick: check "both" (`% 15`) **first**. Otherwise 15 would stop at "Fizz".
:::

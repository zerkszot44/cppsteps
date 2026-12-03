@chapter 7 | Fixing bugs (how not to get stuck)
@intro Read error messages, find bugs step by step, and know what to do when you're stuck.

@lesson 7.1 | Two kinds of errors
## Compile errors
A **compile error** means the compiler can't understand your code. The program won't even be built.

```cpp bad
int x { 5 }
std::cout << x;
```

```output
error: expected ',' or ';' before 'std'
```

These are the **easy** ones. The compiler tells you where to look.

## Logic errors (bugs)
A **logic error** means your code runs, but does the wrong thing. The compiler can't catch it, because the code is "correct C++" — it is just not what you meant.

```cpp
// meant to print the average of 4 and 5
std::cout << 4 + 5 / 2;   // prints 6, not 4.5!
```

:::term Bug
A mistake in a program that makes it act wrongly. Finding and fixing bugs is called **debugging**.
:::

:::key
Compile errors stop your program from building. Logic errors let it build, but it does the wrong thing. Both are totally normal.
:::

@lesson 7.2 | Reading an error message
## Don't panic
Error messages look scary, but they follow a pattern:

```output
main.cpp:7:18: error: 'scroe' was not declared in this scope; did you mean 'score'?
```

- `main.cpp` = the file.
- `7` = the **line number**.
- `18` = the column (how far along the line).
- `error:` = what went wrong.
- `did you mean 'score'?` = a helpful hint!

## Three steps
1. Look at the **first** error only.
2. Go to that line. Also look at the line above it.
3. Read the message slowly, one word at a time.

## Common messages in plain words
| Message says | It usually means |
|---|---|
| `expected ';'` | You forgot a semicolon (often on the line above). |
| `was not declared` | Typo in a name, or missing `#include`, or used before it was made. |
| `expected '}'` | A `{` has no matching `}`. Count your braces. |
| `no match for 'operator<<'` | You tried to print something C++ doesn't know how to print. |
| `cannot convert` | You gave the wrong type, like text where a number was needed. |
| `undefined reference` | A function was declared but never written (or its file wasn't compiled). |

## Warnings
A **warning** is not an error. The program still builds. But warnings often point at real bugs.

:::best
Turn on all warnings (`-Wall -Wextra` for g++/clang, `/W4` for Visual Studio) and fix every one of them.
:::

@lesson 7.3 | The most common mistakes
A checklist. When something's wrong, scan this list first.

## Syntax slips
- Missing `;` at the end of a statement.
- Missing `}` — every `{` needs a partner.
- Using `'` for text instead of `"`.
- Writing `cout` without `std::`.
- Forgetting `#include <string>` or another header.

## Logic slips
- `=` instead of `==` in a condition.
- A `;` right after `if (...)` or `while (...)`.
- `int / int` throwing away decimals.
- Using a variable before giving it a value.
- A loop that never ends (forgot `++i`).
- Off-by-one: `<=` where you meant `<` (or the other way round).

## The off-by-one error
This is so common it has its own name.

```cpp bad
// meant to print 5 stars
for (int i { 0 }; i <= 5; ++i)
    std::cout << '*';   // prints 6!
```

```cpp good
for (int i { 0 }; i < 5; ++i)
    std::cout << '*';   // prints 5
```

:::tip
Test your loops with tiny numbers. Does it work for 0? For 1? Then it probably works for 1000.
:::

@lesson 7.4 | Printing to find bugs
## Add print lines
The simplest debugging tool: print what's happening.

```cpp
int total { 0 };
for (int i { 1 }; i <= 3; ++i)
{
    total += i * 2;
    std::cerr << "i=" << i << " total=" << total << '\n';   // debug line
}
```

```output
i=1 total=2
i=2 total=6
i=3 total=12
```

Now you can **see** each step and spot where it goes wrong.

:::tip
Use `std::cerr` for debug lines instead of `std::cout`. It prints straight away (nothing gets stuck), and it's easy to find and remove later.
:::

## Narrow it down
1. Print a value at the start. Is it right?
2. Print it in the middle. Still right?
3. Print it at the end. Wrong now?

The bug is between the last "right" and the first "wrong". Keep halving the gap.

## Clean up
Remove your debug prints when you're done. Or comment them out with `//` if you think you'll need them again.

@lesson 7.5 | Using a debugger
## What is a debugger?
A **debugger** lets you pause your program and look inside it while it runs. It's like a slow-motion replay.

Every IDE has one: Visual Studio, VS Code, CLion, Xcode.

## Breakpoints
A **breakpoint** is a stop sign on a line. Click in the margin next to a line number (a red dot appears). Then start with debugging (**F5** in most IDEs).

The program runs until it reaches that line, then pauses.

## Stepping
While paused, you can move one line at a time:

| Action | Usual key | What it does |
|---|---|---|
| Step over | F10 | Run this line, go to the next one. |
| Step into | F11 | If this line calls a function, go inside it. |
| Step out | Shift + F11 | Finish this function, go back to the caller. |
| Continue | F5 | Run until the next breakpoint. |

## Watching values
While paused, hover your mouse over a variable to see its value. Or use the **Watch** / **Locals** window to see all of them at once.

:::key
The debugger shows you what your program is **actually** doing, not what you **think** it's doing. That gap is where the bug lives.
:::

@lesson 7.6 | When you're stuck, do this
## A step-by-step plan
1. **Read the error** slowly. What line? What word?
2. **Make it smaller.** Remove code until the problem is tiny and easy to see.
3. **Print values** (or use the debugger) to see what's really happening.
4. **Explain it out loud**, line by line, to a friend — or a rubber duck. You'll often find the bug halfway through.
5. **Take a break.** A short walk really does help. Fresh eyes spot bugs fast.
6. **Search** the exact error message online.
7. **Ask for help** with a small example, the exact error, and what you've tried.

:::term Rubber duck debugging
Explaining your code to an object (like a rubber duck) line by line. Saying it out loud makes you notice what you skipped over in your head.
:::

## Write code in small steps
The best way to avoid getting stuck: write a few lines, compile, run, check. Then add a few more.

If you write 200 lines before running anything, you'll have 20 bugs tangled together. If you write 5, you'll have at most one.

:::best
Compile and test often. Small steps, small bugs.
:::

@lesson 7.x | Chapter 7 summary and quiz
## Quick review
- **Compile errors** stop the build. **Logic errors** make wrong results.
- Fix the **first** error message first. Check the line above, too.
- Turn on warnings and fix them all.
- Print values or use a **debugger** with **breakpoints** to see what's happening.
- When stuck: make it smaller, explain it, take a break, then ask.

## Quick check
Pick an answer. You find out right away if it is right.

:::choice
Your program compiles and runs, but prints the wrong answer. What kind of error is that?
- [ ] Compile error
- [ ] Syntax error
- [x] Logic error (a bug)
- [ ] Linker error
---why
It built fine, so the compiler was happy. The code just doesn't do what you meant.
:::

:::choice
The compiler shows 25 errors. Which should you fix first?
- [x] The first one
- [ ] The last one
- [ ] The longest one
- [ ] Any random one
---why
One early mistake can cause lots of errors below it. Fix the first, recompile, and many others often vanish.
:::

:::choice
What is a **breakpoint**?
- [ ] A line that crashes the program
- [x] A spot where the debugger pauses your program
- [ ] The end of `main`
- [ ] A compiler warning
---why
A breakpoint pauses the program at that line so you can look at the values.
:::

## Quiz time
:::question
Is each one a compile error or a logic error?

1. Forgetting a `;`
2. Using `<=` instead of `<` so a loop runs one too many times
3. Misspelling a variable name
4. Using `=` instead of `==` in an `if`
---answer
1. Compile error
2. Logic error
3. Compile error
4. Logic error (it compiles, but sets the value instead of comparing). Warnings often catch it.
:::

:::question
This should print the average of three numbers, but it prints the wrong answer. Find two problems.

```cpp
int a { 4 };
int b { 5 };
int c { 7 };
std::cout << a + b + c / 3;
```
---answer
1. Missing brackets: `c / 3` happens first. It should be `(a + b + c) / 3`.
2. Integer division throws away the decimal part. Use `3.0`: `(a + b + c) / 3.0` gives `5.333...`.
:::

:::question
What does it mean to "step into" a line in a debugger?
---answer
If the line calls a function, the debugger goes **inside** that function and pauses on its first line, so you can follow it step by step.
:::

@chapter 0 | Getting started
@intro What coding is, what C++ is, and how to run your very first program.

@lesson 0.1 | How this guide works
Welcome! This guide teaches C++ from zero. You do not need to know anything about coding.

## Read one box at a time
Every lesson is cut into small **boxes**. Each box holds one idea.

- Read one box.
- Try the example.
- Stop when you want. Come back anytime.

You do **not** need to remember everything. Nobody does. Real programmers look things up all day.

## The coloured boxes
Some boxes have a coloured stripe. They mean different things:

:::key
The most important idea in that part of the lesson. If you remember only one thing, remember this.
:::

:::best
A habit that will save you trouble later.
:::

:::warn
A common mistake. Read these carefully.
:::

:::term
A new word, explained in plain language.
:::

:::adv
Bonus info for curious readers. You can skip it and come back later.
:::

## Code boxes
Code looks like this. Press **Copy** to copy it.

```cpp
std::cout << "I am a code box!\n";
```

What the program shows on the screen looks like this:

```output
I am a code box!
```

## Quizzes
Most chapters end with a short quiz. Try to answer first. Then press **Show answer** to check yourself.

Getting an answer wrong is fine. It shows you what to read again.

## Reading tools
At the top of each lesson you will find three buttons:

- **A+ / A-** make the text bigger or smaller.
- **Calm reading** dims everything except the box under your mouse. This helps you focus.

You can also press `/` to search, and the arrow keys `←` `→` to go to the previous or next lesson.

:::tip
Type the examples yourself instead of copying them. Your fingers learn too!
:::

@lesson 0.2 | What is a program?
## A program is a list of steps
A **program** is a list of steps that a computer follows. In order. One at a time.

Think of a recipe:

1. Get a bowl.
2. Add flour.
3. Add water.
4. Mix.

A computer program works the same way. It just has different steps, like "show this text" or "add these two numbers".

:::term Code
The steps of a program, written in a language the computer tool can understand. Writing code is also called **programming** or **coding**.
:::

## Computers are fast, not smart
A computer does exactly what you tell it. Nothing more. Nothing less.

If you tell it to do something silly, it will do the silly thing, very fast. That is why we must be clear and exact when we write code.

:::key
The computer never guesses what you meant. It only does what you wrote.
:::

## Programming languages
Computers only truly understand **machine code**: long lists of 0s and 1s. That is very hard for people to write.

So we write in a **programming language** instead. It looks a bit like English mixed with math. A special tool then turns our code into machine code.

```cpp
int score = 10 + 5;
```

Even if you do not know C++ yet, you can probably guess: "make a score that is 10 plus 5".

@lesson 0.3 | What is C++?
## C++ in one sentence
C++ is a **programming language**. It is fast and powerful.

## What is it used for?
C++ runs a huge amount of the world's software:

- Video games and game engines
- Web browsers
- Apps that edit photos, video and music
- Robots, cars and small devices
- Programs where speed matters a lot

## Where did it come from?
First there was a language called **C** (from the early 1970s). It was fast, but simple.

In the 1980s, C++ was created on top of C. It added new tools to help organise big programs. The `++` is a joke: in C, `++` means "add one". So C++ means "C, plus one more".

C++ keeps getting new versions. Big updates came in 2011, 2014, 2017, 2020 and 2023. This guide teaches **modern C++**, the newer, nicer style.

:::term Standard
The official rule book for C++. Each new version (C++11, C++17, C++20...) is called a standard.
:::

## Is C++ hard?
C++ has a reputation for being hard. It is big, and it gives you a lot of power.

But here is the secret: you only need a small part of it to start. This guide gives you that small part first, in small steps.

:::key
You do not need to learn all of C++. You need to learn enough to build what you want, then a bit more each day.
:::

@lesson 0.4 | Compiling: turning code into a program
## The extra step
In some languages, you write code and run it right away. C++ has an extra step in the middle.

1. You **write** code in a text file. It ends in `.cpp`, like `main.cpp`.
2. A tool called a **compiler** checks your code and turns it into a program.
3. You **run** the program.

:::term Compiler
A tool that reads your C++ code and turns it into a program your computer can run. It also tells you when your code has mistakes.
:::

## Why compile?
Compiling happens once, before the program runs. All the slow work of "understanding" your code is done ahead of time.

That is one big reason C++ programs are so fast.

## The compiler is your helper
When your code has a mistake, the compiler stops and shows an **error message**. It says which line has the problem.

```output
main.cpp:5:5: error: expected ';' before 'return'
```

This one says: "In `main.cpp`, line 5, I expected a semicolon".

:::key
Error messages are not a punishment. They are the compiler pointing at the exact line you need to fix.
:::

## The linker (quick look)
After compiling, another tool called the **linker** joins your code together with ready-made code (like the code for printing text). The result is one finished program.

Most of the time, you press one button and both steps happen. You will rarely think about the linker as a beginner.

@lesson 0.5 | Setting up your tools
To write C++, you need a **compiler** and somewhere to type code. Pick one option below.

## Option 1: Try it in your browser (easiest)
No install needed. Open a website, type code, press Run.

- [Compiler Explorer](https://godbolt.org/) — pick C++ and add an output window.
- [OnlineGDB](https://www.onlinegdb.com/online_c++_compiler) — very simple. Write, press Run.
- [Coliru](https://coliru.stacked-crooked.com/) — tiny and fast.

:::tip
Online tools are perfect for the first few chapters. Install real tools later, when you want to build bigger things.
:::

## Option 2: Windows
Install **Visual Studio Community** (free). During setup, tick **"Desktop development with C++"**.

Then: *Create a new project* → *Console App* → press the green ▶ button to run.

## Option 3: Mac
Open the **Terminal** app and type:

```text
xcode-select --install
```

This gives you a compiler called `clang`. You can then use the editor **VS Code** with the C++ extension, or just the terminal.

## Option 4: Linux
Install the `g++` compiler with your package manager. On Ubuntu:

```text
sudo apt install g++
```

## Running from a terminal
If you use a terminal, save your code as `main.cpp`, then type:

```text
g++ -std=c++20 -Wall main.cpp -o hello
./hello
```

- `-std=c++20` = use modern C++.
- `-Wall` = show all warnings. This catches many mistakes early.
- `-o hello` = name the program `hello`.

:::term IDE
Short for **Integrated Development Environment**. An app that puts an editor, compiler and debugger together in one place. Visual Studio and CLion are IDEs.
:::

@lesson 0.6 | Your first program
## Hello, world!
Type this in, then run it:

```cpp
#include <iostream>

int main()
{
    std::cout << "Hello, world!\n";
    return 0;
}
```

```output
Hello, world!
```

Congratulations — you are a programmer! 🎉

## Line by line
- `#include <iostream>` = load the tool for printing and reading.
- `int main()` = the start. Every program runs `main` first.
- `{ }` = the curly braces hold the steps of `main`.
- `std::cout << "Hello, world!\n";` = print the text. `\n` means "new line".
- `return 0;` = tell the computer "all done, no problems".

## The semicolon
Most lines end with a semicolon `;`. It is like a full stop at the end of a sentence. It tells C++ "this step is finished".

```cpp bad
std::cout << "Oops\n"
return 0;
```

Forget one, and the compiler will complain.

:::key
Every step (called a **statement**) ends with `;`.
:::

## Try changing it
Change the text in quotes and run it again:

```cpp
#include <iostream>

int main()
{
    std::cout << "My name is Sam.\n";
    std::cout << "I am learning C++!\n";
    return 0;
}
```

```output
My name is Sam.
I am learning C++!
```

:::tip
Breaking things on purpose is a great way to learn. Remove a `;` or a `}` and read what the compiler says.
:::

@lesson 0.7 | When it does not work
Something went wrong? That is normal. Here are the most common problems for brand-new programs.

## "It flashes and closes"
On Windows, the window may open and close too fast to read. Run it with **Start Without Debugging** (Ctrl + F5) in Visual Studio. The window will wait for you.

## "expected ';'"
You forgot a semicolon. The error often points at the line *after* the real mistake. Look at the end of the line before it too.

## "'cout' was not declared"
Check two things:

- Do you have `#include <iostream>` at the top?
- Did you write `std::cout`, not just `cout`?

## "undefined reference to main"
Your program has no `main`, or it is spelled wrong. It must be `main`, all lowercase.

## Weird quote marks
If you copy code from a word processor or chat app, quotes can turn into fancy quotes: `“` `”`. C++ only understands straight quotes `"`. Retype them.

:::best
Fix the **first** error message first. One mistake can cause many errors further down. Fix the first one, compile again, and many others often disappear.
:::

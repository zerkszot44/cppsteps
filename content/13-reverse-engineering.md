@chapter 13 | Reverse engineering basics
@intro Look inside compiled programs: read assembly, use a disassembler and debugger, and crack your own crackme — safely and legally.

@lesson 13.1 | What is reverse engineering?
## Working backwards
So far, you've gone **forwards**: write C++ → compile → get a program.

**Reverse engineering** (RE for short) goes **backwards**. You start with a finished program — with no source code — and work out how it works.

It's like taking apart a clock to see how the gears fit together.

## Who does this?
- **Security researchers** find bugs in programs before attackers do.
- **Malware analysts** take apart viruses to learn how to stop them.
- **Developers** debug crashes in code they don't have the source for, or make old file formats work again.
- **CTF players** solve reversing puzzles in security competitions — for fun and prizes.

:::key
Learning RE also makes you a **better C++ programmer**. When you see what your code really turns into, pointers, references and classes suddenly make much more sense.
:::

## The rules: stay legal and kind
Reverse engineering is a normal skill, but **what** you reverse matters.

:::warn Only reverse things you're allowed to
- ✅ Programs **you wrote yourself** (that's most of this chapter).
- ✅ Practice programs made to be reversed: **crackmes** and **CTF** challenges ([[13.9]]).
- ✅ Open-source software, or software whose licence allows it.
- ❌ Cracking paid software, removing copy protection, or cheating in online games.
- ❌ Getting into systems or accounts that aren't yours.

Many software licences forbid RE, and in many countries breaking copy protection is illegal. When in doubt, don't.
:::

## What you need to know first
This chapter uses ideas from earlier chapters. It's best to have finished up to at least [[10.x|chapter 10]], especially:

- Functions, parameters and return values ([[6.2]], [[6.3]])
- Memory, addresses and pointers ([[9.1]], [[9.4]])
- Structs and classes ([[10.2]], [[10.3]])

@lesson 13.2 | From C++ to a program file
## What's inside a program file?
When you compile, you get an **executable** file: `.exe` on Windows, often no extension on Linux and Mac.

It isn't magic. It's a file with a clear layout, split into **sections**:

| Section | What's in it |
|---|---|
| `.text` | the **machine code** — your functions, as CPU instructions |
| `.rodata` / `.rdata` | read-only data, like your text in `"quotes"` |
| `.data` | global variables that start with a value |
| `.bss` | global variables that start at zero |

:::term Executable format
The layout rules for program files. Windows uses **PE** (Portable Executable). Linux uses **ELF**. Macs use **Mach-O**. The ideas are the same.
:::

## Machine code and assembly
The CPU runs **machine code**: bytes like `8d 04 37 c3`. Nobody wants to read that.

**Assembly** is the human-readable version. Each line is one CPU instruction:

```text
8d 04 37      lea  eax, [rdi+rsi]
c3            ret
```

A tool that turns machine code back into assembly is called a **disassembler**.

:::key
Compiling throws away your variable names, comments and nice structure. Reverse engineering is the art of figuring them back out.
:::

## Text is easy to find
Text in quotes is stored as-is in the program file. A tool called `strings` prints every readable piece of text in a file:

```cpp
#include <iostream>

int main()
{
    std::cout << "Welcome to my secret program!\n";
    return 0;
}
```

```text
strings ./myprogram
```

```output
...
Welcome to my secret program!
...
```

That's why text messages are usually the very first clue reverse engineers look for.

## Debug vs release builds
- A **debug** build keeps extra info (names, line numbers) to help debuggers. Much easier to reverse.
- A **release** build is **optimized**: faster and smaller, with names often removed (called **stripped**). Harder to reverse.

The compiler's **optimization level** changes the assembly a lot. `-O0` means "don't optimize" (long and simple). `-O1`, `-O2` and `-O3` make it shorter and cleverer. You'll see both in the next lessons.

@lesson 13.3 | Registers and instructions
## Registers: the CPU's own tiny variables
The CPU can't do math directly on your variables in memory very fast. It first loads values into **registers**: a handful of super-fast boxes inside the CPU itself.

On x86-64 (the CPU type in most PCs), the main ones are:

| 64-bit | 32-bit part | Common job |
|---|---|---|
| `rax` | `eax` | the **return value** of a function |
| `rdi` | `edi` | 1st argument (Linux/Mac) |
| `rsi` | `esi` | 2nd argument (Linux/Mac) |
| `rdx` | `edx` | 3rd argument (Linux/Mac) |
| `rcx` | `ecx` | 4th argument (Linux/Mac), 1st on Windows |
| `rsp` | `esp` | the **stack pointer** — top of the stack |
| `rbp` | `ebp` | often the **base pointer** of the current function |
| `r8`–`r15` | `r8d`–`r15d` | extra general registers |

:::tip
An `int` is 32 bits, so code working with `int`s uses the **32-bit names** like `eax` and `edi`. Pointers are 64 bits, so they use `rax`, `rdi` and so on.
:::

## Reading one instruction
Most instructions look like this (Intel style):

```text
instruction  destination, source
```

```asm
mov     eax, edi        ; eax = edi
add     eax, 5          ; eax = eax + 5
```

Everything after `;` is a comment.

:::key
In Intel syntax, the **left** side is where the result goes. `mov eax, edi` copies **into** `eax`. Read it like `eax = edi`.
:::

## The instructions you'll see most
| Instruction | Meaning | Like in C++ |
|---|---|---|
| `mov a, b` | copy | `a = b` |
| `add a, b` | add | `a += b` |
| `sub a, b` | subtract | `a -= b` |
| `imul a, b` | multiply | `a *= b` |
| `lea a, [x+y]` | work out an address/sum | `a = x + y` |
| `cmp a, b` | compare (sets flags) | `a == b`, `a < b`... |
| `test a, a` | check zero / sign | `a == 0`, `a < 0` |
| `jmp L` | jump to label `L` | `goto` |
| `je` / `jne` / `jl` / `jg`... | jump if equal / not equal / less / greater... | `if` |
| `call f` | call a function | `f()` |
| `ret` | return from function | `return` |
| `push` / `pop` | put on / take off the stack | — |

## Memory access
Square brackets `[ ]` mean **"the memory at this address"** — just like `*` for a pointer.

```asm
mov     eax, DWORD PTR [rdi+8]   ; eax = the 4 bytes at address (rdi + 8)
```

- `DWORD PTR` = read 4 bytes (an `int`).
- `QWORD PTR` = read 8 bytes (a pointer or `long long`).
- `BYTE PTR` = read 1 byte (a `char`).

:::adv Two assembly styles
There are two ways to write x86 assembly. **Intel** syntax (used here, by Ghidra, IDA and x64dbg) puts the destination first. **AT&T** syntax (the default of `objdump` and `gdb` on Linux) puts it last and adds `%` and `$`: `movl %edi, %eax`. Same instructions, different spelling. Use `objdump -M intel` to switch.
:::

@lesson 13.4 | Functions in assembly
## The simplest function
Let's compile a tiny function and look at the result. Press **🔍 See assembly** to try it live.

```cpp asm
int add(int a, int b)
{
    return a + b;
}
```

```asm
add(int, int):
        lea     eax, [rdi+rsi]
        ret
```

Just two lines!

- The arguments arrive in registers: `a` in `edi`, `b` in `esi`.
- `lea eax, [rdi+rsi]` works out `a + b` and puts it in `eax`.
- The answer is returned in `eax`. `ret` goes back to the caller.

:::term Calling convention
The agreed rules for **where** arguments go and **where** the return value comes back. On Linux and Mac (the "System V" rules), integer arguments go in `rdi`, `rsi`, `rdx`, `rcx`, `r8`, `r9`. On Windows, they go in `rcx`, `rdx`, `r8`, `r9`. Both return values in `rax` / `eax`.
:::

## The same function, unoptimized
With `-O0` (no optimization), the compiler is much more literal:

```cpp asm0
int add(int a, int b)
{
    return a + b;
}
```

```asm O0
add(int, int):
        push    rbp
        mov     rbp, rsp
        mov     DWORD PTR [rbp-4], edi
        mov     DWORD PTR [rbp-8], esi
        mov     edx, DWORD PTR [rbp-4]
        mov     eax, DWORD PTR [rbp-8]
        add     eax, edx
        pop     rbp
        ret
```

- `push rbp` / `mov rbp, rsp` = set up this function's **stack frame** (its own area of memory).
- `[rbp-4]` and `[rbp-8]` are the local copies of `a` and `b` on the stack.
- Then it loads them back, adds, and returns in `eax`.
- `pop rbp` puts the old frame back before returning.

:::key
`-O0` code is long but easy to follow: every variable gets its own spot on the stack. Optimized code is short but clever. Real-world programs are usually optimized.
:::

## Calling another function
```cpp asm
int square(int x);

int sumOfSquares(int a, int b)
{
    return square(a) + square(b);
}
```

```asm
sumOfSquares(int, int):
        push    rbp
        push    rbx
        sub     rsp, 8
        mov     ebp, esi
        call    square(int)
        mov     ebx, eax
        mov     edi, ebp
        call    square(int)
        add     eax, ebx
        add     rsp, 8
        pop     rbx
        pop     rbp
        ret
```

Follow it step by step:

1. Save `b` (`esi`) in `ebp`, because `call` may wipe `esi`.
2. `a` is already in `edi`, so `call square(int)` → answer in `eax`.
3. Save that answer in `ebx`.
4. Move `b` into `edi` and call `square` again.
5. `add eax, ebx` adds both answers. Return.

The `push` / `pop` pairs save and restore registers the function borrowed.

@lesson 13.5 | if statements and loops in assembly
## if becomes compare + jump
Assembly has no `if`. Instead it **compares**, then **jumps** (or not).

```cpp asm0
int clampToZero(int x)
{
    if (x < 0)
        return 0;
    return x;
}
```

```asm O0
clampToZero(int):
        push    rbp
        mov     rbp, rsp
        mov     DWORD PTR [rbp-4], edi
        cmp     DWORD PTR [rbp-4], 0
        jns     .L2
        mov     eax, 0
        jmp     .L3
.L2:
        mov     eax, DWORD PTR [rbp-4]
.L3:
        pop     rbp
        ret
```

- `cmp ..., 0` compares `x` with 0.
- `jns .L2` = "jump if **n**ot **s**igned (not negative)" to `.L2`.
- If we didn't jump, `x` is negative: return 0, then `jmp .L3` to the end.
- At `.L2`: return `x`.

:::tip
Labels like `.L2` are places to jump to. Draw arrows from each jump to its label — it turns into a flowchart of your `if`.
:::

## Optimized: no jump at all
```cpp asm
int clampToZero(int x)
{
    if (x < 0)
        return 0;
    return x;
}
```

```asm
clampToZero(int):
        test    edi, edi
        mov     eax, 0
        cmovns  eax, edi
        ret
```

`cmovns` = "**c**onditional **mov**e if not negative". The optimizer replaced the jump with a single smart instruction. Same result, faster.

## Loops become jumps backwards
```cpp asm
int sumTo(int n)
{
    int total = 0;
    for (int i = 1; i <= n; ++i)
        total += i;
    return total;
}
```

```asm
sumTo(int):
        test    edi, edi
        jle     .L4
        add     edi, 1
        mov     eax, 1
        mov     edx, 0
.L3:
        add     edx, eax
        add     eax, 1
        cmp     eax, edi
        jne     .L3
.L1:
        mov     eax, edx
        ret
.L4:
        mov     edx, 0
        jmp     .L1
```

- `test edi, edi` / `jle .L4`: if `n <= 0`, skip the loop and return 0.
- `eax` is `i` (starts at 1), `edx` is `total` (starts at 0).
- `.L3` is the loop body: `total += i`, `++i`, then `jne .L3` jumps **back up** while `i != n + 1`.

:::key
A jump that goes **backwards** (to a label above it) is almost always a loop. Spotting these is one of the first RE skills.
:::

@lesson 13.6 | Structs and classes in memory
## Members are just offsets
A struct's members sit next to each other in memory. Each member is at a fixed distance — an **offset** — from the start.

```cpp asm
struct Player
{
    int health;   // offset 0
    int level;    // offset 4
    int score;    // offset 8
};

int getScore(const Player& p)
{
    return p.score;
}

void heal(Player& p)
{
    p.health += 10;
}
```

```asm
getScore(Player const&):
        mov     eax, DWORD PTR [rdi+8]
        ret
heal(Player&):
        add     DWORD PTR [rdi], 10
        ret
```

- A reference is passed as an **address** in `rdi` (see [[9.2]] — references are addresses under the hood).
- `[rdi+8]` = 8 bytes from the start = `score`.
- `[rdi]` (offset 0) = `health`. `add ..., 10` heals in place.

:::key
When you see `[reg+4]`, `[reg+8]`, `[reg+12]`... used again and again, you're probably looking at a struct or class. Reverse engineers rebuild the struct by collecting these offsets.
:::

## Virtual functions and the vtable
A class with `virtual` functions ([[11.3]]) gets a hidden first member: a pointer to a **vtable** — a table of function addresses.

```cpp asm
struct Animal
{
    virtual ~Animal() = default;
    virtual int legs() const { return 4; }
};

int countLegs(const Animal& a)
{
    return a.legs();
}
```

```asm
countLegs(Animal const&):
        sub     rsp, 8
        mov     rax, QWORD PTR [rdi]
        call    [QWORD PTR [rax+16]]
        add     rsp, 8
        ret
```

1. `mov rax, [rdi]` loads the hidden **vtable pointer** from the start of the object.
2. `call [rax+16]` calls whatever function is in slot 3 of the table (each slot is 8 bytes; the first two are used by the virtual destructor).

That's how one call can run `Cat::legs` or `Bird::legs`: each class has its own vtable.

:::term vtable
A hidden table of function addresses that a class with virtual functions uses to decide, while running, which version of a function to call.
:::

@lesson 13.7 | Your reverse engineering toolbox
## Static vs dynamic analysis
- **Static analysis** = studying the program **without running it**. You read its assembly and text.
- **Dynamic analysis** = **running** it under a debugger and watching what happens: registers, memory, which jumps are taken.

Good reverse engineers use both, switching back and forth.

## The tools
| Tool | Type | What it's for |
|---|---|---|
| `strings` | static | list all readable text in a file |
| `objdump -d -M intel` | static | quick disassembly on Linux |
| [Ghidra](https://ghidra-sre.org/) | static | free disassembler **and decompiler** — turns assembly back into C-like code |
| IDA Free / Binary Ninja | static | popular alternatives to Ghidra |
| [x64dbg](https://x64dbg.com/) | dynamic | free debugger for Windows programs |
| `gdb` | dynamic | the classic debugger on Linux |
| [Compiler Explorer](https://godbolt.org/) | learning | see what any C++ turns into, instantly |

:::term Decompiler
A tool that tries to turn assembly back into C-like source code. It can't bring back your original names or comments, but it's much faster to read than raw assembly.
:::

## A simple workflow
1. **Run it** normally. What does it ask? What does it print?
2. **strings** it. Look for interesting messages ("Wrong password", file names, URLs).
3. **Open it in Ghidra**. Let it auto-analyse. Find `main` (or the function using those strings).
4. **Read the decompiled code**. Rename variables and functions as you understand them — this is the real work.
5. **Debug it** in x64dbg or gdb. Put breakpoints on interesting spots. Check your guesses by watching the values.

:::tip
Use your debugger skills from [[7.5]]: breakpoints, stepping and watching values work just the same — you're just looking at assembly instead of C++.
:::

## Getting started with Ghidra
1. Install a recent **Java JDK**, then download and unzip Ghidra.
2. Create a project, then **File → Import File** and pick your program.
3. Double-click it and say **Yes** to auto-analysis.
4. In the **Symbol Tree**, find `main`. The **Decompile** window shows C-like code next to the assembly.
5. Press **L** to rename things. Your notes are saved in the project.

@lesson 13.8 | Project: make and crack your own crackme
A **crackme** is a small program that asks for a secret, made on purpose to be reversed. Let's make our own and crack it in three levels.

## Level 1: the password in plain sight
```cpp
#include <iostream>
#include <string>

int main()
{
    std::cout << "Password: ";
    std::string guess {};
    std::cin >> guess;

    if (guess == "c0ffee42")
        std::cout << "Access granted!\n";
    else
        std::cout << "Wrong password.\n";
    return 0;
}
```

Compile it, then pretend you've forgotten the password. Run `strings` on the program:

```text
strings ./crackme1
```

```output
...
Password:
c0ffee42
Access granted!
Wrong password.
...
```

Cracked in one second! The password sits right next to the messages.

:::key
Never store secrets as plain text inside a program. Anyone can read them.
:::

## Level 2: hide the password
Let's store the password scrambled with **XOR** (`^`), so `strings` can't see it:

```cpp
#include <iostream>
#include <string>

// "c0ffee42" with every byte XOR-ed with 0x5A
constexpr unsigned char hidden[] { 0x39, 0x6a, 0x3c, 0x3c, 0x3f, 0x3f, 0x6e, 0x68 };
constexpr unsigned char key { 0x5A };

bool check(const std::string& guess)
{
    if (guess.size() != sizeof(hidden))
        return false;
    for (std::size_t i { 0 }; i < guess.size(); ++i)
    {
        if ((static_cast<unsigned char>(guess[i]) ^ key) != hidden[i])
            return false;
    }
    return true;
}

int main()
{
    std::cout << "Password: ";
    std::string guess {};
    std::cin >> guess;

    if (check(guess))
        std::cout << "Access granted!\n";
    else
        std::cout << "Wrong password.\n";
    return 0;
}
```

:::term XOR
A bit operation (`^` in C++). Doing `x ^ key` scrambles a byte, and doing `^ key` again un-scrambles it. Simple to use, but also simple to undo once you spot it.
:::

Now `strings` shows the messages, but not the password. Time for real tools.

## Level 3: crack it with Ghidra
1. Open the program in Ghidra and find `main`.
2. The decompiler shows a call to a function that is checked before "Access granted!" — that's `check` (or an unnamed `FUN_...` if names were stripped).
3. Open it. You'll find a loop that XORs each character with `0x5a` and compares it to bytes in a table.
4. Double-click the table to see its bytes: `39 6a 3c 3c 3f 3f 6e 68`.
5. XOR each one with `0x5a` (by hand, or with a tiny C++ program) to get the password back.

Here's that tiny program:

```cpp
#include <iostream>

int main()
{
    const unsigned char hidden[] { 0x39, 0x6a, 0x3c, 0x3c, 0x3f, 0x3f, 0x6e, 0x68 };
    for (unsigned char b : hidden)
        std::cout << static_cast<char>(b ^ 0x5A);
    std::cout << '\n';
    return 0;
}
```

```output
c0ffee42
```

## Level 4: change the program's mind (patching)
Instead of finding the password, you can **change** the program — this is called **patching**. Do this only on your own programs and crackmes.

1. Open your program in **x64dbg** (Windows) or **gdb** (Linux).
2. Find the string reference "Access granted!" and look just above it.
3. You'll see the result of `check` being tested, then a conditional jump (`je` or `jne`) that skips to "Wrong password".
4. Change that jump to the opposite one (or to `nop`s). Save the patched copy.
5. Now **any** password is accepted.

:::key
This is why real software never trusts checks inside the program alone. Important checks (like licences or logins) must also happen on a server the user can't change.
:::

:::tip
Ideas to make your crackme harder: compute the key instead of storing it, check the length last, or split the check across several functions. Then swap with a friend and crack each other's!
:::

@lesson 13.9 | Where to practise legally
## Practice sites
These sites are **made** for reverse engineering practice. Everything on them is allowed:

| Site | What it is |
|---|---|
| [crackmes.one](https://crackmes.one/) | thousands of crackmes with difficulty ratings and write-ups. Start at difficulty 1. |
| [picoCTF](https://picoctf.org/) | a free, beginner-friendly security competition with a Reverse Engineering category, open all year |
| [Root-Me](https://www.root-me.org/en/Challenges/Cracking/) | hundreds of "cracking" challenges sorted by difficulty |
| [CTFtime](https://ctftime.org/) | a calendar of online CTF competitions you can join as a team |

:::warn
Programs downloaded from practice sites are made by strangers. Run them inside a **virtual machine** (like VirtualBox), never on your main system. Ghidra only *reads* a file, which is safe; *running* it is the risky part.
:::

## Free learning
- [Reverse Engineering for Beginners](https://beginners.re/) — a huge free book by Dennis Yurichev.
- [Hackaday: Introduction to RE with Ghidra](https://hackaday.io/course/172292-introduction-to-reverse-engineering-with-ghidra) — a free video course.
- [Malware Unicorn RE101](https://malwareunicorn.org/workshops/re101.html) — a free hands-on workshop.

More links are on the [Resources page](../resources.html).

## A study plan
1. **Weeks 1–4:** Read assembly every day. Write small C++ functions and look at them with 🔍 **See assembly**. Guess first, then check.
2. **Weeks 5–8:** Install Ghidra and a debugger. Reverse your own programs from this course.
3. **Then:** Solve crackmes, starting at difficulty 1. Aim for 30+, getting a little harder each time. Read other people's write-ups after you finish (or get stuck).
4. **Next:** Join a beginner CTF like picoCTF.

:::best
Write notes for every crackme you solve: what tricks it used and how you beat them. Your notes become your own personal RE guide.
:::

@lesson 13.x | Chapter 13 summary and quiz
## Quick review
- **Reverse engineering** works out how a program works without its source code. Only do it on things you're allowed to.
- A program file has **sections**: code in `.text`, text and constants in `.rodata`/`.rdata`.
- **Registers** are the CPU's tiny fast variables. `eax`/`rax` holds return values. On Linux, arguments arrive in `rdi`, `rsi`, `rdx`...
- `if` becomes `cmp`/`test` + a conditional jump. A jump **backwards** is usually a loop.
- Struct members are **offsets** like `[rdi+8]`. Virtual calls go through a **vtable**.
- Tools: `strings`, **Ghidra** (static), **x64dbg** / **gdb** (dynamic).
- Practise on **crackmes** and **CTFs**, inside a virtual machine.

## Quick check
Pick an answer. You find out right away if it is right.

:::choice
In `mov eax, edi` (Intel syntax), where does the value go?
- [x] Into `eax`
- [ ] Into `edi`
- [ ] Into memory
- [ ] Nowhere — it just compares them
---why
In Intel syntax, the left side is the destination. Read it as `eax = edi`.
:::

:::choice
A function returns an `int`. Which register usually holds the answer on x86-64?
- [ ] `edi`
- [ ] `esp`
- [x] `eax`
- [ ] `rip`
---why
Return values come back in `eax` (or `rax` for 64-bit values), on both Linux and Windows.
:::

:::choice
Which of these is fine to reverse engineer?
- [ ] A paid game, to remove its copy protection
- [x] A crackme from crackmes.one
- [ ] A friend's account login system, without asking
- [ ] An online game, to make a cheat
---why
Crackmes are made to be reversed. The others break licences, laws, or other people's trust.
:::

## Quiz time
:::question
What does this assembly function do? Write it as a C++ function.

```asm
mystery(int):
        lea     eax, [rdi+rdi*2]
        ret
```
---answer
It returns its argument times 3 (`x + x*2`):

```cpp
int mystery(int x)
{
    return x * 3;
}
```

Compilers love `lea` for small multiplications because it's fast.
:::

:::question
You see this inside a function. What C++ does it probably come from?

```asm
        mov     eax, DWORD PTR [rdi+4]
        add     eax, DWORD PTR [rdi+8]
        ret
```
---answer
`rdi` is a pointer or reference to a struct. It returns the member at offset 4 plus the member at offset 8. For example:

```cpp
struct Box
{
    int a;   // offset 0
    int b;   // offset 4
    int c;   // offset 8
};

int sumBC(const Box& box)
{
    return box.b + box.c;
}
```
:::

:::question
Your level 1 crackme was cracked with `strings` in one second. Name two ways the level 2 version makes that harder.
---answer
1. The password is stored **scrambled** (XOR-ed), so it doesn't appear as readable text.
2. The check is in its own function with a **loop**, so you have to read the code (in Ghidra or a debugger) to understand how to unscramble it.
:::

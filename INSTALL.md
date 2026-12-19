# Chaufa Installation Guide

## 1. Requirements

- **Python 3.8** or higher installed on your system. No external packages are needed.

## 2. Get the interpreter

The full interpreter is the file [`chaufa.py`](chaufa.py) in this repository. Download it, or clone the repo:

```bash
git clone https://github.com/mehillana/chaufa.git
cd chaufa
```

It implements every function listed in [FUNCTIONS.md](FUNCTIONS.md), including lists, tables, text processing, arithmetic, dates, logging and `:if` / `:else` / `:endif` blocks.

## 3. Usage

Run any Chaufa file with Python:

```bash
python3 chaufa.py my_script.cha
```

On Windows you can use `py` instead of `python3`:

```bash
py chaufa.py my_script.cha
```

Run it without a file to open the **interactive console**, where every line runs as soon as you press Enter. Type `:help` to list the functions, `:help addtolist` to explain one, and `:exit` to leave.

```bash
python3 chaufa.py
```

Other options:

```bash
python3 chaufa.py --version   # shows the interpreter version
python3 chaufa.py --help      # shows usage
```

Lines starting with `#` are comments. If a script has an error (an unknown function, a missing `:endif`, a division by zero…), Chaufa stops and tells you the line number.

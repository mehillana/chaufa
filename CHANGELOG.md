# Changelog

All notable changes to the Chaufa project will be documented in this file.

## [1.3.1] - 2026-12-27

### Changed
- Friendlier errors for beginners: a line without `/` or `:` explains how to show text or give a command; a misspelt command suggests the closest one (`:afegix` → `:afegeix`); `:mostra`/`:print` explain that text is shown with `/`; a missing list or variable says how to create it.
- The website explains Chaufa in plain words for people who have never programmed ("ordres" instead of "funcions", "editor" instead of "playground", Catalan names first in the lessons).

## [1.3.0] - 2026-12-20

### Added
- Catalan names for every function (`:afegeix` = `:addtolist`, `:si` = `:if`, `:fisi` = `:endif`…), with or without accents. Both languages can be mixed in one program.
- In conditions, `sí` is equivalent to `yes`.
- `:ajuda`, `:surt` and `:reinicia` in the interactive console; `:help` shows both names.
- New website: playground, 11-lesson course, searchable reference and 12 bilingual examples.
- Browser interpreter (`web/chaufa.js`), tested against `chaufa.py` for identical output.

### Fixed
- A missing argument (e.g. `:add 5`) now reports a clear error with the line number instead of a Python traceback.

## [1.2.0] - 2026-12-19

### Added
- Interactive console: run `chaufa.py` with no file. Includes `:help` (all functions, one function, or search), `:reset`, `:exit`, multi-line `:if` blocks and line history.

## [1.0.0] - 2026-10-13

### Added
- Initial release of the `chaufa.py` reference interpreter.
- Execution support for `.cha` source files.
- Text output syntax using `/`.
- Command execution syntax using `:`.
- Support for variable storage, value loading (`:loadvar`), and log history management (`:log`, `:showlog`).
- Comprehensive core documentation (`README.md`, `functions.md`, `examples.md`, `LICENSE`, `INSTALL.md`).

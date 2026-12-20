# Chaufa Function Reference

This document provides a comprehensive reference for all functions available in Chaufa for data handling, storage, arithmetic, and system management.

Since version 1.3.0 every function also has a **Catalan name**. Both names call the same function and can be mixed in one program. Catalan names can be written with or without accents (`:màxim` = `:maxim`). Interactive reference with examples in both languages: https://chaufa.mehillana.cat/referencia.html

## 1. Input, Output, and Screen Control

| Prefix / Function | Catalan name | Description | Syntax Example |
| --- | --- | --- | --- |
| `/` | — | Displays text on the terminal screen | `/Display this message` |
| `:inserttext` | `:demanatext` | Prompts the user to input text | `:inserttext` |
| `:saveinfo` | `:resultat` | Saves the last entered or evaluated value into the temporary memory buffer | `/Value: (:saveinfo)` |
| `:clearscreen` | `:netejapantalla` | Clears the current terminal display | `:clearscreen` |
| `:printline` | `:linia` | Outputs a horizontal dividing line | `:printline` |
| `:pause` | `:pausa` | Halts execution until any key is pressed | `:pause` |
| `:asknumber` | `:demananumero` | Prompts specifically for numeric user input | `:asknumber` |
| `:askdate` | `:demanadata` | Prompts for date input | `:askdate` |
| `:confirm` | `:confirma` | Asks the user for a Yes/No confirmation | `:confirm Are you sure?` |
| `:printspace` | `:espai` | Prints a single blank line | `:printspace` |

## 2. Memory and Variable Storage

| Function | Catalan name | Description | Syntax Example |
| --- | --- | --- | --- |
| `:savevar` | `:desa` | Stores a buffer value into a named key | `:savevar variable_name` |
| `:loadvar` | `:carrega` | Retrieves a value from a named variable | `(:loadvar variable_name)` |
| `:deletevar` | `:esborra` | Removes a variable from memory | `:deletevar variable_name` |
| `:showallvars` | `:mostravars` | Displays all active variables and their contents | `:showallvars` |
| `:clearallvars` | `:buidavars` | Deletes all stored variables from memory | `:clearallvars` |
| `:copyvar` | `:copiavar` | Copies the value of one variable into a new key | `:copyvar target_var source_var` |
| `:renvar` | `:reanomena` | Renames an existing variable key | `:renvar new_key old_key` |
| `:checkvar` | `:existeix` | Verifies whether a key exists in memory | `:checkvar key` |
| `:countvars` | `:comptavars` | Returns the total count of stored variables | `(:countvars)` |
| `:lockvar` | `:bloqueja` | Marks a variable as read-only | `:lockvar key` |
| `:unlockvar` | `:desbloqueja` | Removes read-only status from a variable | `:unlockvar key` |
| `:exportvars` | `:exportavars` | Exports active variables to a formatted text file | `:exportvars` |

## 3. Lists and Sequential Data

| Function | Catalan name | Description | Syntax Example |
| --- | --- | --- | --- |
| `:createlist` | `:creallista` | Initializes an empty list structure | `:createlist list_name` |
| `:addtolist` | `:afegeix` | Appends a value to an existing list | `:addtolist list_name value` |
| `:removefromlist` | `:treu` | Removes an element from a list by index | `:removefromlist list_name 0` |
| `:getfromlist` | `:agafa` | Retrieves an element from a list by index | `(:getfromlist list_name 0)` |
| `:countlist` | `:compta` | Returns total items in a list | `(:countlist list_name)` |
| `:showlist` | `:mostrallista` | Prints all items contained in a list | `:showlist list_name` |
| `:sortlist` | `:ordena` | Sorts list elements in ascending order | `:sortlist list_name` |
| `:clearlist` | `:buidallista` | Clears all elements from a list | `:clearlist list_name` |
| `:searchlist` | `:cercallista` | Searches for a term within a list | `:searchlist list_name term` |
| `:joinlist` | `:uneix` | Concatenates list elements using a specified separator | `:joinlist list_name ,` |
| `:reverse` | `:inverteix` | Reverses the order of list elements | `:reverse list_name` |
| `:poplist` | `:treuultim` | Removes and returns the last element of a list | `(:poplist list_name)` |
| `:duplicatelist` | `:duplica` | Clones a list into a new list key | `:duplicatelist target source` |

## 4. Tables and Structured Data

| Function | Catalan name | Description | Syntax Example |
| --- | --- | --- | --- |
| `:createtable` | `:creataula` | Defines table column headers | `:createtable Name,Age,Role` |
| `:insertrow` | `:afegeixfila` | Adds a row of comma-separated data to the active table | `:insertrow Alice,28,Admin` |
| `:deleterow` | `:esborrafila` | Deletes a table row by zero-based row index | `:deleterow 0` |
| `:showtable` | `:mostrataula` | Displays the formatted table in the terminal | `:showtable` |
| `:filtertable` | `:filtra` | Displays rows matching a column comparison | `:filtertable Age > 20` |
| `:countrows` | `:comptafiles` | Returns the total number of rows in the active table | `(:countrows)` |
| `:getcell` | `:cella` | Fetches a cell value by row index and column header | `(:getcell 0 Name)` |
| `:updatecell` | `:canviacella` | Overwrites a cell value by row index and column header | `:updatecell 0 Age 29` |
| `:cleartable` | `:buidataula` | Removes all rows and headers from the active table | `:cleartable` |
| `:exporttable` | `:exportataula` | Exports the active table data to a CSV file | `:exporttable` |

## 5. Text Processing

| Function | Catalan name | Description | Syntax Example |
| --- | --- | --- | --- |
| `:uppercase` | `:majuscules` | Converts text string to uppercase | `:uppercase text` |
| `:lowercase` | `:minuscules` | Converts text string to lowercase | `:lowercase text` |
| `:len` | `:llargada` | Returns the character length of a text string | `(:len text)` |
| `:trim` | `:retalla` | Removes leading and trailing whitespace | `:trim text` |
| `:replace` | `:substitueix` | Replaces occurrences of a substring | `:replace target_var old new` |
| `:substring` | `:tros` | Extracts text given a start and length index | `(:substring text 0 5)` |
| `:concat` | `:enganxa` | Combines two text strings | `:concat str1 str2` |
| `:contains` | `:conte` | Checks if a string contains a specified substring | `:contains text query` |
| `:split` | `:trosseja` | Splits text into a list using a delimiter | `:split text ,` |
| `:capitalize` | `:capitalitza` | Capitalizes the first letter of a text string | `:capitalize text` |
| `:repeattext` | `:repeteix` | Repeats a text string N times | `:repeattext text 3` |
| `:padleft` | `:omple` | Pads a string on the left to a specified length | `:padleft text 10 0` |

## 6. Arithmetic and Mathematics

| Function | Catalan name | Description | Syntax Example |
| --- | --- | --- | --- |
| `:math1x1` | `:prova1x1` | Runs internal system math verification check | `(:math1x1)` |
| `:add` | `:suma` | Adds two numeric values | `:add 10 5` |
| `:sub` | `:resta` | Subtracts second numeric value from first | `:sub 10 5` |
| `:mult` | `:multiplica` | Multiplies two numeric values | `:mult 4 5` |
| `:div` | `:divideix` | Divides first numeric value by second | `:div 20 4` |
| `:mod` | `:residu` | Computes the modulus of two values | `:mod 10 3` |
| `:round` | `:arrodoneix` | Rounds a float value to the nearest integer | `:round 4.7` |
| `:max` | `:maxim` | Evaluates and returns the highest value | `:max 12 45` |
| `:min` | `:minim` | Evaluates and returns the lowest value | `:min 12 45` |
| `:sumlist` | `:sumallista` | Computes total sum of numeric items in a list | `(:sumlist list_name)` |

## 7. System Date, Time, and Logging

| Function | Catalan name | Description | Syntax Example |
| --- | --- | --- | --- |
| `:gettime` | `:hora` | Returns the current system time (HH:MM:SS) | `(:gettime)` |
| `:getdate` | `:data` | Returns the current system date (DD/MM/YYYY) | `(:getdate)` |
| `:getyear` | `:any` | Returns the current four-digit year | `(:getyear)` |
| `:getmonth` | `:mes` | Returns the current month number | `(:getmonth)` |
| `:getday` | `:dia` | Returns the current day of the month | `(:getday)` |
| `:log` | `:registra` | Appends a timestamped record to the session log | `:log System check complete` |
| `:showlog` | `:mostraregistre` | Outputs all session log records to screen | `:showlog` |

## 8. Control Flow and Program Execution

| Function | Catalan name | Description | Syntax Example |
| --- | --- | --- | --- |
| `:if` | `:si` | Evaluates a conditional block | `:if variable == value` |
| `:else` | `:sino` | Declares an alternative execution block | `:else` |
| `:endif` | `:fisi` | Closes a conditional block | `:endif` |
| `:endprogram` | `:fi` | Explicitly terminates script execution | `:endprogram` |

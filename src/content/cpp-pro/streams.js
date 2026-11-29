// C++ Pro, Level 3: Generic and modern C++. Lesson 20 (string streams and formatting).
// Files (fstream) are not available in the app's compiler yet, so the lesson says so and teaches the same ideas on strings.
import { progPro, progProFn } from './shared.js';

const LEVEL = 'Level 3: Generic and modern C++';
const INC_STM = '#include <iostream>\n#include <string>\n#include <vector>\n#include <sstream>\n#include <iomanip>';
const PSTM = (body) => progPro(body, INC_STM);
const PSTMF = (above, body) => progProFn(above, body, INC_STM);

export const streamsLesson = {
  id: 'cppp-streams',
  level: LEVEL,
  minutes: 34,
  title: 'Streams: parsing and formatting text',
  summary: 'Cut a line into pieces, build text piece by piece, and print neat tables, with stringstream and iomanip',
  blocks: [
    {
      t: 'story',
      title: 'The notebook with the messy lines',
      text: 'Mama Rose’s helper writes the day’s sales in a notebook, one line per sale: `amina 3000`. Another page has the same data with commas: `amina,3000,soda`. To use this data the program must **cut** each line into pieces and turn the pieces into numbers. And at the end it must print a report where the columns line up.\n\nYou already know `cin` and `cout`: they are **streams**, a flow of characters. C++ lets you make a stream out of **any string** (`istringstream`), and collect output into a string (`ostringstream`). The same `>>` and `<<` you know then work on text in memory. This is the tool for parsing and formatting.\n\n**An honest note:** reading and writing real **files** (`ifstream`, `ofstream`) uses exactly the same operators, but this app’s compiler has no disk, so files are not available here. Everything you learn in this lesson carries over to files unchanged.',
    },
    { t: 'h', text: 'istringstream: read from a string' },
    { t: 'p', text: 'Wrap a string in an **`istringstream`** (from `<sstream>`) and use `>>` exactly as with `cin`. Each `>>` skips spaces and reads the next piece, converting it to the type of the variable.' },
    {
      t: 'try',
      code: PSTM(String.raw`    string line = "amina 3000";
    istringstream in(line);
    string name;
    int amount;
    in >> name >> amount;
    cout << name << " paid " << amount << endl;`),
      output: 'amina paid 3000',
    },
    { t: 'p', text: 'This is the usual pattern for input made of lines: read **a whole line** with `getline(cin, line)`, then take it apart with an `istringstream`. That way a bad line cannot upset the lines that follow it.' },
    {
      t: 'try',
      stdin: 'amina 3000\npeter 1000\nkato 500\n',
      code: PSTM(String.raw`    string line;
    int total = 0;
    while (getline(cin, line)) {
        istringstream in(line);
        string name;
        int amount;
        in >> name >> amount;
        total += amount;
    }
    cout << "Total: " << total << endl;`),
      output: 'Total: 4500',
    },
    { t: 'h', text: 'Did the reading work?' },
    { t: 'p', text: 'When a `>>` cannot do its job (the text is `abc` but the variable is an `int`), the stream goes into a **failed state**. The expression `in >> n` can be used as a **condition**: it is true when the reading worked. This is how you check input without exceptions.' },
    {
      t: 'try',
      code: PSTM(String.raw`    vector<string> lines = {"42", "4x2", "abc", ""};
    for (const string &line : lines) {
        istringstream in(line);
        int n;
        if (in >> n) {
            cout << "[" << line << "] read " << n << endl;
        } else {
            cout << "[" << line << "] failed" << endl;
        }
    }`),
      output: '[42] read 42\n[4x2] read 4\n[abc] failed\n[] failed',
    },
    { t: 'tip', text: 'Look at `4x2`: the reading **succeeded** with 4 and stopped at the `x`. A `>>` takes as much as it can use. To reject text that has **extra rubbish** after the number, try to read one more piece: `string rest; if (in >> rest) { /* there was extra text */ }`.' },
    {
      t: 'predict',
      code: PSTM(String.raw`    istringstream in("10 20 abc 30");
    int x, sum = 0;
    while (in >> x) {
        sum += x;
    }
    cout << sum << endl;`),
      question: 'What does this program print?',
      options: ['30', '60', '10', '0'],
      answer: 0,
      explain: 'The loop reads 10, then 20, then fails on `abc` and stops. The 30 after it is never read. 10 + 20 = 30.',
    },
    { t: 'h', text: 'Cutting at a comma' },
    { t: 'p', text: 'Spaces are the default cutting place of `>>`. For other separators use **`getline` with a third argument**, the character to stop at: `getline(in, piece, \',\')` reads up to the next comma and throws the comma away.' },
    {
      t: 'try',
      code: PSTM(String.raw`    istringstream in("amina,3000,soda");
    string piece;
    int n = 0;
    while (getline(in, piece, ',')) {
        n++;
        cout << n << ": " << piece << endl;
    }`),
      output: '1: amina\n2: 3000\n3: soda',
    },
    { t: 'h', text: 'ostringstream: build a string' },
    { t: 'p', text: 'The other way round: an **`ostringstream`** collects everything you `<<` into it, and `.str()` gives you the finished string. It is the easy way to build a message out of text and numbers, with the same formatting tools as `cout`.' },
    {
      t: 'try',
      code: PSTM(String.raw`    ostringstream out;
    out << "Total: " << 4500 << " UGX";
    string message = out.str();
    cout << message << endl;
    cout << "length " << message.size() << endl;`),
      output: 'Total: 4500 UGX\nlength 15',
    },
    { t: 'h', text: 'Neat columns with iomanip' },
    { t: 'p', text: '`<iomanip>` gives the formatting tools. **`setw(n)`** makes the **next** item exactly `n` characters wide. **`left`** and **`right`** choose which side the padding goes. **`setfill(\'.\')`** changes the padding character. **`fixed`** and **`setprecision(2)`** fix the number of decimals. `left` and `right` stay until changed; `setw` works for **one item only**.' },
    {
      t: 'try',
      code: PSTM(String.raw`    cout << left << setw(8) << "Item" << right << setw(6) << "UGX" << endl;
    cout << left << setw(8) << "Rolex" << right << setw(6) << 2000 << endl;
    cout << left << setw(8) << "Soda" << right << setw(6) << 1500 << endl;
    cout << setfill('-') << setw(14) << "" << endl;`),
      output: 'Item       UGX\nRolex     2000\nSoda      1500\n--------------',
    },
    { t: 'tip', text: 'Every stream tool you just met works the same on `cout`, `cin`, a string stream and (when you can use them) a file stream. Learn it once, use it everywhere.' },
    {
      t: 'fill',
      prompt: 'Fill the gap with the stream that **reads from** a string.',
      template: String.raw`#include <iostream>
#include <string>
#include <sstream>
using namespace std;

int main() {
    ___ in("7 8");
    int a, b;
    in >> a >> b;
    cout << a + b << endl;
    return 0;
}
`,
      blanks: [{ options: ['istringstream', 'ostringstream', 'string'], answer: 'istringstream' }],
      output: '15',
    },
    {
      t: 'bug',
      code: PSTM(String.raw`    istringstream in = "5 6";
    int a, b;
    in >> a >> b;
    cout << a * b << endl;`),
      question: 'This program does not compile. Why?',
      options: ['A stream is built by giving the string in brackets, not by assigning it with =', 'istringstream cannot read numbers', 'The numbers need a comma', 'int cannot be read from a string'],
      answer: 0,
      explain: 'A stream is an object that has to be **constructed** from the text: `istringstream in("5 6");`. Assigning a plain string to it is not allowed.',
      fixed: PSTM(String.raw`    istringstream in("5 6");
    int a, b;
    in >> a >> b;
    cout << a * b << endl;`),
    },
    {
      t: 'mistakes',
      items: [
        {
          wrong: PSTM(String.raw`    ostringstream out;
    out << "Total " << 100;
    string s = out;
    cout << s << endl;`),
          why: 'The `ostringstream` is the **collector**, not the string. The finished text is taken out with `.str()`: `string s = out.str();`.',
          right: PSTM(String.raw`    ostringstream out;
    out << "Total " << 100;
    string s = out.str();
    cout << s << endl;`),
        },
        {
          logic: true,
          wrong: PSTM(String.raw`    istringstream in("12x");
    int n;
    if (in >> n) {
        cout << "accepted " << n << endl;
    } else {
        cout << "rejected" << endl;
    }`),
          why: 'The reading takes the `12` and stops at the `x`, so the check passes and the rubbish after the number is **ignored**. To reject it, try reading one more piece with `string rest; if (in >> rest)` and treat that as an error.',
          right: PSTM(String.raw`    istringstream in("12x");
    int n;
    string rest;
    if (in >> n && !(in >> rest)) {
        cout << "accepted " << n << endl;
    } else {
        cout << "rejected" << endl;
    }`),
        },
        {
          logic: true,
          wrong: PSTM(String.raw`    cout << setw(8) << "Rolex" << 2000 << endl;
    cout << setw(8) << "Soda" << 1500 << endl;`),
          why: '`setw(8)` works for **one item only** (the name). The numbers right after it are not padded, so they stick to the names and the columns do not line up. Put a `setw` before each item you want padded: `cout << setw(8) << "Rolex" << setw(6) << 2000`.',
          right: PSTM(String.raw`    cout << setw(8) << "Rolex" << setw(6) << 2000 << endl;
    cout << setw(8) << "Soda" << setw(6) << 1500 << endl;`),
        },
      ],
    },
    { t: 'quiz', question: 'How do you cut the text `"a,b,c"` at the commas?', options: ['istringstream with getline(in, piece, \',\')', 'cin >> piece', 'string.cut(\',\')', 'setw(1)'], answer: 0, explain: '`getline` with a third argument stops at that character instead of at the end of the line.' },
    { t: 'quiz', question: 'How long does `setw(8)` stay in effect?', options: ['For the next item only', 'For the rest of the program', 'For the rest of the line', 'Until the next endl'], answer: 0, explain: 'Unlike `left`, `right` and `fixed`, which stay on, `setw` applies once. Repeat it for every item.' },
    {
      t: 'project',
      title: 'The sales report',
      text: 'Each input line is `name,amount`. The program cuts the lines at the comma, adds up the amounts and prints a neat report with the totals lined up. Add a line of your own and run it again.',
      stdin: 'amina,3000\npeter,1000\nkato,12500\n',
      code: PSTMF(String.raw`struct Sale {
    string name;
    int amount;
};`, String.raw`    vector<Sale> sales;
    string line;
    while (getline(cin, line)) {
        istringstream in(line);
        Sale s;
        string amountText;
        getline(in, s.name, ',');
        getline(in, amountText, ',');
        istringstream number(amountText);
        number >> s.amount;
        sales.push_back(s);
    }

    int total = 0;
    cout << left << setw(10) << "Name" << right << setw(8) << "UGX" << endl;
    for (const Sale &s : sales) {
        cout << left << setw(10) << s.name << right << setw(8) << s.amount << endl;
        total += s.amount;
    }
    cout << setfill('-') << setw(18) << "" << setfill(' ') << endl;
    cout << left << setw(10) << "Total" << right << setw(8) << total << endl;`),
      output: 'Name           UGX\namina         3000\npeter         1000\nkato         12500\n------------------\nTotal        16500',
    },
    {
      t: 'recap',
      items: [
        'A **stream** is a flow of characters. `istringstream in(text)` lets you read from a string with `>>`, `ostringstream out` collects `<<` and `out.str()` gives the string.',
        'Read lines with `getline(cin, line)`, then take each line apart with an `istringstream`.',
        '`if (in >> x)` is true when the reading worked. A `>>` stops at the first character it cannot use, so check for extra text if it matters.',
        '`getline(in, piece, \',\')` cuts at any character you choose.',
        '`<iomanip>`: `setw(n)` (one item only), `left`, `right`, `setfill`, `fixed`, `setprecision`. Files (`ifstream`, `ofstream`) work the same way, but are not available in this app’s compiler.',
      ],
      memory: 'Cut it, convert it, format it.',
    },
  ],
  exercises: [
    {
      id: 'cppp20-split',
      title: 'Cut at the commas',
      prompt: 'Read **one line** (with `getline`) of words separated by commas, with no spaces. Print each piece as `N: piece` starting at 1, then `Fields: K`. For `amina,3000,soda`:\n\n`1: amina`\n`2: 3000`\n`3: soda`\n`Fields: 3`',
      starter: progProFn('', '    // Read the line, cut it at the commas, print every piece', INC_STM),
      tests: [
        { input: 'amina,3000,soda', expected: '1: amina\n2: 3000\n3: soda\nFields: 3' },
        { input: 'one', expected: '1: one\nFields: 1', hidden: true },
        { input: 'a,,c', expected: '1: a\n2: \n3: c\nFields: 3', hidden: true },
        { input: 'x,y', expected: '1: x\n2: y\nFields: 2', hidden: true },
      ],
      hints: [
        '`string line; getline(cin, line); istringstream in(line);`',
        'Loop `while (getline(in, piece, \',\'))` and count the pieces with a variable.',
        'Print `n << ": " << piece` for each piece and `Fields: ` and the count after the loop.',
      ],
    },
    {
      id: 'cppp20-lines',
      title: 'Add up each line',
      prompt: 'Each input line holds whole numbers separated by spaces and may contain a word somewhere. For every line print `Line N: T (K numbers)`: the sum `T` and the count `K` of the numbers read **before the first non-number** (or the end of the line). An empty line gives `Line N: 0 (0 numbers)`. For\n\n`10 20 30`\n`5 x 9`\n\nthe output is\n\n`Line 1: 60 (3 numbers)`\n`Line 2: 5 (1 numbers)`',
      starter: progProFn('', '    // Read the lines, sum the numbers on each one', INC_STM),
      tests: [
        { input: '10 20 30\n5 x 9\n', expected: 'Line 1: 60 (3 numbers)\nLine 2: 5 (1 numbers)' },
        { input: '7\n', expected: 'Line 1: 7 (1 numbers)', hidden: true },
        { input: 'abc\n4 4\n', expected: 'Line 1: 0 (0 numbers)\nLine 2: 8 (2 numbers)', hidden: true },
        { input: '1 2\n\n3\n', expected: 'Line 1: 3 (2 numbers)\nLine 2: 0 (0 numbers)\nLine 3: 3 (1 numbers)', hidden: true },
      ],
      hints: [
        '`while (getline(cin, line)) { lineNo++; istringstream in(line); ... }`.',
        'Inside, `while (in >> x) { sum += x; count++; }` stops by itself at the first thing that is not a number.',
        'Print `"Line " << lineNo << ": " << sum << " (" << count << " numbers)"`.',
      ],
    },
    {
      id: 'cppp20-table',
      title: 'The neat price list',
      prompt: 'Read `n`, then `n` lines `name price` (the name has no spaces). Print a table: each row has the name **left-aligned in 10 columns** and the price **right-aligned in 8 columns**. Then a line of 18 `-` characters, then the row `Total` with the sum, in the same layout. For `2 rolex 2000 soda 1500`:\n\n`rolex         2000`\n`soda          1500`\n`------------------`\n`Total         3500`',
      starter: progProFn('', '    // Read the items and print the table', INC_STM),
      tests: [
        { input: '2 rolex 2000 soda 1500', expected: 'rolex         2000\nsoda          1500\n------------------\nTotal         3500' },
        { input: '1 tea 500', expected: 'tea            500\n------------------\nTotal          500', hidden: true },
        { input: '0', expected: '------------------\nTotal            0', hidden: true },
        { input: '3 a 1 bb 22 ccc 333', expected: 'a                1\nbb              22\nccc            333\n------------------\nTotal          356', hidden: true },
      ],
      hints: [
        'Print each row as `cout << left << setw(10) << name << right << setw(8) << price << endl;`.',
        'The line of dashes: `cout << string(18, \'-\') << endl;` (or `setfill(\'-\') << setw(18) << ""` and put `setfill(\' \')` back).',
        'Add the prices to a `total` while reading, and print `Total` with the same two `setw`s.',
      ],
    },
    {
      id: 'cppp20-build',
      title: 'Build the receipt text',
      prompt: 'Read `n`, then `n` pairs `name amount`. Use an **`ostringstream`** to build one string made of the pieces `name=amount` separated by `, ` (a comma and a space), then print `Receipt: ` followed by that string, and on the next line `Length: L`, the length of the built string (not counting `Receipt: `). For `2 amina 3000 peter 1000`:\n\n`Receipt: amina=3000, peter=1000`\n`Length: 22`\n\nFor `0` print `Receipt: ` and `Length: 0`.',
      starter: progProFn('', '    // Build the string with an ostringstream', INC_STM),
      tests: [
        { input: '2 amina 3000 peter 1000', expected: 'Receipt: amina=3000, peter=1000\nLength: 22' },
        { input: '1 kato 5', expected: 'Receipt: kato=5\nLength: 6', hidden: true },
        { input: '0', expected: 'Receipt:\nLength: 0', hidden: true },
        { input: '3 a 1 b 2 c 3', expected: 'Receipt: a=1, b=2, c=3\nLength: 13', hidden: true },
      ],
      hints: [
        '`ostringstream out;` then, for each pair, add `", "` first **unless it is the first pair**, then `out << name << "=" << amount;`.',
        'Take the text with `string text = out.str();`.',
        'Print `cout << "Receipt: " << text << endl;` and `text.size()` on the next line.',
      ],
    },
  ],
};

// C++ Pro, Level 3: Generic and modern C++. Lesson 19 (failure without exceptions: optional, variant).
import { progPro, progProFn } from './shared.js';

const LEVEL = 'Level 3: Generic and modern C++';
const INC_OPT = '#include <iostream>\n#include <string>\n#include <vector>\n#include <optional>\n#include <variant>';
const POPT = (body) => progPro(body, INC_OPT);
const POPTF = (above, body, inc = INC_OPT) => progProFn(above, body, inc);

const PARSE = String.raw`optional<int> parseAmount(const string &s) {
    if (s.empty() || s.size() > 9) {
        return nullopt;
    }
    int value = 0;
    for (char c : s) {
        if (c < '0' || c > '9') {
            return nullopt;
        }
        value = value * 10 + (c - '0');
    }
    return value;
}`;

export const optionalLesson = {
  id: 'cppp-optional',
  level: LEVEL,
  minutes: 34,
  title: 'When things go wrong: optional and variant',
  summary: 'Functions that may have no answer, and values that can be one of several types, without exceptions and without magic numbers',
  blocks: [
    {
      t: 'story',
      title: 'The customer who typed "abc"',
      text: 'Mama Rose’s till asks the cashier to type the amount a customer paid. Most of the time the cashier types `3500`. Sometimes the finger slips and the screen gets `35o0`, or nothing at all. A good program must **notice** this and carry on, not crash and not quietly use garbage.\n\nMany languages use **exceptions** for this, but you learned in this course that this app’s compiler has them switched off. Good news: modern C++ has better tools for the everyday case, where “no answer” is **normal**, not a disaster. A function can say honestly: “here is the answer, **or** there is none”.',
    },
    { t: 'h', text: 'The old way, and why it hurts' },
    { t: 'p', text: 'The oldest trick is a **magic number**: a function returns `-1` when it fails. It works until `-1` is a real answer (a temperature, a balance, a difference), and nothing forces the caller to check. The compiler never complains when the check is forgotten. We want the **type itself** to say “this may be missing”.' },
    { t: 'h', text: 'optional: a value that may be missing' },
    { t: 'p', text: 'An **`optional<int>`** holds either an `int` or **nothing**. You return `nullopt` for “nothing”, or just return the value. The caller asks `if (result)` (is there a value?) and reads it with `*result`. The function below turns text into a number, and says “nothing” when the text is not made only of digits.' },
    {
      t: 'try',
      code: POPTF(PARSE, String.raw`    vector<string> typed = {"3500", "35o0", "", "0"};
    for (const string &t : typed) {
        optional<int> r = parseAmount(t);
        if (r) {
            cout << "[" << t << "] amount " << *r << endl;
        } else {
            cout << "[" << t << "] not a number" << endl;
        }
    }`),
      output: '[3500] amount 3500\n[35o0] not a number\n[] not a number\n[0] amount 0',
    },
    {
      t: 'list',
      items: [
        '`optional<int>` is a box that is **empty or holds one int**. `return nullopt;` returns an empty box, `return value;` returns a full one.',
        '`if (r)` or `r.has_value()` asks “is the box full?”. `*r` opens the box. **Open it only after checking**: opening an empty box is undefined behaviour.',
        'Notice that `0` works as a real answer. With the old `-1` trick `0` and “nothing” could never be mixed up, but `-1` itself could. An `optional` has no such problem.',
      ],
    },
    { t: 'h', text: 'value_or: a default in one go' },
    { t: 'p', text: 'When a sensible default exists, `r.value_or(x)` gives the value if there is one and `x` if the box is empty. No `if` needed.' },
    {
      t: 'try',
      code: POPTF(PARSE, String.raw`    int a = parseAmount("1200").value_or(0);
    int b = parseAmount("12 00").value_or(0);
    cout << a << " " << b << endl;`),
      output: '1200 0',
    },
    { t: 'tip', text: '`value_or` is perfect for “use a default”, but **do not use it to test validity**: `value_or(0) == 0` cannot tell the text `"0"` (valid) from the text `"abc"` (invalid). To know whether it worked, ask `if (r)`.' },
    {
      t: 'predict',
      code: POPTF(PARSE, String.raw`    optional<int> a = parseAmount("42");
    optional<int> b = parseAmount("4x");
    cout << a.value_or(-1) << " " << b.value_or(-1) << " " << b.has_value() << endl;`),
      question: 'What does this program print?',
      options: ['42 -1 0', '42 4 1', '42 -1 1', '42 0 0'],
      answer: 0,
      explain: '`"42"` is valid, so `a` holds 42. `"4x"` has a letter, so `b` is empty: `value_or(-1)` gives the default -1 and `has_value()` is false, which prints as 0.',
    },
    { t: 'h', text: 'variant: one of several types' },
    { t: 'p', text: 'Sometimes the answer is not “a number or nothing” but “a number **or** a message”. A **`variant<int, string>`** holds **exactly one** of the listed types at a time. `holds_alternative<int>(v)` asks which one it holds, and `get<int>(v)` takes it out. Together they make a small, safe “result” type: either the answer or the reason it failed.' },
    {
      t: 'try',
      code: POPTF(PARSE + '\n\n' + String.raw`variant<int, string> classify(const string &s) {
    optional<int> n = parseAmount(s);
    if (n) {
        return *n;
    }
    return s;
}`, String.raw`    vector<string> typed = {"250", "soda", "7"};
    for (const string &t : typed) {
        variant<int, string> v = classify(t);
        if (holds_alternative<int>(v)) {
            cout << "number " << get<int>(v) * 2 << endl;
        } else {
            cout << "word " << get<string>(v) << endl;
        }
    }`),
      output: 'number 500\nword soda\nnumber 14',
    },
    { t: 'tip', text: 'Always check with `holds_alternative` before `get`. Asking for the wrong type stops the program (in a normal build it throws an exception that nobody catches). The compiler cannot know which type a variant holds at that moment, so **you** must look first.' },
    { t: 'h', text: 'Which tool when?' },
    {
      t: 'list',
      items: [
        '**`bool` plus an answer by reference** (`bool parse(const string &s, int &out)`): fine and fast, but the answer can be read when `false` was returned.',
        '**`optional<T>`**: “an answer or nothing”. Best when the reason does not matter (a search that finds nothing, a failed conversion).',
        '**`variant<T, Error>`**: “an answer or a reason”. Best when the caller must know **why** it failed.',
        '**Stopping the program** (as `at()` does here): for mistakes in the program itself, never for bad input from a person.',
      ],
    },
    {
      t: 'fill',
      prompt: 'Fill the gap so that the function says “no answer” for an empty word.',
      template: String.raw`#include <iostream>
#include <string>
#include <optional>
using namespace std;

optional<int> firstLetterCode(const string &w) {
    if (w.empty()) {
        return ___;
    }
    return (int)w[0];
}

int main() {
    optional<int> r = firstLetterCode("");
    if (!r) {
        cout << "empty" << endl;
    }
    return 0;
}
`,
      blanks: [{ options: ['nullopt', 'null', '-1'], answer: 'nullopt' }],
      output: 'empty',
    },
    {
      t: 'bug',
      code: POPTF(PARSE, String.raw`    optional<int> r = parseAmount("12");
    int total = r + 1;
    cout << total << endl;`),
      question: 'This program does not compile. Why?',
      options: ['An optional<int> is a box, not an int: you must open it with *r (after checking) before adding', 'parseAmount needs a second argument', 'optional cannot hold an int', 'cout cannot print a number'],
      answer: 0,
      explain: 'The box and the number inside are different types, so `r + 1` makes no sense to the compiler. That is the point: the type forces you to deal with “maybe nothing”. Check the box, then open it: `if (r) { total = *r + 1; }`.',
      fixed: POPTF(PARSE, String.raw`    optional<int> r = parseAmount("12");
    int total = 0;
    if (r) {
        total = *r + 1;
    }
    cout << total << endl;`),
    },
    {
      t: 'mistakes',
      items: [
        {
          wrong: POPT(String.raw`    optional<int> r = null;
    if (!r) {
        cout << "empty" << endl;
    }`),
          why: 'C++ has no word `null`. The empty value of an `optional` is called `nullopt`.',
          right: POPT(String.raw`    optional<int> r = nullopt;
    if (!r) {
        cout << "empty" << endl;
    }`),
        },
        {
          wrong: POPT(String.raw`    variant<int, string> v = 5;
    cout << get<string>(v) << endl;`),
          why: 'The variant holds an `int`, but the program asked for the `string` inside it. The program stops. Check first with `holds_alternative<string>(v)`.',
          right: POPT(String.raw`    variant<int, string> v = 5;
    if (holds_alternative<string>(v)) {
        cout << get<string>(v) << endl;
    } else {
        cout << "a number: " << get<int>(v) << endl;
    }`),
        },
        {
          logic: true,
          wrong: POPTF(PARSE, String.raw`    string typed = "0";
    if (parseAmount(typed).value_or(0) == 0) {
        cout << "invalid amount" << endl;
    } else {
        cout << "ok" << endl;
    }`),
          why: 'The text `"0"` **is** a valid amount, but `value_or(0)` turns “nothing” into 0 too, so a real 0 looks like an error. To ask whether it worked, test the optional itself: `if (!parseAmount(typed))`.',
          right: POPTF(PARSE, String.raw`    string typed = "0";
    if (!parseAmount(typed)) {
        cout << "invalid amount" << endl;
    } else {
        cout << "ok" << endl;
    }`),
        },
      ],
    },
    { t: 'quiz', question: 'What does `return nullopt;` mean in a function that returns `optional<int>`?', options: ['“I have no answer”', '“The answer is 0”', 'The program stops', 'The answer is -1'], answer: 0, explain: '`nullopt` is the empty box. The caller must decide what to do about it, and the type reminds them.' },
    { t: 'quiz', question: 'When should you use `variant<int, string>` instead of `optional<int>`?', options: ['When the caller needs to know the reason for a failure, not only that it failed', 'When the number is very large', 'Never: they are the same', 'When you want to avoid headers'], answer: 0, explain: 'An optional only says “nothing”. A variant can carry either the answer or a message that says why.' },
    {
      t: 'project',
      title: 'The safe till',
      text: 'The till reads what the cashier typed, one word at a time. It never crashes: bad amounts are named and skipped. Add your own bad words to the Input and run it again.',
      stdin: '3500 abc 1200 12o0 0',
      code: POPTF(PARSE, String.raw`    string typed;
    int total = 0, good = 0, bad = 0;
    while (cin >> typed) {
        optional<int> amount = parseAmount(typed);
        if (amount) {
            total += *amount;
            good++;
        } else {
            cout << "Skipped: " << typed << endl;
            bad++;
        }
    }
    cout << "Accepted " << good << ", skipped " << bad << endl;
    cout << "Total: " << total << endl;`),
      output: 'Skipped: abc\nSkipped: 12o0\nAccepted 3, skipped 2\nTotal: 4700',
    },
    {
      t: 'recap',
      items: [
        'A function that may have **no answer** should say so in its type, not with a magic number such as `-1`.',
        '`optional<T>` is a box that is empty or holds a `T`: return `nullopt` for “nothing”, test with `if (r)`, open with `*r`, or use `r.value_or(default)`.',
        'Do not use `value_or` to test whether something worked: a real value can equal the default.',
        '`variant<A, B>` holds exactly one of its types: check with `holds_alternative<A>(v)`, take with `get<A>(v)`. It is a tidy “answer or reason”.',
        'Bad input from a person is normal: handle it with return values. Stopping the program is for bugs in the program.',
      ],
      memory: 'Say “maybe” in the type.',
    },
  ],
  exercises: [
    {
      id: 'cppp19-parse',
      title: 'Check every amount',
      prompt: 'Write `optional<int> parseAmount(const string &s)`: it returns the number if `s` is **not empty, has at most 9 characters and is only digits**, and `nullopt` otherwise. In `main`, read words until the input ends and print `OK N` for a valid amount or `BAD word` for a bad one, one per line. Finally print `Sum: S` (the sum of the valid ones). For `12 x7 300`:\n\n`OK 12`\n`BAD x7`\n`OK 300`\n`Sum: 312`',
      starter: POPTF('// Write parseAmount here\n', '    // Read words and print OK or BAD, then the sum'),
      tests: [
        { input: '12 x7 300', expected: 'OK 12\nBAD x7\nOK 300\nSum: 312' },
        { input: '', expected: 'Sum: 0', hidden: true },
        { input: '0 007 -5', expected: 'OK 0\nOK 7\nBAD -5\nSum: 7', hidden: true },
        { input: '1234567890 123456789', expected: 'BAD 1234567890\nOK 123456789\nSum: 123456789', hidden: true },
      ],
      hints: [
        'Start with `if (s.empty() || s.size() > 9) return nullopt;`, then loop over the characters and return `nullopt` at the first one that is not between `\'0\'` and `\'9\'`.',
        'Build the value with `value = value * 10 + (c - \'0\');` and `return value;` at the end.',
        'In `main`: `while (cin >> word) { auto r = parseAmount(word); if (r) { ... } else { ... } }`.',
      ],
    },
    {
      id: 'cppp19-divide',
      title: 'Safe division',
      prompt: 'Write `optional<double> safeDivide(int a, int b)`: `nullopt` when `b` is 0, otherwise `a / b` as a decimal number. Read pairs `a b` until the input ends. Print `a / b = R` with **two decimals**, or `a / b = impossible` when it cannot be done. For `7 2 5 0`:\n\n`7 / 2 = 3.50`\n`5 / 0 = impossible`',
      starter: POPTF('// Write safeDivide here\n', '    // Read pairs of numbers and print the results', INC_OPT + '\n#include <iomanip>'),
      tests: [
        { input: '7 2 5 0', expected: '7 / 2 = 3.50\n5 / 0 = impossible' },
        { input: '', expected: '', hidden: true },
        { input: '10 4', expected: '10 / 4 = 2.50', hidden: true },
        { input: '0 3 -9 3 1 0', expected: '0 / 3 = 0.00\n-9 / 3 = -3.00\n1 / 0 = impossible', hidden: true },
      ],
      hints: [
        'The function: `if (b == 0) { return nullopt; } return (double)a / b;`.',
        'In `main` set `cout << fixed << setprecision(2);` once, then loop with `while (cin >> a >> b)`.',
        'Print `a << " / " << b << " = "` first, then either `*r` or the word `impossible`.',
      ],
    },
    {
      id: 'cppp19-find',
      title: 'Where is this customer?',
      prompt: 'Write `optional<int> indexOf(const vector<string> &names, const string &name)`: the position of the **first** match, or `nullopt`. Read `n`, then `n` names, then read queries until the input ends. Print `NAME at I` (positions start at 0) or `NAME not found`. For `3 amina peter kato kato zed`:\n\n`kato at 2`\n`zed not found`',
      starter: POPTF('// Write indexOf here\n', '    // Read the names, then answer the queries'),
      tests: [
        { input: '3 amina peter kato kato zed', expected: 'kato at 2\nzed not found' },
        { input: '1 amina amina', expected: 'amina at 0', hidden: true },
        { input: '2 a a a b', expected: 'a at 0\nb not found', hidden: true },
        { input: '0 x', expected: 'x not found', hidden: true },
      ],
      hints: [
        'Loop `for (int i = 0; i < names.size(); i++)` and `return i;` at the first equal name. After the loop return `nullopt`.',
        'Read `n` first, then `n` names with `cin >> names[i]` after `names.resize(n)` or with `push_back`.',
        'Queries: `while (cin >> q) { auto r = indexOf(names, q); ... }`.',
      ],
    },
    {
      id: 'cppp19-variant',
      title: 'Number or word?',
      prompt: 'Write `variant<int, string> classify(const string &s)`: an `int` when `s` is non-empty and only digits (at most 9), otherwise the `string` itself. Read words until the input ends. For a number print `number N doubled 2N`, for a word print `word W has L letters` (L is its length). For `21 soda 7`:\n\n`number 21 doubled 42`\n`word soda has 4 letters`\n`number 7 doubled 14`',
      starter: POPTF('// Write classify here\n', '    // Read words and print what each one is'),
      tests: [
        { input: '21 soda 7', expected: 'number 21 doubled 42\nword soda has 4 letters\nnumber 7 doubled 14' },
        { input: '', expected: '', hidden: true },
        { input: '12ab 0', expected: 'word 12ab has 4 letters\nnumber 0 doubled 0', hidden: true },
        { input: '1234567890', expected: 'word 1234567890 has 10 letters', hidden: true },
      ],
      hints: [
        'Check the text yourself: not empty, `size() <= 9`, every character between `\'0\'` and `\'9\'`. Then convert by `value = value * 10 + (c - \'0\')`.',
        'Return the number with `return value;` and the word with `return s;`: both convert to the variant.',
        'In `main` use `holds_alternative<int>(v)` and `get<int>(v)` or `get<string>(v)`.',
      ],
    },
  ],
};

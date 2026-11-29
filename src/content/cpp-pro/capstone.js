// C++ Pro, Level 3: Generic and modern C++. Lesson 21: the capstone, Mama Rose's inventory manager.
// Brings together classes, map, optional, variant, string streams and iomanip.
import { progPro, progProFn } from './shared.js';

const LEVEL = 'Level 3: Generic and modern C++';
export const INC_CAP = '#include <iostream>\n#include <string>\n#include <vector>\n#include <map>\n#include <optional>\n#include <variant>\n#include <sstream>\n#include <iomanip>';

export const PRODUCT = String.raw`class Product {
    string name;
    int price;
    int stock;
public:
    Product() : name(""), price(0), stock(0) {}
    Product(string n, int p, int s) : name(n), price(p), stock(s) {}
    string getName() const { return name; }
    int getPrice() const { return price; }
    int getStock() const { return stock; }
    int value() const { return price * stock; }
    void addStock(int q) { stock += q; }
    bool removeStock(int q) {
        if (q > stock) {
            return false;
        }
        stock -= q;
        return true;
    }
};`;

/** The Inventory class. `extra` is code placed inside the class after the basic methods. */
export const INVENTORY = (extra = '') => String.raw`class Inventory {
    map<string, Product> items;
public:
    bool add(const string &name, int price, int qty) {
        if (price <= 0 || qty < 0 || items.count(name) > 0) {
            return false;
        }
        items[name] = Product(name, price, qty);
        return true;
    }
    optional<Product> find(const string &name) const {
        auto it = items.find(name);
        if (it == items.end()) {
            return nullopt;
        }
        return it->second;
    }
    void report() const {
        int total = 0;
        cout << left << setw(10) << "Item" << right << setw(7) << "Price" << setw(6) << "Qty" << setw(9) << "Value" << endl;
        for (const auto &entry : items) {
            const Product &p = entry.second;
            cout << left << setw(10) << p.getName() << right << setw(7) << p.getPrice() << setw(6) << p.getStock() << setw(9) << p.value() << endl;
            total += p.value();
        }
        cout << string(32, '-') << endl;
        cout << left << setw(23) << "Stock value" << right << setw(9) << total << endl;
    }
${extra}
};`;

const SELL = String.raw`
    bool restock(const string &name, int qty) {
        auto it = items.find(name);
        if (it == items.end() || qty <= 0) {
            return false;
        }
        it->second.addStock(qty);
        return true;
    }
    variant<int, string> sell(const string &name, int qty) {
        auto it = items.find(name);
        if (it == items.end()) {
            return string("no such product");
        }
        if (qty <= 0) {
            return string("quantity must be above zero");
        }
        if (!it->second.removeStock(qty)) {
            return "only " + to_string(it->second.getStock()) + " left";
        }
        return qty * it->second.getPrice();
    }`;

const LOW = String.raw`
    vector<string> lowStock(int limit) const {
        vector<string> names;
        for (const auto &entry : items) {
            if (entry.second.getStock() < limit) {
                names.push_back(entry.first);
            }
        }
        return names;
    }`;

const FULL_INV = INVENTORY(SELL + '\n' + LOW);

const LOOP = String.raw`    Inventory shop;
    string line;
    while (getline(cin, line)) {
        istringstream in(line);
        string cmd;
        if (!(in >> cmd)) {
            continue;
        }
        if (cmd == "quit") {
            break;
        } else if (cmd == "add") {
            string name;
            int price, qty;
            if (!(in >> name >> price >> qty)) {
                cout << "Usage: add NAME PRICE QTY" << endl;
            } else if (shop.add(name, price, qty)) {
                cout << "Added " << name << endl;
            } else {
                cout << "Cannot add " << name << endl;
            }
        } else if (cmd == "sell") {
            string name;
            int qty;
            if (!(in >> name >> qty)) {
                cout << "Usage: sell NAME QTY" << endl;
                continue;
            }
            variant<int, string> r = shop.sell(name, qty);
            if (holds_alternative<int>(r)) {
                cout << "Sold " << qty << " " << name << " for " << get<int>(r) << endl;
            } else {
                cout << "Error: " << get<string>(r) << endl;
            }
        } else if (cmd == "restock") {
            string name;
            int qty;
            if (in >> name >> qty && shop.restock(name, qty)) {
                cout << "Restocked " << name << ": now " << shop.find(name)->getStock() << endl;
            } else {
                cout << "Cannot restock" << endl;
            }
        } else if (cmd == "find") {
            string name;
            in >> name;
            optional<Product> p = shop.find(name);
            if (p) {
                cout << name << ": price " << p->getPrice() << ", stock " << p->getStock() << endl;
            } else {
                cout << name << " not found" << endl;
            }
        } else if (cmd == "low") {
            int limit;
            in >> limit;
            vector<string> names = shop.lowStock(limit);
            if (names.empty()) {
                cout << "Low: none" << endl;
            } else {
                cout << "Low:";
                for (const string &n : names) {
                    cout << " " << n;
                }
                cout << endl;
            }
        } else if (cmd == "report") {
            shop.report();
        } else {
            cout << "Unknown command: " << cmd << endl;
        }
    }`;

const PIECE1 = progProFn(PRODUCT + '\n\n' + INVENTORY(), String.raw`    Inventory shop;
    shop.add("rolex", 2000, 30);
    shop.add("soda", 1500, 48);
    shop.add("tea", 500, 100);
    cout << (shop.add("soda", 1600, 5) ? "added" : "refused: soda exists") << endl;
    optional<Product> p = shop.find("tea");
    if (p) {
        cout << "tea costs " << p->getPrice() << endl;
    }
    cout << (shop.find("milk") ? "milk found" : "no milk") << endl;
    shop.report();`, INC_CAP);

const PIECE2 = progProFn(PRODUCT + '\n\n' + FULL_INV, String.raw`    Inventory shop;
    shop.add("rolex", 2000, 30);
    shop.add("soda", 1500, 4);
    vector<string> orders = {"rolex 5", "soda 9", "milk 1", "soda 0"};
    for (const string &o : orders) {
        istringstream in(o);
        string name;
        int qty;
        in >> name >> qty;
        variant<int, string> r = shop.sell(name, qty);
        if (holds_alternative<int>(r)) {
            cout << name << ": earned " << get<int>(r) << endl;
        } else {
            cout << name << ": " << get<string>(r) << endl;
        }
    }`, INC_CAP);

export const FINAL = progProFn(PRODUCT + '\n\n' + FULL_INV, LOOP, INC_CAP);

export const capstoneLesson = {
  id: 'cppp-capstone',
  level: LEVEL,
  minutes: 45,
  title: 'Capstone: the inventory manager',
  summary: 'One program that uses everything: classes, map, optional, variant, string streams and neat reports',
  blocks: [
    {
      t: 'story',
      title: 'Mama Rose opens a second stand',
      text: 'The rolex stand is a success, and Mama Rose now sells rolex, soda, tea and mandazi. Her helper keeps the stock in a notebook, and it never adds up. She wants a program: type a command, see the answer. `add` a product, `sell` some, `restock`, `find`, show a `report`, and warn about what is `low`.\n\nThis is your **capstone**. You will not learn a new feature. You will see how the tools you already have fit together in one program that is **safe** (no command can crash it), **tidy** (each class has one job) and **readable** (a stranger can follow it).',
    },
    { t: 'h', text: 'The plan: who does what' },
    {
      t: 'list',
      items: [
        '**`Product`** (a class): one product. It keeps its data **private** and refuses an impossible change: `removeStock` says `false` when you ask for more than is there.',
        '**`Inventory`** (a class): all products, in a **`map`** from name to product, so they come out **in name order** and a name can exist only once. It never prints a command’s answer itself, it only **returns** results.',
        '**Return types tell the truth.** `find` returns an **`optional<Product>`** (a product or nothing). `sell` returns a **`variant<int, string>`** (the money earned, or the reason it failed).',
        '**`main`** reads a line at a time, cuts it with an **`istringstream`**, calls the inventory and prints the answers. A wrong or incomplete command prints a message; it never crashes.',
      ],
    },
    { t: 'h', text: 'Piece 1: the products and the report' },
    { t: 'p', text: 'First the `Product` and the `Inventory` with `add`, `find` and `report`. `add` refuses a bad price, a negative quantity or a name that already exists. `report` walks through the map, which is already in order, and prints aligned columns with `setw`.' },
    {
      t: 'project',
      title: 'Inventory piece 1: add, find, report',
      text: 'Read the code from the top: the classes first, then `main`. Try adding a product with a price of 0.',
      stdin: '',
      code: PIECE1,
      output: 'refused: soda exists\ntea costs 500\nno milk\nItem        Price   Qty    Value\nrolex        2000    30    60000\nsoda         1500    48    72000\ntea           500   100    50000\n--------------------------------\nStock value               182000',
    },
    { t: 'h', text: 'Piece 2: selling, with a reason when it fails' },
    { t: 'p', text: '`sell` can fail in three ways: no such product, a quantity that is not above zero, or not enough stock. A `variant<int, string>` lets the function return **either** the money earned **or** a message, so the caller can show exactly what went wrong. `restock` simply says whether it worked.' },
    {
      t: 'project',
      title: 'Inventory piece 2: sell',
      text: 'Each order is tried. Change the quantities to see each kind of failure.',
      stdin: '',
      code: PIECE2,
      output: 'rolex: earned 10000\nsoda: only 4 left\nmilk: no such product\nsoda: quantity must be above zero',
    },
    { t: 'h', text: 'Piece 3: the command loop' },
    { t: 'p', text: 'Now `main` brings it together. Each line is read with `getline`, cut with an `istringstream`, and the first word picks the command. Look at how every command **checks that reading worked** (`if (!(in >> name >> qty))`) before it uses the numbers. That is why `sell soda abc` cannot break the program.' },
    {
      t: 'project',
      title: 'The finished inventory manager',
      text: 'Run it, then type your own commands in the Input box: a wrong word, a missing number, a product that does not exist.',
      stdin: 'add rolex 2000 30\nadd soda 1500 4\nadd tea 500 100\nadd soda 9 9\nsell rolex 5\nsell soda 9\nsell milk 1\nsell soda abc\nrestock soda 20\nfind soda\nfind milk\nlow 50\nhello\nreport\nquit\n',
      code: FINAL,
      output: 'Added rolex\nAdded soda\nAdded tea\nCannot add soda\nSold 5 rolex for 10000\nError: only 4 left\nError: no such product\nUsage: sell NAME QTY\nRestocked soda: now 24\nsoda: price 1500, stock 24\nmilk not found\nLow: rolex soda\nUnknown command: hello\nItem        Price   Qty    Value\nrolex        2000    25    50000\nsoda         1500    24    36000\ntea           500   100    50000\n--------------------------------\nStock value               136000',
    },
    { t: 'h', text: 'What you used, and what to try next' },
    {
      t: 'list',
      items: [
        '**Classes** with private data and methods that protect it (lessons 7 to 9), and a **const** report.',
        '**`map`** for lookup by name and automatic order (lesson 16), and range-`for` with `auto` over it.',
        '**`optional`** and **`variant`** for “maybe” and “result or reason” (lesson 19), instead of magic numbers and exceptions.',
        '**String streams** and **`iomanip`** to cut commands and print aligned tables (lesson 20).',
        '**Ideas to extend it:** a `vector<unique_ptr<Product>>` with a `Perishable` product that expires (inheritance and `virtual`, lessons 11 and 12, and smart pointers, lesson 18); a `template` helper that prints any list; reading and saving to a file once the compiler can use files.',
      ],
    },
    { t: 'quiz', question: 'Why does `Inventory::sell` **return** a result instead of printing it?', options: ['The caller decides what to show, and the class stays reusable and testable', 'printf is not allowed in classes', 'A function must return a value', 'It uses less memory'], answer: 0, explain: 'A class that only computes and returns can be used by a text menu today, a screen tomorrow, and a test that checks the answers. Printing belongs to `main`.' },
    { t: 'quiz', question: 'Why does `report` come out **in name order** without any sorting code?', options: ['A `map` keeps its keys in order', 'Strings sort themselves', 'The compiler sorts the output', 'It does not: it is a coincidence'], answer: 0, explain: 'A `map` is a sorted container. Walking through it visits the names in alphabetical order. (An `unordered_map` would not.)' },
    {
      t: 'recap',
      items: [
        'Split a program into **classes with one job**: `Product` protects one item, `Inventory` manages all of them, `main` talks to the user.',
        'Return **answers**, do not print them inside classes. Use **`optional`** for “may be missing” and **`variant`** for “result or reason”.',
        'Read a line, cut it with a stream, **check every reading**, and a bad command can never crash the program.',
        '`map` gives lookup by key and order for free. `iomanip` makes reports line up.',
        'You now write real C++: strings, vectors, classes, templates, the standard library, smart pointers, and safe input.',
      ],
      memory: 'Small classes, honest return types, checked input.',
    },
  ],
  exercises: [
    {
      id: 'cppp21-sell',
      title: 'Write sell',
      prompt: 'The `Product` and `Inventory` classes are written for you, except the method `sell` in `Inventory`. Write `variant<int, string> sell(const string &name, int qty)`: it returns the **money earned** (`qty` times the price) and reduces the stock, or a **message**: `no such product`, `quantity must be above zero` or `only N left` (N is the stock). The input is lines `name qty`. For each line print `NAME: earned M` or `NAME: MESSAGE`. For `rolex 5 soda 9 milk 1 soda 0` (soda has 4 in stock):\n\n`rolex: earned 10000`\n`soda: only 4 left`\n`milk: no such product`\n`soda: quantity must be above zero`',
      starter: progProFn(PRODUCT + '\n\n' + INVENTORY('    // Write sell here'), String.raw`    Inventory shop;
    shop.add("rolex", 2000, 30);
    shop.add("soda", 1500, 4);
    string name;
    int qty;
    while (cin >> name >> qty) {
        variant<int, string> r = shop.sell(name, qty);
        if (holds_alternative<int>(r)) {
            cout << name << ": earned " << get<int>(r) << endl;
        } else {
            cout << name << ": " << get<string>(r) << endl;
        }
    }`, INC_CAP),
      tests: [
        { input: 'rolex 5 soda 9 milk 1 soda 0', expected: 'rolex: earned 10000\nsoda: only 4 left\nmilk: no such product\nsoda: quantity must be above zero' },
        { input: 'soda 4 soda 1', expected: 'soda: earned 6000\nsoda: only 0 left', hidden: true },
        { input: 'rolex 30', expected: 'rolex: earned 60000', hidden: true },
        { input: 'tea -2', expected: 'tea: no such product', hidden: true },
      ],
      hints: [
        'Find the entry with `auto it = items.find(name);` and test `it == items.end()` first.',
        'Return text with `return string("no such product");` (a plain quoted text needs the `string(...)` to pick the right alternative) and money with `return qty * it->second.getPrice();`.',
        'Use `removeStock(qty)`: when it returns `false`, return `"only " + to_string(it->second.getStock()) + " left"`.',
      ],
    },
    {
      id: 'cppp21-low',
      title: 'Low stock warning',
      prompt: 'The classes are written for you, except `lowStock`. Write `vector<string> lowStock(int limit) const` in `Inventory`: the names (in the map’s order) of the products whose stock is **below** `limit`. The program reads limits until the input ends and prints `Low: a b c`, or `Low: none`. The shop has rolex 30, soda 4, tea 100, mandazi 12. For `10 50 5`:\n\n`Low: soda`\n`Low: mandazi rolex soda`\n`Low: soda`',
      starter: progProFn(PRODUCT + '\n\n' + INVENTORY('    // Write lowStock here'), String.raw`    Inventory shop;
    shop.add("rolex", 2000, 30);
    shop.add("soda", 1500, 4);
    shop.add("tea", 500, 100);
    shop.add("mandazi", 300, 12);
    int limit;
    while (cin >> limit) {
        vector<string> names = shop.lowStock(limit);
        if (names.empty()) {
            cout << "Low: none" << endl;
        } else {
            cout << "Low:";
            for (const string &n : names) {
                cout << " " << n;
            }
            cout << endl;
        }
    }`, INC_CAP),
      tests: [
        { input: '10 50 5', expected: 'Low: soda\nLow: mandazi rolex soda\nLow: soda' },
        { input: '0', expected: 'Low: none', hidden: true },
        { input: '1000', expected: 'Low: mandazi rolex soda tea', hidden: true },
        { input: '12 13', expected: 'Low: soda\nLow: mandazi soda', hidden: true },
      ],
      hints: [
        'Loop `for (const auto &entry : items)`: `entry.first` is the name and `entry.second` is the `Product`.',
        'When `entry.second.getStock() < limit`, `names.push_back(entry.first);`.',
        'A `map` is already in name order, so no sorting is needed.',
      ],
    },
    {
      id: 'cppp21-best',
      title: 'The most valuable product',
      prompt: 'The classes are written for you, except `mostValuable`. Write `optional<string> mostValuable() const` in `Inventory`: the **name** of the product with the greatest **value** (price times stock), or `nullopt` when the inventory is empty. If two products have the same value, the **first in name order** wins. The program reads lines `name price qty` until the input ends, adds the products (ignoring refused ones) and prints `Most valuable: NAME` or `Empty inventory`. For `rolex 2000 30 soda 1500 48 tea 500 100`:\n\n`Most valuable: soda`',
      starter: progProFn(PRODUCT + '\n\n' + INVENTORY('    // Write mostValuable here'), String.raw`    Inventory shop;
    string name;
    int price, qty;
    while (cin >> name >> price >> qty) {
        shop.add(name, price, qty);
    }
    optional<string> best = shop.mostValuable();
    if (best) {
        cout << "Most valuable: " << *best << endl;
    } else {
        cout << "Empty inventory" << endl;
    }`, INC_CAP),
      tests: [
        { input: 'rolex 2000 30 soda 1500 48 tea 500 100', expected: 'Most valuable: soda' },
        { input: '', expected: 'Empty inventory', hidden: true },
        { input: 'b 10 10 a 20 5', expected: 'Most valuable: a', hidden: true },
        { input: 'x 0 5 y 5 5', expected: 'Most valuable: y', hidden: true },
      ],
      hints: [
        'If `items.empty()`, `return nullopt;`.',
        'Walk through the map keeping the best value so far and its name. Update only when the new value is **strictly greater**, so the first name wins a tie.',
        'Return the name at the end: `return bestName;`.',
      ],
    },
    {
      id: 'cppp21-commands',
      title: 'The command loop',
      prompt: 'Everything is written for you except the command loop in `main`. Read lines until the input ends (or the word `quit`). Skip empty lines. The commands are `add NAME PRICE QTY` (prints `Added NAME` or `Cannot add NAME`), `find NAME` (prints `NAME: price P, stock S` or `NAME not found`) and anything else prints `Unknown command: WORD`. If `add` is missing a number, print `Usage: add NAME PRICE QTY`. For\n\n`add tea 500 100`\n`add tea 600 5`\n`find tea`\n`find milk`\n`add soda 1500`\n`dance`\n\nthe output is\n\n`Added tea`\n`Cannot add tea`\n`tea: price 500, stock 100`\n`milk not found`\n`Usage: add NAME PRICE QTY`\n`Unknown command: dance`',
      starter: progProFn(PRODUCT + '\n\n' + INVENTORY(), '    Inventory shop;\n    // Write the command loop here', INC_CAP),
      tests: [
        { input: 'add tea 500 100\nadd tea 600 5\nfind tea\nfind milk\nadd soda 1500\ndance\n', expected: 'Added tea\nCannot add tea\ntea: price 500, stock 100\nmilk not found\nUsage: add NAME PRICE QTY\nUnknown command: dance' },
        { input: '\nadd a 5 5\n\nfind a\nquit\nfind a\n', expected: 'Added a\na: price 5, stock 5', hidden: true },
        { input: 'add x abc 5\nadd y 0 5\n', expected: 'Usage: add NAME PRICE QTY\nCannot add y', hidden: true },
        { input: 'FIND a\n', expected: 'Unknown command: FIND', hidden: true },
      ],
      hints: [
        '`string line; while (getline(cin, line)) { istringstream in(line); string cmd; if (!(in >> cmd)) { continue; } ... }`',
        'For `add`: `if (!(in >> name >> price >> qty)) { usage } else if (shop.add(name, price, qty)) { ... } else { ... }`.',
        'For `find`: `optional<Product> p = shop.find(name);` then `if (p) { ... p->getPrice() ... }`. Use `break;` for `quit`.',
      ],
    },
  ],
};

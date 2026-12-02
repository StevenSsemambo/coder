// Reference solutions for the path-exam projects (src/content/path-exams.js). Each must pass every checkpoint of its project;
// the untouched starter must not. The web project's solution is a set of files.
export const examSolutions = {
  "sp-marks": String.raw`#include <stdio.h>
#include <string.h>

#define MAX 20

typedef struct {
    char name[20];
    int marks[3];
} Student;

Student reg[MAX];
int count = 0;

int average(Student *s) {
    return (s->marks[0] + s->marks[1] + s->marks[2]) / 3;
}

char grade(int avg) {
    if (avg >= 80) return 'A';
    if (avg >= 70) return 'B';
    if (avg >= 60) return 'C';
    if (avg >= 50) return 'D';
    return 'F';
}

int valid(int m) {
    return m >= 0 && m <= 100;
}

void addStudent() {
    char name[20];
    int a, b, c;
    scanf("%s %d %d %d", name, &a, &b, &c);
    if (!valid(a) || !valid(b) || !valid(c)) {
        printf("Invalid marks for %s\n", name);
        return;
    }
    if (count == MAX) {
        printf("Register is full\n");
        return;
    }
    strcpy(reg[count].name, name);
    reg[count].marks[0] = a;
    reg[count].marks[1] = b;
    reg[count].marks[2] = c;
    count++;
    printf("Added %s\n", name);
}

void report() {
    int i;
    if (count == 0) {
        printf("No students\n");
        return;
    }
    for (i = 0; i < count; i++) {
        int avg = average(&reg[i]);
        printf("%s %d %c\n", reg[i].name, avg, grade(avg));
    }
}

void rank() {
    int order[MAX];
    int i, j, tmp;
    if (count == 0) {
        printf("No students\n");
        return;
    }
    for (i = 0; i < count; i++) order[i] = i;
    for (i = 1; i < count; i++) {
        tmp = order[i];
        j = i - 1;
        while (j >= 0 && average(&reg[order[j]]) < average(&reg[tmp])) {
            order[j + 1] = order[j];
            j--;
        }
        order[j + 1] = tmp;
    }
    for (i = 0; i < count; i++) {
        printf("%d. %s %d\n", i + 1, reg[order[i]].name, average(&reg[order[i]]));
    }
}

void save() {
    FILE *fp = fopen("marks.txt", "w");
    int i;
    for (i = 0; i < count; i++) {
        fprintf(fp, "%s %d %d %d\n", reg[i].name, reg[i].marks[0], reg[i].marks[1], reg[i].marks[2]);
    }
    fclose(fp);
    printf("Saved %d students\n", count);
}

void load() {
    FILE *fp = fopen("marks.txt", "r");
    char name[20];
    int a, b, c;
    if (fp == NULL) {
        printf("No saved file\n");
        return;
    }
    count = 0;
    while (fscanf(fp, "%s %d %d %d", name, &a, &b, &c) == 4 && count < MAX) {
        strcpy(reg[count].name, name);
        reg[count].marks[0] = a;
        reg[count].marks[1] = b;
        reg[count].marks[2] = c;
        count++;
    }
    fclose(fp);
    printf("Loaded %d students\n", count);
}

int main() {
    char cmd[20];
    while (scanf("%s", cmd) == 1) {
        if (strcmp(cmd, "quit") == 0) {
            break;
        } else if (strcmp(cmd, "add") == 0) {
            addStudent();
        } else if (strcmp(cmd, "report") == 0) {
            report();
        } else if (strcmp(cmd, "rank") == 0) {
            rank();
        } else if (strcmp(cmd, "save") == 0) {
            save();
        } else if (strcmp(cmd, "load") == 0) {
            load();
        } else {
            printf("Unknown command: %s\n", cmd);
        }
    }
    return 0;
}
`,
  "sp-queue": String.raw`#include <stdio.h>
#include <stdlib.h>
#include <string.h>

typedef struct Node {
    int ticket;
    char name[20];
    int priority;
    struct Node *next;
} Node;

Node *head = NULL;
int nextTicket = 1;

void join() {
    char name[20];
    int priority;
    Node *n;
    Node *cur;
    scanf("%s %d", name, &priority);
    if (priority != 1 && priority != 2) {
        printf("Priority must be 1 or 2\n");
        return;
    }
    n = (Node *)malloc(sizeof(Node));
    n->ticket = nextTicket++;
    strcpy(n->name, name);
    n->priority = priority;
    n->next = NULL;
    if (priority == 1) {
        if (head == NULL || head->priority == 2) {
            n->next = head;
            head = n;
        } else {
            cur = head;
            while (cur->next != NULL && cur->next->priority == 1) {
                cur = cur->next;
            }
            n->next = cur->next;
            cur->next = n;
        }
    } else if (head == NULL) {
        head = n;
    } else {
        cur = head;
        while (cur->next != NULL) {
            cur = cur->next;
        }
        cur->next = n;
    }
    printf("Ticket %d for %s\n", n->ticket, n->name);
}

void serve() {
    Node *first = head;
    if (first == NULL) {
        printf("Nobody is waiting\n");
        return;
    }
    head = first->next;
    printf("Serving ticket %d: %s\n", first->ticket, first->name);
    free(first);
}

void leave() {
    int t;
    Node *cur;
    Node *gone;
    scanf("%d", &t);
    if (head == NULL) {
        printf("No such ticket\n");
        return;
    }
    if (head->ticket == t) {
        gone = head;
        head = head->next;
        free(gone);
        printf("Ticket %d left\n", t);
        return;
    }
    cur = head;
    while (cur->next != NULL && cur->next->ticket != t) {
        cur = cur->next;
    }
    if (cur->next == NULL) {
        printf("No such ticket\n");
        return;
    }
    gone = cur->next;
    cur->next = gone->next;
    free(gone);
    printf("Ticket %d left\n", t);
}

void list() {
    Node *cur = head;
    if (cur == NULL) {
        printf("(empty)\n");
        return;
    }
    while (cur != NULL) {
        printf("%d:%s", cur->ticket, cur->name);
        if (cur->next != NULL) {
            printf(" -> ");
        }
        cur = cur->next;
    }
    printf("\n");
}

void count() {
    int urgent = 0, normal = 0;
    Node *cur;
    for (cur = head; cur != NULL; cur = cur->next) {
        if (cur->priority == 1) urgent++;
        else normal++;
    }
    printf("Urgent: %d, Normal: %d\n", urgent, normal);
}

int freeAll() {
    int k = 0;
    Node *next;
    while (head != NULL) {
        next = head->next;
        free(head);
        head = next;
        k++;
    }
    return k;
}

int main() {
    char cmd[20];
    while (scanf("%s", cmd) == 1) {
        if (strcmp(cmd, "quit") == 0) {
            printf("Nodes freed: %d\n", freeAll());
            return 0;
        } else if (strcmp(cmd, "join") == 0) {
            join();
        } else if (strcmp(cmd, "serve") == 0) {
            serve();
        } else if (strcmp(cmd, "leave") == 0) {
            leave();
        } else if (strcmp(cmd, "list") == 0) {
            list();
        } else if (strcmp(cmd, "count") == 0) {
            count();
        } else {
            printf("Unknown command: %s\n", cmd);
        }
    }
    freeAll();
    return 0;
}
`,
  "sp-library": String.raw`#include <iostream>
#include <map>
#include <memory>
#include <sstream>
#include <string>

using namespace std;

class Item {
public:
    Item(int id, const string &title) : id_(id), title_(title) {}
    virtual ~Item() {}
    virtual string kind() const = 0;
    virtual int fee(int days) const = 0;
    virtual bool canBorrow() const { return true; }
    int id() const { return id_; }
    const string &title() const { return title_; }
    bool borrowed() const { return !borrower_.empty(); }
    const string &borrower() const { return borrower_; }
    void lend(const string &who) { borrower_ = who; }
    void giveBack() { borrower_.clear(); }

private:
    int id_;
    string title_;
    string borrower_;
};

class Book : public Item {
public:
    using Item::Item;
    string kind() const override { return "book"; }
    int fee(int days) const override { return days > 14 ? (days - 14) * 500 : 0; }
};

class Dvd : public Item {
public:
    using Item::Item;
    string kind() const override { return "dvd"; }
    int fee(int days) const override {
        int f = days > 3 ? (days - 3) * 1000 : 0;
        return f > 10000 ? 10000 : f;
    }
};

class Magazine : public Item {
public:
    using Item::Item;
    string kind() const override { return "magazine"; }
    int fee(int) const override { return 0; }
    bool canBorrow() const override { return false; }
};

int main() {
    map<int, unique_ptr<Item>> items;
    map<string, int> fees;
    string line;
    while (getline(cin, line)) {
        istringstream in(line);
        string cmd;
        in >> cmd;
        if (cmd == "quit") {
            break;
        } else if (cmd == "add") {
            string kind;
            int id;
            in >> kind >> id;
            string title;
            getline(in, title);
            if (!title.empty() && title[0] == ' ') title.erase(0, 1);
            if (kind != "book" && kind != "dvd" && kind != "magazine") {
                cout << "Unknown kind: " << kind << "\n";
            } else if (items.count(id)) {
                cout << "Item " << id << " already exists\n";
            } else {
                if (kind == "book") items[id] = make_unique<Book>(id, title);
                else if (kind == "dvd") items[id] = make_unique<Dvd>(id, title);
                else items[id] = make_unique<Magazine>(id, title);
                cout << "Added " << kind << " " << id << ": " << title << "\n";
            }
        } else if (cmd == "borrow") {
            int id;
            string who;
            in >> id >> who;
            auto it = items.find(id);
            if (it == items.end()) {
                cout << "No item " << id << "\n";
            } else if (!it->second->canBorrow()) {
                cout << "Magazines cannot be borrowed\n";
            } else if (it->second->borrowed()) {
                cout << "Item " << id << " is already borrowed by " << it->second->borrower() << "\n";
            } else {
                it->second->lend(who);
                cout << who << " borrowed " << id << "\n";
            }
        } else if (cmd == "return") {
            int id, days;
            in >> id >> days;
            auto it = items.find(id);
            if (it == items.end()) {
                cout << "No item " << id << "\n";
            } else if (!it->second->borrowed()) {
                cout << "Item " << id << " was not borrowed\n";
            } else {
                string who = it->second->borrower();
                int f = it->second->fee(days);
                fees[who] += f;
                it->second->giveBack();
                cout << who << " returned " << id << " after " << days << " days, fee UGX " << f << "\n";
            }
        } else if (cmd == "list") {
            if (items.empty()) cout << "No items\n";
            for (const auto &p : items) {
                const Item &x = *p.second;
                cout << x.id() << " " << x.kind() << " \"" << x.title() << "\" - ";
                if (x.borrowed()) cout << "borrowed by " << x.borrower() << "\n";
                else cout << "available\n";
            }
        } else if (cmd == "fees") {
            if (fees.empty()) cout << "No fees yet\n";
            for (const auto &p : fees) cout << p.first << ": " << p.second << "\n";
        } else {
            cout << "Unknown command: " << cmd << "\n";
        }
    }
    return 0;
}
`,
  'se-sacco': String.raw`import json


class Member:
    def __init__(self, name, savings=0, loan=0):
        self.name = name
        self.savings = savings
        self.loan = loan

    def limit(self):
        return 3 * self.savings - self.loan


members = {}


def whole_amount(text):
    if text.isdigit() and int(text) > 0:
        return int(text)
    return None


def join(args):
    name = args[0]
    if name in members:
        print(name + " is already a member")
    else:
        members[name] = Member(name)
        print("Welcome " + name)


def save(args):
    name, text = args[0], args[1]
    if name not in members:
        print("No member " + name)
        return
    amount = whole_amount(text)
    if amount is None:
        print("Amount must be a positive whole number")
        return
    members[name].savings += amount
    print(name + " saved " + str(amount) + ", balance " + str(members[name].savings))


def loan(args):
    name, text = args[0], args[1]
    if name not in members:
        print("No member " + name)
        return
    amount = whole_amount(text)
    if amount is None:
        print("Amount must be a positive whole number")
        return
    m = members[name]
    if amount <= m.limit():
        m.loan += amount
        print("Loan approved: " + str(amount) + " for " + name)
    else:
        print("Loan refused: limit is " + str(max(m.limit(), 0)))


def repay(args):
    name, text = args[0], args[1]
    if name not in members:
        print("No member " + name)
        return
    amount = whole_amount(text)
    if amount is None:
        print("Amount must be a positive whole number")
        return
    m = members[name]
    if m.loan == 0:
        print(name + " has no loan")
    elif amount > m.loan:
        print("Repay at most " + str(m.loan))
    else:
        m.loan -= amount
        print(name + " repaid " + str(amount) + ", owes " + str(m.loan))


def report():
    if not members:
        print("No members")
        return
    for name in sorted(members):
        m = members[name]
        print(name + " savings " + str(m.savings) + " loan " + str(m.loan))


def top():
    if not members:
        print("No members")
        return
    best = None
    for name in sorted(members):
        if best is None or members[name].savings > best.savings:
            best = members[name]
    print("Top saver: " + best.name + " (" + str(best.savings) + ")")


def backup():
    data = [{"name": m.name, "savings": m.savings, "loan": m.loan} for m in members.values()]
    with open("sacco.json", "w") as f:
        json.dump(data, f)
    print("Backed up " + str(len(data)) + " members")


def restore():
    global members
    try:
        with open("sacco.json") as f:
            data = json.load(f)
    except FileNotFoundError:
        print("No backup")
        return
    members = {d["name"]: Member(d["name"], d["savings"], d["loan"]) for d in data}
    print("Restored " + str(len(members)) + " members")


while True:
    try:
        line = input()
    except EOFError:
        break
    parts = line.split()
    if not parts:
        continue
    cmd, args = parts[0], parts[1:]
    if cmd == "quit":
        break
    elif cmd == "join" and len(args) == 1:
        join(args)
    elif cmd == "save" and len(args) == 2:
        save(args)
    elif cmd == "loan" and len(args) == 2:
        loan(args)
    elif cmd == "repay" and len(args) == 2:
        repay(args)
    elif cmd == "report":
        report()
    elif cmd == "top":
        top()
    elif cmd == "backup":
        backup()
    elif cmd == "restore":
        restore()
    else:
        print("Unknown command: " + cmd)
`,
  'se-fees': String.raw`-- Q1
SELECT s.name, COALESCE(SUM(p.amount), 0) AS total_paid
FROM students s LEFT JOIN payments p ON p.student_id = s.id
GROUP BY s.id
ORDER BY s.name;

-- Q2
WITH due AS (SELECT student_id, SUM(amount_due) AS due FROM fees GROUP BY student_id),
     paid AS (SELECT student_id, SUM(amount) AS paid FROM payments GROUP BY student_id)
SELECT s.name, due.due - COALESCE(paid.paid, 0) AS owes
FROM students s
JOIN due ON due.student_id = s.id
LEFT JOIN paid ON paid.student_id = s.id
WHERE due.due - COALESCE(paid.paid, 0) > 0
ORDER BY owes DESC, s.name;

-- Q3
SELECT strftime('%Y-%m', paid_on) AS month, COUNT(*) AS payments, SUM(amount) AS collected
FROM payments
GROUP BY month
ORDER BY month;

-- Q4
WITH due AS (SELECT student_id, SUM(amount_due) AS due FROM fees GROUP BY student_id),
     paid AS (SELECT student_id, SUM(amount) AS paid FROM payments GROUP BY student_id)
SELECT s.class, COUNT(*) AS students, SUM(due.due) AS due, SUM(COALESCE(paid.paid, 0)) AS paid,
       CAST(ROUND(100.0 * SUM(COALESCE(paid.paid, 0)) / SUM(due.due)) AS INTEGER) AS percent_paid
FROM students s
JOIN due ON due.student_id = s.id
LEFT JOIN paid ON paid.student_id = s.id
GROUP BY s.class
ORDER BY s.class;

-- Q5
SELECT name FROM students
WHERE id NOT IN (SELECT student_id FROM payments)
ORDER BY name;

-- Q6
SELECT s.name, p.paid_on, p.amount
FROM students s JOIN payments p ON p.student_id = s.id
WHERE p.paid_on = (SELECT MAX(paid_on) FROM payments WHERE student_id = s.id)
ORDER BY s.name;
`,
  'se-parking': String.raw`import java.util.ArrayList;
import java.util.List;
import java.util.Scanner;

public class Main {
    static abstract class Vehicle {
        private final String plate;

        Vehicle(String plate) {
            this.plate = plate;
        }

        String plate() {
            return plate;
        }

        abstract String kind();

        abstract int fee(int hours);
    }

    static class Car extends Vehicle {
        Car(String plate) {
            super(plate);
        }

        String kind() {
            return "car";
        }

        int fee(int hours) {
            return Math.min(2000 * hours, 12000);
        }
    }

    static class Boda extends Vehicle {
        Boda(String plate) {
            super(plate);
        }

        String kind() {
            return "boda";
        }

        int fee(int hours) {
            return 1000 * Math.max(0, hours - 1);
        }
    }

    static class Truck extends Vehicle {
        Truck(String plate) {
            super(plate);
        }

        String kind() {
            return "truck";
        }

        int fee(int hours) {
            return 3000 + 5000 * hours;
        }
    }

    static final int SLOTS = 4;
    static List<Vehicle> lot = new ArrayList<>();
    static int income = 0;

    static int slotOf(String plate) {
        for (int i = 0; i < SLOTS; i++) {
            if (lot.get(i) != null && lot.get(i).plate().equals(plate)) {
                return i;
            }
        }
        return -1;
    }

    static void enter(String type, String plate) {
        Vehicle v;
        if (type.equals("car")) {
            v = new Car(plate);
        } else if (type.equals("boda")) {
            v = new Boda(plate);
        } else if (type.equals("truck")) {
            v = new Truck(plate);
        } else {
            System.out.println("Unknown vehicle type: " + type);
            return;
        }
        if (slotOf(plate) >= 0) {
            System.out.println(plate + " is already parked");
            return;
        }
        for (int i = 0; i < SLOTS; i++) {
            if (lot.get(i) == null) {
                lot.set(i, v);
                System.out.println(plate + " parked in slot " + (i + 1));
                return;
            }
        }
        System.out.println("Lot is full");
    }

    static void leave(String plate, int hours) {
        int slot = slotOf(plate);
        if (slot < 0) {
            System.out.println(plate + " is not here");
            return;
        }
        if (hours < 1) {
            System.out.println("Hours must be at least 1");
            return;
        }
        int fee = lot.get(slot).fee(hours);
        lot.set(slot, null);
        income += fee;
        System.out.println(plate + " left slot " + (slot + 1) + " after " + hours + " hours, fee UGX " + fee);
    }

    static void status() {
        for (int i = 0; i < SLOTS; i++) {
            Vehicle v = lot.get(i);
            if (v == null) {
                System.out.println((i + 1) + ": free");
            } else {
                System.out.println((i + 1) + ": " + v.plate() + " (" + v.kind() + ")");
            }
        }
    }

    public static void main(String[] args) {
        for (int i = 0; i < SLOTS; i++) {
            lot.add(null);
        }
        Scanner in = new Scanner(System.in);
        while (in.hasNextLine()) {
            String[] w = in.nextLine().trim().split("\\s+");
            String cmd = w[0];
            if (cmd.equals("quit")) {
                break;
            } else if (cmd.equals("enter") && w.length == 3) {
                enter(w[1], w[2]);
            } else if (cmd.equals("leave") && w.length == 3) {
                leave(w[1], Integer.parseInt(w[2]));
            } else if (cmd.equals("status")) {
                status();
            } else if (cmd.equals("income")) {
                System.out.println("Income: UGX " + income);
            } else if (!cmd.isEmpty()) {
                System.out.println("Unknown command: " + cmd);
            }
        }
    }
}
`,
  'wb-orders': String.raw`<?php
$prices = ["sugar" => 4500, "rice" => 3800, "oil" => 7500, "soap" => 1500];
$stock = ["sugar" => 20, "rice" => 35, "oil" => 12, "soap" => 40];
$invoices = [];

function lineText(int $qty, string $item, int $price): string
{
    return $qty . " x " . $item . " = " . ($qty * $price);
}

function placeOrder(string $customer, string $item, string $qtyText): void
{
    global $prices, $stock, $invoices;
    if (!isset($prices[$item])) {
        echo "No such product: $item\n";
        return;
    }
    if (!ctype_digit($qtyText) || (int) $qtyText < 1) {
        echo "Quantity must be a positive whole number\n";
        return;
    }
    $qty = (int) $qtyText;
    if ($qty > $stock[$item]) {
        echo "Only " . $stock[$item] . " left of $item\n";
        return;
    }
    $stock[$item] -= $qty;
    $invoices[$customer][] = ["item" => $item, "qty" => $qty];
    echo "$customer: " . lineText($qty, $item, $prices[$item]) . "\n";
}

function subtotalOf(string $customer): int
{
    global $prices, $invoices;
    $sum = 0;
    foreach ($invoices[$customer] as $line) {
        $sum += $line["qty"] * $prices[$line["item"]];
    }
    return $sum;
}

function totalOf(string $customer): int
{
    $subtotal = subtotalOf($customer);
    $discount = $subtotal >= 50000 ? intdiv($subtotal, 10) : 0;
    $vat = (int) round(($subtotal - $discount) * 18 / 100);
    return $subtotal - $discount + $vat;
}

function invoice(string $customer): void
{
    global $prices, $invoices;
    if (!isset($invoices[$customer])) {
        echo "No orders for $customer\n";
        return;
    }
    foreach ($invoices[$customer] as $line) {
        echo lineText($line["qty"], $line["item"], $prices[$line["item"]]) . "\n";
    }
    $subtotal = subtotalOf($customer);
    $discount = $subtotal >= 50000 ? intdiv($subtotal, 10) : 0;
    $vat = (int) round(($subtotal - $discount) * 18 / 100);
    echo "Subtotal: $subtotal\n";
    echo "Discount: $discount\n";
    echo "VAT 18%: $vat\n";
    echo "Total: " . ($subtotal - $discount + $vat) . "\n";
}

while (($line = fgets(STDIN)) !== false) {
    $w = preg_split('/\s+/', trim($line), -1, PREG_SPLIT_NO_EMPTY);
    if (count($w) === 0) {
        continue;
    }
    $cmd = $w[0];
    if ($cmd === "quit") {
        break;
    } elseif ($cmd === "order" && count($w) === 4) {
        placeOrder($w[1], $w[2], $w[3]);
    } elseif ($cmd === "invoice" && count($w) === 2) {
        invoice($w[1]);
    } elseif ($cmd === "stock") {
        ksort($stock);
        foreach ($stock as $item => $n) {
            echo "$item: $n\n";
        }
    } elseif ($cmd === "export") {
        $totals = [];
        foreach (array_keys($invoices) as $customer) {
            $totals[$customer] = totalOf($customer);
        }
        echo json_encode((object) $totals) . "\n";
    } else {
        echo "Unknown command: $cmd\n";
    }
}
`,
  'wb-shop': String.raw`-- Q1
SELECT p.name, SUM(oi.qty) AS units, SUM(oi.qty * p.price) AS revenue
FROM order_items oi JOIN products p ON p.id = oi.product_id
GROUP BY p.id
ORDER BY revenue DESC, p.name;

-- Q2
SELECT c.name, COUNT(*) AS orders
FROM customers c JOIN orders o ON o.customer_id = c.id
GROUP BY c.id
HAVING COUNT(*) > 1
ORDER BY orders DESC, c.name;

-- Q3
SELECT strftime('%Y-%m', o.ordered_on) AS month, SUM(oi.qty * p.price) AS revenue
FROM orders o
JOIN order_items oi ON oi.order_id = o.id
JOIN products p ON p.id = oi.product_id
GROUP BY month
ORDER BY month;

-- Q4
SELECT name FROM products
WHERE id NOT IN (SELECT product_id FROM order_items)
ORDER BY name;

-- Q5
SELECT o.id AS order_id, c.name, SUM(oi.qty * p.price) AS total
FROM orders o
JOIN customers c ON c.id = o.customer_id
JOIN order_items oi ON oi.order_id = o.id
JOIN products p ON p.id = oi.product_id
GROUP BY o.id
HAVING total >= 20000
ORDER BY total DESC, o.id;

-- Q6
WITH spent AS (
  SELECT c.city, c.name, SUM(oi.qty * p.price) AS spent
  FROM customers c
  JOIN orders o ON o.customer_id = c.id
  JOIN order_items oi ON oi.order_id = o.id
  JOIN products p ON p.id = oi.product_id
  GROUP BY c.id
), ranked AS (
  SELECT city, name, spent, ROW_NUMBER() OVER (PARTITION BY city ORDER BY spent DESC) AS rn FROM spent
)
SELECT city, name, spent FROM ranked WHERE rn = 1 ORDER BY city;
`,
  'wb-budget': {
    html: String.raw`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Student budget</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <header class="top-bar">
    <h1>Student budget</h1>
  </header>
  <main>
    <form id="add-form">
      <label for="name">Expense</label>
      <input id="name" type="text">
      <label for="amount">Amount (UGX)</label>
      <input id="amount" type="number">
      <button type="submit">Add</button>
    </form>
    <p id="message" role="status"></p>
    <ul id="expenses"></ul>
    <p>Total spent: <strong id="total">0</strong></p>
    <button id="clear" type="button">Clear all</button>
  </main>
  <script src="script.js"></script>
</body>
</html>
`,
    css: String.raw`* { box-sizing: border-box; }
body { margin: 0; font-family: system-ui, sans-serif; background: #f6f3ea; color: #1c1b18; }
.top-bar { background: #0b6b4f; color: #fff; padding: 12px 16px; }
h1 { margin: 0; font-size: 1.4rem; }
main { padding: 16px; max-width: 520px; margin: 0 auto; }
form { display: grid; gap: 8px; }
input, button { font-size: 1rem; padding: 10px; }
button { background: #0b6b4f; color: #fff; border: 0; border-radius: 6px; }
button:focus-visible, input:focus-visible { outline: 3px solid #f5a623; outline-offset: 2px; }
#message { color: #b3261e; min-height: 1.4em; }
ul { list-style: none; padding: 0; }
li { display: flex; justify-content: space-between; align-items: center; padding: 8px; margin-bottom: 6px; background: #fff; border-radius: 6px; }
li.top { background: #fff3cd; border-left: 6px solid #f5a623; font-weight: 700; }
.remove { background: #b3261e; padding: 6px 10px; }
@media (min-width: 600px) {
  form { grid-template-columns: 1fr 1fr auto; align-items: end; }
}
`,
    js: String.raw`const form = document.querySelector("#add-form");
const nameInput = document.querySelector("#name");
const amountInput = document.querySelector("#amount");
const message = document.querySelector("#message");
const list = document.querySelector("#expenses");
const totalBox = document.querySelector("#total");
const clearBtn = document.querySelector("#clear");

let expenses = JSON.parse(localStorage.getItem("expenses") || "[]");

const money = (n) => n.toLocaleString("en-US");

function save() {
  localStorage.setItem("expenses", JSON.stringify(expenses));
}

function render() {
  list.innerHTML = "";
  const biggest = Math.max(0, ...expenses.map((e) => e.amount));
  expenses.forEach((e, i) => {
    const li = document.createElement("li");
    if (e.amount === biggest) {
      li.classList.add("top");
    }
    const text = document.createElement("span");
    text.textContent = e.name + ": " + money(e.amount);
    const remove = document.createElement("button");
    remove.className = "remove";
    remove.type = "button";
    remove.textContent = "Remove";
    remove.setAttribute("aria-label", "Remove " + e.name);
    remove.addEventListener("click", () => {
      expenses.splice(i, 1);
      save();
      render();
    });
    li.append(text, remove);
    list.append(li);
  });
  totalBox.textContent = money(expenses.reduce((sum, e) => sum + e.amount, 0));
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const name = nameInput.value.trim();
  const amount = Number(amountInput.value);
  if (!name) {
    message.textContent = "Please type the name of the expense.";
    return;
  }
  if (!(amount > 0)) {
    message.textContent = "Please type an amount above 0.";
    return;
  }
  expenses.push({ name, amount });
  save();
  message.textContent = "";
  form.reset();
  render();
});

clearBtn.addEventListener("click", () => {
  expenses = [];
  save();
  render();
});

render();
`,
  },
};

// Reference solutions for the path-exam projects (src/content/path-exams.js). Each must pass every checkpoint of its project;
// the untouched starter must not.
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
};

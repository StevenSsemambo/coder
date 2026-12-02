// Path exams: the final projects of a career path. Each project is marked offline by hidden tests (see src/lib/exams.js for
// the pass mark). A project is shaped like an exercise (prompt, starter, tests, hints) but its score is the share of
// checkpoints (tests) passed, and there is no "show a solution": the learner has to build it.
// SQL projects hold six questions in one file; a test with a `section` runs only that question's part (see sectionOf in exams.js).
// The web project (checks instead of tests) is in path-exams-web.js. Reference solutions are in tests/solutions-exams.mjs.
import { budgetProject } from './path-exams-web.js';

const intro =
  "Three real programs, built from a blank skeleton. Each one is marked by checkpoints. Reach 70% on average, and at least 50% on every project, to earn your certificate. You can try as often as you like, and your best score for each project counts.";

export const EXAMS = {
  'systems-programmer': {
    pathId: 'systems-programmer',
    title: 'Systems programmer: path exam',
    intro,
    projects: [
      {
        id: "sp-marks",
        language: "cx",
        title: "Project 1: The marks register",
        summary: "Structs, arrays, sorting and a saved text file (C)",
        prompt: "Build a **marks register** for a class of up to 20 students. The program reads commands, one word at a time, until it reads `quit`.\n\n`add NAME M1 M2 M3` stores a student with three marks (0 to 100). If any mark is outside 0 to 100, print `Invalid marks for NAME` and store nothing. Otherwise print `Added NAME`.\n\n`report` prints one line per student, in the order they were added: `NAME AVERAGE GRADE`. The average is the three marks added up and divided by 3 (whole-number division). Grades: A from 80, B from 70, C from 60, D from 50, otherwise F. With nobody stored, print `No students`.\n\n`rank` prints the students from the highest average to the lowest: `1. NAME AVERAGE`, `2. NAME AVERAGE` and so on. Students with the same average stay in the order they were added. With nobody stored, print `No students`.\n\n`save` writes every student to the file `marks.txt`, one line `NAME M1 M2 M3` each, and prints `Saved N students`. `load` replaces the students in memory with the ones in `marks.txt` and prints `Loaded N students`. If the file does not exist, print `No saved file` and change nothing.\n\nAny other word prints `Unknown command: WORD`.",
        starter: String.raw`#include <stdio.h>
#include <string.h>

#define MAX 20

typedef struct {
    char name[20];
    int marks[3];
} Student;

Student reg[MAX];
int count = 0;

// Write your functions here: add, report, rank, save, load.

int main() {
    char cmd[20];
    while (scanf("%s", cmd) == 1) {
        if (strcmp(cmd, "quit") == 0) {
            break;
        }
        // Handle the other commands here.
    }
    return 0;
}
`,
        usesInput: true,
        sampleInput: "add Amina 80 75 70\nadd Brian 55 60 49\nreport\nquit\n",
        tests: [
        { name: "Adds students and prints the report", input: "add Amina 80 75 70\nadd Brian 55 60 49\nreport\nquit\n", expected: "Added Amina\nAdded Brian\nAmina 75 B\nBrian 54 D" },
        { name: "Grade boundaries", hidden: true, input: "add Ann 80 80 80\nadd Ben 79 79 79\nadd Cyn 70 70 70\nadd Dee 69 69 69\nadd Eli 60 60 60\nadd Fay 59 59 59\nadd Gus 50 50 50\nadd Hal 49 49 49\nadd Ivy 100 100 99\nreport\nquit\n", expected: "Added Ann\nAdded Ben\nAdded Cyn\nAdded Dee\nAdded Eli\nAdded Fay\nAdded Gus\nAdded Hal\nAdded Ivy\nAnn 80 A\nBen 79 B\nCyn 70 B\nDee 69 C\nEli 60 C\nFay 59 D\nGus 50 D\nHal 49 F\nIvy 99 A" },
        { name: "Refuses bad marks and unknown commands", input: "add Zed 101 50 50\nadd Zed 50 -1 50\nadd Zed 0 0 100\ndance\nreport\nquit\n", expected: "Invalid marks for Zed\nInvalid marks for Zed\nAdded Zed\nUnknown command: dance\nZed 33 F" },
        { name: "Ranks the best average first", input: "add Amina 70 70 70\nadd Brian 90 90 90\nadd Cate 70 70 70\nadd Dan 85 80 90\nrank\nquit\n", expected: "Added Amina\nAdded Brian\nAdded Cate\nAdded Dan\n1. Brian 90\n2. Dan 85\n3. Amina 70\n4. Cate 70" },
        { name: "Saves to a file and loads it back", hidden: true, input: "add Amina 80 75 70\nadd Brian 55 60 49\nsave\nadd Cate 90 90 90\nreport\nload\nreport\nquit\n", expected: "Added Amina\nAdded Brian\nSaved 2 students\nAdded Cate\nAmina 75 B\nBrian 54 D\nCate 90 A\nLoaded 2 students\nAmina 75 B\nBrian 54 D" },
        { name: "Empty register and missing file", hidden: true, input: "report\nrank\nload\nsave\nload\nreport\nquit\n", expected: "No students\nNo students\nNo saved file\nSaved 0 students\nLoaded 0 students\nNo students" },
      ],
        hints: [
          "Write one function per command (`addStudent`, `report`, `rank`, `save`, `load`) and call them from the `if / else if` chain in `main`. Get `add` and `report` working first, then the others one by one.",
          "For `rank`, do not move the students themselves. Fill an array `order[]` with 0, 1, 2... and sort those **indexes** with insertion sort, moving an index to the left only while the one before it has a **smaller** average. Equal averages then keep the order they were added in.",
          "For `load`: `fopen(\"marks.txt\", \"r\")` gives `NULL` when there is no file, so check that first. Then set `count = 0` and read with `while (fscanf(fp, \"%s %d %d %d\", name, &a, &b, &c) == 4)`. Do not forget `fclose(fp)`."
],
      },
      {
        id: "sp-queue",
        language: "cx",
        title: "Project 2: The clinic queue",
        summary: "A linked list with malloc and free, built from scratch (C)",
        prompt: "A clinic gives every customer a **ticket** and keeps the waiting line as a **linked list**: one node per customer, made with `malloc` and released with `free`. The program reads commands until `quit`.\n\n`join NAME PRIORITY`: priority 1 is urgent, 2 is normal. Any other priority prints `Priority must be 1 or 2` and gives no ticket. Otherwise the customer gets the next ticket number (1, 2, 3...) and the program prints `Ticket N for NAME`. An urgent customer stands **behind the other urgent customers but in front of every normal customer**. A normal customer goes to the **back** of the line.\n\n`serve` removes the customer at the front and prints `Serving ticket N: NAME`, or `Nobody is waiting`.\n\n`leave N` removes the customer with ticket N from anywhere in the line and prints `Ticket N left`, or `No such ticket`.\n\n`list` prints the line from front to back, like `1:Amina -> 2:Brian` (ticket, colon, name), or `(empty)`.\n\n`count` prints `Urgent: U, Normal: V`.\n\n`quit` frees every customer still waiting, prints `Nodes freed: K` (K is how many nodes it freed) and ends the program.\n\nAny other word prints `Unknown command: WORD`.",
        starter: String.raw`#include <stdio.h>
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

// Write your functions here: join, serve, leave, list, count.

int main() {
    char cmd[20];
    while (scanf("%s", cmd) == 1) {
        if (strcmp(cmd, "quit") == 0) {
            // Free every node and print "Nodes freed: K" here.
            return 0;
        }
        // Handle the other commands here.
    }
    return 0;
}
`,
        usesInput: true,
        sampleInput: "join Amina 2\njoin Brian 2\nlist\ncount\nquit\n",
        tests: [
        { name: "Tickets and the waiting list", input: "join Amina 2\njoin Brian 2\nlist\ncount\nquit\n", expected: "Ticket 1 for Amina\nTicket 2 for Brian\n1:Amina -> 2:Brian\nUrgent: 0, Normal: 2\nNodes freed: 2" },
        { name: "Urgent customers go first", input: "join Amina 2\njoin Brian 2\njoin Cate 1\njoin Dan 1\njoin Eve 3\nlist\ncount\nquit\n", expected: "Ticket 1 for Amina\nTicket 2 for Brian\nTicket 3 for Cate\nTicket 4 for Dan\nPriority must be 1 or 2\n3:Cate -> 4:Dan -> 1:Amina -> 2:Brian\nUrgent: 2, Normal: 2\nNodes freed: 4" },
        { name: "Serving the front of the line", hidden: true, input: "serve\njoin Amina 2\njoin Brian 1\nserve\nserve\nserve\njoin Cate 2\nlist\nquit\n", expected: "Nobody is waiting\nTicket 1 for Amina\nTicket 2 for Brian\nServing ticket 2: Brian\nServing ticket 1: Amina\nNobody is waiting\nTicket 3 for Cate\n3:Cate\nNodes freed: 1" },
        { name: "Leaving from anywhere in the line", hidden: true, input: "join Amina 2\njoin Brian 2\njoin Cate 2\njoin Dan 2\nleave 1\nleave 4\nleave 9\nlist\nleave 2\nleave 3\nleave 3\nlist\nquit\n", expected: "Ticket 1 for Amina\nTicket 2 for Brian\nTicket 3 for Cate\nTicket 4 for Dan\nTicket 1 left\nTicket 4 left\nNo such ticket\n2:Brian -> 3:Cate\nTicket 2 left\nTicket 3 left\nNo such ticket\n(empty)\nNodes freed: 0" },
        { name: "Every node is freed at quit", hidden: true, input: "join Amina 1\njoin Brian 2\njoin Cate 2\njoin Dan 1\njoin Eve 2\nserve\ncount\nquit\n", expected: "Ticket 1 for Amina\nTicket 2 for Brian\nTicket 3 for Cate\nTicket 4 for Dan\nTicket 5 for Eve\nServing ticket 1: Amina\nUrgent: 1, Normal: 3\nNodes freed: 4" },
        { name: "Nothing left to free", hidden: true, input: "join Amina 2\nserve\nquit\n", expected: "Ticket 1 for Amina\nServing ticket 1: Amina\nNodes freed: 0" },
      ],
        hints: [
          "Keep a pointer `head` to the first node and a counter `nextTicket`. Write `join`, `serve`, `leave`, `list` and `count` as separate functions. Do `join` (at the back) and `list` first, so you can see what is going on.",
          "To insert an urgent customer: if the line is empty or the first customer is normal, the new node becomes the new `head`. Otherwise walk with `cur` while `cur->next` exists and is urgent, then link the new node in after `cur`.",
          "To remove ticket N from the middle, walk until `cur->next->ticket == N`, remember `gone = cur->next`, set `cur->next = gone->next`, then `free(gone)`. The head is a special case: move `head` first. At `quit`, save `next = head->next` **before** you `free(head)`."
],
      },
      {
        id: "sp-library",
        language: "cppfull",
        title: "Project 3: The library desk",
        summary: "Classes, inheritance, virtual functions and the standard library (C++)",
        prompt: "The campus library lends **books**, **DVDs** and **magazines**. Design the program with a base class `Item` and one class for each kind, and make the late **fee** a virtual function, so every kind works out its own fee. The program reads commands line by line until `quit`.\n\n`add KIND ID TITLE`: KIND is `book`, `dvd` or `magazine`, ID is a whole number, and TITLE is the rest of the line (it can have spaces). Print `Added KIND ID: TITLE`. An unknown kind prints `Unknown kind: KIND`. An ID that is already used prints `Item ID already exists`.\n\n`borrow ID MEMBER`: print `MEMBER borrowed ID`. An unknown ID prints `No item ID`. A magazine prints `Magazines cannot be borrowed`. An item that is already out prints `Item ID is already borrowed by NAME`.\n\n`return ID DAYS`: the item comes back after DAYS days. Print `MEMBER returned ID after DAYS days, fee UGX F`. A **book** is free for 14 days, then 500 for each extra day. A **DVD** is free for 3 days, then 1000 for each extra day, and never more than 10000. An item that is not out prints `Item ID was not borrowed`. An unknown ID prints `No item ID`.\n\n`list` prints the items in ID order, as `ID KIND \"TITLE\" - available` or `ID KIND \"TITLE\" - borrowed by NAME`, or `No items` when there are none.\n\n`fees` prints every member who has returned something, in alphabetical order, as `NAME: TOTAL` (the total of their fees, which can be 0), or `No fees yet`.\n\nAny other word prints `Unknown command: WORD`.",
        starter: String.raw`#include <iostream>
#include <map>
#include <memory>
#include <sstream>
#include <string>

using namespace std;

// Write your classes here: Item (the base class), Book, Dvd and Magazine.

int main() {
    string line;
    while (getline(cin, line)) {
        istringstream in(line);
        string cmd;
        in >> cmd;
        if (cmd == "quit") {
            break;
        }
        // Handle the other commands here.
    }
    return 0;
}
`,
        usesInput: true,
        sampleInput: "add book 101 Things Fall Apart\nadd dvd 205 Queen of Katwe\nadd magazine 300 New Vision Weekly\nlist\nquit\n",
        tests: [
        { name: "Adds items and lists them", input: "add book 101 Things Fall Apart\nadd dvd 205 Queen of Katwe\nadd magazine 300 New Vision Weekly\nlist\nquit\n", expected: "Added book 101: Things Fall Apart\nAdded dvd 205: Queen of Katwe\nAdded magazine 300: New Vision Weekly\n101 book \"Things Fall Apart\" - available\n205 dvd \"Queen of Katwe\" - available\n300 magazine \"New Vision Weekly\" - available" },
        { name: "Borrowing rules", input: "add book 1 A Good Book\nadd magazine 2 A Magazine\nborrow 1 Amina\nborrow 1 Brian\nborrow 2 Amina\nborrow 7 Amina\nlist\nquit\n", expected: "Added book 1: A Good Book\nAdded magazine 2: A Magazine\nAmina borrowed 1\nItem 1 is already borrowed by Amina\nMagazines cannot be borrowed\nNo item 7\n1 book \"A Good Book\" - borrowed by Amina\n2 magazine \"A Magazine\" - available" },
        { name: "Fees depend on the kind of item", hidden: true, input: "add book 1 Alpha\nadd dvd 2 Beta\nborrow 1 Amina\nreturn 1 14\nborrow 1 Amina\nreturn 1 20\nborrow 2 Brian\nreturn 2 3\nborrow 2 Brian\nreturn 2 5\nborrow 2 Brian\nreturn 2 40\nquit\n", expected: "Added book 1: Alpha\nAdded dvd 2: Beta\nAmina borrowed 1\nAmina returned 1 after 14 days, fee UGX 0\nAmina borrowed 1\nAmina returned 1 after 20 days, fee UGX 3000\nBrian borrowed 2\nBrian returned 2 after 3 days, fee UGX 0\nBrian borrowed 2\nBrian returned 2 after 5 days, fee UGX 2000\nBrian borrowed 2\nBrian returned 2 after 40 days, fee UGX 10000" },
        { name: "Fees add up for each member", hidden: true, input: "add book 1 Alpha\nadd book 2 Beta\nadd dvd 3 Gamma\nborrow 1 Cate\nreturn 1 20\nborrow 2 Amina\nreturn 2 10\nborrow 3 Brian\nreturn 3 6\nborrow 2 Cate\nreturn 2 16\nfees\nquit\n", expected: "Added book 1: Alpha\nAdded book 2: Beta\nAdded dvd 3: Gamma\nCate borrowed 1\nCate returned 1 after 20 days, fee UGX 3000\nAmina borrowed 2\nAmina returned 2 after 10 days, fee UGX 0\nBrian borrowed 3\nBrian returned 3 after 6 days, fee UGX 3000\nCate borrowed 2\nCate returned 2 after 16 days, fee UGX 1000\nAmina: 0\nBrian: 3000\nCate: 4000" },
        { name: "Mistakes are reported, not crashes", input: "add game 1 Chess\nadd book 1 First\nadd book 1 Second\nreturn 1 5\nreturn 99 5\nborrow 99 Amina\nblah\nlist\nquit\n", expected: "Unknown kind: game\nAdded book 1: First\nItem 1 already exists\nItem 1 was not borrowed\nNo item 99\nNo item 99\nUnknown command: blah\n1 book \"First\" - available" },
        { name: "An empty library", hidden: true, input: "list\nfees\nquit\n", expected: "No items\nNo fees yet" },
      ],
        hints: [
          "Put what every item shares (id, title, who has it now) in `Item`, and declare `virtual int fee(int days) const = 0;`. `Book` and `Dvd` override it with their own rule, and `Magazine` returns 0. Give `Item` a virtual destructor.",
          "Keep the items in a `map<int, unique_ptr<Item>>`: a map is already sorted by ID, so `list` just walks it. Keep the totals in a `map<string, int>` and add to `fees[who]` on **every** return (even a fee of 0), so `fees` lists members alphabetically.",
          "To read a title with spaces, use `getline(in, title)` after reading the kind and id, then remove the leading space. Build objects with `make_unique<Book>(id, title)`. The program is built without exceptions, so test with `items.find(id)` or `items.count(id)` and never use `at()`."
],
      },
    ],
  },
  'software-engineer': {
    pathId: 'software-engineer',
    title: 'Software engineer: path exam',
    intro,
    projects: [
      {
        id: "se-sacco",
        language: "python",
        title: "Project 1: The savings group (SACCO)",
        summary: "Classes, dictionaries, input checking and a saved JSON file (Python)",
        prompt: "Build a **savings group manager**, the kind a village SACCO uses. The program reads one command per line until `quit` (blank lines are ignored).\n\n`join NAME` adds a member and prints `Welcome NAME`. If the name is taken, print `NAME is already a member`.\n\nFor `save`, `loan` and `repay` the amount must be a positive whole number, otherwise print `Amount must be a positive whole number`. An unknown member prints `No member NAME` (this is checked first).\n\n`save NAME AMOUNT` adds to the member's savings and prints `NAME saved AMOUNT, balance BALANCE`.\n\n`loan NAME AMOUNT`: a member may borrow up to **3 times their savings, minus the loan they still owe**. If the amount is within that limit, print `Loan approved: AMOUNT for NAME`. Otherwise print `Loan refused: limit is LIMIT` (never below 0).\n\n`repay NAME AMOUNT`: a member with no loan prints `NAME has no loan`. Repaying more than they owe prints `Repay at most OWED`. Otherwise print `NAME repaid AMOUNT, owes REMAINING`.\n\n`report` prints one line per member, in alphabetical order: `NAME savings S loan L`, or `No members`.\n\n`top` prints `Top saver: NAME (SAVINGS)`. If members tie, the one first in the alphabet wins. With no members print `No members`.\n\n`backup` writes all members to the file `sacco.json` (use the `json` module) and prints `Backed up N members`. `restore` replaces the members with the ones in the file and prints `Restored N members`, or `No backup` when there is no file.\n\nAny other command prints `Unknown command: WORD`. Design it with a `Member` class, a dictionary and one function per command.",
        starter: String.raw`import json


class Member:
    # Write the Member class here (name, savings, loan).
    pass


members = {}

# Write one function per command here: join, save, loan, repay, report, top, backup, restore.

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
    # Handle the other commands here.
`,
        usesInput: true,
        sampleInput: "join Amina\njoin Brian\njoin Amina\nsave Amina 50000\nsave Zed 1000\nsave Brian 0\nsave Brian abc\nsave Brian 20000\nreport\nquit\n",
        tests: [
        { name: "Joining and saving", input: "join Amina\njoin Brian\njoin Amina\nsave Amina 50000\nsave Zed 1000\nsave Brian 0\nsave Brian abc\nsave Brian 20000\nreport\nquit\n", expected: "Welcome Amina\nWelcome Brian\nAmina is already a member\nAmina saved 50000, balance 50000\nNo member Zed\nAmount must be a positive whole number\nAmount must be a positive whole number\nBrian saved 20000, balance 20000\nAmina savings 50000 loan 0\nBrian savings 20000 loan 0" },
        { name: "Loans are limited by savings", input: "join Amina\nsave Amina 10000\nloan Amina 30000\nloan Amina 1\nsave Amina 5000\nloan Amina 10000\nloan Zed 5\nloan Amina -5\nreport\nquit\n", expected: "Welcome Amina\nAmina saved 10000, balance 10000\nLoan approved: 30000 for Amina\nLoan refused: limit is 0\nAmina saved 5000, balance 15000\nLoan approved: 10000 for Amina\nNo member Zed\nAmount must be a positive whole number\nAmina savings 15000 loan 40000" },
        { name: "Repaying a loan", hidden: true, input: "join Cate\nsave Cate 20000\nrepay Cate 100\nloan Cate 50000\nrepay Cate 60000\nrepay Cate 20000\nrepay Cate 30000\nrepay Cate 1\nreport\nquit\n", expected: "Welcome Cate\nCate saved 20000, balance 20000\nCate has no loan\nLoan approved: 50000 for Cate\nRepay at most 50000\nCate repaid 20000, owes 30000\nCate repaid 30000, owes 0\nCate has no loan\nCate savings 20000 loan 0" },
        { name: "Report order and the top saver", hidden: true, input: "join Zed\njoin Amina\njoin Moses\nsave Zed 70000\nsave Amina 70000\nsave Moses 10000\ntop\nreport\nquit\n", expected: "Welcome Zed\nWelcome Amina\nWelcome Moses\nZed saved 70000, balance 70000\nAmina saved 70000, balance 70000\nMoses saved 10000, balance 10000\nTop saver: Amina (70000)\nAmina savings 70000 loan 0\nMoses savings 10000 loan 0\nZed savings 70000 loan 0" },
        { name: "Backup and restore", hidden: true, input: "restore\njoin Amina\nsave Amina 5000\nloan Amina 10000\njoin Brian\nbackup\nsave Brian 100\nrestore\nreport\nquit\n", expected: "No backup\nWelcome Amina\nAmina saved 5000, balance 5000\nLoan approved: 10000 for Amina\nWelcome Brian\nBacked up 2 members\nBrian saved 100, balance 100\nRestored 2 members\nAmina savings 5000 loan 10000\nBrian savings 0 loan 0" },
        { name: "An empty SACCO and unknown commands", hidden: true, input: "report\ntop\ndance\n\nloan Amina 5\nquit\n", expected: "No members\nNo members\nUnknown command: dance\nNo member Amina" },
      ],
        hints: [
          "Give `Member` an `__init__(self, name, savings=0, loan=0)` and a small method `limit(self)` that returns `3 * self.savings - self.loan`. Keep all members in one dictionary: `members[name] = Member(name)`.",
          "Check things in the order of the brief: unknown member first, then the amount. `text.isdigit()` is False for `-5` and `abc`, so `text.isdigit() and int(text) > 0` is a safe test. Print `max(limit, 0)` when a loan is refused.",
          "For `backup`, turn the members into a list of dictionaries and `json.dump` it to a file opened with `open(\"sacco.json\", \"w\")`. For `restore`, `open(\"sacco.json\")` raises `FileNotFoundError` when there is no file: catch it with `try / except`. Use `sorted(members)` for `report` and `top`."
],
      },
      {
        id: "se-fees",
        language: "sql",
        title: "Project 2: The school fees office",
        summary: "Joins, grouping, subqueries and totals that do not double count (SQL)",
        prompt: "The school bursar keeps three tables: `students` (`id`, `name`, `class`), `fees` (`student_id`, `term`, `amount_due`: one row per student per term) and `payments` (`id`, `student_id`, `paid_on`, `amount`). Answer six questions. Write each answer under its `-- Q1` to `-- Q6` line and **do not delete those comment lines**: each question is checked on its own.\n\n**Q1** Each student's total paid: `name`, `total_paid`. A student who has paid nothing shows 0. Order by `name`.\n\n**Q2** Who still owes fees: `name`, `owes` (everything due minus everything paid), only students who owe more than 0. Biggest debt first, then by `name`.\n\n**Q3** Payments each month: `month` (like `2026-02`), `payments` (how many) and `collected` (their total). Order by `month`.\n\n**Q4** Collection by class: `class`, `students` (how many), `due` (total due), `paid` (total paid) and `percent_paid` (paid divided by due, times 100, rounded to a whole number). Order by `class`. Careful: joining `fees` and `payments` directly counts rows more than once.\n\n**Q5** Students who have never paid anything: `name`, ordered by `name`.\n\n**Q6** The latest payment of each student who has paid: `name`, `paid_on`, `amount`. Order by `name`.",
        starter: String.raw`-- Q1: name, total_paid (0 if nothing paid), ordered by name


-- Q2: name, owes (due minus paid), only owes > 0, biggest first then name


-- Q3: month, payments, collected, ordered by month


-- Q4: class, students, due, paid, percent_paid (whole number), ordered by class


-- Q5: name of students with no payments, ordered by name


-- Q6: name, paid_on, amount of each student's latest payment, ordered by name
`,
        usesInput: true,
        sampleInput: "CREATE TABLE students (id INTEGER PRIMARY KEY, name TEXT, class TEXT);\nINSERT INTO students VALUES\n  (1, 'Amina', 'S1'),\n  (2, 'Brian', 'S1'),\n  (3, 'Cate', 'S2'),\n  (4, 'Dan', 'S2'),\n  (5, 'Eve', 'S3'),\n  (6, 'Fred', 'S3');\n\nCREATE TABLE fees (student_id INTEGER, term TEXT, amount_due INTEGER);\nINSERT INTO fees VALUES\n  (1, 'T1', 150000),\n  (1, 'T2', 150000),\n  (2, 'T1', 150000),\n  (2, 'T2', 150000),\n  (3, 'T1', 180000),\n  (3, 'T2', 180000),\n  (4, 'T1', 180000),\n  (4, 'T2', 180000),\n  (5, 'T1', 220000),\n  (5, 'T2', 220000),\n  (6, 'T1', 220000),\n  (6, 'T2', 220000);\n\nCREATE TABLE payments (id INTEGER PRIMARY KEY, student_id INTEGER, paid_on TEXT, amount INTEGER);\nINSERT INTO payments VALUES\n  (1, 1, '2026-02-03', 150000),\n  (2, 1, '2026-05-10', 100000),\n  (3, 2, '2026-02-15', 150000),\n  (4, 3, '2026-02-20', 180000),\n  (5, 3, '2026-06-01', 180000),\n  (6, 4, '2026-03-05', 100000),\n  (7, 5, '2026-03-12', 220000),\n  (8, 5, '2026-05-20', 100000);",
        tests: [
        { name: "Each student's total paid", section: "Q1", input: "CREATE TABLE students (id INTEGER PRIMARY KEY, name TEXT, class TEXT);\nINSERT INTO students VALUES\n  (1, 'Amina', 'S1'),\n  (2, 'Brian', 'S1'),\n  (3, 'Cate', 'S2'),\n  (4, 'Dan', 'S2'),\n  (5, 'Eve', 'S3'),\n  (6, 'Fred', 'S3');\n\nCREATE TABLE fees (student_id INTEGER, term TEXT, amount_due INTEGER);\nINSERT INTO fees VALUES\n  (1, 'T1', 150000),\n  (1, 'T2', 150000),\n  (2, 'T1', 150000),\n  (2, 'T2', 150000),\n  (3, 'T1', 180000),\n  (3, 'T2', 180000),\n  (4, 'T1', 180000),\n  (4, 'T2', 180000),\n  (5, 'T1', 220000),\n  (5, 'T2', 220000),\n  (6, 'T1', 220000),\n  (6, 'T2', 220000);\n\nCREATE TABLE payments (id INTEGER PRIMARY KEY, student_id INTEGER, paid_on TEXT, amount INTEGER);\nINSERT INTO payments VALUES\n  (1, 1, '2026-02-03', 150000),\n  (2, 1, '2026-05-10', 100000),\n  (3, 2, '2026-02-15', 150000),\n  (4, 3, '2026-02-20', 180000),\n  (5, 3, '2026-06-01', 180000),\n  (6, 4, '2026-03-05', 100000),\n  (7, 5, '2026-03-12', 220000),\n  (8, 5, '2026-05-20', 100000);", expected: "name  | total_paid\n------+-----------\nAmina | 250000\nBrian | 150000\nCate  | 360000\nDan   | 100000\nEve   | 320000\nFred  | 0" },
        { name: "Who still owes fees", section: "Q2", input: "CREATE TABLE students (id INTEGER PRIMARY KEY, name TEXT, class TEXT);\nINSERT INTO students VALUES\n  (1, 'Amina', 'S1'),\n  (2, 'Brian', 'S1'),\n  (3, 'Cate', 'S2'),\n  (4, 'Dan', 'S2'),\n  (5, 'Eve', 'S3'),\n  (6, 'Fred', 'S3');\n\nCREATE TABLE fees (student_id INTEGER, term TEXT, amount_due INTEGER);\nINSERT INTO fees VALUES\n  (1, 'T1', 150000),\n  (1, 'T2', 150000),\n  (2, 'T1', 150000),\n  (2, 'T2', 150000),\n  (3, 'T1', 180000),\n  (3, 'T2', 180000),\n  (4, 'T1', 180000),\n  (4, 'T2', 180000),\n  (5, 'T1', 220000),\n  (5, 'T2', 220000),\n  (6, 'T1', 220000),\n  (6, 'T2', 220000);\n\nCREATE TABLE payments (id INTEGER PRIMARY KEY, student_id INTEGER, paid_on TEXT, amount INTEGER);\nINSERT INTO payments VALUES\n  (1, 1, '2026-02-03', 150000),\n  (2, 1, '2026-05-10', 100000),\n  (3, 2, '2026-02-15', 150000),\n  (4, 3, '2026-02-20', 180000),\n  (5, 3, '2026-06-01', 180000),\n  (6, 4, '2026-03-05', 100000),\n  (7, 5, '2026-03-12', 220000),\n  (8, 5, '2026-05-20', 100000);", expected: "name  | owes\n------+-------\nFred  | 440000\nDan   | 260000\nBrian | 150000\nEve   | 120000\nAmina | 50000" },
        { name: "Payments each month", section: "Q3", input: "CREATE TABLE students (id INTEGER PRIMARY KEY, name TEXT, class TEXT);\nINSERT INTO students VALUES\n  (1, 'Amina', 'S1'),\n  (2, 'Brian', 'S1'),\n  (3, 'Cate', 'S2'),\n  (4, 'Dan', 'S2'),\n  (5, 'Eve', 'S3'),\n  (6, 'Fred', 'S3');\n\nCREATE TABLE fees (student_id INTEGER, term TEXT, amount_due INTEGER);\nINSERT INTO fees VALUES\n  (1, 'T1', 150000),\n  (1, 'T2', 150000),\n  (2, 'T1', 150000),\n  (2, 'T2', 150000),\n  (3, 'T1', 180000),\n  (3, 'T2', 180000),\n  (4, 'T1', 180000),\n  (4, 'T2', 180000),\n  (5, 'T1', 220000),\n  (5, 'T2', 220000),\n  (6, 'T1', 220000),\n  (6, 'T2', 220000);\n\nCREATE TABLE payments (id INTEGER PRIMARY KEY, student_id INTEGER, paid_on TEXT, amount INTEGER);\nINSERT INTO payments VALUES\n  (1, 1, '2026-02-03', 150000),\n  (2, 1, '2026-05-10', 100000),\n  (3, 2, '2026-02-15', 150000),\n  (4, 3, '2026-02-20', 180000),\n  (5, 3, '2026-06-01', 180000),\n  (6, 4, '2026-03-05', 100000),\n  (7, 5, '2026-03-12', 220000),\n  (8, 5, '2026-05-20', 100000);", expected: "month   | payments | collected\n--------+----------+----------\n2026-02 | 3        | 480000\n2026-03 | 2        | 320000\n2026-05 | 2        | 200000\n2026-06 | 1        | 180000" },
        { name: "Collection by class", hidden: true, section: "Q4", input: "CREATE TABLE students (id INTEGER PRIMARY KEY, name TEXT, class TEXT);\nINSERT INTO students VALUES\n  (1, 'Gift', 'P6'),\n  (2, 'Hope', 'P6'),\n  (3, 'Ivan', 'P7'),\n  (4, 'Joy', 'P7'),\n  (5, 'Kato', 'P7');\n\nCREATE TABLE fees (student_id INTEGER, term TEXT, amount_due INTEGER);\nINSERT INTO fees VALUES\n  (1, 'T1', 100000),\n  (1, 'T2', 100000),\n  (2, 'T1', 100000),\n  (2, 'T2', 100000),\n  (3, 'T1', 120000),\n  (3, 'T2', 120000),\n  (4, 'T1', 120000),\n  (4, 'T2', 120000),\n  (5, 'T1', 120000),\n  (5, 'T2', 120000);\n\nCREATE TABLE payments (id INTEGER PRIMARY KEY, student_id INTEGER, paid_on TEXT, amount INTEGER);\nINSERT INTO payments VALUES\n  (1, 1, '2026-02-01', 100000),\n  (2, 1, '2026-02-02', 50000),\n  (3, 3, '2026-03-03', 240000),\n  (4, 4, '2026-03-03', 60000),\n  (5, 4, '2026-06-15', 60000),\n  (6, 2, '2026-06-30', 10000);", expected: "class | students | due    | paid   | percent_paid\n------+----------+--------+--------+-------------\nP6    | 2        | 400000 | 160000 | 40\nP7    | 3        | 720000 | 360000 | 50" },
        { name: "Students who never paid", hidden: true, section: "Q5", input: "CREATE TABLE students (id INTEGER PRIMARY KEY, name TEXT, class TEXT);\nINSERT INTO students VALUES\n  (1, 'Gift', 'P6'),\n  (2, 'Hope', 'P6'),\n  (3, 'Ivan', 'P7'),\n  (4, 'Joy', 'P7'),\n  (5, 'Kato', 'P7');\n\nCREATE TABLE fees (student_id INTEGER, term TEXT, amount_due INTEGER);\nINSERT INTO fees VALUES\n  (1, 'T1', 100000),\n  (1, 'T2', 100000),\n  (2, 'T1', 100000),\n  (2, 'T2', 100000),\n  (3, 'T1', 120000),\n  (3, 'T2', 120000),\n  (4, 'T1', 120000),\n  (4, 'T2', 120000),\n  (5, 'T1', 120000),\n  (5, 'T2', 120000);\n\nCREATE TABLE payments (id INTEGER PRIMARY KEY, student_id INTEGER, paid_on TEXT, amount INTEGER);\nINSERT INTO payments VALUES\n  (1, 1, '2026-02-01', 100000),\n  (2, 1, '2026-02-02', 50000),\n  (3, 3, '2026-03-03', 240000),\n  (4, 4, '2026-03-03', 60000),\n  (5, 4, '2026-06-15', 60000),\n  (6, 2, '2026-06-30', 10000);", expected: "name\n----\nKato" },
        { name: "The latest payment of each student", hidden: true, section: "Q6", input: "CREATE TABLE students (id INTEGER PRIMARY KEY, name TEXT, class TEXT);\nINSERT INTO students VALUES\n  (1, 'Gift', 'P6'),\n  (2, 'Hope', 'P6'),\n  (3, 'Ivan', 'P7'),\n  (4, 'Joy', 'P7'),\n  (5, 'Kato', 'P7');\n\nCREATE TABLE fees (student_id INTEGER, term TEXT, amount_due INTEGER);\nINSERT INTO fees VALUES\n  (1, 'T1', 100000),\n  (1, 'T2', 100000),\n  (2, 'T1', 100000),\n  (2, 'T2', 100000),\n  (3, 'T1', 120000),\n  (3, 'T2', 120000),\n  (4, 'T1', 120000),\n  (4, 'T2', 120000),\n  (5, 'T1', 120000),\n  (5, 'T2', 120000);\n\nCREATE TABLE payments (id INTEGER PRIMARY KEY, student_id INTEGER, paid_on TEXT, amount INTEGER);\nINSERT INTO payments VALUES\n  (1, 1, '2026-02-01', 100000),\n  (2, 1, '2026-02-02', 50000),\n  (3, 3, '2026-03-03', 240000),\n  (4, 4, '2026-03-03', 60000),\n  (5, 4, '2026-06-15', 60000),\n  (6, 2, '2026-06-30', 10000);", expected: "name | paid_on    | amount\n-----+------------+-------\nGift | 2026-02-02 | 50000\nHope | 2026-06-30 | 10000\nIvan | 2026-03-03 | 240000\nJoy  | 2026-06-15 | 60000" },
      ],
        hints: [
          "A student with no payments has no row in `payments`, so start from `students` with a `LEFT JOIN`, and use `COALESCE(SUM(...), 0)` to turn the empty total into 0.",
          "Total the fees and the payments **separately** (in a `WITH`, one row per student each), then join the two totals to `students`. Joining `fees` and `payments` in one step multiplies the rows and inflates the totals.",
          "Q5: `WHERE id NOT IN (SELECT student_id FROM payments)`. Q6: keep the payment whose date equals the student's latest date, with a subquery `(SELECT MAX(paid_on) FROM payments WHERE student_id = s.id)`. Q3 uses `strftime('%Y-%m', paid_on)`."
],
      },
      {
        id: "se-parking",
        language: "java",
        title: "Project 3: The parking lot",
        summary: "Abstract classes, inheritance, lists and rules for each kind (Java)",
        prompt: "Build a **parking lot** with 4 slots, numbered 1 to 4, for cars, boda bodas and trucks. Use an abstract class `Vehicle` and one subclass for each type, with the parking **fee** worked out by an abstract method that each subclass overrides. The program reads commands line by line until `quit`.\n\n`enter TYPE PLATE`: TYPE is `car`, `boda` or `truck`. An unknown type prints `Unknown vehicle type: TYPE`. A plate that is already inside prints `PLATE is already parked`. When all 4 slots are taken, print `Lot is full`. Otherwise the vehicle takes the **lowest free slot** and the program prints `PLATE parked in slot N`.\n\n`leave PLATE HOURS`: a plate that is not inside prints `PLATE is not here`. HOURS below 1 prints `Hours must be at least 1` (and the vehicle stays). Otherwise the slot becomes free and the program prints `PLATE left slot N after HOURS hours, fee UGX FEE`.\n\nFees: a **car** pays 2000 per hour, but never more than 12000. A **boda** pays 1000 per hour, and the **first hour is free**. A **truck** pays a fixed 3000 plus 5000 per hour.\n\n`status` prints the four slots, one line each: `1: PLATE (TYPE)` or `1: free`.\n\n`income` prints `Income: UGX TOTAL`, the sum of all the fees collected so far.\n\nAny other command prints `Unknown command: WORD`.",
        starter: String.raw`import java.util.Scanner;

public class Main {
    // Write your classes here: Vehicle (abstract), Car, Boda and Truck.

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        while (in.hasNextLine()) {
            String[] w = in.nextLine().trim().split("\\s+");
            String cmd = w[0];
            if (cmd.equals("quit")) {
                break;
            }
            // Handle the other commands here.
        }
    }
}
`,
        usesInput: true,
        sampleInput: "enter car UAB123A\nenter boda UBB456B\nenter car UAB123A\nenter plane X1\nstatus\nquit\n",
        tests: [
        { name: "Parking and slots", input: "enter car UAB123A\nenter boda UBB456B\nenter car UAB123A\nenter plane X1\nstatus\nquit\n", expected: "UAB123A parked in slot 1\nUBB456B parked in slot 2\nUAB123A is already parked\nUnknown vehicle type: plane\n1: UAB123A (car)\n2: UBB456B (boda)\n3: free\n4: free" },
        { name: "A full lot", input: "enter car A1\nenter car A2\nenter boda A3\nenter truck A4\nenter car A5\nleave A2 1\nenter car A6\nstatus\nquit\n", expected: "A1 parked in slot 1\nA2 parked in slot 2\nA3 parked in slot 3\nA4 parked in slot 4\nLot is full\nA2 left slot 2 after 1 hours, fee UGX 2000\nA6 parked in slot 2\n1: A1 (car)\n2: A6 (car)\n3: A3 (boda)\n4: A4 (truck)" },
        { name: "Fees depend on the vehicle", hidden: true, input: "enter car C1\nenter car C2\nenter boda B1\nenter boda B2\nleave C1 3\nleave C2 10\nleave B1 1\nleave B2 4\nenter truck T1\nleave T1 2\nquit\n", expected: "C1 parked in slot 1\nC2 parked in slot 2\nB1 parked in slot 3\nB2 parked in slot 4\nC1 left slot 1 after 3 hours, fee UGX 6000\nC2 left slot 2 after 10 hours, fee UGX 12000\nB1 left slot 3 after 1 hours, fee UGX 0\nB2 left slot 4 after 4 hours, fee UGX 3000\nT1 parked in slot 1\nT1 left slot 1 after 2 hours, fee UGX 13000" },
        { name: "Leaving and mistakes", hidden: true, input: "leave NONE 2\nenter car C1\nleave C1 0\nleave C1 2\nleave C1 2\nstatus\nquit\n", expected: "NONE is not here\nC1 parked in slot 1\nHours must be at least 1\nC1 left slot 1 after 2 hours, fee UGX 4000\nC1 is not here\n1: free\n2: free\n3: free\n4: free" },
        { name: "Income adds up", hidden: true, input: "income\nenter car C1\nenter truck T1\nenter boda B1\nleave C1 2\nleave T1 1\nleave B1 3\nincome\nquit\n", expected: "Income: UGX 0\nC1 parked in slot 1\nT1 parked in slot 2\nB1 parked in slot 3\nC1 left slot 1 after 2 hours, fee UGX 4000\nT1 left slot 2 after 1 hours, fee UGX 8000\nB1 left slot 3 after 3 hours, fee UGX 2000\nIncome: UGX 14000" },
        { name: "Slots are reused lowest first", hidden: true, input: "enter car A\nenter car B\nenter car C\nleave B 1\nleave A 1\nenter boda D\nenter boda E\nstatus\nquit\n", expected: "A parked in slot 1\nB parked in slot 2\nC parked in slot 3\nB left slot 2 after 1 hours, fee UGX 2000\nA left slot 1 after 1 hours, fee UGX 2000\nD parked in slot 1\nE parked in slot 2\n1: D (boda)\n2: E (boda)\n3: C (car)\n4: free" },
      ],
        hints: [
          "Make `Vehicle` an abstract class that holds the plate, with `abstract String kind()` and `abstract int fee(int hours)`. `Car`, `Boda` and `Truck` extend it and give the fee rule. Keep the lot in a list of 4 places where `null` means free.",
          "To find the lowest free slot, loop `i` from 0 to 3 and use the first `lot.get(i) == null`. Show it to the user as `i + 1`. To find a plate, loop and compare with `.equals`, never `==`.",
          "Read the hours with `Integer.parseInt(w[2])`. Keep a `static int income` and add each fee when a vehicle leaves. Join text and numbers with `+` inside `System.out.println`."
],
      },
    ],
  },
  'web-builder': {
    pathId: 'web-builder',
    title: 'Web builder: path exam',
    intro,
    projects: [
      budgetProject,
      {
        id: "wb-orders",
        language: "php",
        title: "Project 2: The order desk",
        summary: "Arrays, functions, money rules and JSON output (PHP)",
        prompt: "Build an **order desk** for a small shop. It sells four products: **sugar** 4500, **rice** 3800, **oil** 7500 and **soap** 1500 (UGX each). Starting stock: sugar 20, rice 35, oil 12, soap 40. The program reads one command per line (`fgets(STDIN)`) until `quit`; blank lines are ignored.\n\n`order CUSTOMER ITEM QTY`: an unknown item prints `No such product: ITEM`. A QTY that is not a positive whole number prints `Quantity must be a positive whole number`. More than the stock left prints `Only N left of ITEM`. Otherwise take the goods from stock and print `CUSTOMER: QTY x ITEM = LINETOTAL`.\n\n`invoice CUSTOMER`: a customer without orders prints `No orders for CUSTOMER`. Otherwise print each line as `QTY x ITEM = LINETOTAL` in the order they were placed, then `Subtotal: S`, `Discount: D`, `VAT 18%: V` and `Total: T`. The discount is **10% of the subtotal** (a whole number) when the subtotal is **50000 or more**, otherwise 0. VAT is **18% of (subtotal minus discount)**. The total is subtotal minus discount plus VAT.\n\n`stock` prints the stock left, one line per product in alphabetical order, like `oil: 12`.\n\n`export` prints the total of every customer as JSON, in the order the customers first ordered, using `json_encode`, for example `{\"Eve\":31152,\"Cate\":55755}`. With no customers it prints `{}`.\n\nAny other command prints `Unknown command: WORD`.",
        starter: String.raw`<?php
$prices = ["sugar" => 4500, "rice" => 3800, "oil" => 7500, "soap" => 1500];
$stock = ["sugar" => 20, "rice" => 35, "oil" => 12, "soap" => 40];
$invoices = [];

// Write your functions here: order, invoice, stock, export.

while (($line = fgets(STDIN)) !== false) {
    $w = preg_split('/\s+/', trim($line), -1, PREG_SPLIT_NO_EMPTY);
    if (count($w) === 0) {
        continue;
    }
    $cmd = $w[0];
    if ($cmd === "quit") {
        break;
    }
    // Handle the other commands here.
}
`,
        usesInput: true,
        sampleInput: "order Amina sugar 2\norder Amina rice 1\norder Brian milk 1\norder Brian soap 0\norder Brian soap x\nquit\n",
        tests: [
        { name: "Taking orders", input: "order Amina sugar 2\norder Amina rice 1\norder Brian milk 1\norder Brian soap 0\norder Brian soap x\nquit\n", expected: "Amina: 2 x sugar = 9000\nAmina: 1 x rice = 3800\nNo such product: milk\nQuantity must be a positive whole number\nQuantity must be a positive whole number" },
        { name: "Stock goes down and runs out", input: "order Amina oil 10\norder Brian oil 5\norder Brian oil 2\norder Brian oil 1\nstock\nquit\n", expected: "Amina: 10 x oil = 75000\nOnly 2 left of oil\nBrian: 2 x oil = 15000\nOnly 0 left of oil\noil: 0\nrice: 35\nsoap: 40\nsugar: 20" },
        { name: "An invoice with discount and VAT", hidden: true, input: "order Cate sugar 10\norder Cate oil 1\norder Dan soap 2\ninvoice Cate\ninvoice Dan\nquit\n", expected: "Cate: 10 x sugar = 45000\nCate: 1 x oil = 7500\nDan: 2 x soap = 3000\n10 x sugar = 45000\n1 x oil = 7500\nSubtotal: 52500\nDiscount: 5250\nVAT 18%: 8505\nTotal: 55755\n2 x soap = 3000\nSubtotal: 3000\nDiscount: 0\nVAT 18%: 540\nTotal: 3540" },
        { name: "Invoices of several customers", hidden: true, input: "order Eve rice 3\norder Fay soap 40\norder Eve oil 2\norder Fay sugar 1\ninvoice Zed\ninvoice Fay\ninvoice Eve\nquit\n", expected: "Eve: 3 x rice = 11400\nFay: 40 x soap = 60000\nEve: 2 x oil = 15000\nFay: 1 x sugar = 4500\nNo orders for Zed\n40 x soap = 60000\n1 x sugar = 4500\nSubtotal: 64500\nDiscount: 6450\nVAT 18%: 10449\nTotal: 68499\n3 x rice = 11400\n2 x oil = 15000\nSubtotal: 26400\nDiscount: 0\nVAT 18%: 4752\nTotal: 31152" },
        { name: "The export as JSON", hidden: true, input: "order Eve rice 3\norder Cate sugar 10\norder Cate oil 1\norder Eve oil 2\nexport\nquit\n", expected: "Eve: 3 x rice = 11400\nCate: 10 x sugar = 45000\nCate: 1 x oil = 7500\nEve: 2 x oil = 15000\n{\"Eve\":31152,\"Cate\":55755}" },
        { name: "An empty export and unknown commands", hidden: true, input: "export\nsell\n\nstock\nquit\n", expected: "{}\nUnknown command: sell\noil: 12\nrice: 35\nsoap: 40\nsugar: 20" },
      ],
        hints: [
          "Keep each customer's lines in `$invoices[$customer][]`, each line an array with `item` and `qty`. Write small functions: one that works out a line total, and one that works out the subtotal, discount, VAT and total of a customer, so `invoice` and `export` can share it.",
          "Check in the order of the brief: product, then quantity (`ctype_digit($qty) && (int) $qty >= 1`), then stock. Inside a function use `global $stock;` to reach the stock array.",
          "`intdiv($subtotal, 10)` gives the 10% discount as a whole number. `json_encode` turns an empty array into `[]`, so cast with `(object) $totals` to get `{}`. `ksort($stock)` sorts by product name."
],
      },
      {
        id: "wb-shop",
        language: "sql",
        title: "Project 3: The online shop reports",
        summary: "Joins, HAVING, dates and a best-in-each-group query (SQL)",
        prompt: "An online shop keeps four tables: `customers` (`id`, `name`, `city`), `products` (`id`, `name`, `category`, `price`), `orders` (`id`, `customer_id`, `ordered_on`) and `order_items` (`order_id`, `product_id`, `qty`). Answer six questions. Write each answer under its `-- Q1` to `-- Q6` line and **do not delete those comment lines**: each question is checked on its own.\n\n**Q1** Revenue of each product that has been sold: `name`, `units` (total qty) and `revenue` (qty times price, added up). Biggest revenue first, then `name`.\n\n**Q2** Customers who placed more than one order: `name` and `orders` (how many). Most orders first, then `name`.\n\n**Q3** Revenue each month: `month` (like `2026-02`) and `revenue`. Order by `month`.\n\n**Q4** Products nobody has ordered: `name`, ordered by `name`.\n\n**Q5** The big orders, with a total of 20000 or more: `order_id`, `name` (the customer) and `total`. Biggest total first, then `order_id`.\n\n**Q6** The best customer of each city, by the total they spent: `city`, `name` and `spent`. Order by `city`.",
        starter: String.raw`-- Q1: name, units, revenue, biggest revenue first then name


-- Q2: name, orders, only customers with more than one order, most first then name


-- Q3: month, revenue, ordered by month


-- Q4: name of products nobody has ordered, ordered by name


-- Q5: order_id, name, total, only totals of 20000 or more, biggest first then order_id


-- Q6: city, name, spent for the best customer of each city, ordered by city
`,
        usesInput: true,
        sampleInput: "CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT, city TEXT);\nINSERT INTO customers VALUES\n  (1, 'Amina', 'Kampala'),\n  (2, 'Brian', 'Jinja'),\n  (3, 'Cate', 'Kampala'),\n  (4, 'Dan', 'Mbale'),\n  (5, 'Eve', 'Jinja');\n\nCREATE TABLE products (id INTEGER PRIMARY KEY, name TEXT, category TEXT, price INTEGER);\nINSERT INTO products VALUES\n  (1, 'Sugar 1kg', 'Food', 4500),\n  (2, 'Rice 1kg', 'Food', 3800),\n  (3, 'Cooking oil 1L', 'Food', 7500),\n  (4, 'Soap bar', 'Household', 1500),\n  (5, 'Candle pack', 'Household', 3000);\n\nCREATE TABLE orders (id INTEGER PRIMARY KEY, customer_id INTEGER, ordered_on TEXT);\nINSERT INTO orders VALUES\n  (1, 1, '2026-01-10'),\n  (2, 1, '2026-02-05'),\n  (3, 2, '2026-02-18'),\n  (4, 3, '2026-02-20'),\n  (5, 4, '2026-03-02'),\n  (6, 1, '2026-03-15'),\n  (7, 2, '2026-03-20');\n\nCREATE TABLE order_items (order_id INTEGER, product_id INTEGER, qty INTEGER);\nINSERT INTO order_items VALUES\n  (1, 1, 2),\n  (1, 2, 1),\n  (2, 3, 2),\n  (2, 4, 3),\n  (3, 1, 1),\n  (3, 4, 2),\n  (4, 2, 4),\n  (5, 3, 1),\n  (5, 1, 1),\n  (6, 4, 10),\n  (6, 2, 2),\n  (7, 3, 3);",
        tests: [
        { name: "Revenue of each product", section: "Q1", input: "CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT, city TEXT);\nINSERT INTO customers VALUES\n  (1, 'Amina', 'Kampala'),\n  (2, 'Brian', 'Jinja'),\n  (3, 'Cate', 'Kampala'),\n  (4, 'Dan', 'Mbale'),\n  (5, 'Eve', 'Jinja');\n\nCREATE TABLE products (id INTEGER PRIMARY KEY, name TEXT, category TEXT, price INTEGER);\nINSERT INTO products VALUES\n  (1, 'Sugar 1kg', 'Food', 4500),\n  (2, 'Rice 1kg', 'Food', 3800),\n  (3, 'Cooking oil 1L', 'Food', 7500),\n  (4, 'Soap bar', 'Household', 1500),\n  (5, 'Candle pack', 'Household', 3000);\n\nCREATE TABLE orders (id INTEGER PRIMARY KEY, customer_id INTEGER, ordered_on TEXT);\nINSERT INTO orders VALUES\n  (1, 1, '2026-01-10'),\n  (2, 1, '2026-02-05'),\n  (3, 2, '2026-02-18'),\n  (4, 3, '2026-02-20'),\n  (5, 4, '2026-03-02'),\n  (6, 1, '2026-03-15'),\n  (7, 2, '2026-03-20');\n\nCREATE TABLE order_items (order_id INTEGER, product_id INTEGER, qty INTEGER);\nINSERT INTO order_items VALUES\n  (1, 1, 2),\n  (1, 2, 1),\n  (2, 3, 2),\n  (2, 4, 3),\n  (3, 1, 1),\n  (3, 4, 2),\n  (4, 2, 4),\n  (5, 3, 1),\n  (5, 1, 1),\n  (6, 4, 10),\n  (6, 2, 2),\n  (7, 3, 3);", expected: "name           | units | revenue\n---------------+-------+--------\nCooking oil 1L | 6     | 45000\nRice 1kg       | 7     | 26600\nSoap bar       | 15    | 22500\nSugar 1kg      | 4     | 18000" },
        { name: "Customers who ordered more than once", section: "Q2", input: "CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT, city TEXT);\nINSERT INTO customers VALUES\n  (1, 'Amina', 'Kampala'),\n  (2, 'Brian', 'Jinja'),\n  (3, 'Cate', 'Kampala'),\n  (4, 'Dan', 'Mbale'),\n  (5, 'Eve', 'Jinja');\n\nCREATE TABLE products (id INTEGER PRIMARY KEY, name TEXT, category TEXT, price INTEGER);\nINSERT INTO products VALUES\n  (1, 'Sugar 1kg', 'Food', 4500),\n  (2, 'Rice 1kg', 'Food', 3800),\n  (3, 'Cooking oil 1L', 'Food', 7500),\n  (4, 'Soap bar', 'Household', 1500),\n  (5, 'Candle pack', 'Household', 3000);\n\nCREATE TABLE orders (id INTEGER PRIMARY KEY, customer_id INTEGER, ordered_on TEXT);\nINSERT INTO orders VALUES\n  (1, 1, '2026-01-10'),\n  (2, 1, '2026-02-05'),\n  (3, 2, '2026-02-18'),\n  (4, 3, '2026-02-20'),\n  (5, 4, '2026-03-02'),\n  (6, 1, '2026-03-15'),\n  (7, 2, '2026-03-20');\n\nCREATE TABLE order_items (order_id INTEGER, product_id INTEGER, qty INTEGER);\nINSERT INTO order_items VALUES\n  (1, 1, 2),\n  (1, 2, 1),\n  (2, 3, 2),\n  (2, 4, 3),\n  (3, 1, 1),\n  (3, 4, 2),\n  (4, 2, 4),\n  (5, 3, 1),\n  (5, 1, 1),\n  (6, 4, 10),\n  (6, 2, 2),\n  (7, 3, 3);", expected: "name  | orders\n------+-------\nAmina | 3\nBrian | 2" },
        { name: "Revenue each month", section: "Q3", input: "CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT, city TEXT);\nINSERT INTO customers VALUES\n  (1, 'Amina', 'Kampala'),\n  (2, 'Brian', 'Jinja'),\n  (3, 'Cate', 'Kampala'),\n  (4, 'Dan', 'Mbale'),\n  (5, 'Eve', 'Jinja');\n\nCREATE TABLE products (id INTEGER PRIMARY KEY, name TEXT, category TEXT, price INTEGER);\nINSERT INTO products VALUES\n  (1, 'Sugar 1kg', 'Food', 4500),\n  (2, 'Rice 1kg', 'Food', 3800),\n  (3, 'Cooking oil 1L', 'Food', 7500),\n  (4, 'Soap bar', 'Household', 1500),\n  (5, 'Candle pack', 'Household', 3000);\n\nCREATE TABLE orders (id INTEGER PRIMARY KEY, customer_id INTEGER, ordered_on TEXT);\nINSERT INTO orders VALUES\n  (1, 1, '2026-01-10'),\n  (2, 1, '2026-02-05'),\n  (3, 2, '2026-02-18'),\n  (4, 3, '2026-02-20'),\n  (5, 4, '2026-03-02'),\n  (6, 1, '2026-03-15'),\n  (7, 2, '2026-03-20');\n\nCREATE TABLE order_items (order_id INTEGER, product_id INTEGER, qty INTEGER);\nINSERT INTO order_items VALUES\n  (1, 1, 2),\n  (1, 2, 1),\n  (2, 3, 2),\n  (2, 4, 3),\n  (3, 1, 1),\n  (3, 4, 2),\n  (4, 2, 4),\n  (5, 3, 1),\n  (5, 1, 1),\n  (6, 4, 10),\n  (6, 2, 2),\n  (7, 3, 3);", expected: "month   | revenue\n--------+--------\n2026-01 | 12800\n2026-02 | 42200\n2026-03 | 57100" },
        { name: "Products nobody has ordered", hidden: true, section: "Q4", input: "CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT, city TEXT);\nINSERT INTO customers VALUES\n  (1, 'Faith', 'Gulu'),\n  (2, 'Grace', 'Gulu'),\n  (3, 'Henry', 'Arua'),\n  (4, 'Isaac', 'Arua'),\n  (5, 'Judith', 'Lira');\n\nCREATE TABLE products (id INTEGER PRIMARY KEY, name TEXT, category TEXT, price INTEGER);\nINSERT INTO products VALUES\n  (1, 'Notebook', 'Stationery', 2500),\n  (2, 'Pen box', 'Stationery', 6000),\n  (3, 'Calculator', 'Electronics', 35000),\n  (4, 'Ruler', 'Stationery', 1200),\n  (5, 'USB stick', 'Electronics', 22000);\n\nCREATE TABLE orders (id INTEGER PRIMARY KEY, customer_id INTEGER, ordered_on TEXT);\nINSERT INTO orders VALUES\n  (1, 1, '2026-04-02'),\n  (2, 2, '2026-04-15'),\n  (3, 3, '2026-05-01'),\n  (4, 4, '2026-05-09'),\n  (5, 3, '2026-05-20'),\n  (6, 5, '2026-06-01'),\n  (7, 1, '2026-06-11');\n\nCREATE TABLE order_items (order_id INTEGER, product_id INTEGER, qty INTEGER);\nINSERT INTO order_items VALUES\n  (1, 1, 4),\n  (1, 2, 1),\n  (2, 3, 1),\n  (3, 5, 1),\n  (3, 1, 2),\n  (4, 2, 2),\n  (5, 3, 1),\n  (5, 1, 5),\n  (6, 1, 10),\n  (7, 2, 1),\n  (7, 5, 1);", expected: "name\n-----\nRuler" },
        { name: "The big orders", hidden: true, section: "Q5", input: "CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT, city TEXT);\nINSERT INTO customers VALUES\n  (1, 'Faith', 'Gulu'),\n  (2, 'Grace', 'Gulu'),\n  (3, 'Henry', 'Arua'),\n  (4, 'Isaac', 'Arua'),\n  (5, 'Judith', 'Lira');\n\nCREATE TABLE products (id INTEGER PRIMARY KEY, name TEXT, category TEXT, price INTEGER);\nINSERT INTO products VALUES\n  (1, 'Notebook', 'Stationery', 2500),\n  (2, 'Pen box', 'Stationery', 6000),\n  (3, 'Calculator', 'Electronics', 35000),\n  (4, 'Ruler', 'Stationery', 1200),\n  (5, 'USB stick', 'Electronics', 22000);\n\nCREATE TABLE orders (id INTEGER PRIMARY KEY, customer_id INTEGER, ordered_on TEXT);\nINSERT INTO orders VALUES\n  (1, 1, '2026-04-02'),\n  (2, 2, '2026-04-15'),\n  (3, 3, '2026-05-01'),\n  (4, 4, '2026-05-09'),\n  (5, 3, '2026-05-20'),\n  (6, 5, '2026-06-01'),\n  (7, 1, '2026-06-11');\n\nCREATE TABLE order_items (order_id INTEGER, product_id INTEGER, qty INTEGER);\nINSERT INTO order_items VALUES\n  (1, 1, 4),\n  (1, 2, 1),\n  (2, 3, 1),\n  (3, 5, 1),\n  (3, 1, 2),\n  (4, 2, 2),\n  (5, 3, 1),\n  (5, 1, 5),\n  (6, 1, 10),\n  (7, 2, 1),\n  (7, 5, 1);", expected: "order_id | name   | total\n---------+--------+------\n5        | Henry  | 47500\n2        | Grace  | 35000\n7        | Faith  | 28000\n3        | Henry  | 27000\n6        | Judith | 25000" },
        { name: "The best customer in each city", hidden: true, section: "Q6", input: "CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT, city TEXT);\nINSERT INTO customers VALUES\n  (1, 'Faith', 'Gulu'),\n  (2, 'Grace', 'Gulu'),\n  (3, 'Henry', 'Arua'),\n  (4, 'Isaac', 'Arua'),\n  (5, 'Judith', 'Lira');\n\nCREATE TABLE products (id INTEGER PRIMARY KEY, name TEXT, category TEXT, price INTEGER);\nINSERT INTO products VALUES\n  (1, 'Notebook', 'Stationery', 2500),\n  (2, 'Pen box', 'Stationery', 6000),\n  (3, 'Calculator', 'Electronics', 35000),\n  (4, 'Ruler', 'Stationery', 1200),\n  (5, 'USB stick', 'Electronics', 22000);\n\nCREATE TABLE orders (id INTEGER PRIMARY KEY, customer_id INTEGER, ordered_on TEXT);\nINSERT INTO orders VALUES\n  (1, 1, '2026-04-02'),\n  (2, 2, '2026-04-15'),\n  (3, 3, '2026-05-01'),\n  (4, 4, '2026-05-09'),\n  (5, 3, '2026-05-20'),\n  (6, 5, '2026-06-01'),\n  (7, 1, '2026-06-11');\n\nCREATE TABLE order_items (order_id INTEGER, product_id INTEGER, qty INTEGER);\nINSERT INTO order_items VALUES\n  (1, 1, 4),\n  (1, 2, 1),\n  (2, 3, 1),\n  (3, 5, 1),\n  (3, 1, 2),\n  (4, 2, 2),\n  (5, 3, 1),\n  (5, 1, 5),\n  (6, 1, 10),\n  (7, 2, 1),\n  (7, 5, 1);", expected: "city | name   | spent\n-----+--------+------\nArua | Henry  | 74500\nGulu | Faith  | 44000\nLira | Judith | 25000" },
      ],
        hints: [
          "Revenue is `SUM(oi.qty * p.price)`. Join `order_items` to `products` to get the price, then `GROUP BY` the product.",
          "Q2 needs `HAVING COUNT(*) > 1` after the `GROUP BY` (`WHERE` cannot see totals). Q5 also filters on a total, so it also uses `HAVING`. Q3 uses `strftime('%Y-%m', ordered_on)`.",
          "Q4: `WHERE id NOT IN (SELECT product_id FROM order_items)`. Q6: first work out what each customer spent in a `WITH`, then number the customers inside each city with `ROW_NUMBER() OVER (PARTITION BY city ORDER BY spent DESC)` and keep number 1."
],
      },
    ],
  },
};

/** The exam of a path, or undefined when the path has none (its certificate then only needs the courses). */
export const examFor = (pathId) => EXAMS[pathId];
/** A project by id, with the path it belongs to. */
export function getProject(pathId, projectId) {
  const exam = EXAMS[pathId];
  const project = exam?.projects.find((p) => p.id === projectId);
  return project ? { ...project, pathId } : null;
}

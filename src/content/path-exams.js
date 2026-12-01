// Path exams: the final projects of a career path. Each project is marked offline by hidden tests (see src/lib/exams.js for
// the pass mark). A project is shaped like an exercise (prompt, starter, tests, hints) but its score is the share of
// checkpoints (tests) passed, and there is no "show a solution": the learner has to build it.
// Reference solutions for the tests are in tests/solutions-exams.mjs.

export const EXAMS = {
  'systems-programmer': {
    pathId: 'systems-programmer',
    title: 'Systems programmer: path exam',
    intro: 'Three real programs, built from a blank skeleton. Each one is marked by checkpoints. Reach 70% on average, and at least 50% on every project, to earn your certificate. You can try as often as you like, and your best score for each project counts.',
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
};

/** The exam of a path, or undefined when the path has none yet (its certificate then only needs the courses). */
export const examFor = (pathId) => EXAMS[pathId];
/** A project by id, with the path it belongs to. */
export function getProject(pathId, projectId) {
  const exam = EXAMS[pathId];
  const project = exam?.projects.find((p) => p.id === projectId);
  return project ? { ...project, pathId } : null;
}

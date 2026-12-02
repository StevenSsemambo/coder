// The web page project of the Web builder exam (see path-exams.js). The reference solution is in tests/solutions-exams.mjs.
const fullPage = (head, body) => `<!DOCTYPE html>\n${head}\n<body>\n${body}\n  <script src="script.js"></script>\n</body>\n</html>\n`;

// Deliberately incomplete: no lang, no viewport, no labels, a button without a type. Fixing these is part of the project.
const STARTER_HTML = fullPage(
  '<html>\n<head>\n  <meta charset="utf-8">\n  <title>Student budget</title>\n  <link rel="stylesheet" href="style.css">\n</head>',
  `  <header class="top-bar">
    <h1>Student budget</h1>
  </header>
  <main>
    <form id="add-form">
      <input id="name" type="text" placeholder="Expense">
      <input id="amount" type="number" placeholder="Amount (UGX)">
      <button>Add</button>
    </form>
    <p id="message"></p>
    <ul id="expenses"></ul>
    <p>Total spent: <strong id="total">0</strong></p>
    <button id="clear">Clear all</button>
  </main>`,
);

const type = (target, value) => ({ do: 'type', target, value });
const add = (name, amount) => [type('#name', name), type('#amount', amount), { do: 'submit', target: '#add-form' }];

export const budgetProject = {
  id: 'wb-budget',
  language: 'web',
  title: 'Project 1: The student budget (web page)',
  summary: 'HTML, CSS and JavaScript together: a saved, accessible page',
  prompt:
    'Build a **student budget** page. The HTML is started and its ids are fixed so your JavaScript can find the parts: the form `#add-form` with the inputs `#name` (what the money was spent on) and `#amount`, the message `#message`, the list `#expenses`, the total `#total` and the button `#clear`. You write the JavaScript and the CSS, and fix what is missing in the HTML.\n\nWhat the page must do:\n\n- Submitting the form adds an `<li>` to `#expenses` that shows the name and the amount with thousands separators, like `Airtime: 5,000`, and the form is cleared. Each `<li>` has a `<button class="remove" type="button">` that removes that expense.\n- `#total` shows the sum of all amounts with thousands separators (`0` when there are none).\n- The `<li>` of the **biggest** expense (or all the ones tied for biggest) has the class `top`.\n- An empty name puts a message in `#message` that contains the word `name`. An amount that is not above 0 puts a message that contains the word `amount`. Nothing is added.\n- Every change is saved in `localStorage` under the key `expenses` (an array of `{ name, amount }`), and the page loads it again when it opens.\n- `#clear` removes every expense.\n\nAlso required: a well-made page. The `<html>` needs a `lang`, the page needs a `viewport` meta tag, every input needs a label, every button a `type`, and there must be exactly one `<h1>`. In the CSS use a `min-width` media query and `:focus-visible`, and style the `.top` class.',
  files: ['html', 'css', 'js'],
  starter: { html: STARTER_HTML, css: '/* Style the page here */\nbody { font-family: system-ui, sans-serif; }\n', js: '// Write the JavaScript here\n' },
  checks: [
    { rule: 'html-lang', label: 'The page declares its language' },
    { rule: 'viewport', label: 'The page has a viewport meta tag' },
    { rule: 'form-labels', label: 'Every input has a label' },
    { rule: 'buttons-type', label: 'Every button has a type' },
    { rule: 'one-h1', label: 'There is exactly one h1' },
    ...add('Airtime', '5000'),
    { count: '#expenses li', equals: 1, label: 'Adding an expense adds one list item' },
    { text: '#expenses li', contains: 'Airtime', index: 0, label: 'The item shows the name' },
    { text: '#expenses li', contains: '5,000', index: 0, label: 'The item shows the amount with a thousands separator' },
    { text: '#total', equals: '5,000', label: 'The total is 5,000' },
    { field: '#name', equals: '', label: 'The form is cleared after adding' },
    ...add('Lunch', '12000'),
    { count: '#expenses li', equals: 2, label: 'A second expense gives two items' },
    { text: '#total', equals: '17,000', label: 'The total is now 17,000' },
    { js: 'document.querySelectorAll("#expenses li.top").length', equals: 1, label: 'Exactly one item is marked as the biggest' },
    { js: 'document.querySelector("#expenses li.top").textContent.includes("Lunch")', equals: true, label: 'The biggest expense (Lunch) is the one marked top', hidden: true },
    type('#name', '   '),
    type('#amount', '500'),
    { do: 'submit', target: '#add-form' },
    { text: '#message', contains: 'name', label: 'An empty name shows a message about the name', hidden: true },
    { count: '#expenses li', equals: 2, label: 'An empty name adds nothing', hidden: true },
    type('#name', 'Taxi'),
    type('#amount', '0'),
    { do: 'submit', target: '#add-form' },
    { text: '#message', contains: 'amount', label: 'An amount of 0 shows a message about the amount', hidden: true },
    { count: '#expenses li', equals: 2, label: 'An amount of 0 adds nothing', hidden: true },
    { js: 'JSON.parse(localStorage.getItem("expenses")).length', equals: 2, label: 'The expenses are saved in localStorage' },
    { do: 'click', target: '#expenses li:nth-child(1) .remove' },
    { count: '#expenses li', equals: 1, label: 'Remove deletes that expense' },
    { text: '#total', equals: '12,000', label: 'The total goes down after a removal' },
    { js: 'JSON.parse(localStorage.getItem("expenses")).length', equals: 1, label: 'The removal is saved too', hidden: true },
    { do: 'click', target: '#clear' },
    { count: '#expenses li', equals: 0, label: 'Clear all removes everything', hidden: true },
    { text: '#total', equals: '0', label: 'The total is 0 after clearing', hidden: true },
    { uses: 'css', pattern: '@media\\s*\\(\\s*min-width', label: 'The layout adapts with a min-width media query' },
    { uses: 'css', pattern: ':focus-visible', label: 'Keyboard focus is visible' },
    { uses: 'css', pattern: '\\.top', label: 'The top class is styled' },
    { lint: 'html' },
    { lint: 'css' },
  ],
  hints: [
    'Keep the expenses in an array. Write `render()` so it redraws the whole list and the total from that array, and call it after every change. Adding, removing and clearing are then just changes to the array followed by `save()` and `render()`.',
    'Use `form.addEventListener("submit", (event) => { event.preventDefault(); ... })`. Read the fields with `nameInput.value.trim()` and `Number(amountInput.value)`. `n.toLocaleString("en-US")` gives `5,000`. The biggest amount is `Math.max(...expenses.map((e) => e.amount))`.',
    'Load with `let expenses = JSON.parse(localStorage.getItem("expenses") || "[]");` and save with `localStorage.setItem("expenses", JSON.stringify(expenses));`. For the HTML: `<html lang="en">`, `<meta name="viewport" content="width=device-width, initial-scale=1">`, and `<label for="name">Expense</label>` before each input.',
  ],
};

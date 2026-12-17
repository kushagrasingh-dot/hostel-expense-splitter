# Hostel Expense Splitter

A small web app for friends who share costs. Add your friends, add what each person paid, and the app shows who gets money back, who owes money, and the simplest way to settle up.

Built with plain **HTML, CSS and JavaScript**. No frameworks, no backend, nothing to install.

## Features

- Add friends and expenses
- Equal split with automatic balances (green = gets back, red = owes)
- "Settle up" list showing who pays whom
- Delete a single expense
- Data is saved in the browser (`localStorage`), so it stays after a refresh
- Works on phone and desktop, light and dark theme

## Run it

Download or clone the repo and open `index.html` in any browser.

```bash
git clone https://github.com/<your-username>/hostel-expense-splitter.git
cd hostel-expense-splitter
# then double-click index.html
```

## How it works

| File | Role |
| --- | --- |
| `index.html` | Page structure: inputs, buttons and empty containers |
| `style.css` | Colours, layout, fonts and the responsive design |
| `script.js` | Logic: stores data, calculates shares and balances, draws the screen |

The calculation is simple:

```
share   = total spent / number of friends
balance = amount a friend paid - share
```

A positive balance means the friend gets money back. A negative balance means the friend owes money.

## Future ideas

- Unequal splits
- Export the summary as PDF
- Edit an existing expense

## Tech

HTML5, CSS3 (custom properties, grid, media queries), JavaScript (arrays, objects, DOM, `localStorage`).

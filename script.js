// Load saved data, or start with empty lists
let friends = JSON.parse(localStorage.getItem("friends")) || [];
let expenses = JSON.parse(localStorage.getItem("expenses")) || [];

// ---------- Adding data ----------

function addFriend() {
  let name = document.getElementById("name").value.trim();
  if (name === "" || friends.includes(name)) {
    alert("Enter a new name");
    return;
  }
  friends.push(name);
  document.getElementById("name").value = "";
  save();
}

function addExpense() {
  let payer = document.getElementById("payer").value;
  let item = document.getElementById("item").value.trim();
  let amount = Number(document.getElementById("amount").value);
  if (payer === "" || item === "" || amount <= 0) {
    alert("Fill all fields correctly");
    return;
  }
  expenses.push({ payer: payer, item: item, amount: amount });
  document.getElementById("item").value = "";
  document.getElementById("amount").value = "";
  save();
}

// Remove one expense (i = its position in the list)
function deleteExpense(i) {
  expenses.splice(i, 1);
  save();
}

// Store data in the browser, then refresh the screen
function save() {
  localStorage.setItem("friends", JSON.stringify(friends));
  localStorage.setItem("expenses", JSON.stringify(expenses));
  show();
}

// ---------- Small helpers ----------

// Make an element with a class and text
function make(tag, cls, text) {
  let el = document.createElement(tag);
  if (cls) el.className = cls;
  if (text !== undefined) el.textContent = text;
  return el;
}

// 1500 -> "₹1,500"   666.666 -> "₹666.67"
function money(n) {
  return "₹" + n.toLocaleString("en-IN", { maximumFractionDigits: 2 });
}

// Round badge with the first letter of the name
function avatar(name) {
  return make("div", "avatar", name[0].toUpperCase());
}

// ---------- Settle up ----------
// People who owe pay people who get money back, until everyone is even.
function settleUp(balances) {
  let payers = [];
  let receivers = [];
  friends.forEach(function (f, i) {
    if (balances[i] < -0.005) payers.push({ name: f, amount: -balances[i] });
    if (balances[i] > 0.005) receivers.push({ name: f, amount: balances[i] });
  });

  let payments = [];
  let p = 0;
  let r = 0;
  while (p < payers.length && r < receivers.length) {
    let pay = Math.min(payers[p].amount, receivers[r].amount);
    payments.push({ from: payers[p].name, to: receivers[r].name, amount: pay });
    payers[p].amount = payers[p].amount - pay;
    receivers[r].amount = receivers[r].amount - pay;
    if (payers[p].amount < 0.005) p++;
    if (receivers[r].amount < 0.005) r++;
  }
  return payments;
}

// ---------- Draw everything on the screen ----------

function show() {
  // Dropdown and friend chips
  let payer = document.getElementById("payer");
  let chips = document.getElementById("friendList");
  payer.innerHTML = "";
  chips.innerHTML = "";
  friends.forEach(function (f) {
    payer.add(new Option(f, f));
    let chip = make("div", "chip");
    chip.appendChild(avatar(f));
    chip.appendChild(make("span", "", f));
    chips.appendChild(chip);
  });

  // Expense list and total
  let list = document.getElementById("list");
  list.innerHTML = "";
  let total = 0;
  expenses.forEach(function (e, i) {
    total = total + e.amount;
    let li = make("li");
    li.appendChild(avatar(e.payer));
    let info = make("div", "info");
    info.appendChild(make("b", "", e.item));
    info.appendChild(make("small", "", e.payer + " paid"));
    li.appendChild(info);
    li.appendChild(make("span", "money", money(e.amount)));
    let del = make("button", "del", "×");
    del.title = "Delete";
    del.onclick = function () { deleteExpense(i); };
    li.appendChild(del);
    list.appendChild(li);
  });
  if (expenses.length === 0) list.appendChild(make("div", "empty", "No expenses yet."));

  // Share for each friend
  let share = 0;
  if (friends.length > 0) share = total / friends.length;

  // Numbers at the top
  document.getElementById("totalBox").textContent = money(total);
  document.getElementById("countBox").textContent = friends.length;
  document.getElementById("shareBox").textContent = money(share);
  document.getElementById("expBox").textContent = expenses.length;

  // Balances
  let result = document.getElementById("result");
  let settle = document.getElementById("settle");
  result.innerHTML = "";
  settle.innerHTML = "";
  if (friends.length === 0) {
    result.appendChild(make("div", "empty", "Add friends to see balances."));
    settle.appendChild(make("div", "empty", "Nothing to settle yet."));
    return;
  }

  // balance = amount paid - share
  let balances = friends.map(function (f) {
    let paid = 0;
    expenses.forEach(function (e) {
      if (e.payer === f) paid = paid + e.amount;
    });
    return paid - share;
  });

  // The biggest balance decides the bar length
  let biggest = 1;
  balances.forEach(function (b) {
    if (Math.abs(b) > biggest) biggest = Math.abs(b);
  });

  friends.forEach(function (f, i) {
    let balance = balances[i];
    let row = make("div", "bal");
    let text = "Settled";
    let amount = money(0);
    if (balance > 0.005) {
      row.className = "bal get";
      text = "Gets back";
      amount = money(balance);
    } else if (balance < -0.005) {
      row.className = "bal owe";
      text = "Owes";
      amount = money(-balance);
    }

    let top = make("div", "top");
    top.appendChild(avatar(f));
    let who = make("div", "who", f);
    who.appendChild(make("small", "", text));
    top.appendChild(who);
    top.appendChild(make("span", "money", amount));
    row.appendChild(top);

    let track = make("div", "track");
    let bar = make("div", "bar");
    bar.style.width = (Math.abs(balance) / biggest) * 50 + "%";
    track.appendChild(bar);
    row.appendChild(track);
    result.appendChild(row);
  });

  // Settle up: who pays whom
  let payments = settleUp(balances);
  if (payments.length === 0) settle.appendChild(make("div", "empty", "Everyone is even."));
  payments.forEach(function (p) {
    let line = make("div", "pay");
    line.appendChild(avatar(p.from));
    let text = make("div", "text");
    text.appendChild(make("b", "", p.from));
    text.appendChild(make("span", "", "pays"));
    text.appendChild(make("b", "", p.to));
    line.appendChild(text);
    line.appendChild(make("span", "money", money(p.amount)));
    settle.appendChild(line);
  });
}

function resetAll() {
  if (confirm("Delete all data?")) {
    friends = [];
    expenses = [];
    save();
  }
}

// Press Enter in the name box to add a friend
document.getElementById("name").addEventListener("keydown", function (e) {
  if (e.key === "Enter") addFriend();
});

show();

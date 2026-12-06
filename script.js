    (function () {
        const bankName = "Northstar";
      const accountHolderName = "Jordan Davis";
      const checkingAccountLastFour = "4829";
      const cardSettings = {
        name: "Everyday debit",
        network: "Visa",
        lastFour: "4829",
        expiry: "09/28",
        monthlyLimit: 3200,
        spentThisMonth: 1728.40
      };
      const startingBalance = 24680.50;
      const initialTransactions = [
        { name: "Whole Foods Market", detail: "Today · Groceries", amount: -86.42, icon: "bag" },
        { name: "Acme Studio Payroll", detail: "Today · Income", amount: 2620.00, icon: "arrow" },
        { name: "Blue Bottle Coffee", detail: "Yesterday · Dining", amount: -8.75, icon: "coffee" },
        { name: "Monthly rent", detail: "Dec 2 · Housing", amount: -1450.00, icon: "home" },
        { name: "City Transit", detail: "Dec 1 · Transport", amount: -32.50, icon: "train" },
        { name: "Evergreen Utilities", detail: "Nov 29 · Bills", amount: -118.20, icon: "bolt" }
      ];
      const iconPaths = {
        bag: '<path d="M5 8h14l1 12H4L5 8Z"/><path d="M9 9V6a3 3 0 0 1 6 0v3"/>',
        arrow: '<path d="M12 19V5m-6 6 6-6 6 6"/>',
        coffee: '<path d="M5 8h12v8a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4V8Zm12 2h2a2 2 0 0 1 0 4h-2M8 3v2m4-2v2"/>',
        home: '<path d="m3 11 9-8 9 8v9h-6v-6H9v6H3v-9Z"/>',
        train: '<rect x="5" y="3" width="14" height="16" rx="3"/><path d="M8 19l-2 3m10-3 2 3M8 7h8m-8 5h.01M16 12h.01"/>',
        bolt: '<path d="m13 2-9 12h7l-1 8 10-13h-7l1-7Z"/>',
        transfer: '<path d="M7 7h13m0 0-3-3m3 3-3 3M17 17H4m0 0 3 3m-3-3 3-3"/>'
      };
      let balance = startingBalance;
      let transactions = initialTransactions.slice();
      let hiddenBalance = false;
      let toastTimer;
      const money = value => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(value);
      const balanceElement = document.getElementById("balanceAmount");
      const availableBalance = document.getElementById("availableBalance");
      const transactionList = document.getElementById("transactionList");
      const dialog = document.getElementById("transferDialog");
      const pageTitle = document.body.dataset.title;
      const accountHolderParts = accountHolderName.trim().split(/\s+/).filter(Boolean);

      document.querySelectorAll("[data-bank-name]").forEach(element => {
        element.textContent = bankName.toLowerCase();
      });
      document.querySelectorAll("[data-bank-name-capitalized]").forEach(element => {
        element.textContent = bankName;
      });
      document.querySelectorAll("[data-account-holder]").forEach(element => {
        element.textContent = accountHolderName;
      });
      document.querySelectorAll("[data-account-first-name]").forEach(element => {
        element.textContent = accountHolderParts[0] || accountHolderName;
      });
      document.querySelectorAll("[data-account-initials]").forEach(element => {
        element.textContent = accountHolderParts.map(part => part.charAt(0)).join("").toUpperCase();
      });
      document.querySelectorAll("[data-checking-account-last-four]").forEach(element => {
        element.textContent = checkingAccountLastFour;
      });
      document.querySelectorAll("[data-card-name]").forEach(element => {
        element.textContent = cardSettings.name;
      });
      document.querySelectorAll("[data-card-network]").forEach(element => {
        element.textContent = cardSettings.network;
      });
      document.querySelectorAll("[data-card-last-four]").forEach(element => {
        element.textContent = cardSettings.lastFour;
      });
      document.querySelectorAll("[data-card-expiry]").forEach(element => {
        element.textContent = cardSettings.expiry;
      });
      document.querySelectorAll("[data-card-monthly-limit]").forEach(element => {
        element.textContent = money(cardSettings.monthlyLimit).replace(/\.00$/, "");
      });
      document.querySelectorAll("[data-card-monthly-spent]").forEach(element => {
        element.textContent = money(cardSettings.spentThisMonth);
      });
      document.querySelectorAll("[data-card-monthly-remaining]").forEach(element => {
        element.textContent = money(cardSettings.monthlyLimit - cardSettings.spentThisMonth);
      });
      if (pageTitle) document.title = bankName + " — " + pageTitle;

      function showToast(message) {
        const toast = document.getElementById("toast");
        if (!toast) return;
        toast.textContent = message;
        toast.classList.add("show");
        window.clearTimeout(toastTimer);
        toastTimer = window.setTimeout(() => toast.classList.remove("show"), 2800);
      }

      function renderTransactions(query) {
        if (!transactionList) return;
        const term = (query || "").trim().toLowerCase();
        const filter = document.getElementById("transactionFilter");
        const filterValue = filter ? filter.value : "all";
        const shown = transactions.filter(tx => {
          const matchesQuery = !term || (tx.name + " " + tx.detail).toLowerCase().includes(term);
          const matchesFilter = filterValue === "all" || (filterValue === "incoming" ? tx.amount > 0 : tx.amount < 0);
          return matchesQuery && matchesFilter;
        });
        if (!shown.length) {
          transactionList.innerHTML = '<div class="empty-state">No transactions match your search.</div>';
          return;
        }
        const visibleTransactions = document.body.dataset.page === "activity" ? shown : shown.slice(0, 3);
        transactionList.innerHTML = visibleTransactions.map(tx => {
          const amount = (tx.amount < 0 ? "−" : "+") + money(Math.abs(tx.amount));
          return '<div class="transaction"><span class="tx-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7">' + (iconPaths[tx.icon] || iconPaths.transfer) + '</svg></span><span class="tx-info"><strong>' + escapeHtml(tx.name) + '</strong><span>' + escapeHtml(tx.detail) + '</span></span><span class="tx-amount ' + (tx.amount > 0 ? "income" : "") + '">' + amount + '<span>' + (tx.amount > 0 ? "Received" : "Completed") + '</span></span></div>';
        }).join("");
      }

      function escapeHtml(text) {
        return String(text).replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char]));
      }

      function updateBalance() {
        if (!balanceElement) return;
        const formatted = money(balance);
        balanceElement.textContent = hiddenBalance ? "••••••••" : formatted;
        if (availableBalance) availableBalance.textContent = formatted;
        const visibilityButton = document.getElementById("visibilityButton");
        if (visibilityButton) visibilityButton.setAttribute("aria-label", hiddenBalance ? "Show balance" : "Hide balance");
      }

      function openTransfer() {
        if (!dialog) return;
        document.getElementById("transferFormView").hidden = false;
        document.getElementById("transferSuccess").hidden = true;
        document.getElementById("formError").textContent = "";
        document.getElementById("transferForm").reset();
        updateBalance();
        dialog.showModal();
        window.setTimeout(() => document.getElementById("recipient").focus(), 0);
      }

      function bind(id, eventName, handler) {
        const element = document.getElementById(id);
        if (element) element.addEventListener(eventName, handler);
      }

      document.querySelectorAll("[data-open-transfer]").forEach(button => button.addEventListener("click", openTransfer));
      bind("closeDialog", "click", () => dialog.close());
      bind("doneButton", "click", () => dialog.close());
      bind("depositButton", "click", () => showToast("For this demo, deposits are not connected to a funding source."));
      bind("visibilityButton", "click", () => {
        hiddenBalance = !hiddenBalance;
        updateBalance();
      });
      bind("transferForm", "submit", event => {
        event.preventDefault();
        const recipient = document.getElementById("recipient").value.trim();
        const amount = Number(document.getElementById("amount").value);
        const error = document.getElementById("formError");
        if (!recipient) { error.textContent = "Enter a recipient or payment description."; return; }
        if (!Number.isFinite(amount) || amount <= 0) { error.textContent = "Enter an amount greater than $0.00."; return; }
        if (amount > balance) { error.textContent = "This amount is greater than your available balance."; return; }
        balance = Math.round((balance - amount) * 100) / 100;
        transactions.unshift({ name: recipient, detail: "Just now · Transfer", amount: -amount, icon: "transfer" });
        updateBalance();
        renderTransactions(document.getElementById("searchInput").value);
        document.getElementById("transferFormView").hidden = true;
        document.getElementById("transferSuccess").hidden = false;
        document.getElementById("successMessage").textContent = money(amount) + " was sent to " + recipient + ". Your updated checking balance is " + money(balance) + ".";
      });
      bind("searchInput", "input", event => renderTransactions(event.target.value));
      bind("statementButton", "click", () => {
        const rows = [["Date", "Description", "Category", "Amount (USD)"]].concat(transactions.map(tx => ["2026-12-05", tx.name, tx.detail.split("·").pop().trim(), tx.amount.toFixed(2)]));
        const csv = rows.map(row => row.map(cell => '"' + String(cell).replace(/"/g, '""') + '"').join(",")).join("\r\n");
        const link = document.createElement("a");
        link.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
        const fileName = bankName.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-");
        link.download = fileName + "-statement.csv";
        link.click();
        URL.revokeObjectURL(link.href);
        showToast("Your sample statement has been downloaded.");
      });
      bind("periodSelect", "change", event => showToast("Showing sample cash flow for the last " + event.target.value + " months."));
      bind("transactionFilter", "change", () => {
        const searchInput = document.getElementById("searchInput");
        renderTransactions(searchInput ? searchInput.value : "");
      });
      bind("notificationButton", "click", () => showToast("You’re all caught up—no new notifications."));
      bind("supportButton", "click", () => showToast("Demo support: " + bankName.toLowerCase().replace(/\s+/g, "") + "@example.test"));
      bind("cardAction", "click", () => showToast("Card controls are not connected in this demo."));
      bind("spendingInfo", "click", () => showToast("Spending categories are sample data for this month."));
      bind("allTransactions", "click", () => { window.location.href = "activity.html"; });
      bind("freezeCard", "click", event => {
        const card = document.getElementById("managedCard");
        const status = document.getElementById("cardStatus");
        const frozen = event.currentTarget.dataset.frozen !== "true";
        event.currentTarget.dataset.frozen = String(frozen);
        event.currentTarget.textContent = frozen ? "Unfreeze card" : "Freeze card";
        if (card) card.classList.toggle("frozen", frozen);
        if (status) {
          status.textContent = frozen ? "Frozen" : "Active";
          status.classList.toggle("frozen", frozen);
        }
        showToast(frozen ? "Card frozen in this demo." : "Card unfrozen in this demo.");
      });
      document.querySelectorAll(".nav-link[data-target]").forEach(button => button.addEventListener("click", () => {
        const pages = { overview: "index.html", accounts: "accounts.html", cards: "cards.html", transactions: "activity.html", spending: "insights.html" };
        const destination = pages[button.dataset.target];
        if (destination) window.location.href = destination;
      }));
      bind("searchInput", "keydown", event => {
        if (event.key === "Enter" && document.body.dataset.page !== "activity") {
          const query = event.currentTarget.value.trim();
          window.location.href = "activity.html" + (query ? "?q=" + encodeURIComponent(query) : "");
        }
      });
      const searchInput = document.getElementById("searchInput");
      if (searchInput && document.body.dataset.page === "activity") {
        const query = new URLSearchParams(window.location.search).get("q") || "";
        searchInput.value = query;
      }
      renderTransactions(searchInput ? searchInput.value : "");
      updateBalance();
    }());

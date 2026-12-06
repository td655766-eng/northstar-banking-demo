    (function () {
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

      function showToast(message) {
        const toast = document.getElementById("toast");
        toast.textContent = message;
        toast.classList.add("show");
        window.clearTimeout(toastTimer);
        toastTimer = window.setTimeout(() => toast.classList.remove("show"), 2800);
      }

      function renderTransactions(query) {
        const term = (query || "").trim().toLowerCase();
        const shown = transactions.filter(tx => !term || (tx.name + " " + tx.detail).toLowerCase().includes(term));
        if (!shown.length) {
          transactionList.innerHTML = '<div class="empty-state">No transactions match your search.</div>';
          return;
        }
        transactionList.innerHTML = shown.slice(0, 8).map(tx => {
          const amount = (tx.amount < 0 ? "−" : "+") + money(Math.abs(tx.amount));
          return '<div class="transaction"><span class="tx-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7">' + (iconPaths[tx.icon] || iconPaths.transfer) + '</svg></span><span class="tx-info"><strong>' + escapeHtml(tx.name) + '</strong><span>' + escapeHtml(tx.detail) + '</span></span><span class="tx-amount ' + (tx.amount > 0 ? "income" : "") + '">' + amount + '<span>' + (tx.amount > 0 ? "Received" : "Completed") + '</span></span></div>';
        }).join("");
      }

      function escapeHtml(text) {
        return String(text).replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char]));
      }

      function updateBalance() {
        const formatted = money(balance);
        balanceElement.textContent = hiddenBalance ? "••••••••" : formatted;
        availableBalance.textContent = formatted;
        document.getElementById("visibilityButton").setAttribute("aria-label", hiddenBalance ? "Show balance" : "Hide balance");
      }

      function openTransfer() {
        document.getElementById("transferFormView").hidden = false;
        document.getElementById("transferSuccess").hidden = true;
        document.getElementById("formError").textContent = "";
        document.getElementById("transferForm").reset();
        updateBalance();
        dialog.showModal();
        window.setTimeout(() => document.getElementById("recipient").focus(), 0);
      }

      document.querySelectorAll("[data-open-transfer]").forEach(button => button.addEventListener("click", openTransfer));
      document.getElementById("closeDialog").addEventListener("click", () => dialog.close());
      document.getElementById("doneButton").addEventListener("click", () => dialog.close());
      document.getElementById("depositButton").addEventListener("click", () => showToast("For this demo, deposits are not connected to a funding source."));
      document.getElementById("visibilityButton").addEventListener("click", () => {
        hiddenBalance = !hiddenBalance;
        updateBalance();
      });
      document.getElementById("transferForm").addEventListener("submit", event => {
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
      document.getElementById("searchInput").addEventListener("input", event => renderTransactions(event.target.value));
      document.getElementById("statementButton").addEventListener("click", () => {
        const rows = [["Date", "Description", "Category", "Amount (USD)"]].concat(transactions.map(tx => ["2026-12-05", tx.name, tx.detail.split("·").pop().trim(), tx.amount.toFixed(2)]));
        const csv = rows.map(row => row.map(cell => '"' + String(cell).replace(/"/g, '""') + '"').join(",")).join("\r\n");
        const link = document.createElement("a");
        link.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
        link.download = "northstar-statement.csv";
        link.click();
        URL.revokeObjectURL(link.href);
        showToast("Your sample statement has been downloaded.");
      });
      document.getElementById("allTransactions").addEventListener("click", () => {
        document.getElementById("searchInput").value = "";
        renderTransactions("");
        document.getElementById("transactions").scrollIntoView({ behavior: "smooth", block: "start" });
      });
      document.getElementById("periodSelect").addEventListener("change", event => showToast("Showing sample cash flow for the last " + event.target.value + " months."));
      document.getElementById("notificationButton").addEventListener("click", () => showToast("You’re all caught up—no new notifications."));
      document.getElementById("supportButton").addEventListener("click", () => showToast("Demo support: hello@northstar.example"));
      document.getElementById("cardAction").addEventListener("click", () => showToast("Card controls are not connected in this demo."));
      document.getElementById("spendingInfo").addEventListener("click", () => showToast("Spending categories are sample data for this month."));
      document.querySelectorAll(".nav-link[data-target]").forEach(button => button.addEventListener("click", () => {
        const target = document.getElementById(button.dataset.target);
        if (target) target.scrollIntoView({ behavior: "smooth", block: button.dataset.target === "overview" ? "start" : "center" });
        document.querySelectorAll(".nav-link[data-target]").forEach(link => link.classList.toggle("active", link.dataset.target === button.dataset.target));
      }));
      renderTransactions("");
      updateBalance();
    }());

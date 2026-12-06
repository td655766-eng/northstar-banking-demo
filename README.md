# Northstar banking demo

A responsive, static banking dashboard demo. All balances, cards, and transactions are sample data; this project is not connected to a bank.

## Pages

- `index.html` — overview dashboard with summary figures and short previews
- `accounts.html` — checking and savings accounts
- `activity.html` — searchable and filterable transaction list
- `cards.html` — debit card preview and demo freeze control
- `insights.html` — cash-flow chart and spending breakdown

The pages share `style.css` for appearance and `script.js` for interactions.

## Make changes on GitHub

1. Open the [repository](https://github.com/td655766-eng/northstar-banking-demo) and select the file you want to change.
2. Select the pencil icon or **Edit this file**.
3. Make your changes, then select **Commit changes** to save them to the `main` branch.
4. GitHub Pages republishes the site after the commit. The live site is at <https://td655766-eng.github.io/northstar-banking-demo/>.

To change the bank, account-holder, checking-account, or card details, edit the settings near the top of `script.js`. The sample transaction history is in `initialTransactions` in the same file. Positive transaction amounts are money in; negative amounts are money out. These settings only change sample display data; they do not connect to a financial institution. To update layout or colors, edit `style.css`.

For changes on your computer, edit the files in VS Code, save them, then upload the changed files to this repository and commit them.

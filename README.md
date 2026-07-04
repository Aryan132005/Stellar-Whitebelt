# Lumen Send — Stellar Testnet Payment dApp

A minimal, working Stellar dApp built for **Level 1 – White Belt**. It connects to a
Freighter wallet, reads the wallet's XLM balance from the Stellar testnet, and sends a
native XLM payment to any address — with clear success/failure feedback and a link to
the transaction on Stellar Expert.

## Features

- **Connect / disconnect** a Freighter wallet
- **Network check** — warns if Freighter isn't set to Testnet
- **Balance display** — fetches and shows the connected wallet's XLM balance via Horizon,
  with a manual refresh button
- **Unfunded account handling** — detects accounts that don't exist yet on the ledger and
  links to Friendbot to fund them
- **Send payment** — form to send XLM to any address with an optional memo, with
  client-side validation (address format, amount vs. balance)
- **Transaction feedback** — pending / success / error states, transaction hash, and a
  link to view the transaction on the Stellar testnet explorer
- **Error handling** throughout: missing extension, wrong network, rejected signature,
  insufficient balance, invalid address, Horizon/network failures

## Tech stack

- React 18 + TypeScript + Vite
- [`@stellar/stellar-sdk`](https://www.npmjs.com/package/@stellar/stellar-sdk) — building
  and submitting transactions, reading balances from Horizon
- [`@stellar/freighter-api`](https://www.npmjs.com/package/@stellar/freighter-api) —
  connecting to the Freighter browser wallet and requesting signatures
- Stellar **Testnet** (Horizon: `https://horizon-testnet.stellar.org`)

## Project structure

```
src/
  components/
    WalletConnect.tsx      Connect/disconnect UI + network warning
    BalanceDisplay.tsx     Balance fetch/display + Friendbot funding prompt
    SendPayment.tsx        Payment form, validation, sign & submit flow
    TransactionStatus.tsx  Pending/success/error feedback + explorer link
  hooks/
    useWallet.ts           Freighter connection state management
  lib/
    stellar.ts             Horizon queries, transaction building/submission
  App.tsx
  main.tsx
  index.css
```

## Setup instructions (run locally)

### Prerequisites

- [Node.js](https://nodejs.org/) v18 or later
- [Freighter wallet](https://www.freighter.app/) browser extension installed
- Freighter set to **Testnet** (Settings → Network → Test Net inside the extension)

### 1. Clone and install

```bash
cd stellar-payment-dapp
npm install
```

### 2. Run the dev server

```bash
npm run dev
```

Open the printed local URL (typically `http://localhost:5173`) in a browser that has the
Freighter extension installed.

### 3. Fund a testnet account

If you don't already have a funded testnet account:

1. Connect your wallet in the app — Freighter will create/expose your public key.
2. If the balance card shows **"Not funded yet"**, click **Fund it with Friendbot** to receive 10,000 test XLM.
3. Click the refresh icon next to the balance to confirm the funds arrived.

You can also fund any address directly at
[`https://friendbot.stellar.org?addr=<YOUR_PUBLIC_KEY>`](https://friendbot.stellar.org).

### 4. Send a payment

1. Paste a recipient testnet public key (starts with `G...`).
2. Enter an amount (must be less than your available balance).
3. Optionally add a short memo.
4. Click **Send XLM** and approve the signature request in Freighter.
5. Watch the status card update to **Payment confirmed** with the transaction hash and a link to Stellar Expert.

### Build for production

```bash
npm run build
npm run preview
```

## Screenshots

> Replace the placeholders below with real screenshots before submitting (save images in
> a `screenshots/` folder and update the paths).

### 1. Wallet connected state
![Wallet connected](./screenshots/Wallet_Connect_State.png)

### 2. Balance displayed
![Balance displayed](./screenshots/Balance_Displayed.png)

### 3. Successful testnet transaction
![Transaction success](./screenshots/Successful_Transaction.png)

### 4. Transaction result shown to user
![Transaction result](./screenshots/Transaction_Result.png)

### 5. Explorer Verification Link
https://stellar.expert/explorer/testnet/tx/14746980664229888#14746980664229889

## Notes

- This app only ever talks to **Stellar Testnet** — it does not touch mainnet funds.
- All signing happens inside the Freighter extension; this app never has access to
  private keys.
- Built as a Level 1 – White Belt submission focused on Stellar fundamentals: wallets,
  balances, and transactions.
# PayFlow

PayFlow is a frontend payment-checkout demo built with React and TypeScript. It lets you choose a card network, enter demo payment details, view a simulated payment result, and review saved transaction receipts.

> **Demo only:** PayFlow does not process real payments. It does not connect to a bank or payment provider, and no card is charged.

## Features

- Responsive card selection for RuPay, Visa, and Mastercard
- Checkout form with a live card preview and payment summary
- Form validation, including a 16-digit card number, expiry date, three-digit CVV, and payment amount
- Simulated payment outcomes: success, failure, timeout, and connection problem
- Payment-result screens and transaction details
- Transaction history with status filters and receipt details
- Local transaction-history persistence in the browser
- Keyboard-friendly dialogs, confirmation prompts, and status notifications

## Tech stack

- React 19 and TypeScript
- Vite
- Tailwind CSS 4
- Zustand with persistence middleware
- Lucide React

## Getting started

### Requirements

- Node.js and npm

### Install dependencies

```bash
npm install
```

### Run the development server

```bash
npm run dev
```

Open the local URL printed by Vite, usually `http://localhost:5173`.

## Available scripts

```bash
npm run dev      # Start the local development server
npm run build    # Type-check and create a production build in dist/
npm run preview  # Preview the production build locally
npm run lint     # Run Oxlint
```

## Trying the checkout

1. Choose RuPay, Visa, or Mastercard.
2. Enter a cardholder name, any 16-digit card number, a future expiry date, a three-digit CVV, and an amount.
3. Select **Pay Now** and wait for the simulated result.
4. Open **Transactions** to see saved activity. Choose **View details** on a transaction to open its receipt.

The gateway does not verify card ownership, balance, or network-specific card-number rules. Payment results are simulated and may succeed, fail, or time out.

## How payments are simulated

The mock gateway lives in `src/services/mockGateway.ts`. It runs in the browser and randomly selects an outcome:

| Result | Approximate chance | Simulated response |
| --- | ---: | --- |
| Success | 60% | About 2 seconds |
| Failure | 25% | About 2 seconds |
| Timeout | 15% | The client times out after about 6 seconds |

Failure responses use demo messages such as “Card declined.” These results do not represent a real payment authorization.

## Transaction data and privacy

Transaction history is saved in browser LocalStorage by Zustand under `payflow-transactions`. Saved receipts include the transaction ID, amount and currency, card network, last four digits, status, timestamp, and—when applicable—a failure reason.

The app does not save the full card number, CVV, or expiry date in transaction history. Payment form details are held in browser memory while the checkout is active; do not enter real payment credentials.

## Project structure

```text
src/
  components/  Checkout, card, status, and transaction UI
  hooks/       Payment lifecycle, form validation, and dialog behavior
  services/    Simulated payment gateway
  store/       Payment state and persisted transaction history
  types/       Shared TypeScript types
  utils/       Validation, formatting, and transaction helpers
```


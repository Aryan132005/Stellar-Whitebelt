import { useState } from 'react';
import { signTransaction } from '@stellar/freighter-api';
import {
  buildPaymentTransaction,
  submitSignedTransaction,
  isValidStellarAddress,
  NETWORK_PASSPHRASE,
} from '../lib/stellar';
import { TransactionStatus, type TxResult } from './TransactionStatus';

interface Props {
  publicKey: string;
  balance: string | null;
  onSent: () => void;
}

export function SendPayment({ publicKey, balance, onSent }: Props) {
  const [destination, setDestination] = useState('');
  const [amount, setAmount] = useState('');
  const [memo, setMemo] = useState('');
  const [destError, setDestError] = useState<string | null>(null);
  const [amountError, setAmountError] = useState<string | null>(null);
  const [txResult, setTxResult] = useState<TxResult>({ state: 'idle' });

  const availableBalance = balance !== null ? Number(balance) : 0;
  const isSending = txResult.state === 'pending';

  function validate(): boolean {
    let ok = true;
    if (!isValidStellarAddress(destination)) {
      setDestError('Enter a valid Stellar public key (starts with G, 56 characters).');
      ok = false;
    } else {
      setDestError(null);
    }

    const numericAmount = Number(amount);
    if (!amount || isNaN(numericAmount) || numericAmount <= 0) {
      setAmountError('Enter an amount greater than 0.');
      ok = false;
    } else if (balance !== null && numericAmount > availableBalance - 1) {
      // Reserve ~1 XLM as a rough buffer for base reserve + fees on testnet.
      setAmountError('Amount exceeds available balance (a small reserve is kept for fees).');
      ok = false;
    } else {
      setAmountError(null);
    }

    return ok;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;

    setTxResult({ state: 'pending' });
    try {
      const unsignedXdr = await buildPaymentTransaction({
        sourcePublicKey: publicKey,
        destination,
        amount,
        memo,
      });

      const signResult = await signTransaction(unsignedXdr, {
        networkPassphrase: NETWORK_PASSPHRASE,
        address: publicKey,
      });

      if (signResult.error || !signResult.signedTxXdr) {
        setTxResult({
          state: 'error',
          message: signResult.error || 'Signing was cancelled or failed.',
        });
        return;
      }

      const submitted = await submitSignedTransaction(signResult.signedTxXdr);
      setTxResult({ state: 'success', hash: submitted.hash });
      setDestination('');
      setAmount('');
      setMemo('');
      onSent();
    } catch (err: any) {
      setTxResult({
        state: 'error',
        message: err?.message || 'Something went wrong sending the payment.',
      });
    }
  }

  return (
    <div className="card">
      <p className="section-label">Send Payment</p>
      <form onSubmit={handleSubmit}>
        <div className="field">
          <label htmlFor="destination">Recipient address</label>
          <input
            id="destination"
            placeholder="GABCD...WXYZ"
            value={destination}
            onChange={(e) => setDestination(e.target.value)}
            disabled={isSending}
            autoComplete="off"
            spellCheck={false}
          />
          {destError && <p className="field-error">{destError}</p>}
        </div>

        <div className="field">
          <label htmlFor="amount">Amount (XLM)</label>
          <input
            id="amount"
            placeholder="10.0"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            disabled={isSending}
            inputMode="decimal"
          />
          {amountError && <p className="field-error">{amountError}</p>}
          {!amountError && balance !== null && (
            <p className="field-hint">
              Available: {Number(balance).toFixed(4)} XLM ·{' '}
              <button
                type="button"
                onClick={() => setAmount(Math.max(availableBalance - 1, 0).toFixed(4))}
              >
                use max
              </button>
            </p>
          )}
        </div>

        <div className="field">
          <label htmlFor="memo">Memo (optional)</label>
          <input
            id="memo"
            placeholder="For coffee ☕"
            value={memo}
            onChange={(e) => setMemo(e.target.value)}
            disabled={isSending}
            maxLength={28}
          />
        </div>

        <button type="submit" className="btn btn-primary btn-block" disabled={isSending}>
          {isSending ? 'Sending…' : 'Send XLM'}
        </button>
      </form>

      <TransactionStatus result={txResult} />
    </div>
  );
}

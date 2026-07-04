import { explorerTxUrl } from '../lib/stellar';

export type TxResult =
  | { state: 'idle' }
  | { state: 'pending' }
  | { state: 'success'; hash: string }
  | { state: 'error'; message: string };

export function TransactionStatus({ result }: { result: TxResult }) {
  if (result.state === 'idle') return null;

  if (result.state === 'pending') {
    return (
      <div className="tx-status pending">
        <span className="orb busy" aria-hidden="true" style={{ marginTop: 4 }} />
        <div>
          <p className="tx-status-title">Sending payment…</p>
          <p style={{ margin: 0, color: 'var(--text-muted)' }}>
            Waiting for Freighter signature and Horizon confirmation.
          </p>
        </div>
      </div>
    );
  }

  if (result.state === 'success') {
    return (
      <div className="tx-status success">
        <span className="orb live" aria-hidden="true" style={{ marginTop: 4 }} />
        <div>
          <p className="tx-status-title">Payment confirmed</p>
          <p style={{ margin: 0, color: 'var(--text-muted)' }}>
            Your transaction was submitted and confirmed on Stellar testnet.
          </p>
          <span className="tx-hash">{result.hash}</span>
          <div style={{ marginTop: 8 }}>
            <a href={explorerTxUrl(result.hash)} target="_blank" rel="noreferrer">
              View on Stellar Expert →
            </a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="tx-status error">
      <span className="orb error" aria-hidden="true" style={{ marginTop: 4 }} />
      <div>
        <p className="tx-status-title">Payment failed</p>
        <p style={{ margin: 0, color: 'var(--text-muted)' }}>{result.message}</p>
      </div>
    </div>
  );
}

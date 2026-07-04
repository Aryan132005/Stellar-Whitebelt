import { FRIENDBOT_URL } from '../lib/stellar';

interface Props {
  balance: string | null;
  loading: boolean;
  onRefresh: () => void;
  publicKey: string;
}

export function BalanceDisplay({ balance, loading, onRefresh, publicKey }: Props) {
  const isUnfunded = balance === null && !loading;
  const friendbotLink = `${FRIENDBOT_URL}?addr=${encodeURIComponent(publicKey)}`;

  return (
    <div className="card">
      <p className="section-label">Balance</p>
      <div className="balance-row">
        <div>
          {loading ? (
            <span className="balance-amount" style={{ color: 'var(--text-muted)' }}>
              …
            </span>
          ) : isUnfunded ? (
            <span className="balance-amount" style={{ fontSize: 20, color: 'var(--text-muted)' }}>
              Not funded yet
            </span>
          ) : (
            <>
              <span className="balance-amount">{Number(balance).toFixed(4)}</span>
              <span className="balance-unit">XLM</span>
            </>
          )}
        </div>
        <button
          className={`icon-btn${loading ? ' spinning' : ''}`}
          onClick={onRefresh}
          disabled={loading}
          aria-label="Refresh balance"
          title="Refresh balance"
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path
              d="M13.5 8A5.5 5.5 0 1 1 11.9 4.1M13.5 2v3.5H10"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </div>

      {isUnfunded && (
        <div className="fund-note">
          This account doesn't exist on the testnet ledger yet.{' '}
          <a href={friendbotLink} target="_blank" rel="noreferrer">
            Fund it with Friendbot
          </a>{' '}
          to receive 10,000 test XLM, then refresh.
        </div>
      )}
    </div>
  );
}

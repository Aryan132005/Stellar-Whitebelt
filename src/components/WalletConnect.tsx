import type { WalletState } from '../hooks/useWallet';
import { truncateAddress, explorerAccountUrl } from '../lib/stellar';

interface Props {
  wallet: WalletState;
  freighterInstalled: boolean | null;
  onConnect: () => void;
  onDisconnect: () => void;
}

export function WalletConnect({ wallet, freighterInstalled, onConnect, onDisconnect }: Props) {
  const orbClass =
    wallet.status === 'connecting'
      ? 'orb busy'
      : wallet.status === 'connected' && !wallet.isWrongNetwork
      ? 'orb live'
      : wallet.status === 'error' || wallet.isWrongNetwork
      ? 'orb error'
      : 'orb';

  if (wallet.status === 'connected' && wallet.publicKey) {
    return (
      <div className="card">
        <p className="section-label">Wallet</p>
        <div className="wallet-row">
          <div className="wallet-status">
            <span className={orbClass} aria-hidden="true" />
            <div>
              <a
                className="wallet-address"
                href={explorerAccountUrl(wallet.publicKey)}
                target="_blank"
                rel="noreferrer"
              >
                {truncateAddress(wallet.publicKey)}
              </a>
              <div className="wallet-network">
                {wallet.network || 'UNKNOWN NETWORK'}
              </div>
            </div>
          </div>
          <button className="btn btn-ghost" onClick={onDisconnect}>
            Disconnect
          </button>
        </div>
        {wallet.isWrongNetwork && (
          <p className="field-error" style={{ marginTop: 12 }}>
            {wallet.error}
          </p>
        )}
      </div>
    );
  }

  return (
    <div className="card">
      <div className="empty-state">
        <span className={orbClass} aria-hidden="true" style={{ margin: '0 auto 14px' }} />
        <p>
          {freighterInstalled === false
            ? 'Freighter extension not detected. Install it to connect a testnet wallet.'
            : 'Connect your Freighter wallet to view your balance and send a testnet payment.'}
        </p>
        {freighterInstalled === false ? (
          <a
            className="btn btn-primary"
            href="https://www.freighter.app/"
            target="_blank"
            rel="noreferrer"
          >
            Install Freighter
          </a>
        ) : (
          <button
            className="btn btn-primary"
            onClick={onConnect}
            disabled={wallet.status === 'connecting'}
          >
            {wallet.status === 'connecting' ? 'Connecting…' : 'Connect Wallet'}
          </button>
        )}
        {wallet.status === 'error' && wallet.error && (
          <p className="field-error" style={{ marginTop: 14 }}>
            {wallet.error}
          </p>
        )}
      </div>
    </div>
  );
}

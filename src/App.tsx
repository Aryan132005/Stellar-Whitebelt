import { useCallback, useEffect, useState } from 'react';
import { useWallet } from './hooks/useWallet';
import { getXlmBalance } from './lib/stellar';
import { WalletConnect } from './components/WalletConnect';
import { BalanceDisplay } from './components/BalanceDisplay';
import { SendPayment } from './components/SendPayment';

function LumenMark() {
  return (
    <svg className="logo-mark" viewBox="0 0 34 34" fill="none">
      <circle cx="17" cy="17" r="16" stroke="#F2C14E" strokeWidth="1.4" opacity="0.5" />
      <circle cx="17" cy="17" r="5" fill="#F2C14E" />
      <circle cx="17" cy="17" r="10.5" stroke="#F2C14E" strokeWidth="1" opacity="0.35" />
    </svg>
  );
}

export default function App() {
  const { wallet, freighterInstalled, connect, disconnect } = useWallet();
  const [balance, setBalance] = useState<string | null>(null);
  const [balanceLoading, setBalanceLoading] = useState(false);

  const refreshBalance = useCallback(async () => {
    if (!wallet.publicKey) return;
    setBalanceLoading(true);
    try {
      const bal = await getXlmBalance(wallet.publicKey);
      setBalance(bal);
    } catch {
      setBalance(null);
    } finally {
      setBalanceLoading(false);
    }
  }, [wallet.publicKey]);

  useEffect(() => {
    if (wallet.status === 'connected' && wallet.publicKey) {
      refreshBalance();
    } else {
      setBalance(null);
    }
  }, [wallet.status, wallet.publicKey, refreshBalance]);

  const canTransact = wallet.status === 'connected' && !wallet.isWrongNetwork && wallet.publicKey;

  return (
    <div className="app">
      <header className="header">
        <LumenMark />
        <div>
          <h1>Lumen Send</h1>
          <p className="tagline">Send XLM on Stellar Testnet</p>
        </div>
      </header>

      <WalletConnect
        wallet={wallet}
        freighterInstalled={freighterInstalled}
        onConnect={connect}
        onDisconnect={disconnect}
      />

      {canTransact && wallet.publicKey && (
        <>
          <BalanceDisplay
            balance={balance}
            loading={balanceLoading}
            onRefresh={refreshBalance}
            publicKey={wallet.publicKey}
          />
          <SendPayment publicKey={wallet.publicKey} balance={balance} onSent={refreshBalance} />
        </>
      )}

      <p className="footer-note">Stellar Testnet · Level 1 White Belt Submission</p>
    </div>
  );
}

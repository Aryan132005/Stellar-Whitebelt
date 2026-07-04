import { useCallback, useEffect, useState } from 'react';
import {
  isConnected as freighterIsInstalled,
  requestAccess,
  getAddress,
  getNetwork,
} from '@stellar/freighter-api';

export type WalletState = {
  status: 'disconnected' | 'connecting' | 'connected' | 'error';
  publicKey: string | null;
  network: string | null;
  isWrongNetwork: boolean;
  error: string | null;
};

const EXPECTED_NETWORK = 'TESTNET';

const initialState: WalletState = {
  status: 'disconnected',
  publicKey: null,
  network: null,
  isWrongNetwork: false,
  error: null,
};

export function useWallet() {
  const [wallet, setWallet] = useState<WalletState>(initialState);
  const [freighterInstalled, setFreighterInstalled] = useState<boolean | null>(null);

  useEffect(() => {
    freighterIsInstalled()
      .then((res) => setFreighterInstalled(Boolean(res?.isConnected)))
      .catch(() => setFreighterInstalled(false));
  }, []);

  const connect = useCallback(async () => {
    setWallet((w) => ({ ...w, status: 'connecting', error: null }));
    try {
      const installed = await freighterIsInstalled();
      if (!installed?.isConnected) {
        setWallet({
          ...initialState,
          status: 'error',
          error: 'Freighter is not installed. Install the extension to continue.',
        });
        return;
      }

      const accessResult = await requestAccess();
      if (accessResult.error) {
        setWallet({
          ...initialState,
          status: 'error',
          error: accessResult.error || 'Wallet access was denied.',
        });
        return;
      }

      const addressResult = await getAddress();
      if (addressResult.error || !addressResult.address) {
        setWallet({
          ...initialState,
          status: 'error',
          error: addressResult.error || 'Could not read wallet address.',
        });
        return;
      }

      const networkResult = await getNetwork();
      const network = networkResult.network || null;
      const isWrongNetwork = network !== null && network !== EXPECTED_NETWORK;

      setWallet({
        status: 'connected',
        publicKey: addressResult.address,
        network,
        isWrongNetwork,
        error: isWrongNetwork
          ? `Freighter is set to ${network}. Switch it to Testnet in the extension settings.`
          : null,
      });
    } catch (err: any) {
      setWallet({
        ...initialState,
        status: 'error',
        error: err?.message || 'Failed to connect to Freighter.',
      });
    }
  }, []);

  const disconnect = useCallback(() => {
    setWallet(initialState);
  }, []);

  return { wallet, freighterInstalled, connect, disconnect };
}

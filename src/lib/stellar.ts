import {
  Horizon,
  TransactionBuilder,
  Networks,
  Operation,
  Asset,
  Memo,
  BASE_FEE,
} from '@stellar/stellar-sdk';

export const HORIZON_TESTNET_URL = 'https://horizon-testnet.stellar.org';
export const FRIENDBOT_URL = 'https://friendbot.stellar.org';
export const NETWORK_PASSPHRASE = Networks.TESTNET;

export const server = new Horizon.Server(HORIZON_TESTNET_URL);

export class StellarError extends Error {}

/**
 * Fetch the native XLM balance for a given public key.
 * Returns null if the account does not exist yet on the ledger (unfunded).
 */
export async function getXlmBalance(publicKey: string): Promise<string | null> {
  try {
    const account = await server.loadAccount(publicKey);
    const native = account.balances.find((b) => b.asset_type === 'native');
    return native ? native.balance : '0';
  } catch (err: any) {
    if (err?.response?.status === 404) {
      // Account not found on testnet ledger yet — needs Friendbot funding.
      return null;
    }
    throw new StellarError(err?.message || 'Failed to fetch balance from Horizon.');
  }
}

/** Basic Stellar public key (G...) shape check before we bother hitting the network. */
export function isValidStellarAddress(address: string): boolean {
  return /^G[A-Z2-7]{55}$/.test(address.trim());
}

interface BuildPaymentParams {
  sourcePublicKey: string;
  destination: string;
  amount: string;
  memo?: string;
}

/**
 * Build an unsigned Stellar payment transaction (native XLM), ready to be
 * handed to Freighter for signing.
 */
export async function buildPaymentTransaction({
  sourcePublicKey,
  destination,
  amount,
  memo,
}: BuildPaymentParams): Promise<string> {
  const sourceAccount = await server.loadAccount(sourcePublicKey);

  const builder = new TransactionBuilder(sourceAccount, {
    fee: BASE_FEE,
    networkPassphrase: NETWORK_PASSPHRASE,
  })
    .addOperation(
      Operation.payment({
        destination: destination.trim(),
        asset: Asset.native(),
        amount: amount.trim(),
      })
    )
    .setTimeout(60);

  if (memo && memo.trim().length > 0) {
    builder.addMemo(Memo.text(memo.trim().slice(0, 28)));
  }

  const transaction = builder.build();
  return transaction.toXDR();
}

/** Submit a signed transaction XDR to Horizon testnet. */
export async function submitSignedTransaction(signedXdr: string) {
  const transaction = TransactionBuilder.fromXDR(signedXdr, NETWORK_PASSPHRASE);
  try {
    const result = await server.submitTransaction(transaction);
    return result;
  } catch (err: any) {
    const resultCodes = err?.response?.data?.extras?.result_codes;
    if (resultCodes) {
      throw new StellarError(
        `Transaction failed: ${resultCodes.transaction || ''} ${(
          resultCodes.operations || []
        ).join(', ')}`.trim()
      );
    }
    throw new StellarError(err?.message || 'Transaction submission failed.');
  }
}

export function explorerTxUrl(hash: string): string {
  return `https://stellar.expert/explorer/testnet/tx/${hash}`;
}

export function explorerAccountUrl(publicKey: string): string {
  return `https://stellar.expert/explorer/testnet/account/${publicKey}`;
}

export function truncateAddress(address: string): string {
  if (address.length <= 12) return address;
  return `${address.slice(0, 4)}...${address.slice(-4)}`;
}

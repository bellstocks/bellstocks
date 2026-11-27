import { bsc } from 'viem/chains';
import { assetQueue } from './bsc-assets';
import deployment from '../../../evidence/deploy/mainnet-56.json';
import { isBscDeploymentReady } from '../lib/bsc-deployment.mjs';

export const CHAIN_ID = 56;
export const EXPLORER = 'https://bscscan.com';
export const PUBLIC_RPC = process.env.NEXT_PUBLIC_BSC_RPC_URL || 'https://bsc-dataseed.bnbchain.org';
// No fallback to the upstream Robinhood keeper.
export const KEEPER_URL = (process.env.NEXT_PUBLIC_BSC_KEEPER_URL || '').replace(/\/$/, '');
export const bscMainnet = { ...bsc, rpcUrls: { default: { http: [PUBLIC_RPC] } } };
export const DEPLOYMENT_READY = isBscDeploymentReady(deployment);
export const LIVE_READY = DEPLOYMENT_READY && !assetQueue.activationPending && Boolean(KEEPER_URL);
export const DEPLOYMENT_MESSAGE = 'BSC live trading is unavailable until BELL contracts, admitted tokens, and the BSC keeper are configured.';
export function requireBscDeployment() {
  if (!LIVE_READY) throw new Error(DEPLOYMENT_MESSAGE);
}

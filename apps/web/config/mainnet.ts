import { CHAIN_ID, EXPLORER, KEEPER_URL } from './network';
export { CHAIN_ID, EXPLORER, KEEPER_URL };
export const explorerAddress = (address: string) => EXPLORER + '/address/' + address;
export const explorerTx = (hash: string) => EXPLORER + '/tx/' + hash;
export type ContractRow = { name: string; detail: string; address: string; verified: boolean; external?: boolean };
export type ContractGroup = { id: string; title: string; blurb: string; rows: ContractRow[] };
// Publish only BSC deployments here after chain-specific verification.
export const CONTRACT_GROUPS: ContractGroup[] = [];
export const HOOK_FALLBACK: { pair: string; hook: string }[] = [];
export const HOOK_FLAGS = ['beforeInitialize', 'beforeAddLiquidity', 'afterAddLiquidity', 'beforeSwap', 'afterSwap'] as const;
// Set the official BSC token contract address here after launch.
export const BELL_TOKEN = '';
export const VERIFIED_COUNT = 0;
export const BELL_CONTRACT_COUNT = 0;

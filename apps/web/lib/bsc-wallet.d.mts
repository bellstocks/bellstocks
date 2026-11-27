import type { EIP1193Provider } from 'viem';
export function guardBscWrites(provider: EIP1193Provider, assertReady: () => void): EIP1193Provider;

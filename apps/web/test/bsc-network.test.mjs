import assert from 'node:assert/strict';
import { test } from 'node:test';
import { bsc } from 'viem/chains';
import { readFileSync } from 'node:fs';
import { switchToBsc } from '../lib/switch-chain.mjs';
import { guardBscWrites } from '../lib/bsc-wallet.mjs';
import { isBscDeploymentReady } from '../lib/bsc-deployment.mjs';

test('BSC activation rejects incomplete, wrong-chain and placeholder deployments', () => {
  const template = JSON.parse(readFileSync(new URL('../../../evidence/deploy/mainnet-56.json', import.meta.url)));
  assert.equal(isBscDeploymentReady(template), false);
  assert.equal(isBscDeploymentReady({ chainId: 56, status: 'PRODUCTION', deploymentBlock: '123' }), false);
  const configured = Object.fromEntries(Object.entries(template).map(([key, value]) =>
    [key, typeof value === 'string' && value.startsWith('0x') ? '0x' + '1'.repeat(40) : value]));
  Object.assign(configured, { status: 'PRODUCTION', deploymentBlock: '123' });
  assert.equal(isBscDeploymentReady(configured), true);
  for (const override of [{ chainId: 4663 }, { router: undefined }, { weth: '0x' + '0'.repeat(40) }, { deploymentBlock: '0' }]) {
    assert.equal(isBscDeploymentReady({ ...configured, ...override }), false);
  }
});

test('BSC switch requests chain 56', async () => {
  const calls = [];
  await switchToBsc({ request: async args => { calls.push(args); } }, bsc);
  assert.deepEqual(calls, [{ method: 'wallet_switchEthereumChain', params: [{ chainId: '0x38' }] }]);
});

test('unknown BSC network is added with BNB metadata and switched again', async () => {
  const calls = [];
  await switchToBsc({ request: async args => {
    calls.push(args);
    if (calls.length === 1) throw Object.assign(new Error('unknown chain'), { code: 4902 });
  } }, bsc);
  assert.deepEqual(calls.map(c => c.method), ['wallet_switchEthereumChain', 'wallet_addEthereumChain', 'wallet_switchEthereumChain']);
  assert.equal(calls[1].params[0].chainId, '0x38');
  assert.equal(calls[1].params[0].nativeCurrency.symbol, 'BNB');
  assert.deepEqual(calls[1].params[0].blockExplorerUrls, ['https://bscscan.com']);
});

test('switch rejection does not attempt network registration', async () => {
  const calls = [];
  await assert.rejects(switchToBsc({ request: async args => {
    calls.push(args);
    throw Object.assign(new Error('rejected'), { code: 4001 });
  } }, bsc), /rejected/);
  assert.equal(calls.length, 1);
});

test('unconfigured deployment blocks writes before contacting a wallet', async () => {
  const calls = [];
  const provider = guardBscWrites({ request: async args => { calls.push(args); } }, () => { throw new Error('BSC configuration pending'); });
  for (const method of ['eth_sendTransaction', 'eth_sendRawTransaction', 'eth_signTransaction', 'eth_signTypedData', 'eth_signTypedData_v4', 'wallet_sendCalls']) {
    await assert.rejects(provider.request({ method }), /configuration pending/);
  }
  assert.deepEqual(calls, []);
});

test('chain change after connection blocks a transaction', async () => {
  const calls = [];
  const provider = guardBscWrites({ request: async args => { calls.push(args); return '0x1237'; } }, () => {});
  await assert.rejects(provider.request({ method: 'eth_sendTransaction', params: [{}] }), /BNB Smart Chain/);
  assert.deepEqual(calls, [{ method: 'eth_chainId' }]);
});

test('configured BSC forwards writes; deployment is not required for reads', async () => {
  const calls = [];
  const underlying = { request: async args => { calls.push(args); return args.method === 'eth_chainId' ? '0x38' : '0xabc'; } };
  const ready = guardBscWrites(underlying, () => {});
  assert.equal(await ready.request({ method: 'eth_sendTransaction', params: [{}] }), '0xabc');
  assert.equal(calls.length, 2);
  const pending = guardBscWrites(underlying, () => { throw new Error('pending'); });
  assert.equal(await pending.request({ method: 'eth_getBalance', params: [] }), '0xabc');
});

test('BSC runtime uses a chain-specific deployment and does not import upstream contracts', () => {
  const deployment = JSON.parse(readFileSync(new URL('../../../evidence/deploy/mainnet-56.json', import.meta.url)));
  assert.equal(deployment.chainId, 56);
  for (const file of ['../lib/wallet.tsx', '../lib/wallet-options.ts', '../lib/mainnet-live.ts', '../lib/mainnet-create-flow.ts', '../config/mainnet.ts']) {
    const source = readFileSync(new URL(file, import.meta.url), 'utf8');
    assert.doesNotMatch(source, /mainnet-4663|rpc\.mainnet\.chain\.robinhood|bell-keeper-b|0x1237/);
  }
});

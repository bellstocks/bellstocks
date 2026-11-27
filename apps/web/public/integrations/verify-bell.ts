#!/usr/bin/env node
// Read-only preflight. Run from the repository root with Node.js 22.18+.
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { createPublicClient, http } from 'viem';
import { bsc } from 'viem/chains';
import { isBscDeploymentReady } from '../../lib/bsc-deployment.mjs';

const deployment = JSON.parse(await readFile(resolve('evidence/deploy/mainnet-56.json'), 'utf8'));
if (!isBscDeploymentReady(deployment)) throw new Error('BSC deployment is incomplete; configure and verify mainnet-56.json first.');
const client = createPublicClient({
  chain: bsc,
  transport: http(process.env.NEXT_PUBLIC_BSC_RPC_URL || bsc.rpcUrls.default.http[0]),
});
if (await client.getChainId() !== 56) throw new Error('RPC must target BNB Smart Chain mainnet (56).');
const blockNumber = await client.getBlockNumber();
if (blockNumber < BigInt(deployment.deploymentBlock)) throw new Error('RPC has not reached the deployment block.');
for (const key of ['permit2', 'safetyController', 'assetRegistry', 'calendarRegistry', 'sessionRegistry', 'poolManager', 'positionManager', 'hookDeployer', 'poolFactory', 'weth', 'router', 'modeEvaluator', 'policyOracle', 'auctionRegistry', 'auctionFactoryModule', 'feeToken']) {
  const address = deployment[key];
  const code = await client.getBytecode({ address, blockNumber });
  if (!code || code === '0x') throw new Error(key + ' has no bytecode on BSC: ' + address);
  console.log(key + ': https://bscscan.com/address/' + address);
}
console.log('BSC bytecode preflight passed at block ' + blockNumber + '. Source equivalence and protocol behavior require separate verification.');

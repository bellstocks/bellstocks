// Validate every transaction dependency explicitly; missing fields must fail closed.
const REQUIRED_CONTRACTS = [
  'deployer', 'treasury', 'serviceRecipient', 'permit2', 'safetyController',
  'assetRegistry', 'calendarRegistry', 'sessionRegistry', 'poolManager',
  'positionManager', 'hookDeployer', 'poolFactory', 'weth', 'router',
  'modeEvaluator', 'policyOracle', 'auctionRegistry', 'auctionFactoryModule', 'feeToken',
];

export function isBscDeploymentReady(deployment) {
  return deployment?.chainId === 56
    && deployment.status === 'PRODUCTION'
    && /^[1-9][0-9]*$/.test(String(deployment.deploymentBlock ?? ''))
    && REQUIRED_CONTRACTS.every(key =>
      /^0x[0-9a-fA-F]{40}$/.test(deployment[key] ?? '')
      && !/^0x0{40}$/i.test(deployment[key]));
}

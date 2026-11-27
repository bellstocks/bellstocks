/** Guard every wallet transaction/signature, including raw sendTransaction paths. */
export function guardBscWrites(provider, assertReady) {
  return {
    async request(args) {
      if (['eth_sendTransaction', 'eth_sendRawTransaction', 'eth_signTransaction', 'eth_signTypedData', 'eth_signTypedData_v4', 'wallet_sendCalls'].includes(args.method)) {
        assertReady();
        const chainId = Number(BigInt(String(await provider.request({ method: 'eth_chainId' }))));
        if (chainId !== 56) throw new Error('Switch your wallet to BNB Smart Chain Mainnet (56).');
      }
      return provider.request(args);
    },
  };
}

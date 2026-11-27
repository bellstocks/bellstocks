/** EIP-3326 switching with EIP-3085 registration for wallets without BSC. */
export async function switchToBsc(provider, chain) {
  const chainId = '0x' + chain.id.toString(16);
  try {
    await provider.request({ method: 'wallet_switchEthereumChain', params: [{ chainId }] });
  } catch (error) {
    if (Number(error?.code ?? error?.data?.originalError?.code) !== 4902) throw error;
    await provider.request({ method: 'wallet_addEthereumChain', params: [{
      chainId, chainName: chain.name, nativeCurrency: chain.nativeCurrency,
      rpcUrls: [...chain.rpcUrls.default.http],
      blockExplorerUrls: [chain.blockExplorers.default.url],
    }] });
    await provider.request({ method: 'wallet_switchEthereumChain', params: [{ chainId }] });
  }
}

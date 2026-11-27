const MAINNET_TOKEN_MARKS: Record<string, { src: string }> = {
  AAPL: { src: '/assets/tokens/aapl.svg' },
  TSLA: { src: '/assets/tokens/tsla.svg' },
  NVDA: { src: '/assets/tokens/nvda.svg' },
  MSFT: { src: '/assets/tokens/msft.svg' },
  AMZN: { src: '/assets/tokens/amazon.svg' },
  PLTR: { src: '/assets/tokens/palantir.svg' },
  ANT: { src: '/assets/tokens/ant.png' },
  SPY: { src: '/assets/tokens/spy.svg' },
  PONS: { src: '/assets/tokens/pons.png' },
  MEME: { src: '/assets/tokens/meme.png' },
  ETH: { src: '/assets/tokens/weth.png' },
  WETH: { src: '/assets/tokens/weth.png' },
  USDG: { src: '/assets/tokens/usdg.png' },
};

export function TokenLogo({ symbol, size = 28 }: { symbol: string; size?: number }) {
  const normalized = symbol.toUpperCase();
  const token = MAINNET_TOKEN_MARKS[normalized];
  const src = token?.src;
  const isNativeAsset = normalized === 'ETH' || normalized === 'WETH' || normalized === 'USDG';

  if (!src) {
    return (
      <span className="app-token-logo" style={{ width: size, height: size }} aria-hidden="true">
        <span className="app-token-fallback">{normalized}</span>
      </span>
    );
  }

  return (
    <span
      className={`app-token-logo${isNativeAsset ? ' app-token-logo--native' : ''}`}
      style={{ width: size, height: size }}
      data-chain-id="56"
      title={`${normalized} - illustrative asset icon`}
      aria-hidden="true"
    >
      <img src={src} alt="" decoding="async" />
    </span>
  );
}

export function TokenPair({ symbols, size = 30 }: { symbols: [string, string]; size?: number }) {
  return (
    <span className="app-token-pair" role="img" aria-label={symbols.join(' / ')}>
      <TokenLogo symbol={symbols[0]} size={size} />
      <TokenLogo symbol={symbols[1]} size={size} />
    </span>
  );
}

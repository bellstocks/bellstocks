'use client';

import { useMemo, useState } from 'react';
import { Check, Clipboard, ExternalLink, Layers, Search, ShieldCheck } from 'lucide-react';
import { TokenLogo } from '@/components/ui/TokenLogo';

type Category = 'all' | 'core' | 'registries' | 'tokens' | 'governance';

interface ContractRecord {
  name: string;
  category: 'core' | 'registries' | 'tokens' | 'governance';
  tag: string;
  address: string;
  symbol?: string;
  description: string;
}

const CONTRACTS: ContractRecord[] = [];

const CATEGORY_TABS: { id: Category; label: string }[] = [
  { id: 'all', label: 'All Active' },
  { id: 'core', label: 'Core Protocol' },
  { id: 'registries', label: 'Registries & Oracles' },
  { id: 'tokens', label: 'Admitted Tokens' },
  { id: 'governance', label: 'Accounts & Roles' },
];

export function DeployedContracts() {
  const [selectedCategory, setSelectedCategory] = useState<Category>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedAddress, setCopiedAddress] = useState<string | null>(null);

  const filteredContracts = useMemo(() => {
    return CONTRACTS.filter((item) => {
      const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory;
      if (!matchesCategory) return false;
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase().trim();
      return (
        item.name.toLowerCase().includes(q) ||
        item.address.toLowerCase().includes(q) ||
        item.tag.toLowerCase().includes(q) ||
        (item.symbol && item.symbol.toLowerCase().includes(q)) ||
        item.description.toLowerCase().includes(q)
      );
    });
  }, [selectedCategory, searchQuery]);

  async function handleCopy(address: string) {
    try {
      await navigator.clipboard.writeText(address);
      setCopiedAddress(address);
      window.setTimeout(() => setCopiedAddress(null), 1500);
    } catch {
      // fallback
    }
  }

  return (
    <section className="app-contracts-section" id="contracts" aria-labelledby="contracts-heading">
      <div className="app-contracts-section__header">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-ion">
            BNB Smart Chain Mainnet · Chain ID 56
          </p>
          <h2 id="contracts-heading" className="mt-2 font-display text-[26px] font-semibold tracking-[-0.03em] text-ink sm:text-[32px]">
            BSC Contracts ? Configuration pending
          </h2>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted">
            BSC contract and token addresses will appear after deployment configuration.
            Live trading is unavailable until configuration is complete.
          </p>
        </div>

        {/* Quick Stats Pill */}
        <div className="app-contracts-section__stats">
          <div>
            <span>NETWORK</span>
            <strong>BNB Smart Chain 56</strong>
          </div>
          <div>
            <span>ACTIVE DEPLOYS</span>
            <strong>{CONTRACTS.length} Addresses</strong>
          </div>
          <div>
            <span>ARCHITECTURE</span>
            <strong>Uniswap v4 Hooks</strong>
          </div>
        </div>
      </div>

      {/* Control Bar: Tabs + Search */}
      <div className="app-contracts-controls">
        <div className="app-contracts-tabs" role="tablist">
          {CATEGORY_TABS.map((tab) => {
            const count = tab.id === 'all'
              ? CONTRACTS.length
              : CONTRACTS.filter((c) => c.category === tab.id).length;
            const active = selectedCategory === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedCategory(tab.id)}
                className={`app-contracts-tab${active ? ' is-active' : ''}`}
              >
                <span>{tab.label}</span>
                <span className="app-contracts-tab__count">{count}</span>
              </button>
            );
          })}
        </div>

        <div className="app-contracts-search">
          <Search size={14} className="text-dim" aria-hidden="true" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by name, symbol, or 0x address…"
            aria-label="Filter contracts"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="font-mono text-[10px] uppercase text-dim hover:text-ink"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Contracts Grid */}
      <div className="app-contracts-grid">
        {filteredContracts.map((item) => {
          const isCopied = copiedAddress === item.address;
          return (
            <article key={item.address + item.name} className="app-contract-card">
              <div className="app-contract-card__top">
                <div className="flex items-center gap-3 min-w-0">
                  {item.symbol ? (
                    <TokenLogo symbol={item.symbol} size={28} />
                  ) : (
                    <div className="app-contract-card__icon" aria-hidden="true">
                      {item.category === 'core' ? (
                        <Layers size={16} />
                      ) : item.category === 'governance' ? (
                        <ShieldCheck size={16} />
                      ) : (
                        <span className="font-mono text-[11px] font-bold">0x</span>
                      )}
                    </div>
                  )}
                  <div className="min-w-0">
                    <h3 className="truncate font-display text-base font-semibold text-ink">
                      {item.name}
                    </h3>
                    <span className="app-contract-card__tag">{item.tag}</span>
                  </div>
                </div>

                <a
                  href={`https://bscscan.com/address/${item.address}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="app-contract-card__explorer"
                  title="View on BNB Smart Chain Blockscout Explorer"
                >
                  <span>Explorer</span>
                  <ExternalLink size={12} aria-hidden="true" />
                </a>
              </div>

              <p className="app-contract-card__desc">{item.description}</p>

              <div className="app-contract-card__address-bar">
                <code title={item.address}>{item.address}</code>
                <button
                  type="button"
                  onClick={() => void handleCopy(item.address)}
                  className={`app-contract-card__copy${isCopied ? ' is-copied' : ''}`}
                  aria-label={`Copy address for ${item.name}`}
                >
                  {isCopied ? (
                    <>
                      <Check size={12} aria-hidden="true" />
                      <span>Copied!</span>
                    </>
                  ) : (
                    <>
                      <Clipboard size={12} aria-hidden="true" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {filteredContracts.length === 0 && (
        <div className="app-contracts-empty">
          <p className="text-sm text-muted">No contracts matching &ldquo;{searchQuery}&rdquo;.</p>
        </div>
      )}
    </section>
  );
}

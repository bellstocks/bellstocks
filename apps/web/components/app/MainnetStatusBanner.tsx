import manifest from '../../../../evidence/deploy/mainnet-56.json';
import { LIVE_READY, DEPLOYMENT_MESSAGE } from '@/config/network';
import { MainnetSessionFeedStatus } from './MainnetSessionFeedStatus';

const contracts = Object.entries(manifest)
  .filter(([key, value]) => key !== 'status' && key !== 'note' && key !== 'chainId' && key !== 'deployer' && key !== 'treasury' && key !== 'serviceRecipient' && typeof value === 'string' && value.startsWith('0x') && !/^0x0{40}$/i.test(value)) as Array<[string, string]>;

const label = (key: string) => key.replace(/([A-Z])/g, ' $1').replace(/^./, (c) => c.toUpperCase());

export function MainnetStatusBanner() {
  return (
    <section className="app-mainnet-status" aria-label="Mainnet deployment status">
      <div className="app-mainnet-status__row">
        <div className="app-mainnet-status__network">
          <strong>BNB Smart Chain</strong>
          <span>Mainnet · 56</span>
        </div>
        <span className="app-mainnet-status__deployment">{LIVE_READY ? 'Contracts configured' : 'BSC configuration pending'}</span>
        <MainnetSessionFeedStatus />
        <a className="app-mainnet-status__explorer" href="https://bscscan.com/" target="_blank" rel="noreferrer noopener">Explorer <span aria-hidden="true">↗</span></a>
        <details className="app-mainnet-status__details">
          <summary>Network details</summary>
          <div className="app-mainnet-status__details-panel">
            <p className="app-mainnet-status__disclosure">{DEPLOYMENT_MESSAGE}</p>
            <details className="app-mainnet-status__contracts">
              <summary>Contract addresses</summary>
              <dl>
                {contracts.map(([key, address]) => (
                  <div key={key} className="min-w-0">
                    <dt>{label(key)}</dt>
                    <dd><a href={`https://bscscan.com/address/${address}`} target="_blank" rel="noreferrer noopener">{address}</a></dd>
                  </div>
                ))}
              </dl>
            </details>
          </div>
        </details>
      </div>
    </section>
  );
}

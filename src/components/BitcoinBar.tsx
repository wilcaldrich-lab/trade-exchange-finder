import { BitcoinCopyButton } from "@/components/BitcoinCopyButton";
import { BITCOIN_ADDRESS, BITCOIN_URI } from "@/lib/bitcoin";

const ADDRESS_ID = "btc-address";

/** Slim bar at the very top of every page. Server component; only the copy button runs in the browser. */
export function BitcoinBar() {
  return (
    <aside className="btc-bar" aria-label="Support this directory with Bitcoin">
      <div className="btc-inner">
        <span className="btc-label">Support this free directory with Bitcoin</span>
        <a id={ADDRESS_ID} href={BITCOIN_URI} className="btc-address" title="Open in a Bitcoin wallet">
          {BITCOIN_ADDRESS}
        </a>
        <BitcoinCopyButton address={BITCOIN_ADDRESS} targetId={ADDRESS_ID} />
      </div>
    </aside>
  );
}

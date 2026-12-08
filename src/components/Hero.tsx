import { DecryptText } from "@/components/DecryptText";
import { VaultDoor } from "@/components/VaultDoor";
import type { HeroStats } from "@/lib/hero-stats";

type Segment = { t: string; hot?: boolean };

function BootLine({ index, segments }: { index: number; segments: Segment[] }) {
  const length = segments.reduce((sum, segment) => sum + segment.t.length, 0);
  return (
    <span className="boot-line" style={{ ["--ch" as string]: length, ["--i" as string]: index }}>
      {segments.map((segment, i) => (
        <span key={i} className={segment.hot ? "boot-hot" : undefined}>
          {segment.t}
        </span>
      ))}
    </span>
  );
}

function Counter({ value, label }: { value: number; label: string }) {
  return (
    <div className="stat-tile">
      <p className="stat-value font-mono">
        <span className="sr-only">{value}</span>
        <span className="stat-num" aria-hidden="true" style={{ ["--n" as string]: value }} />
      </p>
      <p className="term-label stat-label">{label}</p>
    </div>
  );
}

export function Hero({
  heading,
  lede,
  stats,
  daysToDrop,
}: {
  heading: string;
  lede: string;
  stats: HeroStats;
  daysToDrop: number;
}) {
  const classified = stats.exchanges - stats.publishFees;
  const dropText = daysToDrop === 0 ? "TODAY" : `T-MINUS ${daysToDrop} ${daysToDrop === 1 ? "DAY" : "DAYS"}`;
  const nets = stats.networks.slice(0, 3);
  const lines: Segment[][] = [
    [{ t: "> UPLINK ........ " }, { t: "ESTABLISHED", hot: true }],
    [{ t: "> NODES INDEXED ........ " }, { t: String(stats.exchanges), hot: true }],
    ...(nets.length
      ? [
          [
            { t: "> NETWORKS " },
            ...nets.flatMap((net, i): Segment[] => [
              ...(i ? [{ t: " // " }] : []),
              { t: `${net.name} ` },
              { t: String(net.count), hot: true },
            ]),
          ],
        ]
      : []),
    [
      { t: "> FEES PUBLISHED " },
      { t: String(stats.publishFees), hot: true },
      { t: " // NOT PUBLISHED " },
      { t: String(classified), hot: true },
    ],
    [{ t: "> NEXT DROP: TUESDAY // " }, { t: dropText, hot: true }],
  ];

  return (
    <section className="hero market-card" aria-labelledby="hero-title">
      <div className="hero-bar" aria-hidden="true" />
      <div className="hero-glow" aria-hidden="true" />
      <div className="hero-grid">
        <div className="hero-copy min-w-0">
          <p className="hero-flag">
            <span className="live-dot" aria-hidden="true" />
            Signal detected // year 2090
          </p>
          <p className="hero-eyebrow">The shadow economy of 2090</p>
          <h1 id="hero-title" className="hero-title font-display glitch" data-text={heading}>
            <DecryptText text={heading} />
          </h1>
          <p className="hero-tag caret" aria-hidden="true">
            Trade without currency
          </p>
          <p className="hero-lede">{lede}</p>
          <div className="hero-cta">
            <a href="#floor" className="bg-pine hero-btn">
              Enter the floor
            </a>
            <a href="#network" className="btn-ghost hero-btn">
              Join the network
            </a>
          </div>
        </div>
        <div className="hero-door" aria-hidden="true">
          <VaultDoor />
        </div>
      </div>
      <div className="boot hero-ledger" aria-hidden="true">
        <p className="boot-title">tef://trade-floor — boot log</p>
        {lines.map((segments, index) => (
          <BootLine key={index} index={index} segments={segments} />
        ))}
        <span className="boot-line boot-wait" style={{ ["--ch" as string]: 17, ["--i" as string]: lines.length }}>
          &gt; AWAITING INPUT
        </span>
      </div>
      <div className="stat-row">
        <Counter value={stats.exchanges} label="Exchanges" />
        <Counter value={stats.countries} label="Countries" />
        <Counter value={stats.usStates} label="U.S. states" />
        <Counter value={stats.cities} label="Cities" />
      </div>
    </section>
  );
}

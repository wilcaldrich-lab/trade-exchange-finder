import { getExchanges } from "@/lib/catalog";
import { decorate } from "@/lib/directory";
import { locationLine } from "@/lib/places";

function Run({ items }: { items: string[] }) {
  return (
    <span className="ticker-run">
      {items.map((item, index) => (
        <span key={`${index}-${item}`}>
          {index > 0 ? <span className="ticker-sep" aria-hidden="true" /> : null}
          {item}
        </span>
      ))}
    </span>
  );
}

// Every item is a real listing from the directory (name and place as published).
export async function Ticker() {
  const { views } = decorate(await getExchanges());
  const items = [
    `${views.length} NODES INDEXED`,
    ...views.map((exchange) => {
      const place = locationLine(exchange);
      return `${exchange.name}${place && place !== "Not published" ? ` — ${place}` : ""}`.toUpperCase();
    }),
  ];
  const chars = items.reduce((sum, item) => sum + item.length + 3, 0);
  const seconds = Math.max(60, Math.round(chars / 16));

  return (
    <div className="ticker" aria-hidden="true">
      <span className="ticker-badge">
        <span className="coin" />
        Live feed
      </span>
      <div className="ticker-track" style={{ animationDuration: `${seconds}s` }}>
        <Run items={items} />
        <Run items={items} />
      </div>
    </div>
  );
}

// Decorative backdrop: a holographic grid floor, falling code, one scan sweep and a vignette.
// Pure CSS animation on a few fixed layers. The "code" is a fixed pseudo-random string,
// so server and browser markup always match.

const RAIN_GLYPHS = "0123456789ABCDEF<>/\\|=+*#";
const COLUMNS = 16;

function rainColumn(index: number): { text: string; left: number; duration: number; delay: number; size: number } {
  let seed = (index + 1) * 2654435761;
  const next = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  let text = "";
  const length = 18 + Math.floor(next() * 16);
  for (let i = 0; i < length; i += 1) text += RAIN_GLYPHS[Math.floor(next() * RAIN_GLYPHS.length)];
  return {
    text,
    left: (index / COLUMNS) * 100 + next() * 3,
    duration: 11 + next() * 14,
    delay: -next() * 24,
    size: 11 + Math.floor(next() * 4),
  };
}

const COLUMN_DATA = Array.from({ length: COLUMNS }, (_, index) => rainColumn(index));

export function FxBackground() {
  return (
    <div className="fx" aria-hidden="true">
      <div className="fx-rain">
        {COLUMN_DATA.map((column, index) => (
          <span
            key={index}
            className="rain-col"
            style={{
              left: `${column.left}%`,
              fontSize: `${column.size}px`,
              animationDuration: `${column.duration}s`,
              animationDelay: `${column.delay}s`,
            }}
          >
            {column.text}
          </span>
        ))}
      </div>
      <div className="fx-floor">
        <div className="fx-grid" />
      </div>
      <div className="fx-sweep" />
      <div className="fx-vignette" />
    </div>
  );
}

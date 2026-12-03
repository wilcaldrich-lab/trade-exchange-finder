export function SectorHead({
  index,
  title,
  sub,
  as: Tag = "h2",
}: {
  index: string;
  title: string;
  sub?: string;
  as?: "h2" | "h3";
}) {
  return (
    <div className="sector-head reveal">
      <p className="sector-no">
        <span aria-hidden="true">▌</span> Sector {index}
      </p>
      <div className="sector-row">
        <Tag className="font-display sector-title">{title}</Tag>
        <span className="sector-line" aria-hidden="true" />
      </div>
      {sub ? <p className="sector-sub">{sub}</p> : null}
    </div>
  );
}

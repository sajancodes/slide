interface StatProps {
  readonly value: string;
  readonly label: string;
  readonly tone?: 'default' | 'ozone' | 'uv' | 'cl';
}

export function Stat({ value, label, tone = 'default' }: StatProps) {
  const toneClass =
    tone === 'ozone'
      ? 'stat-value stat-value--ozone'
      : tone === 'uv'
        ? 'stat-value stat-value--uv'
        : tone === 'cl'
          ? 'stat-value stat-value--cl'
          : 'stat-value';

  return (
    <div className="stat-block">
      <div className={toneClass}>{value}</div>
      <div className="stat-label">{label}</div>
    </div>
  );
}

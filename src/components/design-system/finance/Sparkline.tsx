const WIDTH = 120;
const HEIGHT = 40;
const INSET = 1.5;

/** Figma's sparkline: a 1.75px line over a soft area, scaled to its own range. */
export function Sparkline({ points, label }: { points: readonly number[]; label: string }) {
  const min = Math.min(...points);
  const span = Math.max(...points) - min || 1;
  const path = points
    .map((point, index) => {
      const x = (index / (points.length - 1)) * WIDTH;
      const y = HEIGHT - INSET - ((point - min) / span) * 29 - 3;
      return `${index ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join("");
  return (
    <svg role="img" aria-label={label} width={WIDTH} height={HEIGHT} viewBox={`0 0 ${WIDTH} ${HEIGHT}`} preserveAspectRatio="none" className="ds-wipe block max-w-full shrink-0 overflow-visible">
      <path d={`${path}V${HEIGHT}H0Z`} fill="var(--ds-soft)" opacity="0.6" />
      <path d={path} fill="none" stroke="var(--ds-solid)" strokeWidth="1.75" vectorEffect="non-scaling-stroke" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export const RISING = [0, 1.8, 0.9, 4.5, 3.6, 7.2, 6.3, 10.8, 9.9, 14.4];
export const FALLING = [14.4, 12.6, 13.5, 9.9, 10.8, 7.2, 8.1, 4.5, 5.4, 1.8];
export const CLIMBING = [0, 1.2, 3.4, 2.6, 5.1, 6.8, 6.2, 9.4, 11.6, 14.4];
export const UNEVEN = [0, 2.8, 1.4, 5.6, 4.1, 4.9, 8.8, 7.5, 11.2, 14.4];
export const DIPPING = [9.2, 7.4, 8.6, 5.2, 6.6, 3.1, 4.8, 2.2, 3.5, 0.6];

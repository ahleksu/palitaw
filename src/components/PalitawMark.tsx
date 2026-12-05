// Same drawing as src/app/icon.svg (brand direction C, "Dahon"): a palitaw served on a banana leaf.
const SESAME: [number, number, number][] = [
  [24.5, 30.5, -25],
  [33, 28, 12],
  [40.5, 32, -38],
  [31, 36, 20],
];

export function PalitawMark({ size = 96 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      <rect width="64" height="64" rx="14" fill="#F5E9CF" />
      <path d="M6 58C9 31 31 9 58 6C55 33 33 55 6 58Z" fill="#2E7D46" />
      <path d="M17 33L31 47M24 25L39 40M33 18L46 31" stroke="#47975E" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M8 56L56 8" stroke="#1C5A31" strokeWidth="2.4" strokeLinecap="round" />
      <g transform="rotate(-12 32 33)">
        <ellipse cx="32" cy="33" rx="18" ry="10" fill="#FFFFFF" />
        {SESAME.map(([cx, cy, turn]) => (
          <ellipse
            key={`${cx}-${cy}`}
            cx={cx}
            cy={cy}
            rx="2.9"
            ry="1.45"
            fill="#C98A2E"
            transform={`rotate(${turn} ${cx} ${cy})`}
          />
        ))}
      </g>
    </svg>
  );
}

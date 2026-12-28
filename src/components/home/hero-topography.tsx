type Point = {
  x: number;
  y: number;
};

function buildContourPath(
  centerX: number,
  centerY: number,
  radiusX: number,
  radiusY: number,
  seed: number,
  points = 12,
): string {
  const coordinates: Point[] = Array.from({ length: points }, (_, index) => {
    const angle = (index / points) * Math.PI * 2;
    const wobble =
      1 + Math.sin(angle * 3 + seed) * 0.075 + Math.cos(angle * 2 - seed * 0.7) * 0.045;
    return {
      x: centerX + Math.cos(angle) * radiusX * wobble,
      y: centerY + Math.sin(angle) * radiusY * wobble,
    };
  });

  const commands = coordinates.map((point, index) => {
    const previous = coordinates[(index - 1 + points) % points];
    const next = coordinates[(index + 1) % points];
    const nextNext = coordinates[(index + 2) % points];
    const controlOne = {
      x: point.x + (next.x - previous.x) / 6,
      y: point.y + (next.y - previous.y) / 6,
    };
    const controlTwo = {
      x: next.x - (nextNext.x - point.x) / 6,
      y: next.y - (nextNext.y - point.y) / 6,
    };
    return `C ${controlOne.x.toFixed(1)} ${controlOne.y.toFixed(1)}, ${controlTwo.x.toFixed(1)} ${controlTwo.y.toFixed(1)}, ${next.x.toFixed(1)} ${next.y.toFixed(1)}`;
  });

  const first = coordinates[0];
  return `M ${first.x.toFixed(1)} ${first.y.toFixed(1)} ${commands.join(" ")} Z`;
}

const primaryContours = Array.from({ length: 17 }, (_, index) => {
  const ratio = (index + 1) / 17;
  return {
    d: buildContourPath(
      870 + Math.sin(index * 0.7) * 32,
      385 + Math.cos(index * 0.5) * 22,
      105 + ratio * 615,
      78 + ratio * 470,
      index * 0.62,
    ),
    opacity: 0.72 - ratio * 0.38,
  };
});

const secondaryContours = Array.from({ length: 9 }, (_, index) => {
  const ratio = (index + 1) / 9;
  return {
    d: buildContourPath(
      620 + Math.cos(index * 0.4) * 20,
      610 + Math.sin(index * 0.3) * 16,
      48 + ratio * 290,
      32 + ratio * 180,
      index * 0.85 + 2.2,
      10,
    ),
    opacity: 0.46 - ratio * 0.26,
  };
});

type HeroTopographyProps = {
  className?: string;
  testId?: string | null;
  gradientId?: string;
};

export function HeroTopography({
  className,
  testId = "hero-topography",
  gradientId = "hero-topography-gold",
}: HeroTopographyProps) {
  return (
    <svg
      data-testid={testId ?? undefined}
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 1200 800"
      preserveAspectRatio="xMidYMid slice"
      fill="none"
      className={className}
    >
      <defs>
        <linearGradient id={gradientId} x1="250" y1="80" x2="1180" y2="720">
          <stop offset="0" stopColor="#e2c68f" stopOpacity="0.45" />
          <stop offset="0.5" stopColor="#c6a15b" stopOpacity="1" />
          <stop offset="1" stopColor="#8f6f36" stopOpacity="0.9" />
        </linearGradient>
      </defs>

      <g stroke={`url(#${gradientId})`} strokeWidth="1.2">
        {primaryContours.map((contour) => (
          <path
            key={`primary-${contour.opacity}`}
            d={contour.d}
            opacity={contour.opacity}
          />
        ))}
      </g>
      <g stroke={`url(#${gradientId})`} strokeWidth="0.9">
        {secondaryContours.map((contour) => (
          <path
            key={`secondary-${contour.opacity}`}
            d={contour.d}
            opacity={contour.opacity}
          />
        ))}
      </g>
    </svg>
  );
}

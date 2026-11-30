import { useId } from "react";

interface BandProps {
  cx: number;
  cy: number;
  radius: number;
  width: number;
}

/** A polished band seen face-on: layered strokes suggest a rounded section. */
export function Band({ cx, cy, radius, width }: BandProps) {
  const id = useId();
  return (
    <g fill="none">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f3dfb6" />
          <stop offset="0.3" stopColor="#c09a5a" />
          <stop offset="0.52" stopColor="#80582a" />
          <stop offset="0.75" stopColor="#d9bd8c" />
          <stop offset="1" stopColor="#8d6635" />
        </linearGradient>
      </defs>
      <circle cx={cx} cy={cy} r={radius} stroke="#6b4821" strokeWidth={width + 1.5} />
      <circle cx={cx} cy={cy} r={radius} stroke={`url(#${id})`} strokeWidth={width} />
      <circle cx={cx} cy={cy} r={radius + width * 0.2} stroke="#fff3d6" strokeOpacity={0.55} strokeWidth={width * 0.12} />
      <circle cx={cx} cy={cy} r={radius - width * 0.28} stroke="#5d3c18" strokeOpacity={0.3} strokeWidth={width * 0.18} />
    </g>
  );
}

interface WireProps {
  d: string;
  width?: number;
}

/** A single gold wire with a lit edge. */
export function Wire({ d, width = 5 }: WireProps) {
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} stroke="#7a5528" strokeWidth={width} />
      <path d={d} stroke="#c9a566" strokeWidth={width * 0.72} />
      <path d={d} stroke="#f4e3bf" strokeOpacity={0.8} strokeWidth={width * 0.22} />
    </g>
  );
}

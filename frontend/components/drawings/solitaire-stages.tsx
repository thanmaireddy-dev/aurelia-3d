import { Gem } from "./gem";
import { Band, Wire } from "./metal";

/** The solitaire drawn at four stages of making: proportion, form, setting, finish. */
export type Stage = 1 | 2 | 3 | 4;

const CENTER = 200;
const BAND_Y = 246;
const GEM_Y = 112;

export function SolitaireSetting() {
  return (
    <>
      <Band cx={CENTER} cy={BAND_Y} radius={101} width={15} />
      <Wire d={`M188 146 C176 136 160 124 155 103`} width={7} />
      <Wire d={`M212 146 C224 136 240 124 245 103`} width={7} />
      <Wire d={`M166 130 Q200 146 234 130`} width={4.5} />
    </>
  );
}

export function SolitaireStage({ stage }: { stage: Stage }) {
  return (
    <svg viewBox="80 60 240 310" aria-hidden="true" className="h-full w-full">
      {stage === 1 && (
        <g fill="none" stroke="currentColor" strokeWidth={1}>
          <path d="M200 64V366M84 246H316" strokeDasharray="10 5 2 5" strokeOpacity={0.7} />
          <circle cx={CENTER} cy={BAND_Y} r={101} strokeDasharray="5 5" />
          <path d="M144 112H256M144 106V118M256 106V118" />
          <path d="M144 112 200 160 256 112" strokeDasharray="5 5" />
        </g>
      )}
      {stage === 2 && (
        <g fill="none" stroke="currentColor" strokeWidth={1.2}>
          <circle cx={CENTER} cy={BAND_Y} r={108.5} />
          <circle cx={CENTER} cy={BAND_Y} r={93.5} />
          <path d="M186 146C174 136 158 124 152 103M192 141C181 132 165 120 160 103M214 146C226 136 242 124 248 103M208 141C219 132 235 120 240 103M166 130Q200 146 234 130" />
          <Gem x={CENTER} y={GEM_Y} size={55} tilt={10} lineOnly />
        </g>
      )}
      {stage === 3 && (
        <>
          <SolitaireSetting />
          <Gem x={CENTER} y={GEM_Y} size={55} tilt={10} lineOnly />
        </>
      )}
      {stage === 4 && (
        <>
          <Gem x={CENTER} y={GEM_Y} size={55} tilt={10} stone="emerald" />
          <SolitaireSetting />
        </>
      )}
    </svg>
  );
}

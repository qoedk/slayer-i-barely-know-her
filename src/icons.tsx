import type { Age } from './data/harbour'

const strokes = {
  map: 'M3 5l6-2 6 3 6-2v15l-6 2-6-3-6 2zM9 3v15m6-12v15',
  harbour: 'M2 19q2 2 5 0t5 0 5 0 5 0M3 13l9-4 9 4-3 4H6zM7 11V5h10v6m-5-6V2',
  zoomIn: 'M5 12h14M12 5v14',
  zoomOut: 'M5 12h14',
  centre:
    'M12 2v4m0 12v4M2 12h4m12 0h4 M19.5 12a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0 M13 12a1 1 0 1 1-2 0 1 1 0 0 1 2 0',
  guide: 'M8.2 8a3.84 3.84 0 0 1 7.67.22c0 3.2-3.87 3.2-3.87 6.1 M12 18v.5',
  sound: 'M3 9h4l5-4v14l-5-4H3z M15.5 8a6 6 0 0 1 0 8 M18 5a10 10 0 0 1 0 14',
  mute: 'M3 9h4l5-4v14l-5-4H3zM16 9l5 6m0-6-5 6',
  full: 'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5',
  close: 'M6 6l12 12M6 18 18 6',
  back: 'M20 12H4m7-7-7 7 7 7',
  right: 'm9 6 6 6-6 6',
  inspect: 'M16.5 10.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 0 1 13 0 M15 15l6 6 M7 10.5h6M10 7.5v6',
  turn: 'M6 17c-9-5 2-9 10-7l3 1m-4-5 4 5-6 1M9 18c5 1 13-1 13-4',
}
export type SymbolName = keyof typeof strokes
export function Icon({ id }: { id: SymbolName }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width={id === 'guide' ? 2.4 : 1.75}
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
    >
      <path d={strokes[id]} />
    </svg>
  )
}

export function Crest({ id, banner }: { id: Age | 4; banner?: string }) {
  const path = [
    <>
      <path
        d="M24 37c-8 0-13-5-12-12 0-5 3-8 6-11-1 5 0 6 1 7 4-5 8-10 5-17 8 4 7 13 6 16 3 0 5-4 5-4 2 5 4 10 1 15-2 4-6 6-12 6Z"
        fill="currentColor"
        stroke="none"
      />
      <path d="M24 36c-6-1-8-5-4-10l1 3c3-2 5-6 5-9 8 9 2 15-2 16Z" fill="var(--deep)" stroke="none" />
      <path d="m9 37 29 6M39 37 10 43" stroke-width="2.7" />
    </>,
    <>
      <path d="M13 43V7M8 43h10M13 3l2.8 3-2.8 3-3-3z" stroke-width="2.2" />
      <path d="M16 10c8-6 14 6 25-1l-5 11 4 9c-10 6-15-6-24-1z" fill="currentColor" stroke="none" />
      <path d="m25 14-4 4 4 6 4-4z" stroke="var(--deep)" stroke-width="1.7" />
    </>,
    <>
      <path fill="currentColor" d="m6 16 10 9 8-15 8 15 10-9-5 18q-13-3-26 0z" />
      <path d="m24 20-3.4 6 3.4 4 3.4-4z" stroke="none" fill="var(--deep)" />
      <path d="M11 39q13-3 26 0" stroke-width="2.7" />
      {[
        [5, 13],
        [24, 6],
        [43, 13],
      ].map(([x, y]) => (
        <circle cx={x} cy={y} r={1.5} fill="currentColor" />
      ))}
    </>,
    <>
      {[-1, 1].map((s) => (
        <g transform={'translate(24 0) scale(' + s + ' 1)'}>
          <path d="M0 39C18 27 5 19 18 6m-7 14q-5-2-5-10m4 18q10-2 10-12M6 34q11 0 14-5" />
          <path d="M14 12q-2-5-1-8M18 22l4-1" stroke-width="1.35" />
        </g>
      ))}
      <path d="M24 13q1 7 5 10-4 2-5 8-1-6-5-8 4-3 5-10Z" fill="currentColor" />
      <path d="m24 37-3 3 3 4 3-4z" />
    </>,
    <>
      <path
        fill="currentColor"
        stroke="none"
        d="M2 20q4-6 6 0c-2 6 7 9 16 9 14 0 18-6 18-10l4-3q-1 14-11 19H15Q7 32 6 22l-2-1zM11 8q18 5 23 0 7 8 0 17-11-5-23 0 6-10 0-17Z"
      />
      <path d="M24 5v23m-6-21h13M6 38q3 3 9 0t9 0 9 0 9 0M15 43q3-3 9 0t9 0" stroke-width="1.6" />
      <path d="m24 12-4 5 4 4 4-4z" stroke="var(--deep)" />
    </>,
  ]
  return (
    <svg
      viewBox="0 0 48 48"
      stroke="currentColor"
      stroke-linejoin="round"
      stroke-linecap="round"
      stroke-width="2.4"
      fill="none"
      aria-hidden="true"
    >
      {banner === 'faeCrest' && id >= 3 ? <><path d="M17 44Q27 35 24 18M22 33Q12 25 7 28Q10 35 22 33"/> {Array.from({ length: 10 }, (_, i) => <g key={i} transform={'rotate(' + i * 36 + ' 24 17)'}><path d="M24 17V6M20 5L24 7L28 5" /></g>)}</> :
      banner === 'pelagiaCrest' && id >= 3 ? <path d="M5 23C5 0 43 0 43 23ZM12 23C3 33 21 32 12 41M24 23C15 33 33 32 24 44M36 23C27 33 45 32 36 41M21 15H27"/> :
      banner === 'axiomCrest' && id >= 3 ? <path d="M6 14H15V25H20V6H28V25H33V14H42V35H6ZM13 42H35"/> :
      banner === 'lily' && id >= 3 ? <path d="M24 43L19 34H29ZM12 30Q-3 10 16 17L21 27Q13 12 24 3Q35 12 27 27L32 17Q51 10 36 30Q37 20 29 30ZM14 32H34"/> : banner === 'shell' && id >= 3 ? <path d="M14 39Q-4 19 8 14Q10 6 18 9Q24 1 30 9Q40 6 42 17Q51 22 34 39ZM24 38V10M20 38L11 15M28 38L37 15"/> : banner === 'laurel' && id >= 3 ? <path d="M24 42Q2 33 11 8Q3 30 24 42Q45 30 37 8M12 23L6 15M14 30L4 25M19 36L8 35M36 23L42 15M34 30L44 25M29 36L40 35M24 8L28 21L17 16H31L20 21Z"/> : banner === 'persiaCrest' && id >= 3 ? <path d="M24 3L43 24L24 45L5 24ZM24 11L33 24L24 37L15 24ZM5 24H43M24 3V45"/> : banner === 'woodlandCrest' && id >= 3 ? <path d="M24 43V14M24 37Q3 32 6 8Q28 9 24 37Q49 29 42 5Q24 6 24 37M24 31L12 17M24 26L37 13"/> : banner === 'arcticCrest' && id >= 3 ? <path d="M24 3V45M6 13L42 35M6 35L42 13M16 8L24 15L32 8M16 40L24 33L32 40M9 22L15 18L14 10M39 22L33 18L34 10"/> : banner === 'rusCrest' && id >= 3 ? <path d="M7 39H41M12 35V27C0 15 22 17 24 4C26 17 48 15 36 27V35ZM13 27H35M22 35V30H26V35"/> : banner === 'moroccoCrest' && id >= 3 ? <path d="M24 3L30 17L45 18L34 28L37 44L24 35L11 44L14 28L3 18L18 17ZM24 15L32 25L24 34L16 25Z"/> : banner === 'amazonsCrest' && id >= 3 ? <path d="M24 43L17 27L4 20L3 7L17 16L24 12L31 16L45 7L44 20L31 27ZM24 15V37M9 17L18 22M39 17L30 22"/> : banner === 'andesCrest' && id >= 3 ? <path d="M18 3H30V11H37V18H45V30H37V37H30V45H18V37H11V30H3V18H11V11H18ZM19 19H29V29H19Z"/> : banner === 'maliCrest' && id >= 3 ? <path d="M4 35V14L15 25L24 6L33 25L44 14V35ZM6 40H42M24 18L29 27L24 32L19 27Z"/> : banner === 'lotus' && id >= 3 ? <path d="M24 39Q-1 35 4 14Q13 17 17 23Q15 13 24 4Q33 13 31 23Q35 17 44 14Q49 35 24 39ZM17 23L24 36L31 23M9 42H39"/> : banner === 'lantern' && id >= 3 ? <path d="M17 6H31M17 40H31M24 40V46M15 10H33Q48 23 33 36H15Q0 23 15 10ZM21 10Q13 23 21 36M27 10Q35 23 27 36M7 23H41"/> : banner === 'rosette' && id >= 3 ? (
        <>
          <path d="M5 8L16 12L24 8L32 12L43 8L39 26L24 41L9 26Z M12 20L20 23 M36 20L28 23 M21 29H27L24 33Z" />
          <circle cx="24" cy="16" r="3" fill="currentColor" />
        </>
      ) : banner === 'blossom' && id >= 3 ? (
        <>
          {Array.from({ length: 5 }, (_, i) => (
            <path d="M24 21Q11 10 21 4L24 7L27 4Q37 10 24 21Z" transform={'rotate(' + i * 72 + ' 24 24)'} />
          ))}
          <circle cx="24" cy="24" r="3" fill="currentColor" />
        </>
      ) : banner === 'sun' && id >= 3 ? (
        <>
          <circle cx="24" cy="21" r="9" fill="currentColor" />
          {Array.from({ length: 9 }, (_, i) => (
            <path d="M24 7V3" transform={'rotate(' + (i - 4) * 24 + ' 24 21)'} />
          ))}
          <path d="M4 31h40M10 36h28M17 41h14" />
        </>
      ) : (
        path[id]
      )}
    </svg>
  )
}

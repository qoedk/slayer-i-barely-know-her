import { commandArt } from './i18n/skirmish'
import { portraits } from './data/portraits'
import { sequences, frames, type Sequence } from './data/voxels'

function sprite(file: string, row: number, rows: number) {
  return (
    <span
      aria-hidden="true"
      class="voxel-icon"
      style={{
        backgroundImage: 'url(' + import.meta.env.BASE_URL + file + ')',
        backgroundSize: frames * 100 + '% ' + rows * 100 + '%',
        backgroundPositionY: (row * 100) / (rows - 1) + '%',
      }}
    />
  )
}

export function portrait(kind: string) {
  const key = kind === 'scout' ? commandArt.scout : commandArt.units === 'samurai' ? kind : ''
  const row = portraits.indexOf(key)
  return row < 0 ? null : sprite('petal-atlas.png', row, portraits.length)
}

export function Voxel({ kind }: { kind: Sequence }) {
  return portrait(kind) ?? sprite('voxel-atlas.png', sequences.indexOf(kind), sequences.length)
}

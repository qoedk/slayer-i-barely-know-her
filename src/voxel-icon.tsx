import { sequences, frames, type Sequence } from './data/voxels'
export function Voxel({ kind }: { kind: Sequence }) {
  const row = sequences.indexOf(kind)
  return (
    <span
      aria-hidden="true"
      class="voxel-icon"
      style={{
        backgroundImage: 'url(' + import.meta.env.BASE_URL + 'voxel-atlas.png)',
        backgroundSize: frames * 100 + '% ' + sequences.length * 100 + '%',
        backgroundPositionY: (row * 100) / (sequences.length - 1) + '%',
      }}
    />
  )
}

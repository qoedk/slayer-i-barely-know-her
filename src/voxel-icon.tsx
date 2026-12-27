import {wings,flying,airframes} from './data/flight'
import {courts} from './i18n/registry'
import { architecture, missingArchitecture } from './data/architecture'
import { commandArt } from './i18n/skirmish'
import { lakePortraits, portraits, deltaPortraits, fjordPortraits } from './data/portraits'
import { sequences, frames, type CommandIcon } from './data/voxels'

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
  if (kind === 'library' || kind === 'hangar') {
    const index = courts.findIndex(c => c.art === commandArt)
    if (index >= 0) return <span aria-hidden="true" class="voxel-icon" style={{
      animation: 'none', backgroundImage: 'url(' + import.meta.env.BASE_URL + (kind === 'hangar' ? 'airfields.png)' : 'reading-rooms.png)'),
      backgroundSize: '100% ' + courts.length * 100 + '%', backgroundPosition: 'center ' + index * 100 / (courts.length - 1) + '%',
    }} />
  }
  if(flying(kind)){
    const owner=courts.find(c=>c.art===commandArt)
    const keys=Object.keys(airframes)
    const row=owner?keys.indexOf(owner.id):-1
    if(row<0)return null
    return <span aria-hidden="true" class="voxel-icon" style={{animation:'none',backgroundImage:'url('+import.meta.env.BASE_URL+'air-wings.png)',backgroundSize:'300% '+keys.length*100+'%',backgroundPosition:(wings.indexOf(kind)*50)+'% '+(row*100/(keys.length-1))+'%'}}/>
  }
  const style = architecture(commandArt.architecture)
  if (style === 'timber') {
    const key = kind === 'scout' ? 'fjord' : kind
    const index = fjordPortraits.indexOf(key)
    return index < 0 ? null : sprite('fjord-atlas.png', index, fjordPortraits.length)
  }
  if (style === 'courtyard') {
    const key = kind === 'scout' ? 'hippo' : kind === 'mounted' ? 'chariot' : kind
    const index = deltaPortraits.indexOf(key)
    return index < 0 ? null : sprite('delta-atlas.png', index, deltaPortraits.length)
  }
  if (style === 'pagoda') {
    const index = lakePortraits.indexOf(kind === 'scout' ? 'jaguar' : kind)
    return index < 0 ? null : sprite('china-atlas.png', index, lakePortraits.length)
  }
  if (style === 'gothic') {
    const index = lakePortraits.indexOf(kind === 'scout' ? 'jaguar' : kind)
    return index < 0 ? null : sprite('france-atlas.png', index, lakePortraits.length)
  }
  if (style === 'reef') {
    const index = lakePortraits.indexOf(kind === 'scout' ? 'jaguar' : kind)
    return index < 0 ? null : sprite('atlantis-atlas.png', index, lakePortraits.length)
  }
  if (style === 'marble') {
    const index = lakePortraits.indexOf(kind === 'scout' ? 'jaguar' : kind)
    return index < 0 ? null : sprite('greece-atlas.png', index, lakePortraits.length)
  }
  if (style === 'turquoise') {
    const index = lakePortraits.indexOf(kind === 'scout' ? 'jaguar' : kind)
    return index < 0 ? null : sprite('persia-atlas.png', index, lakePortraits.length)
  }
  if (style === 'bark') {
    const index = lakePortraits.indexOf(kind === 'scout' ? 'jaguar' : kind)
    return index < 0 ? null : sprite('woodland-atlas.png', index, lakePortraits.length)
  }
  if (style === 'snowhouse') {
    const index = lakePortraits.indexOf(kind === 'scout' ? 'jaguar' : kind)
    return index < 0 ? null : sprite('arctic-atlas.png', index, lakePortraits.length)
  }
  if (style === 'kremlin') {
    const index = lakePortraits.indexOf(kind === 'scout' ? 'jaguar' : kind)
    return index < 0 ? null : sprite('rus-atlas.png', index, lakePortraits.length)
  }
  if (style === 'kasbah') {
    const index = lakePortraits.indexOf(kind === 'scout' ? 'jaguar' : kind)
    return index < 0 ? null : sprite('morocco-atlas.png', index, lakePortraits.length)
  }
  if (style === 'arenaFort') {
    const index = lakePortraits.indexOf(kind === 'scout' ? 'jaguar' : kind)
    return index < 0 ? null : sprite('amazons-atlas.png', index, lakePortraits.length)
  }
  if (style === 'terraceHouse') {
    const index = lakePortraits.indexOf(kind === 'scout' ? 'jaguar' : kind)
    return index < 0 ? null : sprite('andes-atlas.png', index, lakePortraits.length)
  }
  if (style === 'dandelion') {
    const index = lakePortraits.indexOf(kind === 'scout' ? 'jaguar' : kind === 'chariot' ? 'mounted' : kind)
    return index < 0 ? null : sprite('fae-atlas.png', index, lakePortraits.length)
  }
  if (style === 'upfall') {
    const index = lakePortraits.indexOf(kind === 'scout' ? 'jaguar' : kind === 'chariot' ? 'mounted' : kind)
    return index < 0 ? null : sprite('pelagia-atlas.png', index, lakePortraits.length)
  }
  if (style === 'presswork') {
    const index = lakePortraits.indexOf(kind === 'scout' ? 'jaguar' : kind === 'chariot' ? 'mounted' : kind)
    return index < 0 ? null : sprite('axiom-atlas.png', index, lakePortraits.length)
  }
  if (style === 'banco') {
    const index = lakePortraits.indexOf(kind === 'scout' ? 'jaguar' : kind)
    return index < 0 ? null : sprite('mali-atlas.png', index, lakePortraits.length)
  }
  if (style === 'haveli') {
    const index = lakePortraits.indexOf(kind === 'scout' ? 'jaguar' : kind)
    return index < 0 ? null : sprite('india-atlas.png', index, lakePortraits.length)
  }
  if (style === 'terrace') {
    const index = lakePortraits.indexOf(kind === 'scout' ? 'jaguar' : kind)
    return index < 0 ? null : sprite('lake-atlas.png', index, lakePortraits.length)
  }
  if (style !== 'keep') return missingArchitecture(style)
  const key = kind === 'scout' ? commandArt.scout : commandArt.units === 'samurai' ? kind : ''
  const row = portraits.indexOf(key)
  return row < 0 ? null : sprite('petal-atlas.png', row, portraits.length)
}

export function Voxel({ kind }: { kind: CommandIcon }) {
  if (kind === 'hangar') return portrait(kind)
  return portrait(kind) ?? sprite('voxel-atlas.png', sequences.indexOf(kind), sequences.length)
}

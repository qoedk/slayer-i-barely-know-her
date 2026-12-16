import { render } from 'preact'
import { entry } from './match'
import { en } from './i18n/en'
import { Crest } from './icons'
import { Menu } from './menu'
import '@fontsource/jost/latin-500.css'
import './style.css'
import './menu.css'

const root = document.querySelector('#app')!
const initial = entry()
document.title = en.title
if (initial === 'play') {
  // Keep the 3D engine and model factories out of the film and setup route.
  render(
    <div class="loading">
      <Crest id={4} />
      {en.loading}
    </div>,
    root,
  )
  void import('./main')
    .then(({ startGame }) => {
      startGame(root)
    })
    .catch((error) => {
      render(<div class="loading">{en.error}</div>, root)
      console.error(error)
    })
} else render(<Menu intro={initial === 'intro'} />, root)

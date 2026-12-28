import { StoryMenu } from './storyLibrary'
import { Recovery } from './recovery'
import { render } from 'preact'
import { activeVault } from './vault/drive'
import { entry, loadingSetup, onMenuLaunch } from './match'
import { en } from './i18n/en'
import { matchLoader } from './loading'
import { Menu } from './menu'
import '@fontsource/jost/latin-500.css'
import './style.css'
import './menu.css'

const root = document.querySelector('#app')!
const initial = entry()
document.title = en.title
function play() {
  // Keep the 3D engine and model factories out of the film and setup route.
  const loader = matchLoader(loadingSetup())
  render(loader, root)
  void import('./main')
    .then(({ startGame }) => {
      startGame(root, loader)
    })
    .catch((error) => {
      render(<Recovery problem="load" started={false}/>, root)
      console.error(error)
    })
}
if (initial === 'play') play()
else if(new URLSearchParams(location.search).has('campaigns'))render(<StoryMenu/>,root)
else {
  render(<Menu intro={initial === 'intro'} />, root)
  // Keep the unlocked file handle in memory while starting this match.
  // Never put a vault key, credential or permission in browser storage.
  let started=false
  onMenuLaunch(url=>{
    if (started || !activeVault.peek()) return false
    started=true
    history.replaceState(null,'',url)
    if (entry() !== 'play') return false
    play()
    return true
  })
}

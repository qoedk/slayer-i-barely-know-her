import { h, render } from 'preact';
import { TICK_HZ } from '../data/sim';
import { defaultConfig } from '../data/skeleton';
import { Stage } from '../render/stage';
import { Sim, wander } from '../sim/sim';
import { App } from '../ui/App';
import { tick } from './store';
import './style.css';

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') ?? 1) >>> 0;
const sim = new Sim(defaultConfig(seed));
const stage = new Stage(document.getElementById('stage') as HTMLCanvasElement, sim);
render(h(App, null), document.getElementById('ui')!);

// Fixed-step loop: the sim advances in whole 20 Hz ticks however fast the screen draws. The cap stops a long pause
// (a hidden tab) from replaying minutes of ticks at once.
const tickMs = 1000 / TICK_HZ;
let last = performance.now();
let owed = 0;
function frame(now: number): void {
  owed = Math.min(owed + (now - last), tickMs * 10);
  last = now;
  while (owed >= tickMs) {
    const order = wander(sim);
    if (order) sim.apply(order);
    sim.step();
    sim.drain();
    owed -= tickMs;
  }
  tick.value = sim.tick;
  stage.draw();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
addEventListener('resize', () => stage.resize());

// Browser tests drive and inspect the game through this hook (?debug=1), as in Tower.
if (params.has('debug')) {
  (window as unknown as { __game: unknown }).__game = { sim, fingerprint: () => sim.fingerprint() };
}
document.documentElement.dataset.booted = '1';

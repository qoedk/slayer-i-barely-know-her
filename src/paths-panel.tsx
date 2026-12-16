import { treeText } from './i18n/tree'
import { courtFor } from './i18n/registry'
import { dynasty as rules } from './data/dynasty'
import { dynastyText as t } from './i18n/dynasty'
import { coast } from './i18n/coast'
import { settings } from './data/harbour'
import type { Desk } from './strategy'
import { flow } from './sim/dynasty'
export function Paths({ d }: { d: Desk }) {
  void d.revision.value
  const s = d.state,
    r = s.realm,
    p = r.path,
    pack = courtFor(r.setup.faction)
  const order = (action: 'skill' | 'invoke' | 'fortify' | 'shrine', index = 0) =>
    d.issue({ type: 'realm', action, index })
  return (
    <div class="dynasty">
      <strong>
        {t.aether} {Math.floor(p.aether)} / {rules.limit} · +{flow(s).toFixed(2)} {t.income}
      </strong>
      <small>{t.permanent}</small>
      <button onClick={() => (d.tree.value = 'power-0')}>{treeText.shortcut}</button>
      <h3>{t.school}</h3>
      <small>
        {t.tip} {pack.pathHint}
      </small>
      {s.forts.map((v, i) => (
        <button
          disabled={!v.banner || p.shrines.includes(i) || r.stone < rules.fortCost}
          onClick={() => order('shrine', i)}
        >
          {coast.names[i]} ·{' '}
          {!v.banner
            ? t.lost
            : p.shrines.includes(i)
              ? t.held
              : t.shrine + ' · ' + rules.fortCost + ' ' + t.stone}
        </button>
      ))}
      <h3>{t.skills}</h3>
      {[0, 1, 2].map((n) => {
        const unlocked = p.skills.length === n && n < s.hallLevel
        const wait = Math.ceil((p.ready[n]! - s.tick) / settings.tick)
        return (
          <div class="branch">
            <b>
              {t.level} {n + 1}
            </b>
            {[2 * n, 2 * n + 1].map((i) => {
              const picked = p.skills[n] === i
              const cost = rules.blessing[i]!
              return (
                <button
                  aria-pressed={picked}
                  disabled={!unlocked && !(picked && !s.aboard && p.aether >= cost && wait <= 0 && s.war.yrsa.hp)}
                  onClick={() => order(picked ? 'invoke' : 'skill', i)}
                >
                  {picked ? '✓ ' : ''}
                  {pack.powers[i]}
                  <small>
                    {t.effects[i]} · {t.cooldown} {rules.rest[n]}s
                    {picked && s.aboard && ' · ' + t.ashore}
                    {!picked && n >= s.hallLevel && ' · ' + t.required + ' ' + (n+1)}
                    <br />
                    {picked ? (wait > 0 ? wait + 's' : t.cast) : '✦'} · {cost} {t.aether}
                  </small>
                </button>
              )
            })}
          </div>
        )
      })}

      <small>{t.more}</small>
      <button
        disabled={p.fort >= s.court.era || r.stone < rules.fortCost * (1 + p.fort)}
        onClick={() => order('fortify')}
      >
        {t.masonry} · {p.fort}/3 {p.fort < 3 && ' · ' + rules.fortCost * (1 + p.fort) + ' ' + t.stone}
      </button>
    </div>
  )
}

import { dynasty as rules } from './data/dynasty'
import { dynastyText as t } from './i18n/dynasty'
import { en } from './i18n/en'
import { ui } from './i18n/strategy'
import { coast } from './i18n/coast'
import { settings } from './data/harbour'
import type { Desk } from './strategy'
import { flow } from './sim/dynasty'
import { complete } from './sim/settlement'
export function Paths({ d }: { d: Desk }) {
  void d.revision.value
  const s = d.state,
    r = s.realm,
    p = r.path,
    f = r.setup.faction ?? 0
  const order = (action: 'skill' | 'branch' | 'invoke' | 'fortify' | 'engines' | 'shrine', index = 0) =>
    d.issue({ type: 'realm', action, index })
  const tree = (queen: boolean) => {
    const chosen = queen ? p.skills : p.tech
    return (
      <>
        <h3>{queen ? t.skills : t.tech}</h3>
        {[0, 1, 2].map((n) => {
          const unlocked = chosen.length === n && n < (queen ? s.hallLevel : s.court.era)
          const wait = Math.ceil((p.ready[n]! - s.tick) / settings.tick)
          return (
            <div class="branch">
              <b>{queen ? t.level + ' ' + (n + 1) : en.ages[n + 1]}</b>
              {[2 * n, 2 * n + 1].map((i) => {
                const picked = chosen[n] === i
                const cost = rules.blessing[i]!
                return (
                  <button
                    aria-pressed={picked}
                    disabled={
                      !unlocked && !(queen && picked && p.aether >= cost && wait <= 0 && s.war.yrsa.hp)
                    }
                    onClick={() => order(queen ? (picked ? 'invoke' : 'skill') : 'branch', i)}
                  >
                    {picked ? '✓ ' : ''}
                    {queen ? t.powers[f]![i] : t.branches[i]}
                    {queen && (
                      <small>
                        {t.effects[i]}
                        <br />
                        {picked ? (wait > 0 ? wait + 's' : t.cast) : '✦'} · {cost} {t.aether}
                      </small>
                    )}
                  </button>
                )
              })}
            </div>
          )
        })}
      </>
    )
  }
  const workshop = s.sites.some((v) => v.kind === 'workshop' && complete(v))
  return (
    <div class="dynasty">
      <strong>
        {t.aether} {Math.floor(p.aether)} / {rules.limit} · +{flow(s).toFixed(2)} {t.income}
      </strong>
      <small>{t.permanent}</small>
      {tree(true)}
      {tree(false)}
      <h3>{t.school}</h3>
      <small>
        {t.tip} {f === 1 ? t.horizon : (t.rules[f] ?? '')}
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
      <h3>{t.fort}</h3>
      <small>{t.more}</small>
      <button
        disabled={p.fort >= s.court.era || r.stone < rules.fortCost * (1 + p.fort)}
        onClick={() => order('fortify')}
      >
        {t.masonry} · {p.fort}/3 {p.fort < 3 && ' · ' + rules.fortCost * (1 + p.fort) + ' ' + t.stone}
      </button>
      <button
        disabled={!workshop || p.siege >= s.court.era || s.stock.ore < rules.siegeCost * (1 + p.siege)}
        onClick={() => order('engines')}
      >
        {t.engines} · {p.siege}/3{' '}
        {!workshop ? t.forge : p.siege < 3 ? ' · ' + rules.siegeCost * (1 + p.siege) + ' ' + ui.ore : ''}
      </button>
    </div>
  )
}

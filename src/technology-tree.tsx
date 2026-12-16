import { useLayoutEffect, useRef, useState } from 'preact/hooks'
import { type Desk } from './strategy'
import { research } from './data/expansion'
import { clock, queue, sections, technologies, trainingSeconds, type Technology } from './technology'
import { treeText as tx } from './i18n/tree'
import { en } from './i18n/en'
import { text as t } from './i18n/court'
import { ui } from './i18n/strategy'
import { dynastyText as lore } from './i18n/dynasty'
import { courtFor } from './i18n/registry'
import { type Site, complete } from './sim/settlement'
import { table } from './realm'
import { Crest, Icon } from './icons'
import { portrait, Voxel } from './voxel-icon'
import { type Age } from './data/harbour'
import './technology-tree.css'

const titles = () => ({
  ages: tx.ceremonies,
  library: ui.library,
  choices: lore.tech,
  forge: ui.forge,
  workshop: ui.workshop,
  paths: lore.paths,
  buildings: tx.plans,
  upgrades: tx.upgrades,
  training: tx.training,
})
function Badge({ node, banner }: { node: Technology; banner: string }) {
  if (node.section === 'ages') return <Crest id={node.age as Age} banner={banner} />
  return (node.portrait && portrait(node.portrait)) || <Voxel kind={node.icon} />
}
function Location({ d, site, node, go }: { d: Desk; site?: Site; node: Technology; go: () => void }) {
  const id = site?.id ?? 0
  const jobs = queue(d.state, id)
  const studies = jobs.filter(({ job }) => job?.action === 'branch' || job?.action === 'research').length
  const name = site ? ui[site.kind] + ' #' + site.id : tx.main
  return (
    <div class="tree-location" data-site={id}>
      <button onClick={go}>
        <span>
          {name} · {en.numbers[(site?.level ?? d.state.hallLevel) - 1]}
        </span>
        <span>{tx.open} ↗</span>
      </button>
      {site && !complete(site) ? (
        <small>{tx.busy}</small>
      ) : (
        <>
          {node.troop && (
            <small>
              {trainingSeconds(node.troop, site?.level ?? 1)}s · {node.reasons.get(id) ?? tx.available}
            </small>
          )}
          {site?.kind === 'library' && (
            <small>
              {tx.queue} · {studies}/{research.slots} {studies === research.slots && t.error.queueFull}
            </small>
          )}
          {node.level && (
            <small>{node.reasons.get(id) ?? (node.status === 'locked' ? tx.locked : tx.available)}</small>
          )}
          {!node.level &&
            !node.troop &&
            node.status === 'available' &&
            node.reasons.has(id) &&
            site?.kind !== 'library' && <small>{node.reasons.get(id)}</small>}
          {!jobs.length && <small>{tx.free}</small>}
          {jobs.map(({ job, name, ticks }, i) => (
            <small class={job && node.job === job ? 'selected-job' : ''}>
              {i + 1}. {name} · {i ? ui.queued : tx.active + (ticks ? ' · ' + clock(ticks) : '')}
            </small>
          ))}
        </>
      )}
    </div>
  )
}
export function TechnologyTree({ d }: { d: Desk }) {
  void d.revision.value
  const s = d.state,
    pack = courtFor(s.realm.setup.faction),
    labels = titles()
  const nodes = technologies(s)
  const [selected, select] = useState(d.tree.value)
  const [query, search] = useState('')
  const dialog = useRef<HTMLDialogElement>(null)
  const board = useRef<HTMLDivElement>(null)
  const detail = useRef<HTMLElement>(null)
  const node = nodes.find((n) => n.id === selected) ?? nodes[0]!
  const matches = nodes.filter((n) => n.title.toLowerCase().includes(query.trim().toLowerCase()))
  function jump(id: string) {
    select(id)
    const el = board.current?.querySelector<HTMLButtonElement>('[data-node="' + id + '"]')
    el?.scrollIntoView({ block: 'center', behavior: 'instant' })
    el?.focus({ preventScroll: true })
  }
  useLayoutEffect(() => {
    const el = dialog.current!
    el.showModal()
    dialog.current?.querySelector<HTMLButtonElement>('[aria-pressed=true]')?.focus({ preventScroll: true })
    if (node.section !== 'ages') jump(node.id)
    return () => el.close()
  }, [])
  useLayoutEffect(() => {
    if (detail.current) detail.current.scrollTop = 0
  }, [node.id])
  function close() {
    dialog.current?.close()
    d.tree.value = ''
  }
  function leave() {
    close()
    table.value = -1
    d.council.value = false
  }
  function visit(site: Site) {
    leave()
    d.click({ type: 'site', id: site.id }, false, false)
    d.pan(site, true)
    // Focus the existing control without submitting an order.
    requestAnimationFrame(() => {
      const control = document.querySelector<HTMLButtonElement>('.desk [data-tech="' + node.id + '"]')
      control?.focus()
    })
  }
  function plan() {
    if (!node.kind) return
    leave()
    d.openBuild()
    if (d.panel.value === 'plans') {
      d.choose(node.kind)
      if (!d.plan.value)
        requestAnimationFrame(() => {
          document.querySelector<HTMLButtonElement>('.blueprints [data-tech="' + node.id + '"]')?.focus()
        })
    }
  }
  const other = nodes.find((n) => n.id === node.alternative)
  const needs = nodes.filter((n) => node.needs?.includes(n.id))
  const place = node.kind
    ? ui[node.kind]
    : node.section === 'upgrades' || node.section === 'training'
      ? tx.main
      : node.section === 'ages'
        ? t.title
        : lore.paths
  const availableCrew = d.ids.value.length || s.workers.some((w) => !w.aboard && w.job.type === 'idle')
  return (
    <dialog
      ref={dialog}
      class="tech-tree"
      aria-label={tx.title}
      onCancel={close}
      onKeyDown={(e) => e.stopPropagation()}
    >
      <header>
        <Crest id={s.court.era} banner={pack.banner} />
        <div>
          <h2>{tx.title}</h2>
          <small>
            {en.location} · {en.ages[s.court.era]}
          </small>
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault()
            const i = matches.findIndex((n) => n.id === selected)
            if (matches.length) jump(matches[(i + 1) % matches.length]!.id)
          }}
        >
          <input
            aria-label={tx.search}
            placeholder={tx.search}
            value={query}
            onInput={(e) => search(e.currentTarget.value)}
          />
          {query && <button disabled={!matches.length}>{matches.length} ↵</button>}
        </form>
        <select
          aria-label={tx.sections}
          value={node.section}
          onChange={(e) => jump(nodes.find((n) => n.section === e.currentTarget.value)!.id)}
        >
          {sections.map((section) => (
            <option value={section}>{labels[section]}</option>
          ))}
        </select>
        <button class="tree-close" aria-label={en.close} onClick={close}>
          <Icon id="close" />
        </button>
      </header>
      <div class="tree-content">
        <div class="tree-map" ref={board}>
          <div class="tree-ages">
            {en.ages.map((name, i) => (
              <button class={i === s.court.era ? 'current' : ''} onClick={() => jump('age-' + i)}>
                <Crest id={i as Age} banner={pack.banner} />
                <span>
                  <small>
                    {t.era} {en.numbers[i]}
                  </small>
                  {name}
                </span>
              </button>
            ))}
          </div>
          {sections.map((section) => (
            <section key={section} data-section={section}>
              <h3>
                {labels[section]}
                <small>
                  {nodes.filter((n) => n.section === section && n.status === 'available').length}{' '}
                  {tx.available}
                </small>
              </h3>
              <div class="tree-columns">
                {en.ages.map((_, age) => (
                  <div>
                    {nodes
                      .filter((n) => n.section === section && n.age === age)
                      .map((n) => (
                        <button
                          key={n.id}
                          data-node={n.id}
                          data-state={n.status}
                          aria-pressed={node.id === n.id}
                          class={
                            node.needs?.includes(n.id)
                              ? 'required'
                              : query && matches.includes(n)
                                ? 'found'
                                : ''
                          }
                          onClick={() => select(n.id)}
                        >
                          <Badge banner={pack.banner} node={n} />
                          <span>
                            {n.title}
                            <small>{n.label}</small>
                          </span>
                        </button>
                      ))}
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
        <aside ref={detail} aria-label={node.title}>
          <small class="tree-kicker">
            {place} · {en.ages[node.age]}
          </small>
          <h2>
            <Badge banner={pack.banner} node={node} />
            {node.title}
          </h2>
          <strong data-state={node.status}>{node.label}</strong>
          <p>{node.effect}</p>
          <div class="tree-cost">
            {node.cost} · {node.seconds ? node.seconds + 's' : tx.instant}
          </div>
          {node.status === 'locked' && <p class="tree-warning">{node.reason}</p>}
          {other && (
            <div class="tree-choice">
              {node.excluded ? tx.instead : node.done ? tx.excluded : tx.excludes}
              <button onClick={() => jump(other.id)}>{other.title} ↗</button>
              {node.section === 'paths' ? lore.permanent : lore.chooseTech}
            </div>
          )}
          {!!needs.length && (
            <>
              <h3>{tx.needs}</h3>
              {needs.map((n, i) => (
                <>
                  {i > 0 && n.alternative === needs[i - 1]?.id && <small>{tx.or}</small>}
                  <button class="tree-need" data-state={n.status} onClick={() => jump(n.id)}>
                    {n.done ? '✓' : '◇'} {n.title} ↗
                  </button>
                </>
              ))}
            </>
          )}
          <h3>{tx.locations}</h3>
          {node.section === 'ages' ? (
            <>
              <small>{tx.independent}</small>
              <button
                class="tree-link"
                onClick={() => {
                  leave()
                  d.council.value = true
                }}
              >
                {t.title} ↗
              </button>
            </>
          ) : node.section === 'paths' ? (
            <button
              class="tree-link"
              onClick={() => {
                leave()
                table.value = 5
              }}
            >
              {lore.paths} ↗
            </button>
          ) : !node.kind ? (
            <Location
              d={d}
              node={node}
              go={() => {
                leave()
                d.openHall()
              }}
            />
          ) : (
            <>
              {node.sites.length > 1 && <small>{tx.sites}</small>}
              {node.sites.map((site) => (
                <Location key={site.id} site={site} d={d} node={node} go={() => visit(site)} />
              ))}
              {(!node.sites.length || node.section === 'buildings') && (
                <>
                  <button class="tree-link" disabled={!availableCrew} onClick={plan}>
                    {tx.plan} · {ui[node.kind]} ↗
                  </button>
                  {!availableCrew && <small>{ui.choose}</small>}
                </>
              )}
            </>
          )}
        </aside>
      </div>
    </dialog>
  )
}

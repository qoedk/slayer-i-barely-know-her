import { useEffect, useRef } from 'preact/hooks'

// The desk has CSS zoom and a transform. Measure in viewport coordinates and
// render outside it so a scrolled catalogue cannot clip the hint.
export function useCommandHints() {
  const desk = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const root = desk.current!
    const hint = document.createElement('div')
    hint.className = 'command-hint'
    hint.role = 'tooltip'
    let target: HTMLElement | null = null
    function hide() {
      observer.disconnect()
      target = null
      hint.remove()
    }
    function place() {
      if (!target?.isConnected || !target.dataset.hint || !target.getClientRects().length) return hide()
      hint.textContent = target.dataset.hint
      if (!hint.isConnected) document.body.append(hint)
      const r = target.getBoundingClientRect()
      const area = target.closest('.library-list, .blueprints')
      const panel = area?.getBoundingClientRect()
      const gap = 10
      // The map and raid clock can fill the right gutter. Let a price
      // or refund wrap in the space to the left of the Library.
      hint.style.removeProperty('max-width')
      if (panel && area?.matches('.library-list')) {
        const room = Math.floor(panel.left - 2 * gap)
        if (room > 0 && room < hint.offsetWidth) {
          hint.style.maxWidth = room + 'px'
          hint.textContent = target.dataset.hint.replaceAll(' · ', '\n')
        }
      }
      const w = hint.offsetWidth,
        h = hint.offsetHeight
      const x = Math.max(gap, Math.min(innerWidth - w - gap, r.left + (r.width - w) / 2))
      const y = Math.max(gap, Math.min(innerHeight - h - gap, r.top + (r.height - h) / 2))
      const obstacles = [
        ...document.querySelectorAll(
          '.unit-jobs, .property, .disband, .minimap, .camera .tool, .haus, .exchange, .speech, .war-report, .library-list, .desk, .raid-clock, .supplies, .tools, .realm-toggle, .court-key, .profile, .war-table',
        ),
      ].map((e) => e.getBoundingClientRect())
      const above = Math.min(
        ...obstacles
          .filter((b) => b.left < x + w && b.right > x && b.top > innerHeight / 2)
          .map((b) => b.top),
        r.top,
      )
      const candidates = [
        [x, r.top - h - gap],
        [x, r.bottom + gap],
        [x, above - h - gap],
        [(panel ?? r).left - w - gap, y],
        [(panel ?? r).right + gap, y],
        [gap, r.top - h - gap],
        [innerWidth - w - gap, r.top - h - gap],
        [gap, innerHeight - h - gap],
        [innerWidth - w - gap, innerHeight - h - gap],
        [(innerWidth - w) / 2, (innerHeight - h) / 2],
      ] as const
      for (const [left, top] of candidates) {
        if (left < gap || top < gap || left + w > innerWidth - gap || top + h > innerHeight - gap) continue
        if (
          [r, ...obstacles].some(
            (b) => left < b.right && left + w > b.left && top < b.bottom && top + h > b.top,
          )
        )
          continue
        hint.style.left = left + 'px'
        hint.style.top = top + 'px'
        return
      }
      hint.remove()
    }
    function scroll(event: Event) {
      // Tab can scroll a focused study into view after focusin. Preserve its
      // hint only while the whole card is visible in the new scroll position.
      const list = event.target
      if (!target || !(list instanceof HTMLElement) || !list.contains(target)) return
      if (document.activeElement === target && list.closest('.library-list')) {
        const card = target.getBoundingClientRect()
        const frame = list.getBoundingClientRect()
        if (Math.round(card.top) >= Math.round(frame.top) && Math.round(card.bottom) <= Math.round(frame.bottom))
          return place()
      }
      hide()
    }
    const observer = new MutationObserver(place)
    function show(event: Event) {
      const next = event.target instanceof Element ? event.target.closest<HTMLElement>('[data-hint]') : null
      if (next === target) return
      hide()
      if (!next) return
      target = next
      observer.observe(root, {
        attributes: true,
        attributeFilter: ['data-hint'],
        childList: true,
        subtree: true,
      })
      place()
    }
    root.addEventListener('pointerover', show)
    root.addEventListener('click', hide)
    root.addEventListener('focusin', show)
    root.addEventListener('pointerleave', hide)
    root.addEventListener('focusout', hide)
    root.addEventListener('scroll', scroll, true)
    window.addEventListener('resize', hide)
    window.addEventListener('keydown', hide, true)
    window.addEventListener('pointerdown', hide, true)
    return () => {
      hide()
      root.removeEventListener('pointerover', show)
      root.removeEventListener('click', hide)
      root.removeEventListener('focusin', show)
      root.removeEventListener('pointerleave', hide)
      root.removeEventListener('focusout', hide)
      root.removeEventListener('scroll', scroll, true)
      window.removeEventListener('resize', hide)
      window.removeEventListener('keydown', hide, true)
      window.removeEventListener('pointerdown', hide, true)
    }
  }, [])
  return desk
}

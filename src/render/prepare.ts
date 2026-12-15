// Optional synchronous assets can be requested before the browser offers idle time.
// Keep the factory synchronous so even a first-frame inspection has no placeholder.
export function deferredAsset<T extends object>(create: () => T, warm: (asset: T) => void) {
  let asset: T | undefined
  let scheduled = false
  function get() {
    return (asset ??= create())
  }
  function prepare() {
    if (asset || scheduled || typeof requestIdleCallback !== 'function') return
    scheduled = true
    requestIdleCallback(() => {
      // A foreground request has already paid for the first draw.
      if (!asset && !document.hidden) warm(get())
    })
  }
  return { get, prepare }
}

// @tonylxm/use-show-delay v0.1.0. Show a loading indicator only for waits long enough to notice.
import * as React from "react"

// Whether to show an indicator for `active`: only after `delay` ms, so a fast answer never flashes
// one, and then for at least `minDuration` ms, so it never blinks off.
function useShowDelay(active: boolean, { delay = 150, minDuration = 300 } = {}) {
  const [shown, setShown] = React.useState(false)
  const shownAt = React.useRef(0)

  React.useEffect(() => {
    if (active) {
      // Already showing: leave shownAt alone, or the minimum hold would restart from this render.
      if (shown) return
      const timer = setTimeout(() => {
        shownAt.current = Date.now()
        setShown(true)
      }, delay)
      return () => clearTimeout(timer)
    }
    if (!shown) return
    const left = minDuration - (Date.now() - shownAt.current)
    const timer = setTimeout(() => setShown(false), Math.max(0, left))
    return () => clearTimeout(timer)
  }, [active, shown, delay, minDuration])

  return shown
}

export { useShowDelay }

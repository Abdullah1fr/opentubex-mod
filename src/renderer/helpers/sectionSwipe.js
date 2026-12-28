// Swipe left or right on a page to move between the bottom navigation sections.
// Phone only. It taps the neighbouring button, so routing stays the app's own.

const IGNORE = 'input, textarea, select, [contenteditable], dialog, [role="dialog"], [role="menu"], [role="slider"], video, .ftVideoPlayer, .sideNav, .topNav, .homeShelf'
const MIN_DISTANCE = 80
const MAX_TIME = 600

let start = null

// Rows that scroll sideways keep their own swipe.
function insideSideScroller(element) {
  for (let node = element; node && node !== document.body; node = node.parentElement) {
    if (node.scrollWidth > node.clientWidth + 4 && /auto|scroll/.test(getComputedStyle(node).overflowX)) return true
  }
  return false
}

document.addEventListener('touchstart', (event) => {
  start = null
  const target = event.target
  if (event.touches.length !== 1 || !(target instanceof Element) || !target.closest('.routerView') ||
      target.closest(IGNORE) || insideSideScroller(target)) return
  const { clientX: x, clientY: y } = event.touches[0]
  // The screen edges belong to Android's back gesture.
  if (x < 30 || x > window.innerWidth - 30) return
  start = { x, y, time: event.timeStamp }
}, { passive: true })

document.addEventListener('touchcancel', () => { start = null }, { passive: true })

document.addEventListener('touchend', (event) => {
  if (!start || window.innerWidth > 680) return
  const dx = event.changedTouches[0].clientX - start.x
  const dy = event.changedTouches[0].clientY - start.y
  const elapsed = event.timeStamp - start.time
  start = null
  if (Math.abs(dx) < MIN_DISTANCE || Math.abs(dx) < Math.abs(dy) * 2 || elapsed > MAX_TIME) return

  const items = [...document.querySelectorAll('.sideNav a.mobileNavItem:not(.mobileHidden)')]
  const current = items.findIndex(item => item.classList.contains('router-link-active'))
  if (current < 0) return
  // In right-to-left layouts the next section sits on the left.
  const forward = document.body.dir === 'rtl' ? dx > 0 : dx < 0
  items[current + (forward ? 1 : -1)]?.click()
}, { passive: true })

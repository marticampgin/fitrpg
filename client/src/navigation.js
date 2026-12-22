import { createContext, useContext, useLayoutEffect, useRef, useState } from 'react'

// Keep form values and panel callbacks out of the browser's persisted history.
// Only a tab name and a disposable dialog marker go to the browser.
export const ScreenMemory = createContext(null)

export function useScreenState(key, initial) {
  const memory = useContext(ScreenMemory)
  const [value, set] = useState(() =>
    memory?.has(key) ? memory.get(key) : typeof initial === 'function' ? initial() : initial,
  )
  useLayoutEffect(() => {
    memory?.set(key, value)
  }, [memory, key, value])
  return [value, set]
}

const token = performance.timeOrigin
const marker = (page, sheet = false) => ({ pepstep: token, page, sheet })

export function useNavigation(clear) {
  const [route, render] = useState({ page: 'Camp', stack: [] })
  const current = useRef(route)
  const step = useRef(null)
  const returning = useRef(false)
  const serial = useRef(0)
  const pages = useRef(new Map())
  const { page, stack } = route
  const panel = stack.at(-1)

  function update(page, stack) {
    const next = { page, stack }
    current.current = next
    render(next)
    clear()
  }
  function visit(page) {
    const previous = current.current.page
    if (previous !== page) {
      pages.current.get(previous)?.set('scroll', window.scrollY)
    }
    update(page, [])
  }
  function reset() {
    pages.current.clear()
    // An account switch must never restore the previous player's panels.
    history.replaceState(marker('Camp'), '')
    update('Camp', [])
  }
  function go(page) {
    const from = current.current
    if (page === from.page) {
      close()
      window.scrollTo(0, 0)
      return
    }
    // A receipt that links directly to another tab is replaced, not revisited.
    if (!returning.current) {
      if (from.stack.length) history.replaceState(marker(page), '')
      else history.pushState(marker(page), '')
    }
    // A deliberate tab change starts at its landing screen. Browser traversal
    // uses visit directly to restore filters and the previous scroll position.
    pages.current.delete(page)
    visit(page)
  }
  function open(modal) {
    const { page, stack } = current.current
    const type = modal.type
    const previous = stack.at(-1)?.modal
    const next = { id: ++serial.current, modal, memory: new Map() }
    if (!stack.length && !returning.current) history.pushState(marker(page, true), '')
    // Completed workouts and live reviews cannot be re-submitted by going back.
    if (type === 'reward' || type === 'intro' || (type === 'day' && previous?.edit)) {
      update(page, [next])
      return
    }
    const parent = stack.at(-2)?.modal
    if (
      type === parent?.type &&
      ((previous.type === 'replay' && ['journal', 'report'].includes(type)) ||
        (type === 'growth' && previous.type === 'live'))
    ) {
      update(page, stack.slice(0, -1))
      return
    }
    const replace = type === previous?.type || modal.live || modal.resume
    update(page, [...(replace ? stack.slice(0, -1) : stack), next])
  }
  function close() {
    const { page, stack } = current.current
    if (stack.length && history.state?.sheet && !returning.current) {
      returning.current = true
      history.back()
    }
    update(page, [])
  }
  function back() {
    const { page, stack } = current.current
    if (step.current) step.current()
    else if (stack.length > 1) update(page, stack.slice(0, -1))
    else close()
  }
  useLayoutEffect(() => {
    const previous = history.scrollRestoration
    history.scrollRestoration = 'manual'
    history.replaceState(marker(current.current.page), '')
    function pop({ state }) {
      const { page, stack } = current.current
      if (returning.current) {
        returning.current = false
        // A fast tap may have opened a new dialog before history.back completed.
        if (state?.page !== page) history.pushState(marker(page), '')
        if (stack.length) history.pushState(marker(page, true), '')
        return
      }
      if (state?.pepstep !== token) {
        history.replaceState(marker('Camp'), '')
        visit('Camp')
        return
      }
      if (stack.length && !state.sheet && page === state.page) {
        // Re-arm the single marker only while there is another step to leave.
        if (step.current || stack.length > 1) history.pushState(marker(page, true), '')
        back()
        return
      }
      if (state.sheet) history.replaceState(marker(state.page), '')
      visit(state.page)
    }
    window.addEventListener('popstate', pop)
    return () => {
      history.scrollRestoration = previous
      window.removeEventListener('popstate', pop)
    }
  }, [])
  if (!pages.current.has(page)) pages.current.set(page, new Map())
  const memory = pages.current.get(page)
  useLayoutEffect(() => {
    window.scrollTo(0, memory.get('scroll') || 0)
  }, [memory])
  return { page, panel, memory, canBack: stack.length > 1, step, back, close, open, go, reset }
}

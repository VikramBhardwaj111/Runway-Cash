// One place that knows how to load each secondary screen. Used by the router
// shell for code splitting and by the nav to warm a screen on hover or focus.

export const PAGE_LOADERS = {
  expenses: () => import('./Expenses.jsx'),
  analytics: () => import('./Analytics.jsx'),
  savings: () => import('./Savings.jsx'),
  simulator: () => import('./Simulator.jsx'),
  settings: () => import('./Settings.jsx'),
}

export function prefetchPage(id) {
  const load = PAGE_LOADERS[id]
  if (load) load()
}

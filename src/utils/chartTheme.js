export function chartColors(theme) {
  if (theme === 'light') {
    return {
      actual: '#0071e3',
      projected: '#34c759',
      plan: '#c7c7cc',
      grid: 'rgba(0, 0, 0, 0.06)',
      axis: '#8a8a8f',
      tooltipBg: 'rgba(255, 255, 255, 0.94)',
      cursor: 'rgba(0, 0, 0, 0.04)',
    }
  }
  return {
    actual: '#0a84ff',
    projected: '#30d158',
    plan: '#636366',
    grid: 'rgba(255, 255, 255, 0.07)',
    axis: '#8a8a8f',
    tooltipBg: 'rgba(44, 44, 46, 0.92)',
    cursor: 'rgba(255, 255, 255, 0.05)',
  }
}

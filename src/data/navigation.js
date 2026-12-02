import {
  LayoutDashboard,
  Receipt,
  LineChart,
  PiggyBank,
  HelpCircle,
  Settings,
} from 'lucide-react'

export const NAV_ITEMS = [
  { id: 'dashboard', label: 'Overview', short: 'Overview', icon: LayoutDashboard },
  { id: 'expenses', label: 'Expenses', short: 'Expenses', icon: Receipt },
  { id: 'analytics', label: 'Analytics', short: 'Charts', icon: LineChart },
  { id: 'savings', label: 'Savings', short: 'Savings', icon: PiggyBank },
  { id: 'simulator', label: 'Can I afford it?', short: 'Check', icon: HelpCircle },
  { id: 'settings', label: 'Settings', short: 'Settings', icon: Settings },
]

export const PAGE_COPY = {
  dashboard: {
    title: 'Overview',
    subtitle: 'Your balance, your pace, your runway',
  },
  expenses: {
    title: 'Expenses',
    subtitle: 'Every rupee you log, in one ledger',
  },
  analytics: {
    title: 'Analytics',
    subtitle: 'Where the money went and where it is heading',
  },
  simulator: {
    title: 'Can I afford it?',
    subtitle: 'Test a purchase before you make it',
  },
  savings: {
    title: 'Savings',
    subtitle: 'Money you keep by not spending it',
  },
  settings: {
    title: 'Settings',
    subtitle: 'Balance, runway length and your data',
  },
}

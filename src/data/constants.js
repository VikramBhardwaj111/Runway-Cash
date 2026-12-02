import {
  Utensils,
  ShoppingCart,
  Car,
  Home,
  ShoppingBag,
  Clapperboard,
  HeartPulse,
  GraduationCap,
  Plane,
  Tv,
  Wallet,
} from 'lucide-react'

// Empty by design: the app ships with no sample expenses, bills or balances.
export const CATEGORIES = [
  { id: 'food', label: 'Food & Dining', color: '#ff9f0a', icon: Utensils },
  { id: 'groceries', label: 'Groceries', color: '#34c759', icon: ShoppingCart },
  { id: 'transport', label: 'Transport', color: '#0a84ff', icon: Car },
  { id: 'housing', label: 'Rent & Bills', color: '#bf5af2', icon: Home },
  { id: 'shopping', label: 'Shopping', color: '#ff375f', icon: ShoppingBag },
  { id: 'fun', label: 'Entertainment', color: '#5e5ce6', icon: Clapperboard },
  { id: 'health', label: 'Health', color: '#30b0c7', icon: HeartPulse },
  { id: 'education', label: 'Education', color: '#409cff', icon: GraduationCap },
  { id: 'travel', label: 'Travel', color: '#ffd60a', icon: Plane },
  { id: 'subs', label: 'Subscriptions', color: '#af52de', icon: Tv },
  { id: 'other', label: 'Other', color: '#8e8e93', icon: Wallet },
]

export const DEFAULT_CATEGORY = 'food'
export const FUNDS_CATEGORY = 'other'

export function getCategory(id) {
  return CATEGORIES.find((category) => category.id === id) || CATEGORIES[CATEGORIES.length - 1]
}

export const RUNWAY_CASH_PRESETS = [7, 15, 30, 45, 60, 90]
export const QUICK_AMOUNTS = [100, 250, 500, 1000]

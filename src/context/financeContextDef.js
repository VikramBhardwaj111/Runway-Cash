import { createContext } from 'react'

// Kept in its own module so the provider file only exports components (fast refresh friendly).
export const FinanceContext = createContext(null)

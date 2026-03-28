export const ROLES = {
  FARMER: 'farmer',
  BUYER:  'buyer',
  EXPERT: 'expert',
  ADMIN:  'admin',
  SELLER: 'seller',
}

export const ALL_ROLES = Object.values(ROLES)

export const ROLE_DASHBOARDS = {
  [ROLES.FARMER]: '/farmer/dashboard',
  [ROLES.BUYER]:  '/buyer/dashboard',
  [ROLES.EXPERT]: '/expert/dashboard',
  [ROLES.ADMIN]:  '/admin/dashboard',
  [ROLES.SELLER]: '/seller/dashboard',
}

export const ROLE_LABELS = {
  [ROLES.FARMER]: 'Farmer',
  [ROLES.BUYER]:  'Buyer',
  [ROLES.EXPERT]: 'Expert',
  [ROLES.ADMIN]:  'Admin',
  [ROLES.SELLER]: 'Seller (Dukandar)',
}

export const ROLE_COLORS = {
  [ROLES.FARMER]: 'bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300',
  [ROLES.BUYER]:  'bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300',
  [ROLES.EXPERT]: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/40 dark:text-yellow-300',
  [ROLES.ADMIN]:  'bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300',
  [ROLES.SELLER]: 'bg-purple-100 text-purple-800 dark:bg-purple-900/40 dark:text-purple-300',
}

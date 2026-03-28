export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  REGISTER: '/register',
  VERIFY_OTP: '/verify-otp',

  FARMER: {
    DASHBOARD: '/farmer/dashboard',
    SELL_CROP: '/farmer/sell-crop',
    MY_CROPS: '/farmer/my-crops',
    ORDERS: '/farmer/orders',
    DISEASE_DETECTION: '/farmer/disease-detection',
    DISEASE_HISTORY: '/farmer/disease-history',
    CONSULT_EXPERT: '/farmer/consult-expert',
    PROFILE: '/farmer/profile',
    EDIT_CROP: (id) => `/farmer/edit-crop/${id}`,
  },

  BUYER: {
    DASHBOARD: '/buyer/dashboard',
    BROWSE: '/buyer/browse',
    ORDERS: '/buyer/orders',
    PROFILE: '/buyer/profile',
    CROP_DETAIL: (id) => `/buyer/crops/${id}`,
  },

  EXPERT: {
    DASHBOARD: '/expert/dashboard',
    CONSULTATIONS: '/expert/consultations',
    PROFILE: '/expert/profile',
    CHAT: (roomId) => `/expert/chat/${roomId}`,
  },

  ADMIN: {
    DASHBOARD: '/admin/dashboard',
    CROP_APPROVAL: '/admin/crop-approval',
    USERS: '/admin/users',
    FERTILIZERS: '/admin/fertilizers',
    SETTINGS: '/admin/settings',
  },

  SELLER: {
    LOGIN: '/seller/login',
    REGISTER: '/seller/register',
    DASHBOARD: '/seller/dashboard',
    PRODUCTS: '/seller/products',
    ADD_PRODUCT: '/seller/add-product',
    SHOP_PROFILE: '/seller/shop-profile',
  },

  FERTILIZER: {
    LIST: '/fertilizer',
    CART: '/fertilizer/cart',
    CHECKOUT: '/fertilizer/checkout',
    DETAIL: (id) => `/fertilizer/${id}`,
  },

  MARKETPLACE: {
    LIST: '/marketplace',
    DETAIL: (id) => `/marketplace/${id}`,
  },
}

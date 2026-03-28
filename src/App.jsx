import { Suspense, lazy } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import ProtectedRoute from './components/ProtectedRoute'
import LoadingSpinner from './components/LoadingSpinner'

// Auth
const Home = lazy(() => import('./pages/Home'))
const Login = lazy(() => import('./pages/auth/Login'))
const Register = lazy(() => import('./pages/auth/Register'))
const OTPVerification = lazy(() => import('./pages/auth/OTPVerification'))

// Farmer
const FarmerDashboard = lazy(() => import('./pages/farmer/Dashboard'))
const SellCrop = lazy(() => import('./pages/farmer/SellCrop'))
const MyCrops = lazy(() => import('./pages/farmer/MyCrops'))
const FarmerOrders = lazy(() => import('./pages/farmer/Orders'))
const DiseaseDetection = lazy(() => import('./pages/farmer/DiseaseDetection'))
const DiseaseHistory = lazy(() => import('./pages/farmer/DiseaseHistory'))
const ConsultExpert = lazy(() => import('./pages/farmer/ConsultExpert'))
const Profile = lazy(() => import('./pages/farmer/Profile'))

// Buyer
const BuyerDashboard = lazy(() => import('./pages/buyer/Dashboard'))
const BrowseCrops = lazy(() => import('./pages/buyer/BrowseCrops'))
const CropDetail = lazy(() => import('./pages/buyer/CropDetail'))
const BuyerOrders = lazy(() => import('./pages/buyer/MyOrders'))

// Fertilizer
const FertilizerList = lazy(() => import('./pages/fertilizer/FertilizerList'))
const ProductDetail = lazy(() => import('./pages/fertilizer/ProductDetail'))
const Cart = lazy(() => import('./pages/fertilizer/Cart'))
const Checkout = lazy(() => import('./pages/fertilizer/Checkout'))

// Expert
const ExpertDashboard = lazy(() => import('./pages/expert/Dashboard'))
const Consultations = lazy(() => import('./pages/expert/Consultations'))
const ChatRoom = lazy(() => import('./pages/expert/ChatRoom'))
const ExpertProfile = lazy(() => import('./pages/expert/Profile'))

// Admin
const AdminDashboard = lazy(() => import('./pages/admin/Dashboard'))
const CropApproval = lazy(() => import('./pages/admin/CropApproval'))
const UserManagement = lazy(() => import('./pages/admin/UserManagement'))
const FertilizerManagement = lazy(() => import('./pages/admin/FertilizerManagement'))
const Settings = lazy(() => import('./pages/admin/Settings'))

// Seller (Dukandar)
const SellerLogin = lazy(() => import('./pages/seller/SellerLogin'))
const SellerRegister = lazy(() => import('./pages/seller/SellerRegister'))
const SellerDashboard = lazy(() => import('./pages/seller/Dashboard'))
const SellerProducts = lazy(() => import('./pages/seller/Products'))
const AddProduct = lazy(() => import('./pages/seller/AddProduct'))
const ShopProfile = lazy(() => import('./pages/seller/ShopProfile'))

// Marketplace (Krishi Seed Store)
const MarketplaceList = lazy(() => import('./pages/marketplace/MarketplaceList'))
const MarketplaceDetail = lazy(() => import('./pages/marketplace/MarketplaceDetail'))

// Shorts
const ShortsFeed = lazy(() => import('./pages/shorts/ShortsFeed'))
const CreatorChannel = lazy(() => import('./pages/shorts/CreatorChannel'))

const App = () => {
  return (
    <BrowserRouter>
      <Toaster position="top-right" toastOptions={{ duration: 3000, style: { borderRadius: '12px', fontFamily: 'Inter, sans-serif' } }} />
      <Suspense fallback={<LoadingSpinner fullScreen />}>
        <Routes>
          {/* Public */}
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/verify-otp" element={<OTPVerification />} />

          {/* Seller Auth (public) */}
          <Route path="/seller/login" element={<SellerLogin />} />
          <Route path="/seller/register" element={<SellerRegister />} />

          {/* Fertilizer (accessible to all logged-in) */}
          <Route path="/fertilizer" element={<ProtectedRoute roles={['farmer','buyer','expert','admin']}><FertilizerList /></ProtectedRoute>} />
          <Route path="/fertilizer/:id" element={<ProtectedRoute roles={['farmer','buyer','expert','admin']}><ProductDetail /></ProtectedRoute>} />
          <Route path="/fertilizer/cart" element={<ProtectedRoute roles={['farmer','buyer','expert','admin']}><Cart /></ProtectedRoute>} />
          <Route path="/fertilizer/checkout" element={<ProtectedRoute roles={['farmer','buyer','expert','admin']}><Checkout /></ProtectedRoute>} />

          {/* Farmer */}
          <Route path="/farmer/dashboard" element={<ProtectedRoute roles={['farmer']}><FarmerDashboard /></ProtectedRoute>} />
          <Route path="/farmer/sell-crop" element={<ProtectedRoute roles={['farmer']}><SellCrop /></ProtectedRoute>} />
          <Route path="/farmer/my-crops" element={<ProtectedRoute roles={['farmer']}><MyCrops /></ProtectedRoute>} />
          <Route path="/farmer/edit-crop/:id" element={<ProtectedRoute roles={['farmer']}><SellCrop /></ProtectedRoute>} />
          <Route path="/farmer/orders" element={<ProtectedRoute roles={['farmer']}><FarmerOrders /></ProtectedRoute>} />
          <Route path="/farmer/disease-detection" element={<ProtectedRoute roles={['farmer']}><DiseaseDetection /></ProtectedRoute>} />
          <Route path="/farmer/disease-history" element={<ProtectedRoute roles={['farmer']}><DiseaseHistory /></ProtectedRoute>} />
          <Route path="/farmer/consult-expert" element={<ProtectedRoute roles={['farmer']}><ConsultExpert /></ProtectedRoute>} />
          <Route path="/farmer/profile" element={<ProtectedRoute roles={['farmer','expert']}><Profile /></ProtectedRoute>} />

          {/* Buyer */}
          <Route path="/buyer/dashboard" element={<ProtectedRoute roles={['buyer']}><BuyerDashboard /></ProtectedRoute>} />
          <Route path="/buyer/browse" element={<ProtectedRoute roles={['buyer']}><BrowseCrops /></ProtectedRoute>} />
          <Route path="/buyer/crops/:id" element={<ProtectedRoute roles={['buyer']}><CropDetail /></ProtectedRoute>} />
          <Route path="/buyer/orders" element={<ProtectedRoute roles={['buyer']}><BuyerOrders /></ProtectedRoute>} />
          <Route path="/buyer/profile" element={<ProtectedRoute roles={['buyer']}><Profile /></ProtectedRoute>} />

          {/* Expert */}
          <Route path="/expert/dashboard" element={<ProtectedRoute roles={['expert']}><ExpertDashboard /></ProtectedRoute>} />
          <Route path="/expert/consultations" element={<ProtectedRoute roles={['expert']}><Consultations /></ProtectedRoute>} />
          <Route path="/expert/profile" element={<ProtectedRoute roles={['expert']}><ExpertProfile /></ProtectedRoute>} />
          <Route path="/expert/chat/:roomId" element={<ProtectedRoute roles={['expert','farmer']}><ChatRoom /></ProtectedRoute>} />

          {/* Admin */}
          <Route path="/admin/dashboard" element={<ProtectedRoute roles={['admin']}><AdminDashboard /></ProtectedRoute>} />
          <Route path="/admin/crop-approval" element={<ProtectedRoute roles={['admin']}><CropApproval /></ProtectedRoute>} />
          <Route path="/admin/users" element={<ProtectedRoute roles={['admin']}><UserManagement /></ProtectedRoute>} />
          <Route path="/admin/fertilizers" element={<ProtectedRoute roles={['admin']}><FertilizerManagement /></ProtectedRoute>} />
          <Route path="/admin/settings" element={<ProtectedRoute roles={['admin']}><Settings /></ProtectedRoute>} />

          {/* Seller (Dukandar) — protected */}
          <Route path="/seller/dashboard" element={<ProtectedRoute roles={['seller']}><SellerDashboard /></ProtectedRoute>} />
          <Route path="/seller/products" element={<ProtectedRoute roles={['seller']}><SellerProducts /></ProtectedRoute>} />
          <Route path="/seller/add-product" element={<ProtectedRoute roles={['seller']}><AddProduct /></ProtectedRoute>} />
          <Route path="/seller/shop-profile" element={<ProtectedRoute roles={['seller']}><ShopProfile /></ProtectedRoute>} />

          {/* Marketplace — all logged-in roles */}
          <Route path="/marketplace" element={<ProtectedRoute roles={['farmer','buyer','expert','admin','seller']}><MarketplaceList /></ProtectedRoute>} />
          <Route path="/marketplace/:id" element={<ProtectedRoute roles={['farmer','buyer','expert','admin','seller']}><MarketplaceDetail /></ProtectedRoute>} />

          {/* AgriShorts */}
          <Route path="/shorts" element={<ProtectedRoute roles={['farmer','buyer','expert','admin','seller']}><ShortsFeed /></ProtectedRoute>} />
          <Route path="/shorts/channel/:userId" element={<ProtectedRoute roles={['farmer','buyer','expert','admin','seller']}><CreatorChannel /></ProtectedRoute>} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  )
}

export default App

import React, { lazy, Suspense } from 'react';
import { Routes, Route } from 'react-router-dom';
import ProtectedRoute from '../components/ProtectedRoute';

const Login = lazy(() => import('../pages/Login'));
const Register = lazy(() => import('../pages/Register'));
const OAuthSuccess = lazy(() => import('../pages/OAuthSuccess'));
const CompleteProfile = lazy(() => import('../pages/CompleteProfile'));
const ForgotPassword = lazy(() => import('../pages/ForgotPassword'));

const FarmerDashboard = lazy(() => import('../pages/farmer/FarmerDashboard'));
const FarmerProfile = lazy(() => import('../pages/farmer/FarmerProfile'));
const FarmerProducts = lazy(() => import('../pages/farmer/FarmerProducts'));
const FarmerOrders = lazy(() => import('../pages/farmer/FarmerOrders'));
const FarmerRecommendations = lazy(() => import('../pages/farmer/FarmerRecommendations'));
const FarmerReports = lazy(() => import('../pages/farmer/FarmerReports'));
const FarmerSensors = lazy(() => import('../pages/farmer/FarmerSensors'));
const FarmerChats = lazy(() => import('../pages/farmer/FarmerChats'));
const FarmerFarms = lazy(() => import('../pages/farmer/FarmerFarms'));
const FarmerDevices = lazy(() => import('../pages/farmer/FarmerDevices'));
const FarmerEarnings = lazy(() => import('../pages/farmer/FarmerEarnings'));

const VendorDashboard = lazy(() => import('../pages/vendor/VendorDashboard'));
const VendorProfile = lazy(() => import('../pages/vendor/VendorProfile'));
const VendorProducts = lazy(() => import('../pages/vendor/VendorProducts'));
const VendorOrders = lazy(() => import('../pages/vendor/VendorOrders'));
const VendorEarnings = lazy(() => import('../pages/vendor/VendorEarnings'));

const AdminDashboard = lazy(() => import('../pages/admin/AdminDashboard'));
const AdminMarketplace = lazy(() => import('../pages/admin/AdminMarketplace'));
const AdminReports = lazy(() => import('../pages/admin/AdminReports'));
const AdminUsers = lazy(() => import('../pages/admin/AdminUsers'));
const AdminDevices = lazy(() => import('../pages/admin/AdminDevices'));
const AdminEarnings = lazy(() => import('../pages/admin/AdminEarnings'));
const AdminLogs = lazy(() => import('../pages/admin/AdminLogs'));
const AdminCategories = lazy(() => import('../pages/admin/AdminCategories'));

const BuyerProfile = lazy(() => import('../pages/buyer/BuyerProfile'));
const BuyerOrders = lazy(() => import('../pages/buyer/BuyerOrders'));
const BuyerChats = lazy(() => import('../pages/buyer/BuyerChats'));
const BuyerReturns = lazy(() => import('../pages/buyer/BuyerReturns'));
const BuyerReviews = lazy(() => import('../pages/buyer/BuyerReviews'));
const BuyerWishlists = lazy(() => import('../pages/buyer/BuyerWishlists'));

const Home = lazy(() => import('../pages/Home'));
const Hero = lazy(() => import('../components/Hero'));
const About = lazy(() => import('../pages/About'));
const NotFound = lazy(() => import('../pages/NotFound'));
const Marketplace = lazy(() => import('../pages/Marketplace'));
const ProductDetail = lazy(() => import('../pages/ProductDetail'));
const EsewaSuccess = lazy(() => import('../pages/EsewaPayment').then(m => ({ default: m.EsewaSuccess })));
const EsewaFailure = lazy(() => import('../pages/EsewaPayment').then(m => ({ default: m.EsewaFailure })));

const PageLoader = () => (
  <div style={{ position: 'fixed', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: '#f9fafb' }}>
    <img src="/khetipng.png" alt="Kheti" style={{ width: 180, marginBottom: 20 }} />
    <div style={{ width: 1, height: 36, background: '#16a34a', marginBottom: 14 }} />
    <div style={{ letterSpacing: '0.25em', fontSize: 11, color: '#6b7280', fontFamily: 'sans-serif', textTransform: 'uppercase', marginBottom: 28 }}>Kheti</div>
    <div style={{ width: 160, height: 2, background: '#e5e7eb', borderRadius: 2, overflow: 'hidden' }}>
      <div style={{ height: '100%', width: '45%', background: '#16a34a', borderRadius: 2, animation: 'kheti-slide 1.2s ease-in-out infinite' }} />
    </div>
    <style>{`@keyframes kheti-slide{0%{transform:translateX(-120%)}100%{transform:translateX(320%)}}`}</style>
  </div>
);

function AppRoutes() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/hero" element={<Hero />} />
        <Route path="/marketplace" element={<Marketplace />} />
        <Route path="/product/:id" element={<ProductDetail />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/oauth-success" element={<OAuthSuccess />} />
        <Route path="/complete-profile" element={<CompleteProfile />} />
        <Route path="/payment/esewa/success" element={<EsewaSuccess />} />
        <Route path="/payment/esewa/failure" element={<EsewaFailure />} />

        <Route path="/farmer/dashboard" element={<ProtectedRoute allowedRoles={['FARMER']}><FarmerDashboard /></ProtectedRoute>} />
        <Route path="/farmer/profile" element={<ProtectedRoute allowedRoles={['FARMER']}><FarmerProfile /></ProtectedRoute>} />
        <Route path="/farmer/products" element={<ProtectedRoute allowedRoles={['FARMER']}><FarmerProducts /></ProtectedRoute>} />
        <Route path="/farmer/orders" element={<ProtectedRoute allowedRoles={['FARMER']}><FarmerOrders /></ProtectedRoute>} />
        <Route path="/farmer/recommendations" element={<ProtectedRoute allowedRoles={['FARMER']}><FarmerRecommendations /></ProtectedRoute>} />
        <Route path="/farmer/earnings" element={<ProtectedRoute allowedRoles={['FARMER']}><FarmerEarnings /></ProtectedRoute>} />
        <Route path="/farmer/reports" element={<ProtectedRoute allowedRoles={['FARMER']}><FarmerReports /></ProtectedRoute>} />
        <Route path="/farmer/sensors" element={<ProtectedRoute allowedRoles={['FARMER']}><FarmerSensors /></ProtectedRoute>} />
        <Route path="/farmer/chat" element={<ProtectedRoute allowedRoles={['FARMER']}><FarmerChats /></ProtectedRoute>} />
        <Route path="/farmer/farms" element={<ProtectedRoute allowedRoles={['FARMER']}><FarmerFarms /></ProtectedRoute>} />
        <Route path="/farmer/devices" element={<ProtectedRoute allowedRoles={['FARMER']}><FarmerDevices /></ProtectedRoute>} />

        <Route path="/vendor/dashboard" element={<ProtectedRoute allowedRoles={['VENDOR']}><VendorDashboard /></ProtectedRoute>} />
        <Route path="/vendor/profile" element={<ProtectedRoute allowedRoles={['VENDOR']}><VendorProfile /></ProtectedRoute>} />
        <Route path="/vendor/products" element={<ProtectedRoute allowedRoles={['VENDOR']}><VendorProducts /></ProtectedRoute>} />
        <Route path="/vendor/orders" element={<ProtectedRoute allowedRoles={['VENDOR']}><VendorOrders /></ProtectedRoute>} />
        <Route path="/vendor/earnings" element={<ProtectedRoute allowedRoles={['VENDOR']}><VendorEarnings /></ProtectedRoute>} />

        <Route path="/admin/dashboard" element={<ProtectedRoute allowedRoles={['ADMIN']}><AdminDashboard /></ProtectedRoute>} />
        <Route path="/admin/marketplace" element={<ProtectedRoute allowedRoles={['ADMIN']}><AdminMarketplace /></ProtectedRoute>} />
        <Route path="/admin/reports" element={<ProtectedRoute allowedRoles={['ADMIN']}><AdminReports /></ProtectedRoute>} />
        <Route path="/admin/users" element={<ProtectedRoute allowedRoles={['ADMIN']}><AdminUsers /></ProtectedRoute>} />
        <Route path="/admin/devices" element={<ProtectedRoute allowedRoles={['ADMIN']}><AdminDevices /></ProtectedRoute>} />
        <Route path="/admin/categories" element={<ProtectedRoute allowedRoles={['ADMIN']}><AdminCategories /></ProtectedRoute>} />
        <Route path="/admin/logs" element={<ProtectedRoute allowedRoles={['ADMIN']}><AdminLogs /></ProtectedRoute>} />
        <Route path="/admin/earnings" element={<ProtectedRoute allowedRoles={['ADMIN']}><AdminEarnings /></ProtectedRoute>} />

        <Route path="/buyer/profile" element={<ProtectedRoute allowedRoles={['BUYER']}><BuyerProfile /></ProtectedRoute>} />
        <Route path="/buyer/orders" element={<ProtectedRoute allowedRoles={['BUYER']}><BuyerOrders /></ProtectedRoute>} />
        <Route path="/buyer/chat" element={<ProtectedRoute allowedRoles={['BUYER']}><BuyerChats /></ProtectedRoute>} />
        <Route path="/buyer/returns" element={<ProtectedRoute allowedRoles={['BUYER']}><BuyerReturns /></ProtectedRoute>} />
        <Route path="/buyer/reviews" element={<ProtectedRoute allowedRoles={['BUYER']}><BuyerReviews /></ProtectedRoute>} />
        <Route path="/buyer/wishlists" element={<ProtectedRoute allowedRoles={['BUYER']}><BuyerWishlists /></ProtectedRoute>} />

        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  );
}

export default AppRoutes;

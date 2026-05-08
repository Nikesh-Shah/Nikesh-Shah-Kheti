import React from 'react';
import { Routes, Route } from 'react-router-dom';
import ProtectedRoute from '../components/ProtectedRoute';
import Login from '../pages/Login';
import Register from '../pages/Register';
import OAuthSuccess from '../pages/OAuthSuccess';
import CompleteProfile from '../pages/CompleteProfile';
import ForgotPassword from '../pages/ForgotPassword';

import FarmerDashboard from '../pages/farmer/FarmerDashboard';
import FarmerProfile from '../pages/farmer/FarmerProfile';
import FarmerProducts from '../pages/farmer/FarmerProducts';
import FarmerOrders from '../pages/farmer/FarmerOrders';
import FarmerRecommendations from '../pages/farmer/FarmerRecommendations';
import FarmerReports from '../pages/farmer/FarmerReports';
import FarmerSensors from '../pages/farmer/FarmerSensors';
import FarmerChats from '../pages/farmer/FarmerChats';
import FarmerFarms from '../pages/farmer/FarmerFarms';
import FarmerDevices from '../pages/farmer/FarmerDevices';
import FarmerEarnings from '../pages/farmer/FarmerEarnings';
import FarmerWeatherAnalytics from '../pages/farmer/FarmerWeatherAnalytics';

import VendorDashboard from '../pages/vendor/VendorDashboard';
import VendorProfile from '../pages/vendor/VendorProfile';
import VendorProducts from '../pages/vendor/VendorProducts';
import VendorOrders from '../pages/vendor/VendorOrders';
import VendorEarnings from '../pages/vendor/VendorEarnings';

import AdminDashboard from '../pages/admin/AdminDashboard';
import AdminMarketplace from '../pages/admin/AdminMarketplace';
import AdminReports from '../pages/admin/AdminReports';
import AdminUsers from '../pages/admin/AdminUsers';
import AdminDevices from '../pages/admin/AdminDevices';
import AdminEarnings from '../pages/admin/AdminEarnings';
import AdminLogs from '../pages/admin/AdminLogs';
import AdminCategories from '../pages/admin/AdminCategories';
import AdminBanners from '../pages/admin/AdminBanners';
import AdminAboutMedia from '../pages/admin/AdminAboutMedia';

import BuyerProfile from '../pages/buyer/BuyerProfile';
import BuyerOrders from '../pages/buyer/BuyerOrders';
import BuyerChats from '../pages/buyer/BuyerChats';
import BuyerReturns from '../pages/buyer/BuyerReturns';
import BuyerReviews from '../pages/buyer/BuyerReviews';
import BuyerWishlists from '../pages/buyer/BuyerWishlists';
import BuyerCarts from '../pages/buyer/BuyerCarts';

import Home from '../pages/Home';
import Hero from '../components/Hero';
import About from '../pages/About';
import NotFound from '../pages/NotFound';
import Marketplace from '../pages/Marketplace';
import ProductDetail from '../pages/ProductDetail';
import { EsewaSuccess, EsewaFailure } from '../pages/EsewaPayment';

function AppRoutes() {
  return (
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
      <Route path="/farmer/weather-analytics" element={<ProtectedRoute allowedRoles={['FARMER']}><FarmerWeatherAnalytics /></ProtectedRoute>} />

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
      <Route path="/admin/banners" element={<ProtectedRoute allowedRoles={['ADMIN']}><AdminBanners /></ProtectedRoute>} />
      <Route path="/admin/about-media" element={<ProtectedRoute allowedRoles={['ADMIN']}><AdminAboutMedia /></ProtectedRoute>} />
      <Route path="/admin/logs" element={<ProtectedRoute allowedRoles={['ADMIN']}><AdminLogs /></ProtectedRoute>} />
      <Route path="/admin/earnings" element={<ProtectedRoute allowedRoles={['ADMIN']}><AdminEarnings /></ProtectedRoute>} />

      <Route path="/buyer/profile" element={<ProtectedRoute allowedRoles={['BUYER']}><BuyerProfile /></ProtectedRoute>} />
      <Route path="/buyer/cart" element={<ProtectedRoute allowedRoles={['BUYER']}><BuyerCarts /></ProtectedRoute>} />
      <Route path="/buyer/orders" element={<ProtectedRoute allowedRoles={['BUYER']}><BuyerOrders /></ProtectedRoute>} />
      <Route path="/buyer/chat" element={<ProtectedRoute allowedRoles={['BUYER']}><BuyerChats /></ProtectedRoute>} />
      <Route path="/buyer/returns" element={<ProtectedRoute allowedRoles={['BUYER']}><BuyerReturns /></ProtectedRoute>} />
      <Route path="/buyer/reviews" element={<ProtectedRoute allowedRoles={['BUYER']}><BuyerReviews /></ProtectedRoute>} />
      <Route path="/buyer/wishlists" element={<ProtectedRoute allowedRoles={['BUYER']}><BuyerWishlists /></ProtectedRoute>} />

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default AppRoutes;


import './App.css'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import React, { useEffect } from 'react'
import { Toaster } from 'sonner'
import { useSelector } from 'react-redux'
import Login from './pages/Login'
import Register from './pages/Register';
import OAuthSuccess from './pages/OAuthSuccess';
import CompleteProfile from './pages/CompleteProfile';
import FarmerDashboard from './pages/farmer/FarmerDashboard';
import FarmerProducts from './pages/farmer/FarmerProducts';
import FarmerOrders from './pages/farmer/FarmerOrders';
import FarmerRecommendations from './pages/farmer/FarmerRecommendations';
import FarmerReports from './pages/farmer/FarmerReports';
import FarmerSensors from './pages/farmer/FarmerSensors';
import FarmerChats from './pages/farmer/FarmerChats';
import FarmerFarms from './pages/farmer/FarmerFarms';
import FarmDetails from './pages/farmer/FarmDetails';
import FarmerFields from './pages/farmer/FarmerFields';
import FieldDetails from './pages/farmer/FieldDetails';
import FarmerCrops from './pages/farmer/FarmerCrops';
import CropDetails from './pages/farmer/CropDetails';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminMarketplace from './pages/admin/AdminMarketplace';
import AdminReports from './pages/admin/AdminReports';
import AdminUsers from './pages/admin/AdminUsers';
import AdminDevices from './pages/admin/AdminDevices';
import AdminEarnings from './pages/admin/AdminEarnings';
import BuyerProfile from './pages/buyer/BuyerProfile';
import BuyerOrders from './pages/buyer/BuyerOrders';
import BuyerChats from './pages/buyer/BuyerChats';
import BuyerReturns from './pages/buyer/BuyerReturns';
import BuyerReviews from './pages/buyer/BuyerReviews';
import BuyerWishlists from './pages/buyer/BuyerWishlists';
import Home from './pages/Home';
import Hero from './components/Hero';
import About from './pages/About';
import NotFound from './pages/NotFound';
import Marketplace from './pages/Marketplace';
import ProductDetail from './pages/ProductDetail';
import ProtectedRoute from './components/ProtectedRoute';
import ForgotPassword from './pages/ForgotPassword';
import { initializeSocket, disconnectSocket } from './config/socket';
import AdminCategories from './pages/admin/AdminCategories';
import FarmerEarnings from './pages/farmer/FarmerEarnings';

function App() {
  const { token, isAuthenticated } = useSelector((state) => state.auth);

  // Initialize Socket.IO when user is authenticated
  useEffect(() => {
    if (isAuthenticated && token) {
      initializeSocket(token);
    } else {
      disconnectSocket();
    }

    return () => {
      disconnectSocket();
    };
  }, [isAuthenticated, token]);

  return (
    <>
      <Toaster position="top-right" richColors />
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/oauth-success" element={<OAuthSuccess />} />
        <Route path="/complete-profile" element={<CompleteProfile />} />
        <Route 
          path="/farmer/dashboard" 
          element={
            <ProtectedRoute allowedRoles={['FARMER']}>
              <FarmerDashboard />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/farmer/products" 
          element={
            <ProtectedRoute allowedRoles={['FARMER']}>
              <FarmerProducts />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/farmer/orders" 
          element={
            <ProtectedRoute allowedRoles={['FARMER']}>
              <FarmerOrders />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/farmer/recommendations" 
          element={
            <ProtectedRoute allowedRoles={['FARMER']}>
              <FarmerRecommendations />
            </ProtectedRoute>
          } 
        />
        <Route
          path="/farmer/earnings"
          element={
            <ProtectedRoute allowedRoles={['FARMER']}>
              <FarmerEarnings />
            </ProtectedRoute>
          }
        />
        <Route 
          path="/farmer/reports" 
          element={
            <ProtectedRoute allowedRoles={['FARMER']}>
              <FarmerReports />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/farmer/sensors" 
          element={
            <ProtectedRoute allowedRoles={['FARMER']}>
              <FarmerSensors />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/farmer/chat" 
          element={
            <ProtectedRoute allowedRoles={['FARMER']}>
              <FarmerChats />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/farmer/farms" 
          element={
            <ProtectedRoute allowedRoles={['FARMER']}>
              <FarmerFarms />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/farmer/farms/:farm_id" 
          element={
            <ProtectedRoute allowedRoles={['FARMER']}>
              <FarmDetails />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/farmer/fields" 
          element={
            <ProtectedRoute allowedRoles={['FARMER']}>
              <FarmerFields />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/farmer/fields/:field_id" 
          element={
            <ProtectedRoute allowedRoles={['FARMER']}>
              <FieldDetails />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/farmer/crops" 
          element={
            <ProtectedRoute allowedRoles={['FARMER']}>
              <FarmerCrops />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/farmer/crops/:crop_id" 
          element={
            <ProtectedRoute allowedRoles={['FARMER']}>
              <CropDetails />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/admin/dashboard" 
          element={
            <ProtectedRoute allowedRoles={['ADMIN']}>
              <AdminDashboard />
            </ProtectedRoute>
          } 
        />
        <Route
          path="/admin/devices"
          element={
            <ProtectedRoute allowedRoles={['ADMIN']}>
              <AdminDevices />
            </ProtectedRoute>
          }       
        />
        <Route 
          path="/admin/marketplace" 
          element={
            <ProtectedRoute allowedRoles={['ADMIN']}>
              <AdminMarketplace />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/admin/reports" 
          element={
            <ProtectedRoute allowedRoles={['ADMIN']}>
              <AdminReports />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/admin/users" 
          element={
            <ProtectedRoute allowedRoles={['ADMIN']}>
              <AdminUsers />
            </ProtectedRoute>
          } 
        />
        <Route
          path="/admin/categories"
          element={
            <ProtectedRoute allowedRoles={['ADMIN']}>
              <AdminCategories />
            </ProtectedRoute>
          }
        />
        <Route 
          path="/admin/devices" 
          element={
            <ProtectedRoute allowedRoles={['ADMIN']}>
              <AdminDevices />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/admin/earnings" 
          element={
            <ProtectedRoute allowedRoles={['ADMIN']}>
              <AdminEarnings />
            </ProtectedRoute>
          } 
        />

        {/* Buyer Routes */}
        <Route 
          path="/buyer/profile" 
          element={
            <ProtectedRoute allowedRoles={['BUYER']}>
              <BuyerProfile />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/buyer/orders" 
          element={
            <ProtectedRoute allowedRoles={['BUYER']}>
              <BuyerOrders />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/buyer/chat" 
          element={
            <ProtectedRoute allowedRoles={['BUYER']}>
              <BuyerChats />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/buyer/returns" 
          element={
            <ProtectedRoute allowedRoles={['BUYER']}>
              <BuyerReturns />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/buyer/reviews" 
          element={
            <ProtectedRoute allowedRoles={['BUYER']}>
              <BuyerReviews />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/buyer/wishlists" 
          element={
            <ProtectedRoute allowedRoles={['BUYER']}>
              <BuyerWishlists />
            </ProtectedRoute>
          } 
        />
    
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/marketplace" element={<Marketplace />} />
        <Route path="/hero" element={<Hero />} />
        <Route path="/product/:id" element={<ProductDetail />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Router>
    </>
  )
}

export default App

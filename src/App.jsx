import React from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { MotionConfig, AnimatePresence } from 'framer-motion';
import { useApp } from './context/AppContext';
import { checkRealStaffRole } from './services/staffLookupService';

// Customer Screens
import SplashScreen from './pages/SplashScreen';
import LoginScreen from './pages/LoginScreen';
import OTPScreen from './pages/OTPScreen';
import HomeScreen from './pages/HomeScreen';
import AllServicesScreen from './pages/AllServicesScreen';
import ServiceDetailScreen from './pages/ServiceDetailScreen';
import CartScreen from './pages/CartScreen';
import CheckoutScreen from './pages/CheckoutScreen';
import BookingConfirmedScreen from './pages/BookingConfirmedScreen';
import MyBookingsScreen from './pages/MyBookingsScreen';
import CompletionScreen from './pages/CompletionScreen';
import ProfileScreen from './pages/ProfileScreen';

// Worker Screens
import WorkerJobsScreen from './pages/worker/WorkerJobsScreen';
import WorkerMyWorkScreen from './pages/worker/WorkerMyWorkScreen';
import WorkerProfileScreen from './pages/worker/WorkerProfileScreen';
import WorkerCollectPaymentScreen from './pages/worker/WorkerCollectPaymentScreen';

// Admin Screens
import AdminBookingsScreen from './pages/admin/AdminBookingsScreen';
import AdminWorkersScreen from './pages/admin/AdminWorkersScreen';
import AdminDashboardScreen from './pages/admin/AdminDashboardScreen';
import AdminProfileScreen from './pages/admin/AdminProfileScreen';
import AdminPaymentQrScreen from './pages/admin/AdminPaymentQrScreen';
import AdminServicesScreen from './pages/admin/AdminServicesScreen';

// Role Guard Component strictly verifying server-side phone credentials
function ProtectedRoute({ children, allowedRole }) {
  const { isLoggedIn, user } = useApp();

  if (!isLoggedIn) {
    return <Navigate to="/login" replace />;
  }

  // Strictly re-verify real staff credentials on every protected navigation
  const realStaff = checkRealStaffRole(user?.phone);

  // Workers are strictly locked to Worker screens and NEVER reach Customer screens
  if (allowedRole === 'customer') {
    if (realStaff.isStaff && realStaff.role === 'worker') {
      return <Navigate to="/worker/jobs" replace />;
    }
    return children;
  }

  // Worker routes require an active worker account
  if (allowedRole === 'worker') {
    if (!realStaff.isStaff || realStaff.role !== 'worker') {
      if (realStaff.isStaff && realStaff.role === 'admin') {
        return <Navigate to="/admin/bookings" replace />;
      }
      return <Navigate to="/home" replace />;
    }
    return children;
  }

  // Super Admin exclusive routes (e.g., Payment QR settings)
  if (allowedRole === 'super_admin') {
    if (!realStaff.isStaff || realStaff.role !== 'admin' || realStaff.adminRole !== 'super_admin') {
      if (realStaff.isStaff && realStaff.role === 'admin') {
        return <Navigate to="/admin/bookings" replace />;
      }
      if (realStaff.isStaff && realStaff.role === 'worker') {
        return <Navigate to="/worker/jobs" replace />;
      }
      return <Navigate to="/home" replace />;
    }
    return children;
  }

  // Admin routes require active branch_admin or super_admin
  if (allowedRole === 'admin') {
    if (!realStaff.isStaff || realStaff.role !== 'admin') {
      if (realStaff.isStaff && realStaff.role === 'worker') {
        return <Navigate to="/worker/jobs" replace />;
      }
      return <Navigate to="/home" replace />;
    }
    return children;
  }

  return children;
}

export default function App() {
  const location = useLocation();
  const { isLoggedIn, user } = useApp();

  const getDefaultRedirect = () => {
    if (!isLoggedIn) return '/login';
    const realStaff = checkRealStaffRole(user?.phone);

    if (realStaff.isStaff && realStaff.role === 'admin') {
      return realStaff.adminRole === 'super_admin' ? '/admin/dashboard' : '/admin/bookings';
    }
    if (realStaff.isStaff && realStaff.role === 'worker') {
      return '/worker/jobs';
    }
    return '/home';
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#F4F6F8] text-[#1F2937] font-body flex justify-center">
        <AnimatePresence mode="wait">
          <Routes location={location} key={location.pathname}>
        {/* Public / Auth routes */}
        <Route path="/" element={<SplashScreen />} />
        <Route path="/login" element={<LoginScreen />} />
        <Route path="/otp" element={<OTPScreen />} />

        {/* Customer routes (workers strictly redirected to /worker/jobs) */}
        <Route
          path="/home"
          element={
            <ProtectedRoute allowedRole="customer">
              <HomeScreen />
            </ProtectedRoute>
          }
        />
        <Route
          path="/services"
          element={
            <ProtectedRoute allowedRole="customer">
              <AllServicesScreen />
            </ProtectedRoute>
          }
        />
        <Route
          path="/service/:id"
          element={
            <ProtectedRoute allowedRole="customer">
              <ServiceDetailScreen />
            </ProtectedRoute>
          }
        />
        <Route
          path="/cart"
          element={
            <ProtectedRoute allowedRole="customer">
              <CartScreen />
            </ProtectedRoute>
          }
        />
        <Route
          path="/checkout"
          element={
            <ProtectedRoute allowedRole="customer">
              <CheckoutScreen />
            </ProtectedRoute>
          }
        />
        <Route
          path="/booking-confirmed"
          element={
            <ProtectedRoute allowedRole="customer">
              <BookingConfirmedScreen />
            </ProtectedRoute>
          }
        />
        <Route
          path="/bookings"
          element={
            <ProtectedRoute allowedRole="customer">
              <MyBookingsScreen />
            </ProtectedRoute>
          }
        />
        <Route
          path="/completion"
          element={
            <ProtectedRoute allowedRole="customer">
              <CompletionScreen />
            </ProtectedRoute>
          }
        />
        <Route
          path="/support"
          element={
            <ProtectedRoute allowedRole="customer">
              <ProfileScreen />
            </ProtectedRoute>
          }
        />

        {/* Worker routes */}
        <Route
          path="/worker/jobs"
          element={
            <ProtectedRoute allowedRole="worker">
              <WorkerJobsScreen />
            </ProtectedRoute>
          }
        />
        <Route
          path="/worker/collect-payment/:bookingId"
          element={
            <ProtectedRoute allowedRole="worker">
              <WorkerCollectPaymentScreen />
            </ProtectedRoute>
          }
        />
        <Route
          path="/worker/my-work"
          element={
            <ProtectedRoute allowedRole="worker">
              <WorkerMyWorkScreen />
            </ProtectedRoute>
          }
        />
        <Route
          path="/worker/profile"
          element={
            <ProtectedRoute allowedRole="worker">
              <WorkerProfileScreen />
            </ProtectedRoute>
          }
        />

        {/* Admin routes */}
        <Route
          path="/admin/bookings"
          element={
            <ProtectedRoute allowedRole="admin">
              <AdminBookingsScreen />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/workers"
          element={
            <ProtectedRoute allowedRole="admin">
              <AdminWorkersScreen />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/dashboard"
          element={
            <ProtectedRoute allowedRole="admin">
              <AdminDashboardScreen />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/profile"
          element={
            <ProtectedRoute allowedRole="admin">
              <AdminProfileScreen />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/payment-qr"
          element={
            <ProtectedRoute allowedRole="super_admin">
              <AdminPaymentQrScreen />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/services"
          element={
            <ProtectedRoute allowedRole="super_admin">
              <AdminServicesScreen />
            </ProtectedRoute>
          }
        />

        {/* Fallback */}
        <Route path="*" element={<Navigate to={getDefaultRedirect()} replace />} />
          </Routes>
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}

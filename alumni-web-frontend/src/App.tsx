import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import MainLayout from '@/layouts/MainLayout';
import LoginPage from '@/pages/Login';
import RegisterPage from '@/pages/Register';
import AlumniListPage from '@/pages/alumni/List';
import AlumniDetailPage from '@/pages/alumni/Detail';
import AlumniProfilePage from '@/pages/alumni/Profile';
import ActivityListPage from '@/pages/activity/List';
import ActivityDetailPage from '@/pages/activity/Detail';
import DonationPage from '@/pages/Donation';
import DonationLeaderboardPage from '@/pages/donation/Leaderboard';
import MyDonationsPage from '@/pages/donation/MyDonations';
import AdminDashboardPage from '@/pages/admin/Dashboard';
import AdminReviewPage from '@/pages/admin/Review';
import AdminActivitiesPage from '@/pages/admin/Activities';
import AdminDonationsPage from '@/pages/admin/Donations';
import AdminNewsPage from '@/pages/admin/News';

const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated } = useAuthStore();
  return isAuthenticated ? <>{children}</> : <Navigate to="/login" replace />;
};

const AdminRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, user } = useAuthStore();
  const isAdmin = isAuthenticated && user?.role === 'ADMIN';
  return isAdmin ? <>{children}</> : <Navigate to="/" replace />;
};

const App: React.FC = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <MainLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="/alumni" replace />} />
          <Route path="alumni">
            <Route index element={<AlumniListPage />} />
            <Route path=":id" element={<AlumniDetailPage />} />
          </Route>
          <Route path="profile" element={<AlumniProfilePage />} />
          <Route path="activities">
            <Route index element={<ActivityListPage />} />
            <Route path=":id" element={<ActivityDetailPage />} />
          </Route>
          <Route path="donation">
            <Route index element={<DonationPage />} />
            <Route path="leaderboard" element={<DonationLeaderboardPage />} />
            <Route path="my" element={<MyDonationsPage />} />
          </Route>
          <Route path="admin">
            <Route
              index
              element={
                <AdminRoute>
                  <AdminDashboardPage />
                </AdminRoute>
              }
            />
            <Route
              path="dashboard"
              element={
                <AdminRoute>
                  <AdminDashboardPage />
                </AdminRoute>
              }
            />
            <Route
              path="review"
              element={
                <AdminRoute>
                  <AdminReviewPage />
                </AdminRoute>
              }
            />
            <Route
              path="activities"
              element={
                <AdminRoute>
                  <AdminActivitiesPage />
                </AdminRoute>
              }
            />
            <Route
              path="donations"
              element={
                <AdminRoute>
                  <AdminDonationsPage />
                </AdminRoute>
              }
            />
            <Route
              path="news"
              element={
                <AdminRoute>
                  <AdminNewsPage />
                </AdminRoute>
              }
            />
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  );
};

export default App;

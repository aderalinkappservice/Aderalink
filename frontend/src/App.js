import { BrowserRouter, Route, Routes, Navigate, useLocation } from 'react-router-dom';
import { useEffect, useState } from 'react';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import ListingsPage from './pages/ListingsPage';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import CreateListing from './pages/CreateListing';
import PropertyDetails from './pages/PropertyDetails';
import Contact from './pages/Contact';
import Settings from './pages/Settings';
import Bookmarks from './pages/Bookmarks';
import UserProfile from './pages/UserProfile';
import Messages from './pages/Messages';
import AdminRoute from './components/AdminRoute';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminLogin from './pages/admin/AdminLogin';
import Footer from './components/Footer';
import MobileBottomNav from './components/MobileBottomNav';
import ProfileCompletionModal from './components/ProfileCompletionModal';
import './App.css';

import { AuthProvider, useAuth } from './context/AuthContext';
import { BookmarkProvider } from './context/BookmarkContext';

function ScrollToTop() {
  const { pathname, search } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [pathname, search]);

  return null;
}

function AppContent() {
  const { user, token, login, logout, updateUser } = useAuth();
  const location = useLocation();
  const isAdminPortal =
    location.pathname.startsWith('/admin-portal') ||
    location.pathname.startsWith('/admin');
  const isMessagesPage = location.pathname.startsWith('/messages');

  const [darkMode, setDarkMode] = useState(
    localStorage.getItem('theme') === 'dark'
  );

  useEffect(() => {
    document.body.className = darkMode ? 'dark' : '';
    localStorage.setItem('theme', darkMode ? 'dark' : 'light');
  }, [darkMode]);

  // Track the most recent non-property route for contextual back navigation
  useEffect(() => {
    if (location && !location.pathname.startsWith('/property/')) {
      try {
        sessionStorage.setItem(
          'aderalink_last_route',
          location.pathname + location.search
        );
      } catch {
        // ignore
      }
    }
  }, [location]);

  return (
    <div className={`app-shell ${isMessagesPage ? 'messages-shell' : ''}`}>
      <ScrollToTop />
      <Navbar
        user={user}
        logoutUser={logout}
        darkMode={darkMode}
        setDarkMode={setDarkMode}
        isAdminPortal={isAdminPortal}
      />
      <main className={`app-content ${isMessagesPage ? 'messages-content' : ''}`}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/listings" element={<ListingsPage />} />
            <Route path="/contact" element={<Contact />} />
            <Route
              path="/property/:id"
              element={<PropertyDetails />}
            />
            <Route path="/user/:id" element={<UserProfile />} />
            <Route
              path="/profile"
              element={
                token && user ? (
                  <Navigate to={`/user/${user._id || user.id}`} replace />
                ) : (
                  <Navigate to="/login" replace />
                )
              }
            />
            <Route
              path="/login"
              element={<Login loginUser={login} />}
            />
            <Route path="/register" element={<Register loginUser={login} />} />
            <Route
              path="/dashboard"
              element={
                token ? (
                  <Dashboard token={token} user={user} />
                ) : (
                  <Navigate to="/login" />
                )
              }
            />
            <Route
              path="/settings"
              element={
                token ? (
                  <Settings user={user} token={token} onUpdateUser={updateUser} />
                ) : (
                  <Navigate to="/login" />
                )
              }
            />
            <Route
              path="/create-listing"
              element={
                token ? (
                  <CreateListing token={token} user={user} />
                ) : (
                  <Navigate to="/login" />
                )
              }
            />
            <Route
              path="/bookmarks"
              element={
                token ? (
                  <Bookmarks />
                ) : (
                  <Navigate to="/login" />
                )
              }
            />
            <Route
              path="/messages"
              element={
                token ? (
                  <Messages />
                ) : (
                  <Navigate to="/login" />
                )
              }
            />
            <Route path="/admin-portal/login" element={<AdminLogin />} />
            <Route path="/admin/login" element={<Navigate to="/admin-portal/login" replace />} />
            <Route
              path="/admin-portal/*"
              element={
                <AdminRoute>
                  <AdminDashboard />
                </AdminRoute>
              }
            />
            <Route
              path="/admin-portal"
              element={
                <AdminRoute>
                  <AdminDashboard />
                </AdminRoute>
              }
            />
            <Route path="/admin/*" element={<Navigate to="/admin-portal" replace />} />
            <Route path="/admin" element={<Navigate to="/admin-portal" replace />} />
          </Routes>
        </main>
        {!isAdminPortal && !isMessagesPage && <Footer />}
        <MobileBottomNav />
        <ProfileCompletionModal />
      </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <BookmarkProvider>
          <AppContent />
        </BookmarkProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;

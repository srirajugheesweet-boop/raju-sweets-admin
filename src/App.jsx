import React from 'react';
import { BrowserRouter as Router, Routes, Route, NavLink, Navigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  ShoppingBag,
  Users as UsersIcon,
  Package,
  Gift,
  BarChart3,
  CreditCard,
  Settings,
  History,
  Bell,
  Search,
  ChevronDown,
  LogOut,
  Store,
  Factory,
  Boxes,
  UserCog,
  Tag,
  Briefcase,
  Clock,
} from 'lucide-react';
import './App.css';
import logo from './assets/logo.png';

import { AuthProvider, useAuth } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';

// Pages
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import OrderManagement from './pages/OrderManagement';
import Items from './pages/Items';
import Categories from './pages/Categories';
import Stores from './pages/Stores';
import ManufacturingUnits from './pages/ManufacturingUnits';
import PackingUnits from './pages/PackingUnits';
import Users from './pages/Users';
import CreateOrder from './pages/CreateOrder';
import Customers from './pages/Customers';
import CustomerDetails from './pages/CustomerDetails';
import Employees from './pages/Employees';
import Timesheet from './pages/Timesheet';

// ─── Sidebar ─────────────────────────────────────────────────────────────────
const Sidebar = () => {
  const { user, isSuperAdmin, logout } = useAuth();

  const handleLogout = async () => {
    if (window.confirm('Are you sure you want to logout?')) {
      await logout();
    }
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <img src={logo} alt="Raju Ghee Sweets" className="logo-img" />
      </div>

      {/* Role badge */}
      <div className="sidebar-role-badge">
        <span className={`role-tag role-${user?.role}`}>
          {user?.role === 'super_admin' ? '⭐ Super Admin' :
           user?.role === 'store_admin' ? '🏪 Store Admin' : '👤 Employee'}
        </span>
        {user?.storeName && <span className="store-tag">{user.storeName}</span>}
      </div>

      <nav className="sidebar-nav">
        {/* Dashboard — all roles */}
        <NavLink to="/" end className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
          <LayoutDashboard className="nav-icon" />
          <span>Dashboard</span>
        </NavLink>

        {/* Orders — all roles */}
        <NavLink to="/orders" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
          <ShoppingBag className="nav-icon" />
          <span>Orders</span>
        </NavLink>

        {/* Customers — all roles */}
        <NavLink to="/customers" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
          <UsersIcon className="nav-icon" />
          <span>Customers</span>
        </NavLink>

        {/* Global data — all roles read, super_admin manages */}
        <NavLink to="/items" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
          <Package className="nav-icon" />
          <span>Items</span>
        </NavLink>

        <NavLink to="/categories" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
          <Tag className="nav-icon" />
          <span>Categories</span>
        </NavLink>

        {/* Super Admin only */}
        {isSuperAdmin && (
          <>
            <div className="nav-section-label">Administration</div>

            <NavLink to="/stores" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
              <Store className="nav-icon" />
              <span>Stores</span>
            </NavLink>

            <NavLink to="/manufacturing" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
              <Factory className="nav-icon" />
              <span>Manufacturing Units</span>
            </NavLink>

            <NavLink to="/packing" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
              <Boxes className="nav-icon" />
              <span>Packing Units</span>
            </NavLink>

            <NavLink to="/users" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
              <UserCog className="nav-icon" />
              <span>Users & Roles</span>
            </NavLink>

            <NavLink to="/employees" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
              <Briefcase className="nav-icon" />
              <span>Employees</span>
            </NavLink>

            <NavLink to="/timesheet" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
              <Clock className="nav-icon" />
              <span>Timesheet</span>
            </NavLink>

            <NavLink to="/reports" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
              <BarChart3 className="nav-icon" />
              <span>Reports</span>
            </NavLink>

            <NavLink to="/logs" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
              <History className="nav-icon" />
              <span>Audit Logs</span>
            </NavLink>
          </>
        )}

        <div className="nav-section-label">Account</div>

        <NavLink to="/payments" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
          <CreditCard className="nav-icon" />
          <span>Payments</span>
        </NavLink>

        <NavLink to="/settings" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
          <Settings className="nav-icon" />
          <span>Settings</span>
        </NavLink>
      </nav>

      <button
        className="nav-item logout-btn"
        style={{ marginTop: '16px', border: 'none', background: 'none', width: '100%', cursor: 'pointer' }}
        onClick={handleLogout}
      >
        <LogOut className="nav-icon" />
        <span>Logout</span>
      </button>
    </aside>
  );
};

// ─── Header ───────────────────────────────────────────────────────────────────
const Header = () => {
  const { user } = useAuth();
  const location = useLocation();
  const pageName = location.pathname === '/' ? 'Dashboard' :
    location.pathname.substring(1).split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');

  return (
    <header className="header">
      <div className="header-left">
        <div className="search-container">
          <Search className="search-icon" />
          <input type="text" placeholder="Search here..." className="search-input" />
        </div>
      </div>

      <div className="header-right">
        <div className="notification-bell">
          <Bell size={20} />
          <span className="bell-badge">3</span>
        </div>

        <div className="user-profile">
          <div className="user-info">
            <span className="user-name">{user?.mobile || 'User'}</span>
            <span className="user-role">
              {user?.role === 'super_admin' ? 'Super Admin' :
               user?.role === 'store_admin' ? `${user?.storeName || 'Store'} Admin` : 'Employee'}
            </span>
          </div>
          <div className="user-avatar-placeholder">
            {(user?.mobile || 'U').slice(-2)}
          </div>
          <ChevronDown size={16} color="#64748b" />
        </div>
      </div>
    </header>
  );
};

// ─── App Layout (authenticated shell) ─────────────────────────────────────────
const AppLayout = ({ children }) => (
  <div className="app-container">
    <Sidebar />
    <main className="main-content">
      <Header />
      <div className="page-content">
        {children}
      </div>
      <footer>
        © 2024 Raju Ghee Sweets. All rights reserved. Powered by GamaNext.
      </footer>
    </main>
  </div>
);

// ─── Root App ─────────────────────────────────────────────────────────────────
function AppRoutes() {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="auth-loading">
        <div className="auth-loading-spinner" />
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <Routes>
      {/* Public */}
      <Route path="/login" element={
        isAuthenticated ? <Navigate to="/" replace /> : <Login />
      } />

      {/* Protected — any authenticated user */}
      <Route path="/" element={
        <ProtectedRoute>
          <AppLayout><Dashboard /></AppLayout>
        </ProtectedRoute>
      } />

      <Route path="/orders" element={
        <ProtectedRoute>
          <AppLayout><OrderManagement /></AppLayout>
        </ProtectedRoute>
      } />
      
      <Route path="/orders/add" element={
        <ProtectedRoute>
          <AppLayout><CreateOrder /></AppLayout>
        </ProtectedRoute>
      } />

      <Route path="/orders/edit/:orderId" element={
        <ProtectedRoute>
          <AppLayout><CreateOrder /></AppLayout>
        </ProtectedRoute>
      } />

      <Route path="/customers" element={
        <ProtectedRoute>
          <AppLayout><Customers /></AppLayout>
        </ProtectedRoute>
      } />

      <Route path="/customers/:id" element={
        <ProtectedRoute>
          <AppLayout><CustomerDetails /></AppLayout>
        </ProtectedRoute>
      } />

      <Route path="/items" element={
        <ProtectedRoute>
          <AppLayout><Items /></AppLayout>
        </ProtectedRoute>
      } />

      <Route path="/categories" element={
        <ProtectedRoute>
          <AppLayout><Categories /></AppLayout>
        </ProtectedRoute>
      } />

      {/* Super Admin only routes */}
      <Route path="/stores" element={
        <ProtectedRoute roles={['super_admin']}>
          <AppLayout><Stores /></AppLayout>
        </ProtectedRoute>
      } />

      <Route path="/manufacturing" element={
        <ProtectedRoute roles={['super_admin']}>
          <AppLayout><ManufacturingUnits /></AppLayout>
        </ProtectedRoute>
      } />

      <Route path="/packing" element={
        <ProtectedRoute roles={['super_admin']}>
          <AppLayout><PackingUnits /></AppLayout>
        </ProtectedRoute>
      } />

      <Route path="/users" element={
        <ProtectedRoute roles={['super_admin']}>
          <AppLayout><Users /></AppLayout>
        </ProtectedRoute>
      } />

      <Route path="/employees" element={
        <ProtectedRoute roles={['super_admin']}>
          <AppLayout><Employees /></AppLayout>
        </ProtectedRoute>
      } />

      <Route path="/timesheet" element={
        <ProtectedRoute roles={['super_admin']}>
          <AppLayout><Timesheet /></AppLayout>
        </ProtectedRoute>
      } />

      {/* Catch-all */}
      <Route path="*" element={
        isAuthenticated ? <Navigate to="/" replace /> : <Navigate to="/login" replace />
      } />
    </Routes>
  );
}

function App() {
  return (
    <Router>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </Router>
  );
}

export default App;

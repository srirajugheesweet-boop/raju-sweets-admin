import React, { useState, useEffect } from 'react';
import { 
  Search, 
  Filter, 
  Plus, 
  Download, 
  MoreVertical, 
  ChevronLeft, 
  ChevronRight,
  X,
  Trash2,
  Edit2,
  Minus,
  Calendar,
  ChevronDown,
  ShoppingBag,
  CreditCard,
  Truck,
  CheckCircle2,
  AlertCircle,
  UserPlus,
  MapPin,
  ListOrdered,
  BadgePercent,
  Wallet
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import '../css/OrderManagement.css';

const OrderManagement = () => {
  const navigate = useNavigate();
  const { authFetch } = useAuth();
  const [orders, setOrders] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    placed: 0,
    assignedToStore: 0,
    inManufacturing: 0,
    inPacking: 0,
    completed: 0,
    cancelled: 0,
    totalRevenue: 0
  });
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [ordersRes, statsRes] = await Promise.all([
        authFetch('/orders'),
        authFetch('/orders/dashboard/stats')
      ]);

      if (ordersRes.ok) {
        const data = await ordersRes.json();
        setOrders(data.orders || []);
      }
      
      if (statsRes.ok) {
        const statsData = await statsRes.json();
        setStats(statsData);
      }
    } catch (err) {
      console.error('Error fetching data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleDelete = async (orderId) => {
    if (window.confirm('Are you sure you want to delete this order? This action cannot be undone.')) {
      try {
        const res = await authFetch(`/orders/${orderId}`, { method: 'DELETE' });
        if (res.ok) {
          fetchData();
        } else {
          const data = await res.json();
          alert(data.error || 'Failed to delete order');
        }
      } catch (err) {
        console.error('Delete error:', err);
      }
    }
  };

  const handleEdit = (orderId) => {
    navigate(`/orders/edit/${orderId}`);
  };

  return (
    <div className="om-container">
      {/* Header Section */}
      <div className="om-header">
        <div className="om-title-section">
          <div className="om-breadcrumb">Orders</div>
          <h1>All Orders</h1>
        </div>
        <div className="om-header-actions">
          <button className="om-secondary-btn"><Download size={14} /> Export</button>
          <button className="om-secondary-btn"><Plus size={14} /> Import</button>
          <button className="om-secondary-btn">More actions <ChevronDown size={14} /></button>
          <button className="om-add-btn" onClick={() => navigate('/orders/add')}>
            Add Order
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="om-stats-grid">
        <div className="om-stat-card">
          <span className="om-stat-label">Total Orders</span>
          <div className="om-stat-value">{stats.total.toLocaleString()}</div>
        </div>
        <div className="om-stat-card">
          <span className="om-stat-label">Total Revenue</span>
          <div className="om-stat-value">₹{stats.totalRevenue.toLocaleString()}</div>
        </div>
        <div className="om-stat-card">
          <span className="om-stat-label">Completed</span>
          <div className="om-stat-value">{stats.completed}</div>
        </div>
        <div className="om-stat-card">
          <span className="om-stat-label">In Progress</span>
          <div className="om-stat-value">{stats.placed + stats.assignedToStore + stats.inManufacturing + stats.inPacking}</div>
        </div>
        <div className="om-stat-card">
          <span className="om-stat-label">Cancelled</span>
          <div className="om-stat-value">{stats.cancelled}</div>
        </div>
      </div>

      {/* Filters Section */}
      <div className="om-filters-card">
        <div className="om-search-wrap">
          <Search size={18} className="om-search-icon" />
          <input type="text" className="om-search-input" placeholder="Search by Order ID, Customer, Phone..." />
        </div>
        <button className="om-filter-btn">
          <Filter size={18} />
          <span>Filters</span>
          <ChevronDown size={16} />
        </button>
      </div>

      {/* Tabs and Table */}
      <div className="om-table-card">
        <div className="om-table-header">
          <div className="om-tabs">
            <button className="om-tab active">All Orders</button>
            <button className="om-tab">Pending</button>
            <button className="om-tab">Processing</button>
            <button className="om-tab">Shipped</button>
            <button className="om-tab">Delivered</button>
            <button className="om-tab">Cancelled</button>
          </div>
          <button className="om-export-btn">
            <Download size={16} />
            <span>Export</span>
          </button>
        </div>

        <table className="om-table">
          <thead>
            <tr>
              <th style={{ width: '40px' }}><input type="checkbox" /></th>
              <th>Order</th>
              <th>Customer</th>
              <th>Date</th>
              <th>Amount</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan="7" style={{ textAlign: 'center', padding: '2rem' }}>Loading orders...</td></tr>
            ) : orders.map((order) => (
              <tr key={order.id}>
                <td><input type="checkbox" /></td>
                <td className="om-order-id">#{order.id.slice(-6).toUpperCase()}</td>
                <td>
                  <div className="om-customer-cell">
                    <div className="om-customer-name">{order.customerName}</div>
                    <div className="om-customer-phone">{order.customerPhone}</div>
                  </div>
                </td>
                <td>
                  <div>{new Date(order.createdAt).toLocaleDateString()}</div>
                </td>
                <td className="om-amount">₹{order.totalAmount?.toLocaleString()}</td>
                <td>
                  <span className={`om-badge om-badge-status-active`}>
                    {order.status}
                  </span>
                </td>
                <td>
                  <div className="om-actions">
                    <button className="om-action-btn" onClick={() => handleEdit(order.id)}><Edit2 size={14} /></button>
                    <button className="om-action-btn" onClick={() => handleDelete(order.id)}><Trash2 size={14} /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="om-pagination">
          <span className="om-showing-text">Showing {orders.length} orders</span>
          <div className="om-page-controls">
            <button className="om-page-btn"><ChevronLeft size={16} /></button>
            <button className="om-page-btn active">1</button>
            <button className="om-page-btn"><ChevronRight size={16} /></button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderManagement;


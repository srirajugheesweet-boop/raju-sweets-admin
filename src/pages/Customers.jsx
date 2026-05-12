import React, { useState, useEffect } from 'react';
import { 
  Search, 
  Plus, 
  User, 
  Phone, 
  MoreVertical, 
  ChevronRight, 
  Download,
  Filter,
  X,
  UserPlus,
  ChevronDown
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import '../css/Customers.css';

const Customers = () => {
  const navigate = useNavigate();
  const { authFetch } = useAuth();
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  
  // New Customer Form State
  const [newCustomer, setNewCustomer] = useState({
    firstName: '',
    lastName: '',
    mobile: ''
  });

  const fetchCustomers = async () => {
    try {
      setLoading(true);
      const res = await authFetch('/customers');
      if (res.ok) {
        const data = await res.json();
        setCustomers(data || []);
      }
    } catch (err) {
      console.error('Error fetching customers:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  const handleAddCustomer = async (e) => {
    e.preventDefault();
    try {
      const res = await authFetch('/customers', {
        method: 'POST',
        body: JSON.stringify(newCustomer)
      });
      if (res.ok) {
        setShowAddModal(false);
        setNewCustomer({ firstName: '', lastName: '', mobile: '' });
        fetchCustomers();
      } else {
        const data = await res.json();
        alert(data.error || 'Failed to add customer');
      }
    } catch (err) {
      alert('Network error');
    }
  };

  const filteredCustomers = customers.filter(c => 
    `${c.firstName} ${c.lastName}`.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.mobile.includes(searchQuery)
  );

  return (
    <div className="cs-container">
      <div className="cs-header">
        <div className="cs-title-section">
          <div className="cs-breadcrumb">Customers</div>
          <h1>All Customers</h1>
        </div>
        <div className="cs-header-actions">
          <button className="om-secondary-btn"><Download size={14} /> Export</button>
          <button className="om-secondary-btn"><Plus size={14} /> Import</button>
          <button className="om-secondary-btn">More actions <ChevronDown size={14} /></button>
          <button className="om-add-btn" onClick={() => setShowAddModal(true)}>
            Add Customer
          </button>
        </div>
      </div>

      <div className="cs-table-card">
        <div className="cs-table-header">
          <div className="cs-search-wrap">
            <Search size={16} className="cs-search-icon" />
            <input 
              type="text" 
              className="cs-search-input" 
              placeholder="Search customers" 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        <table className="cs-table">
          <thead>
            <tr>
              <th style={{ width: '40px' }}><input type="checkbox" /></th>
               <th>Customer</th>
               <th>Orders</th>
               <th>Status</th>
               <th></th>
             </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan="5" className="cs-loading">Loading...</td></tr>
            ) : filteredCustomers.map((customer) => (
              <tr key={customer.id} onClick={() => navigate(`/customers/${customer.id}`)} style={{ cursor: 'pointer' }}>
                <td><input type="checkbox" onClick={(e) => e.stopPropagation()} /></td>
                <td className="cs-user-cell">
                  <div className="cs-avatar">{(customer.firstName?.[0] || 'U').toUpperCase()}</div>
                  <div className="cs-user-info">
                    <span className="cs-user-name">{customer.firstName} {customer.lastName}</span>
                    <span className="cs-user-mobile">{customer.mobile}</span>
                  </div>
                </td>
                <td>{customer.orderCount || 0}</td>
                <td><span className="om-badge om-badge-status-active">Active</span></td>
                <td>
                  <button className="om-action-btn"><ChevronRight size={16} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Add Customer Modal */}
      {showAddModal && (
        <div className="cs-modal-overlay">
          <div className="cs-modal">
            <div className="cs-modal-header">
              <h2>Add New Customer</h2>
              <button onClick={() => setShowAddModal(false)}><X size={20} /></button>
            </div>
            <form onSubmit={handleAddCustomer} className="cs-modal-body">
              <div className="cs-form-grid">
                <div className="cs-form-group">
                  <label>First Name *</label>
                  <input 
                    type="text" 
                    required 
                    value={newCustomer.firstName}
                    onChange={(e) => setNewCustomer({...newCustomer, firstName: e.target.value})}
                    placeholder="e.g. John"
                  />
                </div>
                <div className="cs-form-group">
                  <label>Last Name</label>
                  <input 
                    type="text" 
                    value={newCustomer.lastName}
                    onChange={(e) => setNewCustomer({...newCustomer, lastName: e.target.value})}
                    placeholder="e.g. Doe"
                  />
                </div>
                <div className="cs-form-group full-width">
                  <label>Mobile Number *</label>
                  <input 
                    type="text" 
                    required 
                    value={newCustomer.mobile}
                    onChange={(e) => setNewCustomer({...newCustomer, mobile: e.target.value})}
                    placeholder="e.g. 9876543210"
                  />
                </div>
              </div>
              <div className="cs-modal-footer">
                <button type="button" className="cs-cancel-btn" onClick={() => setShowAddModal(false)}>Cancel</button>
                <button type="submit" className="cs-save-btn">Save Customer</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Customers;

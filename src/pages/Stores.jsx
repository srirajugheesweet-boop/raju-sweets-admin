import React, { useState, useEffect } from 'react';
import { 
  Search, 
  Plus, 
  MoreVertical, 
  X,
  Trash2,
  Edit2,
  Store,
  MapPin,
  Phone,
  Navigation,
  ChevronRight,
  ChevronDown,
  Download,
  Filter
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import '../css/Stores.css';

const Stores = () => {
  const { authFetch } = useAuth();
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newStore, setNewStore] = useState({ name: '', phone: '', address: '', lat: '', lng: '' });
  const [error, setError] = useState(null);

  const fetchStores = async () => {
    try {
      setLoading(true);
      const res = await authFetch('/stores');
      const data = await res.json();
      if (res.ok) {
        setStores(data.stores || []);
      }
    } catch (err) {
      console.error('Error fetching stores:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStores();
  }, []);

  const handleAddStore = async () => {
    if (!newStore.name || !newStore.address) {
      setError('Name and address are required');
      return;
    }
    setError(null);
    try {
      const coordinates = (newStore.lat && newStore.lng) ? { lat: parseFloat(newStore.lat), lng: parseFloat(newStore.lng) } : null;
      const res = await authFetch('/stores', {
        method: 'POST',
        body: JSON.stringify({
          name: newStore.name,
          phone: newStore.phone,
          address: newStore.address,
          coordinates
        })
      });
      const data = await res.json();
      
      if (res.ok) {
        setShowAddModal(false);
        setNewStore({ name: '', phone: '', address: '', lat: '', lng: '' });
        fetchStores();
      } else {
        setError(data.error || 'Failed to add store');
      }
    } catch (err) {
      setError('Network error adding store');
    }
  };

  return (
    <div className="st-container">
      <div className="st-header">
        <div className="st-title-section">
          <h1>Stores</h1>
          <p className="st-breadcrumb">Management &gt; Stores</p>
        </div>
        <div className="st-header-actions">
          <button className="om-secondary-btn">
            <Download size={16} />
            <span>Export</span>
          </button>
          <button className="om-secondary-btn">
            <Plus size={16} />
            <span>Import</span>
          </button>
          <button className="om-add-btn" onClick={() => setShowAddModal(true)}>
            <Plus size={16} />
            <span>Add Store</span>
          </button>
        </div>
      </div>

      <div className="st-filters-card">
        <div className="st-search-wrap">
          <Search size={18} className="st-search-icon" />
          <input type="text" className="st-search-input" placeholder="Search stores..." />
        </div>
        <button className="om-secondary-btn">
          <Filter size={16} />
          <span>Filters</span>
          <ChevronDown size={14} />
        </button>
      </div>

      <div className="st-table-card">
        <div className="st-table-header">
          <div className="st-tabs">
            <button className="st-tab active">All Stores</button>
            <button className="st-tab">Active</button>
            <button className="st-tab">Inactive</button>
          </div>
        </div>
        {loading ? (
          <div style={{ padding: '3rem', textAlign: 'center', color: '#64748b' }}>Loading stores...</div>
        ) : stores.length === 0 ? (
          <div style={{ padding: '3rem', textAlign: 'center', color: '#64748b' }}>No stores found. Add your first store!</div>
        ) : (
          <table className="st-table">
            <thead>
              <tr>
                <th style={{ width: '40px' }}><input type="checkbox" /></th>
                <th>Store</th>
                <th>Phone</th>
                <th>Address</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {stores.map((store) => (
                <tr key={store.id}>
                  <td><input type="checkbox" /></td>
                  <td>
                    <div className="st-store-cell">
                      <div className="st-store-icon"><Store size={18} /></div>
                      <span className="st-store-name">{store.name}</span>
                    </div>
                  </td>
                  <td>{store.phone || '-'}</td>
                  <td><div className="st-address">{store.address}</div></td>
                  <td>
                    <span className={`st-badge ${store.isActive ? 'st-badge-active' : 'st-badge-inactive'}`}>
                      {store.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td>
                    <div className="st-actions">
                      <button className="om-action-btn"><ChevronRight size={16} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {showAddModal && (
        <div className="st-modal-overlay">
          <div className="st-modal-container">
            <div className="st-modal-header">
              <div className="st-modal-title-wrap">
                <div className="st-modal-icon"><Store size={20} /></div>
                <div>
                  <h3>Add New Store</h3>
                  <p>Register a new store branch location.</p>
                </div>
              </div>
              <button className="st-action-btn" onClick={() => setShowAddModal(false)}><X size={24} /></button>
            </div>
            <div className="st-modal-body">
              {error && <div style={{ color: 'red', background: '#fee2e2', padding: '12px', borderRadius: '8px', fontSize: '0.9rem' }}>{error}</div>}
              
              <div className="st-form-group">
                <label className="st-label">Store Name *</label>
                <input type="text" placeholder="Enter store name" className="st-input" value={newStore.name} onChange={(e) => setNewStore({...newStore, name: e.target.value})} />
              </div>

              <div className="st-form-group">
                <label className="st-label">Phone Number</label>
                <input type="text" placeholder="Enter contact number" className="st-input" value={newStore.phone} onChange={(e) => setNewStore({...newStore, phone: e.target.value})} />
              </div>

              <div className="st-form-group">
                <label className="st-label">Address *</label>
                <textarea placeholder="Enter full address" className="st-input st-textarea" value={newStore.address} onChange={(e) => setNewStore({...newStore, address: e.target.value})}></textarea>
              </div>

              <div className="st-form-grid">
                <div className="st-form-group">
                  <label className="st-label">Latitude</label>
                  <input type="text" placeholder="e.g. 14.4426" className="st-input" value={newStore.lat} onChange={(e) => setNewStore({...newStore, lat: e.target.value})} />
                </div>
                <div className="st-form-group">
                  <label className="st-label">Longitude</label>
                  <input type="text" placeholder="e.g. 79.9865" className="st-input" value={newStore.lng} onChange={(e) => setNewStore({...newStore, lng: e.target.value})} />
                </div>
              </div>
            </div>
            <div className="st-modal-footer">
              <button className="st-modal-btn st-modal-btn-cancel" onClick={() => setShowAddModal(false)}>Cancel</button>
              <button className="st-modal-btn st-modal-btn-submit" onClick={handleAddStore}>Save Store</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Stores;


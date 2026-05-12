import React, { useState, useEffect } from 'react';
import { 
  Search, 
  Plus, 
  X,
  Trash2,
  Edit2,
  Boxes,
  Navigation,
  ChevronRight,
  ChevronDown,
  Download,
  Filter
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import '../css/Units.css';

const PackingUnits = () => {
  const { authFetch } = useAuth();
  const [units, setUnits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newUnit, setNewUnit] = useState({ name: '', phone: '', address: '', lat: '', lng: '' });
  const [error, setError] = useState(null);

  const fetchUnits = async () => {
    try {
      setLoading(true);
      const res = await authFetch('/units/packing');
      const data = await res.json();
      if (res.ok) {
        setUnits(data.units || []);
      } else {
        console.error('Failed to load packing units:', data.error);
      }
    } catch (err) {
      console.error('Error fetching packing units:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUnits();
  }, []);

  useEffect(() => {
    if (showAddModal) document.body.style.overflow = 'hidden';
    else document.body.style.overflow = 'unset';
    return () => { document.body.style.overflow = 'unset'; };
  }, [showAddModal]);

  const handleAddUnit = async () => {
    if (!newUnit.name || !newUnit.address) {
      setError('Name and address are required');
      return;
    }
    setError(null);
    try {
      const coordinates = (newUnit.lat && newUnit.lng) ? { lat: parseFloat(newUnit.lat), lng: parseFloat(newUnit.lng) } : null;
      const res = await authFetch('/units/packing', {
        method: 'POST',
        body: JSON.stringify({
          name: newUnit.name,
          phone: newUnit.phone,
          address: newUnit.address,
          coordinates
        })
      });
      const data = await res.json();
      
      if (res.ok) {
        setShowAddModal(false);
        setNewUnit({ name: '', phone: '', address: '', lat: '', lng: '' });
        fetchUnits(); // refresh the list
      } else {
        setError(data.error || 'Failed to add packing unit');
      }
    } catch (err) {
      setError('Network error adding packing unit');
    }
  };

  return (
    <div className="un-container">
      <div className="un-header">
        <div className="un-title-section">
          <h1>Packing Units</h1>
          <p className="un-breadcrumb">Logistics &gt; Packing Units</p>
        </div>
        <div className="un-header-actions">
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
            <span>Add Unit</span>
          </button>
        </div>
      </div>

      <div className="un-filters-card">
        <div className="un-search-wrap">
          <Search size={18} className="un-search-icon" />
          <input type="text" className="un-search-input" placeholder="Search units..." />
        </div>
        <button className="om-secondary-btn">
          <Filter size={16} />
          <span>Filters</span>
          <ChevronDown size={14} />
        </button>
      </div>

      <div className="un-table-card">
        <div className="un-table-header">
          <div className="un-tabs">
            <button className="un-tab active">All Units</button>
            <button className="un-tab">Active</button>
            <button className="un-tab">Inactive</button>
          </div>
        </div>
        {loading ? (
          <div style={{ padding: '3rem', textAlign: 'center', color: '#64748b' }}>Loading packing units...</div>
        ) : units.length === 0 ? (
          <div style={{ padding: '3rem', textAlign: 'center', color: '#64748b' }}>No units found. Add your first unit!</div>
        ) : (
          <table className="un-table">
            <thead>
              <tr>
                <th style={{ width: '40px' }}><input type="checkbox" /></th>
                <th>Unit</th>
                <th>Phone</th>
                <th>Address</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {units.map((unit) => (
                <tr key={unit.id}>
                  <td><input type="checkbox" /></td>
                  <td>
                    <div className="un-unit-cell">
                      <div className="un-unit-icon"><Boxes size={18} /></div>
                      <span className="un-unit-name">{unit.name}</span>
                    </div>
                  </td>
                  <td>{unit.phone || '-'}</td>
                  <td><div className="un-address">{unit.address}</div></td>
                  <td>
                    <span className={`un-badge ${unit.isActive ? 'un-badge-active' : 'un-badge-inactive'}`}>
                      {unit.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td>
                    <div className="un-actions">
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
        <div className="un-modal-overlay">
          <div className="un-modal-container">
            <div className="un-modal-header">
              <div className="un-modal-title-wrap">
                <div className="un-modal-icon"><Boxes size={20} /></div>
                <div>
                  <h3>Add Packing Unit</h3>
                  <p>Register a new packing/distribution unit.</p>
                </div>
              </div>
              <button className="un-action-btn" onClick={() => setShowAddModal(false)}><X size={24} /></button>
            </div>
            <div className="un-modal-body">
              {error && <div style={{ color: 'red', background: '#fee2e2', padding: '12px', borderRadius: '8px', fontSize: '0.9rem' }}>{error}</div>}
              
              <div className="un-form-group">
                <label className="un-label">Unit Name *</label>
                <input type="text" placeholder="Enter unit name" className="un-input" value={newUnit.name} onChange={(e) => setNewUnit({...newUnit, name: e.target.value})} />
              </div>

              <div className="un-form-group">
                <label className="un-label">Phone Number</label>
                <input type="text" placeholder="Enter contact number" className="un-input" value={newUnit.phone} onChange={(e) => setNewUnit({...newUnit, phone: e.target.value})} />
              </div>

              <div className="un-form-group">
                <label className="un-label">Address *</label>
                <textarea placeholder="Enter full address" className="un-input un-textarea" value={newUnit.address} onChange={(e) => setNewUnit({...newUnit, address: e.target.value})}></textarea>
              </div>

              <div className="un-form-grid">
                <div className="un-form-group">
                  <label className="un-label">Latitude</label>
                  <input type="text" placeholder="e.g. 14.4426" className="un-input" value={newUnit.lat} onChange={(e) => setNewUnit({...newUnit, lat: e.target.value})} />
                </div>
                <div className="un-form-group">
                  <label className="un-label">Longitude</label>
                  <input type="text" placeholder="e.g. 79.9865" className="un-input" value={newUnit.lng} onChange={(e) => setNewUnit({...newUnit, lng: e.target.value})} />
                </div>
              </div>
            </div>
            <div className="un-modal-footer">
              <button className="un-modal-btn un-modal-btn-cancel" onClick={() => setShowAddModal(false)}>Cancel</button>
              <button className="un-modal-btn un-modal-btn-submit" onClick={handleAddUnit}>Save Unit</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PackingUnits;

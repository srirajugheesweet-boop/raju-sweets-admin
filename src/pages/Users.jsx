import React, { useState, useEffect } from 'react';
import { 
  Search, 
  Plus, 
  UserCog, 
  X,
  Trash2,
  Edit2,
  Shield,
  Phone,
  Store,
  Factory,
  Boxes,
  ChevronRight,
  ChevronDown,
  Download,
  Filter
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import '../css/Users.css';

const Users = () => {
  const { authFetch } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [error, setError] = useState(null);

  const [newUser, setNewUser] = useState({
    mobile: '',
    role: 'employee',
    unitType: 'store',
    unitId: '',
    unitName: ''
  });

  const [units, setUnits] = useState({
    store: [],
    manufacturing: [],
    packing: []
  });

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const res = await authFetch('/users');
      const data = await res.json();
      if (res.ok) {
        setUsers(data.users || []);
      }
    } catch (err) {
      console.error('Error fetching users:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchUnits = async () => {
    try {
      const [storesRes, mfgRes, packingRes] = await Promise.all([
        authFetch('/stores'),
        authFetch('/units/manufacturing'),
        authFetch('/units/packing')
      ]);
      const storesData = await storesRes.json();
      const mfgData = await mfgRes.json();
      const packingData = await packingRes.json();
      setUnits({
        store: storesData.stores || [],
        manufacturing: mfgData.units || [],
        packing: packingData.units || []
      });
    } catch (err) {
      console.error('Error fetching units:', err);
    }
  };

  useEffect(() => {
    fetchUsers();
    fetchUnits();
  }, []);

  const handleUnitTypeChange = (e) => {
    setNewUser({ ...newUser, unitType: e.target.value, unitId: '', unitName: '' });
  };

  const handleUnitChange = (e) => {
    const selectedId = e.target.value;
    const selectedUnit = units[newUser.unitType].find(u => u.id === selectedId);
    setNewUser({ 
      ...newUser, 
      unitId: selectedId, 
      unitName: selectedUnit ? selectedUnit.name : '' 
    });
  };

  const handleAddUser = async () => {
    if (!newUser.mobile || !newUser.role) {
      setError('Mobile number and Role are required');
      return;
    }
    if (newUser.role !== 'super_admin' && !newUser.unitId) {
      setError('Please select a unit for this user');
      return;
    }
    setError(null);
    try {
      const res = await authFetch('/users', {
        method: 'POST',
        body: JSON.stringify({
          mobile: newUser.mobile,
          role: newUser.role,
          unitType: newUser.role === 'super_admin' ? null : newUser.unitType,
          unitId: newUser.role === 'super_admin' ? null : newUser.unitId,
          unitName: newUser.role === 'super_admin' ? null : newUser.unitName
        })
      });
      if (res.ok) {
        setShowAddModal(false);
        setNewUser({ mobile: '', role: 'employee', unitType: 'store', unitId: '', unitName: '' });
        fetchUsers();
      } else {
        const data = await res.json();
        setError(data.error || 'Failed to add user');
      }
    } catch (err) {
      setError('Network error adding user');
    }
  };

  const getRoleBadgeClass = (role) => {
    switch(role) {
      case 'super_admin': return 'us-badge-super';
      case 'store_admin': return 'us-badge-admin';
      default: return 'us-badge-emp';
    }
  };

  const getUnitIcon = (type) => {
    switch(type) {
      case 'store': return <Store size={14} />;
      case 'manufacturing': return <Factory size={14} />;
      case 'packing': return <Boxes size={14} />;
      default: return <Shield size={14} />;
    }
  };

  return (
    <div className="us-container">
      <div className="us-header">
        <div className="us-title-section">
          <h1>Users & Roles</h1>
          <p className="us-breadcrumb">Administration &gt; Users & Roles</p>
        </div>
        <div className="us-header-actions">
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
            <span>Add User</span>
          </button>
        </div>
      </div>

      <div className="us-filters-card">
        <div className="us-search-wrap">
          <Search size={18} className="us-search-icon" />
          <input type="text" className="us-search-input" placeholder="Search by mobile number..." />
        </div>
        <button className="om-secondary-btn">
          <Filter size={16} />
          <span>Filters</span>
          <ChevronDown size={14} />
        </button>
      </div>

      <div className="us-table-card">
        <div className="us-table-header">
          <div className="us-tabs">
            <button className="us-tab active">All Users</button>
            <button className="us-tab">Admins</button>
            <button className="us-tab">Employees</button>
          </div>
        </div>
        {loading ? (
          <div style={{ padding: '3rem', textAlign: 'center', color: '#64748b' }}>Loading users...</div>
        ) : users.length === 0 ? (
          <div style={{ padding: '3rem', textAlign: 'center', color: '#64748b' }}>No users found.</div>
        ) : (
          <table className="us-table">
            <thead>
              <tr>
                <th style={{ width: '40px' }}><input type="checkbox" /></th>
                <th>Mobile Number</th>
                <th>Role</th>
                <th>Assigned Unit</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td><input type="checkbox" /></td>
                  <td>
                    <div className="us-user-cell">
                      <div className="us-user-icon"><UserCog size={18} /></div>
                      <span className="us-mobile">{u.mobile}</span>
                    </div>
                  </td>
                  <td>
                    <span className={`us-badge ${getRoleBadgeClass(u.role)}`}>
                      <Shield size={12} />
                      {u.role.replace('_', ' ').toUpperCase()}
                    </span>
                  </td>
                  <td>
                    {u.role === 'super_admin' ? (
                      <span style={{ color: '#94a3b8', fontSize: '0.8rem' }}>Global Access</span>
                    ) : u.unitName ? (
                      <div className="us-unit-tag">
                        {getUnitIcon(u.unitType)}
                        <span>{u.unitName}</span>
                      </div>
                    ) : '-'}
                  </td>
                  <td>
                    <span className={`us-badge ${u.isActive ? 'us-badge-super' : 'danger'}`} style={{ background: u.isActive ? '' : '#fee2e2', color: u.isActive ? '' : '#b91c1c' }}>
                      {u.isActive ? 'Active' : 'Deactivated'}
                    </span>
                  </td>
                  <td>
                    <div className="us-actions">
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
        <div className="us-modal-overlay">
          <div className="us-modal-container">
            <div className="us-modal-header">
              <div className="us-modal-title-wrap">
                <div className="us-modal-icon"><UserCog size={20} /></div>
                <div>
                  <h3>Add New User</h3>
                  <p>Register a new employee and assign permissions.</p>
                </div>
              </div>
              <button className="us-action-btn" onClick={() => setShowAddModal(false)}><X size={24} /></button>
            </div>
            <div className="us-modal-body">
              {error && <div style={{ color: 'red', background: '#fee2e2', padding: '12px', borderRadius: '8px', fontSize: '0.9rem' }}>{error}</div>}
              
              <div className="us-form-group">
                <label className="us-label">Mobile Number *</label>
                <div className="us-input-wrap">
                  <Phone size={18} className="us-input-icon" />
                  <input 
                    type="text" 
                    className="us-input with-icon"
                    placeholder="e.g. 9876543210" 
                    value={newUser.mobile} 
                    onChange={(e) => setNewUser({...newUser, mobile: e.target.value})} 
                  />
                </div>
              </div>

              <div className="us-form-group">
                <label className="us-label">Role / Permission Level *</label>
                <select 
                  className="us-input" 
                  value={newUser.role} 
                  onChange={(e) => setNewUser({...newUser, role: e.target.value})}
                >
                  <option value="employee">Employee (Limited Access)</option>
                  <option value="store_admin">Admin / Manager (Unit Level)</option>
                  <option value="super_admin">Super Admin (Full Global Access)</option>
                </select>
              </div>

              {newUser.role !== 'super_admin' && (
                <div className="us-form-grid">
                  <div className="us-form-group">
                    <label className="us-label">Unit Type *</label>
                    <select className="us-input" value={newUser.unitType} onChange={handleUnitTypeChange}>
                      <option value="store">Retail Store</option>
                      <option value="manufacturing">Manufacturing Unit</option>
                      <option value="packing">Packing Unit</option>
                    </select>
                  </div>

                  <div className="us-form-group">
                    <label className="us-label">Select Unit Location *</label>
                    <select className="us-input" value={newUser.unitId} onChange={handleUnitChange}>
                      <option value="">-- Select Unit --</option>
                      {units[newUser.unitType].map(unit => (
                        <option key={unit.id} value={unit.id}>{unit.name}</option>
                      ))}
                    </select>
                  </div>
                </div>
              )}
            </div>
            <div className="us-modal-footer">
              <button className="us-modal-btn us-modal-btn-cancel" onClick={() => setShowAddModal(false)}>Cancel</button>
              <button className="us-modal-btn us-modal-btn-submit" onClick={handleAddUser}>Create User</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Users;


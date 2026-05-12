import React, { useState, useEffect } from 'react';
import { 
  Search, 
  Plus, 
  Users, 
  X,
  Trash2,
  Edit2,
  Phone,
  MapPin,
  Building,
  CreditCard,
  Calendar,
  ChevronRight,
  ChevronDown,
  Download,
  Filter,
  Store,
  Factory,
  Boxes
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import '../css/Employees.css';

const Employees = () => {
  const { authFetch } = useAuth();
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  const [units, setUnits] = useState({
    store: [],
    manufacturing: [],
    packing: []
  });

  const [newEmployee, setNewEmployee] = useState({
    name: '',
    mobile: '',
    address: '',
    city: '',
    unitType: 'store',
    unitId: '',
    unitName: '',
    salary: '',
    leaves: 2
  });

  const fetchEmployees = async () => {
    try {
      setLoading(true);
      const res = await authFetch('/collection/employees');
      if (res.ok) {
        const data = await res.json();
        setEmployees(data || []);
      }
    } catch (err) {
      console.error('Error fetching employees:', err);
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
    fetchEmployees();
    fetchUnits();
  }, []);

  const handleUnitTypeChange = (e) => {
    setNewEmployee({ ...newEmployee, unitType: e.target.value, unitId: '', unitName: '' });
  };

  const handleUnitChange = (e) => {
    const selectedId = e.target.value;
    const selectedUnit = units[newEmployee.unitType].find(u => u.id === selectedId);
    setNewEmployee({ 
      ...newEmployee, 
      unitId: selectedId, 
      unitName: selectedUnit ? selectedUnit.name : '' 
    });
  };

  const handleAddEmployee = async () => {
    if (!newEmployee.name || !newEmployee.mobile || !newEmployee.unitId) {
      setError('Name, Mobile, and Unit are required');
      return;
    }
    setError(null);
    try {
      const res = await authFetch('/collection/employees', {
        method: 'POST',
        body: JSON.stringify({
          ...newEmployee,
          salary: parseFloat(newEmployee.salary) || 0,
          leaves: parseInt(newEmployee.leaves) || 0
        })
      });
      if (res.ok) {
        setShowAddModal(false);
        setNewEmployee({ 
          name: '', 
          mobile: '', 
          address: '', 
          city: '', 
          unitType: 'store', 
          unitId: '', 
          unitName: '', 
          salary: '', 
          leaves: 2 
        });
        fetchEmployees();
      } else {
        const data = await res.json();
        setError(data.error || 'Failed to add employee');
      }
    } catch (err) {
      setError('Network error adding employee');
    }
  };

  const getUnitIcon = (type) => {
    switch(type) {
      case 'store': return <Store size={14} />;
      case 'manufacturing': return <Factory size={14} />;
      case 'packing': return <Boxes size={14} />;
      default: return <Building size={14} />;
    }
  };

  const filteredEmployees = employees.filter(emp => 
    emp.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    emp.mobile?.includes(searchQuery) ||
    emp.unitName?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="em-container">
      <div className="em-header">
        <div className="em-title-section">
          <h1>Employees</h1>
          <p className="em-breadcrumb">Management &gt; Employees</p>
        </div>
        <div className="em-header-actions">
          <button className="om-secondary-btn">
            <Download size={16} />
            <span>Export</span>
          </button>
          <button className="em-add-btn" onClick={() => setShowAddModal(true)}>
            <Plus size={16} />
            <span>Add Employee</span>
          </button>
        </div>
      </div>

      <div className="em-filters-card">
        <div className="em-search-wrap">
          <Search size={18} className="em-search-icon" />
          <input 
            type="text" 
            className="em-search-input" 
            placeholder="Search by name, mobile, or unit..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <button className="om-secondary-btn">
          <Filter size={16} />
          <span>Filters</span>
          <ChevronDown size={14} />
        </button>
      </div>

      <div className="em-table-card">
        {loading ? (
          <div style={{ padding: '3rem', textAlign: 'center', color: '#64748b' }}>Loading employees...</div>
        ) : filteredEmployees.length === 0 ? (
          <div style={{ padding: '3rem', textAlign: 'center', color: '#64748b' }}>No employees found.</div>
        ) : (
          <table className="em-table">
            <thead>
              <tr>
                <th style={{ width: '40px' }}><input type="checkbox" /></th>
                <th>Employee</th>
                <th>Contact</th>
                <th>Unit</th>
                <th>Salary</th>
                <th>Leaves</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {filteredEmployees.map((emp) => (
                <tr key={emp.id}>
                  <td><input type="checkbox" /></td>
                  <td>
                    <div className="em-employee-cell">
                      <div className="em-employee-icon"><Users size={18} /></div>
                      <div>
                        <div className="em-name">{emp.name}</div>
                        <div style={{ fontSize: '0.75rem', color: '#64748b' }}>{emp.city}</div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <div style={{ fontSize: '0.875rem' }}>{emp.mobile}</div>
                    <div style={{ fontSize: '0.75rem', color: '#64748b' }}>{emp.address}</div>
                  </td>
                  <td>
                    <div className="em-badge em-badge-unit">
                      {getUnitIcon(emp.unitType)}
                      <span>{emp.unitName}</span>
                    </div>
                  </td>
                  <td>
                    <div style={{ fontWeight: '600' }}>₹{emp.salary?.toLocaleString()}</div>
                  </td>
                  <td>
                    <div className="em-badge" style={{ background: '#fef3c7', color: '#92400e' }}>
                      <Calendar size={12} />
                      {emp.leaves} days
                    </div>
                  </td>
                  <td>
                    <span className="em-badge" style={{ background: '#dcfce7', color: '#166534' }}>
                      Active
                    </span>
                  </td>
                  <td>
                    <div className="em-actions">
                      <button className="em-action-btn"><ChevronRight size={16} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {showAddModal && (
        <div className="em-modal-overlay">
          <div className="em-modal-container">
            <div className="em-modal-header">
              <div className="em-modal-title-wrap">
                <div className="em-modal-icon"><Users size={20} /></div>
                <div>
                  <h3>Add New Employee</h3>
                  <p>Enter personal and employment details.</p>
                </div>
              </div>
              <button className="em-action-btn" onClick={() => setShowAddModal(false)}><X size={24} /></button>
            </div>
            <div className="em-modal-body">
              {error && <div style={{ color: 'red', background: '#fee2e2', padding: '12px', borderRadius: '8px', fontSize: '0.9rem', marginBottom: '1rem' }}>{error}</div>}
              
              <div className="em-form-grid">
                <div className="em-form-group">
                  <label className="em-label">Full Name *</label>
                  <input 
                    type="text" 
                    className="em-input" 
                    placeholder="Enter name" 
                    value={newEmployee.name} 
                    onChange={(e) => setNewEmployee({...newEmployee, name: e.target.value})} 
                  />
                </div>
                <div className="em-form-group">
                  <label className="em-label">Mobile Number *</label>
                  <input 
                    type="text" 
                    className="em-input" 
                    placeholder="Enter mobile" 
                    value={newEmployee.mobile} 
                    onChange={(e) => setNewEmployee({...newEmployee, mobile: e.target.value})} 
                  />
                </div>
                <div className="em-form-group full">
                  <label className="em-label">Address</label>
                  <textarea 
                    className="em-input em-textarea" 
                    placeholder="Enter full address" 
                    value={newEmployee.address} 
                    onChange={(e) => setNewEmployee({...newEmployee, address: e.target.value})} 
                  />
                </div>
                <div className="em-form-group">
                  <label className="em-label">City</label>
                  <input 
                    type="text" 
                    className="em-input" 
                    placeholder="Enter city" 
                    value={newEmployee.city} 
                    onChange={(e) => setNewEmployee({...newEmployee, city: e.target.value})} 
                  />
                </div>
                <div className="em-form-group">
                  <label className="em-label">Unit Type *</label>
                  <select className="em-input" value={newEmployee.unitType} onChange={handleUnitTypeChange}>
                    <option value="store">Retail Store</option>
                    <option value="manufacturing">Manufacturing Unit</option>
                    <option value="packing">Packing Unit</option>
                  </select>
                </div>
                <div className="em-form-group">
                  <label className="em-label">Select Unit *</label>
                  <select className="em-input" value={newEmployee.unitId} onChange={handleUnitChange}>
                    <option value="">-- Select Unit --</option>
                    {units[newEmployee.unitType].map(unit => (
                      <option key={unit.id} value={unit.id}>{unit.name}</option>
                    ))}
                  </select>
                </div>
                <div className="em-form-group">
                  <label className="em-label">Salary per Month (₹)</label>
                  <input 
                    type="number" 
                    className="em-input" 
                    placeholder="e.g. 15000" 
                    value={newEmployee.salary} 
                    onChange={(e) => setNewEmployee({...newEmployee, salary: e.target.value})} 
                  />
                </div>
                <div className="em-form-group">
                  <label className="em-label">Available Leaves</label>
                  <input 
                    type="number" 
                    className="em-input" 
                    value={newEmployee.leaves} 
                    onChange={(e) => setNewEmployee({...newEmployee, leaves: e.target.value})} 
                  />
                </div>
              </div>
            </div>
            <div className="em-modal-footer">
              <button className="em-modal-btn em-modal-btn-cancel" onClick={() => setShowAddModal(false)}>Cancel</button>
              <button className="em-modal-btn em-modal-btn-submit" onClick={handleAddEmployee}>Save Employee</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Employees;

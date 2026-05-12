import React, { useState, useEffect } from 'react';
import { 
  Search, 
  Plus, 
  MoreVertical, 
  X,
  Trash2,
  Edit2,
  Tag,
  ChevronDown,
  ChevronRight
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import '../css/Categories.css';

const Categories = () => {
  const { authFetch } = useAuth();
  const [categories, setCategories] = useState([]);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [error, setError] = useState(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [catRes, itemRes] = await Promise.all([
        authFetch('/collection/categories'),
        authFetch('/collection/items')
      ]);
      
      if (catRes.ok && itemRes.ok) {
        const catData = await catRes.json();
        const itemData = await itemRes.json();
        setCategories(catData || []);
        setItems(itemData || []);
      }
    } catch (err) {
      console.error('Error fetching categories:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleAddCategory = async () => {
    if (!newCategoryName.trim()) return;

    try {
      const res = await authFetch('/collection/categories', {
        method: 'POST',
        body: JSON.stringify({
          name: newCategoryName.trim(),
          status: 'Active'
        })
      });

      if (res.ok) {
        setNewCategoryName('');
        setShowAddModal(false);
        fetchData();
      } else {
        const data = await res.json();
        setError(data.error || 'Failed to add category');
      }
    } catch (err) {
      setError('Network error');
    }
  };

  const getItemCount = (categoryId) => {
    return items.filter(item => item.categoryId === categoryId || item.category === categoryId).length;
  };

  return (
    <div className="ct-container">
      <div className="ct-header">
        <div className="ct-title-section">
          <h1>Categories</h1>
          <p className="ct-breadcrumb">Inventory &gt; Categories</p>
        </div>
        <button className="ct-add-btn" onClick={() => setShowAddModal(true)}>
          <Plus size={18} />
          <span>Add Category</span>
        </button>
      </div>

      <div className="ct-filters-card">
        <div className="ct-search-wrap">
          <Search size={18} className="ct-search-icon" />
          <input type="text" className="ct-search-input" placeholder="Search categories..." />
        </div>
      </div>

      <div className="ct-table-card">
        {loading ? (
          <div style={{ padding: '3rem', textAlign: 'center', color: '#64748b' }}>Loading categories...</div>
        ) : (
          <table className="ct-table">
            <thead>
              <tr>
                <th style={{ width: '40px' }}><input type="checkbox" /></th>
                <th>Category Name</th>
                <th>Items Count</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {categories.map((cat) => (
                <tr key={cat.id}>
                  <td><input type="checkbox" /></td>
                  <td className="ct-cat-name">{cat.name}</td>
                  <td className="ct-item-count">{getItemCount(cat.id)} Items</td>
                  <td>
                    <span className={`ct-badge ${cat.status === 'Active' ? 'ct-badge-active' : 'ct-badge-inactive'}`}>
                      {cat.status || 'Active'}
                    </span>
                  </td>
                  <td>
                    <div className="ct-actions">
                      <button className="ct-action-btn"><ChevronRight size={16} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {showAddModal && (
        <div className="ct-modal-overlay">
          <div className="ct-modal-container">
            <div className="ct-modal-header">
              <div className="ct-modal-title-wrap">
                <div className="ct-modal-icon"><Tag size={20} /></div>
                <div>
                  <h3>Add New Category</h3>
                  <p>Product classification group.</p>
                </div>
              </div>
              <button className="ct-action-btn" onClick={() => setShowAddModal(false)}>
                <X size={24} />
              </button>
            </div>
            <div className="ct-modal-body">
              {error && <div style={{ color: 'red', background: '#fee2e2', padding: '12px', borderRadius: '8px', fontSize: '0.9rem' }}>{error}</div>}
              <div className="ct-form-group">
                <label className="ct-label">Category Name</label>
                <input 
                  type="text" 
                  className="ct-input"
                  placeholder="e.g. Premium Sweets" 
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                />
              </div>
            </div>
            <div className="ct-modal-footer">
              <button className="ct-modal-btn ct-modal-btn-cancel" onClick={() => setShowAddModal(false)}>Cancel</button>
              <button className="ct-modal-btn ct-modal-btn-submit" onClick={handleAddCategory}>Save Category</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Categories;


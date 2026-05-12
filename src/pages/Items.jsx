import React, { useState, useEffect, useRef } from 'react';
import { 
  Search, 
  Plus, 
  MoreVertical, 
  X,
  Trash2,
  Edit2,
  ShoppingBag,
  ChevronDown,
  Image as ImageIcon,
  Scale,
  Upload,
  ChevronRight
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import '../css/Items.css';

const Items = () => {
  const { authFetch } = useAuth();
  const fileInputRef = useRef(null);
  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [newItem, setNewItem] = useState({
    name: '',
    price: '',
    unitType: 'piece', 
    unitWeight: '1kg', 
    categoryId: '',
    image: null,
    imagePreview: null
  });
  const [error, setError] = useState(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [itemRes, catRes] = await Promise.all([
        authFetch('/collection/items'),
        authFetch('/collection/categories')
      ]);
      
      if (itemRes.ok && catRes.ok) {
        const itemData = await itemRes.json();
        const catData = await catRes.json();
        setItems(itemData || []);
        setCategories(catData || []);
      }
    } catch (err) {
      console.error('Error fetching items:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const compressImage = async (file) => {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = (event) => {
        const img = new Image();
        img.src = event.target.result;
        img.onload = () => {
          const canvas = document.createElement('canvas');
          let width = img.width;
          let height = img.height;
          const maxDim = 800;
          if (width > maxDim || height > maxDim) {
            if (width > height) {
              height = (height / width) * maxDim;
              width = maxDim;
            } else {
              width = (width / height) * maxDim;
              height = maxDim;
            }
          }
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, width, height);
          let quality = 0.7;
          let base64 = canvas.toDataURL('image/jpeg', quality);
          while (base64.length > 80000 && quality > 0.1) {
            quality -= 0.1;
            base64 = canvas.toDataURL('image/jpeg', quality);
          }
          resolve(base64);
        };
      };
    });
  };

  const handleImageChange = async (e) => {
    const file = e.target.files[0];
    if (file) {
      const preview = URL.createObjectURL(file);
      setNewItem({ ...newItem, image: file, imagePreview: preview });
    }
  };

  const handleAddItem = async () => {
    if (!newItem.name || !newItem.price || !newItem.categoryId) {
      setError('Please fill all required fields');
      return;
    }

    try {
      setIsUploading(true);
      setError(null);
      let imageUrl = '/sweets.png';
      if (newItem.image) {
        const compressedBase64 = await compressImage(newItem.image);
        const uploadRes = await authFetch('/upload', {
          method: 'POST',
          body: JSON.stringify({
            image: compressedBase64,
            fileName: `${newItem.name.replace(/\s+/g, '_')}_${Date.now()}.jpg`
          })
        });
        if (uploadRes.ok) {
          const uploadData = await uploadRes.json();
          imageUrl = uploadData.url;
        }
      }

      const res = await authFetch('/collection/items', {
        method: 'POST',
        body: JSON.stringify({
          name: newItem.name,
          price: parseFloat(newItem.price),
          unitType: newItem.unitType,
          unitValue: newItem.unitType === 'piece' ? 'Piece' : newItem.unitWeight,
          categoryId: newItem.categoryId,
          categoryName: categories.find(c => c.id === newItem.categoryId)?.name || '',
          status: 'In Stock',
          image: imageUrl
        })
      });

      if (res.ok) {
        setShowAddModal(false);
        setNewItem({ name: '', price: '', unitType: 'piece', unitWeight: '1kg', categoryId: '', image: null, imagePreview: null });
        fetchData();
      } else {
        const data = await res.json();
        setError(data.error || 'Failed to add item');
      }
    } catch (err) {
      setError(err.message || 'Network error');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="im-container">
      <div className="im-header">
        <div className="im-title-section">
          <h1>Items Management</h1>
          <p className="im-breadcrumb">Inventory &gt; Items</p>
        </div>
        <button className="im-add-btn" onClick={() => setShowAddModal(true)}>
          <Plus size={18} />
          <span>Add Item</span>
        </button>
      </div>

      <div className="im-filters-card">
        <div className="im-search-wrap">
          <Search size={18} className="im-search-icon" />
          <input type="text" className="im-search-input" placeholder="Search items by name, category..." />
        </div>
      </div>

      <div className="im-table-card">
        <div className="im-table-header">
          <div className="im-tabs">
            <button className="im-tab active">All Items</button>
            <button className="im-tab">In Stock</button>
            <button className="im-tab">Low Stock</button>
          </div>
        </div>
        {loading ? (
          <div style={{ padding: '3rem', textAlign: 'center', color: '#64748b' }}>Loading inventory...</div>
        ) : (
          <table className="im-table">
            <thead>
              <tr>
                <th style={{ width: '40px' }}><input type="checkbox" /></th>
                <th>Item</th>
                <th>Category</th>
                <th>Price</th>
                <th>Unit</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.id}>
                  <td><input type="checkbox" /></td>
                  <td>
                    <div className="im-item-cell">
                      <div className="im-item-img">
                        <img 
                          src={item.image || '/sweets.png'} 
                          alt={item.name} 
                          onError={(e) => e.target.src = '/sweets.png'}
                        />
                      </div>
                      <span className="im-item-name">{item.name}</span>
                    </div>
                  </td>
                  <td>
                    <span className="im-badge im-badge-category">
                      {item.categoryName || 'General'}
                    </span>
                  </td>
                  <td className="im-price">₹{item.price}</td>
                  <td>{item.unitValue || item.unit}</td>
                  <td>
                    <span className={`im-badge ${item.status === 'Low Stock' ? 'im-badge-status-low-stock' : 'im-badge-status-in-stock'}`}>
                      {item.status || 'In Stock'}
                    </span>
                  </td>
                  <td>
                    <div className="im-actions">
                      <button className="im-action-btn"><ChevronRight size={16} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {showAddModal && (
        <div className="im-modal-overlay">
          <div className="im-modal-container">
            <div className="im-modal-header">
              <div className="im-modal-title-wrap">
                <div className="im-modal-icon"><Plus size={20} /></div>
                <div>
                  <h3>Add New Item</h3>
                  <p>Product information and stock settings.</p>
                </div>
              </div>
              <button className="im-modal-close" onClick={() => setShowAddModal(false)}>
                <X size={24} />
              </button>
            </div>
            <div className="im-modal-body">
              {error && <div style={{ color: 'red', background: '#fee2e2', padding: '12px', borderRadius: '8px', fontSize: '0.9rem' }}>{error}</div>}
              
              <div className="im-form-group">
                <label className="im-label">Item Image</label>
                <div 
                  className="im-upload-box" 
                  onClick={() => fileInputRef.current.click()}
                  style={{ 
                    backgroundImage: newItem.imagePreview ? `url(${newItem.imagePreview})` : 'none',
                    backgroundColor: newItem.imagePreview ? '#f8fafc' : 'transparent'
                  }}
                >
                  {!newItem.imagePreview && (
                    <>
                      <Upload size={32} color="#64748b" />
                      <span className="im-upload-text">Upload product image</span>
                    </>
                  )}
                </div>
                <input type="file" ref={fileInputRef} hidden accept="image/*" onChange={handleImageChange} />
              </div>

              <div className="im-form-grid">
                <div className="im-form-group full">
                  <label className="im-label">Item Name *</label>
                  <input 
                    type="text" 
                    className="im-input"
                    placeholder="e.g. Special Ghee Laddu" 
                    value={newItem.name}
                    onChange={(e) => setNewItem({...newItem, name: e.target.value})}
                  />
                </div>
                
                <div className="im-form-group">
                  <label className="im-label">Unit Type *</label>
                  <select 
                    className="im-input"
                    value={newItem.unitType}
                    onChange={(e) => setNewItem({...newItem, unitType: e.target.value})}
                  >
                    <option value="piece">Per Piece</option>
                    <option value="weight">By Weight (per kg)</option>
                  </select>
                </div>

                <div className="im-form-group">
                  <label className="im-label">{newItem.unitType === 'piece' ? 'Price (₹/pc)' : 'Price (₹/kg)'} *</label>
                  <input 
                    type="number" 
                    className="im-input"
                    placeholder="0.00" 
                    value={newItem.price}
                    onChange={(e) => setNewItem({...newItem, price: e.target.value})}
                  />
                </div>

                {newItem.unitType === 'weight' && (
                  <div className="im-form-group">
                    <label className="im-label">Weight Unit</label>
                    <select 
                      className="im-input"
                      value={newItem.unitWeight}
                      onChange={(e) => setNewItem({...newItem, unitWeight: e.target.value})}
                    >
                      <option value="1kg">1 KG</option>
                      <option value="500g">500 Grams</option>
                      <option value="250g">250 Grams</option>
                    </select>
                  </div>
                )}

                <div className={`im-form-group ${newItem.unitType === 'piece' ? 'full' : ''}`}>
                  <label className="im-label">Category *</label>
                  <select 
                    className="im-input"
                    value={newItem.categoryId}
                    onChange={(e) => setNewItem({...newItem, categoryId: e.target.value})}
                  >
                    <option value="">Select Category</option>
                    {categories.map(cat => (
                      <option key={cat.id} value={cat.id}>{cat.name}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
            <div className="im-modal-footer">
              <button className="im-modal-btn im-modal-btn-cancel" disabled={isUploading} onClick={() => setShowAddModal(false)}>Cancel</button>
              <button className="im-modal-btn im-modal-btn-submit" disabled={isUploading} onClick={handleAddItem}>
                {isUploading ? 'Adding...' : 'Add to Inventory'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Items;


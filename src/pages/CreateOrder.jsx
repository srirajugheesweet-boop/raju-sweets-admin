import React, { useState, useEffect } from 'react';
import { 
  Search, 
  Plus, 
  X, 
  Trash2, 
  ChevronRight, 
  User, 
  MapPin, 
  ShoppingBag,
  ArrowLeft,
  Info,
  Scale,
  CreditCard
} from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import '../css/CreateOrder.css';

const CreateOrder = () => {
  const navigate = useNavigate();
  const { orderId } = useParams();
  const { authFetch } = useAuth();
  const [items, setItems] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [isEditMode, setIsEditMode] = useState(false);
  
  // Form State
  const [customer, setCustomer] = useState({
    name: '',
    phone: '',
    address: ''
  });
  const [orderItems, setOrderItems] = useState([]);
  const [discount, setDiscount] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState(''); 
  const [orderStatus, setOrderStatus] = useState('Created');
  const [stores, setStores] = useState([]);
  const [selectedStore, setSelectedStore] = useState({ id: '', name: '' });
  
  // Weight Modal State
  const [showWeightModal, setShowWeightModal] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [weightValue, setWeightValue] = useState('');
  const [amountValue, setAmountValue] = useState('');

  const fetchData = async () => {
    try {
      setLoading(true);
      const [itemsRes, storesRes] = await Promise.all([
        authFetch('/collection/items'),
        authFetch('/collection/stores')
      ]);

      if (itemsRes.ok) {
        const data = await itemsRes.json();
        setItems(data || []);
      }

      if (storesRes.ok) {
        const data = await storesRes.json();
        setStores(data || []);
      }

      // If editing, fetch order details
      if (orderId) {
        setIsEditMode(true);
        const orderRes = await authFetch(`/orders/${orderId}`);
        if (orderRes.ok) {
          const order = await orderRes.json();
          setCustomer({
            name: order.customerName,
            phone: order.customerPhone,
            address: order.customerAddress || ''
          });
          setOrderItems(order.items.map(item => ({
            id: item.itemId,
            ...item
          })));
          setDiscount(order.discount || 0);
          setPaymentMethod(order.paymentMethod || '');
          setOrderStatus(order.status || 'Created');
          setSelectedStore({ id: order.storeId || '', name: order.storeName || '' });
        }
      }
    } catch (err) {
      console.error('Error fetching data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [orderId]);

  const handleAddItem = (item) => {
    if (item.unitType === 'piece') {
      const existing = orderItems.find(oi => oi.id === item.id);
      if (existing) {
        setOrderItems(orderItems.map(oi => 
          oi.id === item.id ? { ...oi, qty: oi.qty + 1 } : oi
        ));
      } else {
        setOrderItems([...orderItems, { ...item, qty: 1 }]);
      }
    } else {
      setSelectedItem(item);
      setWeightValue('');
      setAmountValue('');
      setShowWeightModal(true);
    }
  };

  const calculateFromWeight = (weight, pricePerKg) => {
    const val = parseFloat(weight);
    if (!isNaN(val)) {
      setAmountValue((val * pricePerKg).toFixed(2));
    } else {
      setAmountValue('');
    }
  };

  const calculateFromAmount = (amount, pricePerKg) => {
    const val = parseFloat(amount);
    if (!isNaN(val)) {
      setWeightValue((val / pricePerKg).toFixed(3));
    } else {
      setWeightValue('');
    }
  };

  const confirmWeightItem = () => {
    if (!weightValue || !amountValue) return;
    
    const weight = parseFloat(weightValue);
    const amount = parseFloat(amountValue);
    
    setOrderItems([...orderItems, { 
      ...selectedItem, 
      qty: weight, 
      price: selectedItem.price, 
      total: amount
    }]);
    
    setShowWeightModal(false);
  };

  const removeItem = (index) => {
    setOrderItems(orderItems.filter((_, i) => i !== index));
  };

  const calculateSubtotal = () => {
    return orderItems.reduce((sum, item) => {
      if (item.unitType === 'weight') {
        return sum + (item.total || 0);
      }
      return sum + (item.price * item.qty);
    }, 0);
  };

  const subtotal = calculateSubtotal();
  const grandTotal = Math.max(0, subtotal - parseFloat(discount || 0));

  const handleSubmit = async () => {
    if (!customer.name || !customer.phone || orderItems.length === 0) {
      alert('Please fill customer details and add at least one item.');
      return;
    }

    try {
      const payload = {
        customerName: customer.name,
        customerPhone: customer.phone,
        customerAddress: customer.address,
        items: orderItems.map(item => ({
          itemId: item.id || item.itemId,
          name: item.name,
          qty: item.qty,
          price: item.price,
          unitType: item.unitType,
          total: item.unitType === 'weight' ? item.total : item.price * item.qty
        })),
        subtotal,
        discount: parseFloat(discount),
        totalAmount: grandTotal,
        paymentMethod,
        status: orderStatus,
        storeId: selectedStore.id,
        storeName: selectedStore.name
      };

      const res = await authFetch(isEditMode ? `/orders/${orderId}` : '/orders', {
        method: isEditMode ? 'PATCH' : 'POST',
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        navigate('/orders');
      } else {
        const data = await res.json();
        alert(data.error || `Failed to ${isEditMode ? 'update' : 'create'} order`);
      }
    } catch (err) {
      alert('Network error');
    }
  };

  const filteredItems = items.filter(item => 
    item.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading && orderId) return <div style={{ padding: '2rem', textAlign: 'center' }}>Loading Order Details...</div>;

  return (
    <div className="co-main-container">
      <div className="co-header">
        <div className="co-header-left">
          <button className="co-back-btn" onClick={() => navigate('/orders')}>
            <ArrowLeft size={20} />
          </button>
          <div className="co-title-section">
            <h1>{isEditMode ? 'Edit Order' : 'Add New Order'}</h1>
            <p className="co-breadcrumb">Orders &gt; {isEditMode ? 'Edit' : 'Create'}</p>
          </div>
        </div>
        <button className="co-save-btn" onClick={handleSubmit}>
          <Plus size={20} />
          <span>{isEditMode ? 'Update Order' : 'Save Order'}</span>
        </button>
      </div>

      <div className="co-content-grid">
        
        <div className="co-left-panel">
          
          {/* Customer Details */}
          <div className="co-card">
            <h3 className="co-card-title">
              <User size={20} />
              Customer Details
            </h3>
            <div className="co-form-grid">
              <div className="co-form-group">
                <label className="co-label">Customer Name *</label>
                <input 
                  type="text" 
                  className="co-input" 
                  placeholder="Enter name"
                  value={customer.name}
                  onChange={(e) => setCustomer({...customer, name: e.target.value})}
                />
              </div>
              <div className="co-form-group">
                <label className="co-label">Phone Number *</label>
                <input 
                  type="text" 
                  className="co-input" 
                  placeholder="Enter mobile"
                  value={customer.phone}
                  onChange={(e) => setCustomer({...customer, phone: e.target.value})}
                />
              </div>
              <div className="co-form-group full-width">
                <label className="co-label">Delivery Address</label>
                <textarea 
                  className="co-input co-textarea" 
                  placeholder="Enter full address"
                  value={customer.address}
                  onChange={(e) => setCustomer({...customer, address: e.target.value})}
                />
              </div>
            </div>
          </div>

          {/* Item Selection */}
          <div className="co-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h3 className="co-card-title" style={{ marginBottom: 0 }}>
                <ShoppingBag size={20} />
                Select Items
              </h3>
              <div className="co-search-bar" style={{ marginBottom: 0, width: '280px' }}>
                <Search size={18} className="co-search-icon" />
                <input 
                  type="text" 
                  className="co-input co-search-input" 
                  placeholder="Search sweets..." 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>
            
            <div className="co-item-grid">
              {filteredItems.map(item => (
                <div 
                  key={item.id} 
                  className="co-item-card"
                  onClick={() => handleAddItem(item)}
                >
                  <div className="co-item-image">
                    <img src={item.image || '/sweets.png'} alt={item.name} />
                  </div>
                  <div className="co-item-info">
                    <span className="co-item-name">{item.name}</span>
                    <div className="co-item-price-row">
                      <span className="co-item-price">₹{item.price}</span>
                      <span className="co-item-unit">{item.unitType === 'piece' ? '/pc' : '/kg'}</span>
                    </div>
                  </div>
                </div>
              ))}
              {filteredItems.length === 0 && (
                <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '40px', color: '#94a3b8' }}>
                  No items found matching "{searchQuery}"
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Panel: Summary */}
        <div className="co-right-panel">
          <div className="co-card co-summary-card">
            <h3 className="co-card-title">Order Summary</h3>
            
            <div className="co-summary-items">
              {orderItems.length === 0 ? (
                <div className="co-empty-state">
                  <ShoppingBag size={48} strokeWidth={1} />
                  <p>Your cart is empty.<br/>Select items to start.</p>
                </div>
              ) : (
                orderItems.map((item, idx) => (
                  <div key={idx} className="co-order-item">
                    <div className="co-oi-info">
                      <h4>{item.name}</h4>
                      <span className="co-oi-sub">
                        {item.unitType === 'piece' ? `${item.qty} x ₹${item.price}` : `${item.qty}kg x ₹${item.price}`}
                      </span>
                    </div>
                    <div className="co-oi-right">
                      <span className="co-oi-price">
                        ₹{item.unitType === 'weight' ? (item.total || 0).toFixed(2) : (item.price * item.qty).toFixed(2)}
                      </span>
                      <button className="co-oi-remove" onClick={() => removeItem(idx)}>
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="co-summary-footer">
              <div className="co-summary-row">
                <span className="co-summary-label">Subtotal</span>
                <span className="co-summary-value">₹{subtotal.toFixed(2)}</span>
              </div>
              <div className="co-summary-row">
                <span className="co-summary-label">Discount</span>
                <input 
                  type="number" 
                  className="co-discount-input"
                  value={discount}
                  onChange={(e) => setDiscount(e.target.value)}
                />
              </div>
              <div className="co-summary-row co-total-row">
                <span>Grand Total</span>
                <span>₹{grandTotal.toFixed(2)}</span>
              </div>

              <div className="co-form-group" style={{ marginTop: '12px' }}>
                <label className="co-label">Assign to Store *</label>
                <select 
                  className="co-input"
                  value={selectedStore.id}
                  onChange={(e) => {
                    const store = stores.find(s => s.id === e.target.value);
                    setSelectedStore({ id: e.target.value, name: store ? store.name : '' });
                  }}
                >
                  <option value="">Select Store</option>
                  {stores.map(s => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
              </div>

              <div className="co-form-group" style={{ marginTop: '12px' }}>
                <label className="co-label">Payment Method</label>
                <select 
                  className="co-input"
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                >
                  <option value="">Select Method</option>
                  <option value="Cash">Cash</option>
                  <option value="UPI">UPI</option>
                  <option value="Card">Card</option>
                </select>
              </div>

              {isEditMode && (
                <div className="co-form-group" style={{ marginTop: '12px' }}>
                  <label className="co-label">Order Status</label>
                  <select 
                    className="co-input"
                    value={orderStatus}
                    onChange={(e) => setOrderStatus(e.target.value)}
                  >
                    <option value="Created">Created</option>
                    <option value="moved to manufacturing">Moved to Manufacturing</option>
                    <option value="manufacturing completed">Manufacturing Completed</option>
                    <option value="moved to packing">Moved to Packing</option>
                    <option value="packing complete">Packing Complete</option>
                    <option value="moved to Store">Moved to Store</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </div>
              )}

              <button className="co-place-btn" onClick={handleSubmit}>
                {isEditMode ? 'Update Order' : 'Place Order'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Weight Input Modal */}
      {showWeightModal && (
        <div className="co-modal-overlay">
          <div className="co-modal-container">
            <div className="co-modal-header">
              <div className="co-modal-title">
                <div className="co-modal-icon"><Scale size={20} /></div>
                <div>
                  <h3>Add Weight Item</h3>
                  <p>{selectedItem?.name} (₹{selectedItem?.price}/kg)</p>
                </div>
              </div>
              <button className="co-oi-remove" style={{ color: '#94a3b8' }} onClick={() => setShowWeightModal(false)}>
                <X size={24} />
              </button>
            </div>
            <div className="co-modal-body">
              <div className="co-form-group">
                <label className="co-label">Weight (KG)</label>
                <input 
                  type="number" 
                  className="co-input"
                  placeholder="e.g. 1.5"
                  value={weightValue}
                  onChange={(e) => {
                    setWeightValue(e.target.value);
                    calculateFromWeight(e.target.value, selectedItem.price);
                  }}
                />
              </div>
              <div style={{ textAlign: 'center', padding: '4px 0', color: '#94a3b8', fontSize: '0.8rem', fontWeight: '600' }}>OR</div>
              <div className="co-form-group">
                <label className="co-label">Amount (₹)</label>
                <input 
                  type="number" 
                  className="co-input"
                  placeholder="e.g. 500"
                  value={amountValue}
                  onChange={(e) => {
                    setAmountValue(e.target.value);
                    calculateFromAmount(e.target.value, selectedItem.price);
                  }}
                />
              </div>
            </div>
            <div className="co-modal-footer">
              <button className="co-modal-btn co-modal-btn-cancel" onClick={() => setShowWeightModal(false)}>Cancel</button>
              <button className="co-modal-btn co-modal-btn-submit" onClick={confirmWeightItem}>Add to Order</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CreateOrder;


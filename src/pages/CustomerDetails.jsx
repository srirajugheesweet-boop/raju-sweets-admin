import React, { useState, useEffect } from 'react';
import { 
  User, 
  ShoppingBag, 
  Heart, 
  MapPin, 
  Clock, 
  ChevronLeft,
  Plus,
  Trash2,
  Mail,
  Phone,
  Calendar,
  CheckCircle2,
  X,
  CreditCard
} from 'lucide-react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import '../css/CustomerDetails.css';

const CustomerDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { authFetch } = useAuth();
  
  const [customer, setCustomer] = useState(null);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('basic');
  const [showAddressModal, setShowAddressModal] = useState(false);
  const [items, setItems] = useState([]); // for cart/wishlist selection

  // Address Form State
  const [newAddress, setNewAddress] = useState({
    name: '',
    mobile: '',
    addressLane1: '',
    addressLane2: '',
    city: '',
    state: '',
    country: 'India',
    pincode: '',
    isDefault: false
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      const [customerRes, ordersRes, itemsRes] = await Promise.all([
        authFetch(`/customers/${id}`),
        authFetch(`/customers/${id}/orders`),
        authFetch('/collection/items')
      ]);

      if (customerRes.ok) setCustomer(await customerRes.json());
      if (ordersRes.ok) setOrders(await ordersRes.json());
      if (itemsRes.ok) setItems(await itemsRes.json());

    } catch (err) {
      console.error('Error fetching details:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [id]);

  const updateCustomer = async (updates) => {
    try {
      const res = await authFetch(`/customers/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(updates)
      });
      if (res.ok) {
        fetchData();
      }
    } catch (err) {
      console.error('Update error:', err);
    }
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    const updatedAddresses = [...(customer.addresses || [])];
    if (newAddress.isDefault) {
      updatedAddresses.forEach(addr => addr.isDefault = false);
    }
    updatedAddresses.push(newAddress);
    await updateCustomer({ addresses: updatedAddresses });
    setShowAddressModal(false);
    setNewAddress({
      name: '', mobile: '', addressLane1: '', addressLane2: '', 
      city: '', state: '', country: 'India', pincode: '', isDefault: false
    });
  };

  const toggleDefaultAddress = async (idx) => {
    const updatedAddresses = customer.addresses.map((addr, i) => ({
      ...addr,
      isDefault: i === idx
    }));
    await updateCustomer({ addresses: updatedAddresses });
  };

  const removeAddress = async (idx) => {
    const updatedAddresses = customer.addresses.filter((_, i) => i !== idx);
    await updateCustomer({ addresses: updatedAddresses });
  };

  const addToCart = async (item) => {
    const updatedCart = [...(customer.cart || [])];
    const existing = updatedCart.find(i => i.id === item.id);
    if (existing) {
      existing.qty += 1;
    } else {
      updatedCart.push({ id: item.id, name: item.name, price: item.price, qty: 1, image: item.image });
    }
    await updateCustomer({ cart: updatedCart });
  };

  const removeFromCart = async (idx) => {
    const updatedCart = customer.cart.filter((_, i) => i !== idx);
    await updateCustomer({ cart: updatedCart });
  };

  const addToWishlist = async (item) => {
    const updatedWishlist = [...(customer.wishlist || [])];
    if (!updatedWishlist.find(i => i.id === item.id)) {
      updatedWishlist.push({ id: item.id, name: item.name, price: item.price, image: item.image });
    }
    await updateCustomer({ wishlist: updatedWishlist });
  };

  const removeFromWishlist = async (idx) => {
    const updatedWishlist = customer.wishlist.filter((_, i) => i !== idx);
    await updateCustomer({ wishlist: updatedWishlist });
  };

  if (loading || !customer) return <div className="cd-loading">Loading Customer Details...</div>;

  return (
    <div className="cd-container">
      <div className="cd-header">
        <button className="cd-back-btn" onClick={() => navigate('/customers')}>
          <ChevronLeft size={20} />
          <span>Back to Customers</span>
        </button>
        <div className="cd-user-profile-header">
          <div className="cd-avatar">{(customer.firstName[0] || 'U').toUpperCase()}</div>
          <div className="cd-user-info">
            <h1>{customer.firstName} {customer.lastName}</h1>
            <p><Phone size={14} /> {customer.mobile} | <Calendar size={14} /> Joined {new Date(customer.createdAt).toLocaleDateString()}</p>
          </div>
        </div>
      </div>

      <div className="cd-content-grid">
        <div className="cd-sidebar">
          <div className="cd-tabs">
            <button className={`cd-tab-btn ${activeTab === 'basic' ? 'active' : ''}`} onClick={() => setActiveTab('basic')}>
              <User size={18} /> Basic Info
            </button>
            <button className={`cd-tab-btn ${activeTab === 'cart' ? 'active' : ''}`} onClick={() => setActiveTab('cart')}>
              <ShoppingBag size={18} /> Cart Items ({customer.cart?.length || 0})
            </button>
            <button className={`cd-tab-btn ${activeTab === 'wishlist' ? 'active' : ''}`} onClick={() => setActiveTab('wishlist')}>
              <Heart size={18} /> Wishlist ({customer.wishlist?.length || 0})
            </button>
            <button className={`cd-tab-btn ${activeTab === 'orders' ? 'active' : ''}`} onClick={() => setActiveTab('orders')}>
              <Clock size={18} /> Orders ({orders.length})
            </button>
            <button className={`cd-tab-btn ${activeTab === 'address' ? 'active' : ''}`} onClick={() => setActiveTab('address')}>
              <MapPin size={18} /> Addresses ({customer.addresses?.length || 0})
            </button>
          </div>
        </div>

        <div className="cd-main-content">
          <div className="cd-tab-panel">
            
            {activeTab === 'basic' && (
              <div className="cd-basic-info">
                <div className="cd-info-card">
                  <h3>Customer Information</h3>
                  <div className="cd-info-grid">
                    <div className="cd-info-item"><label>First Name</label><span>{customer.firstName}</span></div>
                    <div className="cd-info-item"><label>Last Name</label><span>{customer.lastName || 'N/A'}</span></div>
                    <div className="cd-info-item"><label>Mobile Number</label><span>{customer.mobile}</span></div>
                    <div className="cd-info-item"><label>Total Orders</label><span>{orders.length}</span></div>
                    <div className="cd-info-item"><label>Account Status</label><span className="cd-badge active">Active</span></div>
                    <div className="cd-info-item"><label>Member Since</label><span>{new Date(customer.createdAt).toLocaleDateString()}</span></div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'cart' && (
              <div className="cd-cart-section">
                <div className="cd-panel-header">
                  <h3>Shopping Cart Items</h3>
                </div>
                <div className="cd-items-list">
                  {(customer.cart || []).map((item, idx) => (
                    <div key={idx} className="cd-item-row">
                      <img src={item.image || '/sweets.png'} alt={item.name} />
                      <div className="cd-item-details">
                        <h4>{item.name}</h4>
                        <p>₹{item.price} x {item.qty}</p>
                      </div>
                      <button className="cd-remove-btn" onClick={() => removeFromCart(idx)}><Trash2 size={16} /></button>
                    </div>
                  ))}
                  {(!customer.cart || customer.cart.length === 0) && <p className="cd-empty">No items in cart</p>}
                </div>
                
                <div className="cd-add-item-section">
                  <h4>Quick Add Item to Cart</h4>
                  <div className="cd-quick-grid">
                    {items.slice(0, 5).map(item => (
                      <button key={item.id} className="cd-quick-item" onClick={() => addToCart(item)}>
                        {item.name} (+1)
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'wishlist' && (
              <div className="cd-wishlist-section">
                <div className="cd-panel-header">
                  <h3>Wishlist Items</h3>
                </div>
                <div className="cd-items-list">
                  {(customer.wishlist || []).map((item, idx) => (
                    <div key={idx} className="cd-item-row">
                      <img src={item.image || '/sweets.png'} alt={item.name} />
                      <div className="cd-item-details">
                        <h4>{item.name}</h4>
                        <p>₹{item.price}</p>
                      </div>
                      <button className="cd-remove-btn" onClick={() => removeFromWishlist(idx)}><Trash2 size={16} /></button>
                    </div>
                  ))}
                  {(!customer.wishlist || customer.wishlist.length === 0) && <p className="cd-empty">No items in wishlist</p>}
                </div>
                <div className="cd-add-item-section">
                  <h4>Quick Add Item to Wishlist</h4>
                  <div className="cd-quick-grid">
                    {items.slice(0, 5).map(item => (
                      <button key={item.id} className="cd-quick-item" onClick={() => addToWishlist(item)}>
                        {item.name}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'orders' && (
              <div className="cd-orders-section">
                <div className="cd-panel-header">
                  <h3>Order History</h3>
                </div>
                <div className="cd-orders-table-wrap">
                  <table className="cd-orders-table">
                    <thead>
                      <tr>
                        <th>Order ID</th>
                        <th>Date</th>
                        <th>Amount</th>
                        <th>Status</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {orders.map(order => (
                        <tr key={order.id}>
                          <td className="cd-order-id">#{order.id.slice(-6).toUpperCase()}</td>
                          <td>{new Date(order.createdAt).toLocaleDateString()}</td>
                          <td>₹{order.totalAmount?.toLocaleString()}</td>
                          <td><span className={`cd-badge cd-badge-${order.status?.toLowerCase().replace(/ /g, '-')}`}>{order.status}</span></td>
                          <td><button className="cd-view-btn" onClick={() => navigate('/orders')}>View</button></td>
                        </tr>
                      ))}
                      {orders.length === 0 && <tr><td colSpan="5" className="cd-empty">No orders found</td></tr>}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {activeTab === 'address' && (
              <div className="cd-address-section">
                <div className="cd-panel-header">
                  <h3>Managed Addresses</h3>
                  <button className="cd-add-addr-btn" onClick={() => setShowAddressModal(true)}>
                    <Plus size={16} /> Add New Address
                  </button>
                </div>
                <div className="cd-address-grid">
                  {(customer.addresses || []).map((addr, idx) => (
                    <div key={idx} className={`cd-address-card ${addr.isDefault ? 'default' : ''}`}>
                      <div className="cd-addr-header">
                        <h4>{addr.name} {addr.isDefault && <span className="cd-def-badge">DEFAULT</span>}</h4>
                        <div className="cd-addr-actions">
                          {!addr.isDefault && <button onClick={() => toggleDefaultAddress(idx)} title="Make Default"><CheckCircle2 size={16} /></button>}
                          <button onClick={() => removeAddress(idx)} className="danger"><Trash2 size={16} /></button>
                        </div>
                      </div>
                      <div className="cd-addr-body">
                        <p>{addr.mobile}</p>
                        <p>{addr.addressLane1}</p>
                        {addr.addressLane2 && <p>{addr.addressLane2}</p>}
                        <p>{addr.city}, {addr.state} - {addr.pincode}</p>
                        <p>{addr.country}</p>
                      </div>
                    </div>
                  ))}
                  {(!customer.addresses || customer.addresses.length === 0) && <p className="cd-empty">No addresses added</p>}
                </div>
              </div>
            )}

          </div>
        </div>
      </div>

      {/* Add Address Modal */}
      {showAddressModal && (
        <div className="cd-modal-overlay">
          <div className="cd-modal">
            <div className="cd-modal-header">
              <h3>Add New Address</h3>
              <button onClick={() => setShowAddressModal(false)}><X size={20} /></button>
            </div>
            <form onSubmit={handleAddAddress} className="cd-modal-body">
              <div className="cd-form-grid">
                <div className="cd-form-group"><label>Full Name *</label><input type="text" required value={newAddress.name} onChange={(e) => setNewAddress({...newAddress, name: e.target.value})} /></div>
                <div className="cd-form-group"><label>Mobile Number *</label><input type="text" required value={newAddress.mobile} onChange={(e) => setNewAddress({...newAddress, mobile: e.target.value})} /></div>
                <div className="cd-form-group full-width"><label>Address Lane 1 *</label><input type="text" required value={newAddress.addressLane1} onChange={(e) => setNewAddress({...newAddress, addressLane1: e.target.value})} /></div>
                <div className="cd-form-group full-width"><label>Address Lane 2</label><input type="text" value={newAddress.addressLane2} onChange={(e) => setNewAddress({...newAddress, addressLane2: e.target.value})} /></div>
                <div className="cd-form-group"><label>City *</label><input type="text" required value={newAddress.city} onChange={(e) => setNewAddress({...newAddress, city: e.target.value})} /></div>
                <div className="cd-form-group"><label>State *</label><input type="text" required value={newAddress.state} onChange={(e) => setNewAddress({...newAddress, state: e.target.value})} /></div>
                <div className="cd-form-group"><label>Pincode *</label><input type="text" required value={newAddress.pincode} onChange={(e) => setNewAddress({...newAddress, pincode: e.target.value})} /></div>
                <div className="cd-form-group"><label>Country</label><input type="text" value={newAddress.country} onChange={(e) => setNewAddress({...newAddress, country: e.target.value})} /></div>
                <div className="cd-form-group full-width checkbox-group">
                  <input type="checkbox" id="def-addr" checked={newAddress.isDefault} onChange={(e) => setNewAddress({...newAddress, isDefault: e.target.checked})} />
                  <label htmlFor="def-addr">Set as Default Address</label>
                </div>
              </div>
              <div className="cd-modal-footer">
                <button type="button" className="cd-cancel-btn" onClick={() => setShowAddressModal(false)}>Cancel</button>
                <button type="submit" className="cd-save-btn">Save Address</button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default CustomerDetails;

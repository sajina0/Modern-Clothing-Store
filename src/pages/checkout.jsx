import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useShop } from '../Context/ShopContext';
import './Checkout.css';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const Checkout = () => {
  const { all_product, cartItems } = useShop();
  const navigate = useNavigate();

  const cartProducts = all_product.filter((p) => cartItems[p.id] > 0);
  const subtotal = cartProducts.reduce(
    (sum, p) => sum + p.new_price * cartItems[p.id],
    0
  );
  const shipping = subtotal >= 5000 ? 0 : 150;
  const total = subtotal + shipping;

  const [form, setForm] = useState({
    fullName: '',
    phone: '',
    address: '',
    city: '',
    paymentMethod: 'COD',
  });
  const [error, setError] = useState('');
  const [placing, setPlacing] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setError('');

    const token = localStorage.getItem('token');
    if (!token) {
      setError('Please log in before placing an order.');
      return;
    }

    if (cartProducts.length === 0) {
      setError('Your cart is empty.');
      return;
    }

    setPlacing(true);

    const orderPayload = {
      items: cartProducts.map((p) => ({
        productId: p.id,
        name: p.name,
        price: p.new_price,
        quantity: cartItems[p.id],
        image: p.image,
      })),
      shippingInfo: {
        fullName: form.fullName,
        phone: form.phone,
        address: form.address,
        city: form.city,
      },
      paymentMethod: form.paymentMethod,
      totalAmount: total,
    };

    try {
      const res = await fetch(`${API_BASE}/orders`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(orderPayload),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'Failed to place order');
      }

      navigate('/orders', { state: { justPlacedOrderId: data._id || data.order?._id } });
    } catch (err) {
      setError(err.message || 'Something went wrong while placing your order.');
    } finally {
      setPlacing(false);
    }
  };

  if (cartProducts.length === 0) {
    return (
      <div className="checkout-page">
        <p className="checkout-empty-msg">Your cart is empty. Add items before checking out.</p>
        <button onClick={() => navigate('/')}>Continue Shopping</button>
      </div>
    );
  }

  return (
    <div className="checkout-page">
      <h1 className="checkout-title">Checkout</h1>

      <div className="checkout-grid">
        <form className="checkout-form" onSubmit={handlePlaceOrder}>
          <h2>Shipping Details</h2>

          <input
            type="text"
            name="fullName"
            placeholder="Full Name"
            value={form.fullName}
            onChange={handleChange}
            required
          />
          <input
            type="tel"
            name="phone"
            placeholder="Phone Number"
            value={form.phone}
            onChange={handleChange}
            required
          />
          <input
            type="text"
            name="address"
            placeholder="Street Address"
            value={form.address}
            onChange={handleChange}
            required
          />
          <input
            type="text"
            name="city"
            placeholder="City"
            value={form.city}
            onChange={handleChange}
            required
          />

          <h2>Payment Method</h2>
          <div className="checkout-payment-options">
            <label>
              <input
                type="radio"
                name="paymentMethod"
                value="COD"
                checked={form.paymentMethod === 'COD'}
                onChange={handleChange}
              />
              Cash on Delivery
            </label>
            <label>
              <input
                type="radio"
                name="paymentMethod"
                value="eSewa"
                checked={form.paymentMethod === 'eSewa'}
                onChange={handleChange}
              />
              eSewa
            </label>
            <label>
              <input
                type="radio"
                name="paymentMethod"
                value="Khalti"
                checked={form.paymentMethod === 'Khalti'}
                onChange={handleChange}
              />
              Khalti
            </label>
          </div>

          {error && <p className="checkout-error">{error}</p>}

          <button type="submit" className="checkout-place-btn" disabled={placing}>
            {placing ? 'Placing Order...' : `Place Order — Rs. ${total.toLocaleString('en-IN')}`}
          </button>
        </form>

        <div className="checkout-summary">
          <h2>Order Summary</h2>
          {cartProducts.map((p) => (
            <div className="checkout-summary-item" key={p.id}>
              <img src={p.image} alt={p.name} />
              <div className="checkout-summary-item-info">
                <span>{p.name}</span>
                <span className="checkout-summary-item-qty">Qty: {cartItems[p.id]}</span>
              </div>
              <span className="checkout-summary-item-price">
                Rs. {(p.new_price * cartItems[p.id]).toLocaleString('en-IN')}
              </span>
            </div>
          ))}
          <div className="checkout-summary-row">
            <span>Subtotal</span>
            <span>Rs. {subtotal.toLocaleString('en-IN')}</span>
          </div>
          <div className="checkout-summary-row">
            <span>Shipping</span>
            <span>{shipping === 0 ? 'Free' : `Rs. ${shipping}`}</span>
          </div>
          <div className="checkout-summary-row checkout-summary-total">
            <span>Total</span>
            <span>Rs. {total.toLocaleString('en-IN')}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useShop } from '../Context/ShopContext';
import './Checkout.css';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';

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
    paymentMethod: 'cash_on_delivery',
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
      shippingAddress: {
        street: form.address,
        city: form.city,
        phone: form.phone,
        fullName: form.fullName,
      },
      paymentMethod: form.paymentMethod,
    };

    try {
      // Step 1: Create the order (status: pending, unpaid)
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

      const order = data.data;

      // Step 2: If paying with Khalti, redirect to the gateway
      if (form.paymentMethod === 'khalti') {
        const khaltiRes = await fetch(`${API_BASE}/payment/khalti/initiate`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ orderId: order.id }),
        });

        const khaltiData = await khaltiRes.json();

        if (!khaltiRes.ok) {
          throw new Error(khaltiData.message || 'Failed to start Khalti payment');
        }

        // Remember which order we're paying for, so the callback page knows
        sessionStorage.setItem('pendingKhaltiOrderId', order.id);
        window.location.href = khaltiData.paymentUrl;
        return;
      }

      // Step 2b: If paying with eSewa, build and auto-submit a signed HTML form
      if (form.paymentMethod === 'esewa') {
        const esewaRes = await fetch(`${API_BASE}/payment/esewa/initiate`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ orderId: order.id }),
        });

        const esewaData = await esewaRes.json();

        if (!esewaRes.ok) {
          throw new Error(esewaData.message || 'Failed to start eSewa payment');
        }

        // Remember order id + transaction uuid so the callback page can verify
        sessionStorage.setItem('pendingEsewaOrderId', order.id);
        sessionStorage.setItem('pendingEsewaTransactionUuid', esewaData.fields.transaction_uuid);

        // eSewa requires an actual HTML form POST, not a fetch redirect
        const esewaForm = document.createElement('form');
        esewaForm.method = 'POST';
        esewaForm.action = esewaData.formUrl;

        Object.entries(esewaData.fields).forEach(([key, value]) => {
          const input = document.createElement('input');
          input.type = 'hidden';
          input.name = key;
          input.value = value;
          esewaForm.appendChild(input);
        });

        document.body.appendChild(esewaForm);
        esewaForm.submit();
        return;
      }

      // COD or other methods — order placed, go straight to account/orders
      navigate('/account', { state: { justPlacedOrderId: order.id } });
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
                value="cash_on_delivery"
                checked={form.paymentMethod === 'cash_on_delivery'}
                onChange={handleChange}
              />
              Cash on Delivery
            </label>
            <label>
              <input
                type="radio"
                name="paymentMethod"
                value="esewa"
                checked={form.paymentMethod === 'esewa'}
                onChange={handleChange}
              />
              eSewa
            </label>
            <label>
              <input
                type="radio"
                name="paymentMethod"
                value="khalti"
                checked={form.paymentMethod === 'khalti'}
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
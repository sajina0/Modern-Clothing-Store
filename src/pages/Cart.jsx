import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useShop } from '../Context/ShopContext';
import './Cart.css';

const Cart = () => {
  const { all_product, cartItems, addToCart, removeFromCart, removeCartLine, cart } = useShop();
  const navigate = useNavigate();

  const cartProducts = all_product.filter((p) => cartItems[p.id] > 0);

  const totalAmount = cartProducts.reduce(
    (sum, p) => sum + p.new_price * cartItems[p.id],
    0
  );

  const handleCheckout = () => {
    if (cartProducts.length === 0) return;
    navigate('/checkout');
  };

  const handleFullRemove = (productId) => {
    const line = cart.find((item) => item.product.id === productId);
    if (line) removeCartLine(line.id);
  };

  if (cartProducts.length === 0) {
    return (
      <div className="cart-page">
        <div className="cart-empty">
          <h2>Your cart is empty</h2>
          <p>Looks like you haven't added anything yet.</p>
          <button onClick={() => navigate('/')}>Continue Shopping</button>
        </div>
      </div>
    );
  }

  return (
    <div className="cart-page">
      <h1 className="cart-title">Your Cart</h1>

      <div className="cart-list">
        <div className="cart-list-header">
          <span>Product</span>
          <span>Price</span>
          <span>Quantity</span>
          <span>Subtotal</span>
          <span></span>
        </div>

        {cartProducts.map((product) => (
          <div className="cart-row" key={product.id}>
            <div className="cart-product-info">
              <img src={product.image} alt={product.name} />
              <span>{product.name}</span>
            </div>
            <span className="cart-price">Rs. {product.new_price.toLocaleString('en-IN')}</span>
            <div className="cart-qty-control">
              <button onClick={() => removeFromCart(product.id)}>-</button>
              <span>{cartItems[product.id]}</span>
              <button onClick={() => addToCart(product.id)}>+</button>
            </div>
            <span className="cart-subtotal">
              Rs. {(product.new_price * cartItems[product.id]).toLocaleString('en-IN')}
            </span>
            <button
              className="cart-remove-btn"
              onClick={() => handleFullRemove(product.id)}
              aria-label="Remove item"
            >
              ×
            </button>
          </div>
        ))}
      </div>

      <div className="cart-summary">
        <div className="cart-summary-box">
          <h2>Cart Totals</h2>
          <div className="cart-summary-row">
            <span>Subtotal</span>
            <span>Rs. {totalAmount.toLocaleString('en-IN')}</span>
          </div>
          <div className="cart-summary-row">
            <span>Shipping</span>
            <span>{totalAmount >= 5000 ? 'Free' : 'Rs. 150'}</span>
          </div>
          <div className="cart-summary-row cart-summary-total">
            <span>Total</span>
            <span>
              Rs. {(totalAmount + (totalAmount >= 5000 ? 0 : 150)).toLocaleString('en-IN')}
            </span>
          </div>
          <button className="cart-checkout-btn" onClick={handleCheckout}>
            Proceed to Checkout
          </button>
        </div>
      </div>
    </div>
  );
};

export default Cart;
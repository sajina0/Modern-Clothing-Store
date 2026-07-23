import React from 'react';
import { Link } from 'react-router-dom';
import { useShop } from '../../Context/ShopContext';
import './AddToCartModal.css';

const AddToCartModal = ({ product, onClose }) => {
  const { all_product, addToCart } = useShop();

  if (!product) return null;

  const suggestions = all_product
    .filter(
      (item) =>
        item.id !== product.id &&
        item.category !== product.category
    )
    .slice(0, 3);

  return (
    <div className="atc-modal-overlay" onClick={onClose}>
      <div className="atc-modal" onClick={(e) => e.stopPropagation()}>
        <button className="atc-modal-close" onClick={onClose} aria-label="Close">
          ×
        </button>

        <div className="atc-modal-confirm">
          <div className="atc-modal-confirm-icon">✓</div>
          <div>
            <p className="atc-modal-confirm-title">Added to your cart</p>
            <div className="atc-modal-product">
              <img src={product.image} alt={product.name} />
              <div>
                <p className="atc-modal-product-name">{product.name}</p>
                <p className="atc-modal-product-price">Rs {product.new_price}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="atc-modal-actions">
          <button className="atc-modal-continue" onClick={onClose}>
            Continue Shopping
          </button>
          <Link to="/cart" className="atc-modal-viewcart">
            View Cart
          </Link>
        </div>

        {suggestions.length > 0 && (
          <div className="atc-modal-complete-look">
            <h3>Complete The Look</h3>
            <div className="atc-modal-suggestions">
              {suggestions.map((item) => (
                <div className="atc-suggestion-card" key={item.id}>
                  <Link to={`/product/${item.id}`} onClick={onClose}>
                    <img src={item.image} alt={item.name} />
                    <p className="atc-suggestion-name">{item.name}</p>
                  </Link>
                  <p className="atc-suggestion-price">Rs {item.new_price}</p>
                  <button
                    className="atc-suggestion-add-btn"
                    onClick={() => addToCart(item.id)}
                  >
                    + Add
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AddToCartModal;
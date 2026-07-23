import React, { useContext, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ShopContext } from '../Context/ShopContext';
import AddToCartModal from '../Components/AddtoCart/AddToCartModal';
import './Product.css';

const Product = () => {
  const { productId } = useParams();
  const navigate = useNavigate();
  const { all_product, addToCart } = useContext(ShopContext);
  const [cartError, setCartError] = useState('');
  const [showModal, setShowModal] = useState(false);

  const product = all_product?.find((item) => item.id === Number(productId)) || null;

  if (!product) {
    return <div className="product-not-found">Product not found</div>;
  }

  const handleAddToCart = async () => {
    setCartError('');

    // Guests get sent straight to login instead of a silent failure
    if (!localStorage.getItem('token')) {
      navigate('/login', { state: { from: `/product/${product.id}` } });
      return;
    }

    const result = await addToCart(product.id);
    if (!result.success) {
      setCartError(result.message || 'Could not add to cart');
      return;
    }
    setShowModal(true);
  };

  return (
    <div className="product">
      <div className="product-main">
        <div className="product-image">
          <img src={product.image} alt={product.name} />
        </div>

        <div className="product-details">
          <h1>{product.name}</h1>
          <p className="product-category">{product.category}</p>

          <div className="product-prices">
            <span className="new-price">Rs {product.new_price}</span>
            {product.old_price !== product.new_price && (
              <span className="old-price">Rs {product.old_price}</span>
            )}
          </div>

          <button className="add-to-cart-btn" onClick={handleAddToCart}>
            ADD TO CART
          </button>

          {cartError && <p className="checkout-error">{cartError}</p>}
        </div>
      </div>

      {showModal && (
        <AddToCartModal product={product} onClose={() => setShowModal(false)} />
      )}
    </div>
  );
};

export default Product;
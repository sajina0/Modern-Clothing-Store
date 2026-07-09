import React, { useContext } from 'react';
import { useParams } from 'react-router-dom';
import { ShopContext } from '../Context/ShopContext';
import './Product.css';

const Product = () => {
  const { productId } = useParams();
  const { all_product, addToCart } = useContext(ShopContext);

  const product = all_product?.find((item) => item.id === Number(productId)) || null;

  if (!product) {
    return <div className="product-not-found">Product not found</div>;
  }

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

          <button
            className="add-to-cart-btn"
            onClick={() => addToCart(product.id)}
          >
            ADD TO CART
          </button>
        </div>
      </div>

    </div>
  );
};

export default Product;
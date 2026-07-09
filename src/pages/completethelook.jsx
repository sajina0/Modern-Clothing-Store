import React from 'react';
import { useShop } from '../Context/ShopContext';
import './completethelook.css';

const CompleteTheLook = ({ currentProduct }) => {
  const { all_product } = useShop();

  if (!currentProduct) return null;

  const suggestions = all_product
    .filter(
      (item) =>
        item.id !== currentProduct.id &&
        item.category !== currentProduct.category
    )
    .slice(0, 4);

  if (suggestions.length === 0) return null;

  return (
    <div className="complete-look">
      <h2>Complete The Look</h2>
      <p>Pair it with these picks</p>

      <div className="complete-look-grid">
        {suggestions.map((item) => (
          <div className="complete-look-card" key={item.id}>
            <img src={item.image} alt={item.name} />
            <p className="item-name">{item.name}</p>
            <div className="item-price">
              <span className="new-price">NPR {item.new_price}</span>
              {item.old_price !== item.new_price && (
                <span className="old-price">NPR {item.old_price}</span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default CompleteTheLook;
import React from "react";
import "./Wedding.css";

const weddingProducts = [
  { id: 1, name: "Bridal Lehenga", price: "Rs15,999", image: require("../../Assets/wedding1.png") },
  { id: 2, name: "Wedding Saree", price: "Rs8,499", image: require("../../Assets/wedding2.png") },
];

const Wedding = () => {
  return (
    <div className="section">
      <h2 className="section-title">Wedding Collection</h2>
      <div className="product-grid">
        {weddingProducts.map((product) => (
          <div className="product-card" key={product.id}>
            <img src={product.image} alt={product.name} />
            <p className="product-name">{product.name}</p>
            <span className="product-price">{product.price}</span>
            <button className="add-to-cart">Add to Cart</button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Wedding;
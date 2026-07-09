import React from "react";
import "./Saree.css";

const sareeProducts = [
  { id: 1, name: "Black Silk Saree", price: "₹2,499", image: require("../../Assets/saree1.jpg") },
  { id: 2, name: "Red Banarasi Saree", price: "₹3,199", image: require("../../Assets/saree2.jpg") },
  { id: 3, name: "Blue Chiffon Saree", price: "₹1,899", image: require("../../Assets/saree3.jpg") },
  { id: 4, name: "Green Kanjivaram", price: "₹4,599", image: require("../../Assets/saree4.jpg") },
];

const Saree = () => {
  return (
    <div className="section">
      <h2 className="section-title">Sarees</h2>
      <div className="product-grid">
        {sareeProducts.map((product) => (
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

export default Saree;
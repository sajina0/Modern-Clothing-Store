import React from "react";
import "./Kurta.css";

const kurtaProducts = [
  { id: 1, name: "Floral Kurta", price: "Rs999", image: require("../../Assets/kurta1.jpg") },
  { id: 2, name: "Embroidered Kurta", price: "Rs.1,299", image: require("../../Assets/kurta2.jpg") },
  { id: 3, name: "Cotton Kurta", price: "Rs.799", image: require("../../Assets/kurta3.jpg") },
  { id: 4, name: "Silk Kurta", price: "Rs1,599", image: require("../../Assets/kurta4.jpg") },
];

const Kurta = () => {
  return (
    <div className="section">
      <h2 className="section-title">Kurtas</h2>
      <div className="product-grid">
        {kurtaProducts.map((product) => (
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

export default Kurta;
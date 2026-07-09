import React from 'react';
import { useNavigate } from 'react-router-dom';
import './Offer.css';
import kurta1 from '../Assets/Kurta1.png';

const Offer = ({ image = kurta1, linkTo = '/kurta' }) => {
  const navigate = useNavigate();

  return (
    <div className="offers">
      <div className="offer-left">
        <h1>Exclusive</h1>
        <h1>Offers For You</h1>
        <p>ONLY ON BEST SELLERS PRODUCTS</p>
        <button onClick={() => navigate(linkTo)}>Check Now</button>
      </div>
      <div className="offer-right">
        <img src={image} alt="Featured offer product" />
      </div>
    </div>
  );
};

export default Offer;
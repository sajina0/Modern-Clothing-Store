import React from 'react';
import { Link } from 'react-router-dom';
import './Item.css';

const Item = (props) => {
  const currentPrice = props.new_price ?? props.price ?? '';

  const formatPrice = (value) =>
    value === '' ? '' : `Rs ${value}`;

  return (
    <div className='item'>
      <Link to={`/product/${props.id}`}>
        <img src={props.image} alt={props.name} />
      </Link>
      <p>{props.name}</p>
      <div className="item-prices">
        <div className="item-price-new">
          {formatPrice(currentPrice)}
        </div>
      </div>
    </div>
  );
};

export default Item;
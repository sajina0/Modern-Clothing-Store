import React, { useState } from 'react';
import OrderDetail from './OrderDetail';
import './Order.css';

const OrderCard = ({ order }) => {
  const [showDetail, setShowDetail] = useState(false);

  const getStatusColor = (status) => {
    const colors = {
      'pending': '#f59e0b',
      'processing': '#3b82f6',
      'shipped': '#8b5cf6',
      'delivered': '#10b981',
      'cancelled': '#ef4444',
    };
    return colors[status] || '#6b7280';
  };

  return (
    <div className="order-card">
      <div className="order-card-header">
        <div>
          <h3 className="order-id">Order #{order.id}</h3>
          <p className="order-date">{new Date(order.createdAt).toLocaleDateString()}</p>
        </div>
        <span 
          className="order-status"
          style={{ backgroundColor: getStatusColor(order.status) }}
        >
          {order.status}
        </span>
      </div>

      <div className="order-card-body">
        <div className="order-items-preview">
          {order.items.slice(0, 3).map((item) => (
            <div key={item.id} className="order-item-preview">
              <img src={item.image} alt={item.name} />
              <span>{item.name}</span>
            </div>
          ))}
          {order.items.length > 3 && (
            <span className="order-more">+{order.items.length - 3} more</span>
          )}
        </div>

        <div className="order-card-footer">
          <div className="order-total">
            <span>Total: </span>
            <strong>Rs. {order.totalAmount.toLocaleString()}</strong>
          </div>
          <button 
            className="order-detail-btn"
            onClick={() => setShowDetail(!showDetail)}
          >
            {showDetail ? 'Hide Details' : 'View Details'}
          </button>
        </div>
      </div>

      {showDetail && <OrderDetail order={order} />}
    </div>
  );
};

export default OrderCard;
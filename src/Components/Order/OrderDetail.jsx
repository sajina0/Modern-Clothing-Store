import React from 'react';
import './Order.css';

const OrderDetail = ({ order }) => {
  return (
    <div className="order-detail">
      <div className="order-detail-section">
        <h4>Order Items</h4>
        <div className="order-items-list">
          {order.items.map((item) => (
            <div key={item.id} className="order-detail-item">
              <img src={item.image} alt={item.name} />
              <div className="order-item-info">
                <h5>{item.name}</h5>
                <p className="order-item-price">Rs. {item.price}</p>
                <p className="order-item-quantity">Qty: {item.quantity}</p>
              </div>
              <div className="order-item-total">
                Rs. {(item.price * item.quantity).toLocaleString()}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="order-detail-section">
        <h4>Shipping Address</h4>
        <div className="order-address">
          <p>{order.address.street}</p>
          <p>{order.address.city}, {order.address.state}</p>
          <p>{order.address.zipCode}</p>
          <p>Phone: {order.address.phone}</p>
        </div>
      </div>

      <div className="order-detail-section">
        <h4>Order Summary</h4>
        <div className="order-summary">
          <div className="summary-row">
            <span>Subtotal</span>
            <span>Rs. {order.subtotal.toLocaleString()}</span>
          </div>
          <div className="summary-row">
            <span>Shipping</span>
            <span>Rs. {order.shipping.toLocaleString()}</span>
          </div>
          <div className="summary-row">
            <span>Tax</span>
            <span>Rs. {order.tax.toLocaleString()}</span>
          </div>
          <div className="summary-row total">
            <span>Total</span>
            <span>Rs. {order.totalAmount.toLocaleString()}</span>
          </div>
        </div>
      </div>

      <div className="order-detail-section">
        <h4>Payment Information</h4>
        <div className="order-payment">
          <p><strong>Method:</strong> {order.paymentMethod}</p>
          <p><strong>Status:</strong> {order.paymentStatus}</p>
        </div>
      </div>

      {order.trackingNumber && (
        <div className="order-detail-section">
          <h4>Tracking</h4>
          <div className="order-tracking">
            <p>Tracking Number: {order.trackingNumber}</p>
            <a href={order.trackingUrl} target="_blank" rel="noopener noreferrer">
              Track Order
            </a>
          </div>
        </div>
      )}
    </div>
  );
};

export default OrderDetail;
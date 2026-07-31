import React, { useContext, useState } from 'react';
import { ShopContext } from '../Context/ShopContext';
import OrderCard from './OrderCard';
import OrderDetail from './OrderDetail';
import OrderHistory from './OrderHistory';
import './Order.css';

const Order = () => {
  const { orders, loading } = useContext(ShopContext);
  const [viewMode, setViewMode] = useState('list'); // 'list' or 'history'

  if (loading) {
    return <div className="order-loading">Loading orders...</div>;
  }

  return (
    <div className="order-container">
      <div className="order-header">
        <h1 className="order-title">My Orders</h1>
        <div className="order-view-toggle">
          <button 
            className={`view-btn ${viewMode === 'list' ? 'active' : ''}`}
            onClick={() => setViewMode('list')}
          >
            Order List
          </button>
          <button 
            className={`view-btn ${viewMode === 'history' ? 'active' : ''}`}
            onClick={() => setViewMode('history')}
          >
            Order History
          </button>
        </div>
      </div>

      {orders && orders.length > 0 ? (
        viewMode === 'list' ? (
          <div className="order-grid">
            {orders.map((order) => (
              <OrderCard key={order.id} order={order} />
            ))}
          </div>
        ) : (
          <OrderHistory />
        )
      ) : (
        <div className="order-empty">
          <p>No orders found</p>
          <button className="shop-now-btn">Shop Now</button>
        </div>
      )}
    </div>
  );
};

export default Order;
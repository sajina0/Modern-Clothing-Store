import React, { useState, useContext } from 'react';
import { ShopContext } from '../Context/ShopContext';
import OrderCard from './OrderCard';
import './Order.css';

const OrderHistory = () => {
  const { orders, loading } = useContext(ShopContext);
  const [filter, setFilter] = useState('all');

  const filteredOrders = orders?.filter(order => 
    filter === 'all' ? true : order.status === filter
  ) || [];

  const statusOptions = [
    'all',
    'pending',
    'processing',
    'shipped',
    'delivered',
    'cancelled'
  ];

  if (loading) {
    return <div className="order-loading">Loading order history...</div>;
  }

  return (
    <div className="order-history-container">
      <div className="order-history-header">
        <h1>Order History</h1>
        
        <div className="order-filter">
          <label>Filter by status:</label>
          <select 
            value={filter} 
            onChange={(e) => setFilter(e.target.value)}
            className="order-filter-select"
          >
            {statusOptions.map(status => (
              <option key={status} value={status}>
                {status.charAt(0).toUpperCase() + status.slice(1)}
              </option>
            ))}
          </select>
        </div>
      </div>

      {filteredOrders.length > 0 ? (
        <div className="order-history-grid">
          {filteredOrders.map((order) => (
            <OrderCard key={order.id} order={order} />
          ))}
        </div>
      ) : (
        <div className="order-empty">
          <p>No orders found for the selected filter</p>
          {filter !== 'all' && (
            <button 
              className="clear-filter-btn"
              onClick={() => setFilter('all')}
            >
              Clear Filter
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default OrderHistory;
// src/Context/ShopContext.jsx
import React, { createContext, useState, useContext, useEffect, useCallback } from 'react';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';
const BACKEND_ORIGIN = API_BASE.replace(/\/api\/?$/, '');
const DEFAULT_SIZE = 'Free Size';

export const ShopContext = createContext({
  all_product: [],
});

const ShopContextProvider = ({ children }) => {
  const [all_product, setAllProduct] = useState([]);
  const [cart, setCart] = useState([]); // raw backend cart items
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const getToken = () => localStorage.getItem('token');
  const authHeaders = () => ({
    'Content-Type': 'application/json',
    Authorization: `Bearer ${getToken()}`,
  });

  // Derived dict for backward compatibility: { productId: totalQuantity }
  const cartItems = cart.reduce((acc, item) => {
    acc[item.product.id] = (acc[item.product.id] || 0) + item.quantity;
    return acc;
  }, {});

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${API_BASE}/products?limit=100`);
      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Failed to load products');
      }

      const mapped = data.data.map((p) => {
        const rawUrls = p.images && p.images.length > 0 ? p.images.map((img) => img.url) : [];
        const images = rawUrls.map((url) =>
          url.startsWith('http') ? url : `${BACKEND_ORIGIN}${url}`
        );
        return {
          id: p.id,
          name: p.name,
          category: p.category ? p.category.name : '',
          image: images[0] || '',
          images,
          new_price: p.isOnSale ? p.discountedPrice : p.price,
          old_price: p.comparePrice || p.price,
        };
      });

      setAllProduct(mapped);
    } catch (err) {
      console.error('Error fetching products:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchCart = useCallback(async () => {
    if (!getToken()) {
      setCart([]);
      return;
    }
    try {
      const res = await fetch(`${API_BASE}/cart`, { headers: authHeaders() });
      const data = await res.json();
      if (res.ok && data.success) {
        setCart(data.data.items || []);
      }
    } catch (err) {
      console.error('Error fetching cart:', err);
    }
  }, []);

  useEffect(() => {
    fetchProducts();
    fetchCart();
  }, [fetchCart]);

  // Add one unit of a product to the cart (creates it server-side, or increments quantity)
  const addToCart = async (productId, size = DEFAULT_SIZE, color = null) => {
    if (!getToken()) {
      setError('Please log in to add items to your cart.');
      return { success: false, message: 'Not logged in' };
    }
    try {
      const res = await fetch(`${API_BASE}/cart/add`, {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({ productId, size, color, quantity: 1 }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Failed to add to cart');
      }
      setCart(data.data.items || []);
      return { success: true };
    } catch (err) {
      console.error('addToCart error:', err);
      setError(err.message);
      return { success: false, message: err.message };
    }
  };

  // Decrease quantity by 1 (matching the old dict-based behavior), removing the row at 0
  const removeFromCart = async (productId) => {
    const existing = cart.find((item) => item.product.id === productId);
    if (!existing) return;

    try {
      if (existing.quantity <= 1) {
        const res = await fetch(`${API_BASE}/cart/${existing.id}`, {
          method: 'DELETE',
          headers: authHeaders(),
        });
        const data = await res.json();
        if (res.ok && data.success) setCart(data.data.items || []);
      } else {
        const res = await fetch(`${API_BASE}/cart/${existing.id}`, {
          method: 'PUT',
          headers: authHeaders(),
          body: JSON.stringify({ quantity: existing.quantity - 1 }),
        });
        const data = await res.json();
        if (res.ok && data.success) setCart(data.data.items || []);
      }
    } catch (err) {
      console.error('removeFromCart error:', err);
      setError(err.message);
    }
  };

  // Remove an entire line item regardless of quantity
  const removeCartLine = async (cartItemId) => {
    try {
      const res = await fetch(`${API_BASE}/cart/${cartItemId}`, {
        method: 'DELETE',
        headers: authHeaders(),
      });
      const data = await res.json();
      if (res.ok && data.success) setCart(data.data.items || []);
    } catch (err) {
      console.error('removeCartLine error:', err);
      setError(err.message);
    }
  };

  const getTotalCartItems = () => {
    return cart.reduce((total, item) => total + item.quantity, 0);
  };

  const contextValue = {
    all_product,
    cart,
    cartItems,
    addToCart,
    removeFromCart,
    removeCartLine,
    getTotalCartItems,
    refreshCart: fetchCart,
    loading,
    error,
  };

  return (
    <ShopContext.Provider value={contextValue}>
      {children}
    </ShopContext.Provider>
  );
};

export const useShop = () => useContext(ShopContext);

export default ShopContextProvider;
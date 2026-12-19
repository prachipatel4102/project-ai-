import React, { createContext, useContext, useState, useEffect } from 'react';
import { apiRequest } from '../services/api';
import { useAuth } from './AuthContext';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [subtotal, setSubtotal] = useState(0);
  const [wishlistIds, setWishlistIds] = useState([]);
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3200);
  };

  const refreshCart = async () => {
    if (!user) {
      setItems([]);
      setSubtotal(0);
      return;
    }
    try {
      const data = await apiRequest('/cart');
      setItems(data.items || []);
      setSubtotal(data.subtotal || 0);
    } catch {
      // ignore
    }
  };

  const refreshWishlist = async () => {
    if (!user) {
      setWishlistIds([]);
      return;
    }
    try {
      const data = await apiRequest('/wishlist');
      setWishlistIds((data.items || []).map((w) => w.productId));
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    refreshCart();
    refreshWishlist();
  }, [user?.id]);

  const addToCart = async (productId, quantity = 1, customization = null) => {
    if (!user) {
      showToast('Please login to add gifts to your cart.', 'error');
      return false;
    }
    await apiRequest('/cart', {
      method: 'POST',
      body: JSON.stringify({ productId, quantity, customization }),
    });
    await refreshCart();
    showToast('Added to your gift bag!');
    return true;
  };

  const updateQuantity = async (cartItemId, quantity) => {
    await apiRequest(`/cart/${cartItemId}`, {
      method: 'PUT',
      body: JSON.stringify({ quantity }),
    });
    await refreshCart();
  };

  const removeItem = async (cartItemId) => {
    await apiRequest(`/cart/${cartItemId}`, { method: 'DELETE' });
    await refreshCart();
  };

  const toggleWishlist = async (productId) => {
    if (!user) {
      showToast('Please login to save gifts to your wishlist.', 'error');
      return;
    }
    const data = await apiRequest(`/wishlist/${productId}`, { method: 'POST' });
    await refreshWishlist();
    showToast(data.wishlisted ? 'Saved to wishlist!' : 'Removed from wishlist');
  };

  const itemCount = items.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        subtotal,
        itemCount,
        wishlistIds,
        addToCart,
        updateQuantity,
        removeItem,
        toggleWishlist,
        refreshCart,
        refreshWishlist,
        toast,
        showToast,
      }}
    >
      {children}
      {toast && (
        <div
          className={`fixed top-20 right-4 z-50 px-5 py-3 rounded-xl shadow-lg text-sm font-medium transition-all ${
            toast.type === 'error'
              ? 'bg-red-600 text-white'
              : 'bg-maroon text-cream border border-gold/40'
          }`}
        >
          {toast.message}
        </div>
      )}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);

import React, { createContext, useContext, useState, useEffect } from 'react';

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState(() => {
    try {
      const savedCart = localStorage.getItem('kisan_cart');
      return savedCart ? JSON.parse(savedCart) : [];
    } catch (e) {
      console.error('Error loading cart from localStorage:', e);
      return [];
    }
  });

  // Sync to localStorage whenever cart changes
  useEffect(() => {
    try {
      localStorage.setItem('kisan_cart', JSON.stringify(cart));
    } catch (e) {
      console.error('Error saving cart to localStorage:', e);
    }
  }, [cart]);

  // Helper to deduce default unit from product stock description
  const detectUnit = (stockStr) => {
    if (!stockStr) return 'kg';
    const s = stockStr.toLowerCase();
    if (s.includes('dozen')) return 'dozen';
    if (s.includes('bunch')) return 'bunch';
    if (s.includes('unit')) return 'units';
    if (s.includes('quintal')) return 'quintal';
    return 'kg';
  };

  const addToCart = (product, qty = 1, customUnit = null) => {
    const quantityToAdd = Math.max(1, parseInt(qty) || 1);
    const unit = customUnit || detectUnit(product.quantity);

    setCart((prevCart) => {
      const existingIndex = prevCart.findIndex((item) => item.id === product.id);

      if (existingIndex > -1) {
        // Product already exists in cart, increase its quantity
        const updated = [...prevCart];
        updated[existingIndex] = {
          ...updated[existingIndex],
          quantity: updated[existingIndex].quantity + quantityToAdd,
        };
        return updated;
      } else {
        // Add new product
        const newItem = {
          id: product.id,
          name: product.name,
          category: product.category,
          price: Number(product.price) || 0,
          image: product.image,
          farmer_name: product.farmer_name,
          farmer_phone: product.farmer_phone,
          location: product.location,
          quantity: quantityToAdd,
          unit: unit,
        };
        return [...prevCart, newItem];
      }
    });
  };

  const updateQuantity = (productId, newQty) => {
    const qty = parseInt(newQty);
    if (isNaN(qty) || qty <= 0) {
      removeFromCart(productId);
      return;
    }
    setCart((prevCart) =>
      prevCart.map((item) =>
        item.id === productId ? { ...item, quantity: qty } : item
      )
    );
  };

  const removeFromCart = (productId) => {
    setCart((prevCart) => prevCart.filter((item) => item.id !== productId));
  };

  const clearCart = () => {
    setCart([]);
  };

  const isInCart = (productId) => {
    return cart.some((item) => item.id === productId);
  };

  // Total distinct items in cart
  const totalItems = cart.length;

  // Total quantity count across all items
  const totalQuantity = cart.reduce((sum, item) => sum + (item.quantity || 1), 0);

  // Total price in INR
  const totalPrice = cart.reduce(
    (sum, item) => sum + (Number(item.price) || 0) * (item.quantity || 1),
    0
  );

  return (
    <CartContext.Provider
      value={{
        cart,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        isInCart,
        totalItems,
        totalQuantity,
        totalPrice,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};

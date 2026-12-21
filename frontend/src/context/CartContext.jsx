import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import api from '../services/api'
import { useAuth } from './AuthContext'
import {
  readLocalCart,
  addToLocalCart,
  updateLocalCartItem,
  removeLocalCartItem,
  clearLocalCart,
} from '../data/staticFallback'

const CartContext = createContext(null)

const EMPTY_CART = {
  items: [],
  totalItems: 0,
  subtotal: 0,
  shippingFee: 0,
  freeShippingThreshold: 20000,
  total: 0,
}

export function CartProvider({ children }) {
  const { user } = useAuth()
  const [cart, setCart] = useState(EMPTY_CART)
  const [loading, setLoading] = useState(true)

  const normalizeCart = (data) =>
    data && Array.isArray(data.items) ? data : EMPTY_CART

  const fetchCart = useCallback(async () => {
    try {
      setLoading(true)
      const { data } = await api.get('/cart')
      setCart(normalizeCart(data))
    } catch {
      setCart(readLocalCart())
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchCart()
  }, [fetchCart, user?.id])

  const addItem = async (productId, variantId = null, quantity = 1) => {
    try {
      const { data } = await api.post('/cart/items', { productId, variantId, quantity })
      const safe = normalizeCart(data)
      setCart(safe)
      return safe
    } catch {
      const local = addToLocalCart(productId, variantId, quantity)
      setCart(local)
      return local
    }
  }

  const updateItem = async (itemId, quantity) => {
    try {
      const { data } = await api.put(`/cart/items/${itemId}`, { quantity })
      const safe = normalizeCart(data)
      setCart(safe)
      return safe
    } catch {
      const local = updateLocalCartItem(itemId, quantity)
      setCart(local)
      return local
    }
  }

  const removeItem = async (itemId) => {
    try {
      const { data } = await api.delete(`/cart/items/${itemId}`)
      const safe = normalizeCart(data)
      setCart(safe)
      return safe
    } catch {
      const local = removeLocalCartItem(itemId)
      setCart(local)
      return local
    }
  }

  const clearCart = async () => {
    try {
      const { data } = await api.delete('/cart')
      const safe = normalizeCart(data)
      setCart(safe)
      return safe
    } catch {
      const local = clearLocalCart()
      setCart(local)
      return local
    }
  }

  return (
    <CartContext.Provider value={{ cart, loading, fetchCart, addItem, updateItem, removeItem, clearCart }}>
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  return useContext(CartContext)
}


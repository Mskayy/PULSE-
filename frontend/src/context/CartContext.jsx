import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import api from '../services/api'
import { useAuth } from './AuthContext'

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

  const fetchCart = useCallback(async () => {
    try {
      setLoading(true)
      const { data } = await api.get('/cart')
      setCart(data)
    } catch {
      setCart(EMPTY_CART)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchCart()
  }, [fetchCart, user?.id])

  const addItem = async (productId, variantId = null, quantity = 1) => {
    const { data } = await api.post('/cart/items', { productId, variantId, quantity })
    setCart(data)
    return data
  }

  const updateItem = async (itemId, quantity) => {
    const { data } = await api.put(`/cart/items/${itemId}`, { quantity })
    setCart(data)
    return data
  }

  const removeItem = async (itemId) => {
    const { data } = await api.delete(`/cart/items/${itemId}`)
    setCart(data)
    return data
  }

  const clearCart = async () => {
    const { data } = await api.delete('/cart')
    setCart(data)
    return data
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


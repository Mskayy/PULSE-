import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import StoreLayout from '../layouts/StoreLayout'
import { EmptyState } from '../components/States'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import api from '../services/api'
import { formatPKR } from '../utils/format'

export default function CheckoutPage() {
  const { cart, fetchCart } = useCart()
  const { user } = useAuth()
  const { notify } = useToast()
  const navigate = useNavigate()

  const [customerName, setCustomerName] = useState('')
  const [customerEmail, setCustomerEmail] = useState('')
  const [customerPhone, setCustomerPhone] = useState('')
  const [city, setCity] = useState('')
  const [deliveryAddress, setDeliveryAddress] = useState('')
  const [orderNotes, setOrderNotes] = useState('')
  const [paymentMethod, setPaymentMethod] = useState('COD')

  const [couponInput, setCouponInput] = useState('')
  const [appliedCoupon, setAppliedCoupon] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [clientOrderKey] = useState(() => `ord-${Date.now()}-${Math.random().toString(36).slice(2)}`)
  const [confirmedOrder, setConfirmedOrder] = useState(null)

  useEffect(() => {
    if (user) {
      setCustomerName((v) => v || user.fullName || '')
      setCustomerEmail((v) => v || user.email || '')
      setCustomerPhone((v) => v || user.phone || '')
    }
  }, [user])

  const handleApplyCoupon = async () => {
    if (!couponInput.trim()) return
    try {
      const { data } = await api.post('/coupons/validate', { code: couponInput.trim() })
      if (data.valid) {
        setAppliedCoupon(data)
        notify(`Coupon ${data.code} applied.`)
      } else {
        setAppliedCoupon(null)
        notify(data.message, 'error')
      }
    } catch (err) {
      notify(err.friendlyMessage || 'Could not validate coupon.', 'error')
    }
  }

  const handlePlaceOrder = async (e) => {
    e.preventDefault()
    if (submitting) return
    try {
      setSubmitting(true)
      const { data } = await api.post('/orders', {
        customerName,
        customerEmail,
        customerPhone,
        city,
        deliveryAddress,
        orderNotes,
        paymentMethod,
        couponCode: appliedCoupon?.code || null,
        clientOrderKey,
      })
      setConfirmedOrder(data)
      await fetchCart()
      notify('Order placed successfully.')
    } catch (err) {
      notify(err.friendlyMessage || 'Could not place order.', 'error')
    } finally {
      setSubmitting(false)
    }
  }

  if (confirmedOrder) {
    return (
      <StoreLayout>
        <section className="max-w-2xl mx-auto px-6 py-16">
          <div className="bg-surface border border-beige p-8 md:p-10 space-y-6">
            <div className="border-b border-beige pb-6">
              <p className="text-xs text-brown mb-1">Order Confirmation</p>
              <h1 className="font-serif text-4xl text-obsidian">Thank you, {confirmedOrder.customerName}</h1>
              <p className="text-sm text-charcoal/80 mt-2">
                Your order number is <strong className="text-obsidian tabular-nums">{confirmedOrder.orderNumber}</strong>.
              </p>
            </div>

            <div className="space-y-3 text-sm">
              {confirmedOrder.items.map((item) => (
                <div key={item.id} className="flex justify-between">
                  <span>{item.productName} {item.variantName ? `(${item.variantName})` : ''} × {item.quantity}</span>
                  <span className="tabular-nums">{formatPKR(item.lineTotal)}</span>
                </div>
              ))}
            </div>

            <dl className="border-t border-beige pt-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-brown">Payment Method</dt>
                <dd className="text-obsidian">{confirmedOrder.paymentMethod}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-brown">Delivery City</dt>
                <dd className="text-obsidian">{confirmedOrder.city}</dd>
              </div>
              <div className="flex justify-between font-medium text-base pt-2 border-t border-beige">
                <dt className="text-obsidian">Total</dt>
                <dd className="text-obsidian tabular-nums">{formatPKR(confirmedOrder.totalAmount)}</dd>
              </div>
            </dl>

            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                to="/track-order"
                className="px-6 py-3 bg-obsidian text-ivory text-sm font-medium hover:bg-charcoal"
              >
                Track Order
              </Link>
              <Link
                to="/shop"
                className="px-6 py-3 border border-obsidian text-obsidian text-sm font-medium hover:bg-beige/50"
              >
                Continue Shopping
              </Link>
            </div>
          </div>
        </section>
      </StoreLayout>
    )
  }

  const discount = Number(appliedCoupon?.discountAmount || 0)
  const grandTotal = Math.max(0, Number(cart.total || 0) - discount)

  return (
    <StoreLayout>
      <section className="max-w-[1440px] mx-auto px-6 md:px-12 py-12 md:py-16">
        <h1 className="font-serif text-4xl md:text-5xl text-obsidian mb-8">Checkout</h1>

        {!cart.items?.length ? (
          <EmptyState
            title="Your bag is empty"
            description="Add a PULSE headphone model before proceeding to checkout."
            actionLabel="Browse Shop"
            onAction={() => navigate('/shop')}
          />
        ) : (
          <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <div className="lg:col-span-7 bg-surface border border-beige p-6 md:p-8 space-y-6">
              <h2 className="font-serif text-2xl text-obsidian">Delivery Details</h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="co-name" className="block text-xs text-brown mb-1">Full Name</label>
                  <input
                    id="co-name"
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full bg-ivory border border-taupe/60 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="co-email" className="block text-xs text-brown mb-1">Email</label>
                  <input
                    id="co-email"
                    type="email"
                    required
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    className="w-full bg-ivory border border-taupe/60 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="co-phone" className="block text-xs text-brown mb-1">Phone Number</label>
                  <input
                    id="co-phone"
                    type="tel"
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="0300 0000000"
                    className="w-full bg-ivory border border-taupe/60 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="co-city" className="block text-xs text-brown mb-1">City</label>
                  <input
                    id="co-city"
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Lahore, Karachi, Islamabad…"
                    className="w-full bg-ivory border border-taupe/60 px-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="co-address" className="block text-xs text-brown mb-1">Full Delivery Address</label>
                <input
                  id="co-address"
                  type="text"
                  required
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  className="w-full bg-ivory border border-taupe/60 px-3.5 py-2.5 text-sm"
                />
              </div>

              <div>
                <label htmlFor="co-notes" className="block text-xs text-brown mb-1">Order Notes (Optional)</label>
                <textarea
                  id="co-notes"
                  rows={2}
                  value={orderNotes}
                  onChange={(e) => setOrderNotes(e.target.value)}
                  className="w-full bg-ivory border border-taupe/60 px-3.5 py-2.5 text-sm"
                />
              </div>

              <fieldset className="pt-4 border-t border-beige space-y-3">
                <legend className="font-serif text-2xl text-obsidian mb-2">Payment Method</legend>

                <label className="flex items-start gap-3 p-3.5 border border-beige bg-ivory cursor-pointer">
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="COD"
                    checked={paymentMethod === 'COD'}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="mt-1 accent-obsidian"
                  />
                  <div>
                    <span className="block text-sm font-medium text-obsidian">Cash on Delivery (COD)</span>
                    <span className="text-xs text-brown">Active default — pay in cash upon doorstep delivery.</span>
                  </div>
                </label>

                <label className="flex items-start gap-3 p-3.5 border border-beige bg-ivory cursor-pointer">
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="JAZZCASH"
                    checked={paymentMethod === 'JAZZCASH'}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="mt-1 accent-obsidian"
                  />
                  <div>
                    <span className="block text-sm font-medium text-obsidian">JazzCash (Integration-Ready)</span>
                    <span className="text-xs text-brown">Order recorded as awaiting gateway integration; no live charge is processed.</span>
                  </div>
                </label>

                <label className="flex items-start gap-3 p-3.5 border border-beige bg-ivory cursor-pointer">
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="EASYPAISA"
                    checked={paymentMethod === 'EASYPAISA'}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="mt-1 accent-obsidian"
                  />
                  <div>
                    <span className="block text-sm font-medium text-obsidian">Easypaisa (Integration-Ready)</span>
                    <span className="text-xs text-brown">Order recorded as awaiting gateway integration; no live charge is processed.</span>
                  </div>
                </label>
              </fieldset>
            </div>

            {/* ORDER SUMMARY */}
            <aside className="lg:col-span-5 bg-surface border border-beige p-6 md:p-8 space-y-5">
              <h2 className="font-serif text-2xl text-obsidian">Order Summary</h2>
              <div className="divide-y divide-beige border-y border-beige">
                {cart.items.map((item) => (
                  <div key={item.id} className="py-3 flex justify-between gap-4 text-sm">
                    <div>
                      <p className="text-obsidian">{item.productName} × {item.quantity}</p>
                      {item.variantName && <p className="text-xs text-brown">{item.variantName}</p>}
                    </div>
                    <span className="tabular-nums text-obsidian">{formatPKR(item.lineTotal)}</span>
                  </div>
                ))}
              </div>

              <div className="flex gap-2">
                <label htmlFor="co-coupon" className="sr-only">Coupon code</label>
                <input
                  id="co-coupon"
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  placeholder="Coupon code (e.g. PULSE10)"
                  className="flex-1 bg-ivory border border-taupe/60 px-3 py-2 text-sm uppercase"
                />
                <button
                  type="button"
                  onClick={handleApplyCoupon}
                  className="px-4 py-2 border border-obsidian text-obsidian text-xs font-medium hover:bg-beige/50"
                >
                  Apply
                </button>
              </div>

              <dl className="space-y-2 text-sm border-b border-beige pb-4">
                <div className="flex justify-between">
                  <dt className="text-charcoal/80">Subtotal</dt>
                  <dd className="tabular-nums">{formatPKR(cart.subtotal)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-charcoal/80">Shipping</dt>
                  <dd className="tabular-nums">
                    {Number(cart.shippingFee) === 0 ? 'Complimentary' : formatPKR(cart.shippingFee)}
                  </dd>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-brown">
                    <dt>Discount ({appliedCoupon.code})</dt>
                    <dd className="tabular-nums">- {formatPKR(discount)}</dd>
                  </div>
                )}
              </dl>

              <div className="flex justify-between items-baseline">
                <span className="text-sm font-medium text-obsidian">Grand Total</span>
                <span className="text-2xl font-medium text-obsidian tabular-nums">{formatPKR(grandTotal)}</span>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3.5 bg-obsidian text-ivory text-sm font-medium hover:bg-charcoal disabled:opacity-50 transition-colors duration-200"
              >
                {submitting ? 'Placing Order…' : 'Place Order'}
              </button>
            </aside>
          </form>
        )}
      </section>
    </StoreLayout>
  )
}


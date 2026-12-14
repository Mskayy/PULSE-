import { useState } from 'react'
import StoreLayout from '../layouts/StoreLayout'
import api from '../services/api'
import { formatPKR, formatDate } from '../utils/format'

const STEPS = ['PENDING', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED']

export default function TrackOrderPage() {
  const [orderNumber, setOrderNumber] = useState('')
  const [email, setEmail] = useState('')
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)

  const handleTrack = async (e) => {
    e.preventDefault()
    if (loading) return
    try {
      setLoading(true)
      setError(null)
      setResult(null)
      const { data } = await api.get('/orders/track', {
        params: { orderNumber: orderNumber.trim(), email: email.trim() },
      })
      setResult(data)
    } catch (err) {
      setError(err.friendlyMessage || 'No matching order found.')
    } finally {
      setLoading(false)
    }
  }

  const activeIdx = result ? STEPS.indexOf(result.status) : -1

  return (
    <StoreLayout>
      <section className="max-w-2xl mx-auto px-6 py-12 md:py-20 space-y-10">
        <div>
          <h1 className="font-serif text-4xl md:text-5xl text-obsidian">Track Order</h1>
          <p className="text-sm text-brown mt-2">
            Enter your PULSE order number and the email used at checkout.
          </p>
        </div>

        <form onSubmit={handleTrack} className="bg-surface border border-beige p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="tr-num" className="block text-xs text-brown mb-1">Order Number</label>
              <input
                id="tr-num"
                type="text"
                required
                value={orderNumber}
                onChange={(e) => setOrderNumber(e.target.value)}
                placeholder="PLS-20261113-XXXXXX"
                className="w-full bg-ivory border border-taupe/60 px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label htmlFor="tr-email" className="block text-xs text-brown mb-1">Checkout Email</label>
              <input
                id="tr-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-ivory border border-taupe/60 px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-2.5 bg-obsidian text-ivory text-sm font-medium hover:bg-charcoal disabled:opacity-50"
          >
            {loading ? 'Checking…' : 'Check Status'}
          </button>
        </form>

        {error && (
          <div className="border border-brown bg-surface p-5 text-sm text-obsidian">{error}</div>
        )}

        {result && (
          <div className="bg-surface border border-beige p-6 md:p-8 space-y-6">
            <div className="flex flex-wrap justify-between gap-4 border-b border-beige pb-4">
              <div>
                <p className="text-xs text-brown">Order {result.orderNumber}</p>
                <h2 className="font-serif text-2xl text-obsidian mt-0.5">Status: {result.status}</h2>
              </div>
              <div className="text-right text-xs text-brown">
                <p>{formatDate(result.createdAt)}</p>
                <p className="text-sm font-medium text-obsidian tabular-nums mt-1">{formatPKR(result.totalAmount)}</p>
              </div>
            </div>

            {result.status !== 'CANCELLED' && (
              <ol className="grid grid-cols-5 gap-2 text-center text-xs">
                {STEPS.map((step, idx) => (
                  <li
                    key={step}
                    className={`py-2 px-1 border ${
                      idx <= activeIdx ? 'border-obsidian bg-obsidian text-ivory' : 'border-beige text-taupe'
                    }`}
                  >
                    {step}
                  </li>
                ))}
              </ol>
            )}

            <div className="space-y-2 text-sm pt-2">
              {result.items.map((item) => (
                <div key={item.id} className="flex justify-between">
                  <span>{item.productName} {item.variantName ? `(${item.variantName})` : ''} × {item.quantity}</span>
                  <span className="tabular-nums">{formatPKR(item.lineTotal)}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>
    </StoreLayout>
  )
}


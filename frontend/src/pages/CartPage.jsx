import { Link, useNavigate } from 'react-router-dom'
import { Minus, Plus, Trash2 } from 'lucide-react'
import StoreLayout from '../layouts/StoreLayout'
import { EmptyState } from '../components/States'
import { useCart } from '../context/CartContext'
import { useToast } from '../context/ToastContext'
import { formatPKR } from '../utils/format'

export default function CartPage() {
  const { cart, loading, updateItem, removeItem } = useCart()
  const { notify } = useToast()
  const navigate = useNavigate()

  const handleQty = async (item, nextQty) => {
    try {
      await updateItem(item.id, nextQty)
    } catch (err) {
      notify(err.friendlyMessage || 'Could not update quantity.', 'error')
    }
  }

  const handleRemove = async (itemId) => {
    try {
      await removeItem(itemId)
      notify('Item removed from bag.')
    } catch (err) {
      notify(err.friendlyMessage || 'Could not remove item.', 'error')
    }
  }

  return (
    <StoreLayout>
      <section className="max-w-[1440px] mx-auto px-6 md:px-12 py-12 md:py-16">
        <h1 className="font-serif text-4xl md:text-5xl text-obsidian mb-8">Shopping Bag</h1>

        {loading ? (
          <div className="space-y-4 animate-pulse">
            <div className="h-24 bg-beige/60" />
            <div className="h-24 bg-beige/60" />
          </div>
        ) : !cart.items?.length ? (
          <EmptyState
            title="Your bag is empty"
            description="Explore the PULSE collection to find your preferred acoustic companion."
            actionLabel="Explore Collection"
            onAction={() => navigate('/shop')}
          />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <div className="lg:col-span-8 divide-y divide-beige border-y border-beige">
              {cart.items.map((item) => (
                <div key={item.id} className="py-6 flex flex-col sm:flex-row gap-6 items-start sm:items-center">
                  <Link to={`/product/${item.productSlug}`} className="w-28 aspect-[4/3] bg-surface border border-beige shrink-0 overflow-hidden">
                    <img
                      src={item.imageUrl || '/assets/products/pulse-one/primary.jpg'}
                      alt={item.productName}
                      className="w-full h-full object-cover"
                    />
                  </Link>

                  <div className="flex-1 min-w-0">
                    <Link to={`/product/${item.productSlug}`} className="font-serif text-2xl text-obsidian hover:text-brown">
                      {item.productName}
                    </Link>
                    {item.variantName && <p className="text-xs text-brown mt-0.5">{item.variantName}</p>}
                    <p className="text-sm text-charcoal tabular-nums mt-1">{formatPKR(item.unitPrice)} each</p>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="inline-flex items-center border border-taupe/70 bg-surface">
                      <button
                        type="button"
                        aria-label="Decrease quantity"
                        disabled={item.quantity <= 1}
                        onClick={() => handleQty(item, item.quantity - 1)}
                        className="p-2 text-obsidian disabled:opacity-40"
                      >
                        <Minus className="size-3.5" aria-hidden="true" />
                      </button>
                      <span className="w-8 text-center text-sm tabular-nums">{item.quantity}</span>
                      <button
                        type="button"
                        aria-label="Increase quantity"
                        disabled={item.quantity >= item.availableStock}
                        onClick={() => handleQty(item, item.quantity + 1)}
                        className="p-2 text-obsidian disabled:opacity-40"
                      >
                        <Plus className="size-3.5" aria-hidden="true" />
                      </button>
                    </div>

                    <p className="w-28 text-right text-sm font-medium text-obsidian tabular-nums">
                      {formatPKR(item.lineTotal)}
                    </p>

                    <button
                      type="button"
                      aria-label={`Remove ${item.productName}`}
                      onClick={() => handleRemove(item.id)}
                      className="p-2 text-taupe hover:text-obsidian transition-colors duration-200"
                    >
                      <Trash2 className="size-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <aside className="lg:col-span-4 bg-surface border border-beige p-6 space-y-5">
              <h2 className="font-serif text-2xl text-obsidian">Summary</h2>
              <dl className="space-y-3 text-sm border-b border-beige pb-4">
                <div className="flex justify-between">
                  <dt className="text-charcoal/80">Subtotal</dt>
                  <dd className="text-obsidian tabular-nums">{formatPKR(cart.subtotal)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-charcoal/80">Shipping</dt>
                  <dd className="text-obsidian tabular-nums">
                    {Number(cart.shippingFee) === 0 ? 'Complimentary' : formatPKR(cart.shippingFee)}
                  </dd>
                </div>
              </dl>
              <div className="flex justify-between items-baseline">
                <span className="text-sm font-medium text-obsidian">Total</span>
                <span className="text-xl font-medium text-obsidian tabular-nums">{formatPKR(cart.total)}</span>
              </div>

              <div className="space-y-3 pt-2">
                <Link
                  to="/checkout"
                  className="block w-full text-center py-3.5 bg-obsidian text-ivory text-sm font-medium hover:bg-charcoal transition-colors duration-200"
                >
                  Proceed to Checkout
                </Link>
                <Link
                  to="/shop"
                  className="block w-full text-center py-3 border border-taupe/70 text-obsidian text-sm hover:border-obsidian transition-colors duration-200"
                >
                  Continue Shopping
                </Link>
              </div>
            </aside>
          </div>
        )}
      </section>
    </StoreLayout>
  )
}


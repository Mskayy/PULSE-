import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ShoppingBag, ArrowUpRight } from 'lucide-react'
import { formatPKR, getPrimaryImage } from '../utils/format'
import { useCart } from '../context/CartContext'
import { useToast } from '../context/ToastContext'

export default function ProductCard({ product }) {
  const { addItem } = useCart()
  const { notify } = useToast()
  const [adding, setAdding] = useState(false)

  const outOfStock = product.stockQuantity <= 0
  const defaultVariant = product.variants?.find((v) => v.active && v.stockQuantity > 0) || null

  const handleQuickAdd = async (e) => {
    e.preventDefault()
    if (outOfStock || adding) return
    try {
      setAdding(true)
      await addItem(product.id, defaultVariant?.id || null, 1)
      notify(`${product.name} added to your bag.`)
    } catch (err) {
      notify(err.friendlyMessage || 'Could not add item to bag.', 'error')
    } finally {
      setAdding(false)
    }
  }

  return (
    <article className="group flex flex-col justify-between bg-surface border border-beige/80 p-5 transition-[transform,box-shadow,border-color] duration-300 ease-out hover:-translate-y-1 hover:border-taupe/70 hover:shadow-[0_14px_34px_-18px_rgba(23,21,18,0.22)]">
      <div>
        <Link
          to={`/product/${product.slug}`}
          className="block aspect-[4/3] w-full overflow-hidden bg-ivory mb-5"
        >
          <img
            src={getPrimaryImage(product)}
            alt={product.name}
            className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
            loading="lazy"
          />
        </Link>

        <div className="flex items-start justify-between gap-4 mb-2">
          <div>
            <p className="text-xs text-brown mb-1">{product.categoryName || 'Headphones'}</p>
            <h3 className="font-serif text-2xl text-obsidian leading-tight">
              <Link to={`/product/${product.slug}`} className="hover:text-brown transition-colors duration-200">
                {product.name}
              </Link>
            </h3>
          </div>
          <div className="text-right shrink-0">
            <p className="text-sm font-medium text-obsidian tabular-nums">{formatPKR(product.price)}</p>
            {product.compareAtPrice && (
              <p className="text-xs text-taupe line-through tabular-nums">
                {formatPKR(product.compareAtPrice)}
              </p>
            )}
          </div>
        </div>

        <p className="text-sm text-charcoal/80 line-clamp-2 mb-3">
          {product.shortDescription || product.tagline}
        </p>

        {product.variants?.length > 0 && (
          <div className="flex items-center gap-2 mb-5">
            <div className="flex items-center gap-1.5" aria-label="Available finishes">
              {product.variants.slice(0, 4).map((v) => (
                <span
                  key={v.id}
                  title={v.name}
                  className="size-3 rounded-full border border-taupe/70"
                  style={{ backgroundColor: v.colorHex || '#39332D' }}
                />
              ))}
            </div>
            <span className="text-xs text-brown truncate">
              {product.variants[0]?.name}
              {product.variants.length > 1 ? ` +${product.variants.length - 1}` : ''}
            </span>
          </div>
        )}
      </div>

      <div className="flex items-center gap-3 pt-4 border-t border-beige/70">
        <button
          type="button"
          onClick={handleQuickAdd}
          disabled={outOfStock || adding}
          className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium bg-obsidian text-ivory hover:bg-charcoal hover:-translate-y-[1px] active:translate-y-0 active:scale-[0.99] disabled:opacity-50 disabled:pointer-events-none transition-all duration-200"
        >
          <ShoppingBag className="size-4" aria-hidden="true" />
          <span>{outOfStock ? 'Out of stock' : adding ? 'Adding…' : 'Add to bag'}</span>
        </button>
        <Link
          to={`/product/${product.slug}`}
          aria-label={`View ${product.name}`}
          className="group/view inline-flex items-center justify-center p-2.5 border border-taupe/60 text-obsidian hover:border-obsidian hover:bg-beige/30 transition-all duration-200"
        >
          <ArrowUpRight className="size-4 transition-transform duration-200 group-hover/view:translate-x-0.5 group-hover/view:-translate-y-0.5" aria-hidden="true" />
        </Link>
      </div>
    </article>
  )
}


import { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { Minus, Plus, ShoppingBag, ShieldCheck, Truck, RotateCcw, Star } from 'lucide-react'
import StoreLayout from '../layouts/StoreLayout'
import ProductCard from '../components/ProductCard'
import Reveal from '../components/Reveal'
import { ErrorState } from '../components/States'
import api from '../services/api'
import { formatPKR, formatDate } from '../utils/format'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import {
  STATIC_PRODUCTS,
  getStaticProductBySlug,
  getStaticReviewsForProduct,
} from '../data/staticFallback'

export default function ProductDetailsPage() {
  const { slug } = useParams()
  const navigate = useNavigate()
  const { addItem } = useCart()
  const { user } = useAuth()
  const { notify } = useToast()

  const [product, setProduct] = useState(null)
  const [related, setRelated] = useState([])
  const [reviews, setReviews] = useState([])
  const [activeImage, setActiveImage] = useState(0)
  const [selectedVariant, setSelectedVariant] = useState(null)
  const [quantity, setQuantity] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  // Review form
  const [rating, setRating] = useState(5)
  const [reviewTitle, setReviewTitle] = useState('')
  const [reviewComment, setReviewComment] = useState('')
  const [postingReview, setPostingReview] = useState(false)

  const loadProduct = async () => {
    try {
      setLoading(true)
      setError(null)
      const { data } = await api.get(`/products/slug/${slug}`)
      setProduct(data)
      setActiveImage(0)
      setQuantity(1)
      const firstVariant = data.variants?.find((v) => v.active && v.stockQuantity > 0) || data.variants?.[0] || null
      setSelectedVariant(firstVariant)

      const [revRes, allRes] = await Promise.all([
        api.get(`/products/${data.id}/reviews`),
        api.get('/products', { params: { size: 4 } }),
      ])
      setReviews(Array.isArray(revRes.data) ? revRes.data : [])
      const allList = Array.isArray(allRes.data?.content) ? allRes.data.content : []
      setRelated(allList.filter((p) => p.id !== data.id).slice(0, 3))
    } catch (err) {
      const fallback = getStaticProductBySlug(slug)
      if (fallback) {
        setProduct(fallback)
        setActiveImage(0)
        setQuantity(1)
        const firstVariant =
          fallback.variants?.find((v) => v.active && v.stockQuantity > 0) || fallback.variants?.[0] || null
        setSelectedVariant(firstVariant)
        setReviews(getStaticReviewsForProduct(slug))
        setRelated(STATIC_PRODUCTS.filter((p) => p.id !== fallback.id).slice(0, 3))
      } else {
        setError(err.friendlyMessage || 'Product not found.')
      }
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadProduct()
  }, [slug])

  if (loading) {
    return (
      <StoreLayout>
        <div className="max-w-[1440px] mx-auto px-6 md:px-12 py-16 grid grid-cols-1 lg:grid-cols-12 gap-12 animate-pulse">
          <div className="lg:col-span-7 aspect-[4/3] bg-beige/60" />
          <div className="lg:col-span-5 space-y-4">
            <div className="h-8 bg-beige/60 w-2/3" />
            <div className="h-6 bg-beige/60 w-1/3" />
            <div className="h-24 bg-beige/60 w-full" />
          </div>
        </div>
      </StoreLayout>
    )
  }

  if (error || !product) {
    return (
      <StoreLayout>
        <ErrorState message={error} onRetry={loadProduct} />
      </StoreLayout>
    )
  }

  const maxStock = selectedVariant
    ? Math.min(product.stockQuantity, selectedVariant.stockQuantity)
    : product.stockQuantity
  const outOfStock = maxStock <= 0
  const displayPrice = Number(product.price) + Number(selectedVariant?.priceDelta || 0)
  const images = product.images?.length
    ? product.images
    : [{ imageUrl: '/assets/products/pulse-one/primary.jpg', altText: product.name }]

  const handleAdd = async (goCheckout = false) => {
    if (outOfStock || submitting) return
    try {
      setSubmitting(true)
      await addItem(product.id, selectedVariant?.id || null, quantity)
      if (goCheckout) {
        navigate('/checkout')
      } else {
        notify(`${product.name} added to your bag.`)
      }
    } catch (err) {
      notify(err.friendlyMessage || 'Unable to add item.', 'error')
    } finally {
      setSubmitting(false)
    }
  }

  const handleReviewSubmit = async (e) => {
    e.preventDefault()
    if (!user) {
      navigate('/login')
      return
    }
    try {
      setPostingReview(true)
      const { data } = await api.post(`/products/${product.id}/reviews`, {
        rating,
        title: reviewTitle,
        comment: reviewComment,
      })
      setReviews((prev) => [data, ...prev])
      setReviewTitle('')
      setReviewComment('')
      notify('Your review has been published.')
    } catch (err) {
      notify(err.friendlyMessage || 'Could not post review.', 'error')
    } finally {
      setPostingReview(false)
    }
  }

  return (
    <StoreLayout>
      <div className="max-w-[1440px] mx-auto px-6 md:px-12 py-10 md:py-16">
        <nav aria-label="Breadcrumb" className="text-xs text-brown mb-8 flex items-center gap-2">
          <Link to="/" className="hover:text-obsidian">Home</Link>
          <span>/</span>
          <Link to="/shop" className="hover:text-obsidian">Shop</Link>
          <span>/</span>
          <span className="text-obsidian">{product.name}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* GALLERY */}
          <div className="lg:col-span-7 space-y-4">
            <div className="group aspect-[4/3] bg-surface border border-beige overflow-hidden">
              <img
                key={images[activeImage]?.imageUrl || activeImage}
                src={images[activeImage]?.imageUrl}
                alt={images[activeImage]?.altText || product.name}
                className="gallery-image-enter w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
              />
            </div>
            {images.length > 1 && (
              <div className="grid grid-cols-4 gap-3">
                {images.map((img, idx) => (
                  <button
                    key={img.id || idx}
                    type="button"
                    onClick={() => setActiveImage(idx)}
                    className={`aspect-square border overflow-hidden transition-all duration-200 ${
                      activeImage === idx ? 'border-obsidian ring-1 ring-obsidian/20' : 'border-beige opacity-75 hover:opacity-100 hover:border-taupe'
                    }`}
                  >
                    <img src={img.imageUrl} alt={img.altText} className="w-full h-full object-cover transition-transform duration-300 hover:scale-105" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* BUY BOX */}
          <div className="lg:col-span-5 space-y-6">
            <div>
              <p className="text-xs text-brown mb-1">{product.categoryName}</p>
              <h1 className="font-serif text-4xl md:text-5xl text-obsidian">{product.name}</h1>
              {product.tagline && <p className="text-base text-charcoal/80 mt-2">{product.tagline}</p>}
            </div>

            <div className="flex items-baseline gap-4 border-y border-beige py-4">
              <span className="text-2xl font-medium text-obsidian tabular-nums">{formatPKR(displayPrice)}</span>
              {product.compareAtPrice && (
                <span className="text-sm text-taupe line-through tabular-nums">
                  {formatPKR(product.compareAtPrice)}
                </span>
              )}
              <span className={`ml-auto text-xs font-medium ${outOfStock ? 'text-brown' : 'text-charcoal'}`}>
                {outOfStock ? 'Out of stock' : `${maxStock} in stock`}
              </span>
            </div>

            <p className="text-sm md:text-base text-charcoal/90 leading-relaxed">{product.description}</p>

            {product.variants?.length > 0 && (
              <div className="space-y-2.5">
                <p className="text-xs text-brown">
                  Finish: <span className="text-obsidian font-medium">{selectedVariant?.name}</span>
                </p>
                <div className="flex flex-wrap gap-2.5">
                  {product.variants.map((v) => (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => {
                        setSelectedVariant(v)
                        setQuantity(1)
                      }}
                      className={`inline-flex items-center gap-2 px-3.5 py-2 border text-xs transition-colors duration-200 ${
                        selectedVariant?.id === v.id
                          ? 'border-obsidian bg-surface text-obsidian font-medium'
                          : 'border-taupe/60 text-charcoal hover:border-obsidian'
                      }`}
                    >
                      {v.colorHex && (
                        <span
                          className="size-3.5 rounded-full border border-taupe/60"
                          style={{ backgroundColor: v.colorHex }}
                          aria-hidden="true"
                        />
                      )}
                      <span>{v.name}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* QUANTITY + ACTIONS */}
            <div className="space-y-3 pt-2">
              <div className="flex items-center gap-4">
                <div className="inline-flex items-center border border-taupe/70 bg-surface">
                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    disabled={quantity <= 1 || outOfStock}
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="p-3 text-obsidian hover:bg-beige/40 active:scale-95 disabled:opacity-40 transition-all duration-150"
                  >
                    <Minus className="size-4" aria-hidden="true" />
                  </button>
                  <span className="w-10 text-center text-sm tabular-nums">{quantity}</span>
                  <button
                    type="button"
                    aria-label="Increase quantity"
                    disabled={quantity >= maxStock || outOfStock}
                    onClick={() => setQuantity((q) => Math.min(maxStock, q + 1))}
                    className="p-3 text-obsidian hover:bg-beige/40 active:scale-95 disabled:opacity-40 transition-all duration-150"
                  >
                    <Plus className="size-4" aria-hidden="true" />
                  </button>
                </div>

                <button
                  type="button"
                  disabled={outOfStock || submitting}
                  onClick={() => handleAdd(false)}
                  className="flex-1 inline-flex items-center justify-center gap-2 py-3.5 px-6 bg-obsidian text-ivory text-sm font-medium hover:bg-charcoal hover:-translate-y-[1px] active:translate-y-0 active:scale-[0.99] disabled:opacity-50 transition-all duration-200"
                >
                  <ShoppingBag className="size-4" aria-hidden="true" />
                  <span>{outOfStock ? 'Out of stock' : submitting ? 'Adding…' : 'Add to Cart'}</span>
                </button>
              </div>

              <button
                type="button"
                disabled={outOfStock || submitting}
                onClick={() => handleAdd(true)}
                className="w-full py-3.5 px-6 border border-obsidian text-obsidian text-sm font-medium hover:bg-beige/60 hover:-translate-y-[1px] active:translate-y-0 disabled:opacity-50 transition-all duration-200"
              >
                Buy Now
              </button>
            </div>

            {/* SHIPPING & RETURNS SUMMARY */}
            <div className="bg-surface border border-beige p-5 space-y-3 text-xs text-charcoal">
              <div className="flex items-center gap-3">
                <Truck className="size-4 text-brown shrink-0" aria-hidden="true" />
                <span>Complimentary nationwide delivery on orders above Rs. 20,000.</span>
              </div>
              <div className="flex items-center gap-3">
                <ShieldCheck className="size-4 text-brown shrink-0" aria-hidden="true" />
                <span>Cash on Delivery (COD) available across Pakistan.</span>
              </div>
              <div className="flex items-center gap-3">
                <RotateCcw className="size-4 text-brown shrink-0" aria-hidden="true" />
                <span>7-day return window for unopened or defective items.</span>
              </div>
            </div>

            {/* SPECIFICATIONS */}
            {product.specs?.length > 0 && (
              <div className="pt-4">
                <h2 className="font-serif text-2xl text-obsidian mb-3">Specifications</h2>
                <dl className="divide-y divide-beige border-y border-beige text-sm">
                  {product.specs.map((s) => (
                    <div key={s.id} className="py-3 flex justify-between gap-4">
                      <dt className="text-brown">{s.specLabel}</dt>
                      <dd className="text-obsidian text-right">{s.specValue}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}
          </div>
        </div>

        {/* REVIEWS */}
        <section className="mt-20 pt-14 border-t border-beige grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-5 space-y-4">
            <h2 className="font-serif text-3xl text-obsidian">Customer Reviews</h2>
            <p className="text-sm text-charcoal/80">
              Share your experience with {product.name}. Demo reviews are clearly marked.
            </p>

            <form onSubmit={handleReviewSubmit} className="bg-surface border border-beige p-5 space-y-4">
              <div>
                <label htmlFor="rev-rating" className="block text-xs text-brown mb-1">Rating</label>
                <select
                  id="rev-rating"
                  value={rating}
                  onChange={(e) => setRating(Number(e.target.value))}
                  className="w-full bg-ivory border border-taupe/60 px-3 py-2 text-sm"
                >
                  {[5, 4, 3, 2, 1].map((r) => (
                    <option key={r} value={r}>{r} / 5</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="rev-title" className="block text-xs text-brown mb-1">Headline</label>
                <input
                  id="rev-title"
                  type="text"
                  required
                  value={reviewTitle}
                  onChange={(e) => setReviewTitle(e.target.value)}
                  placeholder="Summary of your impression"
                  className="w-full bg-ivory border border-taupe/60 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label htmlFor="rev-comment" className="block text-xs text-brown mb-1">Review</label>
                <textarea
                  id="rev-comment"
                  rows={3}
                  required
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder="Comfort, sound character, build…"
                  className="w-full bg-ivory border border-taupe/60 px-3 py-2 text-sm"
                />
              </div>
              <button
                type="submit"
                disabled={postingReview}
                className="px-5 py-2.5 bg-obsidian text-ivory text-sm font-medium hover:bg-charcoal disabled:opacity-50"
              >
                {user ? (postingReview ? 'Posting…' : 'Submit Review') : 'Sign in to Review'}
              </button>
            </form>
          </div>

          <div className="lg:col-span-7 space-y-4">
            {reviews.length === 0 ? (
              <p className="text-sm text-brown">No reviews yet for this model.</p>
            ) : (
              reviews.map((r, idx) => (
                <Reveal key={r.id} variant="slide-up" delay={Math.min(idx, 5) * 80}>
                  <article className="bg-surface border border-beige p-6 space-y-3 transition-[border-color,box-shadow] duration-200 hover:border-taupe/70 hover:shadow-[0_8px_24px_-18px_rgba(23,21,18,0.18)]">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-brown">
                      <div className="flex items-center gap-2.5">
                        <div className="flex items-center gap-0.5 text-obsidian" aria-label={`${r.rating} out of 5 stars`}>
                          {Array.from({ length: r.rating }).map((_, i) => (
                            <Star key={i} className="size-3.5 fill-obsidian text-obsidian" aria-hidden="true" />
                          ))}
                        </div>
                        <span className="font-medium text-obsidian">{r.authorName}</span>
                      </div>
                      <span>
                        {r.isDemo ? `Sample Review · ${formatDate(r.createdAt)}` : formatDate(r.createdAt)}
                      </span>
                    </div>
                    <h3 className="font-serif text-xl text-obsidian">{r.title}</h3>
                    <p className="text-sm text-charcoal/90 leading-relaxed">{r.comment}</p>
                  </article>
                </Reveal>
              ))
            )}
          </div>
        </section>

        {/* RELATED */}
        {related.length > 0 && (
          <section className="mt-20 pt-14 border-t border-beige">
            <h2 className="font-serif text-3xl text-obsidian mb-8">More from PULSE</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {related.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}
      </div>
    </StoreLayout>
  )
}


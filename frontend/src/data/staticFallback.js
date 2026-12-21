import catalog from './catalogData.json'

export const STATIC_PRODUCTS = Array.isArray(catalog.products) ? catalog.products : []
export const STATIC_CATEGORIES = Array.isArray(catalog.categories) ? catalog.categories : []
export const STATIC_BANNERS = Array.isArray(catalog.banners) ? catalog.banners : []
export const STATIC_FAQS = Array.isArray(catalog.faqs) ? catalog.faqs : []
export const STATIC_POLICIES = catalog.policies || {}
export const STATIC_REVIEWS = catalog.reviews || {}

export function filterStaticProducts({
  search = '',
  category = '',
  minPrice = '',
  maxPrice = '',
  inStock = false,
  sort = 'newest',
} = {}) {
  let list = [...STATIC_PRODUCTS]
  const q = String(search || '').trim().toLowerCase()
  if (q) {
    list = list.filter(
      (p) =>
        p.name?.toLowerCase().includes(q) ||
        p.tagline?.toLowerCase().includes(q) ||
        p.shortDescription?.toLowerCase().includes(q) ||
        p.categoryName?.toLowerCase().includes(q)
    )
  }
  if (category) {
    list = list.filter((p) => p.categorySlug === category)
  }
  if (minPrice !== '' && !Number.isNaN(Number(minPrice))) {
    list = list.filter((p) => Number(p.price) >= Number(minPrice))
  }
  if (maxPrice !== '' && !Number.isNaN(Number(maxPrice))) {
    list = list.filter((p) => Number(p.price) <= Number(maxPrice))
  }
  if (inStock) {
    list = list.filter((p) => Number(p.stockQuantity) > 0)
  }
  if (sort === 'price_asc') {
    list.sort((a, b) => Number(a.price) - Number(b.price))
  } else if (sort === 'price_desc') {
    list.sort((a, b) => Number(b.price) - Number(a.price))
  }
  return list
}

export function getStaticProductBySlug(slug) {
  return STATIC_PRODUCTS.find((p) => p.slug === slug) || null
}

export function getStaticReviewsForProduct(slug) {
  const list = STATIC_REVIEWS[slug]
  return Array.isArray(list) ? list : []
}

const LOCAL_CART_KEY = 'pulse_static_cart_v1'
const FREE_SHIPPING_THRESHOLD = 20000
const STANDARD_SHIPPING_FEE = 350

function recalcCart(items) {
  const safeItems = Array.isArray(items) ? items : []
  const totalItems = safeItems.reduce((sum, it) => sum + Number(it.quantity || 0), 0)
  const subtotal = safeItems.reduce((sum, it) => sum + Number(it.lineTotal || 0), 0)
  const shippingFee = subtotal > 0 && subtotal < FREE_SHIPPING_THRESHOLD ? STANDARD_SHIPPING_FEE : 0
  return {
    items: safeItems,
    totalItems,
    subtotal,
    shippingFee,
    discountAmount: 0,
    total: subtotal + shippingFee,
  }
}

export function readLocalCart() {
  try {
    const raw = localStorage.getItem(LOCAL_CART_KEY)
    if (!raw) return recalcCart([])
    const parsed = JSON.parse(raw)
    return recalcCart(parsed.items)
  } catch {
    return recalcCart([])
  }
}

function writeLocalCart(items) {
  const cart = recalcCart(items)
  try {
    localStorage.setItem(LOCAL_CART_KEY, JSON.stringify(cart))
  } catch {}
  return cart
}

export function addToLocalCart(productId, variantId = null, quantity = 1) {
  const product = STATIC_PRODUCTS.find((p) => p.id === productId)
  if (!product) return readLocalCart()
  const variant = variantId ? product.variants?.find((v) => v.id === variantId) : product.variants?.[0] || null
  const unitPrice = Number(product.price) + Number(variant?.priceDelta || 0)
  const maxStock = variant ? Math.min(product.stockQuantity, variant.stockQuantity) : product.stockQuantity

  const current = readLocalCart().items
  const existingIdx = current.findIndex(
    (it) => it.productId === product.id && (it.variantId || null) === (variant?.id || null)
  )
  const next = [...current]
  if (existingIdx >= 0) {
    const newQty = Math.min(maxStock, next[existingIdx].quantity + quantity)
    next[existingIdx] = {
      ...next[existingIdx],
      quantity: newQty,
      lineTotal: unitPrice * newQty,
    }
  } else {
    const qty = Math.min(maxStock, Math.max(1, quantity))
    next.push({
      id: `${product.id}-${variant?.id || 'base'}`,
      productId: product.id,
      productName: product.name,
      productSlug: product.slug,
      imageUrl: product.primaryImageUrl,
      variantId: variant?.id || null,
      variantName: variant?.name || null,
      unitPrice,
      quantity: qty,
      maxStock,
      lineTotal: unitPrice * qty,
    })
  }
  return writeLocalCart(next)
}

export function updateLocalCartItem(itemId, quantity) {
  const current = readLocalCart().items
  const next = current
    .map((it) => {
      if (it.id !== itemId) return it
      const qty = Math.min(it.maxStock || 99, Math.max(0, quantity))
      if (qty <= 0) return null
      return { ...it, quantity: qty, lineTotal: Number(it.unitPrice) * qty }
    })
    .filter(Boolean)
  return writeLocalCart(next)
}

export function removeLocalCartItem(itemId) {
  const current = readLocalCart().items
  return writeLocalCart(current.filter((it) => it.id !== itemId))
}

export function clearLocalCart() {
  return writeLocalCart([])
}

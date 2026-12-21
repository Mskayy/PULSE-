import { useEffect, useState, useCallback } from 'react'
import { useSearchParams } from 'react-router-dom'
import StoreLayout from '../layouts/StoreLayout'
import ProductCard from '../components/ProductCard'
import Reveal from '../components/Reveal'
import { ProductGridSkeleton, EmptyState, ErrorState } from '../components/States'
import api from '../services/api'
import { STATIC_CATEGORIES, filterStaticProducts } from '../data/staticFallback'

export default function ShopPage() {
  const [searchParams, setSearchParams] = useSearchParams()

  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const [search, setSearch] = useState(searchParams.get('search') || '')
  const [category, setCategory] = useState(searchParams.get('category') || '')
  const [minPrice, setMinPrice] = useState(searchParams.get('minPrice') || '')
  const [maxPrice, setMaxPrice] = useState(searchParams.get('maxPrice') || '')
  const [inStock, setInStock] = useState(searchParams.get('inStock') === 'true')
  const [sort, setSort] = useState(searchParams.get('sort') || 'newest')

  useEffect(() => {
    api.get('/categories')
      .then(({ data }) => setCategories(Array.isArray(data) ? data : STATIC_CATEGORIES))
      .catch(() => setCategories(STATIC_CATEGORIES))
  }, [])

  const fetchProducts = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      const params = { sort, size: 24 }
      if (search.trim()) params.search = search.trim()
      if (category) params.category = category
      if (minPrice) params.minPrice = minPrice
      if (maxPrice) params.maxPrice = maxPrice
      if (inStock) params.inStock = true

      const { data } = await api.get('/products', { params })
      setProducts(Array.isArray(data?.content) ? data.content : [])
    } catch {
      setProducts(filterStaticProducts({ search, category, minPrice, maxPrice, inStock, sort }))
    } finally {
      setLoading(false)
    }
  }, [search, category, minPrice, maxPrice, inStock, sort])

  useEffect(() => {
    fetchProducts()
  }, [fetchProducts])

  const clearFilters = () => {
    setSearch('')
    setCategory('')
    setMinPrice('')
    setMaxPrice('')
    setInStock(false)
    setSort('newest')
    setSearchParams({})
  }

  return (
    <StoreLayout>
      <section className="max-w-[1440px] mx-auto px-6 md:px-12 py-12 md:py-16">
        <Reveal variant="fade-up">
          <div className="border-b border-beige pb-8 mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-[0.18em] text-brown mb-2">PULSE Catalog</p>
              <h1 className="font-serif text-4xl md:text-6xl text-obsidian">Shop Headphones</h1>
              <p className="text-sm md:text-base text-brown mt-2">
                All models priced in Pakistani Rupees (PKR) with nationwide delivery.
              </p>
            </div>
            <p className="text-sm text-charcoal/80 tabular-nums">
              {products.length} {products.length === 1 ? 'model' : 'models'}
            </p>
          </div>
        </Reveal>

        {/* FILTER BAR */}
        <Reveal variant="fade-up" delay={70}>
          <div className="bg-surface border border-beige p-5 mb-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4 items-end transition-shadow duration-300 hover:shadow-[0_10px_28px_-20px_rgba(23,21,18,0.18)]">
          <div className="lg:col-span-2">
            <label htmlFor="shop-search" className="block text-xs text-brown mb-1.5">Search</label>
            <input
              id="shop-search"
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by model name…"
              className="w-full bg-ivory border border-taupe/60 px-3.5 py-2 text-sm text-obsidian"
            />
          </div>

          <div>
            <label htmlFor="shop-category" className="block text-xs text-brown mb-1.5">Category</label>
            <select
              id="shop-category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full bg-ivory border border-taupe/60 px-3 py-2 text-sm text-obsidian"
            >
              <option value="">All categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.slug}>{c.name}</option>
              ))}
            </select>
          </div>

          <div className="flex gap-2">
            <div className="flex-1">
              <label htmlFor="shop-min" className="block text-xs text-brown mb-1.5">Min PKR</label>
              <input
                id="shop-min"
                type="number"
                min="0"
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
                placeholder="0"
                className="w-full bg-ivory border border-taupe/60 px-3 py-2 text-sm text-obsidian tabular-nums"
              />
            </div>
            <div className="flex-1">
              <label htmlFor="shop-max" className="block text-xs text-brown mb-1.5">Max PKR</label>
              <input
                id="shop-max"
                type="number"
                min="0"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                placeholder="60000"
                className="w-full bg-ivory border border-taupe/60 px-3 py-2 text-sm text-obsidian tabular-nums"
              />
            </div>
          </div>

          <div>
            <label htmlFor="shop-sort" className="block text-xs text-brown mb-1.5">Sort by</label>
            <select
              id="shop-sort"
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="w-full bg-ivory border border-taupe/60 px-3 py-2 text-sm text-obsidian"
            >
              <option value="newest">Newest</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>
          </div>

          <div className="flex items-center justify-between gap-3 h-[38px]">
            <label className="inline-flex items-center gap-2 text-sm text-charcoal cursor-pointer">
              <input
                type="checkbox"
                checked={inStock}
                onChange={(e) => setInStock(e.target.checked)}
                className="accent-obsidian"
              />
              <span>In stock</span>
            </label>
            <button
              type="button"
              onClick={clearFilters}
              className="text-xs text-brown underline underline-offset-4 hover:text-obsidian transition-colors duration-200"
            >
              Clear
            </button>
          </div>
        </div>
        </Reveal>

        {loading ? (
          <ProductGridSkeleton count={5} />
        ) : error ? (
          <ErrorState message={error} onRetry={fetchProducts} />
        ) : products.length === 0 ? (
          <EmptyState
            title="No matching headphones"
            description="No PULSE models match your current filter selection."
            actionLabel="Clear filters"
            onAction={clearFilters}
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {(Array.isArray(products) ? products : []).map((product, index) => (
              <Reveal key={product.id} variant="slide-up" delay={Math.min(index, 5) * 65}>
                <ProductCard product={product} />
              </Reveal>
            ))}
          </div>
        )}
      </section>
    </StoreLayout>
  )
}


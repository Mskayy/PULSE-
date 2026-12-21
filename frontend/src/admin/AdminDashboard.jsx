import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard, Package, ShoppingCart, Users, Tag, Megaphone,
  MessageSquare, Settings, LogOut, Plus, Trash2, Upload
} from 'lucide-react'
import PulseWordmark from '../components/PulseWordmark'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import api from '../services/api'
import { formatPKR, formatDate } from '../utils/format'

const TABS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'products', label: 'Products', icon: Package },
  { id: 'orders', label: 'Orders', icon: ShoppingCart },
  { id: 'customers', label: 'Customers', icon: Users },
  { id: 'catalog', label: 'Categories & Coupons', icon: Tag },
  { id: 'content', label: 'Banners, FAQs & Policies', icon: Megaphone },
  { id: 'inbox', label: 'Messages, Reviews & Subscribers', icon: MessageSquare },
  { id: 'settings', label: 'Store Settings', icon: Settings },
]

export default function AdminDashboard() {
  const { user, logout } = useAuth()
  const { notify } = useToast()
  const navigate = useNavigate()

  const [tab, setTab] = useState('overview')
  const [dashboard, setDashboard] = useState(null)
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [orders, setOrders] = useState([])
  const [orderSearch, setOrderSearch] = useState('')
  const [customers, setCustomers] = useState([])
  const [customerSearch, setCustomerSearch] = useState('')
  const [coupons, setCoupons] = useState([])
  const [banners, setBanners] = useState([])
  const [reviews, setReviews] = useState([])
  const [messages, setMessages] = useState([])
  const [subscribers, setSubscribers] = useState([])
  const [faqs, setFaqs] = useState([])
  const [policies, setPolicies] = useState([])
  const [settings, setSettings] = useState({})

  // Product editor state
  const [editingProduct, setEditingProduct] = useState(null)
  const [prodForm, setProdForm] = useState({
    name: '', slug: '', categoryId: '', tagline: '', shortDescription: '',
    description: '', price: '', compareAtPrice: '', stockQuantity: 0, sku: '',
    featured: true, active: true, imageUrl: '/assets/products/pulse-one/primary.jpg',
  })

  // Category / Coupon / Banner / FAQ forms
  const [catForm, setCatForm] = useState({ name: '', slug: '', description: '', displayOrder: 0, active: true })
  const [couponForm, setCouponForm] = useState({ code: '', description: '', discountType: 'PERCENTAGE', discountValue: '10', minOrderAmount: '0', active: true })
  const [bannerForm, setBannerForm] = useState({ id: null, placement: 'ANNOUNCEMENT', title: '', subtitle: '', ctaLabel: '', ctaLink: '/shop', active: true })
  const [faqForm, setFaqForm] = useState({ category: 'Orders', question: '', answer: '', displayOrder: 0, active: true })

  const loadTab = async (activeTab) => {
    try {
      if (activeTab === 'overview') {
        const { data } = await api.get('/admin/dashboard')
        setDashboard(data)
      } else if (activeTab === 'products') {
        const [pRes, cRes] = await Promise.all([api.get('/admin/products'), api.get('/admin/categories')])
        setProducts(Array.isArray(pRes.data) ? pRes.data : [])
        setCategories(Array.isArray(cRes.data) ? cRes.data : [])
      } else if (activeTab === 'orders') {
        const { data } = await api.get('/admin/orders', { params: { search: orderSearch, size: 50 } })
        setOrders(Array.isArray(data?.content) ? data.content : [])
      } else if (activeTab === 'customers') {
        const { data } = await api.get('/admin/customers', { params: { search: customerSearch, size: 50 } })
        setCustomers(Array.isArray(data?.content) ? data.content : [])
      } else if (activeTab === 'catalog') {
        const [cRes, cpRes] = await Promise.all([api.get('/admin/categories'), api.get('/admin/coupons')])
        setCategories(Array.isArray(cRes.data) ? cRes.data : [])
        setCoupons(Array.isArray(cpRes.data) ? cpRes.data : [])
      } else if (activeTab === 'content') {
        const [bRes, fRes, polRes] = await Promise.all([
          api.get('/admin/banners'), api.get('/admin/faqs'), api.get('/admin/policies'),
        ])
        setBanners(Array.isArray(bRes.data) ? bRes.data : [])
        setFaqs(Array.isArray(fRes.data) ? fRes.data : [])
        setPolicies(Array.isArray(polRes.data) ? polRes.data : [])
      } else if (activeTab === 'inbox') {
        const [mRes, rRes, sRes] = await Promise.all([
          api.get('/admin/messages'), api.get('/admin/reviews'), api.get('/admin/subscribers'),
        ])
        setMessages(Array.isArray(mRes.data) ? mRes.data : [])
        setReviews(Array.isArray(rRes.data) ? rRes.data : [])
        setSubscribers(Array.isArray(sRes.data) ? sRes.data : [])
      } else if (activeTab === 'settings') {
        const { data } = await api.get('/storefront/settings')
        setSettings(data)
      }
    } catch (err) {
      notify(err.friendlyMessage || 'Failed to load admin data.', 'error')
    }
  }

  useEffect(() => {
    loadTab(tab)
  }, [tab])

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const fd = new FormData()
    fd.append('file', file)
    try {
      const { data } = await api.post('/admin/upload', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      setProdForm((f) => ({ ...f, imageUrl: data.url }))
      notify('Image uploaded.')
    } catch (err) {
      notify(err.friendlyMessage || 'Upload failed.', 'error')
    }
  }

  const openEditProduct = (p) => {
    setEditingProduct(p)
    setProdForm({
      name: p.name,
      slug: p.slug,
      categoryId: p.categoryId || '',
      tagline: p.tagline || '',
      shortDescription: p.shortDescription || '',
      description: p.description,
      price: p.price,
      compareAtPrice: p.compareAtPrice || '',
      stockQuantity: p.stockQuantity,
      sku: p.sku,
      featured: p.featured,
      active: p.active,
      imageUrl: p.images?.[0]?.imageUrl || '/assets/products/pulse-one/primary.jpg',
    })
  }

  const resetProductForm = () => {
    setEditingProduct(null)
    setProdForm({
      name: '', slug: '', categoryId: categories[0]?.id || '', tagline: '', shortDescription: '',
      description: '', price: '', compareAtPrice: '', stockQuantity: 10, sku: '',
      featured: true, active: true, imageUrl: '/assets/products/pulse-one/primary.jpg',
    })
  }

  const handleSaveProduct = async (e) => {
    e.preventDefault()
    const payload = {
      categoryId: prodForm.categoryId ? Number(prodForm.categoryId) : null,
      name: prodForm.name,
      slug: prodForm.slug,
      tagline: prodForm.tagline,
      shortDescription: prodForm.shortDescription,
      description: prodForm.description,
      price: Number(prodForm.price),
      compareAtPrice: prodForm.compareAtPrice ? Number(prodForm.compareAtPrice) : null,
      stockQuantity: Number(prodForm.stockQuantity),
      sku: prodForm.sku,
      featured: prodForm.featured,
      active: prodForm.active,
      images: [{ imageUrl: prodForm.imageUrl, altText: prodForm.name, isPrimary: true, displayOrder: 0 }],
    }
    try {
      if (editingProduct) {
        await api.put(`/admin/products/${editingProduct.id}`, payload)
        notify('Product updated.')
      } else {
        await api.post('/admin/products', payload)
        notify('Product created.')
      }
      resetProductForm()
      loadTab('products')
    } catch (err) {
      notify(err.friendlyMessage || 'Could not save product.', 'error')
    }
  }

  const handleDeleteProduct = async (id) => {
    try {
      await api.delete(`/admin/products/${id}`)
      notify('Product deleted.')
      loadTab('products')
    } catch (err) {
      notify(err.friendlyMessage || 'Could not delete product.', 'error')
    }
  }

  const handleOrderStatus = async (orderId, status) => {
    try {
      await api.put(`/admin/orders/${orderId}/status`, { status })
      notify(`Order updated to ${status}.`)
      loadTab('orders')
    } catch (err) {
      notify(err.friendlyMessage || 'Could not update order status.', 'error')
    }
  }

  const handleSaveCategory = async (e) => {
    e.preventDefault()
    try {
      await api.post('/admin/categories', catForm)
      setCatForm({ name: '', slug: '', description: '', displayOrder: 0, active: true })
      notify('Category saved.')
      loadTab('catalog')
    } catch (err) {
      notify(err.friendlyMessage || 'Could not save category.', 'error')
    }
  }

  const handleSaveCoupon = async (e) => {
    e.preventDefault()
    try {
      await api.post('/admin/coupons', {
        ...couponForm,
        discountValue: Number(couponForm.discountValue),
        minOrderAmount: Number(couponForm.minOrderAmount || 0),
      })
      setCouponForm({ code: '', description: '', discountType: 'PERCENTAGE', discountValue: '10', minOrderAmount: '0', active: true })
      notify('Coupon saved.')
      loadTab('catalog')
    } catch (err) {
      notify(err.friendlyMessage || 'Could not save coupon.', 'error')
    }
  }

  const handleSaveBanner = async (e) => {
    e.preventDefault()
    try {
      if (bannerForm.id) {
        await api.put(`/admin/banners/${bannerForm.id}`, bannerForm)
      } else {
        await api.post('/admin/banners', bannerForm)
      }
      setBannerForm({ id: null, placement: 'ANNOUNCEMENT', title: '', subtitle: '', ctaLabel: '', ctaLink: '/shop', active: true })
      notify('Banner saved.')
      loadTab('content')
    } catch (err) {
      notify(err.friendlyMessage || 'Could not save banner.', 'error')
    }
  }

  const handleSaveFaq = async (e) => {
    e.preventDefault()
    try {
      await api.post('/admin/faqs', faqForm)
      setFaqForm({ category: 'Orders', question: '', answer: '', displayOrder: 0, active: true })
      notify('FAQ saved.')
      loadTab('content')
    } catch (err) {
      notify(err.friendlyMessage || 'Could not save FAQ.', 'error')
    }
  }

  const handleSavePolicy = async (policy) => {
    try {
      await api.put(`/admin/policies/${policy.slug}`, { title: policy.title, content: policy.content })
      notify(`${policy.title} updated.`)
    } catch (err) {
      notify(err.friendlyMessage || 'Could not update policy.', 'error')
    }
  }

  const handleSaveSettings = async (e) => {
    e.preventDefault()
    try {
      await api.put('/admin/settings', settings)
      notify('Store settings updated.')
    } catch (err) {
      notify(err.friendlyMessage || 'Could not update settings.', 'error')
    }
  }

  const handleLogout = async () => {
    await logout()
    navigate('/')
  }

  return (
    <div className="min-h-dvh bg-ivory text-charcoal flex flex-col lg:flex-row">
      {/* SIDEBAR */}
      <aside className="lg:w-64 bg-obsidian text-ivory shrink-0 flex flex-col justify-between p-6">
        <div className="space-y-8">
          <div className="flex items-center justify-between">
            <Link to="/" aria-label="Return to storefront">
              <PulseWordmark inverted />
            </Link>
            <span className="text-[11px] text-taupe border border-brown/50 px-2 py-0.5">Admin</span>
          </div>

          <nav aria-label="Admin sections" className="space-y-1">
            {TABS.map((t) => {
              const Icon = t.icon
              const active = tab === t.id
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm text-left transition-colors duration-200 ${
                    active ? 'bg-charcoal text-ivory font-medium' : 'text-beige/75 hover:text-ivory'
                  }`}
                >
                  <Icon className="size-4 shrink-0" aria-hidden="true" />
                  <span>{t.label}</span>
                </button>
              )
            })}
          </nav>
        </div>

        <div className="pt-6 border-t border-charcoal space-y-3 text-xs">
          <p className="text-taupe truncate">{user?.email}</p>
          <div className="flex items-center justify-between">
            <Link to="/" className="text-beige hover:text-white underline underline-offset-4">Storefront</Link>
            <button type="button" onClick={handleLogout} className="inline-flex items-center gap-1.5 text-beige hover:text-white">
              <LogOut className="size-3.5" aria-hidden="true" />
              <span>Sign out</span>
            </button>
          </div>
        </div>
      </aside>

      {/* MAIN WORKSPACE */}
      <main className="flex-1 p-6 md:p-10 max-w-6xl">
        {/* OVERVIEW */}
        {tab === 'overview' && dashboard && (
          <div className="space-y-10">
            <h1 className="font-serif text-4xl text-obsidian">Store Overview</h1>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              <div className="bg-surface border border-beige p-5">
                <p className="text-xs text-brown">Total Sales</p>
                <p className="text-2xl font-medium text-obsidian tabular-nums mt-1">{formatPKR(dashboard.totalSales)}</p>
              </div>
              <div className="bg-surface border border-beige p-5">
                <p className="text-xs text-brown">Total Orders</p>
                <p className="text-2xl font-medium text-obsidian tabular-nums mt-1">{dashboard.totalOrders}</p>
              </div>
              <div className="bg-surface border border-beige p-5">
                <p className="text-xs text-brown">Active Products</p>
                <p className="text-2xl font-medium text-obsidian tabular-nums mt-1">{dashboard.totalProducts}</p>
              </div>
              <div className="bg-surface border border-beige p-5">
                <p className="text-xs text-brown">Registered Customers</p>
                <p className="text-2xl font-medium text-obsidian tabular-nums mt-1">{dashboard.totalCustomers}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="bg-surface border border-beige p-6 space-y-4">
                <h2 className="font-serif text-2xl text-obsidian">Low-Stock Products (≤ 5)</h2>
                {dashboard.lowStockProducts.length === 0 ? (
                  <p className="text-sm text-brown">All active products have healthy stock levels.</p>
                ) : (
                  <ul className="divide-y divide-beige text-sm">
                    {dashboard.lowStockProducts.map((p) => (
                      <li key={p.id} className="py-2.5 flex justify-between">
                        <span>{p.name}</span>
                        <span className="tabular-nums font-medium text-brown">{p.stockQuantity} left</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="bg-surface border border-beige p-6 space-y-4">
                <h2 className="font-serif text-2xl text-obsidian">Recent Orders</h2>
                {dashboard.recentOrders.length === 0 ? (
                  <p className="text-sm text-brown">No orders placed yet.</p>
                ) : (
                  <ul className="divide-y divide-beige text-sm">
                    {dashboard.recentOrders.map((o) => (
                      <li key={o.id} className="py-2.5 flex justify-between gap-4">
                        <div>
                          <p className="font-medium text-obsidian tabular-nums">{o.orderNumber}</p>
                          <p className="text-xs text-brown">{o.customerName} · {o.status}</p>
                        </div>
                        <span className="tabular-nums">{formatPKR(o.totalAmount)}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        )}

        {/* PRODUCTS */}
        {tab === 'products' && (
          <div className="space-y-8">
            <div className="flex items-center justify-between">
              <h1 className="font-serif text-4xl text-obsidian">Products</h1>
              <button
                type="button"
                onClick={resetProductForm}
                className="inline-flex items-center gap-2 px-4 py-2 bg-obsidian text-ivory text-sm font-medium"
              >
                <Plus className="size-4" aria-hidden="true" />
                <span>New Product</span>
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="bg-surface border border-beige p-6 space-y-4">
              <h2 className="font-serif text-2xl text-obsidian">
                {editingProduct ? `Edit ${editingProduct.name}` : 'Add Product'}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs text-brown mb-1">Name</label>
                  <input type="text" required value={prodForm.name} onChange={(e) => setProdForm({ ...prodForm, name: e.target.value })} className="w-full bg-ivory border border-taupe/60 px-3 py-2 text-sm" />
                </div>
                <div>
                  <label className="block text-xs text-brown mb-1">Slug</label>
                  <input type="text" required value={prodForm.slug} onChange={(e) => setProdForm({ ...prodForm, slug: e.target.value })} className="w-full bg-ivory border border-taupe/60 px-3 py-2 text-sm" />
                </div>
                <div>
                  <label className="block text-xs text-brown mb-1">SKU</label>
                  <input type="text" required value={prodForm.sku} onChange={(e) => setProdForm({ ...prodForm, sku: e.target.value })} className="w-full bg-ivory border border-taupe/60 px-3 py-2 text-sm" />
                </div>
                <div>
                  <label className="block text-xs text-brown mb-1">Category</label>
                  <select value={prodForm.categoryId} onChange={(e) => setProdForm({ ...prodForm, categoryId: e.target.value })} className="w-full bg-ivory border border-taupe/60 px-3 py-2 text-sm">
                    <option value="">Uncategorized</option>
                    {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-brown mb-1">Price (PKR)</label>
                  <input type="number" required min="0" value={prodForm.price} onChange={(e) => setProdForm({ ...prodForm, price: e.target.value })} className="w-full bg-ivory border border-taupe/60 px-3 py-2 text-sm tabular-nums" />
                </div>
                <div>
                  <label className="block text-xs text-brown mb-1">Stock Quantity</label>
                  <input type="number" required min="0" value={prodForm.stockQuantity} onChange={(e) => setProdForm({ ...prodForm, stockQuantity: e.target.value })} className="w-full bg-ivory border border-taupe/60 px-3 py-2 text-sm tabular-nums" />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-brown mb-1">Tagline</label>
                  <input type="text" value={prodForm.tagline} onChange={(e) => setProdForm({ ...prodForm, tagline: e.target.value })} className="w-full bg-ivory border border-taupe/60 px-3 py-2 text-sm" />
                </div>
                <div>
                  <label className="block text-xs text-brown mb-1">Primary Image URL or Upload</label>
                  <div className="flex gap-2">
                    <input type="text" value={prodForm.imageUrl} onChange={(e) => setProdForm({ ...prodForm, imageUrl: e.target.value })} className="flex-1 bg-ivory border border-taupe/60 px-3 py-2 text-sm" />
                    <label className="inline-flex items-center gap-1.5 px-3 py-2 border border-obsidian text-xs cursor-pointer hover:bg-beige/50">
                      <Upload className="size-3.5" aria-hidden="true" />
                      <span>Upload</span>
                      <input type="file" accept="image/png,image/jpeg,image/webp" onChange={handleImageUpload} className="sr-only" />
                    </label>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs text-brown mb-1">Description</label>
                <textarea rows={3} required value={prodForm.description} onChange={(e) => setProdForm({ ...prodForm, description: e.target.value })} className="w-full bg-ivory border border-taupe/60 px-3 py-2 text-sm" />
              </div>

              <div className="flex flex-wrap items-center gap-6">
                <label className="inline-flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={prodForm.featured} onChange={(e) => setProdForm({ ...prodForm, featured: e.target.checked })} className="accent-obsidian" />
                  <span>Featured</span>
                </label>
                <label className="inline-flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={prodForm.active} onChange={(e) => setProdForm({ ...prodForm, active: e.target.checked })} className="accent-obsidian" />
                  <span>Active</span>
                </label>
                <button type="submit" className="ml-auto px-6 py-2.5 bg-obsidian text-ivory text-sm font-medium">
                  {editingProduct ? 'Save Changes' : 'Create Product'}
                </button>
              </div>
            </form>

            <div className="bg-surface border border-beige overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-beige text-xs text-brown">
                  <tr>
                    <th className="py-3 px-4 font-medium">Product</th>
                    <th className="py-3 px-4 font-medium">Category</th>
                    <th className="py-3 px-4 font-medium">Price</th>
                    <th className="py-3 px-4 font-medium">Stock</th>
                    <th className="py-3 px-4 font-medium">Status</th>
                    <th className="py-3 px-4 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-beige">
                  {products.map((p) => (
                    <tr key={p.id}>
                      <td className="py-3 px-4 font-medium text-obsidian">{p.name}</td>
                      <td className="py-3 px-4 text-brown">{p.categoryName}</td>
                      <td className="py-3 px-4 tabular-nums">{formatPKR(p.price)}</td>
                      <td className="py-3 px-4 tabular-nums">{p.stockQuantity}</td>
                      <td className="py-3 px-4">{p.active ? 'Active' : 'Hidden'}</td>
                      <td className="py-3 px-4 text-right space-x-3">
                        <button type="button" onClick={() => openEditProduct(p)} className="text-xs underline underline-offset-4">Edit</button>
                        <button type="button" onClick={() => handleDeleteProduct(p.id)} aria-label={`Delete ${p.name}`} className="text-brown hover:text-obsidian inline-flex">
                          <Trash2 className="size-4" aria-hidden="true" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ORDERS */}
        {tab === 'orders' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h1 className="font-serif text-4xl text-obsidian">Orders</h1>
              <form
                onSubmit={(e) => { e.preventDefault(); loadTab('orders') }}
                className="flex gap-2"
              >
                <input
                  type="search"
                  value={orderSearch}
                  onChange={(e) => setOrderSearch(e.target.value)}
                  placeholder="Order #, name, email…"
                  className="bg-surface border border-taupe/60 px-3 py-2 text-sm"
                />
                <button type="submit" className="px-4 py-2 bg-obsidian text-ivory text-sm">Search</button>
              </form>
            </div>

            <div className="bg-surface border border-beige overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-beige text-xs text-brown">
                  <tr>
                    <th className="py-3 px-4 font-medium">Order</th>
                    <th className="py-3 px-4 font-medium">Customer</th>
                    <th className="py-3 px-4 font-medium">City</th>
                    <th className="py-3 px-4 font-medium">Payment</th>
                    <th className="py-3 px-4 font-medium">Total</th>
                    <th className="py-3 px-4 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-beige">
                  {orders.map((o) => (
                    <tr key={o.id}>
                      <td className="py-3 px-4">
                        <p className="font-medium text-obsidian tabular-nums">{o.orderNumber}</p>
                        <p className="text-xs text-brown">{formatDate(o.createdAt)}</p>
                      </td>
                      <td className="py-3 px-4">
                        <p>{o.customerName}</p>
                        <p className="text-xs text-brown">{o.customerPhone}</p>
                      </td>
                      <td className="py-3 px-4">{o.city}</td>
                      <td className="py-3 px-4">{o.paymentMethod}</td>
                      <td className="py-3 px-4 tabular-nums font-medium">{formatPKR(o.totalAmount)}</td>
                      <td className="py-3 px-4">
                        <select
                          value={o.status}
                          onChange={(e) => handleOrderStatus(o.id, e.target.value)}
                          className="bg-ivory border border-taupe/60 px-2.5 py-1.5 text-xs"
                        >
                          {['PENDING', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED'].map((s) => (
                            <option key={s} value={s}>{s}</option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* CUSTOMERS */}
        {tab === 'customers' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h1 className="font-serif text-4xl text-obsidian">Customers</h1>
              <form onSubmit={(e) => { e.preventDefault(); loadTab('customers') }} className="flex gap-2">
                <input
                  type="search"
                  value={customerSearch}
                  onChange={(e) => setCustomerSearch(e.target.value)}
                  placeholder="Search name or email…"
                  className="bg-surface border border-taupe/60 px-3 py-2 text-sm"
                />
                <button type="submit" className="px-4 py-2 bg-obsidian text-ivory text-sm">Search</button>
              </form>
            </div>

            <div className="bg-surface border border-beige overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-beige text-xs text-brown">
                  <tr>
                    <th className="py-3 px-4 font-medium">Name</th>
                    <th className="py-3 px-4 font-medium">Email</th>
                    <th className="py-3 px-4 font-medium">Orders</th>
                    <th className="py-3 px-4 font-medium">Total Spent</th>
                    <th className="py-3 px-4 font-medium">Joined</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-beige">
                  {customers.map((c) => (
                    <tr key={c.id}>
                      <td className="py-3 px-4 font-medium text-obsidian">{c.fullName}</td>
                      <td className="py-3 px-4">{c.email}</td>
                      <td className="py-3 px-4 tabular-nums">{c.orderCount}</td>
                      <td className="py-3 px-4 tabular-nums">{formatPKR(c.totalSpent)}</td>
                      <td className="py-3 px-4 text-brown">{formatDate(c.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* CATEGORIES & COUPONS */}
        {tab === 'catalog' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="bg-surface border border-beige p-6 space-y-4">
              <h2 className="font-serif text-2xl text-obsidian">Categories</h2>
              <form onSubmit={handleSaveCategory} className="space-y-3 border-b border-beige pb-4">
                <input type="text" required placeholder="Category name" value={catForm.name} onChange={(e) => setCatForm({ ...catForm, name: e.target.value })} className="w-full bg-ivory border border-taupe/60 px-3 py-2 text-sm" />
                <input type="text" required placeholder="Slug" value={catForm.slug} onChange={(e) => setCatForm({ ...catForm, slug: e.target.value })} className="w-full bg-ivory border border-taupe/60 px-3 py-2 text-sm" />
                <button type="submit" className="px-4 py-2 bg-obsidian text-ivory text-xs font-medium">Add Category</button>
              </form>
              <ul className="divide-y divide-beige text-sm">
                {categories.map((c) => (
                  <li key={c.id} className="py-2 flex justify-between">
                    <span>{c.name} <span className="text-xs text-brown">({c.slug})</span></span>
                    <button type="button" onClick={async () => { await api.delete(`/admin/categories/${c.id}`); loadTab('catalog') }} className="text-xs text-brown hover:text-obsidian">Delete</button>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-surface border border-beige p-6 space-y-4">
              <h2 className="font-serif text-2xl text-obsidian">Coupons</h2>
              <form onSubmit={handleSaveCoupon} className="space-y-3 border-b border-beige pb-4">
                <div className="grid grid-cols-2 gap-2">
                  <input type="text" required placeholder="CODE (e.g. PULSE15)" value={couponForm.code} onChange={(e) => setCouponForm({ ...couponForm, code: e.target.value })} className="bg-ivory border border-taupe/60 px-3 py-2 text-sm uppercase" />
                  <select value={couponForm.discountType} onChange={(e) => setCouponForm({ ...couponForm, discountType: e.target.value })} className="bg-ivory border border-taupe/60 px-3 py-2 text-sm">
                    <option value="PERCENTAGE">Percentage (%)</option>
                    <option value="FIXED">Fixed (PKR)</option>
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <input type="number" required placeholder="Value" value={couponForm.discountValue} onChange={(e) => setCouponForm({ ...couponForm, discountValue: e.target.value })} className="bg-ivory border border-taupe/60 px-3 py-2 text-sm" />
                  <input type="number" placeholder="Min order PKR" value={couponForm.minOrderAmount} onChange={(e) => setCouponForm({ ...couponForm, minOrderAmount: e.target.value })} className="bg-ivory border border-taupe/60 px-3 py-2 text-sm" />
                </div>
                <button type="submit" className="px-4 py-2 bg-obsidian text-ivory text-xs font-medium">Create Coupon</button>
              </form>
              <ul className="divide-y divide-beige text-sm">
                {coupons.map((cp) => (
                  <li key={cp.id} className="py-2 flex justify-between">
                    <span><strong>{cp.code}</strong> · {cp.discountType === 'PERCENTAGE' ? `${cp.discountValue}%` : formatPKR(cp.discountValue)}</span>
                    <button type="button" onClick={async () => { await api.delete(`/admin/coupons/${cp.id}`); loadTab('catalog') }} className="text-xs text-brown hover:text-obsidian">Delete</button>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {/* CONTENT: BANNERS, FAQS, POLICIES */}
        {tab === 'content' && (
          <div className="space-y-8">
            <div className="bg-surface border border-beige p-6 space-y-4">
              <h2 className="font-serif text-2xl text-obsidian">Announcements & Promotional Banners</h2>
              <form onSubmit={handleSaveBanner} className="grid grid-cols-1 sm:grid-cols-2 gap-3 border-b border-beige pb-4">
                <select value={bannerForm.placement} onChange={(e) => setBannerForm({ ...bannerForm, placement: e.target.value })} className="bg-ivory border border-taupe/60 px-3 py-2 text-sm">
                  <option value="ANNOUNCEMENT">Announcement Bar</option>
                  <option value="PROMOTIONAL">Promotional Banner</option>
                </select>
                <input type="text" required placeholder="Headline / Text" value={bannerForm.title} onChange={(e) => setBannerForm({ ...bannerForm, title: e.target.value })} className="bg-ivory border border-taupe/60 px-3 py-2 text-sm" />
                <input type="text" placeholder="Subtitle (optional)" value={bannerForm.subtitle} onChange={(e) => setBannerForm({ ...bannerForm, subtitle: e.target.value })} className="bg-ivory border border-taupe/60 px-3 py-2 text-sm" />
                <div className="flex gap-2">
                  <input type="text" placeholder="CTA Label" value={bannerForm.ctaLabel} onChange={(e) => setBannerForm({ ...bannerForm, ctaLabel: e.target.value })} className="flex-1 bg-ivory border border-taupe/60 px-3 py-2 text-sm" />
                  <button type="submit" className="px-4 py-2 bg-obsidian text-ivory text-xs font-medium">{bannerForm.id ? 'Update' : 'Add'}</button>
                </div>
              </form>
              <ul className="divide-y divide-beige text-sm">
                {banners.map((b) => (
                  <li key={b.id} className="py-2.5 flex justify-between gap-4">
                    <div>
                      <span className="text-xs text-brown mr-2">[{b.placement}]</span>
                      <span>{b.title}</span>
                    </div>
                    <div className="space-x-3 shrink-0">
                      <button type="button" onClick={() => setBannerForm(b)} className="text-xs underline">Edit</button>
                      <button type="button" onClick={async () => { await api.delete(`/admin/banners/${b.id}`); loadTab('content') }} className="text-xs text-brown">Delete</button>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-surface border border-beige p-6 space-y-4">
              <h2 className="font-serif text-2xl text-obsidian">FAQs</h2>
              <form onSubmit={handleSaveFaq} className="space-y-3 border-b border-beige pb-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input type="text" required placeholder="Category" value={faqForm.category} onChange={(e) => setFaqForm({ ...faqForm, category: e.target.value })} className="bg-ivory border border-taupe/60 px-3 py-2 text-sm" />
                  <input type="text" required placeholder="Question" value={faqForm.question} onChange={(e) => setFaqForm({ ...faqForm, question: e.target.value })} className="bg-ivory border border-taupe/60 px-3 py-2 text-sm" />
                </div>
                <textarea rows={2} required placeholder="Answer" value={faqForm.answer} onChange={(e) => setFaqForm({ ...faqForm, answer: e.target.value })} className="w-full bg-ivory border border-taupe/60 px-3 py-2 text-sm" />
                <button type="submit" className="px-4 py-2 bg-obsidian text-ivory text-xs font-medium">Add FAQ</button>
              </form>
              <ul className="divide-y divide-beige text-sm">
                {faqs.map((f) => (
                  <li key={f.id} className="py-2 flex justify-between gap-4">
                    <span><strong>{f.category}:</strong> {f.question}</span>
                    <button type="button" onClick={async () => { await api.delete(`/admin/faqs/${f.id}`); loadTab('content') }} className="text-xs text-brown">Delete</button>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-surface border border-beige p-6 space-y-4">
              <h2 className="font-serif text-2xl text-obsidian">Policies</h2>
              {policies.map((p, idx) => (
                <div key={p.id} className="border border-beige p-4 space-y-2">
                  <p className="text-sm font-medium text-obsidian">{p.title} ({p.slug})</p>
                  <textarea
                    rows={3}
                    value={p.content}
                    onChange={(e) => {
                      const next = [...policies]
                      next[idx] = { ...p, content: e.target.value }
                      setPolicies(next)
                    }}
                    className="w-full bg-ivory border border-taupe/60 px-3 py-2 text-sm"
                  />
                  <button type="button" onClick={() => handleSavePolicy(p)} className="px-4 py-1.5 bg-obsidian text-ivory text-xs">Save Policy</button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* INBOX: MESSAGES, REVIEWS, SUBSCRIBERS */}
        {tab === 'inbox' && (
          <div className="space-y-8">
            <div className="bg-surface border border-beige p-6 space-y-4">
              <h2 className="font-serif text-2xl text-obsidian">Contact Messages</h2>
              {messages.length === 0 ? <p className="text-sm text-brown">No messages yet.</p> : (
                <div className="divide-y divide-beige text-sm">
                  {messages.map((m) => (
                    <div key={m.id} className="py-3 space-y-1">
                      <div className="flex justify-between">
                        <span className="font-medium text-obsidian">{m.subject} — {m.name} ({m.email})</span>
                        <select
                          value={m.status}
                          onChange={async (e) => { await api.put(`/admin/messages/${m.id}/status`, { status: e.target.value }); loadTab('inbox') }}
                          className="bg-ivory border border-taupe/60 px-2 py-1 text-xs"
                        >
                          <option value="NEW">NEW</option>
                          <option value="READ">READ</option>
                          <option value="RESOLVED">RESOLVED</option>
                        </select>
                      </div>
                      <p className="text-charcoal/85">{m.message}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="bg-surface border border-beige p-6 space-y-4">
                <h2 className="font-serif text-2xl text-obsidian">Reviews Moderation</h2>
                <div className="divide-y divide-beige text-sm">
                  {reviews.map((r) => (
                    <div key={r.id} className="py-2.5 flex justify-between gap-3">
                      <div>
                        <p className="font-medium">{r.title} ({r.rating}/5)</p>
                        <p className="text-xs text-brown">{r.authorName} · {r.isDemo ? 'Demo' : 'Customer'}</p>
                      </div>
                      <div className="space-x-2 shrink-0">
                        <button type="button" onClick={async () => { await api.put(`/admin/reviews/${r.id}/approve`, { approved: !r.approved }); loadTab('inbox') }} className="text-xs underline">
                          {r.approved ? 'Hide' : 'Approve'}
                        </button>
                        <button type="button" onClick={async () => { await api.delete(`/admin/reviews/${r.id}`); loadTab('inbox') }} className="text-xs text-brown">Delete</button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-surface border border-beige p-6 space-y-4">
                <h2 className="font-serif text-2xl text-obsidian">Newsletter Subscribers ({subscribers.length})</h2>
                <ul className="divide-y divide-beige text-sm">
                  {subscribers.map((s) => (
                    <li key={s.id} className="py-2 flex justify-between">
                      <span>{s.email}</span>
                      <span className="text-xs text-brown">{formatDate(s.subscribedAt)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* SETTINGS */}
        {tab === 'settings' && (
          <form onSubmit={handleSaveSettings} className="bg-surface border border-beige p-6 space-y-4 max-w-xl">
            <h1 className="font-serif text-3xl text-obsidian">Store Settings</h1>
            {Object.entries(settings).map(([key, val]) => (
              <div key={key}>
                <label className="block text-xs text-brown mb-1">{key}</label>
                <input
                  type="text"
                  value={val}
                  onChange={(e) => setSettings({ ...settings, [key]: e.target.value })}
                  className="w-full bg-ivory border border-taupe/60 px-3.5 py-2 text-sm"
                />
              </div>
            ))}
            <button type="submit" className="px-6 py-2.5 bg-obsidian text-ivory text-sm font-medium">
              Save Settings
            </button>
          </form>
        )}
      </main>
    </div>
  )
}


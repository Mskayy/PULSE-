import { useEffect, useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import StoreLayout from '../layouts/StoreLayout'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import api from '../services/api'
import { formatPKR, formatDate } from '../utils/format'

export default function AccountPage() {
  const { user, logout, refreshUser } = useAuth()
  const { notify } = useToast()
  const navigate = useNavigate()

  const [fullName, setFullName] = useState('')
  const [phone, setPhone] = useState('')
  const [orders, setOrders] = useState([])
  const [addresses, setAddresses] = useState([])
  const [newAddr, setNewAddr] = useState({ label: 'Home', recipientName: '', phone: '', city: '', addressLine: '', isDefault: true })
  const [showAddrForm, setShowAddrForm] = useState(false)

  useEffect(() => {
    if (user) {
      setFullName(user.fullName || '')
      setPhone(user.phone || '')
      api.get('/orders/my-orders').then(({ data }) => setOrders(Array.isArray(data) ? data : [])).catch(() => {})
      api.get('/account/addresses').then(({ data }) => setAddresses(Array.isArray(data) ? data : [])).catch(() => {})
    }
  }, [user])

  const handleProfileSave = async (e) => {
    e.preventDefault()
    try {
      await api.put('/account/profile', { fullName, phone })
      await refreshUser()
      notify('Profile updated.')
    } catch (err) {
      notify(err.friendlyMessage || 'Update failed.', 'error')
    }
  }

  const handleAddAddress = async (e) => {
    e.preventDefault()
    try {
      const { data } = await api.post('/account/addresses', newAddr)
      setAddresses((prev) => [data, ...prev])
      setShowAddrForm(false)
      setNewAddr({ label: 'Home', recipientName: '', phone: '', city: '', addressLine: '', isDefault: false })
      notify('Address saved.')
    } catch (err) {
      notify(err.friendlyMessage || 'Could not save address.', 'error')
    }
  }

  const handleDeleteAddress = async (id) => {
    try {
      await api.delete(`/account/addresses/${id}`)
      setAddresses((prev) => prev.filter((a) => a.id !== id))
      notify('Address removed.')
    } catch (err) {
      notify(err.friendlyMessage || 'Could not remove address.', 'error')
    }
  }

  const handleLogout = async () => {
    await logout()
    notify('Signed out.')
    navigate('/')
  }

  return (
    <StoreLayout>
      <section className="max-w-[1440px] mx-auto px-6 md:px-12 py-12 md:py-16 space-y-12">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-beige pb-6">
          <div>
            <h1 className="font-serif text-4xl md:text-5xl text-obsidian">My Account</h1>
            <p className="text-sm text-brown mt-1">{user?.email}</p>
          </div>
          <div className="flex items-center gap-3">
            {user?.role === 'ADMIN' && (
              <Link to="/admin" className="px-5 py-2.5 bg-obsidian text-ivory text-sm font-medium">
                Admin Dashboard
              </Link>
            )}
            <button
              type="button"
              onClick={handleLogout}
              className="px-5 py-2.5 border border-obsidian text-obsidian text-sm hover:bg-beige/50"
            >
              Sign Out
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* PROFILE & ADDRESSES */}
          <div className="lg:col-span-5 space-y-8">
            <form onSubmit={handleProfileSave} className="bg-surface border border-beige p-6 space-y-4">
              <h2 className="font-serif text-2xl text-obsidian">Personal Information</h2>
              <div>
                <label htmlFor="acc-name" className="block text-xs text-brown mb-1">Full Name</label>
                <input
                  id="acc-name"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full bg-ivory border border-taupe/60 px-3.5 py-2 text-sm"
                />
              </div>
              <div>
                <label htmlFor="acc-phone" className="block text-xs text-brown mb-1">Phone</label>
                <input
                  id="acc-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full bg-ivory border border-taupe/60 px-3.5 py-2 text-sm"
                />
              </div>
              <button type="submit" className="px-5 py-2.5 bg-obsidian text-ivory text-sm font-medium hover:bg-charcoal">
                Save Changes
              </button>
            </form>

            <div className="bg-surface border border-beige p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-2xl text-obsidian">Saved Addresses</h2>
                <button
                  type="button"
                  onClick={() => setShowAddrForm((v) => !v)}
                  className="text-xs text-obsidian underline underline-offset-4"
                >
                  {showAddrForm ? 'Cancel' : 'Add Address'}
                </button>
              </div>

              {showAddrForm && (
                <form onSubmit={handleAddAddress} className="space-y-3 pt-2 border-t border-beige">
                  <input
                    type="text"
                    required
                    placeholder="Label (Home, Studio)"
                    value={newAddr.label}
                    onChange={(e) => setNewAddr({ ...newAddr, label: e.target.value })}
                    className="w-full bg-ivory border border-taupe/60 px-3 py-2 text-sm"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Recipient name"
                    value={newAddr.recipientName}
                    onChange={(e) => setNewAddr({ ...newAddr, recipientName: e.target.value })}
                    className="w-full bg-ivory border border-taupe/60 px-3 py-2 text-sm"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="tel"
                      required
                      placeholder="Phone"
                      value={newAddr.phone}
                      onChange={(e) => setNewAddr({ ...newAddr, phone: e.target.value })}
                      className="w-full bg-ivory border border-taupe/60 px-3 py-2 text-sm"
                    />
                    <input
                      type="text"
                      required
                      placeholder="City"
                      value={newAddr.city}
                      onChange={(e) => setNewAddr({ ...newAddr, city: e.target.value })}
                      className="w-full bg-ivory border border-taupe/60 px-3 py-2 text-sm"
                    />
                  </div>
                  <input
                    type="text"
                    required
                    placeholder="Street address"
                    value={newAddr.addressLine}
                    onChange={(e) => setNewAddr({ ...newAddr, addressLine: e.target.value })}
                    className="w-full bg-ivory border border-taupe/60 px-3 py-2 text-sm"
                  />
                  <button type="submit" className="px-4 py-2 bg-obsidian text-ivory text-xs font-medium">
                    Save Address
                  </button>
                </form>
              )}

              {addresses.length === 0 ? (
                <p className="text-sm text-brown">No saved addresses yet.</p>
              ) : (
                <div className="space-y-3">
                  {addresses.map((a) => (
                    <div key={a.id} className="border border-beige p-3.5 text-sm flex justify-between gap-4">
                      <div>
                        <p className="font-medium text-obsidian">{a.label} · {a.recipientName}</p>
                        <p className="text-xs text-charcoal/80 mt-0.5">{a.addressLine}, {a.city}</p>
                        <p className="text-xs text-brown">{a.phone}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteAddress(a.id)}
                        className="text-xs text-brown hover:text-obsidian self-start"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* ORDER HISTORY */}
          <div className="lg:col-span-7 bg-surface border border-beige p-6 space-y-5">
            <h2 className="font-serif text-2xl text-obsidian">Order History</h2>
            {orders.length === 0 ? (
              <p className="text-sm text-brown">You have not placed any orders yet.</p>
            ) : (
              <div className="divide-y divide-beige border-y border-beige">
                {orders.map((o) => (
                  <div key={o.id} className="py-4 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="text-sm font-medium text-obsidian tabular-nums">{o.orderNumber}</p>
                        <p className="text-xs text-brown">{formatDate(o.createdAt)} · {o.paymentMethod}</p>
                      </div>
                      <div className="text-right">
                        <span className="inline-block text-xs px-2.5 py-1 bg-ivory border border-beige text-obsidian">
                          {o.status}
                        </span>
                        <p className="text-sm font-medium text-obsidian tabular-nums mt-1">{formatPKR(o.totalAmount)}</p>
                      </div>
                    </div>
                    <div className="text-xs text-charcoal/80">
                      {o.items.map((i) => `${i.productName} × ${i.quantity}`).join(', ')}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </StoreLayout>
  )
}


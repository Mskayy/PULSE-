import { useEffect, useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { Search, User, ShoppingBag, Menu, X } from 'lucide-react'
import PulseWordmark from './PulseWordmark'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import api from '../services/api'
import { STATIC_BANNERS } from '../data/staticFallback'

export default function Navbar() {
  const { user } = useAuth()
  const { cart } = useCart()
  const navigate = useNavigate()

  const [announcement, setAnnouncement] = useState(null)
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [mobileOpen, setMobileOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    api.get('/storefront/banners')
      .then(({ data }) => {
        const banners = Array.isArray(data) ? data : STATIC_BANNERS
        const ann = banners.find((b) => b.placement === 'ANNOUNCEMENT' && b.active)
        if (ann) setAnnouncement(ann)
      })
      .catch(() => {
        const ann = STATIC_BANNERS.find((b) => b.placement === 'ANNOUNCEMENT' && b.active)
        if (ann) setAnnouncement(ann)
      })
  }, [])

  const handleSearchSubmit = (e) => {
    e.preventDefault()
    const q = searchTerm.trim()
    setSearchOpen(false)
    setMobileOpen(false)
    navigate(q ? `/shop?search=${encodeURIComponent(q)}` : '/shop')
  }

  const navLinkClass = ({ isActive }) =>
    `relative text-sm transition-colors duration-200 after:absolute after:bottom-[-4px] after:left-0 after:h-[1px] after:w-full after:origin-left after:bg-obsidian after:transition-transform after:duration-200 ${
      isActive
        ? 'text-obsidian font-medium after:scale-x-100'
        : 'text-charcoal hover:text-obsidian after:scale-x-0 hover:after:scale-x-100'
    }`

  return (
    <header
      className={`sticky top-0 z-30 pulse-glass-nav ${
        scrolled ? 'pulse-glass-nav--scrolled' : ''
      }`}
    >
      {announcement && (
        <div className="bg-obsidian text-ivory text-xs py-2 px-4 text-center">
          <span>{announcement.title}</span>
          {announcement.ctaLabel && announcement.ctaLink && (
            <Link to={announcement.ctaLink} className="ml-3 underline underline-offset-4 text-beige hover:text-white">
              {announcement.ctaLabel}
            </Link>
          )}
        </div>
      )}

      <div className="max-w-[1440px] mx-auto px-6 md:px-12 h-16 flex items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="md:hidden p-1.5 text-obsidian"
          >
            {mobileOpen ? <X className="size-5" aria-hidden="true" /> : <Menu className="size-5" aria-hidden="true" />}
          </button>

          <Link to="/" aria-label="PULSE Home" onClick={() => setMobileOpen(false)}>
            <PulseWordmark />
          </Link>
        </div>

        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-8">
          <NavLink to="/" end className={navLinkClass}>Home</NavLink>
          <NavLink to="/shop" className={navLinkClass}>Shop</NavLink>
          <NavLink to="/about" className={navLinkClass}>About</NavLink>
          <NavLink to="/contact" className={navLinkClass}>Contact</NavLink>
        </nav>

        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => setSearchOpen((v) => !v)}
            aria-label="Search headphones"
            className="p-2 text-charcoal hover:text-obsidian transition-colors duration-200"
          >
            <Search className="size-5" aria-hidden="true" />
          </button>

          <Link
            to={user ? (user.role === 'ADMIN' ? '/admin' : '/account') : '/login'}
            aria-label={user ? 'Account' : 'Sign in'}
            className="p-2 text-charcoal hover:text-obsidian transition-colors duration-200 inline-flex items-center gap-1.5"
          >
            <User className="size-5" aria-hidden="true" />
            {user && <span className="hidden lg:inline text-xs text-brown">{user.fullName.split(' ')[0]}</span>}
          </Link>

          <Link
            to="/cart"
            aria-label={`Shopping bag with ${cart.totalItems || 0} items`}
            className="group/cart relative p-2 text-charcoal hover:text-obsidian transition-colors duration-200 inline-flex items-center gap-1.5"
          >
            <ShoppingBag className="size-5 transition-transform duration-200 group-hover/cart:-translate-y-0.5" aria-hidden="true" />
            <span
              key={cart.totalItems || 0}
              className="cart-badge-pop text-xs font-medium tabular-nums bg-beige text-obsidian px-1.5 py-0.5 min-w-[20px] text-center"
            >
              {cart.totalItems || 0}
            </span>
          </Link>
        </div>
      </div>

      {searchOpen && (
        <div className="hero-enter border-t border-beige bg-ivory px-6 md:px-12 py-3">
          <form onSubmit={handleSearchSubmit} className="max-w-2xl mx-auto flex gap-3">
            <label htmlFor="header-search" className="sr-only">Search PULSE headphones</label>
            <input
              id="header-search"
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search PULSE ONE, Studio, Pro…"
              autoFocus
              className="flex-1 bg-surface border border-taupe/60 px-4 py-2 text-sm text-obsidian placeholder:text-taupe"
            />
            <button
              type="submit"
              className="px-5 py-2 bg-obsidian text-ivory text-sm font-medium hover:bg-charcoal transition-colors duration-200"
            >
              Search
            </button>
          </form>
        </div>
      )}

      {mobileOpen && (
        <nav aria-label="Mobile navigation" className="hero-enter md:hidden border-t border-beige bg-ivory px-6 py-5 space-y-3">
          <Link to="/" onClick={() => setMobileOpen(false)} className="block py-1.5 text-base text-obsidian">Home</Link>
          <Link to="/shop" onClick={() => setMobileOpen(false)} className="block py-1.5 text-base text-obsidian">Shop</Link>
          <Link to="/about" onClick={() => setMobileOpen(false)} className="block py-1.5 text-base text-obsidian">About</Link>
          <Link to="/contact" onClick={() => setMobileOpen(false)} className="block py-1.5 text-base text-obsidian">Contact</Link>
          <Link to="/track-order" onClick={() => setMobileOpen(false)} className="block py-1.5 text-base text-brown">Track Order</Link>
        </nav>
      )}
    </header>
  )
}


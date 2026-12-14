import { useState } from 'react'
import { Link } from 'react-router-dom'
import PulseWordmark from './PulseWordmark'
import api from '../services/api'
import { useToast } from '../context/ToastContext'

export default function Footer() {
  const { notify } = useToast()
  const [email, setEmail] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubscribe = async (e) => {
    e.preventDefault()
    if (!email.trim() || submitting) return
    try {
      setSubmitting(true)
      const { data } = await api.post('/newsletter/subscribe', { email: email.trim() })
      notify(data.message)
      if (!data.alreadySubscribed) setEmail('')
    } catch (err) {
      notify(err.friendlyMessage || 'Subscription failed.', 'error')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <footer className="bg-obsidian text-ivory border-t border-charcoal">
      <div className="max-w-[1440px] mx-auto px-6 md:px-12 py-16 grid grid-cols-1 md:grid-cols-12 gap-12">
        <div className="md:col-span-4 space-y-4">
          <PulseWordmark inverted />
          <p className="text-sm text-beige/80 max-w-sm leading-relaxed">
            Quiet-luxury personal audio engineered for clarity, material honesty, and calm everyday listening.
          </p>
          <p className="text-xs text-taupe">Pulse by Mskayy</p>
        </div>

        <div className="md:col-span-2 space-y-3">
          <h3 className="text-sm font-medium text-ivory">Collection</h3>
          <ul className="space-y-2 text-sm text-beige/80">
            <li><Link to="/shop" className="hover:text-white transition-colors duration-200">All Headphones</Link></li>
            <li><Link to="/product/pulse-one" className="hover:text-white transition-colors duration-200">PULSE ONE</Link></li>
            <li><Link to="/product/pulse-studio" className="hover:text-white transition-colors duration-200">PULSE STUDIO</Link></li>
            <li><Link to="/product/pulse-pro" className="hover:text-white transition-colors duration-200">PULSE PRO</Link></li>
          </ul>
        </div>

        <div className="md:col-span-2 space-y-3">
          <h3 className="text-sm font-medium text-ivory">Support</h3>
          <ul className="space-y-2 text-sm text-beige/80">
            <li><Link to="/track-order" className="hover:text-white transition-colors duration-200">Track Order</Link></li>
            <li><Link to="/faq" className="hover:text-white transition-colors duration-200">FAQ</Link></li>
            <li><Link to="/contact" className="hover:text-white transition-colors duration-200">Contact Us</Link></li>
            <li><Link to="/shipping-policy" className="hover:text-white transition-colors duration-200">Shipping Policy</Link></li>
            <li><Link to="/return-policy" className="hover:text-white transition-colors duration-200">Return Policy</Link></li>
          </ul>
        </div>

        <div className="md:col-span-4 space-y-3">
          <h3 className="text-sm font-medium text-ivory">Journal & Releases</h3>
          <p className="text-sm text-beige/80">
            Receive quiet notes on new finishes, restocks, and acoustic releases.
          </p>
          <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-2 pt-1">
            <label htmlFor="footer-newsletter" className="sr-only">Email address</label>
            <input
              id="footer-newsletter"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              className="flex-1 bg-charcoal border border-brown/60 px-3.5 py-2.5 text-sm text-ivory placeholder:text-taupe"
            />
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2.5 bg-ivory text-obsidian text-sm font-medium hover:bg-beige disabled:opacity-50 transition-colors duration-200"
            >
              {submitting ? 'Saving…' : 'Subscribe'}
            </button>
          </form>
        </div>
      </div>

      <div className="border-t border-charcoal">
        <div className="max-w-[1440px] mx-auto px-6 md:px-12 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-taupe">
          <p>© {new Date().getFullYear()} PULSE. Created by Mskayy. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <Link to="/privacy-policy" className="hover:text-ivory transition-colors duration-200">Privacy</Link>
            <Link to="/terms" className="hover:text-ivory transition-colors duration-200">Terms</Link>
          </div>
        </div>
      </div>
    </footer>
  )
}


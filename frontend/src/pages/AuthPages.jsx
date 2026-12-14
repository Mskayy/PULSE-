import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import StoreLayout from '../layouts/StoreLayout'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import api from '../services/api'

export function LoginPage() {
  const { login } = useAuth()
  const { notify } = useToast()
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (loading) return
    try {
      setLoading(true)
      const user = await login(email, password)
      notify(`Welcome back, ${user.fullName}.`)
      navigate(user.role === 'ADMIN' ? '/admin' : '/account')
    } catch (err) {
      notify(err.friendlyMessage || 'Invalid email or password.', 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <StoreLayout>
      <section className="max-w-md mx-auto px-6 py-16">
        <div className="bg-surface border border-beige p-8 space-y-6">
          <div>
            <h1 className="font-serif text-4xl text-obsidian">Sign In</h1>
            <p className="text-sm text-brown mt-1">Access your PULSE orders and saved addresses.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="login-email" className="block text-xs text-brown mb-1">Email</label>
              <input
                id="login-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-ivory border border-taupe/60 px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label htmlFor="login-pass" className="block text-xs text-brown mb-1">Password</label>
              <input
                id="login-pass"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-ivory border border-taupe/60 px-3.5 py-2.5 text-sm"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-obsidian text-ivory text-sm font-medium hover:bg-charcoal disabled:opacity-50"
            >
              {loading ? 'Signing in…' : 'Sign In'}
            </button>
          </form>

          <div className="flex items-center justify-between text-xs text-brown pt-2 border-t border-beige">
            <Link to="/forgot-password" className="hover:text-obsidian underline underline-offset-4">Forgot password?</Link>
            <Link to="/register" className="hover:text-obsidian underline underline-offset-4">Create account</Link>
          </div>
        </div>
      </section>
    </StoreLayout>
  )
}

export function RegisterPage() {
  const { register } = useAuth()
  const { notify } = useToast()
  const navigate = useNavigate()

  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (loading) return
    try {
      setLoading(true)
      await register({ fullName, email, phone, password })
      notify('Account created.')
      navigate('/account')
    } catch (err) {
      notify(err.friendlyMessage || 'Registration failed.', 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <StoreLayout>
      <section className="max-w-md mx-auto px-6 py-16">
        <div className="bg-surface border border-beige p-8 space-y-6">
          <div>
            <h1 className="font-serif text-4xl text-obsidian">Create Account</h1>
            <p className="text-sm text-brown mt-1">Manage deliveries and view your PULSE order history.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="reg-name" className="block text-xs text-brown mb-1">Full Name</label>
              <input
                id="reg-name"
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full bg-ivory border border-taupe/60 px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label htmlFor="reg-email" className="block text-xs text-brown mb-1">Email</label>
              <input
                id="reg-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-ivory border border-taupe/60 px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label htmlFor="reg-phone" className="block text-xs text-brown mb-1">Phone (Optional)</label>
              <input
                id="reg-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full bg-ivory border border-taupe/60 px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label htmlFor="reg-pass" className="block text-xs text-brown mb-1">Password (min 8 characters)</label>
              <input
                id="reg-pass"
                type="password"
                minLength={8}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-ivory border border-taupe/60 px-3.5 py-2.5 text-sm"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-obsidian text-ivory text-sm font-medium hover:bg-charcoal disabled:opacity-50"
            >
              {loading ? 'Creating account…' : 'Create Account'}
            </button>
          </form>

          <p className="text-xs text-brown pt-2 border-t border-beige text-center">
            Already have an account? <Link to="/login" className="text-obsidian underline underline-offset-4">Sign in</Link>
          </p>
        </div>
      </section>
    </StoreLayout>
  )
}

export function ForgotPasswordPage() {
  const { notify } = useToast()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [resetToken, setResetToken] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [step, setStep] = useState('request')
  const [loading, setLoading] = useState(false)

  const handleRequest = async (e) => {
    e.preventDefault()
    try {
      setLoading(true)
      const { data } = await api.post('/auth/forgot-password', { email })
      notify(data.message)
      if (data.resetToken) {
        setResetToken(data.resetToken)
      }
      setStep('reset')
    } catch (err) {
      notify(err.friendlyMessage || 'Request failed.', 'error')
    } finally {
      setLoading(false)
    }
  }

  const handleReset = async (e) => {
    e.preventDefault()
    try {
      setLoading(true)
      const { data } = await api.post('/auth/reset-password', { token: resetToken, newPassword })
      notify(data.message)
      navigate('/login')
    } catch (err) {
      notify(err.friendlyMessage || 'Reset failed.', 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <StoreLayout>
      <section className="max-w-md mx-auto px-6 py-16">
        <div className="bg-surface border border-beige p-8 space-y-6">
          <h1 className="font-serif text-4xl text-obsidian">Reset Password</h1>
          {step === 'request' ? (
            <form onSubmit={handleRequest} className="space-y-4">
              <div>
                <label htmlFor="fp-email" className="block text-xs text-brown mb-1">Account Email</label>
                <input
                  id="fp-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-ivory border border-taupe/60 px-3.5 py-2.5 text-sm"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-obsidian text-ivory text-sm font-medium hover:bg-charcoal disabled:opacity-50"
              >
                {loading ? 'Preparing…' : 'Request Reset Token'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleReset} className="space-y-4">
              <div>
                <label htmlFor="fp-token" className="block text-xs text-brown mb-1">Reset Token</label>
                <input
                  id="fp-token"
                  type="text"
                  required
                  value={resetToken}
                  onChange={(e) => setResetToken(e.target.value)}
                  className="w-full bg-ivory border border-taupe/60 px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label htmlFor="fp-newpass" className="block text-xs text-brown mb-1">New Password</label>
                <input
                  id="fp-newpass"
                  type="password"
                  minLength={8}
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full bg-ivory border border-taupe/60 px-3.5 py-2.5 text-sm"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-obsidian text-ivory text-sm font-medium hover:bg-charcoal disabled:opacity-50"
              >
                {loading ? 'Updating…' : 'Update Password'}
              </button>
            </form>
          )}
        </div>
      </section>
    </StoreLayout>
  )
}


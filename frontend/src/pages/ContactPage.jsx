import { useState } from 'react'
import { Mail, Phone, MapPin } from 'lucide-react'
import StoreLayout from '../layouts/StoreLayout'
import api from '../services/api'
import { useToast } from '../context/ToastContext'

export default function ContactPage() {
  const { notify } = useToast()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [subject, setSubject] = useState('')
  const [message, setMessage] = useState('')
  const [sending, setSending] = useState(false)
  const [sent, setSent] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (sending) return
    try {
      setSending(true)
      const { data } = await api.post('/contact', { name, email, subject, message })
      notify(data.message)
      setSent(true)
      setName('')
      setEmail('')
      setSubject('')
      setMessage('')
    } catch (err) {
      notify(err.friendlyMessage || 'Could not send message.', 'error')
    } finally {
      setSending(false)
    }
  }

  return (
    <StoreLayout>
      <section className="max-w-[1440px] mx-auto px-6 md:px-12 py-12 md:py-20 grid grid-cols-1 lg:grid-cols-12 gap-12">
        <div className="lg:col-span-5 space-y-6">
          <h1 className="font-serif text-4xl md:text-6xl text-obsidian">Contact PULSE</h1>
          <p className="text-base text-charcoal/85 leading-relaxed">
            Questions about sizing, studio acoustics, or an active order? Send us a note and our team will respond promptly.
          </p>

          <div className="space-y-4 pt-4 border-t border-beige text-sm text-charcoal">
            <div className="flex items-center gap-3">
              <Mail className="size-4 text-brown" aria-hidden="true" />
              <span>support@pulseaudio.pk</span>
            </div>
            <div className="flex items-center gap-3">
              <Phone className="size-4 text-brown" aria-hidden="true" />
              <span>+92 300 0000000</span>
            </div>
            <div className="flex items-center gap-3">
              <MapPin className="size-4 text-brown" aria-hidden="true" />
              <span>Lahore · Karachi · Islamabad (Nationwide Delivery)</span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 bg-surface border border-beige p-6 md:p-10">
          {sent ? (
            <div className="space-y-4 py-8">
              <h2 className="font-serif text-3xl text-obsidian">Message Received</h2>
              <p className="text-sm text-charcoal/85">
                Thank you for writing to PULSE. Your inquiry has been logged for our support team.
              </p>
              <button
                type="button"
                onClick={() => setSent(false)}
                className="px-5 py-2.5 border border-obsidian text-obsidian text-sm font-medium hover:bg-beige/50"
              >
                Send another message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="c-name" className="block text-xs text-brown mb-1">Name</label>
                  <input
                    id="c-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-ivory border border-taupe/60 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="c-email" className="block text-xs text-brown mb-1">Email</label>
                  <input
                    id="c-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-ivory border border-taupe/60 px-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="c-subject" className="block text-xs text-brown mb-1">Subject</label>
                <input
                  id="c-subject"
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full bg-ivory border border-taupe/60 px-3.5 py-2.5 text-sm"
                />
              </div>

              <div>
                <label htmlFor="c-msg" className="block text-xs text-brown mb-1">Message</label>
                <textarea
                  id="c-msg"
                  rows={5}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full bg-ivory border border-taupe/60 px-3.5 py-2.5 text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={sending}
                className="px-7 py-3 bg-obsidian text-ivory text-sm font-medium hover:bg-charcoal disabled:opacity-50"
              >
                {sending ? 'Sending…' : 'Send Message'}
              </button>
            </form>
          )}
        </div>
      </section>
    </StoreLayout>
  )
}


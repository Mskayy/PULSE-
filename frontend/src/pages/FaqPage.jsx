import { useEffect, useState } from 'react'
import { ChevronDown } from 'lucide-react'
import StoreLayout from '../layouts/StoreLayout'
import { ErrorState } from '../components/States'
import api from '../services/api'
import { STATIC_FAQS } from '../data/staticFallback'

export default function FaqPage() {
  const [faqs, setFaqs] = useState([])
  const [openId, setOpenId] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const loadFaqs = async () => {
    try {
      setLoading(true)
      setError(null)
      const { data } = await api.get('/storefront/faqs')
      const list = Array.isArray(data) ? data : STATIC_FAQS
      setFaqs(list)
      if (list.length) setOpenId(list[0].id)
    } catch {
      setFaqs(STATIC_FAQS)
      if (STATIC_FAQS.length) setOpenId(STATIC_FAQS[0].id)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadFaqs()
  }, [])

  return (
    <StoreLayout>
      <section className="max-w-3xl mx-auto px-6 py-12 md:py-20">
        <div className="mb-10">
          <h1 className="font-serif text-4xl md:text-5xl text-obsidian">Frequently Asked Questions</h1>
          <p className="text-sm text-brown mt-2">Orders, shipping across Pakistan, payments, and returns.</p>
        </div>

        {loading ? (
          <div className="space-y-3 animate-pulse">
            {[1, 2, 3, 4].map((i) => <div key={i} className="h-16 bg-beige/60" />)}
          </div>
        ) : error ? (
          <ErrorState message={error} onRetry={loadFaqs} />
        ) : (
          <div className="divide-y divide-beige border-y border-beige">
            {faqs.map((faq) => {
              const isOpen = openId === faq.id
              return (
                <div key={faq.id} className="py-5">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenId(isOpen ? null : faq.id)}
                    className="w-full flex items-center justify-between gap-4 text-left"
                  >
                    <div>
                      <span className="text-xs text-brown block mb-1">{faq.category}</span>
                      <span className="font-serif text-xl md:text-2xl text-obsidian">{faq.question}</span>
                    </div>
                    <ChevronDown
                      className={`size-5 text-brown shrink-0 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
                      aria-hidden="true"
                    />
                  </button>
                  {isOpen && (
                    <p className="mt-3 text-sm md:text-base text-charcoal/85 leading-relaxed">
                      {faq.answer}
                    </p>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </section>
    </StoreLayout>
  )
}


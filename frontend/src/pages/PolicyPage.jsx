import { useEffect, useState } from 'react'
import StoreLayout from '../layouts/StoreLayout'
import { ErrorState } from '../components/States'
import api from '../services/api'
import { formatDate } from '../utils/format'
import { STATIC_POLICIES } from '../data/staticFallback'

export default function PolicyPage({ slug }) {
  const [policy, setPolicy] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const loadPolicy = async () => {
    try {
      setLoading(true)
      setError(null)
      const { data } = await api.get(`/storefront/policies/${slug}`)
      setPolicy(data)
    } catch (err) {
      if (STATIC_POLICIES[slug]) {
        setPolicy(STATIC_POLICIES[slug])
      } else {
        setError(err.friendlyMessage || 'Could not load policy.')
      }
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadPolicy()
  }, [slug])

  return (
    <StoreLayout>
      <section className="max-w-3xl mx-auto px-6 py-12 md:py-20">
        {loading ? (
          <div className="space-y-4 animate-pulse">
            <div className="h-10 bg-beige/60 w-1/2" />
            <div className="h-40 bg-beige/60" />
          </div>
        ) : error ? (
          <ErrorState message={error} onRetry={loadPolicy} />
        ) : (
          <article className="space-y-6">
            <div className="border-b border-beige pb-6">
              <h1 className="font-serif text-4xl md:text-5xl text-obsidian">{policy.title}</h1>
              {policy.updatedAt && (
                <p className="text-xs text-brown mt-2">Last updated {formatDate(policy.updatedAt)}</p>
              )}
            </div>
            <div className="text-base text-charcoal/90 leading-relaxed whitespace-pre-line">
              {policy.content}
            </div>
          </article>
        )}
      </section>
    </StoreLayout>
  )
}


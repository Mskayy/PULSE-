import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Star } from 'lucide-react'
import StoreLayout from '../layouts/StoreLayout'
import ProductCard from '../components/ProductCard'
import Reveal from '../components/Reveal'
import { SplitHeadline, ScrollParallax } from '../components/MotionPrimitives'
import { ProductGridSkeleton, ErrorState } from '../components/States'
import api from '../services/api'
import { useToast } from '../context/ToastContext'
import { STATIC_PRODUCTS, STATIC_CATEGORIES, STATIC_BANNERS } from '../data/staticFallback'

const STORY_PILLARS = [
  {
    title: 'Design',
    copy: 'Clean geometric yokes and concealed joints eliminate visual clutter while maintaining structural poise.',
  },
  {
    title: 'Comfort',
    copy: 'Balanced clamping pressure and slow-rebound cushions distribute weight evenly across long listening hours.',
  },
  {
    title: 'Materials',
    copy: 'Anodized aluminum, brushed bronze accents, and supple protein-leather surfaces chosen to age gracefully.',
  },
  {
    title: 'Listening Experience',
    copy: 'Tuned for natural vocal presence and composed low-end depth without listener fatigue.',
  },
]

const NEW_EDITION_SLUGS = new Set([
  'pulse-aura',
  'pulse-nova',
  'pulse-eclipse',
  'pulse-cloud',
  'pulse-obsidian',
  'pulse-spectra',
  'pulse-arctic',
])

const SAMPLE_REVIEWS = [
  {
    id: 'sample-1',
    author: 'Zain M.',
    model: 'PULSE AURA · Midnight Black',
    rating: 5,
    quote: 'The matte Midnight Black finish absorbs desk glare cleanly, and the ANC quiets cabin hum without ear pressure.',
  },
  {
    id: 'sample-2',
    author: 'Hira T.',
    model: 'PULSE NOVA · Titanium Silver',
    rating: 5,
    quote: 'Brushed Titanium Silver feels genuinely precision-milled, and the neutral studio staging makes acoustic mixes effortless.',
  },
  {
    id: 'sample-3',
    author: 'Bilal S.',
    model: 'PULSE ECLIPSE · Deep Burgundy',
    rating: 5,
    quote: 'Deep Burgundy with dark bronze hardware stands out quietly. Warm vocal presence with zero listening fatigue.',
  },
  {
    id: 'sample-4',
    author: 'Mariam N.',
    model: 'PULSE CLOUD · Pearl White',
    rating: 5,
    quote: 'At 218 grams, Pearl White feels practically weightless through three-hour commutes and afternoon calls.',
  },
  {
    id: 'sample-5',
    author: 'Omar F.',
    model: 'PULSE OBSIDIAN · Forest Green',
    rating: 5,
    quote: 'Architectural Forest Green done with restraint. Balanced low-end depth and crisp call clarity.',
  },
  {
    id: 'sample-6',
    author: 'Amina K.',
    model: 'PULSE ONE · Warm Ivory',
    rating: 5,
    quote: 'The warm ivory finish sits quietly on a desk, and the cushions stay comfortable through an entire afternoon.',
  },
]

export default function HomePage() {
  const { notify } = useToast()
  const [products, setProducts] = useState([])
  const [collectionTab, setCollectionTab] = useState('new')
  const [categories, setCategories] = useState([])
  const [promoBanner, setPromoBanner] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [newsletterEmail, setNewsletterEmail] = useState('')
  const [subscribing, setSubscribing] = useState(false)

  const loadHome = async () => {
    try {
      setLoading(true)
      setError(null)
      const [prodRes, bannerRes, catRes] = await Promise.all([
        api.get('/products/featured'),
        api.get('/storefront/banners'),
        api.get('/categories'),
      ])
      setProducts(Array.isArray(prodRes.data) ? prodRes.data : STATIC_PRODUCTS)
      setCategories(Array.isArray(catRes.data) ? catRes.data : STATIC_CATEGORIES)
      const banners = Array.isArray(bannerRes.data) ? bannerRes.data : STATIC_BANNERS
      const promo = banners.find((b) => b.placement === 'PROMOTIONAL' && b.active)
      if (promo) setPromoBanner(promo)
    } catch {
      setProducts(STATIC_PRODUCTS)
      setCategories(STATIC_CATEGORIES)
      const promo = STATIC_BANNERS.find((b) => b.placement === 'PROMOTIONAL' && b.active)
      if (promo) setPromoBanner(promo)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadHome()
  }, [])

  const handleNewsletter = async (e) => {
    e.preventDefault()
    if (!newsletterEmail.trim() || subscribing) return
    try {
      setSubscribing(true)
      const { data } = await api.post('/newsletter/subscribe', { email: newsletterEmail.trim() })
      notify(data.message)
      if (!data.alreadySubscribed) setNewsletterEmail('')
    } catch (err) {
      notify(err.friendlyMessage || 'Could not subscribe.', 'error')
    } finally {
      setSubscribing(false)
    }
  }

  return (
    <StoreLayout>
      {/* PREMIUM 16:9 STUDIO HERO */}
      <section className="relative w-full bg-obsidian text-ivory overflow-hidden -mt-[65px] pt-[65px] md:aspect-[16/9]">
        <div className="relative aspect-[4/3] w-full overflow-hidden md:aspect-auto md:absolute md:inset-0">
          <ScrollParallax speed={0.07} maxOffset={20} className="w-full h-full">
            <img
              src="/assets/images/hero/pulse-hero-studio.jpg"
              alt="PULSE flagship matte obsidian and brushed bronze headphones on a dark slate studio pedestal"
              className="w-full h-full object-cover object-[68%_center] md:object-center"
            />
          </ScrollParallax>
          <div
            className="absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/25 to-transparent md:bg-gradient-to-r md:from-obsidian/90 md:via-obsidian/50 md:to-transparent pointer-events-none"
            aria-hidden="true"
          />
        </div>

        <div className="relative z-10 max-w-[1440px] mx-auto px-6 md:px-12 pb-12 pt-4 md:py-0 md:h-full md:flex md:items-center">
          <div className="max-w-xl space-y-5 md:space-y-6">
            <p className="hero-enter text-xs uppercase tracking-[0.22em] text-taupe font-medium">
              Pulse by Mskayy · Studio Acoustic Series
            </p>
            <SplitHeadline
              text="HEAR BEYOND LIMITS."
              className="font-serif text-4xl sm:text-5xl md:text-6xl lg:text-7xl text-ivory leading-[0.98] tracking-tight"
              delayMs={75}
            />
            <p className="hero-enter-delay-1 text-sm sm:text-base md:text-lg text-beige/90 max-w-md leading-relaxed">
              Experience sound without compromise. Discover headphones designed for the way you listen.
            </p>
            <div className="hero-enter-delay-2 flex flex-wrap items-center gap-4 pt-2">
              <Link
                to="/shop"
                className="group/cta inline-flex items-center gap-2.5 px-7 py-3.5 bg-ivory text-obsidian text-sm font-medium hover:bg-beige hover:-translate-y-[1px] transition-all duration-200"
              >
                <span>Explore Collection</span>
                <ArrowRight className="size-4 transition-transform duration-200 group-hover/cta:translate-x-1" aria-hidden="true" />
              </Link>
              <Link
                to="/about"
                className="px-7 py-3.5 border border-ivory/45 text-ivory text-sm font-medium hover:bg-ivory/10 hover:border-ivory hover:-translate-y-[1px] transition-all duration-200"
              >
                Discover PULSE
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURED COLLECTION & CATEGORIES */}
      <section className="max-w-[1440px] mx-auto px-6 md:px-12 py-16 md:py-24 border-t border-beige">
        <Reveal variant="fade-up">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs uppercase tracking-[0.18em] text-brown mb-2">Signature Lineup</p>
              <h2 className="font-serif text-3xl md:text-5xl text-obsidian">The Collection</h2>
              <p className="text-sm md:text-base text-brown mt-2">
                Twelve considered instruments for daily listening, studio work, travel, quiet focus, and play.
              </p>
            </div>
            <Link
              to="/shop"
              className="group/link inline-flex items-center gap-1.5 text-sm font-medium text-obsidian underline underline-offset-4 hover:text-brown transition-colors duration-200"
            >
              <span>View all {products.length || 12} headphones</span>
              <ArrowRight className="size-3.5 transition-transform duration-200 group-hover/link:translate-x-0.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 mb-10">
            <div className="inline-flex items-center border border-beige bg-surface p-1" role="tablist" aria-label="Collection view">
              {[
                { id: 'new', label: 'New Editions (7)' },
                { id: 'classic', label: 'Signature Classics (5)' },
                { id: 'all', label: `All Models (${products.length || 12})` },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={collectionTab === tab.id}
                  onClick={() => setCollectionTab(tab.id)}
                  className={`px-4 py-1.5 text-xs font-medium transition-colors duration-200 ${
                    collectionTab === tab.id
                      ? 'bg-obsidian text-ivory'
                      : 'text-charcoal hover:text-obsidian'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {Array.isArray(categories) && categories.length > 0 && (
              <div className="flex flex-wrap items-center gap-2" aria-label="Browse by category">
                {categories.map((cat) => (
                  <Link
                    key={cat.id}
                    to={`/shop?category=${encodeURIComponent(cat.slug)}`}
                    className="px-3.5 py-1.5 text-xs font-medium border border-beige bg-surface text-charcoal hover:border-obsidian hover:text-obsidian transition-colors duration-200"
                  >
                    {cat.name}
                  </Link>
                ))}
              </div>
            )}
          </div>
        </Reveal>

        {loading ? (
          <ProductGridSkeleton count={5} />
        ) : error ? (
          <ErrorState message={error} onRetry={loadHome} />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {(Array.isArray(products) ? products : [])
              .filter((p) =>
                collectionTab === 'new'
                  ? NEW_EDITION_SLUGS.has(p.slug)
                  : collectionTab === 'classic'
                  ? !NEW_EDITION_SLUGS.has(p.slug)
                  : true
              )
              .map((product, index) => (
                <Reveal key={product.id} variant="slide-up" delay={Math.min(index, 5) * 65}>
                  <ProductCard product={product} />
                </Reveal>
              ))}
          </div>
        )}
      </section>

      {/* BRAND INTRODUCTION */}
      <section className="bg-beige/50 border-y border-beige">
        <div className="max-w-[1440px] mx-auto px-6 md:px-12 py-16 md:py-24 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <Reveal variant="fade-in" className="lg:col-span-6">
            <div className="group aspect-[4/3] overflow-hidden bg-ivory">
              <img
                src="/assets/images/lifestyle/listening-quiet.jpg"
                alt="PULSE headphones beside a ceramic cup and linen notebook in warm morning light"
                className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                loading="lazy"
              />
            </div>
          </Reveal>
          <Reveal variant="fade-up" delay={100} className="lg:col-span-6 space-y-6 max-w-xl">
            <p className="text-xs uppercase tracking-[0.18em] text-brown">Philosophy</p>
            <h2 className="font-serif text-3xl md:text-5xl text-obsidian leading-tight">
              Quiet luxury for personal audio.
            </h2>
            <p className="text-base text-charcoal/85 leading-relaxed">
              PULSE was conceived around a simple premise: personal audio hardware should feel at home beside fine ceramics, tailored textiles, and quiet architecture rather than competing for attention.
            </p>
            <p className="text-sm text-brown">Pulse by Mskayy</p>
            <div>
              <Link
                to="/about"
                className="inline-block px-6 py-3 border border-obsidian text-obsidian text-sm font-medium hover:bg-obsidian hover:text-ivory hover:-translate-y-[1px] transition-all duration-200"
              >
                Read Our Philosophy
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* PRODUCT STORYTELLING */}
      <section className="max-w-[1440px] mx-auto px-6 md:px-12 py-16 md:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <Reveal variant="fade-up" className="lg:col-span-5 space-y-8">
            <div>
              <p className="text-xs uppercase tracking-[0.18em] text-brown mb-2">Craft & Acoustics</p>
              <h2 className="font-serif text-3xl md:text-5xl text-obsidian leading-tight">
                Built around four quiet disciplines.
              </h2>
            </div>
            <div className="divide-y divide-beige border-y border-beige">
              {STORY_PILLARS.map((pillar) => (
                <div key={pillar.title} className="py-5 transition-colors duration-200 hover:bg-beige/20 px-2 -mx-2">
                  <h3 className="font-serif text-2xl text-obsidian mb-1.5">{pillar.title}</h3>
                  <p className="text-sm text-charcoal/80 leading-relaxed">{pillar.copy}</p>
                </div>
              ))}
            </div>
          </Reveal>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
            <Reveal variant="slide-up" delay={60}>
              <div className="group aspect-[3/4] overflow-hidden bg-beige">
                <img
                  src="/assets/images/brand/craft-closeup.jpg"
                  alt="Close-up of stitched leather ear cushion and engraved PULSE metal yoke"
                  className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                  loading="lazy"
                />
              </div>
            </Reveal>
            <Reveal variant="slide-up" delay={160}>
              <div className="group aspect-[3/4] overflow-hidden bg-beige sm:mt-10">
                <img
                  src="/assets/images/brand/studio-story.jpg"
                  alt="PULSE reference headphones resting on acoustic felt and sandstone"
                  className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                  loading="lazy"
                />
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* PROMOTIONAL BANNER */}
      <section className="max-w-[1440px] mx-auto px-6 md:px-12 pb-16 md:pb-24">
        <Reveal variant="fade-in">
          <div className="group relative overflow-hidden bg-obsidian text-ivory grid grid-cols-1 lg:grid-cols-12">
            <div className="lg:col-span-5 p-8 md:p-14 flex flex-col justify-center space-y-5">
              <p className="text-xs uppercase tracking-[0.18em] text-taupe">Featured Showcase</p>
              <h2 className="font-serif text-3xl md:text-5xl leading-tight">
                {promoBanner?.title || 'The Quiet Luxury Collection'}
              </h2>
              <p className="text-sm md:text-base text-beige/85 leading-relaxed">
                {promoBanner?.subtitle || 'Five considered silhouettes engineered for clarity, comfort, and calm.'}
              </p>
              <div>
                <Link
                  to={promoBanner?.ctaLink || '/shop'}
                  className="inline-flex items-center gap-2 px-6 py-3 bg-ivory text-obsidian text-sm font-medium hover:bg-beige hover:-translate-y-[1px] transition-all duration-200"
                >
                  <span>{promoBanner?.ctaLabel || 'Shop PULSE'}</span>
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
            <div className="lg:col-span-7 aspect-[16/9] lg:aspect-auto overflow-hidden">
              <img
                src="/assets/images/promotional/quiet-luxury-banner.jpg"
                alt="PULSE headphones in warm ivory and deep obsidian on travertine plinths"
                className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                loading="lazy"
              />
            </div>
          </div>
        </Reveal>
      </section>

      {/* CUSTOMER REVIEWS (SAMPLE DEMONSTRATION) */}
      <section className="bg-surface border-y border-beige">
        <div className="max-w-[1440px] mx-auto px-6 md:px-12 py-16 md:py-24">
          <Reveal variant="fade-up">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
              <div>
                <p className="text-xs uppercase tracking-[0.18em] text-brown mb-2">Sample Reviews</p>
                <h2 className="font-serif text-3xl md:text-4xl text-obsidian">Listener Impressions</h2>
                <p className="text-xs text-brown mt-1">
                  Sample demonstration reviews for storefront preview — genuine customer reviews appear on each product page.
                </p>
              </div>
              <Link
                to="/shop"
                className="text-xs font-medium text-obsidian underline underline-offset-4 hover:text-brown transition-colors duration-200"
              >
                Explore all models
              </Link>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {SAMPLE_REVIEWS.map((rev, index) => (
              <Reveal key={rev.id} variant="slide-up" delay={Math.min(index, 5) * 75}>
                <blockquote className="h-full bg-ivory border border-beige p-6 flex flex-col justify-between space-y-6 transition-[transform,border-color,box-shadow] duration-300 hover:-translate-y-0.5 hover:border-taupe/70 hover:shadow-[0_10px_28px_-18px_rgba(23,21,18,0.18)]">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1 text-obsidian" aria-label={`${rev.rating} out of 5 stars`}>
                        {Array.from({ length: rev.rating }).map((_, i) => (
                          <Star key={i} className="size-3.5 fill-obsidian text-obsidian" aria-hidden="true" />
                        ))}
                      </div>
                      <span className="text-[11px] uppercase tracking-wider text-brown">Sample Review</span>
                    </div>
                    <p className="text-sm text-charcoal leading-relaxed">“{rev.quote}”</p>
                  </div>
                  <footer className="pt-4 border-t border-beige flex items-center justify-between gap-3 text-xs">
                    <span className="font-medium text-obsidian">{rev.author}</span>
                    <span className="text-brown truncate">{rev.model}</span>
                  </footer>
                </blockquote>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* NEWSLETTER */}
      <section className="max-w-[1440px] mx-auto px-6 md:px-12 py-16 md:py-24">
        <Reveal variant="fade-up">
          <div className="max-w-2xl mx-auto text-center space-y-5">
            <h2 className="font-serif text-3xl md:text-4xl text-obsidian">Stay in the loop</h2>
            <p className="text-sm md:text-base text-charcoal/80">
              Receive quiet dispatches on restocks, new finishes, and acoustic notes from Pulse by Mskayy.
            </p>
            <form onSubmit={handleNewsletter} className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto pt-2">
              <label htmlFor="home-newsletter" className="sr-only">Email address</label>
              <input
                id="home-newsletter"
                type="email"
                required
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                placeholder="name@example.com"
                className="flex-1 bg-surface border border-taupe/70 px-4 py-3 text-sm text-obsidian placeholder:text-taupe focus:border-obsidian transition-colors duration-200"
              />
              <button
                type="submit"
                disabled={subscribing}
                className="px-6 py-3 bg-obsidian text-ivory text-sm font-medium hover:bg-charcoal hover:-translate-y-[1px] disabled:opacity-50 transition-all duration-200"
              >
                {subscribing ? 'Subscribing…' : 'Subscribe'}
              </button>
            </form>
          </div>
        </Reveal>
      </section>
    </StoreLayout>
  )
}

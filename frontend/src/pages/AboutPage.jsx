import StoreLayout from '../layouts/StoreLayout'

export default function AboutPage() {
  return (
    <StoreLayout>
      <section className="max-w-[1440px] mx-auto px-6 md:px-12 py-12 md:py-20 space-y-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-6">
            <h1 className="font-serif text-4xl md:text-6xl text-obsidian leading-[1.05]">
              Audio shaped by quiet restraint.
            </h1>
            <p className="text-base md:text-lg text-charcoal/85 leading-relaxed max-w-xl">
              PULSE is an independent headphone brand concept built around tactile honesty, warm architectural materials, and composed acoustic tuning.
            </p>
          </div>
          <div className="lg:col-span-6 aspect-[4/3] bg-beige overflow-hidden">
            <img
              src="/assets/images/brand/studio-story.jpg"
              alt="PULSE reference headphones on warm sandstone and acoustic felt"
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 border-y border-beige py-14">
          <div className="space-y-2">
            <h2 className="font-serif text-2xl text-obsidian">Brand Philosophy</h2>
            <p className="text-sm text-charcoal/85 leading-relaxed">
              Technology should recede into the room. Every PULSE silhouette favors matte surfaces, warm neutrals, and zero visual noise.
            </p>
          </div>
          <div className="space-y-2">
            <h2 className="font-serif text-2xl text-obsidian">Design Principles</h2>
            <p className="text-sm text-charcoal/85 leading-relaxed">
              Balanced weight distribution, replaceable ear cushions, and tactile physical controls that remain intuitive without looking.
            </p>
          </div>
          <div className="space-y-2">
            <h2 className="font-serif text-2xl text-obsidian">Product Approach</h2>
            <p className="text-sm text-charcoal/85 leading-relaxed">
              Five focused models—ONE, STUDIO, AIR, PRO, and PLAY—each tuned for a distinct listening environment rather than seasonal clutter.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-5 aspect-[4/5] bg-beige overflow-hidden">
            <img
              src="/assets/images/brand/craft-closeup.jpg"
              alt="Close-up of stitched ear cushion and engraved PULSE metal yoke"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="lg:col-span-7 space-y-5 max-w-xl">
            <h2 className="font-serif text-3xl md:text-5xl text-obsidian">The Mind Behind PULSE</h2>
            <p className="text-base text-charcoal/85 leading-relaxed">
              PULSE is an original brand concept and design study created by Mskayy, bringing together industrial aesthetics, quiet-luxury editorial craft, and full-stack commerce engineering.
            </p>
            <p className="text-sm text-brown">Pulse by Mskayy</p>
          </div>
        </div>
      </section>
    </StoreLayout>
  )
}


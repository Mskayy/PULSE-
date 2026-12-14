package com.pulse.config;

import com.pulse.entity.*;
import com.pulse.repository.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;

@Component
public class DataSeeder implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataSeeder.class);

    private final UserRepository userRepository;
    private final CategoryRepository categoryRepository;
    private final ProductRepository productRepository;
    private final BannerRepository bannerRepository;
    private final FaqRepository faqRepository;
    private final PolicyRepository policyRepository;
    private final StoreSettingRepository storeSettingRepository;
    private final ReviewRepository reviewRepository;
    private final CouponRepository couponRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${pulse.admin.name:Mskayy Admin}")
    private String adminName;

    @Value("${pulse.admin.email:}")
    private String adminEmail;

    @Value("${pulse.admin.password:}")
    private String adminPassword;

    public DataSeeder(
            UserRepository userRepository,
            CategoryRepository categoryRepository,
            ProductRepository productRepository,
            BannerRepository bannerRepository,
            FaqRepository faqRepository,
            PolicyRepository policyRepository,
            StoreSettingRepository storeSettingRepository,
            ReviewRepository reviewRepository,
            CouponRepository couponRepository,
            PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.categoryRepository = categoryRepository;
        this.productRepository = productRepository;
        this.bannerRepository = bannerRepository;
        this.faqRepository = faqRepository;
        this.policyRepository = policyRepository;
        this.storeSettingRepository = storeSettingRepository;
        this.reviewRepository = reviewRepository;
        this.couponRepository = couponRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public void run(String... args) {
        bootstrapAdmin();
        seedCategoriesAndProducts();
        seedStorefrontContent();
    }

    private void bootstrapAdmin() {
        if (!userRepository.existsByRole(User.Role.ADMIN)) {
            if (adminEmail != null && !adminEmail.isBlank() && adminPassword != null && !adminPassword.isBlank()) {
                User admin = new User();
                admin.setFullName(adminName);
                admin.setEmail(adminEmail.trim().toLowerCase());
                admin.setPasswordHash(passwordEncoder.encode(adminPassword));
                admin.setRole(User.Role.ADMIN);
                admin.setActive(true);
                userRepository.save(admin);
                log.info("Bootstrapped initial ADMIN account: {}", admin.getEmail());
            } else {
                log.warn("No ADMIN user exists and PULSE_ADMIN_EMAIL / PULSE_ADMIN_PASSWORD are not configured.");
            }
        }
    }

    private void seedCategoriesAndProducts() {
        Category wireless = saveCat("Wireless Over-Ear", "wireless-over-ear", "Everyday wireless headphones crafted for clarity and comfort.", 1);
        Category studio = saveCat("Studio", "studio", "Precision-tuned headphones for music listening and studio-inspired sessions.", 2);
        Category air = saveCat("Lightweight Wireless", "lightweight-wireless", "Slim, travel-ready headphones designed for effortless daily wear.", 3);
        Category anc = saveCat("Noise-Cancelling", "noise-cancelling", "Flagship acoustic isolation with refined metallic accents.", 4);
        Category gaming = saveCat("Gaming", "gaming", "Restrained luxury gaming audio with integrated microphone.", 5);

        Product one = productRepository.findBySlug("pulse-one").orElseGet(() -> createProduct(
                wireless, "PULSE ONE", "pulse-one", "Everyday acoustic calm.",
                "Minimal wireless over-ear headphones with soft leather-style cushions and a clean matte finish.",
                "PULSE ONE distills daily listening down to essentials: balanced acoustic tuning, supple ear cushions, and an understated silhouette finished with a subtle PULSE earcup mark.",
                new BigDecimal("24500.00"), new BigDecimal("27500.00"), 25, "PLS-ONE-001", true,
                "/assets/products/pulse-one/primary.jpg", "PULSE ONE Wireless Over-Ear Headphones",
                List.of(
                        new String[]{"Warm Ivory", "#F4F0E8", "IVR", "12"},
                        new String[]{"Deep Obsidian", "#171512", "OBS", "13"}
                ),
                List.of(
                        new String[]{"Driver Architecture", "40mm custom dynamic acoustic driver"},
                        new String[]{"Connectivity", "Wireless Bluetooth & 3.5mm wired option"},
                        new String[]{"Cushioning", "Soft protein-leather memory foam"},
                        new String[]{"Charging", "USB-C fast charge"}
                )
        ));

        Product studioProd = productRepository.findBySlug("pulse-studio").orElseGet(() -> createProduct(
                studio, "PULSE STUDIO", "pulse-studio", "Honest detail for long sessions.",
                "Studio-inspired over-ear headphones with articulated earcups and a padded headband.",
                "Built for focused listening and creative work, PULSE STUDIO pairs a dark anodized chassis with cushioned headband support and detailed acoustic separation.",
                new BigDecimal("36000.00"), null, 18, "PLS-STD-002", true,
                "/assets/products/pulse-studio/primary.jpg", "PULSE STUDIO Reference Over-Ear Headphones",
                List.<String[]>of(new String[]{"Charcoal Matte", "#39332D", "CHR", "18"}),
                List.of(
                        new String[]{"Chassis", "Anodized aluminum yokes with stitched headband"},
                        new String[]{"Acoustic Profile", "Neutral studio-inspired tuning"},
                        new String[]{"Cabling", "Detachable braided studio cable included"},
                        new String[]{"Fit", "Articulated over-ear circumaural seal"}
                )
        ));

        Product airProd = productRepository.findBySlug("pulse-air").orElseGet(() -> createProduct(
                air, "PULSE AIR", "pulse-air", "Featherweight daily companion.",
                "Slim, lightweight wireless headphones with minimal tactile controls for commute and travel.",
                "PULSE AIR reduces bulk without compromising poise. Designed for effortless all-day wear, it folds cleanly into carry luggage and keeps controls intuitive.",
                new BigDecimal("21500.00"), null, 30, "PLS-AIR-003", true,
                "/assets/products/pulse-air/primary.jpg", "PULSE AIR Lightweight Wireless Headphones",
                List.of(
                        new String[]{"Soft Beige", "#E5D9C9", "BGE", "15"},
                        new String[]{"Muted Taupe", "#B8A48E", "TPE", "15"}
                ),
                List.of(
                        new String[]{"Profile", "Slim, foldable travel silhouette"},
                        new String[]{"Controls", "Minimal tactile earcup buttons"},
                        new String[]{"Connectivity", "Wireless multipoint pairing"},
                        new String[]{"Carry", "Includes soft woven travel pouch"}
                )
        ));

        Product proProd = productRepository.findBySlug("pulse-pro").orElseGet(() -> createProduct(
                anc, "PULSE PRO", "pulse-pro", "Quiet luxury, engineered.",
                "Flagship active noise-cancelling over-ear headphones with brushed metal details.",
                "PULSE PRO represents the flagship expression of Pulse by Mskayy. Brushed metal yokes, deep memory-foam ear cushions, and adaptive quietness let the music breathe.",
                new BigDecimal("48500.00"), new BigDecimal("52000.00"), 12, "PLS-PRO-004", true,
                "/assets/products/pulse-pro/primary.jpg", "PULSE PRO Noise-Cancelling Headphones",
                List.of(
                        new String[]{"Brushed Bronze", "#82705D", "BRZ", "6"},
                        new String[]{"Deep Obsidian", "#171512", "OBS", "6"}
                ),
                List.of(
                        new String[]{"Isolation", "Hybrid active noise cancellation & ambient mode"},
                        new String[]{"Materials", "Brushed metal yokes & lambskin-feel cushions"},
                        new String[]{"Finish", "Engraved PULSE acoustic grille plate"},
                        new String[]{"Charging", "USB-C"}
                )
        ));

        Product playProd = productRepository.findBySlug("pulse-play").orElseGet(() -> createProduct(
                gaming, "PULSE PLAY", "pulse-play", "Restrained precision for play.",
                "Clean over-ear gaming headphones with integrated microphone and zero visual clutter.",
                "PULSE PLAY brings quiet luxury to interactive audio. With plush breathable cushions, an integrated low-profile microphone, and zero aggressive graphics, it moves seamlessly from desk to living room.",
                new BigDecimal("28900.00"), null, 20, "PLS-PLY-005", true,
                "/assets/products/pulse-play/primary.jpg", "PULSE PLAY Gaming Headphones",
                List.<String[]>of(new String[]{"Charcoal Slate", "#39332D", "SLT", "20"}),
                List.of(
                        new String[]{"Microphone", "Integrated retractable clear-voice boom mic"},
                        new String[]{"Cushions", "Breathable fabric-leather hybrid padding"},
                        new String[]{"Aesthetic", "Zero RGB lighting, matte charcoal finish"},
                        new String[]{"Compatibility", "PC, console, and mobile 3.5mm / USB-C"}
                )
        ));

        // 5 NEW SIGNATURE PULSE MODELS
        Product aura = productRepository.findBySlug("pulse-aura").orElseGet(() -> createProduct(
                anc, "PULSE AURA", "pulse-aura", "Pure silence in midnight matte.",
                "Minimalist premium over-ear ANC headphones in Midnight Black with satin metal yokes.",
                "PULSE AURA pairs adaptive hybrid noise cancellation with a monolithic Midnight Black finish. Soft-touch earcups and a sculpted acoustic chamber deliver deep, uncolored clarity.",
                new BigDecimal("39500.00"), new BigDecimal("43000.00"), 22, "PLS-AUR-006", true,
                "/assets/products/pulse-aura/primary.jpg", "PULSE AURA Midnight Black Over-Ear Headphones",
                List.of(
                        new String[]{"Midnight Black", "#16161A", "MBK", "14"},
                        new String[]{"Satin Slate", "#2E3036", "SSL", "8"}
                ),
                List.of(
                        new String[]{"Isolation", "Adaptive hybrid active noise cancellation"},
                        new String[]{"Driver Architecture", "42mm titanium-coated dynamic driver"},
                        new String[]{"Battery Life", "Up to 45 hours ANC on / 60 hours off"},
                        new String[]{"Finish", "Matte midnight-black anodized chassis"}
                )
        ));

        Product nova = productRepository.findBySlug("pulse-nova").orElseGet(() -> createProduct(
                studio, "PULSE NOVA", "pulse-nova", "Precision-milled metallic poise.",
                "Modern metallic luxury headphones in brushed Titanium Silver with reference acoustic tuning.",
                "Crafted from CNC-machined Titanium Silver aluminum, PULSE NOVA brings studio-grade transparency and effortless clamping balance to critical listening and daily work.",
                new BigDecimal("44000.00"), null, 16, "PLS-NOV-007", true,
                "/assets/products/pulse-nova/primary.jpg", "PULSE NOVA Titanium Silver Luxury Headphones",
                List.of(
                        new String[]{"Titanium Silver", "#C8CDD3", "TSV", "10"},
                        new String[]{"Brushed Pewter", "#8E949B", "BPW", "6"}
                ),
                List.of(
                        new String[]{"Chassis", "CNC-machined titanium-silver aluminum yokes"},
                        new String[]{"Acoustic Profile", "Reference-grade neutral studio staging"},
                        new String[]{"Connectivity", "USB-C lossless DAC, 3.5mm & Bluetooth 5.4"},
                        new String[]{"Cushioning", "Perforated acoustic lambskin-feel earpads"}
                )
        ));

        Product eclipse = productRepository.findBySlug("pulse-eclipse").orElseGet(() -> createProduct(
                wireless, "PULSE ECLIPSE", "pulse-eclipse", "Warmth sculpted in deep burgundy.",
                "Statement wireless over-ear headphones in Deep Burgundy leather and dark bronze hardware.",
                "PULSE ECLIPSE blends rich Deep Burgundy protein leather with warm dark-bronze accents for listeners who want expressive character without sacrificing quiet-luxury restraint.",
                new BigDecimal("34500.00"), new BigDecimal("38000.00"), 19, "PLS-ECL-008", true,
                "/assets/products/pulse-eclipse/primary.jpg", "PULSE ECLIPSE Deep Burgundy Headphones",
                List.of(
                        new String[]{"Deep Burgundy", "#5A1E28", "DBG", "12"},
                        new String[]{"Dark Bronze", "#5C4938", "DBZ", "7"}
                ),
                List.of(
                        new String[]{"Tuning", "Warm editorial tonal balance with rich midrange"},
                        new String[]{"Materials", "Deep burgundy protein leather & bronze yokes"},
                        new String[]{"Battery Life", "Up to 40 hours continuous wireless playback"},
                        new String[]{"Charging", "USB-C rapid charge (10 min = 5 hours)"}
                )
        ));

        Product cloud = productRepository.findBySlug("pulse-cloud").orElseGet(() -> createProduct(
                air, "PULSE CLOUD", "pulse-cloud", "Weightless clarity in pearl white.",
                "Clean, minimalist Pearl White wireless headphones engineered for effortless all-day wear.",
                "At just 218 grams, PULSE CLOUD pairs a calm Pearl White silhouette with featherweight memory-foam cushions and multipoint wireless switching for travel and studio commutes.",
                new BigDecimal("26500.00"), null, 28, "PLS-CLD-009", true,
                "/assets/products/pulse-cloud/primary.jpg", "PULSE CLOUD Pearl White Minimalist Headphones",
                List.of(
                        new String[]{"Pearl White", "#F5F3EE", "PWH", "18"},
                        new String[]{"Soft Sand", "#E5D9C9", "SND", "10"}
                ),
                List.of(
                        new String[]{"Weight", "218g ultra-lightweight articulated frame"},
                        new String[]{"Finish", "Matte pearl-white shell with champagne trim"},
                        new String[]{"Connectivity", "Dual-device Bluetooth multipoint"},
                        new String[]{"Portability", "Flat-folding hinges with linen travel case"}
                )
        ));

        Product obsidian = productRepository.findBySlug("pulse-obsidian").orElseGet(() -> createProduct(
                wireless, "PULSE OBSIDIAN", "pulse-obsidian", "Architectural calm in forest green.",
                "Sophisticated Forest Green luxury headphones with bio-cellulose drivers and gunmetal accents.",
                "Finished in deep Forest Green with subtle gunmetal hardware, PULSE OBSIDIAN delivers organic vocal warmth, dual beamforming microphones, and enduring everyday poise.",
                new BigDecimal("37500.00"), new BigDecimal("41000.00"), 15, "PLS-OBS-010", true,
                "/assets/products/pulse-obsidian/primary.jpg", "PULSE OBSIDIAN Forest Green Luxury Headphones",
                List.of(
                        new String[]{"Forest Green", "#22382C", "FGR", "10"},
                        new String[]{"Charcoal Bronze", "#39332D", "CBZ", "5"}
                ),
                List.of(
                        new String[]{"Aesthetic", "Deep forest-green leather with gunmetal hardware"},
                        new String[]{"Driver Architecture", "40mm bio-cellulose acoustic diaphragm"},
                        new String[]{"Microphones", "Dual beamforming mics for clear voice calls"},
                        new String[]{"Connectivity", "Bluetooth 5.4 & 3.5mm passive listening mode"}
                )
        ));

        Product spectra = productRepository.findBySlug("pulse-spectra").orElseGet(() -> createProduct(
                anc, "PULSE SPECTRA", "pulse-spectra", "Warm metallic poise in champagne gold.",
                "Premium over-ear headphones in Matte Champagne Gold with sculpted metallic accents.",
                "PULSE SPECTRA pairs sophisticated Matte Champagne Gold anodized yokes with plush acoustic cushions for immersive listening and everyday elegance.",
                new BigDecimal("46000.00"), new BigDecimal("49500.00"), 14, "PLS-SPC-011", true,
                "/assets/products/pulse-spectra/primary.jpg", "PULSE SPECTRA Matte Champagne Gold Headphones",
                List.of(
                        new String[]{"Matte Champagne Gold", "#C9B28C", "MCG", "9"},
                        new String[]{"Warm Pewter", "#9A8E7D", "WPW", "5"}
                ),
                List.of(
                        new String[]{"Finish", "Matte Champagne Gold brushed aluminum hardware"},
                        new String[]{"Isolation", "Hybrid active noise cancellation & transparency"},
                        new String[]{"Driver Architecture", "42mm beryllium-coated dynamic driver"},
                        new String[]{"Battery Life", "Up to 44 hours wireless playback"}
                )
        ));

        Product arctic = productRepository.findBySlug("pulse-arctic").orElseGet(() -> createProduct(
                air, "PULSE ARCTIC", "pulse-arctic", "Cool minimalism in ice blue.",
                "Minimalist wireless over-ear headphones in soft Ice Blue with refined metallic details.",
                "Designed for effortless everyday versatility, PULSE ARCTIC pairs a calm Ice Blue silhouette with lightweight memory-foam cushions and crisp wireless clarity.",
                new BigDecimal("29500.00"), null, 24, "PLS-ARC-012", true,
                "/assets/products/pulse-arctic/primary.jpg", "PULSE ARCTIC Ice Blue Minimalist Headphones",
                List.of(
                        new String[]{"Ice Blue", "#BFD6E2", "ICB", "16"},
                        new String[]{"Frosted Silver", "#D8E0E5", "FSV", "8"}
                ),
                List.of(
                        new String[]{"Colorway", "Soft Ice Blue matte shell with satin metal trim"},
                        new String[]{"Weight", "225g balanced lightweight headband"},
                        new String[]{"Connectivity", "Bluetooth 5.4 multipoint & USB-C audio"},
                        new String[]{"Battery Life", "Up to 38 hours continuous listening"}
                )
        ));

        // Sample / Demo reviews (2 unique product-specific sample reviews per product, isDemo = true)
        ensureTwoSampleReviews(one,
                "Amina K.", 5, "Understated and remarkably comfortable",
                "Sample review: The matte warm ivory finish feels calm on a desk and the cushions stay comfortable through long work afternoons.", 18,
                "Saad R.", 5, "Clean silhouette",
                "Sample review: Appreciated the lack of flashy logos — just a subtle PULSE mark and balanced everyday sound.", 11);

        ensureTwoSampleReviews(studioProd,
                "Hamza M.", 5, "Honest midrange for editing",
                "Sample review: The articulated earcups and padded headband sit comfortably through four-hour mixing and dialogue edits.", 22,
                "Nadia W.", 4, "Braided cable and sturdy yokes",
                "Sample review: Anodized chassis feels built for studio desks, with clear stereo separation on acoustic recordings.", 9);

        ensureTwoSampleReviews(airProd,
                "Tariq J.", 5, "Packs flat without effort",
                "Sample review: Slim folding hinges slip straight into a carry-on and the soft beige finish stays understated on flights.", 25,
                "Sana L.", 4, "Intuitive tactile buttons",
                "Sample review: Multipoint switching between laptop and phone is seamless and the featherweight clamp never pinches.", 14);

        ensureTwoSampleReviews(proProd,
                "Kamran D.", 5, "Flagship quietness",
                "Sample review: Brushed bronze yokes look refined in person and the hybrid ANC silences office chatter effortlessly.", 19,
                "Farah Q.", 5, "Deep memory-foam seal",
                "Sample review: Lambskin-feel cushions create a gentle seal that lets subtle acoustic details breathe at low volume.", 7);

        ensureTwoSampleReviews(playProd,
                "Usman Z.", 5, "Zero RGB clutter",
                "Sample review: Finally a gaming headset in charcoal slate that looks architectural on a desk and sounds crisp in voice chat.", 21,
                "Rania B.", 4, "Breathable cushions for long sessions",
                "Sample review: Hybrid fabric-leather pads stay cool during evening co-op matches and the retractable mic tucks away cleanly.", 10);

        ensureTwoSampleReviews(aura,
                "Zain M.", 5, "Plush cushions for long sessions",
                "Sample review: Slow-rebound ear cushions stay comfortable through multi-hour listening sessions without any ear fatigue.", 16,
                "Ayesha H.", 5, "Midnight clarity & minimalist form",
                "Sample review: Clean Midnight Black chassis with crisp vocal clarity and calm ANC isolation.", 6);

        ensureTwoSampleReviews(nova,
                "Hira T.", 5, "Precision-milled Titanium Silver",
                "Sample review: The CNC-machined Titanium Silver yokes feel remarkably solid and look like a precision instrument.", 20,
                "Daniyal P.", 4, "Effortless daily studio usability",
                "Sample review: Neutral acoustic staging works equally well for mastering checks and relaxed evening playlists.", 8);

        ensureTwoSampleReviews(eclipse,
                "Bilal S.", 5, "Distinctive Deep Burgundy tone",
                "Sample review: The Deep Burgundy leather paired with dark bronze hardware makes a quiet, editorial statement.", 17,
                "Mahira C.", 5, "Warmth and all-day comfort",
                "Sample review: Supple cushions and warm midrange tuning make long vocal and jazz sessions genuinely relaxing.", 5);

        ensureTwoSampleReviews(cloud,
                "Mariam N.", 5, "Serene Pearl White aesthetics",
                "Sample review: Clean Pearl White finish looks gallery-ready on a workspace without drawing loud attention.", 23,
                "Hassan V.", 4, "Weightless everyday listening",
                "Sample review: At 218 grams, these disappear on your head during morning commutes and back-to-back calls.", 12);

        ensureTwoSampleReviews(obsidian,
                "Omar F.", 5, "Rich Forest Green finish",
                "Sample review: The matte Forest Green colorway with gunmetal accents feels architectural and refreshingly distinct.", 15,
                "Sadia G.", 5, "Balanced poise and comfort",
                "Sample review: Gentle clamping force and clear beamforming mics make them dependable from morning meetings to night listening.", 4);

        ensureTwoSampleReviews(spectra,
                "Yusuf A.", 5, "Refined Champagne Gold accents",
                "Sample review: Matte Champagne Gold hardware catches soft room light subtly without ever looking flashy.", 13,
                "Mehreen I.", 5, "Immersive, composed soundstage",
                "Sample review: Spacious high-frequency detail and deep, controlled bass make orchestral and acoustic tracks shine.", 3);

        ensureTwoSampleReviews(arctic,
                "Kiran E.", 5, "Calm Ice Blue minimalism",
                "Sample review: The soft Ice Blue finish and satin metallic trim give these a crisp, modern gallery aesthetic.", 11,
                "Fawad Y.", 4, "Easy comfort for daily use",
                "Sample review: Lightweight headband and smooth multipoint Bluetooth make switching between desk and travel effortless.", 2);
    }

    private Category saveCat(String name, String slug, String desc, int order) {
        return categoryRepository.findBySlug(slug).orElseGet(() -> {
            Category c = new Category();
            c.setName(name);
            c.setSlug(slug);
            c.setDescription(desc);
            c.setDisplayOrder(order);
            c.setActive(true);
            return categoryRepository.save(c);
        });
    }

    private Product createProduct(
            Category category, String name, String slug, String tagline, String shortDesc, String desc,
            BigDecimal price, BigDecimal compareAtPrice, int stock, String sku, boolean featured,
            String imageUrl, String altText, List<String[]> variants, List<String[]> specs) {

        Product p = new Product();
        p.setCategory(category);
        p.setName(name);
        p.setSlug(slug);
        p.setTagline(tagline);
        p.setShortDescription(shortDesc);
        p.setDescription(desc);
        p.setPrice(price);
        p.setCompareAtPrice(compareAtPrice);
        p.setStockQuantity(stock);
        p.setSku(sku);
        p.setFeatured(featured);
        p.setActive(true);

        ProductImage img = new ProductImage();
        img.setProduct(p);
        img.setImageUrl(imageUrl);
        img.setAltText(altText);
        img.setPrimary(true);
        img.setDisplayOrder(0);
        p.getImages().add(img);

        for (String[] v : variants) {
            ProductVariant pv = new ProductVariant();
            pv.setProduct(p);
            pv.setName(v[0]);
            pv.setColorHex(v[1]);
            pv.setSkuSuffix(v[2]);
            pv.setPriceDelta(BigDecimal.ZERO);
            pv.setStockQuantity(Integer.parseInt(v[3]));
            pv.setActive(true);
            p.getVariants().add(pv);
        }

        int i = 0;
        for (String[] s : specs) {
            ProductSpec ps = new ProductSpec();
            ps.setProduct(p);
            ps.setSpecLabel(s[0]);
            ps.setSpecValue(s[1]);
            ps.setDisplayOrder(i++);
            p.getSpecs().add(ps);
        }

        return productRepository.save(p);
    }

    private void ensureTwoSampleReviews(
            Product product,
            String author1, int rating1, String title1, String comment1, int daysAgo1,
            String author2, int rating2, String title2, String comment2, int daysAgo2) {
        List<Review> existing = reviewRepository.findByProductIdAndApprovedTrueOrderByCreatedAtDesc(product.getId());
        if (existing.size() >= 2) {
            return;
        }
        if (existing.stream().noneMatch(r -> r.getAuthorName().equals(author1))) {
            saveDemoReview(product, author1, rating1, title1, comment1, daysAgo1);
        }
        if (existing.stream().noneMatch(r -> r.getAuthorName().equals(author2))) {
            saveDemoReview(product, author2, rating2, title2, comment2, daysAgo2);
        }
    }

    private void saveDemoReview(Product product, String author, int rating, String title, String comment, int daysAgo) {
        Review r = new Review();
        r.setProduct(product);
        r.setAuthorName(author);
        r.setRating(rating);
        r.setTitle(title);
        r.setComment(comment);
        r.setDemo(true);
        r.setApproved(true);
        r.setCreatedAt(Instant.now().minus(daysAgo, ChronoUnit.DAYS));
        reviewRepository.save(r);
    }

    private void seedStorefrontContent() {
        if (bannerRepository.count() == 0) {
            Banner ann = new Banner();
            ann.setPlacement(Banner.Placement.ANNOUNCEMENT);
            ann.setTitle("Complimentary nationwide delivery across Pakistan on orders above Rs. 20,000");
            ann.setCtaLabel("Explore Collection");
            ann.setCtaLink("/shop");
            ann.setActive(true);
            bannerRepository.save(ann);

            Banner promo = new Banner();
            promo.setPlacement(Banner.Placement.PROMOTIONAL);
            promo.setTitle("The Quiet Luxury Collection");
            promo.setSubtitle("Five considered silhouettes engineered for clarity, comfort, and calm.");
            promo.setCtaLabel("Shop PULSE");
            promo.setCtaLink("/shop");
            promo.setActive(true);
            bannerRepository.save(promo);
        }

        if (faqRepository.count() == 0) {
            saveFaq("Orders", "How do I place an order on PULSE?", "Select your preferred PULSE model, choose a finish if applicable, add it to your bag, and complete checkout with Cash on Delivery.", 1);
            saveFaq("Shipping", "Where does PULSE deliver and how long does it take?", "We deliver nationwide across Pakistan. Standard dispatch takes 2 to 4 business days in major cities and 4 to 6 business days elsewhere.", 2);
            saveFaq("Payments", "Which payment methods are supported?", "Cash on Delivery (COD) is active for all orders. JazzCash and Easypaisa options are displayed as integration-ready.", 3);
            saveFaq("Returns", "What is your return policy?", "Unopened or defective items may be returned within 7 days of delivery in original packaging.", 4);
            saveFaq("Products", "Are these concept products editable?", "Yes. PULSE is an independent concept brand created by Mskayy; product details, pricing, and inventory are managed in MySQL via the Admin Dashboard.", 5);
        }

        if (policyRepository.count() == 0) {
            savePolicy("shipping-policy", "Shipping Policy", "Orders placed through PULSE are processed within 24 business hours. Nationwide delivery across Pakistan typically arrives within 2 to 5 business days. Orders above Rs. 20,000 qualify for complimentary shipping; a flat Rs. 350 delivery fee applies below that threshold.");
            savePolicy("return-policy", "Return & Exchange Policy", "We offer a 7-day return window for unused headphones in original, sealed packaging, or for items that arrive with manufacturing defects. Contact our support team with your order number to initiate a return.");
            savePolicy("privacy-policy", "Privacy Policy", "PULSE collects only the contact and delivery details necessary to fulfill your orders, manage your account, and respond to inquiries. Passwords are hashed using BCrypt and never stored in plain text.");
            savePolicy("terms", "Terms of Service", "By using the PULSE storefront, you agree to provide accurate delivery information and acknowledge that all prices are listed in Pakistani Rupees (PKR).");
        }

        if (storeSettingRepository.count() == 0) {
            storeSettingRepository.save(new StoreSetting("brand_name", "PULSE"));
            storeSettingRepository.save(new StoreSetting("creator_signature", "Pulse by Mskayy"));
            storeSettingRepository.save(new StoreSetting("support_email", "support@pulseaudio.pk"));
            storeSettingRepository.save(new StoreSetting("support_phone", "+92 300 0000000"));
            storeSettingRepository.save(new StoreSetting("shipping_fee_pkr", "350"));
            storeSettingRepository.save(new StoreSetting("free_shipping_threshold_pkr", "20000"));
        }

        if (couponRepository.count() == 0) {
            Coupon welcome = new Coupon();
            welcome.setCode("PULSE10");
            welcome.setDescription("10% introductory offer on orders above Rs. 15,000");
            welcome.setDiscountType(Coupon.DiscountType.PERCENTAGE);
            welcome.setDiscountValue(new BigDecimal("10.00"));
            welcome.setMinOrderAmount(new BigDecimal("15000.00"));
            welcome.setMaxDiscountAmount(new BigDecimal("5000.00"));
            welcome.setActive(true);
            couponRepository.save(welcome);
        }
    }

    private void saveFaq(String cat, String q, String a, int order) {
        Faq f = new Faq();
        f.setCategory(cat);
        f.setQuestion(q);
        f.setAnswer(a);
        f.setDisplayOrder(order);
        f.setActive(true);
        faqRepository.save(f);
    }

    private void savePolicy(String slug, String title, String content) {
        Policy p = new Policy();
        p.setSlug(slug);
        p.setTitle(title);
        p.setContent(content);
        policyRepository.save(p);
    }
}

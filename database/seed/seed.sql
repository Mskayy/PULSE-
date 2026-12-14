-- ==============================================================================
-- PULSE BY MSKAYY — INITIAL SEED DATA (5 PRODUCTS IN PKR, CATEGORIES, CONTENT)
-- ==============================================================================

USE pulse_ecommerce;

-- CATEGORIES
INSERT INTO categories (name, slug, description, display_order, active) VALUES
('Wireless Over-Ear', 'wireless-over-ear', 'Everyday wireless headphones crafted for clarity and comfort.', 1, TRUE),
('Studio', 'studio', 'Precision-tuned headphones for music listening and studio-inspired sessions.', 2, TRUE),
('Lightweight Wireless', 'lightweight-wireless', 'Slim, travel-ready headphones designed for effortless daily wear.', 3, TRUE),
('Noise-Cancelling', 'noise-cancelling', 'Flagship acoustic isolation with refined metallic accents.', 4, TRUE),
('Gaming', 'gaming', 'Restrained luxury gaming audio with integrated microphone.', 5, TRUE)
ON DUPLICATE KEY UPDATE name = VALUES(name);

-- 5 INITIAL PULSE PRODUCTS (PKR)
INSERT INTO products (category_id, name, slug, tagline, short_description, description, price, compare_at_price, stock_quantity, sku, featured, active)
VALUES
(
  (SELECT id FROM categories WHERE slug = 'wireless-over-ear'),
  'PULSE ONE',
  'pulse-one',
  'Everyday acoustic calm.',
  'Minimal wireless over-ear headphones with soft leather-style cushions and a clean matte finish.',
  'PULSE ONE distills daily listening down to essentials: balanced acoustic tuning, supple ear cushions, and an understated silhouette finished with a subtle PULSE earcup mark.',
  24500.00,
  27500.00,
  25,
  'PLS-ONE-001',
  TRUE,
  TRUE
),
(
  (SELECT id FROM categories WHERE slug = 'studio'),
  'PULSE STUDIO',
  'pulse-studio',
  'Honest detail for long sessions.',
  'Studio-inspired over-ear headphones with articulated earcups and a padded headband.',
  'Built for focused listening and creative work, PULSE STUDIO pairs a dark anodized chassis with cushioned headband support and detailed acoustic separation.',
  36000.00,
  NULL,
  18,
  'PLS-STD-002',
  TRUE,
  TRUE
),
(
  (SELECT id FROM categories WHERE slug = 'lightweight-wireless'),
  'PULSE AIR',
  'pulse-air',
  'Featherweight daily companion.',
  'Slim, lightweight wireless headphones with minimal tactile controls for commute and travel.',
  'PULSE AIR reduces bulk without compromising poise. Designed for effortless all-day wear, it folds cleanly into carry luggage and keeps controls intuitive.',
  21500.00,
  NULL,
  30,
  'PLS-AIR-003',
  TRUE,
  TRUE
),
(
  (SELECT id FROM categories WHERE slug = 'noise-cancelling'),
  'PULSE PRO',
  'pulse-pro',
  'Quiet luxury, engineered.',
  'Flagship active noise-cancelling over-ear headphones with brushed metal details.',
  'PULSE PRO represents the flagship expression of Pulse by Mskayy. Brushed metal yokes, deep memory-foam ear cushions, and adaptive quietness let the music breathe.',
  48500.00,
  52000.00,
  12,
  'PLS-PRO-004',
  TRUE,
  TRUE
),
(
  (SELECT id FROM categories WHERE slug = 'gaming'),
  'PULSE PLAY',
  'pulse-play',
  'Restrained precision for play.',
  'Clean over-ear gaming headphones with integrated microphone and zero visual clutter.',
  'PULSE PLAY brings quiet luxury to interactive audio. With plush breathable cushions, an integrated low-profile microphone, and zero aggressive graphics, it moves seamlessly from desk to living room.',
  28900.00,
  NULL,
  20,
  'PLS-PLY-005',
  TRUE,
  TRUE
),
(
  (SELECT id FROM categories WHERE slug = 'noise-cancelling'),
  'PULSE AURA',
  'pulse-aura',
  'Pure silence in midnight matte.',
  'Minimalist premium over-ear ANC headphones in Midnight Black with satin metal yokes.',
  'PULSE AURA pairs adaptive hybrid noise cancellation with a monolithic Midnight Black finish. Soft-touch earcups and a sculpted acoustic chamber deliver deep, uncolored clarity.',
  39500.00,
  43000.00,
  22,
  'PLS-AUR-006',
  TRUE,
  TRUE
),
(
  (SELECT id FROM categories WHERE slug = 'studio'),
  'PULSE NOVA',
  'pulse-nova',
  'Precision-milled metallic poise.',
  'Modern metallic luxury headphones in brushed Titanium Silver with reference acoustic tuning.',
  'Crafted from CNC-machined Titanium Silver aluminum, PULSE NOVA brings studio-grade transparency and effortless clamping balance to critical listening and daily work.',
  44000.00,
  NULL,
  16,
  'PLS-NOV-007',
  TRUE,
  TRUE
),
(
  (SELECT id FROM categories WHERE slug = 'wireless-over-ear'),
  'PULSE ECLIPSE',
  'pulse-eclipse',
  'Warmth sculpted in deep burgundy.',
  'Statement wireless over-ear headphones in Deep Burgundy leather and dark bronze hardware.',
  'PULSE ECLIPSE blends rich Deep Burgundy protein leather with warm dark-bronze accents for listeners who want expressive character without sacrificing quiet-luxury restraint.',
  34500.00,
  38000.00,
  19,
  'PLS-ECL-008',
  TRUE,
  TRUE
),
(
  (SELECT id FROM categories WHERE slug = 'lightweight-wireless'),
  'PULSE CLOUD',
  'pulse-cloud',
  'Weightless clarity in pearl white.',
  'Clean, minimalist Pearl White wireless headphones engineered for effortless all-day wear.',
  'At just 218 grams, PULSE CLOUD pairs a calm Pearl White silhouette with featherweight memory-foam cushions and multipoint wireless switching for travel and studio commutes.',
  26500.00,
  NULL,
  28,
  'PLS-CLD-009',
  TRUE,
  TRUE
),
(
  (SELECT id FROM categories WHERE slug = 'wireless-over-ear'),
  'PULSE OBSIDIAN',
  'pulse-obsidian',
  'Architectural calm in forest green.',
  'Sophisticated Forest Green luxury headphones with bio-cellulose drivers and gunmetal accents.',
  'Finished in deep Forest Green with subtle gunmetal hardware, PULSE OBSIDIAN delivers organic vocal warmth, dual beamforming microphones, and enduring everyday poise.',
  37500.00,
  41000.00,
  15,
  'PLS-OBS-010',
  TRUE,
  TRUE
),
(
  (SELECT id FROM categories WHERE slug = 'noise-cancelling'),
  'PULSE SPECTRA',
  'pulse-spectra',
  'Warm metallic poise in champagne gold.',
  'Premium over-ear headphones in Matte Champagne Gold with sculpted metallic accents.',
  'PULSE SPECTRA pairs sophisticated Matte Champagne Gold anodized yokes with plush acoustic cushions for immersive listening and everyday elegance.',
  46000.00,
  49500.00,
  14,
  'PLS-SPC-011',
  TRUE,
  TRUE
),
(
  (SELECT id FROM categories WHERE slug = 'lightweight-wireless'),
  'PULSE ARCTIC',
  'pulse-arctic',
  'Cool minimalism in ice blue.',
  'Minimalist wireless over-ear headphones in soft Ice Blue with refined metallic details.',
  'Designed for effortless everyday versatility, PULSE ARCTIC pairs a calm Ice Blue silhouette with lightweight memory-foam cushions and crisp wireless clarity.',
  29500.00,
  NULL,
  24,
  'PLS-ARC-012',
  TRUE,
  TRUE
)
ON DUPLICATE KEY UPDATE name = VALUES(name);

-- PRODUCT IMAGES (5 PULSE PRODUCTS)
INSERT INTO product_images (product_id, image_url, alt_text, is_primary, display_order)
SELECT id, '/assets/products/pulse-one/primary.jpg', 'PULSE ONE Wireless Over-Ear Headphones', TRUE, 0 FROM products WHERE slug = 'pulse-one';
INSERT INTO product_images (product_id, image_url, alt_text, is_primary, display_order)
SELECT id, '/assets/products/pulse-studio/primary.jpg', 'PULSE STUDIO Reference Over-Ear Headphones', TRUE, 0 FROM products WHERE slug = 'pulse-studio';
INSERT INTO product_images (product_id, image_url, alt_text, is_primary, display_order)
SELECT id, '/assets/products/pulse-air/primary.jpg', 'PULSE AIR Lightweight Wireless Headphones', TRUE, 0 FROM products WHERE slug = 'pulse-air';
INSERT INTO product_images (product_id, image_url, alt_text, is_primary, display_order)
SELECT id, '/assets/products/pulse-pro/primary.jpg', 'PULSE PRO Noise-Cancelling Headphones', TRUE, 0 FROM products WHERE slug = 'pulse-pro';
INSERT INTO product_images (product_id, image_url, alt_text, is_primary, display_order)
SELECT id, '/assets/products/pulse-play/primary.jpg', 'PULSE PLAY Gaming Headphones', TRUE, 0 FROM products WHERE slug = 'pulse-play';
INSERT INTO product_images (product_id, image_url, alt_text, is_primary, display_order)
SELECT id, '/assets/products/pulse-aura/primary.jpg', 'PULSE AURA Midnight Black Over-Ear Headphones', TRUE, 0 FROM products WHERE slug = 'pulse-aura';
INSERT INTO product_images (product_id, image_url, alt_text, is_primary, display_order)
SELECT id, '/assets/products/pulse-nova/primary.jpg', 'PULSE NOVA Titanium Silver Luxury Headphones', TRUE, 0 FROM products WHERE slug = 'pulse-nova';
INSERT INTO product_images (product_id, image_url, alt_text, is_primary, display_order)
SELECT id, '/assets/products/pulse-eclipse/primary.jpg', 'PULSE ECLIPSE Deep Burgundy Headphones', TRUE, 0 FROM products WHERE slug = 'pulse-eclipse';
INSERT INTO product_images (product_id, image_url, alt_text, is_primary, display_order)
SELECT id, '/assets/products/pulse-cloud/primary.jpg', 'PULSE CLOUD Pearl White Minimalist Headphones', TRUE, 0 FROM products WHERE slug = 'pulse-cloud';
INSERT INTO product_images (product_id, image_url, alt_text, is_primary, display_order)
SELECT id, '/assets/products/pulse-obsidian/primary.jpg', 'PULSE OBSIDIAN Forest Green Luxury Headphones', TRUE, 0 FROM products WHERE slug = 'pulse-obsidian';
INSERT INTO product_images (product_id, image_url, alt_text, is_primary, display_order)
SELECT id, '/assets/products/pulse-spectra/primary.jpg', 'PULSE SPECTRA Matte Champagne Gold Headphones', TRUE, 0 FROM products WHERE slug = 'pulse-spectra';
INSERT INTO product_images (product_id, image_url, alt_text, is_primary, display_order)
SELECT id, '/assets/products/pulse-arctic/primary.jpg', 'PULSE ARCTIC Ice Blue Minimalist Headphones', TRUE, 0 FROM products WHERE slug = 'pulse-arctic';

-- PRODUCT SPECS
INSERT INTO product_specs (product_id, spec_label, spec_value, display_order)
SELECT id, 'Driver Architecture', '40mm custom dynamic acoustic driver', 0 FROM products WHERE slug = 'pulse-one';
INSERT INTO product_specs (product_id, spec_label, spec_value, display_order)
SELECT id, 'Connectivity', 'Wireless Bluetooth & 3.5mm wired option', 1 FROM products WHERE slug = 'pulse-one';
INSERT INTO product_specs (product_id, spec_label, spec_value, display_order)
SELECT id, 'Chassis', 'Anodized aluminum yokes with stitched headband', 0 FROM products WHERE slug = 'pulse-studio';
INSERT INTO product_specs (product_id, spec_label, spec_value, display_order)
SELECT id, 'Acoustic Profile', 'Neutral studio-inspired tuning', 1 FROM products WHERE slug = 'pulse-studio';
INSERT INTO product_specs (product_id, spec_label, spec_value, display_order)
SELECT id, 'Profile', 'Slim, foldable travel silhouette', 0 FROM products WHERE slug = 'pulse-air';
INSERT INTO product_specs (product_id, spec_label, spec_value, display_order)
SELECT id, 'Isolation', 'Hybrid active noise cancellation & ambient mode', 0 FROM products WHERE slug = 'pulse-pro';
INSERT INTO product_specs (product_id, spec_label, spec_value, display_order)
SELECT id, 'Microphone', 'Integrated retractable clear-voice boom mic', 0 FROM products WHERE slug = 'pulse-play';

-- SAMPLE PRODUCT VARIANTS
INSERT INTO product_variants (product_id, name, color_hex, sku_suffix, price_delta, stock_quantity, active)
SELECT id, 'Warm Ivory', '#F4F0E8', 'IVR', 0.00, 12, TRUE FROM products WHERE slug = 'pulse-one';
INSERT INTO product_variants (product_id, name, color_hex, sku_suffix, price_delta, stock_quantity, active)
SELECT id, 'Deep Obsidian', '#171512', 'OBS', 0.00, 13, TRUE FROM products WHERE slug = 'pulse-one';

INSERT INTO product_variants (product_id, name, color_hex, sku_suffix, price_delta, stock_quantity, active)
SELECT id, 'Charcoal Matte', '#39332D', 'CHR', 0.00, 18, TRUE FROM products WHERE slug = 'pulse-studio';

INSERT INTO product_variants (product_id, name, color_hex, sku_suffix, price_delta, stock_quantity, active)
SELECT id, 'Soft Beige', '#E5D9C9', 'BGE', 0.00, 15, TRUE FROM products WHERE slug = 'pulse-air';
INSERT INTO product_variants (product_id, name, color_hex, sku_suffix, price_delta, stock_quantity, active)
SELECT id, 'Muted Taupe', '#B8A48E', 'TPE', 0.00, 15, TRUE FROM products WHERE slug = 'pulse-air';

INSERT INTO product_variants (product_id, name, color_hex, sku_suffix, price_delta, stock_quantity, active)
SELECT id, 'Brushed Bronze', '#82705D', 'BRZ', 0.00, 6, TRUE FROM products WHERE slug = 'pulse-pro';
INSERT INTO product_variants (product_id, name, color_hex, sku_suffix, price_delta, stock_quantity, active)
SELECT id, 'Deep Obsidian', '#171512', 'OBS', 0.00, 6, TRUE FROM products WHERE slug = 'pulse-pro';

INSERT INTO product_variants (product_id, name, color_hex, sku_suffix, price_delta, stock_quantity, active)
SELECT id, 'Charcoal Slate', '#39332D', 'SLT', 0.00, 20, TRUE FROM products WHERE slug = 'pulse-play';

INSERT INTO product_variants (product_id, name, color_hex, sku_suffix, price_delta, stock_quantity, active)
SELECT id, 'Midnight Black', '#16161A', 'MBK', 0.00, 14, TRUE FROM products WHERE slug = 'pulse-aura';
INSERT INTO product_variants (product_id, name, color_hex, sku_suffix, price_delta, stock_quantity, active)
SELECT id, 'Satin Slate', '#2E3036', 'SSL', 0.00, 8, TRUE FROM products WHERE slug = 'pulse-aura';

INSERT INTO product_variants (product_id, name, color_hex, sku_suffix, price_delta, stock_quantity, active)
SELECT id, 'Titanium Silver', '#C8CDD3', 'TSV', 0.00, 10, TRUE FROM products WHERE slug = 'pulse-nova';
INSERT INTO product_variants (product_id, name, color_hex, sku_suffix, price_delta, stock_quantity, active)
SELECT id, 'Brushed Pewter', '#8E949B', 'BPW', 0.00, 6, TRUE FROM products WHERE slug = 'pulse-nova';

INSERT INTO product_variants (product_id, name, color_hex, sku_suffix, price_delta, stock_quantity, active)
SELECT id, 'Deep Burgundy', '#5A1E28', 'DBG', 0.00, 12, TRUE FROM products WHERE slug = 'pulse-eclipse';
INSERT INTO product_variants (product_id, name, color_hex, sku_suffix, price_delta, stock_quantity, active)
SELECT id, 'Dark Bronze', '#5C4938', 'DBZ', 0.00, 7, TRUE FROM products WHERE slug = 'pulse-eclipse';

INSERT INTO product_variants (product_id, name, color_hex, sku_suffix, price_delta, stock_quantity, active)
SELECT id, 'Pearl White', '#F5F3EE', 'PWH', 0.00, 18, TRUE FROM products WHERE slug = 'pulse-cloud';
INSERT INTO product_variants (product_id, name, color_hex, sku_suffix, price_delta, stock_quantity, active)
SELECT id, 'Soft Sand', '#E5D9C9', 'SND', 0.00, 10, TRUE FROM products WHERE slug = 'pulse-cloud';

INSERT INTO product_variants (product_id, name, color_hex, sku_suffix, price_delta, stock_quantity, active)
SELECT id, 'Forest Green', '#22382C', 'FGR', 0.00, 10, TRUE FROM products WHERE slug = 'pulse-obsidian';
INSERT INTO product_variants (product_id, name, color_hex, sku_suffix, price_delta, stock_quantity, active)
SELECT id, 'Charcoal Bronze', '#39332D', 'CBZ', 0.00, 5, TRUE FROM products WHERE slug = 'pulse-obsidian';

INSERT INTO product_variants (product_id, name, color_hex, sku_suffix, price_delta, stock_quantity, active)
SELECT id, 'Matte Champagne Gold', '#C9B28C', 'MCG', 0.00, 9, TRUE FROM products WHERE slug = 'pulse-spectra';
INSERT INTO product_variants (product_id, name, color_hex, sku_suffix, price_delta, stock_quantity, active)
SELECT id, 'Warm Pewter', '#9A8E7D', 'WPW', 0.00, 5, TRUE FROM products WHERE slug = 'pulse-spectra';

INSERT INTO product_variants (product_id, name, color_hex, sku_suffix, price_delta, stock_quantity, active)
SELECT id, 'Ice Blue', '#BFD6E2', 'ICB', 0.00, 16, TRUE FROM products WHERE slug = 'pulse-arctic';
INSERT INTO product_variants (product_id, name, color_hex, sku_suffix, price_delta, stock_quantity, active)
SELECT id, 'Frosted Silver', '#D8E0E5', 'FSV', 0.00, 8, TRUE FROM products WHERE slug = 'pulse-arctic';

-- BANNERS & ANNOUNCEMENTS
INSERT INTO banners (placement, title, subtitle, cta_label, cta_link, active) VALUES
('ANNOUNCEMENT', 'Complimentary nationwide delivery across Pakistan on orders above Rs. 20,000', NULL, 'Explore Collection', '/shop', TRUE),
('PROMOTIONAL', 'The Quiet Luxury Collection', 'Five considered silhouettes engineered for clarity, comfort, and calm.', 'Shop PULSE', '/shop', TRUE);

-- SAMPLE FAQS
INSERT INTO faqs (category, question, answer, display_order, active) VALUES
('Orders', 'How do I place an order on PULSE?', 'Select your preferred PULSE headphone model, choose a finish if applicable, add it to your bag, and complete checkout with Cash on Delivery.', 1, TRUE),
('Shipping', 'Where does PULSE deliver and how long does it take?', 'We deliver nationwide across Pakistan. Standard dispatch takes 2 to 4 business days in major cities and 4 to 6 business days elsewhere.', 2, TRUE),
('Payments', 'Which payment methods are supported?', 'Cash on Delivery (COD) is active for all orders. JazzCash and Easypaisa options are displayed as integration-ready.', 3, TRUE),
('Returns', 'What is your return policy?', 'Unopened or defective items may be returned within 7 days of delivery in original packaging.', 4, TRUE),
('Products', 'Are the specifications and products concept models?', 'PULSE is an independent concept brand created by Mskayy. Product details, pricing, and stock are managed directly in the store database.', 5, TRUE);

-- SAMPLE POLICIES
INSERT INTO policies (slug, title, content) VALUES
('shipping-policy', 'Shipping Policy', 'Orders placed through PULSE are processed within 24 business hours. Nationwide delivery across Pakistan typically arrives within 2 to 5 business days. Orders above Rs. 20,000 qualify for complimentary shipping; a flat Rs. 350 delivery fee applies below that threshold.'),
('return-policy', 'Return & Exchange Policy', 'We offer a 7-day return window for unused headphones in original, sealed packaging, or for items that arrive with manufacturing defects. Contact our support team with your order number to initiate a return.'),
('privacy-policy', 'Privacy Policy', 'PULSE collects only the contact and delivery details necessary to fulfill your orders, manage your account, and respond to inquiries. Passwords are hashed using BCrypt and never stored in plain text.'),
('terms', 'Terms of Service', 'By using the PULSE storefront, you agree to provide accurate delivery information and acknowledge that all prices are listed in Pakistani Rupees (PKR).')
ON DUPLICATE KEY UPDATE title = VALUES(title);

-- SAMPLE COUPON
INSERT INTO coupons (code, description, discount_type, discount_value, min_order_amount, max_discount_amount, active) VALUES
('PULSE10', '10% introductory offer on orders above Rs. 15,000', 'PERCENTAGE', 10.00, 15000.00, 5000.00, TRUE)
ON DUPLICATE KEY UPDATE description = VALUES(description);

-- DEMO REVIEWS (Clearly flagged is_demo = TRUE)
INSERT INTO reviews (product_id, author_name, rating, title, comment, is_demo, approved)
SELECT id, 'Amina K.', 5, 'Understated and remarkably comfortable', 'Demo review: The matte warm ivory finish feels calm on a desk and the cushions stay comfortable through long work afternoons.', TRUE, TRUE FROM products WHERE slug = 'pulse-one';
INSERT INTO reviews (product_id, author_name, rating, title, comment, is_demo, approved)
SELECT id, 'Saad R.', 5, 'Clean silhouette', 'Demo review: Appreciated the lack of flashy logos — just a subtle PULSE mark and balanced sound.', TRUE, TRUE FROM products WHERE slug = 'pulse-one';

-- STORE SETTINGS
INSERT INTO store_settings (setting_key, setting_value) VALUES
('brand_name', 'PULSE'),
('creator_signature', 'Pulse by Mskayy'),
('support_email', 'support@pulseaudio.pk'),
('support_phone', '+92 300 0000000'),
('shipping_fee_pkr', '350'),
('free_shipping_threshold_pkr', '20000')
ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value);


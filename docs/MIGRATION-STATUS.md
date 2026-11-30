# Migration status

Generated on 2026-11-25. Content comes from Wayback Machine snapshots, because the live WordPress site blocks automated requests. See `scripts/wordpress-migration/`.

## Blog removed (2026-11-30)

The blog was removed from the site at the owner's request: `/blog/`, all 78 posts, the category, tag and author archives, blog comments, the homepage "Latest from the blog" section, the Blog links in the header and footer, and the 86 images that only the posts used. These URLs now return 404 and are no longer in the sitemap or `url-inventory.json`.

## Cookie policy (new text)

- `/cookie-policy-uk/`: the Complianz cookie policy was never archived, so its original text is lost. The page now carries a new policy (`src/content/legal/cookie-policy-uk.ts`) that describes the rebuilt site: one consent cookie, no analytics or tracking cookies, and Google Maps on `/contact/` (loaded only after consent) as the only third-party embed. Have it reviewed, and update it before adding analytics or other embeds.

> The law and travel pages no longer need their original photos: they use the new service photography (see DESIGN-SYSTEM.md). The originals are listed below for completeness.

## Images not recoverable

The pages still reference these at their original `/wp-content/uploads/` paths. Copy the WordPress `wp-content/uploads` folder into `public/wp-content/uploads` and rebuild, and they appear automatically. Until then:

- Case-study, law and travel pages show illustrated panels instead.

- `/dry-cleaning-solutions/`: `2022/02/ducane-header.jpg`, `2022/02/ducane-800x600.png`, `2022/02/mobile-1.png`, `2022/02/Organic-SEO-1-800x600.jpg`, `2022/02/Paid-SEO-1.jpg`, `2022/02/social-media-2.jpg`
- `/law-firm-seo/`: `2025/09/law-firm-SEO.jpg`, `2025/11/law-firm-SEO-london.jpg`
- `/minicabs-solutions/`: `2022/02/minicabs-header-2.jpg`, `2022/02/step-1-2-800x600.png`, `2022/02/minicabs-booking-process.jpg`, `2022/02/800x600.jpg`, `2022/02/api-800x285.jpg`, `2022/02/backend-development-1-1.png`, `2022/02/minicabs-apps.jpg`, `2022/02/social-media-1.jpg`
- `/travel-seo-services/`: `2026/02/travel-SEO-services.jpg`, `2026/02/travel-SEO-agency.jpg`

`/wp-content/uploads/2024/05/global-marketing-firm.png` (the Open Graph image of most pages) wasn't archived either. A branded placeholder of the same size sits at that path. Replace it with the original.

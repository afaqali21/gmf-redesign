# Global Marketing Firm: website rebuild

This is the Next.js (App Router), TypeScript and Tailwind CSS v4 rebuild of https://globalmarketingfirm.co.uk/, which currently runs on WordPress.

**The rules:** keep every URL, all content and all SEO metadata. Only the UI, UX and responsiveness change. We rebuild one page at a time.

## Commands

```bash
npm run dev                              # http://localhost:3000
npm run build && npm start               # production build
node scripts/check-urls.mjs [base] --list  # how many of the 144 live URLs the new build serves
```

## Structure

```
src/
  app/                  one folder per WordPress URL (about/, web-design/, …), sitemap.ts, robots.ts,
                        not-found.tsx, actions/enquiry.ts (form server actions)
  components/
    layout/             Header (mega-menu + mobile drawer), Footer
    sections/           homepage sections, one file each (FinalCta is shared with inner pages)
    page/               PageHero, Visuals (code-built hero illustrations), Media (RevealImage), Html
    templates/          ServicePage, CaseStudyPage, IndustryPage, LegalPage, SectionViews, RelatedServices
    forms/              QuoteForm, ContactForm
    ui/                 Button, SectionHeading, Icons, CountUp
  content/
    site.ts             nav, contact details, social links, footer links
    home.ts             all homepage copy and SEO values
    routes.ts           static routes, used by the sitemap
    forms.ts            quote-form service options
    generated/          content migrated from WordPress (pages, Yoast SEO, image sizes)
    url-inventory.json  the WordPress page URLs the site keeps (from the Yoast sitemaps)
  lib/
    seo.tsx             buildMetadata(), metadataFromSeo() (migrated Yoast values), SchemaGraph, JSON-LD helper
    content.ts          typed loaders for generated content, toSections() block grouping
public/
  images/               homepage images
  wp-content/uploads/   migrated WordPress uploads, kept at their original URLs
scripts/
  check-urls.mjs        URL coverage against the inventory
  wordpress-migration/  how src/content/generated was produced (see its README)
docs/
  DESIGN-SYSTEM.md      visual rules and components
  MIGRATION-STATUS.md   content and images still to be supplied
```

## Inner pages (phase 2)

Every page in the WordPress sitemap is rebuilt at its original URL with its original copy, title, meta description, canonical, Open Graph tags and Yoast JSON-LD graph. Copy comes from `src/content/generated/`, which the migration scripts produced from archived snapshots of the live site. Only the layout changes.

| Template | Routes | Layout |
|---|---|---|
| `ServicePage` | 11 services (SEM, SMM, SEO, Email, Google Ads, Branding, App/Web Development, App/Graphic/Web Design) | Hero with a code-built 3D illustration, image-reveal splits, dark tilt cards for the "4 ways" steps, CTA bands, closing CTA, service navigation |
| `IndustryPage` | `/law-firm-seo/`, `/travel-seo-services/` | Service cards, process track, checklist grids, FAQ accordion |
| `CaseStudyPage` | `/minicabs-solutions/`, `/dry-cleaning-solutions/` | Overview plus chapters with a sticky chapter index |
| Own page | `/about/`, `/case-studies/`, `/contact/`, `/booking/` | Storytelling layout, portfolio grid, contact cards and map, quote form |
| `LegalPage` | `/terms/`, `/privacy-policy/`, `/cookie-policy-uk/` | Reading layout with an "On this page" index |

### Forms

The quote form (`/booking/`), contact form (`/contact/`) use the same fields as on WordPress. They submit to server actions in `src/app/actions/enquiry.ts`, which validate the input and replace reCAPTCHA with a honeypot field and a minimum fill time.

**Every submission is emailed to info@globalmarketingfirm.co.uk.** Each email has the subject "Quote request: <name>" or "Website message: …", and its Reply-To is the customer, so you can reply straight to them. The site sends through the info@ mailbox itself over SMTP (`nodemailer`). Add these settings in the hosting environment (template: `.env.example`):

| Setting | Value |
|---|---|
| `SMTP_HOST` | the mailbox provider's SMTP server: `smtp.gmail.com` (Google Workspace), `smtp.office365.com` (Microsoft 365) or `mail.globalmarketingfirm.co.uk` (cPanel hosting) |
| `SMTP_PORT` | `465` (or `587` for Microsoft 365) |
| `SMTP_USER` | `info@globalmarketingfirm.co.uk` |
| `SMTP_PASS` | the mailbox password. Google Workspace needs an App Password. |
| `ENQUIRY_TO` | optional; defaults to `info@globalmarketingfirm.co.uk`. Separate several addresses with commas. |

Without SMTP settings, the site falls back to `RESEND_API_KEY` or `ENQUIRY_WEBHOOK_URL` if either is set. If none is configured, development logs the enquiry and production asks the visitor to phone or email instead, so nothing is lost silently.

### Inner-page changes from WordPress

- **Casing:** headings and buttons set in capitals (for example "INSTANT QUOTE", "4 WAYS …") are shown in title case. "ABOUT" and "GET QUOTE" become "About" and "Get Quote". The words are unchanged.
- **Contact address:** the WordPress contact page still listed 124 City Road. It now uses the current address (312b Eastcote Lane), as do the footer and schema, and the map points there.
- **Broken links:** links that pointed to `/Demo-backup/demo/dev/…` were rewritten to the matching live URL.
- **Redirects:** `/page-home/` (a duplicate of the homepage) and `/form-maker/preview/` (an empty plugin preview) redirect permanently to `/` and `/booking/`. Yoast sitemap URLs redirect to `/sitemap.xml`.
- **Images:** the 11 service pages, Law Firm SEO and Travel SEO have new photography: 26 Unsplash-licensed photos, two per page. See `docs/DESIGN-SYSTEM.md` and `src/content/service-photos.json`. The case studies still show illustrated panels where their photos couldn't be recovered.
- **Typos kept as published (need approval to fix):**
  - the H1 of `/search-engine-optimization/` reads "Social Engine Optimization"
  - "seacrh" in the "4 ways" heading on the same page
  - "Designig" on `/app-design/`
  - "anda" on `/branding/`
  - "Duane" and "organise SEO" on `/dry-cleaning-solutions/`
  - "What's Include" on `/law-firm-seo/`
  - "£1000 to £15,00" on `/travel-seo-services/`

## Blog (WordPress at /blogs/)

The blog is a separate WordPress install on the cPanel server. The site runs on Vercel, so `next.config.ts` rewrites (proxies) every `/blogs/…` request to the hidden origin `https://wp.globalmarketingfirm.co.uk/blogs/`. Visitors and search engines only see `https://www.globalmarketingfirm.co.uk/blogs/`. To test against another origin, build with `BLOG_ORIGIN=…`.

WordPress setup on cPanel:

1. Create the subdomain `wp.globalmarketingfirm.co.uk`, point its DNS A record to the cPanel server, and issue an SSL certificate (AutoSSL).
2. Install WordPress on that subdomain in the directory `blogs`, so it answers at `https://wp.globalmarketingfirm.co.uk/blogs/`.
3. Add this to `wp-config.php`, above `/* That's all, stop editing! */`:

   ```php
   define( 'WP_HOME', 'https://www.globalmarketingfirm.co.uk/blogs' );
   define( 'WP_SITEURL', 'https://www.globalmarketingfirm.co.uk/blogs' );
   // Requests arrive through the Vercel proxy: use the public host so WordPress doesn't redirect in a loop.
   if ( ( $_SERVER['HTTP_X_FORWARDED_HOST'] ?? '' ) === 'www.globalmarketingfirm.co.uk' ) {
       $_SERVER['HTTP_HOST'] = 'www.globalmarketingfirm.co.uk';
       $_SERVER['HTTPS'] = 'on';
   }
   ```

4. Log in at `https://www.globalmarketingfirm.co.uk/blogs/wp-admin/`. If pages show a security check, allow the proxy in Imunify360 for the `wp` subdomain.

## Design and motion

The full design system is in [`docs/DESIGN-SYSTEM.md`](docs/DESIGN-SYSTEM.md).


- Animations use [Motion](https://motion.dev) (Framer Motion). `MotionProvider` loads only the DOM feature set through `LazyMotion` and respects the visitor's reduced-motion setting.
- `components/motion/Reveal.tsx` provides `Reveal` and `Stagger`/`StaggerItem` for scroll-in effects, and `TiltCard.tsx` the 3D tilt and cursor spotlight on cards (mouse only).
- The 3D objects in the hero (glass cube, orbit rings, orb) are pure CSS 3D transforms that follow the mouse. There is no WebGL or Three.js, so nothing heavy loads.
- Every animated element has `data-reveal`. Under `prefers-reduced-motion`, `globals.css` forces these elements visible and still, because the server HTML already contains the hidden start state.
- Animations only change opacity and transform, so they don't shift the layout.

`next.config.ts` sets `trailingSlash: true`, so `/web-design` redirects to `/web-design/`, the same as WordPress.

## Homepage changes from WordPress

These changes were approved on 2026-11-25:

- **Hero:** the five-slide Revolution Slider (three headlines, two of them repeated, and about 15 `<h1>` tags) is now one hero with a single `<h1>` and three pillar cards. Every slide's copy is kept.
- **Typos fixed:**
  - "QET QUOTE" is now "Get a Quote"
  - "Vission" is now "Vision"
  - "Tranasparency" is now "Transparency"
  - "Satisfication" is now "Satisfaction"
  - "optimizied" is now "optimised"
  - "varity" is now "variety"
  - "utilities" is now "utilises"
  - "many of clients" is now "many clients"
  - "what have to offer" is now "what we have to offer"
  - "UI/UX That Intuitive" is now "UI/UX with Intuitive"
- **Duplicates removed:** "Software Installation & Configuration" appeared twice. The paragraphs of "Our Marketing Specialities" and "Design and Marketing Impact" were near-identical, so they are now one section that keeps both headings and both images.
- **Services (brief of 2026-11-25):** 9 services, with GMF's supplied headings and copy. The 28 original service bullet points are regrouped under the matching service, behind a "What's included" toggle. **AI & Human Call Center** and **Taxi & Minicab** are featured cards, and each has its own spotlight section (`#call-center`, `#taxi-dispatch`).
- **Taxi Dispatching Services:** the original six features now sit inside the Taxi & Minicab spotlight, next to an illustrated dispatch dashboard. Law Firm SEO, Travel SEO and Dry Cleaning form the "Industry solutions" section.
- **Facts from GMF:** address 312b Eastcote Lane, HA2 9AH, London (footer and Organization JSON-LD). Stat "99%+ Client Satisfaction". Operating since 2019, with 10+ years of team experience.
- **Testimonials:** repaired scraping damage only. Faiza Khan's review ended at "in the U", now "in the UK.". Qasim Khan's began "LTRULY IMPRESSE!!!!", now "TRULY IMPRESSED!!!!".
- **Added:** alt text on every image and Organization JSON-LD.
- **SEO values copied exactly:** title, meta description, canonical, robots, OG tags and `article:modified_time`.

## Open items for the owner

- The call center has no page on the current site, so links point to `#call-center` and `/contact/`. Should it get its own URL? That would be a new page.
- "More about our services" pointed to `#`. It now goes to `/about/`.
- `og:locale` and `inLanguage` stay `en_US`, as on WordPress. Change them to `en_GB` if you want.
- **Cookie banner:** `components/consent/CookieBanner.tsx` replaces Complianz. It offers "Accept all" and "Reject non-essential" with equal weight and stores the choice for 6 months in the `gmf_consent` cookie (`lib/consent.ts`). "Cookie settings" in the footer reopens it. The Google Map on `/contact/` loads only after consent. Any future analytics or marketing script must check `useConsent() === "all"` before loading, and the cookie policy must list it.
- `/cookie-policy-uk/` has new text written for the rebuilt site, because the original was never archived. Have it reviewed.
- `/terms/` now shows its full original text. It was published with a jumbled sentence ("you should stop using the … Website immediately") and an empty "The registered VAT number is.". Both are kept as published.
- `/page-home/` now redirects to `/` (308). Revert it in `next.config.ts` if you want to keep it.
- **Blog removed (2026-11-30):** the blog, all its posts, archives, comments and post images were removed at the owner's request. The old blog URLs return 404. The homepage "Latest from the blog" section and the Blog nav links are gone.
- **Copy `wp-content/uploads` from the WordPress server** into `public/wp-content/uploads`, then rebuild. Some image references (case-study photos) are missing. They reappear automatically once the files are in place.
- Replace the placeholder `/wp-content/uploads/2024/05/global-marketing-firm.png` (the Open Graph image) with the original.
- Add the info@ mailbox SMTP settings (`SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`) to the hosting before go-live, or the forms can't send.
- Decide whether to fix the typos listed under "Inner-page changes from WordPress".

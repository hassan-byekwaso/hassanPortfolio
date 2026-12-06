# Public Content Replacement Inventory

This inventory separates missing owner-supplied facts from items intentionally omitted to avoid publishing generic or unverified links.

| Priority | File and current state | Owner information required | Website placement | Publication impact |
| --- | --- | --- | --- | --- |
| P0 | `src/data/siteConfig.js`: `email` still contains the existing professional mailbox. The private `CONTACT_TO_EMAIL` is configured to a different address. | Confirm the public address is current and monitored, and confirm the different private notification recipient is intentional and monitored. Do not send test mail until a controlled recipient is confirmed. | Hero email icon, Contact section, footer, and backend notification routing. | Blocks reliable contact routing until confirmed. |
| P0 | `public/assets/Hassan-Byekwaso-CV-placeholder.pdf` remains in `public/`; `cvUrl` is blank and the Resume nav/section are hidden. | Supply the approved current CV/PDF, or explicitly authorize removal of the placeholder asset. | Direct asset URL remains public even though the page no longer links to it. | Blocks publication until the placeholder file is replaced or removed. |
| P0 | `public/sitemap.xml` is empty; `public/robots.txt` has no sitemap URL; canonical and `og:url` metadata are absent. | Supply the production HTTPS domain. | Search indexing and canonical URL metadata. | Blocks final production SEO setup, not local preview. |
| P1 | `src/data/siteConfig.js`: GitHub profile is blank; the generic `https://github.com/` destination is no longer rendered. | Supply the exact public GitHub profile URL, or leave omitted. | Optional hero and footer links. | Not a blocker while omitted. |
| P1 | `src/data/siteConfig.js`: LinkedIn profile is blank; the generic LinkedIn root is no longer rendered. | Supply the exact public LinkedIn profile URL, or leave omitted. | Optional hero and footer links. | Not a blocker while omitted. |
| P1 | `src/data/siteConfig.js`: X profile is blank; the generic X root is no longer rendered. | Supply the exact public X profile URL, or leave omitted. | Optional hero and footer links. | Not a blocker while omitted. |
| P1 | `src/data/siteConfig.js`: WhatsApp URL is blank; the sample `254700000000` number has been removed from the UI. | Supply the intended WhatsApp number with country code, or leave the option omitted. | Optional Contact method. | Not a blocker while omitted. |
| P1 | `src/data/siteConfig.js`: `profileImage` is blank; the page uses an initials monogram. | Supply an approved professional profile photograph if one is wanted. | Hero visual. | Optional; the monogram is an intentional fallback. |
| P2 | `src/assets/hero.png` is abstract cube artwork and is currently unused. | No information required unless the owner wants to approve it for a specific brand use; it is not a portrait or project screenshot. | Not currently rendered. | Not a blocker. |
| P1 | `index.html`: no social-sharing image is declared; the favicon is no longer used as an Open Graph image. | Supply an approved social preview image (recommended 1200 x 630) and the production domain for its absolute URL. | Open Graph and social link previews. | Blocks rich image previews only; text metadata remains. |
| P1 | `src/data/portfolioData.js`: project cards are marked as concepts; live and repository links are omitted, and technology tags were removed. | Confirm each project's status, description, technology stack, and exact live/repository URLs before adding them. | Projects section. | Not a blocker if the cards remain clearly labelled concepts with no links or outcome claims. |
| P2 | `src/data/siteConfig.js`: `location` is blank; the previous Nairobi location chip is hidden. | Confirm a city/country only if it should be public. No street or business address is currently shown. | Optional About detail. | Not a blocker while omitted. |
| P2 | No testimonials are displayed. | Provide genuine testimonials with permission to publish, if desired. | Testimonials section is removed until verified content exists. | Not a blocker; do not add sample endorsements. |

## Already Finalized

- Public positioning now uses the supplied fact that Hassan is a qualified web designer and developer.
- Public service copy is limited to web design/development, online applications, French-English translation and interpretation, graphic design, digital marketing, ICT support, and digital services.
- Unconfirmed availability, education/training, location, and technology-proficiency claims are not shown.
- No revenue, performance statistics, client endorsements, generic profile links, or project-result claims are shown.
- The favicon remains the existing PixForge mark; it is not presented as a personal photograph or social preview image.

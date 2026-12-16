# Public Content Replacement Inventory

This inventory separates missing owner-supplied facts from items intentionally omitted to avoid publishing generic or unverified links.

| Priority | File and current state | Owner information required | Website placement | Publication impact |
| --- | --- | --- | --- | --- |
| P0 | `src/config/siteConfig.js`: public contact details are PixForge Technologies, `pixforgetechnologies@gmail.com`, phone and WhatsApp `0773030799`. The phone and WhatsApp links use `+254773030799` and `254773030799` respectively. | Set the deployment's `CONTACT_TO_EMAIL` to the official business email and verify notification delivery; use a Brevo-verified `CONTACT_FROM_EMAIL`. The local `.env` was not changed. | Contact section, footer, structured business data, and backend notification routing. | Contact display is updated; production delivery remains dependent on deployment environment configuration. |
| P0 | `public/assets/Hassan-Byekwaso-CV-placeholder.pdf` remains in `public/`; `cvUrl` is blank and the Resume nav/section are hidden. | Supply the approved current CV/PDF, or explicitly authorize removal of the placeholder asset. | Direct asset URL remains public even though the page no longer links to it. | Blocks publication until the placeholder file is replaced or removed. |
| P1 | The current live URL is `https://hassan-portfolio-liart.vercel.app/` and is configured in canonical metadata, structured data, sitemap, and robots. A PixForge-branded Vercel URL has not yet been selected. | Check availability and assign the preferred `*.vercel.app` domain in the Vercel project before updating these URLs. | Search indexing and canonical URL metadata. | Current production URL is indexed; complete the URL update after the new Vercel domain is assigned. |
| P1 | `src/data/siteConfig.js`: GitHub profile is blank; the generic `https://github.com/` destination is no longer rendered. | Supply the exact public GitHub profile URL, or leave omitted. | Optional hero and footer links. | Not a blocker while omitted. |
| P1 | `src/data/siteConfig.js`: LinkedIn profile is blank; the generic LinkedIn root is no longer rendered. | Supply the exact public LinkedIn profile URL, or leave omitted. | Optional hero and footer links. | Not a blocker while omitted. |
| P1 | `src/data/siteConfig.js`: X profile is blank; the generic X root is no longer rendered. | Supply the exact public X profile URL, or leave omitted. | Optional hero and footer links. | Not a blocker while omitted. |
| P1 | `src/data/siteConfig.js`: WhatsApp URL is blank; the sample `254700000000` number has been removed from the UI. | Supply the intended WhatsApp number with country code, or leave the option omitted. | Optional Contact method. | Not a blocker while omitted. |
| P1 | `src/data/siteConfig.js`: `profileImage` is blank; the page uses an initials monogram. | Supply an approved professional profile photograph if one is wanted. | Hero visual. | Optional; the monogram is an intentional fallback. |
| P2 | `src/assets/hero.png` is abstract cube artwork and is currently unused. | No information required unless the owner wants to approve it for a specific brand use; it is not a portrait or project screenshot. | Not currently rendered. | Not a blocker. |
| P1 | `index.html`: no social-sharing image is declared; the favicon is no longer used as an Open Graph image. | Supply an approved social preview image (recommended 1200 x 630) and the production domain for its absolute URL. | Open Graph and social link previews. | Blocks rich image previews only; text metadata remains. |
| P1 | `src/data/portfolioData.js`: ten deployed projects now have live and repository URLs; ERP includes a verified alternate deployment. Existing Soko Mkononi and Portfolio Backend entries do not yet have public links. | Confirm the Soko Mkononi and Portfolio Backend deployment/repository URLs if they should be linked, and confirm any scope details not supplied for NiaMart. | Projects section. | Not a blocker; cards without URLs remain cleanly unlinked. |
| P2 | `src/data/siteConfig.js`: Nairobi, Kenya, postal code 00200 are configured from the supplied details. | Confirm these are intended for public display. No street address is shown. | About location chip and footer. | Not a blocker if the supplied location is approved for publication. |
| P2 | No testimonials are displayed. | Provide genuine testimonials with permission to publish, if desired. | Testimonials section is removed until verified content exists. | Not a blocker; do not add sample endorsements. |

## Already Finalized

- Public positioning now identifies Hassan as a full-stack web developer, English-French language professional, and digital/cyber solutions specialist.
- The supplied education, training, language placement, cyber café experience, location, and availability are displayed.
- The supplied frontend, backend, integration, deployment, productivity, and language skills are listed.
- Twelve real-project entries and six named concepts are listed. Ten deployed-project links use the supplied URLs; the ERP alternate is also included. No metrics or extra links/outcomes are invented.
- No revenue, performance statistics, client endorsements, generic profile links, or project-result claims are shown.
- The favicon remains the existing PixForge mark; it is not presented as a personal photograph or social preview image.

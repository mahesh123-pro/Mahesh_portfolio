# Professional portfolio redesign

## Direction

The primary audience is recruiters and potential collaborators. The main action is starting a conversation. The existing Next.js application, CMS, published content, project case studies, search, saved projects, comparison tools, and contact pipeline are retained.

The redesign follows the landing-page-design skill: Geist typography, named text styles, a shared spacing scale, neutral charcoal surfaces, warm ivory light mode, a restrained green accent, Phosphor icons, and weighted motion. The shared public visual contract lives in `src/app/professional.scss`; component modules own navigation, the portrait hero, project presentation, and the footer.

## Audit and changes

- Competing style layers created inconsistent typography and cramped labels. The new public contract supplies consistent typography, readable captions, form states, colors, and spacing across existing public routes.
- The portrait and selected projects needed clearer emphasis. The new split hero uses the existing portrait, a clear introduction, published project counts, and the documented technology stack. The work section opens with a larger featured project and screenshot previews.
- Project and page navigation exposed too many controls at once. The header now floats above the page with three main destinations, search, theme controls, and an Explore menu. Archive pages use a smaller secondary navigation and a category selector for longer category lists.
- Skills are connected to project evidence. All six areas and 31 published technologies appear on the homepage, with individual icons, staggered reveals, card and chip hover effects, and animated expandable details. Visitors can filter categories, search tools, and inspect each skill.
- The homepage project section presents separate client and personal collections at the same time. Each collection has its own previews, project count, search field, expansion control, and archive link. The current published content contains 11 client projects and 16 personal projects; classification comes from the CMS work type.
- The About page also presents the complete animated skill set as its second content section, immediately after the portrait and introduction. It reuses the same CMS records, technology icons, hover states, and expandable project evidence.
- New motion includes screenshot zoom, project action reveals, section entrances, mobile link staggering, native page transitions, and a separate word reveal statement. Scroll work uses IntersectionObserver or requestAnimationFrame scheduling. Browser and CMS reduced motion preferences are supported.
- Supporting work includes an updated favicon and sharing image, a branded 404, a loading skeleton, a focusable skip target, a terms page, and clearer mobile form fields and error colors.

No testimonials, proficiency scores, employment claims, or commercial guarantees were invented. Profile, project, skill, education, and availability facts continue to come from CMS records.

## Verification

- `npm run typecheck`: passed.
- `npm test`: 50 tests passed across 11 files.
- `npm run build`: passed, including Prisma generation, Next.js compilation, TypeScript, and page generation.
- Browser verification used an isolated local copy of 95 published content records, including the actual profile and 27 projects. No published content was modified.
- Homepage, project archive, about, and contact layouts were checked at 320, 390, 768, and 1440 pixels with no horizontal overflow.
- Additional browser checks covered the overview, project detail, skills, writing, project enquiry, privacy, terms, and branded 404 pages.
- Project search, category filtering, skill evidence, theme switching, mobile navigation, Escape focus restoration, image loading, and client validation were checked. Empty contact submissions produced validation errors rather than sending a message.
- Follow-up verification expanded both project collections and confirmed 11 client projects, 16 personal projects, and no overlapping project URLs. Searching the client collection left the personal results unchanged. All 31 technologies and six skill areas were present at initial render; skill expansion and 320, 390, 768, and 1440 pixel layouts were checked.
- The production build was also served locally for the final category, mobile form, menu, and 404 checks.
- HTTP checks returned 200 for the homepage, terms page, PDF resume, SVG favicon, and PNG sharing image. An unknown route returned the expected 404 response.

These checks are not a claim that the entire historical browser test suite, production messaging delivery, or a full accessibility audit has been run.

## Before deployment

The installed Next.js version reports a known security vulnerability. The build succeeds after its advisory, but the dependency needs a separate security update before deployment. This redesign does not publish the site or change production environment configuration.

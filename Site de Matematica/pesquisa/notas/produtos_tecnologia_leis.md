# Produtos, tecnologia web, acessibilidade e leis para um site gamificado de matemática em pt-BR (até 25/12/2026)

## 1. Products: what they offer, price, and the gap

### Takeaway
Strong products exist for each slice (school mathematics, ENEM, adaptive practice, puzzles, ITA prep), but none of those checked was shown to combine pt-BR, free, no account, fully offline and a path from elementary to ITA/applied mathematics. That gap is an inference from the pages read, not a proven market fact.

### Cited Findings
- **MEC Enem** (the current government tool): past-exam mock tests, exercises, study trails, 300+ video classes, AI assistant and essay scoring; free on app stores and in a browser at app.mecenem.mec.gov.br; **needs a Gov.br account**; article of 5 Nov 2026 does not mention offline use — [Agência Gov](https://agenciagov.ebc.com.br/noticias/202611/na-reta-final-para-o-enem-aplicativo-reune-simulados-e-recursos-para-revisar-conteudos)
- MEC Enem scale at 27 Oct 2026: 1,112,187 registered students, 31.5 million questions answered, 1.3 million mock exams — [Agência Gov](https://agenciagov.ebc.com.br/noticias/202610/mec-enem-mais-de-1-milhao-de-estudantes-cadastrados-na-plataforma)
- **Khan Academy**: free; Portuguese is among 26 listed languages; exercises with instant feedback and step hints; bookmarked videos can be downloaded for offline viewing; a free account syncs progress (app 8.5.2; page copy of 2 Nov 2026) — [App Store BR](https://apps.apple.com/BR/app/id469863705)
- **Duolingo Math**: opened to Portuguese speakers on 17 Jun 2024, free, then on iPhone and web only — [Canaltech](https://canaltech.com.br/apps/duolingo-libera-aulas-de-musica-e-matematica-em-portugues-293069/). Later described as available on Android and iOS (post modified 3 Feb 2025) — [Duolingo blog](https://blog.duolingo.com/pt/jogos-de-matematica/)
- Duolingo in-app purchases in Brazil: Super Duolingo listed at R$ 179,90 and R$ 224,90, billing period not stated (copy of 17 Dec 2026) — [App Store BR](https://apps.apple.com/BR/app/id570060128)
- **Brilliant**: individual US$ 15/month, or US$ 12/month on the annual plan; mathematics from fractions to calculus — [Brilliant Premium](https://brilliant.org/premium/)
- Brilliant lists **English as its only app language**; Brazilian in-app prices range from R$ 80,00 to R$ 679,00, billing periods not stated (copy of 2 Nov 2026) — [App Store BR](https://apps.apple.com/BR/app/id913335252)
- **Math Academy**: US$ 49/month per student — [Math Academy](https://www.mathacademy.com/)
- Math Academy covers 4th grade to university (linear algebra, multivariable calculus, proof, mathematics for machine learning); no free trial, but full refund within 30 days — [FAQ](https://www.mathacademy.com/faq)
- Math Academy method: 30-45 min adaptive diagnostic, worked example then up to 5 problems, advance after two correct in a row, spaced review, XP tied to work completed, timed quiz every 150 XP, weekly leagues with opt-out — [How it works](https://www.mathacademy.com/how-it-works)
- **Photomath**: free camera solver with step-by-step explanations, Portuguese included; "Photomath Plus" items from R$ 14,90 to R$ 51,90, periods not stated (copy of 1 Nov 2026) — [App Store BR](https://apps.apple.com/BR/app/id919087726)
- **Matific**: kindergarten to 9th grade, Portuguese included; R$ 59,90 for 1 month, R$ 244,90 for 1 year (copy of 10 Dec 2026) — [App Store BR](https://apps.apple.com/BR/app/id1440019986)
- **Descomplica**: "Combo Matemática 2027" 12x R$ 59,90 (R$ 718,80); "Enem 2027" 12x R$ 69,90 (R$ 838,80), or 12x R$ 48,90 with coupon BOASFESTAS (read 25 Dec 2026) — [Descomplica](https://descomplica.com.br/assinatura/descomplica-especial-de-ferias/)
- **Estratégia (ITA)**: ITA package 12 months at 12x R$ 324,75, 24 months at 12x R$ 438,41; single Matemática I, II or III interactive courses 12x R$ 33,33 each — [Estratégia Militares](https://militares.estrategia.com/concursos/cursos/ita/)

### Inferences
- The gap to fill: no login, works offline after first visit, one continuous pt-BR path from elementary to ENEM, ITA and applied topics, with step-level feedback. MEC Enem already covers "free ENEM questions", so a question bank alone would not stand out.
- The ITA level is where the Brazilian paid options checked are most expensive (R$ 3.897 for 12 months, i.e. 12 x R$ 324,75), so free ITA material has clear value.
- Math Academy's method (diagnostic, mastery rule, spaced review) is the closest model for the learning engine; its XP rewards work completed rather than minutes, which also fits the Brazilian rules in section 6.

### Gaps
- MECFlix and Hora do Enem: only older articles surfaced and neither recent MEC Enem article mentions them. I could not confirm whether they still run.
- Khan Academy's pt-BR grade list, ENEM course and higher-mathematics coverage: its pages returned no content to the reader.
- Level covered by Duolingo Math in pt-BR: not stated in the pages read.
- Portal da OBMEP and other free Brazilian options were not opened in detail.
- App Store prices may change and often lack a billing period.

## 2. Mathematics rendering

### Takeaway
KaTeX is far lighter and outputs MathML for screen readers by default; MathJax 4 has richer accessibility tools but ships no Portuguese speech. Native MathML now works in all major current browsers, so it is a realistic base or fallback.

### Cited Findings
Sizes below were measured by me on 25 Dec 2026 from the published npm packages (gzip level 9).

| Library | Version (date) | Licence | Main file, raw / gzip |
|---|---|---|---|
| [KaTeX](https://registry.npmjs.org/katex) | 0.19.2 (25 Dec 2026) | MIT | 273 KB / 76 KB, plus CSS 3.5 KB gzip and 20 WOFF2 fonts totalling 260 KB |
| [MathJax](https://registry.npmjs.org/mathjax) | 4.1.3 (3 Jul 2026) | Apache-2.0 | tex-chtml.js 997 KB / 281 KB; tex-svg.js 1.85 MB / 615 KB |
| [Temml](https://registry.npmjs.org/temml) (TeX to MathML only) | 0.14.1 (9 Dec 2026) | MIT | 169 KB / 50 KB, plus about 3 KB CSS |

- KaTeX's default output `htmlAndMathml` "Outputs HTML for visual rendering and includes MathML for accessibility" — [KaTeX options](https://katex.org/docs/options). I ran 0.19.2 and confirmed it: the output holds MathML, and the visual HTML is marked `aria-hidden="true"` — [package](https://registry.npmjs.org/katex)
- MathJax 4 turns speech and the expression explorer on by default in its combined components, supports Nemeth and Euro Braille, and lets users step through sub-expressions; Braille support varies by screen reader — [MathJax 4.1 accessibility](https://docs.mathjax.org/en/v4.1/basic/accessibility.html)
- MathJax documentation lists speech locales en, fr, es, de and it — [options](https://docs.mathjax.org/en/v4.1/options/accessibility.html). The 4.1.3 package contains more (af, ca, da, hi, ko, nb, nn, sv) but **no Portuguese file** — [package](https://registry.npmjs.org/mathjax)
- Native MathML: Baseline "Widely available" since 12 Jul 2025; Chrome and Edge from 109 (Jan 2023), Firefox 4, Safari 5.1, iOS Safari 5 — [web-features explorer](https://web-platform-dx.github.io/web-features-explorer/features/mathml)
- caniuse shows 96.1% global support; Opera Mini and UC Browser do not support it — [caniuse](https://caniuse.com/mathml)

### Inferences
- Best fit: KaTeX with default output, self-hosted and cached for offline use. Rendering at build time would avoid sending the JavaScript for static lessons.
- Because MathJax would speak formulas in another language, it does not solve pt-BR audio by itself. Pair each important formula with a short pt-BR description in the text.
- KaTeX 0.19.2 came out on the day of this research. Pin a tested version.

### Gaps
- No current independent speed benchmark was found; I measured size, not speed.
- No real-device test with TalkBack, VoiceOver or NVDA in pt-BR. MathCAT 0.7.7 is in the [NVDA add-on store](https://addonstore.nvaccess.org/), but I could not confirm Portuguese speech there.

## 3. Interactive tools, input and answer checking

### Takeaway
JSXGraph, Mafs, Three.js, MathLive and math.js have permissive licences and suit a free site. GeoGebra and Desmos carry licence limits that make them poor foundations. For checking answers, start light (math.js) and avoid loading full algebra engines on phones by default.

### Cited Findings
Versions, licences and dates come from each linked npm record; sizes are my measurements of those packages on 25 Dec 2026.

| Tool | Version (date) | Licence | Raw / gzip | Note |
|---|---|---|---|---|
| [JSXGraph](https://registry.npmjs.org/jsxgraph) | 1.14.4 (4 Dec 2026) | MIT or LGPL-3.0+ | 997 KB / 258 KB | Active |
| [Mafs](https://registry.npmjs.org/mafs) | 0.21.0 (20 Oct 2024) | MIT | 64 KB / 15 KB | Needs React 18+; no stable release since Oct 2024 |
| [Three.js](https://registry.npmjs.org/three) | 0.188.0 (21 Dec 2026) | MIT | core + module 2.18 MB / 430 KB | Active; before tree-shaking |
| [MathLive](https://registry.npmjs.org/mathlive) | 0.111.4 (31 Oct 2026) | MIT | 847 KB / 228 KB | Active; bundle contains a `pt` locale |
| [Compute Engine](https://registry.npmjs.org/@cortex-js/compute-engine) | 0.237.0 (24 Dec 2026) | MIT | **7.24 MB / 2.26 MB** (main entry plus static imports) | Three releases in two days (0.235 to 0.237); changelog lists behaviour changes |
| [math.js](https://registry.npmjs.org/mathjs) | 15.3.0 (23 Nov 2026) | Apache-2.0 | 654 KB / 177 KB | Active |
| [Nerdamer](https://registry.npmjs.org/nerdamer) | 2.1.0 (20 Nov 2026) | Apache-2.0 | 698 KB / 179 KB | 2.0.0 on 2 Oct 2026; release notes say solving inequalities is not supported yet |
| [nerdamer-prime](https://registry.npmjs.org/nerdamer-prime) | 1.5.0 (24 Jul 2026) | MIT | 484 KB / 178 KB | Community fork of the 1.x line |
| [Algebrite](https://registry.npmjs.org/algebrite) | 1.4.0 (**14 Apr 2021**) | MIT | 851 KB / 168 KB | No release for over five years |
| [Pyodide](https://registry.npmjs.org/pyodide) | 314.0.8 (13 Nov 2026), Python 3.14.2 | MPL-2.0 | core about 6.3 MB gzip | Plus [SymPy 1.14.0](https://pypi.org/pypi/sympy/json) 6.3 MB (BSD) and [mpmath](https://pypi.org/pypi/mpmath/json) 0.57 MB: **about 13 MB total** |

- The nerdamer-prime README says the original Nerdamer was archived — [nerdamer-prime](https://registry.npmjs.org/nerdamer-prime); **this is out of date**, since [Nerdamer](https://registry.npmjs.org/nerdamer) released 2.x in late 2026.
- **GeoGebra** (licence updated Nov 2025): source code under EUPL v1.2, but installers and web services are non-commercial only, and language files, documentation and interface images are CC BY-NC-SA. Commercial use includes paid materials and use that helps secure **advertising or sponsorship revenue**. "Made with GeoGebra®" attribution and a link are required — [GeoGebra licence](https://geogebra.org/license)
- **Desmos API**: v1.12, needs an API key, supports pt-BR and has Braille and audio options — [Desmos API](https://www.desmos.com/api?lang=en)
- Desmos API terms v1.0 (11 Jul 2025): the free trial tier is for "personal, non-commercial use" or a 90-day internal test; **use in an application that end users access in production counts as commercial** and needs a paid plan or written addendum — [api-terms.md](https://github.com/desmosinc/policies/blob/main/api-terms.md)
- Desmos began retiring its public demo key on 22 Sep 2025 — [Desmos API announcements](https://groups.google.com/g/desmos-api-announce/c/fAvghiKr3uQ)

### Inferences
- Rule out Desmos: a public site appears to need a paid plan, which conflicts with "no paid services".
- GeoGebra is safest as an outbound link. Embedding is a risk if the site ever takes ads, sponsorship or payment.
- Suggested set: JSXGraph for geometry and graphs (no React needed), MathLive only on screens with typed answers, Three.js only on spatial-geometry screens.
- Suggested answer checking, in order: exact comparison of normalised integers, fractions and decimals (accepting the Brazilian comma); then numeric comparison at several points with math.js, respecting the domain; a symbolic engine only for the few items that need it. Numeric comparison is evidence of equivalence, not proof.
- Many ENEM and ITA first-phase items are multiple choice and need no algebra engine. Pyodide/SymPy fits better for verifying the question bank before publishing.

### Gaps
- No comparative accuracy test was run; I only confirmed that Nerdamer 2.1.0 reduces two simple identities to 0.
- GitHub repository activity could not be queried from this session, so maintenance status rests on npm release dates.
- The GeoGebra page does not address embedding on third-party sites directly. Ask office@geogebra.org before embedding.

## 4. Offline use, saving on the phone, and hosting

### Takeaway
Offline use is feasible without a server, but iPhone Safari can delete progress after seven days of browser use without interaction. The site should encourage adding it to the Home Screen, request persistent storage, and always offer export/import. Cloudflare Pages has the more generous published free limits.

### Cited Findings
- Safari deletes script-created data when an origin has had no user interaction "in the last seven days of browser use" and cross-site tracking prevention is on — [MDN](https://developer.mozilla.org/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria) (modified 5 Jan 2026)
- The rule covers IndexedDB, LocalStorage, and service worker registrations and caches. Home Screen web apps "are not part of Safari and thus have their own counter of days of use", and WebKit does not expect their first-party data to be deleted — [WebKit, 24 Mar 2020](https://webkit.org/?p=10218)
- From Safari/iOS 17, `navigator.storage.persist()` is available; WebKit grants it by heuristics "like whether the website is opened as a Home Screen Web App". Eviction is per origin, least recently used first — [WebKit storage policy](https://webkit.org/?p=14403)
- Firefox shows a permission prompt for persistent storage; Safari and most Chromium browsers decide silently from the user's history with the site — [MDN](https://developer.mozilla.org/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria)
- Quotas: about 60% of disk per origin in Chromium and in Safari 17+; Firefox best-effort is the smaller of 10% of disk or 10 GiB; localStorage only 5 MiB; private-mode data is usually deleted when the session ends — [MDN](https://developer.mozilla.org/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria)
- Helper libraries: [idb](https://registry.npmjs.org/idb) 8.0.4 (6 Oct 2026, ISC), [Dexie](https://registry.npmjs.org/dexie) 4.4.7 (19 Oct 2026, Apache-2.0), [workbox-build](https://registry.npmjs.org/workbox-build) 7.4.1 (4 May 2026, MIT)
- **Cloudflare Pages Free**: 500 builds/month, 20,000 files per site, 25 MiB per file, 100 custom domains per project (updated 28 Nov 2026) — [limits](https://developers.cloudflare.com/pages/platform/limits)
- Cloudflare: "On both free and paid plans, requests to static assets are free and unlimited" — [Functions pricing](https://developers.cloudflare.com/pages/functions/pricing)
- **GitHub Pages**: published site up to 1 GB, soft 100 GB/month bandwidth, soft 10 builds/hour; not "intended for or allowed to be used as a free web-hosting service" to run a business or e-commerce site — [GitHub limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits)

### Inferences
- Store progress in IndexedDB, not localStorage. Show the date of the last backup and offer a one-tap export file, with a versioned format and import validation.
- Do not promise that progress is permanent. Clearing the browser, private mode, a new phone or storage pressure can all lose it.
- A free, ad-free educational site fits GitHub Pages; if it might ever sell anything, choose Cloudflare Pages.
- Download lessons by module, so the first visit stays small on mobile data.

### Gaps
- Cloudflare's [plans page](https://www.cloudflare.com/plans.md) neither permits nor forbids commercial use on the Free plan. The full terms of service were not reviewed.
- The Home Screen exemption statement is from 2020; I found no newer WebKit text confirming it for current iOS. Test on a real iPhone.

## 5. Accessibility

### Takeaway
Aim for ABNT NBR 17225:2025, which follows WCAG 2.2 A/AA. The points that shape this site most are target size, optional time limits, no colour-only feedback, pausable motion, alternatives to dragging and readable mathematics.

### Cited Findings
- WCAG 2.2 became a Recommendation on 5 Oct 2023 and added nine criteria, including 2.5.7 Dragging Movements (AA), 2.5.8 Target Size Minimum (AA) and 3.3.7 Redundant Entry (A) — [W3C](https://w3.org/WAI/standards-guidelines/wcag/new-in-22/). The current text is dated 12 Dec 2024 — [WCAG 2.2](https://www.w3.org/TR/WCAG22/)
- Target size (2.5.8, AA): at least 24 by 24 CSS pixels, with exceptions for spacing, equivalent control, inline text, browser-controlled size and essential presentation — [W3C](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html)
- Dragging (2.5.7, AA): an action that uses dragging needs a single-pointer alternative — [W3C](https://w3.org/WAI/standards-guidelines/wcag/new-in-22/)
- Time limits (2.2.1, A): users must be able to turn off, adjust or extend them, unless an exception applies, such as timing that is essential — [WCAG 2.2](https://www.w3.org/TR/WCAG22/)
- Colour (1.4.1, A): not the only means of conveying information. Contrast: 4.5:1 for text, 3:1 for large text and for controls and needed graphics. Reflow at 320 CSS px (1.4.10, AA) — [WCAG 2.2](https://www.w3.org/TR/WCAG22/)
- Motion: automatic movement over 5 seconds must be pausable (2.2.2, A); interaction-triggered animation can be disabled (2.3.3, AAA) — [WCAG 2.2](https://www.w3.org/TR/WCAG22/)
- **ABNT NBR 17225:2025**, first edition, 11 Mar 2025, based on WCAG 2.2: 24 px targets required and 44 px recommended; adjustable time limits required. "Regular" conformity means meeting all requirements (levels A and AA); "full" conformity adds the recommendations or a justification for each one not met — [full text hosted by the Câmara](https://www2.camara.leg.br/a-camara/estruturaadm/gestao-na-camara-dos-deputados/responsabilidade-social-e-ambiental/acessibilidade/pdfs/ABNTNBR17225AcessibilidadeDigitalparaWeb.pdf)
- **LBI (Lei 13.146/2015) art. 63**: "É obrigatória a acessibilidade nos sítios da internet mantidos por empresas com sede ou representação comercial no País" or by government bodies, "conforme as melhores práticas e diretrizes de acessibilidade adotadas internacionalmente." § 1º: "Os sítios devem conter símbolo de acessibilidade em destaque." — [Planalto](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2015/lei/l13146.htm)
- CGI.br's 2026 technical note calls art. 63 vague and recommends NBR 17225 and NBR 17060 (mobile) as the references — [CGI.br](https://cgi.br/media/docs/publicacoes/4/pt-br/20260619123116/Nota%20tecnica%20CGIbr%20sobre%20recomendacoes%20de%20normas%20tecnicas%20para%20acessibilidade%20digital.pdf)
- The federal digital-accessibility page still links to eMAG and also lists NBR 17225 and NBR 17060 — [Governo Digital](https://www.gov.br/governodigital/pt-br/acessibilidade-e-usuario/acessibilidade-digital)

### Inferences
- Use 44 px answer buttons; the 24 px value is a floor.
- Make every timed mode optional, with "sem tempo" as the default. A real-exam simulation can argue that timing is essential, but should still offer an untimed version.
- Mark right and wrong with icon plus text plus colour. Respect `prefers-reduced-motion`. Give draggable graphs buttons or number fields as well.
- Art. 63 names companies and government bodies, so a site run by an individual may fall outside its wording. Following NBR 17225 is still the sound choice. **Lawyer to confirm.**

### Gaps
- No official statement was found that NBR 17225 replaces eMAG, and the current eMAG version was not confirmed.
- No rule specific to mathematical notation was visible in the part of NBR 17225 read; the final section and annexes were cut off.

## 6. Law: ECA Digital, LGPD and exam questions

### Takeaway
The ECA Digital has been in force since 17 March 2026 and can reach a children's learning site: no educational exemption was found. Loot boxes should be avoided entirely, and streaks should not reward time spent. Storing progress only on the device greatly reduces LGPD exposure. Inep publishes ENEM exams under a no-derivatives licence, so adapting questions is a legal risk.

**This is not legal advice. Statutory quotes are short extracts from the official pages; the full articles must be read before relying on them.**

### Cited Findings

#### ECA Digital (Lei 15.211/2025)
- In force: art. 41-A, "Esta Lei entra em vigor em 17 de março de 2026." — [Lei 15.211](https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2025/lei/L15211.htm)
- Scope, art. 1º: applies to every technology product or service "direcionado a crianças e a adolescentes no País" or likely to be accessed by them. Likely access depends on: "suficiente probabilidade de uso e atratividade", "considerável facilidade ao acesso", and "significativo grau de risco à privacidade, à segurança ou ao desenvolvimento biopsicossocial" — [Lei 15.211](https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2025/lei/L15211.htm)
- ANPD's supplier guide (v1.0, Oct 2026) says all three conditions must be present together for likely access (p. 30), and that electronic games are legally presumed likely to be accessed (pp. 31-32). It lists "recompensas, gamificação" among attractiveness factors (p. 36) — [ANPD guide](https://www.gov.br/anpd/pt-br/centrais-de-conteudo/materiais-educativos-e-publicacoes/guia-fornecedores-de-produtos-ou-servicos-de-tecnologia-da-informacao.pdf/@@display-file/file)
- The same guide refers to differentiated treatment for platforms "de natureza estritamente educativa, profissional ou de interesse público" (p. 9). A provider's self-assessment does not bind ANPD (p. 33) — [ANPD guide](https://www.gov.br/anpd/pt-br/centrais-de-conteudo/materiais-educativos-e-publicacoes/guia-fornecedores-de-produtos-ou-servicos-de-tecnologia-da-informacao.pdf/@@display-file/file)
- Duties include the most protective privacy settings by default (art. 7º) and "configurações que evitem o uso compulsivo" (art. 8º, IV) — [Lei 15.211](https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2025/lei/L15211.htm)
- **Time-based rewards**: art. 17, § 4º, II sets a default limit on features that artificially extend use, naming "recompensas pelo tempo de uso" — [Lei 15.211](https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2025/lei/L15211.htm)
- Decreto 12.880 (18 Mar 2026), art. 9º, sole paragraph, lists mechanisms that encourage excessive use: "a ocultação de pontos naturais de parada", "o acionamento de novos conteúdos sem solicitação", "a oferta de recompensas pelo tempo de uso" and "o aparecimento de notificações excessivas" — [Câmara](https://www2.camara.leg.br/legin/fed/decret/2026/decreto-12880-18-marco-2026-798813-publicacaooriginal-178481-pe.html)
- The government Q&A (30 Jul 2026) also names "recompensas imprevisíveis que estimulam comportamento compulsivo" as a prohibited manipulative practice — [MJ](https://www.gov.br/mj/pt-br/assuntos/sua-protecao/sedigi/eca-digital/perguntas_respostas_eca_digital_30072026.pdf)
- **Loot boxes**: art. 20, "São vedadas as caixas de recompensa (loot boxes) oferecidas em jogos eletrônicos" directed at, or likely to be accessed by, children and teenagers. The definition (art. 2º, IV) involves acquisition "mediante pagamento" of random items — [Lei 15.211](https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2025/lei/L15211.htm)
- Profiling children for targeted advertising is banned (arts. 22 and 26); fines reach R$ 50 million per violation (art. 35) — [Lei 15.211](https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2025/lei/L15211.htm)
- Proportionality: art. 39 applies listed duties according to the product's features, degree of control over content, number of users and provider size — [Lei 15.211](https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2025/lei/L15211.htm). Transparency reports apply above 1 million users under 18 — [MJ](https://www.gov.br/mj/pt-br/assuntos/sua-protecao/sedigi/eca-digital/perguntas_respostas_eca_digital_30072026.pdf)
- Age checks: ANPD's final guide (version 3, Dec 2026) focuses on app stores, operating systems and prohibited content; other cases "podem ser considerados como de baixo risco" (p. 44) — [ANPD age guide](https://www.gov.br/anpd/pt-br/centrais-de-conteudo/materiais-educativos-e-publicacoes/guia-mecanismos-de-afericao-de-idade.pdf/@@display-file/file)
- Timetable: adaptation period extended to March 2027; enforcement stage from January 2027 focused on age assurance — [ANPD](https://www.gov.br/anpd/pt-br/assuntos/eca-digital/eca-digital-english) (the page has inconsistent update dates)

#### LGPD (Lei 13.709/2018)
- Art. 14: processing must serve the child's best interest; children's data needs specific, prominent consent from a parent or guardian (§ 1º), with narrow exceptions (§ 3º); games and apps may not demand more data than strictly necessary (§ 4º); information must be simple and accessible (§ 6º). Paraphrased — [Lei 13.709](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm)
- Art. 5º, I: personal data is "informação relacionada a pessoa natural identificada ou identificável" — [Lei 13.709](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm)

#### Copyright (Lei 9.610/1998) and exam questions
- Not protected (art. 8º): "as idéias, procedimentos normativos, sistemas, métodos, projetos ou conceitos matemáticos como tais" (I), and "os textos de tratados ou convenções, leis, decretos, regulamentos, decisões judiciais e demais atos oficiais" (IV) — [Lei 9.610](https://www.planalto.gov.br/ccivil_03/leis/l9610.htm)
- In science, protection covers form, "não abrangendo o seu conteúdo científico ou técnico" (art. 7º, § 3º) — [Lei 9.610](https://www.planalto.gov.br/ccivil_03/leis/l9610.htm)
- Prior express authorisation is required for reproduction (art. 29, I) and adaptation (III). Limited exceptions cover quotation for study or criticism (art. 46, III) and "pequenos trechos" within a new work (VIII) — [Lei 9.610](https://www.planalto.gov.br/ccivil_03/leis/l9610.htm)
- **Inep's position on the page**: the ENEM exams page (1998 to 2026) carries the footer "Todo o conteúdo deste site está publicado sob a licença Creative Commons Atribuição-SemDerivações 3.0 Não Adaptada" (CC BY-ND 3.0); no separate notice on the items was found — [Inep](https://www.gov.br/inep/pt-br/areas-de-atuacao/avaliacao-e-exames-educacionais/enem/provas-e-gabaritos)
- An open-source project's review (Nov 2026) read this the same way: literal use with credit, excluding third-party material inside questions; it treated OBMEP material as all rights reserved and found no open licence for universities. Secondary source, not legal authority — [lista-livre PR 6](https://github.com/gus-aguiar/lista-livre/pull/6)

### Inferences
- A site for elementary pupils is probably "directed" at children, so assume coverage. Calling the product a "game" makes it harder to argue otherwise, given the presumption for games.
- Safer gamification: reward mastery and correct reasoning, not minutes. Show a clear "you can stop here" point after each lesson. No autoplay, no random rewards even when free, no paid items, few or no notifications.
- Streaks are **not named** in the texts read. A daily streak that punishes absence is the riskiest version; a weekly goal, free pauses and an off switch are safer.
- With no account, analytics, ads or third-party scripts, and progress held on the device, the operator receives very little personal data. The host may still log IP addresses, so publish a short pt-BR privacy notice. Export files are user-controlled, but may contain a nickname.
- Exam questions, from safest to riskiest: (1) original questions on the same mathematics; (2) ENEM items reproduced literally, with credit to Inep, exam year and licence link; (3) reworded ENEM items or ITA items without permission.
- Splitting an ENEM item into interactive steps, redrawing its figure or changing its text might count as a derivative. Keep the original intact and place an original solution beside it.

### Gaps
- **Points for a lawyer:** whether this site is a "game" or a "strictly educational" platform under the ECA Digital; which duties remain for an individual, non-profit operator (including parental supervision tools without accounts); streak design; whether device-only storage counts as processing by the operator; whether exam questions are "atos oficiais"; whether the CC BY-ND footer covers the exam PDFs and permits display inside an app.
- No court decision or formal Inep opinion on reusing exam questions was found.
- ITA: its websites were unreachable from this session, so its copyright position is unverified. Treat ITA questions as needing permission.
- Planalto pages were blocked for direct download and were read through a page-reading tool that returns short extracts, not full articles. The LGPD and LBI pages were read only in their first 100,000 characters.
- No ANPD text applying the ECA Digital to a free, account-free mathematics site was found.

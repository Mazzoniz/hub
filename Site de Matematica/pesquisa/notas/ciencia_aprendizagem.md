# Learning-science evidence for a gamified, adaptive pt-BR mathematics platform

How to read these notes:
- Evidence as found on 25 Dec 2026. Sources were read through a page-extraction tool, so figures come from extracted text, not from a line-by-line reading of every PDF.
- **[abstract]** = only an abstract, catalogue record or summary was seen. **[secondary]** = a reliable source reporting someone else's result.
- g and d are standardised mean differences. Effects from short, researcher-made tests are usually larger than effects on standardised tests, so do not rank techniques by g alone.
- "Inferences" are design rules or calculations by this researcher. They are not published findings.

## 1. Which learning techniques work in mathematics, how large are the effects, and where do they fail?

### Takeaway
Worked examples, spaced and interleaved practice, step-level feedback and high-success practice are the best-supported core. Mathematics-specific effects are mostly modest (about 0.2 to 0.5), and pure retrieval practice is weaker in mathematics than its general reputation suggests. Support must fade: high guidance helps novices (d = +0.51) and hurts advanced learners (d = -0.43).

### Cited Findings

**Spacing and retrieval**
- Spaced vs massed practice in mathematics: g = 0.28 (27 studies, 53 effects). Isolated learning: g = 0.43 (10 studies, 27 effects). Embedded in a course: g = 0.24 (17 studies, 26 effects). The authors say it may be smaller than in other domains. [abstract] — [Murray, Horner & Göbel 2025](https://eprints.whiterose.ac.uk/id/eprint/229807)
- Testing vs restudy in mathematics: g = 0.18 (7 studies, 32 effects), confidence interval crosses zero, "not robust". [abstract] — [Murray et al. 2025](https://eprints.whiterose.ac.uk/id/eprint/229807)
- Year 7 pupils (n = 44 and 55), 12 problems in one session vs three sessions one week apart, test 4 weeks later: d = 0.61 [0.28, 0.92] and d = 0.39 [0.11, 0.66]. Massed practice left pupils overconfident; spaced practice did not. One school; classes not randomised. — [Emeny, Hartwig & Rohrer 2021](https://www.gwern.net/doc/psychology/spaced-repetition/2021-emeny.pdf)
- College students (216 across two experiments): splitting 10 problems over two sessions one week apart gave no benefit at 1 week but a very large one at 4 weeks. Nine problems instead of three in one session (overlearning) gave no benefit at 1 or 4 weeks. [abstract] — [Rohrer & Taylor 2006](https://digitalcommons.usf.edu/psy_facpub/1770/)
- Spaced retrieval in nine university STEM courses: +2.06 percentage points overall [0.16, 3.97], I² = 89%. Without calculus the gain was +1.50 points [-0.18, 3.26], not significant. Calculus: 77.05% spaced vs 71.44% massed. Spacing lowered performance during practice. — [Bego et al. 2024](https://stemeducationjournal.springeropen.com/articles/10.1186/s40594-024-00468-5)
- The best gap grows with the desired retention time but shrinks as a proportion: about 20–40% of a 1-week delay and about 5–10% of a 1-year delay. This was not a mathematics-skill study. [abstract] — [Cepeda et al. 2008](https://pubmed.ncbi.nlm.nih.gov/19076480/)

**Interleaving**
- Preregistered cluster trial, 54 seventh-grade classes, 787 students: interleaved 60.7% vs blocked 37.6% on an unannounced test about one month after review, d = 0.83 [0.68, 0.97]. Dose: eight worksheets of eight problems. IES-funded. Interleaving took more time and time was not equated; it may need initial blocked practice and corrective feedback. — [Rohrer et al. 2019/2020](https://www.gwern.net/doc/psychology/spaced-repetition/2019-rohrer.pdf)
- Meta-analysis: g = 0.34 for mathematics, 0.42 overall, -0.39 for words (blocking better). [abstract] — [Brunmair & Richter 2019](https://pubmed.ncbi.nlm.nih.gov/31556629/)
- **Key counter-evidence:** a full-year trial in 62 Nigerian schools (687 students analysed, Grade 5) found +0.28 SD on short-term tests but +0.03 SD, not significant (about -0.28 to 0.34), on the cumulative end-of-year test. Students 1 SD below the mean gained 0.54 SD on short-term tests; at the 90th percentile the cumulative effect was -0.33 SD. Working paper. Schools were run by the provider whose lessons were modified, and interleaving was not separated from spacing or retrieval. — [Kremer et al., NBER 31853](https://nber.org/system/files/working_papers/w31853/w31853.pdf); [Dec 2025 version](https://dil.uchicago.edu/wp-content/uploads/2026/02/Desirable-difficulties.pdf)
- German third-graders (n = 236, 14 lessons on subtraction strategies): faster growth in adaptive strategy use with interleaving (slope 0.79 vs 0.29, p < .001). Prior arithmetic knowledge did not significantly moderate the benefit. — [EJPE 2023](https://link.springer.com/article/10.1007/s10212-023-00723-3)

**Worked examples, fading and cognitive load**
- Worked examples on mathematics performance: g = 0.48 (55 studies, 181 effects). Correct-only examples beat incorrect-only or mixed sets. Adding self-explanation prompts *reduced* the benefit in this analysis. No CI was visible. — [Barbieri et al. 2023](https://link.springer.com/content/pdf/10.1007/s10648-023-09745-1.pdf)
- Expertise reversal (60 studies, 88 effects). High vs low assistance: low prior knowledge d = +0.505 [0.260, 0.750]; high prior knowledge d = -0.428 [-0.647, -0.209]. Difference = 0.971 [0.631, 1.312]. Very heterogeneous (I² about 88–91%), few primary-school studies, all subjects not only mathematics. — [Tetzlaff et al. 2025](https://d-nb.info/1398457086/34)
- Adaptive fading of examples (support withdrawn according to the learner's performance) beat fixed fading and pure problem solving in one lab and one classroom experiment with a geometry Cognitive Tutor. Effect sizes not seen. [abstract] — [Salden et al. 2010](https://link.springer.com/doi/10.1007/s11251-009-9107-8)
- The direction of fading is contested. In 232 engineering students, forward fading and problem solving *beat* backward fading on near transfer; richer "meta-level" feedback helped backward fading. — [Moreno, Reisslein & Ozogul 2009](https://faculty.engineering.asu.edu/mre/wp-content/uploads/sites/31/2020/02/MoRO09.pdf)
- The WWC algebra guide rates "use solved problems" as only *minimal* evidence, "use structure" as minimal, and "choose among alternative strategies" as *moderate*. — [WWC guide 20](https://ies.ed.gov/ncee/WWC/PracticeGuide/20)

**Problem solving before instruction (productive failure)**
- Problem solving first vs instruction first: g = 0.36 [0.20, 0.51] (53 studies, 166 comparisons); 0.37–0.58 when implemented faithfully. Learners in Grades 2–5 showed the reverse, favouring instruction first. The often-quoted bias-corrected 0.87 is an upward correction and should be treated with caution (researcher's judgement). [abstract] — [Sinha & Kapur 2021](https://ersearch2.cvtisr.sk/vufind/SummonRecord/FETCH-LOGICAL-c407t-93f17c4244f0a3c39bd4ecc1c713834ae60096b53e29597f51f4a4b5ce454bfe3)

**Mastery learning, feedback and tutoring systems**
- Mastery learning: +5 months average progress, +6 in mathematics and science; 80 studies but *low* evidence security. The mastery bar is usually 80–90%, with about 80% linked to more successful approaches. — [EEF Toolkit](https://educationendowmentfoundation.org.uk/education-evidence/teaching-learning-toolkit/mastery-learning)
- Feedback, all subjects: d = 0.48 [0.44, 0.51] after outlier removal (435 studies); 17% of effects were negative. High-information feedback d = 0.99 (k = 42), corrective d = 0.46 (k = 238), reward/punishment d = 0.24 (k = 39). Motivation d = 0.33. High heterogeneity and signs of publication bias. — [Wisniewski, Zierer & Hattie 2020](https://pmc.ncbi.nlm.nih.gov/articles/PMC6987456)
- Tutoring vs no tutoring: human d = 0.79, intelligent tutoring systems d = 0.76, so the famous "2 sigma" was not confirmed. [abstract] — [VanLehn 2011](https://eric.ed.gov/?id=EJ946764)
- ASSISTments homework (immediate feedback plus teacher reports), Grade 7, Maine: TerraNova mean 690.79 vs 681.95, WWC improvement index +7 percentile points; meets standards without reservations. The sample was 93% white. — [WWC review of Roschelle et al. 2016](https://ies.ed.gov/ncee/wwc/Study/86375). A 63-school replication in North Carolina exists, but the IES page viewed still listed no outcomes. — [IES](https://ies.ed.gov/use-work/awards/efficacy-assistments-online-homework-support-middle-school-mathematics-learning-replication-study)

**Deliberate practice and amount of practice**
- Deliberate practice explained 4% of performance variance in education (26% games, 21% music, 18% sports). [abstract] — [Macnamara et al. 2014](https://pubmed.ncbi.nlm.nih.gov/24986855/)
- In 27 datasets (about 7,000 learners), learners went from about 65% to 80% correct in about 7–8 attempts per skill. Strong starters needed fewer than 4, weak starters often more than 13. Per-attempt gain was about 2.6 points in the fastest quarter and 1.7 in the slowest. [secondary] — [Hechinger Report on Koedinger et al. 2023, PNAS](https://hechingerreport.org/proof-points-the-myth-of-the-quick-learner/)
- **Contested in 2026:** re-analysis of the same 27 datasets found that estimated variation in learning rate rises by a median 118%, or several times, depending on which observations are included. [abstract, preprint] — [arXiv 2605.01690](https://arxiv.org/abs/2605.01690)

### Inferences
- **Lesson sequence:** short explanation, 1–2 correct worked examples, completion problem, independent problems, then mixed review. Skip examples when the diagnostic or recent answers show competence.
- **Fade by performance, not by lesson count.** For example, remove one supported step after an unaided success and restore it after two failures. The exact numbers are a design choice to test.
- **Do not grind.** Stop same-day repetition soon after success, then return on other days. A starting schedule of roughly 2, 7, 21 and 60 days is compatible with Cepeda's proportions but is not a tested mathematics schedule. By calculation, 5–10% of one year is about 18–36 days.
- **Block first, then interleave** confusable types (area/perimeter; permutation/combination; percent of/percent change). For advanced ITA students keep long, focused problem blocks as well, because the Nigerian result warns of possible harm at the top.
- **Tell learners** that mixed review feels harder and lowers in-session accuracy.
- **Productive failure** suits upper-level conceptual topics. It should not be the default for learners rebuilding elementary foundations.
- Budget 4–15 practice opportunities per skill, not a fixed quantity.

### Gaps
- No pooled, mathematics-only estimate for cognitive-load design as a whole was found.
- No trial covers the full path from weak elementary skills to ENEM or ITA. Advanced olympiad-style learning is thinly covered.
- Full CIs for Murray et al. and Barbieri et al., and effect sizes for Salden et al., were not accessible.

## 2. Which spaced-repetition scheduler suits mathematical skills?

### Takeaway
FSRS predicts flashcard recall far better than older formulas and has permissively licensed code. But no trial was found showing that FSRS, SM-2, Leitner or half-life regression schedules *mathematical skills* better than a simple expanding schedule. Schedule the skill, not the question, and use a new question each time.

### Cited Findings
- Flashcard benchmark (about 350 million evaluated Anki reviews, 10,000 users). Log loss, lower is better: FSRS-7 0.3401; FSRS-6 0.3460; FSRS-7 with default parameters 0.3620; simple average 0.3945; half-life regression 0.4694. AUC: FSRS-7 0.717, FSRS-6 0.703, HLR 0.637. — [srs-benchmark README](https://github.com/open-spaced-repetition/srs-benchmark)
- A **zero-parameter moving average** scored 0.3369 in log loss, as good as FSRS-7 (0.3401), though its AUC was lower (0.700 vs 0.717). — [srs-benchmark README](https://github.com/open-spaced-repetition/srs-benchmark)
- FSRS-6 beat SM-2 for 99.6% of collections, but SM-2 was never designed to output probabilities, so the author says there is no truly fair comparison. The author is an FSRS developer. This measures *prediction*, not learning gains. — [Expertium benchmark](https://expertium.github.io/Benchmark.html)
- DAS3H is a model built for skills: it combines item difficulty, multiple skills per item and time windows for practice and forgetting. — [Choffin et al. 2019](https://arxiv.org/abs/1905.06873)
- In a *simulation* (500 students × 100 runs, 10 skills, 6-week retention), average probability correct was 0.297 with no review, 0.695 with random review, 0.753 reviewing the skill learned a fixed number of weeks ago, 0.754 with a predicted-success threshold, and 0.814–0.816 when items combined several due skills. No real learners; the simulator used the same model as the scheduler. — [JEDM, multi-skill spacing](https://jedm.educationaldatamining.org/index.php/JEDM/article/download/510/140)

| Option | Data needed | Licence of open code | Fit for mathematics |
|---|---|---|---|
| Leitner / fixed expanding steps | None | Algorithm; easy to write | Good transparent start; no maths-specific trial found |
| SM-2 | Self-rated grade | Not checked | Built for flashcards; self-grading is unnecessary when answers are auto-marked |
| Half-life regression | Large logs for fitting | MIT ([Duolingo README](https://github.com/duolingo/halflife-regression)) | Vocabulary model; weak in the FSRS-run benchmark |
| FSRS | Usable defaults; better when fitted | ts-fsrs, py-fsrs, fsrs4anki: MIT; fsrs-rs, fsrs-optimizer: BSD-3 ([organisation](https://github.com/open-spaced-repetition)) | Good for formulas, facts and definitions; untested for skills |
| DAS3H-type | Logs from many learners | Not checked | Best conceptual fit; not a day-one option |

- Licence files were read directly in each repository. No licence file was found at the root of srs-benchmark, so do not reuse its code without checking. ts-fsrs v6 supports FSRS-7 and lists Node.js 24 or later. — [ts-fsrs](https://github.com/open-spaced-repetition/ts-fsrs)

### Inferences
- **Use two queues.** (a) Facts, formulas and definitions: ts-fsrs with default parameters. (b) Procedures and problem types: a simple skill-level schedule fed by correctness, hints used and difficulty.
- **Make each review do double duty:** choose fresh items that combine two or three due skills. This is the simulation's largest gain beyond ordinary spacing.
- Credit a prerequisite when a harder item uses it successfully, but only partly, since one item is weak evidence for each skill.
- Never repeat the identical question as proof of retention; the learner may remember the answer.
- A lapse should trigger one worked example and an easier variant, not a full restart of the topic.

### Gaps
- No randomised comparison of these schedulers on mathematics skills was found.
- The benchmark tables viewed gave no SM-2 or Leitner log loss.

## 3. How should mastery and adaptivity work, and what can run offline in a browser?

### Takeaway
All common models are computationally light once parameters exist; the real constraint is *data for calibration*. An Elo/Rasch-style ability estimate per skill, expert-set initial difficulty and a prerequisite graph is the most practical start. Mastery should need several unaided successes *plus* a delayed check.

### Cited Findings

**Models**
- Elo: P = 1/(1 + e^-(ability − difficulty)); ability changes by K × (result − P). For k options, P = 1/k + (1 − 1/k)/(1 + e^-(ability − difficulty)). The step can shrink with evidence: U(n) = a/(1 + bn), for example a = 1, b = 0.05. — [Pelánek 2016](https://www.fi.muni.cz/~xpelanek/publications/CAE-elo.pdf)
- Elo needs about 100 or more students for good item difficulties; about 10 answers per student gave a correlation of about 0.8 with true skill in simulation. It suits low-stakes practice, not formal testing, and needs extensions for prerequisites. — [Pelánek 2016](https://www.fi.muni.cz/~xpelanek/publications/CAE-elo.pdf)
- In factual (geography) practice with 91,000 learners, Elo difficulty estimates correlated 0.97 with a standard Rasch estimation; test AUC 0.743 for Elo vs 0.751 for a more complex model. — [Pelánek et al., adaptive practice](https://www.fi.muni.cz/~xpelanek/publications/umuai-adaptive-practice.pdf)
- Knowledge-tracing comparison on nine datasets (AUC): simple regression models won on four, deep learning on five, mainly the larger ones. Example, algebra05: best logistic regression 0.831, DAS3H 0.827, deep model 0.821, PFA 0.769, IRT 0.768. Example, assist09: best regression 0.772, extended BKT 0.759, deep model 0.757, PFA 0.724, IRT 0.692. — [Gervet et al. 2020](https://jedm.educationaldatamining.org/index.php/JEDM/article/download/451/123)

**ALEKS (knowledge spaces)**
- 33 studies, 9,238 students: about equal to traditional instruction overall, g = 0.05 [-0.01, 0.20 as printed]; as a *supplement* to teaching, g = 0.43 [0.02, 0.83]. [abstract] — [Sun et al. 2021](https://docs.opendeved.net/lib/VRV8U8L2)
- An earlier meta-analysis (15 studies, 24 samples) agrees: "as good, but not better than, traditional classroom teaching", with larger effects over shorter use. [abstract] — [Fang et al. 2019](https://digitalcommons.memphis.edu/facpubs/7254)

**Mastery threshold**
- 0.95 is the usual BKT threshold. When knowledge is gradual rather than all-or-nothing, BKT at 0.95 "nearly always declares mastery too early". A consecutive-correct rule works when noise is low; a moving average uses all the history and often agrees above 0.9 with a more complex model. — [Pelánek & Řihák](https://www.fi.muni.cz/~xpelanek/publications/mastery-modeling.pdf)
- An observational study of 543 African students on a WhatsApp maths tutor (49,612 problems) found better next-lesson outcomes at P ≥ 0.98 than at 0.95–0.98 (accuracy estimate +0.041). Correlational. — [EDM 2025](https://educationaldatamining.org/edm2025/proceedings/2025.EDM.short-papers.4/2025.EDM.short-papers.4.pdf)
- Three vs five consecutive correct: both were judged better than knowledge tracing, and five in a row best predicted a *transfer* question. The transfer samples were very small (about 37–74 students). — [Kelly et al. 2015](https://www.educationaldatamining.org/EDM2015/proceedings/poster630-631.pdf)

**Diagnostic length**
- ALEKS college placement: up to 29 scored questions plus one for validation, 314-item bank, mean duration 93.6 minutes. A machine-learned stopping rule cut it to about 21 questions with 0.994 agreement with the full test's placement. It never stops before 5 questions. The authors study their own product. — [Matayoshi, Cosyn & Uzun 2021, McGraw Hill ALEKS](https://link.springer.com/content/pdf/10.1007/s40593-021-00240-8.pdf)

**Target difficulty**
- Evidence conflicts. In a geography system, learners rated questions most appropriate at about 65% success (about 75% in school), yet the *95% target condition gave the best learning and return rate*. — [Perceived difficulty, AIED 2015](https://www.fi.muni.cz/~xpelanek/publications/aied15.pdf); [learning and return](https://www.fi.muni.cz/~xpelanek/publications/umuai-adaptive-practice.pdf)
- In mathematics (207 children, Grades 3–6, six weeks), higher pre-set success led to more problems attempted and larger gains. Maths anxiety fell equally in every group, including control. [abstract] — [Jansen et al. 2013](https://dare.uva.nl/id/789fc422-4935-49ca-bcba-803239522951)

### Inferences

| Model | Runs offline? | Works with one learner's data? | Recommendation |
|---|---|---|---|
| Elo/Rasch | Yes | Yes, if item difficulty is pre-set | **Start here** |
| Prerequisite graph (simplified knowledge space) | Yes | Yes, expert-built | **Start here** |
| BKT | Yes | Only with borrowed parameters | Optional per-skill display |
| PFA / logistic regression | Yes for scoring | Needs pooled logs to fit | Second phase |
| Full IRT | Yes for scoring | Needs calibrated items | ENEM-like simulated tests later |
| Deep models | Possible, not worthwhile | No | Avoid |

- On a device-only site, freeze item difficulty and update only the learner. One person's answers cannot separate "hard item" from "weak learner".
- **Proposed mastery rule (to be validated):** at least 4 of the last 5 correct without hints, across at least two item formats, then a correct answer on a new item after 7 or more days. Show "learned" and "retained" as different states.
- Caution on 0.95 vs 0.98: with illustrative BKT values (start 0.3, learn 0.1, slip 0.1, guess 0.2), three straight correct answers give about 0.98. The guess rate and item quality matter more than the third decimal. Five-option ENEM items have a 20% guess floor, so prefer typed answers for mastery.
- **Proposed diagnostic:** 12–20 questions, about 15–25 minutes, starting mid-graph and moving to prerequisites after errors and dependants after success. Include "não sei" to reduce guessing. Present the result as provisional and correct it through the first week's practice. Allow stopping and resuming.
- Aim for about 80–85% success in ordinary practice, higher for anxious or rebuilding learners, and lower in optional challenge sets. This is a compromise between conflicting studies.
- Expect the platform to *complement* teaching. ALEKS evidence does not support a claim of replacing it.

### Gaps
- No study directly validated a 12–20 item diagnostic for this full Brazilian span.
- No published, reusable difficulty set for a pt-BR elementary-to-ITA skill graph was sought or found here.

## 4. How should hints, feedback and error diagnosis work, and which misconceptions matter most?

### Takeaway
Step-level, explanatory feedback is worth building, but unlimited one-click hints invite abuse. A final hint can work as a worked example when the learner actually studies it. Misconceptions should be recognised by wrong-answer patterns and answered with a targeted contrast.

### Cited Findings

**Hints**
- In a Geometry Cognitive Tutor unit, 36% of student actions were hint abuse, or 14% if rapid successive requests count once. [secondary] — [LearnLab wiki on Aleven et al. 2006](https://learnlab.org/research/wiki/index.php/Help_abuse)
- Students who often gamed the system learned about two-thirds as much as similar students. The study had 70 students; gaming clustered on *difficult* skills among those harmed (12% vs 2% on easy skills, model estimate). — [Baker, Corbett & Koedinger 2004](https://www.cs.cmu.edu/~rsbaker/BCK2004MLFinal.pdf)
- Time spent thinking around a bottom-out hint correlated with learning gain (r about 0.48, n = 18; 0.41, n = 19). So asking for the last hint is not always abuse. Very small and correlational. — [Shih, Koedinger & Scheines 2008](https://www.cmu.edu/dietrich/philosophy/docs/scheines/Shih_Koedinger_Scheines_2008_EDM.pdf)

**Immediate vs delayed feedback**
- 243 high-school students, within-subject trial: posttest 0.65 with immediate feedback, retries and hints vs 0.61 with feedback after the posttest. Significant, but only about d = 0.11 by a rough calculation. The low-prior-knowledge advantage was marginal (p = .10). — [Razzaq et al. 2020](https://pmc.ncbi.nlm.nih.gov/articles/PMC7334720/)
- Feedback on computer-based algebra homework, 246 students in Grades 5–7: no statistically significant effect. — [WWC review of Fyfe 2016](https://ies.ed.gov/ncee/WWC/Study/89953)

**Erroneous examples**
- Explaining and correcting erroneous decimal examples beat problem solving on a *delayed* posttest (Grades 6–7, over 100 students per condition). Effect size and immediate result not visible. [abstract] — [Adams, McLaren et al. 2012](https://rd.springer.com/chapter/10.1007/978-3-642-33263-0_18)
- This conflicts in part with Barbieri et al., where correct-only examples did better on average — [Barbieri 2023](https://link.springer.com/content/pdf/10.1007/s10648-023-09745-1.pdf)

**Self-explanation**
- All subjects: prompts g = 0.55 [0.45, 0.65] (64 studies, 5,917 learners). Prompts about concepts beat metacognitive prompts. — [TUM Clearinghouse on Bisra et al. 2018](https://www.clearinghouse.edu.tum.de/wp-content/uploads/2023/09/CHU-KR-25_ENG_Bisra_2018_Selbsterklaerungen.pdf)
- Mathematics: "small to moderate" immediate gains; evidence on delayed retention or in classrooms is "much more limited". Scaffold the explanation, avoid diverting attention, and ask why correct ideas are right and misconceptions wrong. [abstract/summary] — [Rittle-Johnson, Loehr & Durkin 2017](https://link.springer.com/article/10.1007/s11858-017-0834-z)

**Misconceptions**

| Area | Error | Evidence |
|---|---|---|
| Fractions | 1/12 > 1/2 "because 12 > 2" | At-risk US 4th graders (n = 227): 81% of ordering answers wrong; about 65% of the errors were whole-number thinking — [Malone & Fuchs 2016](https://pmc.ncbi.nlm.nih.gov/articles/PMC5018237) |
| Fractions | "Smallest denominator = biggest fraction", ignoring the numerator | About 18% of errors on eligible items — [same study](https://pmc.ncbi.nlm.nih.gov/articles/PMC5018237) |
| Fractions | 1/3 + 1/2 = 2/5 | Documented in a Brazilian review of 50 works, without a rate — [Silveira, Souza & Powell 2024, Bolema](https://www.scielo.br/j/bolema/a/PppNxcM4KPMxZ36qVKtQjLq/) |
| Negatives | Losing or misplacing the sign | *Most common* algebra error: mean 1.96 per student vs 0.80 arithmetic, 0.77 variable, 0.55 equality (565 Algebra I students) — [Booth et al. 2014](https://files.eric.ed.gov/fulltext/EJ1059995.pdf) |
| Algebra | Errors with variables, equality, operations and properties | Several independently predicted lower end-of-year scores; correlational — [Booth et al. 2014](https://files.eric.ed.gov/fulltext/EJ1059995.pdf) |
| Percentages | Adding successive changes (+20% then +20% = 40%) | US university students: 59% summed, 26% correct (n = 255). Errors fell from 38% to 19% with easier calculations — [Chen & Rao 2007](https://carlsonschool.umn.edu/sites/carlsonschool.umn.edu/files/2024-06/Chen%20and%20Rao%202007.pdf) |
| Probability | "It is random, so all outcomes are equally likely" | Equiprobability bias: 34.0% and 61.9% on two items; conjunction fallacy 53.0% (885 Turkish students, Grades 5–10, master's thesis) — [Mut 2003](https://open.metu.edu.tr/bitstream/handle/11511/13971/index.pdf) |
| Probability | Training may not transfer | Correct answers on one sample-size problem rose from 8% to 42%, but other problems did not clearly improve and some worsened — [Equiprobability review](https://pmc.ncbi.nlm.nih.gov/articles/PMC4310748/) |
| Combinatorics | *Adding* choices instead of multiplying | 40 Brazilian students: only 16.2% of 320 answers correct; no difference between 6th and 9th grade — [Teixeira et al. 2011](https://old.scielo.br/pdf/er/nse1/16.pdf) |

- Fractions: number-line accuracy strongly tracked whole-number errors (probability about 95% at 1 SD below the mean vs 4% at 2 SD above). — [Malone & Fuchs 2016](https://pmc.ncbi.nlm.nih.gov/articles/PMC5018237)
- WWC rates "fractions are numbers" and "why procedures make sense" as *moderate* evidence; proportional reasoning before cross-multiplication ("regra de três") as *minimal*. — [WWC guide 15](https://ies.ed.gov/ncee/WWC/PracticeGuide/15). The later elementary-intervention guide rates number lines as *strong* (14 studies). — [WWC 2021](https://ies.ed.gov/ncee/WWC/Docs/PracticeGuide/WWC2021006-Math-PG.pdf)
- A Bolema systematic review (31 articles, 2012–2017) found that only 23% of empirical studies proposed detailed ways to prevent or handle errors. Responsibility was often placed on students. — [Gris, Palombarini & Carmo 2019](https://www.redalyc.org/journal/2912/291265268012/291265268012.pdf)

### Inferences
- **Hint ladder:** (1) "What is being asked?"; (2) the relevant idea; (3) the next step; (4) full worked solution. After level 4, give a *parallel* problem and do not count the first as mastery.
- Discourage abuse gently: require one attempt or a short pause, show one hint at a time, and offer an easier prerequisite after repeated last-level hints. Avoid public penalties. Heavy hinting signals an item that is too hard.
- **Feedback timing:** immediate and step-level while learning; at the end of the set for simulated ENEM/ITA tests. The timing evidence is thin; what the feedback *explains* appears to matter more.
- Design wrong options and typed-answer checks around named errors, for example "somou os denominadores". Confirm a misconception with a second diagnostic item before labelling it.
- Use correct examples first. Introduce "encontre o erro" later, with the error clearly marked.
- Keep self-explanations short: choose a reason, complete a sentence or name the rule. Do not require one on every step.

### Gaps
- No clear effect size was found for a hint-delay timer or for a specific hint ladder. A relevant LAK 2026 paper on the hint button could not be opened.
- Misconception rates are mostly foreign and task-specific. They should not be quoted as Brazilian prevalence.

## 5. What improves understanding of word problems?

### Takeaway
Teaching learners to recognise a problem's *structure* has the best support. Reading comprehension is a separate bottleneck, also documented in Brazil. Generic "Pólya steps" and decorative pictures have much weaker evidence.

### Cited Findings
- Word-problem interventions for K-12 students with maths difficulties: g = 0.56 [0.40, 0.72] (31 studies, 34 effects). Larger for elementary pupils, researcher-made tests and researcher-delivered teaching. Schema-based *transfer* instruction had larger effects than other models. [abstract] — [Lein, Jitendra & Harwell 2020](https://vufind.lboro.ac.uk/PrimoRecord/cdi_proquest_journals_2338966971)
- WWC: deliberate word-problem instruction has *strong* evidence (18 studies). Teach one type at a time; show the full story and then hide one quantity; use a worked example; fade the visual guide; vary the unknown and add irrelevant data; teach vocabulary; mix old and new types; practise *naming the type without solving*. — [WWC summary](https://ies.ed.gov/ncee/WWC/Docs/PracticeGuide/WWC-PraxGuide-Elementary-Math-Summary-508c.pdf)
- An older synthesis reports very large means (2.64 for problem-structure representation, 1.86 for cognitive strategies) but mixes single-subject designs, so these should not be compared with ordinary g values. [secondary] — [ASHA summary](https://apps.asha.org/EvidenceMaps/Articles/ArticleSummary/496e2014-2b5f-4885-9849-91b50be5a203)
- What makes elementary problems harder (73 studies, 17,406 students): unknown in first vs third position g = 0.87 [0.53, 1.22]; more operations g = -0.91 [-1.59, -0.23]; irrelevant information g = -0.51 [-0.75, -0.27]. Problems needing realistic judgement were hardest (g = -4.26). A familiar setting made no significant difference (g = 0.14 [-0.04, 0.31]). For wording that conflicts with the operation, the extracted estimate and CI have opposite signs, so quote only the direction (harder). — [Vessonen et al. 2024](https://link.springer.com/10.1007/s10648-024-09954-2)
- Pictures (15 studies, Grades 1–6): decorative pictures had null effects in all 4 studies; representational pictures helped in 5 of 14, mostly simple problems; pictures containing essential data were negative in both studies. No pooled effect. — [Vessonen et al. 2026](https://link.springer.com/article/10.1007/s10648-025-10112-5)

**Brazilian research**
- 30 students (5th grade, 8th grade, EJA) in Paraná: most misunderstood *"a mais do que"*, including all ten 5th graders and five of ten 8th graders. "Consecutivos" and "perímetro" also blocked many. 8th graders did about as poorly as 5th graders on vocabulary. — [Pavanello, Lopes & Araújo 2011](https://old.scielo.br/pdf/er/nse1/09.pdf)
- 33 ninth-graders in Paraná: reading difficulty, or the wording itself, prevented understanding and solution. Qualitative. [abstract] — [Ligeski 2013, UFPR](https://acervodigital.ufpr.br/handle/1884/36260)
- 120 children in Recife, Grades 3–5: most could not restate the problem adequately. Identifying the question, operation and numbers was associated with success, but general comprehension did not always predict solving. — [Peralta Marín 2020, UFPE](https://repositorio.ufpe.br/bitstream/123456789/39952/1/TESE%20Leidy%20Johana%20Peralta%20Mar%c3%adn.pdf)
- Problem-solving methodology in one public high school (São Carlos): better meaning-making and engagement. Students began with trial and error, and teacher mediation was essential. No control group. — [Reis & Zuffi 2007, Bolema](https://periodicos.rc.biblioteca.unesp.br/index.php/bolema/article/download/1534/1313/6266)
- ENEM relevance: rational numbers averaged about 9.6 of 45 maths items in 2009–2011 (about 21%); percentages appeared in 58.6% of those, ratio in 24.1%. Old data. — [Silva, Lins Santiago & Câmara dos Santos 2014, Bolema](https://www.redalyc.org/pdf/2912/291232906024.pdf)

### Inferences
- **Problem routine:** (1) What is asked? (2) Which quantities matter, and which do not? (3) What relation or type is this? (4) Draw or fill a diagram; (5) estimate; (6) solve; (7) does the answer fit the story? This gives Pólya's phases concrete, checkable actions.
- Build "classifique sem resolver" exercises and contrast pairs with the same story but different structure.
- Treat vocabulary as a skill: *a mais do que, consecutivo, razão, ao todo, cada, no mínimo, reduzir para* vs *reduzir em*. Do not teach keyword-to-operation shortcuts.
- Use diagrams that show relations (bars, number line, table, tree). Exclude decorative images from question areas.
- Raise difficulty by changing the unknown, adding steps or adding irrelevant data; changing the theme alone does little.
- Offer audio or a simplified statement as *support*, then fade it, since ENEM requires reading the original.

### Gaps
- No Brazilian randomised trial or meta-analysis of schema-based instruction was found; the Brazilian evidence here is small and mostly qualitative.
- No separate pooled effect for Pólya's method was found.
- Schema evidence is concentrated in elementary pupils with difficulties. Transfer to ENEM or ITA problems is an extrapolation.

## 6. Does gamification help, and what are the risks?

### Takeaway
Gamification has a modest average benefit, but motivation effects are not reliable in stronger studies and fade after the first weeks. Reward learning actions, make streaks forgiving, keep leaderboards optional and small, and never put a clock on new material.

### Cited Findings

**Overall**
- Cognitive g = 0.49 [0.30, 0.69] (k = 19); motivational g = 0.36 [0.18, 0.54] (k = 16); behavioural g = 0.25 [0.04, 0.46]. In more rigorous studies only the cognitive effect held: g = 0.42 [0.14, 0.68] (k = 9); motivation 0.22 [-0.11, 0.56]; behaviour 0.27 [-0.16, 0.70]. Competition combined with collaboration beat competition alone. All subjects, few studies. — [Sailer & Homner 2020](https://link.springer.com/article/10.1007/s10648-019-09498-w)
- Novelty: in 756 Brazilian computing undergraduates over 14 weeks, the effect began falling after about 4 weeks, dropped for 2–6 weeks, then partly recovered. Effects were g = 0.14 on attempts, 0.34 on tool use and 0.95 on system access. The control was an earlier cohort, so not randomised. — [Rodrigues et al. 2022](https://link.springer.com/article/10.1186/s41239-021-00314-6)
- Harms: a mapping of 87 papers linked badges, leaderboards, competitions and points most often to negative effects (no effect, worse performance, demotivation, gaming). For badges, six papers cite no effect and five worse performance. These are associations, not rates of harm. — [Negative effects mapping 2023](https://arxiv.org/pdf/2305.08346)
- Uninformative rewards or punishments produced 86% of the negative motivational effects in the feedback meta-analysis. — [Wisniewski et al. 2020](https://pmc.ncbi.nlm.nih.gov/articles/PMC6987456)

**Streaks**
- The best direct test is in *mathematics*: about 60,000 Peruvian pupils in Grades 4–6 were randomised to weekly-streak messages, personalised reminders, generic reminders or nothing. Streaks increased intensity of use and raised achievement over control; differences from the other messages were *not* significant. [abstract] — [Aulagnon, Cristia, Cueto & Malamud, NBER 34173](https://www.nber.org/papers/w34173)
- Detail from the 2026 draft: about 0.13–0.17 SD above control; no evidence of longer absence after a broken streak. Only 1,503 pupils (2.3%) took the endline test, 5.3% of controls ever connected, and the trial lasted six weeks. The streak counted *weeks*, not days. (The draft is marked not for quotation or distribution without permission; cite the NBER version.) — [Northwestern WP-26-05](https://www.ipr.northwestern.edu/documents/working-papers/2026/wp-26-05.pdf)

**Anxiety and timing**
- Maths anxiety and performance: r = -0.30 [-0.32, -0.28] (121 studies). Correlational; the direction of cause remains open. — [Caviola et al. 2022, Educational Psychology Review](https://link.springer.com/article/10.1007/s10648-021-09618-5) (author names not shown in the extracted text; confirm before citing)
- WWC rates timed activities as *strong* evidence for fluency (27 studies), under conditions: 1–5 minutes, on an *already learned* topic, with an efficient strategy taught first, immediate feedback, and personal "meet or beat" goals. Accuracy comes before speed. — [WWC summary](https://ies.ed.gov/ncee/WWC/Docs/PracticeGuide/WWC-PraxGuide-Elementary-Math-Summary-508c.pdf)
- Those studies tested timed activities within larger interventions, not alone. Whether timed tests *cause* maths anxiety is unknown: only two experiments were identified, and neither concluded that they do. [secondary] — [Hechinger Report](https://hechingerreport.org/proof-points-do-math-drills-help-children-learn/)

### Inferences

| Element | Do | Avoid |
|---|---|---|
| XP | Reward unaided success, corrected errors, spaced review and harder optional work | XP per click, per minute or for repeating easy items |
| Streak | Weekly goal (e.g., 3–4 days), free pauses, simple recovery | Loss messages, paid repair, midnight pressure |
| Badges | Name a real competence: "Comparo frações na reta" | Badges for logging in |
| Leaderboard | Off by default; personal best or cooperative goals; small groups of similar level | Global ranking by total XP |
| Levels/map | Tie progress to the prerequisite graph and retention checks | Locking learners out for low speed |
| Timer | Optional, brief, after mastery; separate exam mode for ENEM/ITA | Timer in lessons, diagnostic or new topics |

- Plan for the novelty dip at weeks 4–10 with new goals and visible evidence of learning, rather than more points.
- Judge gamification by delayed test scores and unaided accuracy, not by minutes or streak length.
- Exam learners do need timing practice, because ENEM and ITA are timed. Introduce it late and report accuracy and pace separately.

### Gaps
- The evidence rarely isolates XP, badges or leaderboards one at a time in mathematics.
- Long-term effects of daily streaks, paid streak repair and loss aversion on minors were not established by independent trials found here. Claims from Duolingo's own blog were not used.
- A 2023 meta-analysis of gamification and intrinsic motivation could not be opened.

## 7. Consolidated design rules and confidence

### Takeaway
The strongest version-one design is simple: a prerequisite graph, short diagnostic, worked examples that fade, step-level feedback, spaced mixed review and restrained gamification. Complex AI modelling is not required at the start.

### Cited Findings
- The evidence behind each rule is cited in sections 1–6; the anchor sources are [Tetzlaff 2025](https://d-nb.info/1398457086/34), [Barbieri 2023](https://link.springer.com/content/pdf/10.1007/s10648-023-09745-1.pdf), [Murray 2025](https://eprints.whiterose.ac.uk/id/eprint/229807), [Rohrer 2020](https://www.gwern.net/doc/psychology/spaced-repetition/2019-rohrer.pdf), [WWC 2021](https://ies.ed.gov/ncee/WWC/Docs/PracticeGuide/WWC-PraxGuide-Elementary-Math-Summary-508c.pdf) and [Sailer & Homner 2020](https://link.springer.com/article/10.1007/s10648-019-09498-w).

### Inferences

| Rule | Confidence |
|---|---|
| Start novices with correct worked examples; withdraw help as they improve | High on principle, low on exact fading rule |
| Revisit skills across days and weeks with new items | High on principle, moderate on size, low on exact intervals |
| Mix confusable problem types after initial blocked practice | Moderate: strong US trial, null year-end result in Nigeria |
| Explain errors; do not only mark right or wrong | Moderate to high |
| Teach problem structure and mathematical vocabulary explicitly | High for elementary, moderate to low for ENEM/ITA |
| Use number lines for fractions and negatives | High for elementary fractions; negatives are an extrapolation |
| Require a delayed check before "retained" | Moderate; threshold is a design choice |
| Use Elo plus prerequisites rather than complex models | Moderate |
| Use FSRS for formulas; simple skill schedule for procedures | Moderate for formulas, low for procedures |
| Use weekly, forgiving streaks | Moderate to low; one large trial with a weak endline sample |
| Avoid default public leaderboards and timers on new material | Moderate; partly precautionary |

- Measure from day one: unaided accuracy at 7 and 30 days, transfer to unseen formats, hint level reached, and drop-off by prior attainment. These outcomes can settle the open design choices above.

### Gaps
- Industry involvement: FSRS benchmark (FSRS developers), ALEKS diagnostic (ALEKS staff), HLR (Duolingo). No independent replication of their product-specific results was located in this search.
- Overall, evidence is concentrated in the US and Europe, short interventions and lower grades. ITA-level design rests mainly on extrapolation.

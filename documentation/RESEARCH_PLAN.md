# Research Plan

**Status:** Opportunities and proposed methods only. No study has been conducted and no findings or citations are claimed here.

## 1. Purpose and principles

Research may help determine how Bhai Bhai can support fair verification, sustained participation, bilingual task creation, and community trust. Research is separate from ordinary product analytics and must not delay safety or accessibility work.

- State hypotheses before collecting data.
- Obtain informed consent and appropriate ethics review before human-subject research.
- Do not assume product evidence is suitable for research or model training.
- Minimize, de-identify, and access-control datasets; retain only as long as justified.
- Include Bangla-first and English-first participants and account for literacy, device, connectivity, gender, age, and regional differences where ethically and practically appropriate.
- Report uncertainty, subgroup limitations, negative findings, and methods; do not overstate causal claims.
- Keep research materials and datasets separate from proprietary application code and user-facing production systems.

## 2. Candidate research areas

### 2.1 Evidence-based task verification

**Questions**

- Which evidence instructions help participants submit sufficient evidence without collecting unnecessary personal data?
- How consistently do independent reviewers interpret a task rubric?
- Does a structured rubric improve review consistency or turnaround time compared with an unstructured decision?

**Possible data**

- Synthetic example tasks and submissions; consented, de-identified pilot submissions only if approved.
- Reviewer decisions, rubric responses, and time-to-decision, separated from identifying details.
- Task category, evidence type, and language as contextual variables.

**Baselines and methods**

- Simple majority agreement between independent reviewers.
- Cohen's kappa for two reviewers or an appropriate multi-rater statistic for more reviewers.
- Compare rubric-assisted review with existing/manual review through a preregistered, ethically approved study.
- Qualitative interviews and error analysis to understand disagreement.

**Measures**

- Inter-rater agreement and confidence intervals.
- False acceptance/rejection estimates against an adjudicated reference set, with explicit limits of the reference standard.
- Review time, participant resubmission rate, appeal rate, and evidence minimization.
- Differences by task type, language, and relevant user groups.

### 2.2 Duplicate and suspicious submission detection

**Questions**

- Can lightweight similarity signals help reviewers identify likely duplicates without flagging legitimate repeated activities?
- What false-positive rate is tolerable for a reviewer-assistance tool?
- Are explanations useful enough for reviewers to make calibrated decisions?

**Possible data**

- Synthetic duplicate and near-duplicate text/image examples.
- Properly consented and de-identified submission pairs; no scraping or covert reuse.
- Labels from multiple trained reviewers plus adjudication; preserve uncertainty in labels.

**Baselines and methods**

- Exact text hash and normalized-text match.
- Token/shingle similarity or TF-IDF cosine similarity for text.
- Perceptual image hashes for exact/near duplicates, where appropriate.
- Human-only review as the operational baseline.
- Test a flag-only workflow; do not automate rejection or sanctions.

**Measures**

- Precision, recall, F1, ROC/PR curves at the intended operating threshold.
- False-positive rate and reviewer workload per 100 submissions.
- Calibration and reviewer override rates.
- Performance by language, task type, image quality, and legitimate repeated-work scenarios.

### 2.3 Bangla-English mixed-language task processing

**Questions**

- How well do search and task categorization work for Bangla, English, transliterated Bangla, and code-mixed text?
- Which normalization/search methods improve task discovery without harming minority language forms?
- Can language assistance be useful while preserving original user wording and meaning?

**Possible data**

- Consent-based task titles/descriptions written by pilot users, with identifying information removed.
- Expert or community annotations for language, intent/category, and search relevance.
- A synthetic query set created and reviewed by bilingual annotators; document its limits.

**Baselines and methods**

- PostgreSQL full-text search with language-appropriate configuration where available.
- Normalized substring/trigram search.
- A manually curated synonym/transliteration dictionary.
- Optional multilingual embedding/retrieval baseline only after privacy, cost, and bias review.
- Compare with a human relevance judgment set.

**Measures**

- Recall@k, precision@k, mean reciprocal rank, and nDCG for search.
- Macro-F1 and per-class precision/recall for categorization if tested.
- Results split by Bangla script, English, transliteration, and code-mixing.
- Human-rated usefulness, error types, and user correction burden.

### 2.4 Gamification and sustained participation

**Questions**

- Do transparent, community-configurable achievements help participants return, or do they create pressure and exclusion?
- Which recognition mechanisms are motivating across different user groups?
- Do points affect task quality, accessibility, or inequity in participation?

**Possible data**

- Interviews and usability studies before introducing points.
- Consent-based, minimized participation events, with notification/points settings.
- A randomized or quasi-experimental study only after ethics review and a stable baseline.

**Baselines and methods**

- Compare a no-points or recognition-only experience with a clearly defined point/achievement treatment.
- Use retention and participation measures with pre-specified observation windows.
- Combine quantitative outcomes with interviews and adverse-effect monitoring.

**Measures**

- Repeat participation and task completion over a defined period.
- Drop-off, appeal, withdrawal, and notification opt-out rates.
- Self-reported motivation, pressure, fairness, and comprehension.
- Outcome differences across relevant groups; avoid interpreting points earned as intrinsic motivation.

### 2.5 Trust and transparency in community participation

**Questions**

- Which explanations and audit details help users understand review outcomes?
- Does reviewer identity/role transparency increase confidence without creating privacy or retaliation risk?
- How do participants perceive fairness, accountability, and appeal options?

**Possible data**

- Interviews, surveys, usability testing, and scenario-based experiments.
- Consent-based review events and appeal outcomes, analyzed in aggregate.
- Community-level policy and governance documents where participants authorize use.

**Baselines and methods**

- Compare clearly described review policies and decision explanations with a minimal explanation baseline.
- Use validated trust/fairness measures only after checking language and contextual suitability; otherwise develop and pilot measures transparently.
- Qualitative thematic analysis with documented coding and intercoder checks.

**Measures**

- Comprehension of task/review rules.
- Perceived fairness, transparency, and ability to contest decisions.
- Appeal outcome and reviewer consistency, interpreted with qualitative context.
- Reported harms, chilling effects, retaliation concerns, and withdrawal.

## 3. Dataset governance

- Production datasets are not research datasets by default.
- Research use requires a defined question, data minimization, approval, consent/legal basis, access controls, retention period, and destruction plan.
- Remove direct identifiers and reduce indirect identifiers; pseudonymization is not the same as anonymization.
- Restrict evidence media because visual and contextual content may identify people even after metadata removal.
- Keep a dataset card/data dictionary with collection context, intended uses, exclusions, label process, known biases, and access conditions.
- Do not publish raw user submissions or sensitive evidence. Consider synthetic examples or aggregate results for publication.
- Separate code, data, annotation guidelines, consent records, and analysis outputs with appropriate ownership and licenses.

## 4. Evaluation methodology

1. Form a bounded question and define a preregistered protocol where appropriate.
2. Review privacy, safety, accessibility, language coverage, consent, and ethics requirements.
3. Establish a baseline and reference labels; measure inter-annotator agreement and adjudicate disagreements.
4. Split data by participant/task or time where needed to prevent leakage; document the split.
5. Report metrics with uncertainty intervals, sample composition, exclusions, and subgroup results.
6. Evaluate false positives and harms, not only average accuracy or engagement.
7. Run a small usability/pilot study before larger evaluation.
8. Publish methods and limitations without exposing private data or asserting unsupported novelty.

## 5. Near-term research sequence

- Conduct formative interviews and usability research to validate user types, terminology, and task/review expectations.
- Test Bangla and English content creation, task discovery, consent language, and evidence instructions.
- Create synthetic verification/search test sets before relying on production data.
- Measure reviewer agreement on a small, consented pilot and identify rubric ambiguities.
- Decide whether a given research question has sufficient value and ethical feasibility before collecting more data.

## 6. Open research decisions

- Which institution or independent process will review human-subject research?
- Who owns research oversight and participant support?
- What consent/withdrawal process is suitable for research using platform data?
- Which language varieties, regions, age groups, and accessibility needs must be represented?
- What evidence can be retained for adjudication, and for how long?
- What artifact and publication licenses are appropriate while application code remains proprietary?
- Who can access de-identified datasets, and how are access requests reviewed and logged?

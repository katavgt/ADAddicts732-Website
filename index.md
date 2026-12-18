---
layout: story
sections:
  - id: data
    title: The data
  - id: attack
    number: 1
    title: After the attack
  - id: enemies
    number: 2
    title: Shared enemies
  - id: prediction
    number: 3
    title: Predicting escalation
  - id: styles
    number: 4
    title: Styles of hostility
  - id: conclusion
    title: What we learned
  - id: team
    title: Team
---

<p class="lead" id="intro">Reddit is not one community but tens of thousands of them, and they constantly talk <em>about</em> each other. A post in one subreddit links to a thread in another to praise it, to quote it, or to mock it. Between 2014 and 2017, almost one in ten of these cross-community links was hostile.</p>

So what happens after one community attacks another? Does the target strike back, ignore it, or keep talking as if nothing happened? When two communities share the same enemy, do they become allies? And can we tell in advance which attacks will turn into a fight?

We followed **858,488 hyperlinks between 67,180 subreddits** over three and a half years to answer four questions:

<ol class="questions">
  <li><a href="#attack"><strong>After the attack.</strong></a> What follows a first hostile link between two communities: escalation, silence, or renewed exchange?</li>
  <li><a href="#enemies"><strong>Shared enemies.</strong></a> Does attacking the same target bring two communities together?</li>
  <li><a href="#prediction"><strong>Predicting escalation.</strong></a> Can we tell in advance which attacks will be answered with hostility?</li>
  <li><a href="#styles"><strong>Styles of hostility.</strong></a> Do hostile posts come in different styles, and does the style matter for the reply?</li>
</ol>

All results describe **associations in observed hyperlinks**, not causal effects. A reverse link is not proof of a deliberate reply, and silence in the hyperlink network does not mean silence on Reddit. Most charts below are interactive: hover over them, or tap them on a phone, and use the buttons above them.

<h2 id="data">The data</h2>

### A map of who talks about whom

We use the [Reddit Hyperlink Network](https://snap.stanford.edu/data/soc-RedditHyperlinks.html) from Stanford SNAP. Each row is a post in a **source** subreddit that links to a **target** subreddit, with a timestamp and a sentiment label:

- **negative (−):** the post is hostile towards the target community;
- **neutral or positive (+):** everything else. This is *not* the same as friendly.

The label comes from a classifier, so it is a prediction, not ground truth. Each post also comes with 86 text features: length, VADER sentiment scores, and LIWC word categories such as *anger* or *we*.

| | |
|---|---|
| Hyperlinks | 858,488 (body 286,561, title 571,927) |
| Subreddits | 67,180 |
| Directed pairs A → B | 339,643 |
| Period | 31 Dec 2013 to 30 Apr 2017 |
| Share negative | **9.6%** (title 10.7%, body 7.4%) |

The data is clean: no missing values, duplicates or self-links. Formally, we see it as a **directed, signed, temporal graph**: a set of links $$(A, B, t, s)$$, where community $$A$$ links to community $$B$$ at time $$t$$ with sign $$s \in \{-1, +1\}$$.

### Reddit grows, hostility does not

<figure class="wide">
  <img src="{{ site.baseurl }}/assets/img/monthly_activity.png" alt="Monthly number of links and monthly share of negative links, 2014 to 2017" loading="lazy">
  <figcaption>Figure 1. Monthly number of links (top) and share of negative links (bottom). The first point is the partial month of December 2013.</figcaption>
</figure>

The number of links roughly doubles between 2014 and 2017, but the **share** of negative links stays around 9–10%. Because Reddit grows so much, we always compare shares rather than raw counts.

### A few loud communities

<figure class="narrow">
  <img src="{{ site.baseurl }}/assets/img/degree_ccdf.png" alt="Degree distributions of outgoing and incoming links on log-log axes" loading="lazy">
  <figcaption>Figure 2. Share of subreddits with at least k outgoing or incoming links (log scales).</figcaption>
</figure>

Most subreddits have only one or two links, while a few have thousands. Hostility is just as uneven. The main senders of negative links are meta and commentary communities such as `subredditdrama` (8,987 negative links), `bestof` and `drama`. The main targets are large general subreddits such as `askreddit` (3,366), `worldnews`, `news` and `pics`. A big community links back more often simply because it links more, so activity has to be taken into account in every comparison.

### What does a hostile post look like?

<figure class="narrow">
  <img src="{{ site.baseurl }}/assets/img/text_smd.png" alt="Standardized mean differences of text features between negative and non-negative posts" loading="lazy">
  <figcaption>Figure 3. Text features with the largest standardized mean differences between negative and non-negative posts.</figcaption>
</figure>

Negative posts contain more negative emotion, anger and swear words, and have a lower overall sentiment. The differences concern **tone**, not basic properties like length. The label measures hostility *towards the target*, so it agrees only partly with general sentiment: polite criticism and irony still count as negative.

<div class="method">
<details>
<summary>Method: standardized mean difference</summary>
<p>For each text feature \(j\), we compare negative and non-negative posts with</p>
\[\text{SMD}_j = \frac{\bar x_{j,\text{neg}} - \bar x_{j,\text{pos}}}{\sqrt{\left(s^2_{j,\text{neg}} + s^2_{j,\text{pos}}\right)/2}}\]
<p>where \(\bar x\) is a mean and \(s^2\) a variance in each group. A value with \(\lvert \text{SMD}_j \rvert > 0.1\) is usually considered non-negligible. Unlike a t-test, the SMD does not become "significant" just because we have 858,488 posts.</p>
</details>
</div>

### A second dataset: who shares an audience?

We also use the [SNAP subreddit embeddings](https://snap.stanford.edu/data/web-RedditEmbeddings.html): one 300-dimensional vector $$\mathbf v_A$$ per subreddit, learned from which users post where. We measure how much two communities share an audience with the **cosine similarity**:

$$\mathrm{sim}(A,B)=\frac{\mathbf v_A^\top\mathbf v_B}{\lVert\mathbf v_A\rVert\,\lVert\mathbf v_B\rVert}$$

A value close to 1 means the same users tend to post in both communities. That does not necessarily mean they share opinions. Only 47% of subreddits have a vector, but the missing ones are tiny: both endpoints are covered for 90% of links and 89% of the trajectories studied in chapter 1. The flip side is a bias towards large, active communities.

<header class="chapter" id="attack">
  <span class="chapter-num">1</span>
  <h2>After the attack</h2>
  <p class="chapter-q">How do negative interactions shape the relationship between two communities? When does hostility escalate, persist, or give way to renewed engagement?</p>
</header>

### One attack, several futures

We follow **31,750 directed pairs** from their first observed hostile link A → B, after 180 days of observation, and look at the next 90 days. Each trajectory ends in one of five outcomes: **silence** (no more links between A and B, although B keeps linking elsewhere), **target inactive** (B posts no link at all), **renewed exchange** (neutral or positive links, no hostile reply), **repeated attack** (only more hostile links from A) and **retaliation** (at least one hostile link from B back to A).

<div class="viz">
  <p class="viz-title">Most attacks end in silence, but old acquaintances keep talking, in both tones</p>
  <p class="viz-sub">Each band is a group of directed pairs. Hover a band or a node, or pick a group, to follow it.</p>
  <div data-chart="sankey"></div>
  <p class="viz-caption">Figure 4. From the first negative link, through the number of earlier links between the two communities, to the outcome 90 days later.</p>
</div>

In 69% of cases, nothing more happens between the two communities within 90 days. Fewer than 2% end with a hostile link in return. When something does happen, it is usually A linking to B again: the most common sequences are one or two more neutral links from A.

The picture flips once two communities already know each other. Between strangers, 73% of first attacks end in silence and only 0.4% in retaliation. Between old acquaintances with more than ten earlier links, only 9% end in silence, 75% in renewed exchange, and **14% in retaliation**. The ranking of outcomes does not depend on the window: silence stays first whether we wait 30 days (63%) or 180 days (54%).

### Is it just activity?

Pairs with a long history also involve busier communities, and busy communities link more of everything. So we split the pairs by how active B is, and look at the history gradient within each group.

<div class="viz">
  <p class="viz-title">The history gradient is the same for quiet and busy targets</p>
  <p class="viz-sub">Share of first attacks followed by a hostile reply, or by any further link, within 90 days. Each line is a third of the pairs, by B's activity.</p>
  <div data-chart="activity"></div>
  <p class="viz-caption">Figure 5. Outcome by number of prior links between A and B, within terciles of B's activity.</p>
</div>

Whatever B's activity, the share of pairs with any further link rises from about 17% without history to over 90% with more than ten earlier links, and retaliation from below 1% to 10–16%. A **multinomial model** that holds the activity of A and B and the year fixed tells the same story (adding audience similarity changes little), and separates the two directions of history:

- **Earlier links from A to B mostly keep A talking.** For 2.7 times more of them, silence drops by 21 points and renewed exchanges rise by 20 points, while retaliation slightly decreases.
- **Earlier links from B to A drive B's reaction.** For 2.7 times more of them, retaliation rises by 2.7 points (on a base rate of 1.9%) and renewed exchanges by 11 points. When B already knew A, B is much more likely to react, with or without hostility.

### Does hostility call for hostility?

For every link A → B, we look at whether B posts a negative link back to A, and compare negative with non-negative starting links. Within 30 days, a negative link is followed by a negative reverse link in **1.71%** of cases, against **0.98%** after a non-negative link. Comparing links with a similar history and target activity, the difference is **+0.84 percentage points** (95% CI 0.64–1.04): a negative link nearly **doubles** the chance of a negative link in return. It holds for 7, 30 and 90 days, for links in titles and in bodies, and when audience similarity is added.

<figure class="narrow">
  <img src="{{ site.baseurl }}/assets/img/rq1_km.png" alt="Kaplan-Meier curves of the share of links answered by a negative link, after negative and non-negative links, over 180 days" loading="lazy">
  <figcaption>Figure 6. Share of links answered by a negative reverse link, by days after the link (Kaplan–Meier). After 180 days: 4.9% after a negative link, 3.3% after a non-negative one.</figcaption>
</figure>

Hostile replies, when they come, come early: half of the 180-day gap is already there after 30 days. A **Cox model** puts numbers on what makes a hostile reply more likely, holding everything else fixed:

<div class="viz">
  <p class="viz-title">What makes a hostile reply more likely: history first, then the attack itself</p>
  <p class="viz-sub">Factor by which each variable multiplies the rate of negative replies from B. Switch models to add audience similarity.</p>
  <div data-chart="cox"></div>
  <p class="viz-caption">Figure 7. Hazard ratios with 95% confidence intervals, from 237,456 links (8,569 negative replies within 180 days). Counts enter as log(1 + n): one unit means about 2.7 times more.</p>
</div>

- **A negative link raises the rate of hostile replies by 70%** (hazard ratio 1.70, 95% CI 1.55–1.86).
- **B's earlier links to A matter most.** Every 2.7-fold increase multiplies the rate by 2.9: the communities that answer are those that already talked to A.
- **A's earlier links to B have the opposite effect** (0.82): when A keeps linking to B, B rarely answers. This is typical of large communities that are often mentioned.
- **Audience overlap adds to history, it does not replace it.** With similarity in the model, the other effects barely move. A realistic difference of 0.1 in similarity multiplies the rate by about 1.09.

### Shared audiences, sharper replies

<div class="viz">
  <p class="viz-title">Retaliation happens between communities that share an audience</p>
  <p class="viz-sub">Audience similarity between A and B, by what followed the first attack. Hover a row for the numbers.</p>
  <div data-chart="similarity"></div>
  <p class="viz-caption">Figure 8. Median and middle half (25th to 75th percentile) of the audience similarity between A and B, by outcome, with random pairs as a reference.</p>
</div>

Pairs where B retaliates have the most similar audiences: a median cosine similarity of 0.62, compared with 0.52 for random pairs, 0.49 for renewed exchanges and 0.38 for silence. Sharing users does not make communities friendlier. It makes them more likely to notice each other, and to answer back.

### Is the reply angrier than the attack?

For the 606 retaliations, we compare the attack with the reply. The reply is slightly more negative overall (VADER compound −0.33 against −0.27, p = 0.05), but **not angrier**: anger, swear words and pronouns do not change (all p > 0.18). Retaliation on Reddit is mostly a matter of *whether* a community answers, not of an escalation in tone.

<div class="method">
<details>
<summary>Method: adjusted difference, survival analysis and multinomial model</summary>
<p><strong>Adjusted difference.</strong> Links are split into strata \(s\) of earlier links in both directions and of target activity. With \(p^{-}_s\) and \(p^{+}_s\) the rates of negative reverse links after negative and non-negative links in stratum \(s\), and \(n^{-}_s\) the number of negative links in it:</p>
\[\Delta_{\text{adj}} = \sum_s w_s \left(p^{-}_s - p^{+}_s\right), \qquad w_s = \frac{n^{-}_s}{\sum_{s'} n^{-}_{s'}}\]
<p>Links to the same target are not independent, so the 95% interval comes from a <strong>cluster bootstrap</strong>: each replicate draws target communities with replacement and keeps all their links.</p>
<p><strong>Kaplan–Meier.</strong> For each link, \(T\) is the time until the first negative link from B to A, censored at the end of the data or after 180 days. With \(d_i\) negative replies at time \(t_i\) and \(n_i\) links still at risk:</p>
\[\hat S(t) = \prod_{t_i \le t}\left(1 - \frac{d_i}{n_i}\right)\]
<p>Figure 6 plots \(1 - \hat S(t)\), the share of links answered negatively by day \(t\).</p>
<p><strong>Cox model.</strong> The rate of negative replies is \(h(t \mid x) = h_0(t)\,\exp(\beta^\top x)\), and \(\exp(\beta_j)\) is the hazard ratio of covariate \(j\). All negative links and a 20% sample of non-negative links (weight 5) are used; standard errors are clustered by target community. The proportional-hazards assumption holds approximately (all correlations with log time below 0.1 in absolute value).</p>
<p><strong>Multinomial logit.</strong> For each first negative link, silence being the reference outcome:</p>
\[\log\frac{P(Y=k\mid x)}{P(Y=\text{silence}\mid x)} = \alpha_k + \beta_k^\top x\]
<p>for \(k\) in renewed exchange, repeated attack and retaliation. Trajectories where B posts no link at all are excluded. We report average marginal effects: the change in each outcome's probability for a one-unit increase of a covariate, averaged over all pairs.</p>
</details>
</div>

> A first hostile link usually ends the conversation. Hostility is answered more often than friendliness, but hostile replies stay rare, and they come from communities that already have a history together. The reply is not angrier than the attack.

<header class="chapter" id="enemies">
  <span class="chapter-num">2</span>
  <h2>Shared enemies</h2>
  <p class="chapter-q">Does hostility towards the same third community bring two communities together?</p>
</header>

### The experiment

We take a snapshot of the network on **1 January 2016** and look at pairs of communities A and B that have **never linked to each other**. Then we watch the next 90 days:

```text
Before 2016                          Next 90 days
A ──(−)──> C <──(−)── B              does a first A → B or B → A link appear?
```

We compare three groups:

- **Shared negative target:** A and B both attacked the same community C.
- **Shared non-negative target only** (our reference): A and B both linked neutrally to the same C, and both are hostile elsewhere. The two groups differ mainly in the *sign* of what they share.
- **Random pairs** from the same pool of communities.

To keep giant hubs from dominating, we only use targets with 2 to 100 distinct attackers.

### A small raw difference…

| Group | Unlinked pairs | Connect within 90 days |
|---|---:|---:|
| Shared negative target | 115,850 | **1.02%** |
| … also sharing a non-negative target | 29,808 | 2.67% |
| … sharing only negative targets | 86,042 | 0.45% |
| Shared non-negative target only | 159,924 | 0.89% |
| Random pairs | 10,000 | 0.04% |

Pairs with a common enemy connect slightly more often than the reference group. But the table already holds a hint: pairs that share *both* a negative and a non-negative target connect six times more often than pairs sharing only hostility. **Overall overlap seems to matter more than the shared enemy.**

### …that disappears at equal overlap

<div class="viz">
  <p class="viz-title">Compare like with like, and the shared enemy stops mattering</p>
  <p class="viz-sub">Share of previously unlinked pairs that connect within 90 days. Step through the comparisons.</p>
  <div data-chart="rq2"></div>
  <p class="viz-caption">Figure 9. Shared-negative pairs against the reference group, raw and after reweighting the reference to the same mix of activity and number of shared targets. The hatched band is the range of the shuffled-sign null model.</p>
</div>

Once we compare pairs that are equally active **and** share the same number of targets, the ratio falls to **0.94**: a common enemy brings no extra chance of connecting. The result holds at three snapshot dates (mid-2015, January 2016 and mid-2016), with ratios between 0.92 and 0.95. A shuffled-sign null model never reaches the observed 1.02%, so real hostility does single out a special set of pairs: mostly meta and commentary communities that link to the same places in general.

<div class="method">
<details>
<summary>Method: standardisation and null model</summary>
<p>For each group \(G\) of unlinked pairs, the outcome is the share \(r_G\) of pairs whose first A–B link appears within 90 days of the snapshot.</p>
<p>We split pairs into strata \(s\) of activity (and, in a second step, of number of shared targets), then reweight the reference group so it has the same mix of strata as the shared-negative group:</p>
\[r^{\text{std}}_{\text{ref}} = \sum_s \pi_s \, r_{\text{ref},s}, \qquad \pi_s = \frac{n_{\text{neg},s}}{\sum_{s'} n_{\text{neg},s'}}, \qquad \text{ratio} = \frac{r_{\text{neg}}}{r^{\text{std}}_{\text{ref}}}\]
<p>where \(n_{\text{neg},s}\) is the number of shared-negative pairs in stratum \(s\) and \(r_{\text{ref},s}\) the connection rate of reference pairs in that stratum.</p>
<p><strong>Null model.</strong> 50 times, we shuffle which of each community's outgoing edges are negative, keeping its targets and its number of negative edges fixed, and recompute the shared-negative rate. The shuffles give 0.72% to 0.81%, never the observed 1.02%.</p>
</details>
</div>

### More enemies in common, more new links

<div class="viz">
  <p class="viz-title">The more enemies two communities share, the more likely they are to connect</p>
  <p class="viz-sub">Share of previously unlinked pairs that connect within 90 days. Whiskers: 95% Wilson intervals.</p>
  <div data-chart="dose"></div>
  <p class="viz-caption">Figure 10. Connection rate by number of shared negative targets. Pairs share communities, so they are not independent and these intervals are too narrow.</p>
</div>

The more enemies two communities share, the more likely they are to connect: from 0.78% with one shared enemy to 4.56% with six or more. But a larger overall overlap would produce exactly the same pattern, so this cannot separate the two explanations.

### The enemy of my enemy…

<div class="viz">
  <p class="viz-title">When "allies" meet, their first link is often hostile</p>
  <p class="viz-sub">Share of first new links that are negative, among pairs that connect within 90 days.</p>
  <div data-chart="firstsign"></div>
  <p class="viz-caption">Figure 11. Sign of the first link between previously unlinked pairs, compared with all links in the data.</p>
</div>

When pairs with a shared enemy do connect, their **first link is hostile in 19.9% of cases**, compared with 8.8% in the reference group and 9.6% across all links. The pairs that connect most are communities like `drama`, `circlebroke2`, `shitpost` and `bestof`, and they often meet by attacking each other.

> Sharing an enemy is a marker of overlap, not a recipe for alliance. When "allies" finally meet, they are twice as likely as usual to start with hostility.

<header class="chapter" id="prediction">
  <span class="chapter-num">3</span>
  <h2>Predicting escalation</h2>
  <p class="chapter-q">At the moment A posts a hostile link to B, can we tell whether B will answer with hostility within 30 days?</p>
</header>

<div class="prediction-quiz" hidden role="group" aria-labelledby="prediction-prompt">
  <strong id="prediction-prompt">Which clue would you bet on?</strong>
  <div class="prediction-choices">
    <button type="button" data-clue="tone" aria-pressed="false"><b>The wording</b><span>How angry does A sound?</span></button>
    <button type="button" data-clue="history" aria-pressed="false"><b>Their history</b><span>Has B linked to A before?</span></button>
    <button type="button" data-clue="network" aria-pressed="false"><b>Their network</b><span>Do they share enemies?</span></button>
  </div>
  <div class="prediction-answer" role="status" aria-live="polite"></div>
</div>

### A rare event

We use the first hostile link of each directed pair, and only information available **at that moment**. The split is chronological, so the model never learns from the future:

| Period | Events | Escalations |
|---|---:|---:|
| Train (until March 2016) | 19,606 | 159 (0.81%) |
| Validation (April to August 2016) | 5,628 | 71 (1.26%) |
| Test (October 2016 to March 2017) | 6,675 | 68 (1.02%) |

About **1 attack in 100** gets a hostile reply. A model that always predicts "no escalation" would be 99% accurate and completely useless. We therefore measure **average precision (AP)**, which rewards placing the real escalations at the top of a ranking. A constant score gets about 0.01.

Before any model, the raw data already shows where to look:

<div class="viz">
  <p class="viz-title">Communities that already know each other strike back far more often</p>
  <p class="viz-sub">Share of first attacks followed by a hostile reply within 30 days, all 31,909 first attacks from 2014 to 2017. Hover a cell for the counts.</p>
  <div data-chart="who"></div>
  <p class="viz-caption">Figure 12. Escalation rate by whether B had linked to A before, and by B's links in the 30 days before the attack (descriptive, no model).</p>
</div>

When B had never linked to A, escalation is almost absent (0.1–0.6%). When B had linked to A and was busy in the previous month, it reaches **11.6%**, one attack in nine.

### History beats tone

We train logistic regressions that differ only in their inputs:

- **Basic history:** earlier A → B and B → A links, and B's overall activity.
- **Detailed history:** adds recent activity of A and B, earlier hostile replies, each community's share of negative links, and time since the last contact.
- **Network:** adds how many communities A and B link to and receive links from, and how many enemies they share.
- **Text:** adds 15 features describing the tone of the attack (sentiment, anger, swearing, *we* and *they*, length).

We also try a random forest. We use validation results to choose our models, then evaluate two logistic regressions on the test period, one with detailed history alone and one with text added.

<div class="viz">
  <p class="viz-title">How much can we predict from history alone?</p>
  <p class="viz-sub">Average precision with 95% bootstrap intervals. Hover a row for the values.</p>
  <div data-chart="models"></div>
  <p class="viz-caption">Figure 13. Validation average precision of every model, and test average precision of the two final models.</p>
</div>

- **History is the signal.** Detailed history more than doubles the average precision of basic history on validation (0.242 against 0.103, difference 95% CI 0.070–0.233).
- **Does the wording help?** Text alone scored 0.023 AP on validation, compared with 0.013 for a constant score. Added to detailed history, it looked promising on validation (+0.037, 95% CI −0.011 to +0.076), but the gain vanished on the test period (−0.002, 95% CI −0.037 to +0.039).
- **What about the network?** Adding network features to detailed history lowered validation AP from 0.242 to 0.204.
- **Would a random forest do better?** With the same history and text features, logistic regression scored higher on validation (0.279 vs 0.252), though the gap was too uncertain to call a clear winner.
- **Angrier posts didn’t stand out.** On average, attacks that get a hostile reply are longer and use more *we* and *they*, but contain slightly *less* anger and swearing.

<div class="viz">
  <p class="viz-title">The gain from text seen on validation vanished on the test period</p>
  <p class="viz-sub">Change in average precision when the 15 language features are added to the detailed-history model. Lines: 95% paired-bootstrap intervals.</p>
  <div data-chart="textgain"></div>
  <p class="viz-caption">Figure 14. Both intervals include zero: the language of the attack gives no reliable improvement.</p>
</div>

### If you could only watch a few attacks

On the test period, the detailed-history model scores **AP = 0.199** (95% CI 0.124–0.288), about 20 times the AP of a constant score. What does that mean in practice? Imagine a moderator who can only review some attacks, in the order the model ranks them.

<div class="viz">
  <p class="viz-title">Watching 1% of attacks catches 20 of the 68 escalations; random picking would catch less than one</p>
  <p class="viz-sub">Test period: 6,675 first attacks, never seen during training. Move the slider, click a preset, or drag on the chart. Each circle below is one real escalation.</p>
  <div data-chart="inspect"></div>
  <p class="viz-caption">Figure 15. Escalations found when inspecting attacks from the highest to the lowest model score (detailed history), compared with random picking.</p>
</div>

The model is useful for prioritising, but far from perfect. Its top 1% (67 attacks) holds 20 escalations and 47 false alerts. The model with text also missed the mark on its highest-ranked event. After `nintendoswitch` → `tomorrow`, we observed no hostile link back within 30 days.

<div class="viz">
  <p class="viz-title">What the model looks at: the relationship and the target's recent activity</p>
  <p class="viz-sub">Drop in average precision (from 0.242) when one feature is scrambled. Whiskers: ± 1 standard deviation over 10 scrambles.</p>
  <div data-chart="importance"></div>
  <p class="viz-caption">Figure 16. Permutation importance of the seven most important features of the detailed-history model, on validation.</p>
</div>

What does the model look at? Scrambling **how often B had linked to A before** drops its average precision from 0.242 to about 0.05, and scrambling **B's activity in the last 30 days** drops it to about 0.08. This shows what the model uses, not what *causes* escalation.

<div class="method">
<details>
<summary>Method: model, metric and evaluation</summary>
<p>For an event with preprocessed features \(z_1, \dots, z_p\), the logistic regression gives a risk score</p>
\[\hat y = \sigma\!\left(\beta_0 + \sum_{j=1}^{p} \beta_j z_j\right), \qquad \sigma(u) = \frac{1}{1 + e^{-u}}\]
<p>The coefficients are learned on the training period by minimising a class-weighted log-loss with an L2 penalty:</p>
\[\min_{\beta} \; \frac{1}{2}\lVert \beta \rVert^2 + C \sum_{i} w_{y_i}\Big[-y_i \log \hat y_i - (1 - y_i)\log(1 - \hat y_i)\Big]\]
<p>The weights \(w_y\) give the rare escalations more importance, and \(C\) is chosen on validation among 0.001, 0.01, 0.1, 1 and 10. Counts are transformed with \(\log(1+x)\) and features are standardised with training statistics only. Because of the class weights, \(\hat y\) ranks events; it is not a calibrated probability. The random forest (200 trees, depth 4 or 8, at least 10 or 30 events per leaf) uses detailed history and the same 15 text features.</p>
<p>If we raise an alert for every event above a threshold, precision is the share of alerts that are real escalations and recall the share of escalations that get an alert. Average precision summarises the whole precision–recall curve:</p>
\[\text{AP} = \sum_k \left(R_k - R_{k-1}\right) P_k\]
<p>where \(P_k\) and \(R_k\) are the precision and recall at the \(k\)-th threshold. Intervals come from 1,000 bootstrap resamples of the events; two models are compared on the same resamples (paired bootstrap). The permutation importance of feature \(j\) is the drop in AP when that feature is shuffled across validation events, averaged over 10 shuffles.</p>
</details>
</div>

> Whether a hostile link gets a hostile reply depends much more on *who* is involved, and on their history together, than on *how* the attack is written.

<header class="chapter" id="styles">
  <span class="chapter-num">4</span>
  <h2>Styles of hostility</h2>
  <p class="chapter-q">Do hostile posts come in recurring styles? Do some communities favour particular ones, and is the style associated with the target's response?</p>
</header>

In chapter 3, the wording of an attack gave us little extra help once we knew the communities’ history. But "tone" averages very different things: an insult, a mocking remark, a long argued criticism. This chapter asks whether hostile posts fall into distinct **styles**, using the 86 text features of each post.

### The material

We work with one row per hostile post, not per link, and analyse links in post bodies and in titles separately: a body is a whole post (median 712 characters, 6 sentences), a title a single line (95 characters, 1 sentence).

| | Body links | Title links |
|---|---:|---:|
| Hostile posts | 18,896 | 61,140 |
| Communities that posted one | 4,154 | 6,217 |
| Communities with at least 20 hostile and 20 other posts | 125 | 323 |
| Hostile posts analysed | 9,976 | 47,165 |
| Text features kept (of 86) | 77 | 68 |

Hostility is concentrated: the top 1% of source communities write 39% of hostile body posts and 57% of hostile titles. Using the [Arctic Shift](https://arctic-shift.photon-reddit.com) Reddit archive, we retrieved the text of almost every hostile post (99.97% of bodies, 99.98% of titles), so every pattern can be checked by reading real posts.

Reading 20 random hostile body posts was sobering: **only about half are clearly hostile** towards the linked community. The others are posts about a painful topic (depression, anxiety, crime) or friendly cross-references that the sentiment classifier flagged as negative. Some clearly sarcastic posts even get a strongly *positive* sentiment score. Whatever structure we find has to be read with this noise in mind.

### Separating the attack from the community

Each community has its own way of writing: `subredditdrama` posts long commentaries, a meme community posts one line. If we compared raw posts, we would mostly rediscover communities, not ways of attacking. So for each hostile post, we subtract the **usual writing of its own community**, measured on that community's non-hostile posts.

<div class="viz">
  <p class="viz-title">Once each community's usual writing is removed, little of the community remains</p>
  <p class="viz-sub">Share of the variation of each feature, among hostile posts, that is explained by which community wrote them. Switch between bodies and titles.</p>
  <div data-chart="baseline"></div>
  <p class="viz-caption">Figure 17. Share of variance explained by the source community (η²), for the ten most community-dependent features of post bodies, before and after subtracting each community's baseline.</p>
</div>

The median share falls from 15.7% to 2.1% in bodies and from 6.0% to 1.9% in titles. Relative to their community's usual posts, hostile posts contain more anger, negative emotion, swear words and sexual words, and have a lower overall sentiment. The shift is far larger in titles (+1.0 to +1.9 standard deviations on the main hostility features) than in bodies (+0.2 to +0.4): in a short title, a single hostile word changes everything, and the classifier may rely more on explicit words when it only sees a title.

### Dimensions of hostile writing

A principal component analysis finds the directions along which hostile posts vary most. We keep only the dimensions that pass two tests: they explain more variance than in shuffled data, and they stay the same when other communities are sampled. That leaves **8 stable dimensions in bodies** (43% of the variance) and **11 in titles** (47%).

<div class="viz">
  <p class="viz-title">Hostile posts vary along several independent dimensions</p>
  <p class="viz-sub">The features most correlated with each of the first four stable dimensions. Pick a location and a dimension.</p>
  <div data-chart="dimensions"></div>
  <p class="viz-caption">Figure 18. Loadings of the six features with the largest absolute correlation with each dimension. Blue features are higher at the high end of the dimension, orange ones at the low end. Names come from reading the posts at both ends; dimension 4 is named from its loadings only.</p>
</div>

In post bodies, the first dimension describes the **format** of the post (written sentences against a bare link) rather than a style of attack. The second one is the most recognisable: **verbal aggression**, with abusive rants at one end and calm link-sharing at the other. In titles, the first dimension separates long descriptive titles from **one- to three-word profane exclamations**. Body and title dimensions only partly match (cosine similarity at most 0.52 to 0.67): the same themes recur, combined differently in a single line.

### Clusters or a continuum?

If hostility came in a few distinct styles, posts would form separate groups in this space. A clustering algorithm always returns groups, even when there are none, so we compare k-means with the same algorithm run on a **cloud without clusters** that has the same spread on every dimension.

<div class="viz">
  <p class="viz-title">No clear clusters: hostile posts form one continuous cloud</p>
  <p class="viz-sub">How well posts fit their k-means cluster (mean silhouette; higher means better-separated groups), compared with a cloud without clusters. Hover a value of k.</p>
  <div data-chart="silhouette"></div>
  <p class="viz-caption">Figure 19. Mean silhouette of k-means for k = 2 to 10 on the stable dimensions, against a Gaussian cloud with the same variance on each dimension. Shading: reading scale of Kaufman and Rousseeuw (1990).</p>
</div>

The best split is always k = 2, with a silhouette of 0.31 in bodies and 0.19 in titles: weak at best, and only slightly above the cloud without clusters (0.24 and 0.14). That split simply cuts the cloud in two along the first dimension: in bodies, it separates link-only posts (27%) from written ones (73%). For k ≥ 3, it falls to 0.12–0.17 in bodies and 0.08–0.09 in titles, close to the cloud without clusters.

A density-based method (DBSCAN) agrees. Across all the settings we tried, it finds at most one sizable group surrounded by scattered posts. The only small groups it isolates are templates, not styles: 10 `askreddit` posts that all read "Inspired by this: [link]", and 19 circlejerk titles repeating the "DAE hate…?" meme. Removing the format dimension, or keeping every dimension, lowers the silhouette further.

> Hostile posts do not come in a few discrete styles. They vary continuously along several dimensions, the clearest being how aggressive and profane the wording is. "Styles of hostility" are therefore best described as positions on these dimensions, not as categories.

<div class="method">
<details>
<summary>Method: baselines, PCA and clustering</summary>
<p><strong>Features.</strong> Features equal to zero in more than 90% of posts are dropped, and of each pair with \(\lvert\text{Spearman}\rvert \ge 0.9\) one is dropped (post length is kept as the number of words). Counts and per-sentence averages are transformed with \(\log(1+x)\), and every feature is clipped to its 0.5% and 99.5% quantiles.</p>
<p><strong>Baseline.</strong> For a hostile post \(p\) of community \(s\) and a feature \(j\), with \(b_{sj}\) the mean of feature \(j\) over the non-hostile posts of \(s\):</p>
\[d_{pj} = x_{pj} - b_{sj}, \qquad z_{pj} = \frac{d_{pj} - \bar d_j}{\mathrm{sd}(d_j)}\]
<p>The share of variance explained by the community is \(\eta^2_j = \text{between-community variance} / \text{total variance}\) of feature \(j\) among hostile posts.</p>
<p><strong>PCA.</strong> \(Z \approx S\,L^\top\), where the loadings \(L\) give the correlation between each feature and each component. A component is kept if it explains more variance than the same-rank component of data whose columns were shuffled independently (95th percentile over 20 shuffles), and if it is recovered when communities are resampled (median \(\lvert\cos\rvert \ge 0.9\) over 50 bootstrap samples of communities, components matched with the Hungarian algorithm).</p>
<p><strong>Silhouette.</strong> For a post \(i\), with \(a(i)\) its mean distance to the posts of its own cluster and \(b(i)\) to those of the closest other cluster:</p>
\[s(i) = \frac{b(i) - a(i)}{\max\big(a(i),\, b(i)\big)}\]
<p>k-means is run 10 times per k; the agreement between runs is measured by the adjusted Rand index. The rule fixed in advance: clear clusters need a silhouette of at least 0.5, above the cloud without clusters, with stable partitions (median ARI \(\ge 0.9\)), or at least two DBSCAN clusters holding 1% of the posts each with a silhouette of at least 0.5. DBSCAN uses min_pts = 2 × the number of dimensions and eps at six quantiles of the k-distance, on 10,000 posts per location.</p>
</details>
</div>

### What comes next

Because there are no discrete styles, the next steps work with each post's **position on the dimensions**:

1. **Name the remaining dimensions** by reading posts at both ends.
2. **Test specialisation:** do some communities sit consistently at one end of a dimension, more than chance would allow (permutation test on communities' mean scores)?
3. **Link to chapter 1:** are posts at one end of a dimension, for example the most aggressive ones, more often followed by silence, a renewed exchange or retaliation?

<aside class="note"><p><strong>Status:</strong> this chapter is in progress. The specialisation test and the link with the replies will be added here.</p></aside>

<h2 id="conclusion">What we learned</h2>

**Hostility usually goes unanswered.** In about 69% of cases, the two communities do not link to each other again within 90 days of a first hostile link, and fewer than 2% end with a hostile reply.

**But hostility is answered more than friendliness.** A negative link nearly doubles the chance of a negative link back and raises its rate by 70%, after accounting for history, activity and audience overlap.

**Retaliation happens between acquaintances.** Pairs with more than ten earlier links answer back with hostility in 14% of cases, compared with 0.4% for strangers, and this is not a matter of activity. On the test set, reviewing the 1% of attacks ranked highest by the detailed-history model catches 20 of 68 escalations, against less than one for random picking.

**How much does tone tell us?** We found no clear increase in anger from attack to reply. Adding the 15 language features to detailed history gave no clear improvement in predicting a hostile link back.

**The enemy of my enemy is not obviously my friend.** A common target does not make two communities more likely to connect once overlap is taken into account, and when they do connect, their first link is negative twice as often as usual.

**Hostility is a continuum, not a set of styles.** Once each community's usual writing is removed, hostile posts form one continuous cloud. They vary along several dimensions, the clearest being how aggressive and profane the wording is, but they do not split into distinct groups.

### Limitations

- The sentiment label is a classifier's prediction, not ground truth. In a random sample of 20 hostile body posts, only about half were clearly hostile towards the linked community.
- A reverse link is not proof of a deliberate reply, and silence in the hyperlink network does not mean silence on Reddit.
- Embeddings cover active communities better, and they are learned over the same period as the conflicts.
- Pairs share communities, so observations are not independent. We use cluster bootstraps where we can; elsewhere, intervals are too narrow.
- Escalations are rare: the test period holds only 68, so estimates are uncertain. The test period partly overlaps the 2016 data evaluated in our earlier pilot.
- All results are descriptive or predictive associations, not causal effects.

We used generative AI tools to help with coding, debugging and writing. The team reviewed and edited all code, results and text.

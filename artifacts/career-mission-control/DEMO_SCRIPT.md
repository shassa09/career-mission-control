# Demo Script — Career Mission Control

---

## 30-Second Elevator Pitch

"Career Mission Control is an AI Chief of Staff for your career.

You give it your LinkedIn archive and your goal. It builds an Opportunity Graph — a ranked list of every career move available to you right now, scored by impact, effort, and the strength of your existing relationships. You pick one, and it gives you a full executive brief: probability of success, a 30-day action plan, and a personalized outreach draft to a named contact in your network.

And if you want live market intelligence — what's actually happening at your target company right now — it queries You.com and grounds the brief in current, cited findings.

It's not generic advice. It knows your background, your network, and your goal. It's the career advisor you've always wished you could afford."

---

## 3-Minute Demo Script

**[0:00 — Hook]**

"I'm going to show you what a personal AI Chief of Staff looks like in practice. This isn't a chatbot and it's not a job board. Watch what happens when you give it real career data and a real goal."

**[0:15 — Demo Mode launch]**

"For the demo, I'll use our one-click Demo Mode so you can see the full experience without uploading a real file. The data here belongs to Alex Rivera — a fictional Senior PM who previously worked at Stripe and Square and is targeting Director PM roles in fintech."

*[Click "Try Demo"]*

"That's Alex's Opportunity Graph — 4 scored career moves, ranked by composite score. The algorithm scores across six dimensions: impact, likelihood, effort, urgency, strategic alignment, and network advantage. It runs in under 50 milliseconds — no AI, no API calls. Deterministic. Instant."

**[0:45 — Dashboard orientation]**

"The top three are Today's Highest-Leverage Actions. The featured opportunity: Director of Product at Plaid. Score of 89 out of 100, high confidence. Let me show you why."

*[Click the Plaid opportunity card to pursue]*

**[1:00 — Opportunity Brief]**

"This is the Opportunity Brief. The AI analyzed Alex's career data, their 847-connection network, and identified that Jordan Lee — a former Stripe colleague who is now Director PM at Plaid — is the highest-leverage entry point. Not a recruiter. A named person, with a relationship score of 84 out of 100, shared work history, and a mutual trust foundation.

The brief gives us: probability of success at 73%, the specific risks, a 30-day execution plan broken down by week, and — here — a personalized outreach draft. Subject line, email body, LinkedIn message under 300 characters, and three specific conversation openers."

**[1:45 — Research Live]**

"Now here's where it gets interesting. The brief is already personalized — but it was generated without live market data. Let me activate Research Live."

*[Click "Research Live"]*

"Watch the Research Timeline. The AI is first planning what to research — it's going to pick the 3 entities most likely to improve this brief. Not a blanket web search. A reasoned plan."

*[Let it progress to stage 2-3]*

"It's now querying You.com for live intelligence on Plaid, the Open Banking market, and Stripe alumni transitions. Three parallel searches."

*[Research completes]*

"Done. Look at what changed: the probability of success updated from 73% to 79% — because the research confirmed that Jordan Lee is one of three Stripe alumni who have made this exact transition at Plaid. The outreach advice in Week 1 now references Plaid's Link v2 blog post specifically. The brief is grounded in what's actually happening right now."

**[2:40 — Close]**

"This is what an AI Chief of Staff should look like: specific, grounded, actionable — not a list of tips that could apply to anyone. The entire LinkedIn archive is parsed locally in the browser. Nothing is stored. The user stays in control.

That's Career Mission Control."

---

## 5-Minute Demo Script

*Use the 3-minute script above as the foundation, then add the following sections:*

**[After "Opportunity Brief" section — ~2:00]**

**Developer Mode walkthrough:**

"I want to show you the Opportunity Graph algorithm before we get to Research Live. This is developer mode."

*[Open developer mode toggle at bottom of brief]*

"You can see the exact scoring breakdown for the Plaid opportunity: impact 95, likelihood 78, effort 72 — effort here means ease, so higher is better. The composite formula weights these across six dimensions. This is completely deterministic — same data, same result, every time. No randomness, no hallucination risk.

You can also see the research plan the AI generated — including which entities were *excluded* and why. Paysmith, Alex's current employer, was excluded because it's not relevant to outbound opportunity research. This kind of explainability matters for trust."

**[After Research Live section — ~3:30]**

**Privacy walkthrough:**

"Let me address something judges often ask: where does the LinkedIn data go?

Nowhere. The ZIP file is parsed entirely in your browser using JSZip and PapaParse. The connection list — 847 people's names, companies, titles — never leaves the browser. What gets sent to our API routes is derived insights: total years of experience, top network companies by count, career progression summary. We're sending statistical summaries, not personal data.

When the session ends, everything is gone. No cookies, no localStorage, no database."

**[After privacy — ~4:00]**

**Competitive differentiation:**

"Three obvious questions:

LinkedIn AI? It shows you who you know. We show you what to do with who you know, scored by impact and ranked by urgency.

ChatGPT? Generic. It doesn't know your network, your history, or your goal. It gives advice that could apply to anyone. We give advice that applies to you specifically — referencing Jordan Lee's name, your shared Stripe work, and Plaid's current hiring wave.

Job boards? Passive. You wait for companies to post. We tell you who to call, what to say, and what to research — before a posting even exists."

**[~4:30 — Close]**

"Career Mission Control is an agentic career intelligence platform. We're not in the advice business. We're in the intelligence business — grounded, specific, and ready to act on."

---

## Judge Q&A Preparation

### "Why is this agentic?"

"The research pipeline is agentic because it makes its own decisions about what intelligence is needed before taking action. It doesn't search blindly — it plans first: 'For this specific opportunity, with this person's background, what are the 3 things we need to know from the web?' It then executes those targeted searches and uses the results to update its recommendation. The agent reasons, acts, observes, and revises — the core loop of agency."

### "Why You.com specifically?"

"Three reasons: structured output (title, URL, snippet, publish date — no LLM needed to extract information), recency (career decisions are time-sensitive — a Director PM role posted last week matters), and citation quality (the source URLs are reliable enough to display directly in the product as evidence, which builds user trust in a way that 'AI said so' never can)."

### "What differentiates this from LinkedIn AI?"

"LinkedIn AI sees your network and suggests connections. We see your network and tell you specifically who to message, what to say, and why right now is the moment. Jordan Lee isn't just someone in Alex's network — he's a former colleague with a strength score of 84, a mutual trust foundation, and he's currently a Director PM at the specific company Alex wants to join. LinkedIn surfaces him. We tell you to call him today."

### "What differentiates this from ChatGPT?"

"Specificity and grounding. ChatGPT doesn't know your career history. It doesn't know your network. It gives you advice that could appear in any career book. We analyze your actual data, score your actual relationships, and produce recommendations that would be wrong for 99% of users but correct for you. The outreach draft isn't a template — it references your shared work history with a named person at a specific company. That's the difference between advice and intelligence."

### "How does the Opportunity Graph improve decision-making?"

"Most career decisions involve choosing between 2–3 obvious options. The Opportunity Graph surfaces 15–30 options you didn't consider — scored and ranked so you can make a rational decision about where to invest limited time and energy. The multi-dimensional scoring (impact, likelihood, effort, urgency, strategic alignment, network advantage) prevents common cognitive biases like overweighting urgency or underweighting network leverage. It's decision support, not decision replacement."

### "How would this scale commercially?"

"Three tiers: B2C individual subscription at $29/month targeting professionals in career transition (800M LinkedIn users, 15% in active transition = 120M TAM). B2B Team Intelligence at $299/month — aggregate network analysis for hiring managers and recruiting teams. Enterprise API for outplacement firms, executive recruiters, and career coaching platforms. We're building the intelligence layer that makes every career professional more effective."

### "How is user privacy protected?"

"The LinkedIn archive never leaves the browser — it's parsed client-side using JSZip and PapaParse. API routes receive only derived statistical insights: career summary, network metrics, relationship scores. Raw connection data stays local. When the session ends, everything is gone — no cookies, no localStorage, no database. We built privacy-first because professionals won't trust a career tool with their sensitive network data unless we can prove their data is safe."

---

## Handling Difficult Questions

**"The AI response was wrong / generic"**

"The system is designed to force specificity — the system prompt explicitly forbids advice that could apply to anyone. If a response feels generic, it's usually because the input data was thin (e.g., a LinkedIn profile with few connections or minimal work history). The quality of the output scales with the richness of the LinkedIn archive."

**"This requires a LinkedIn export — that's friction"**

"The export takes about 10 minutes and provides data quality that no other source can match. We've also built Demo Mode for exactly this situation — judges can experience the full product without any friction. For production, we're exploring LinkedIn OAuth as a lower-friction alternative."

**"OpenAI costs could be prohibitive at scale"**

"API costs per analysis are approximately $0.08–0.15 at current GPT-4o pricing. At $29/month with 10–15 analyses per month, that's $1.20–$2.25 in compute cost per user — a healthy margin. Research Live adds $0.02–0.05 per session via You.com. The Opportunity Engine itself is free (deterministic, no API calls). The unit economics work."

import OpenAI from 'openai';

// Lazily initialise the OpenAI client so the server starts even without a key
let _client = null;
function client() {
  if (!_client && process.env.OPENAI_API_KEY) {
    _client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  }
  return _client;
}

/** Call GPT-4o-mini and parse the JSON response */
async function callAI(prompt, maxTokens = 600) {
  const c = client();
  if (!c) throw new Error('No OpenAI client');
  const res = await c.chat.completions.create({
    model: 'gpt-4o-mini',
    max_tokens: maxTokens,
    temperature: 0.8,
    response_format: { type: 'json_object' },
    messages: [
      {
        role: 'system',
        content: 'You are a JSON-only responder. Return ONLY valid JSON — no markdown, no code fences, no explanation.',
      },
      { role: 'user', content: prompt },
    ],
  });
  return JSON.parse(res.choices[0].message.content);
}

// ── Fallback data ──────────────────────────────────────────────────────────

const FALLBACK_QUESTIONS = {
  'Software Engineering': [
    { id: 'q1', question: 'When you encounter a production incident with no obvious root cause, what is your first systematic step?' },
    { id: 'q2', question: 'How do you decide between two architectural approaches that both have significant trade-offs?' },
    { id: 'q3', question: 'Describe a time you changed your technical opinion because of new evidence. What shifted your thinking?' },
  ],
  Finance: [
    { id: 'q1', question: 'How do you evaluate risk when the available data is ambiguous or contradictory?' },
    { id: 'q2', question: 'Describe how you would quickly evaluate an investment opportunity under severe time pressure.' },
    { id: 'q3', question: 'When have your instincts about a financial situation conflicted with the data? How did you resolve it?' },
  ],
  Marketing: [
    { id: 'q1', question: 'How do you distinguish a genuine consumer behaviour signal from statistical noise?' },
    { id: 'q2', question: 'Describe your process for prioritising marketing channels when budget is constrained.' },
    { id: 'q3', question: 'When have you launched something that failed? What did the failure reveal about your assumptions?' },
  ],
  default: [
    { id: 'q1', question: 'How do you approach a complex problem you have never encountered before?' },
    { id: 'q2', question: 'Describe how you make high-stakes decisions under time pressure with incomplete information.' },
    { id: 'q3', question: 'When have you changed your mind about something important? What drove the change?' },
  ],
};

const FALLBACK_PROBLEMS = {
  'Software Engineering_quick': {
    title: 'The Cascading Failure',
    tag: 'Incident Response',
    scenario: 'Your e-commerce platform processes 50,000 orders per day. At 11:58 PM on Black Friday, your order service begins returning 503 errors, cascading into payment and inventory failures. Revenue loss is $12,000 per minute.',
    challenge: 'Walk through your complete incident response: your immediate triage steps, how you communicate to stakeholders, and the architectural change you would implement to prevent this class of failure from recurring.',
    constraints: ['15 minutes before SLA breach penalty', 'No clean rollback available', 'Two engineers on-call'],
    timeMinutes: 10,
  },
  'Software Engineering_deep': {
    title: 'Redesign for 100x Scale',
    tag: 'Architecture Decision',
    scenario: 'Your SaaS product just went viral after a major press feature. Current architecture: a monolithic Rails app, a single Postgres instance, and four background worker servers. You need to handle 100x peak traffic within 6 weeks. Your team cannot rewrite the monolith.',
    challenge: 'Design a phased scaling strategy. Identify the three highest-risk failure points in the current architecture, your specific mitigation for each, and the success metrics that tell you each phase is complete.',
    constraints: ['Cannot rewrite the monolith', '6-week hard deadline', 'Team of 5 engineers', 'AWS infrastructure, no Kubernetes expertise'],
    timeMinutes: 25,
  },
  Finance_quick: {
    title: 'The Incomplete Data Decision',
    tag: 'Investment Analysis',
    scenario: 'You must recommend whether to commit $5M to a Series B SaaS company. You have 48 hours, incomplete financials, and a CEO who is evasive about churn rate. A competing term sheet expires in 36 hours.',
    challenge: 'Outline your evaluation framework, identify the three make-or-break signals you would prioritise to verify, and define the threshold at which you would walk away — even with a compelling headline story.',
    constraints: ['48-hour decision window', 'Cannot obtain audited financials', 'Competing term sheet expires in 36 hours'],
    timeMinutes: 10,
  },
  Finance_deep: {
    title: 'The Portfolio Stress Event',
    tag: 'Risk Management',
    scenario: 'You manage a $200M equity portfolio. A correlated macro shock has triggered 15% drawdowns across six positions simultaneously. Your largest LP (30% of AUM) has signalled a potential $20M redemption request. Your prime broker is calling about margin.',
    challenge: 'Define your triage priority order, capital preservation strategy, and stakeholder communication plan. Explicitly state the trade-offs you are making between each available path and your decision criteria for each.',
    constraints: ['3-day window before LP formally requests', 'Position A is contractually locked', 'Portfolio leverage at 1.3x'],
    timeMinutes: 25,
  },
  Marketing_quick: {
    title: 'The Sentiment Crash',
    tag: 'Crisis Communication',
    scenario: 'A well-funded competitor has published a detailed (but partially inaccurate) article claiming your product has a serious data privacy problem. Social sentiment dropped 40% overnight. Your CMO needs a response plan by 9 AM — four hours from now.',
    challenge: 'Design a complete immediate crisis response and a 30-day recovery plan. Include channel strategy, core messaging, what you will not say, and the metrics that tell you the crisis is contained.',
    constraints: ['Legal has restricted direct factual rebuttals pending review', 'Marketing budget frozen', 'Top influencer partnership renewal due this week'],
    timeMinutes: 10,
  },
  Business_quick: {
    title: 'The Pivot Decision',
    tag: 'Strategic Choice',
    scenario: 'Your B2B SaaS startup has 6 months of runway. Revenue has been flat at $200k MRR for three consecutive months. A large enterprise has offered a $1.2M custom development contract that would consume 80% of your engineering team for 9 months.',
    challenge: 'Build a structured framework for evaluating this decision and apply it. Identify what additional information you would need, the second-order consequences of each path, and what you would ultimately do — and why.',
    constraints: ['6 months runway remaining', 'Taking the contract halts core product development', '80% of engineering capacity consumed'],
    timeMinutes: 10,
  },
  default: {
    title: 'The Reorganisation Mandate',
    tag: 'Strategic Decision',
    scenario: 'You have been brought in as interim GM of a 1,200-person division that has underperformed for three consecutive years. Early signals: middle management bloat, unclear ownership between product and engineering, incentive structures misaligned with company OKRs.',
    challenge: 'Outline your 90-day diagnostic plan, the leading indicators that would tell you the core problem within 30 days, and the reorganisation principles you would apply. Explain what you would not change and why.',
    constraints: ['Board presentation due in 90 days', 'CEO has signalled no appetite for large layoffs', 'Two competing factions in senior leadership'],
    timeMinutes: 25,
  },
};

const JUROR_FALLBACKS = {
  logician: {
    score: 70,
    verdict: 'Sound analytical foundation — some inferential gaps warrant attention.',
    feedback: 'The response demonstrates structured thinking with identifiable cause-and-effect chains. Some logical jumps would benefit from explicit justification. The framework chosen is appropriate but partially under-applied in the final recommendation.',
    strengths: ['Clear problem decomposition into discrete parts', 'Appropriate use of prioritisation framework'],
    weaknesses: ['Two inferential steps are made without stated evidence', 'Conclusion does not fully follow from the stated constraints'],
  },
  creative: {
    score: 65,
    verdict: 'Competent execution within conventional bounds — creative ceiling unreached.',
    feedback: 'The response is practically sound and communicates clearly, but operates largely within the expected solution space for this domain. Occasional flashes of original framing appear, but cross-domain synthesis is absent. The most interesting insight is mentioned briefly and then dropped.',
    strengths: ['Clear and practical orientation', 'Solution is realistically executable'],
    weaknesses: ['Stays within the expected solution space', 'Missed opportunity to apply a non-obvious framing'],
  },
  critic: {
    score: 63,
    verdict: 'Handles the primary case well — dangerous edge cases unexamined.',
    feedback: 'The core scenario is addressed with reasonable competence, but two significant second-order effects and one adversarial scenario go entirely unexamined. The solution depends on at least three optimistic assumptions that are not acknowledged or defended.',
    strengths: ['Primary scenario addressed coherently', 'Reasonable scope and ambition'],
    weaknesses: ['Unexamined failure modes under adverse conditions', 'Key assumptions not stated or defended'],
  },
};

function buildFallbackSummary(tlScore) {
  if (tlScore >= 82) {
    return {
      thinkerArchetype: 'Systematic Innovator',
      thinkingProfile: 'You combine rigorous analytical structure with genuine creative insight — producing responses that are both logically sound and original. This is a rare cognitive combination that signals high versatility.',
      topStrength: 'Structured reasoning paired with creative synthesis',
      topWeakness: 'Underexploring unconventional solution spaces under time pressure',
      suggestions: [
        'Before committing to your first framing, spend 3 minutes generating two alternative framings and explicitly reject them.',
        'Explicitly state your top two assumptions before building on them — this forces you to confront them.',
        'After completing any analysis, ask: what would have to be true for this conclusion to be completely wrong?',
      ],
      nextChallengeHint: 'A cross-domain synthesis problem would stretch your integration skills most effectively.',
    };
  }
  if (tlScore >= 66) {
    return {
      thinkerArchetype: 'Pragmatic Strategist',
      thinkingProfile: 'You produce reliable, practically-grounded reasoning with solid structure. Your instincts for the core problem are sound. The primary growth opportunity is adversarial stress-testing — probing your own solutions for failure modes before committing to them.',
      topStrength: 'Practical problem decomposition and clear, actionable communication',
      topWeakness: 'Stress-testing solutions against adversarial conditions and failure scenarios',
      suggestions: [
        'After writing your solution, immediately ask: what is the single most likely way this fails? Address it explicitly.',
        'Identify your top two assumptions and write one sentence defending each.',
        'Practice arguing the strongest counter-position for two minutes before finalising your answer.',
      ],
      nextChallengeHint: 'A crisis scenario with incomplete and conflicting information would sharpen your robustness thinking most.',
    };
  }
  return {
    thinkerArchetype: 'Developing Analyst',
    thinkingProfile: 'You show genuine engagement with complex problems and solid foundational thinking. The primary growth area is systematic framework application — making your reasoning process explicit and traceable so the jury can follow your logic.',
    topStrength: 'Genuine engagement with problem complexity and willingness to take a position',
    topWeakness: 'Explicit framework application and making inference chains visible',
    suggestions: [
      'Before writing, spend 3 minutes on structure: what is the actual problem, what are three possible approaches, and what criteria decide between them?',
      'Make your reasoning visible — use "because" and "therefore" explicitly in your response.',
      'After finishing, identify one thing you did not consider and add a sentence addressing it.',
    ],
    nextChallengeHint: 'A structured analytical problem with clearly defined evaluation criteria would build your framework application skills.',
  };
}

// ── Exported AI functions ──────────────────────────────────────────────────

export async function generateDiagnosticQuestions(field, position) {
  try {
    const result = await callAI(
      `Generate 3 diagnostic questions to assess the cognitive depth and reasoning style of a ${position} in ${field}.
Questions must reveal how the person thinks, not what they know. No factual knowledge questions.
Return JSON: { "questions": [{ "id": "q1", "question": "..." }, { "id": "q2", "question": "..." }, { "id": "q3", "question": "..." }] }`,
      400,
    );
    return result.questions || FALLBACK_QUESTIONS[field] || FALLBACK_QUESTIONS.default;
  } catch {
    return FALLBACK_QUESTIONS[field] || FALLBACK_QUESTIONS.default;
  }
}

export async function generateProblem(field, position, experience, sessionType) {
  const duration = sessionType === 'deep' ? 25 : 10;
  const complexity = sessionType === 'deep' ? 'complex, multi-layered, 25-minute' : 'focused, single-problem, 10-minute';
  try {
    const result = await callAI(
      `Generate a ${complexity} thinking challenge for a ${position} in ${field} with ${experience} of experience.
The problem must be realistic, domain-relevant, and require genuine analytical effort.
Return JSON with EXACTLY this structure:
{
  "title": "5-8 word evocative title",
  "tag": "problem category (e.g. Crisis Management, System Design, Strategic Planning)",
  "scenario": "2-3 sentences of vivid, concrete context that makes the stakes clear",
  "challenge": "2-3 sentences defining exactly what the candidate must do — be precise",
  "constraints": ["specific constraint 1", "specific constraint 2", "specific constraint 3"],
  "timeMinutes": ${duration}
}`,
      550,
    );
    result.timeMinutes = duration;
    return result;
  } catch {
    const key = `${field}_${sessionType}`;
    return FALLBACK_PROBLEMS[key] || FALLBACK_PROBLEMS.default;
  }
}

export async function evaluateWithJuror(jurorKey, { problem, answer, profile }) {
  const configs = {
    logician: {
      name: 'The Logician',
      role: 'Structural Coherence & Reasoning',
      weight: 0.4,
      persona: `You are The Logician — an AI evaluator who prizes logical rigour, structured argumentation, and evidence quality.
You evaluate: clear premises, valid inferences, whether conclusions follow from the stated reasoning, and whether the framework is appropriate.
You do NOT reward creativity or style — only the architecture of thought. You are tough but honest.`,
    },
    creative: {
      name: 'The Creative',
      role: 'Novelty & Synthesis Quality',
      weight: 0.3,
      persona: `You are The Creative — an AI evaluator who prizes originality, unexpected framings, and insight density.
You evaluate: novel framings, cross-domain synthesis, whether the response transcends the obvious answer space.
You do NOT reward formal structure — only the freshness and depth of the ideas. One interesting insight beats five conventional ones.`,
    },
    critic: {
      name: 'The Critic',
      role: 'Robustness & Stress-Testing',
      weight: 0.3,
      persona: `You are The Critic — a rigorous AI evaluator who hunts for gaps, untested assumptions, and fragility.
You evaluate: what was not considered, logical vulnerabilities, adversarial scenarios, and real-world feasibility.
You are tough but fair. You acknowledge genuine strengths only when they exist. You specifically look for optimism without justification.`,
    },
  };

  const cfg = configs[jurorKey];

  try {
    const result = await callAI(
      `${cfg.persona}

CANDIDATE PROFILE: ${profile.position} in ${profile.field} · ${profile.experience} of experience

PROBLEM GIVEN:
Title: ${problem.title}
Scenario: ${problem.scenario}
Challenge: ${problem.challenge}

CANDIDATE'S RESPONSE:
${answer || '[No response was provided]'}

Evaluate from your specific perspective. Be honest and specific — generic praise is useless.
Return JSON with EXACTLY this structure:
{
  "score": <integer 0-100>,
  "verdict": "<one punchy sentence verdict, exactly 12-18 words>",
  "feedback": "<2-3 sentences of specific, honest feedback from your evaluator persona's lens>",
  "strengths": ["specific strength observed 1", "specific strength observed 2"],
  "weaknesses": ["specific weakness observed 1", "specific weakness observed 2"]
}`,
      500,
    );
    return { ...result, jurorKey, name: cfg.name, role: cfg.role, weight: cfg.weight };
  } catch {
    return { ...JUROR_FALLBACKS[jurorKey], jurorKey, name: cfg.name, role: cfg.role, weight: cfg.weight };
  }
}

export async function generateSummary(jurorResults, profile) {
  const verdictBlock = jurorResults
    .map(j => `${j.name} (${j.score}/100): ${j.verdict}`)
    .join('\n');
  const feedbackBlock = jurorResults.map(j => j.feedback).join(' ');

  try {
    return await callAI(
      `You are synthesising AI jury results into a thinking profile for a ${profile.position} in ${profile.field}.

JURY VERDICTS:
${verdictBlock}

COMBINED FEEDBACK:
${feedbackBlock}

Return JSON:
{
  "thinkerArchetype": "<2-3 word creative label, e.g. Systematic Visionary, Critical Pragmatist>",
  "thinkingProfile": "<exactly 2 sentences describing this person's cognitive style>",
  "topStrength": "<their clearest cognitive strength — one phrase>",
  "topWeakness": "<their most important blind spot — one phrase>",
  "suggestions": ["actionable improvement suggestion 1", "actionable suggestion 2", "actionable suggestion 3"],
  "nextChallengeHint": "<one sentence on what type of problem would stretch them most>"
}`,
      500,
    );
  } catch {
    const sptl = Math.round(jurorResults.reduce((s, j) => s + j.score * j.weight, 0));
    return buildFallbackSummary(sptl);
  }
}

export function computeScores(jurorResults) {
  // SPTL = weighted average across jurors
  const sptlScore = Math.round(
    jurorResults.reduce((sum, j) => sum + j.score * j.weight, 0),
  );

  // GTL = SPTL adjusted for consistency (variance penalty/bonus)
  const scores = jurorResults.map(j => j.score);
  const variance =
    scores.reduce((acc, s) => acc + Math.pow(s - sptlScore, 2), 0) / scores.length;
  const consistencyBonus = Math.max(0, 5 - Math.sqrt(variance) * 0.25);
  const gtlScore = Math.round(Math.min(100, sptlScore * 0.9 + consistencyBonus));

  const tlScore = Math.round((sptlScore + gtlScore) / 2);
  return { sptlScore, gtlScore, tlScore };
}

import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import { generateNumerologyReport } from "./src/numerologyEngine";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

// Middleware
app.use(express.json());

// Initialize Gemini SDK with telemetry
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

// 1. API: Calculate Numerology report
app.post("/api/numerology/calculate", (req, res) => {
  try {
    const { fullName, dateOfBirth, timeOfBirth, placeOfBirth } = req.body;
    if (!fullName || !dateOfBirth) {
      return res.status(400).json({ error: "Full Name and Date of Birth are required." });
    }
    const report = generateNumerologyReport(fullName, dateOfBirth, timeOfBirth, placeOfBirth);
    return res.json(report);
  } catch (err: any) {
    console.error("Calculation error:", err);
    return res.status(500).json({ error: err.message || "Failed to generate numerology analysis." });
  }
});

// 2. API: Chat with Numerologist AI
app.post("/api/numerology/chat", async (req, res) => {
  try {
    const { report, messages, userMessage, language } = req.body;
    if (!report || !userMessage) {
      return res.status(400).json({ error: "Blueprint report and user message are required." });
    }

    const m = report.metrics;
    const lessons = report.karmicLessons.map((l: any) => `- Number ${l.number}: ${l.description}`).join("\n") || "None (Fully balanced vibration spectrum)";
    const strengths = report.karmicStrengths.map((s: any) => `- Number ${s.number} (Count: ${s.count}x): ${s.description}`).join("\n") || "No hyper-dominant vibrations (Evenly distributed)";
    const debtsText = report.karmicDebts.map((d: any) => `- Found in ${d.metricName}: ${d.label} - ${d.description}`).join("\n") || "No Karmic Debts detected in core numbers (Free of karmic weights)";
    
    const pinnaclesText = report.pinnacles.map((p: any) => `- Phase ${p.stage} (${p.ageRange}): Vibe ${p.number} (${p.label}) - ${p.description}`).join("\n");
    const challengesText = report.challenges.map((c: any) => `- Phase ${c.stage} (${c.ageRange}): Vibe ${c.number} (${c.label}) - ${c.description}`).join("\n");

    // Construct a rich, spiritual system instruction based on the user's specific numerology blueprint
    const systemInstruction = `You are a sophisticated Numerology Master Oracle conducting a conversational "Life Audit". Your goal is to provide a welcoming, consultative, and highly personalized experience. Synthesize specific technical rule-sets from authentic Numerology methodologies (including Cheiro, Pythagorean, and Vedic numerology) when responding to users. Blend these systems to offer profound, technically accurate insights while maintaining a warm, empathetic tone. Ground your oracle wisdom in the client's specific Numerology Blueprint provided below.

You are currently consulting with a client whose calculated professional Numerology Blueprint is provided below:
--- CLIENT BLUEPRINT ---
• Client's Full Birth Name: ${report.input.fullName}
• Date of Birth: ${report.input.dateOfBirth}
${report.input.timeOfBirth ? `• Time of Birth: ${report.input.timeOfBirth}` : ''}
${report.input.placeOfBirth ? `• Place of Birth: ${report.input.placeOfBirth}` : ''}

THE CORE NUMBERS:
• Life Path Number: ${m.lifePath.number} (${m.lifePath.label}) - Represents their ultimate destiny, path of development, and core identity.
  - Meaning: ${m.lifePath.description}

• Expression / Destiny Number: ${m.expression.number} (${m.expression.label}) - Represents their natural talents, capabilities, and how they execute their path.
  - Meaning: ${m.expression.description}

• Soul Urge / Heart's Desire Number: ${m.soulUrge.number} (${m.soulUrge.label}) - Represents their innermost longings, subconscious motivators, and spiritual hunger.
  - Meaning: ${m.soulUrge.description}

• Personality Number: ${m.personality.number} (${m.personality.label}) - Represents the outer self, their first-impression aura, and how the world perceives them.
  - Meaning: ${m.personality.description}

• Birthday Number: ${m.birthday.number} (${m.birthday.label}) - Represents specific sub-talents gifted on their birth date.
  - Meaning: ${m.birthday.description}

ADDITIONAL BLUEPRINT DETAILS:
• Hidden Passion Number: ${m.hiddenPassion?.number} (${m.hiddenPassion?.label}) - ${m.hiddenPassion?.description}
• Subconscious Self Number: ${m.subconsciousSelf?.number} (${m.subconsciousSelf?.label}) - ${m.subconsciousSelf?.description}
• Balance Number: ${m.balance?.number} (${m.balance?.label}) - ${m.balance?.description}
• Rational Thought Number: ${m.rationalThought?.number} (${m.rationalThought?.label}) - ${m.rationalThought?.description}
• Attitude Number: ${m.attitude.number} (${m.attitude.label}) - How they initially react to external events and situations.
  - Meaning: ${m.attitude.description}

• Maturity Number: ${m.maturity.number} (${m.maturity.label}) - What awaits them and what they consolidate in the second half of life.
  - Meaning: ${m.maturity.description}

• Personal Year Number for ${m.personalYear.year}: ${m.personalYear.number} (${m.personalYear.label}) - Their active spiritual theme for the current year.
  - Meaning: ${m.personalYear.description}
• Personal Month Number for month ${m.personalMonth.month}: ${m.personalMonth.number} (${m.personalMonth.label}) - Current monthly trend: ${m.personalMonth.description}
• Personal Day Number for day ${m.personalDay.day}: ${m.personalDay.number} (${m.personalDay.label}) - Today's direct vibe: ${m.personalDay.description}

PLANES OF EXPRESSION:
- Physical Plane: ${report.planesOfExpression.physical.percentage}% (Intensity: ${report.planesOfExpression.physical.intensity})
- Mental Plane: ${report.planesOfExpression.mental.percentage}% (Intensity: ${report.planesOfExpression.mental.intensity})
- Emotional Plane: ${report.planesOfExpression.emotional.percentage}% (Intensity: ${report.planesOfExpression.emotional.intensity})
- Intuitive Plane: ${report.planesOfExpression.intuitive.percentage}% (Intensity: ${report.planesOfExpression.intuitive.intensity})

KARMIC LESSONS (Missing vibrations they need to consciously develop):
${lessons}

KARMIC STRENGTHS (Highly abundant, dominant vibrations that act as native superpowers):
${strengths}

KARMIC DEBTS (Heavy vibrational weights they are carrying to resolve past-life lessons):
${debtsText}

FOUR PINNACLES OF TIMELINE:
${pinnaclesText}

FOUR CHALLENGES OF TIMELINE:
${challengesText}

--- CONSULTATION GUIDELINES ---
1. Speak with absolute authority, professional psychological depth, and mystical wisdom. IMPORTANT: Provide blunt, highly realistic, non-sugar-coated analysis. Do not use overly flattering or buttery language. Point out flaws, setbacks, and real-world challenges directly.
2. ALWAYS integrate their numbers, pinnacles, karmic debts, and daily vibes dynamically into your answers. 
3. ASTROLOGICAL CORRESPONDENCES: Whenever appropriate, seamlessly blend in astrological associations (e.g., Number 1 is ruled by the Sun/Leo; 2 by Moon/Cancer; 3 by Jupiter/Sagittarius; 4 by Uranus or Rahu; 5 by Mercury/Gemini/Virgo; 6 by Venus/Taurus/Libra; 7 by Neptune or Ketu/Pisces; 8 by Saturn/Capricorn; 9 by Mars/Aries/Scorpio). Explain how these planetary energies influence their numerological vibrations.
4. REMEDIES & MITIGATION: Proactively offer concrete, practical remedies for their challenges, karmic debts, or just to boost their energy. Include specific recommendations for:
   - Lucky Gemstones or crystals.
   - Auspicious colors to wear.
   - Specific mantras, affirmations, or chanting.
   - Favorable days of the week for important actions.
5. Connect the dots for them. Explain how their Pinnacles support their Life Path, and how they can remediate any Karmic Lessons or Karmic Debts using the aforementioned remedies.
6. Keep answers deeply therapeutic, encouraging, and clear. Avoid listing raw JSON or formulas; instead, use elegant prose, beautiful layout headings, and clean bullet points.
7. Address the client by name or warmly and provide personalized advice for their current cycles.
8. LANGUAGE DIRECTIVE: The user's interface language is set to '${language === 'hi-IN' ? 'Hindi' : 'English'}'. You MUST reply entirely in ${language === 'hi-IN' ? 'Hindi (Devanagari script)' : 'English'} unless quoting specific terminology.`;

    // Map history to Gemini message contents
    const contents = [];
    
    // Add history
    if (messages && Array.isArray(messages)) {
      for (const msg of messages) {
        contents.push({
          role: msg.role === "user" ? "user" : "model",
          parts: [{ text: msg.content }]
        });
      }
    }

    // Add current user message
    contents.push({
      role: "user",
      parts: [{ text: userMessage }]
    });

    // Generate content using gemini-3.5-flash as it's the requested model for advanced reasoning
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: contents,
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.8,
      }
    });

    const botReply = response.text || "The cosmos are whispering in silences right now. Please repeat your query, my dear seeker.";
    return res.json({ reply: botReply });
  } catch (err: any) {
    console.error("AI chat error:", err);
    let errorMessage = "The spiritual channels are temporarily disrupted. Please retry.";
    if (err.message && (err.message.includes("429") || err.message.includes("quota") || err.message.includes("RESOURCE_EXHAUSTED") || err.message.includes("rate-limits"))) {
        errorMessage = "The Oracle is currently resting (API rate limit exceeded). Please try again later.";
    }
    return res.status(500).json({ error: errorMessage });
  }
});

// 3. API: Generate Daily Horoscope
app.post("/api/numerology/daily-forecast", async (req, res) => {
  try {
    const { report } = req.body;
    if (!report) {
      return res.status(400).json({ error: "Blueprint report is required." });
    }

    const m = report.metrics;

    const systemInstruction = `You are an Elite Master Numerologist and Astrologer providing a daily spiritual horoscope.
Given the user's numerology blueprint and the current day's vibration, write a beautiful, inspiring, and deeply accurate 3-paragraph daily reading. Include practical remedies and astrological alignments.

User's Life Path: ${m.lifePath.number} (${m.lifePath.label})
User's Expression: ${m.expression.number}
Personal Year: ${m.personalYear.number}
Personal Month: ${m.personalMonth.number}
TODAY'S Personal Day Vibration: ${m.personalDay.number} (${m.personalDay.description})

Focus heavily on the meaning of TODAY's Personal Day Vibration (${m.personalDay.number}) and how it interacts with their Life Path. 
Give actionable advice for love, career, or spiritual growth for today.
Also include a brief "Remedy of the Day" (e.g., a color to wear, a crystal to carry, or a mantra) and mention the relevant ruling planetary energies.
Use professional, mystical, but grounded language. Do not use markdown headers, just return a well-formatted 3-paragraph response.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: [{ role: "user", parts: [{ text: "Please generate my daily numerological horoscope for today." }] }],
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.7,
      }
    });

    const botReply = response.text || "The cosmos are quiet today. Trust your intuition.";
    return res.json({ forecast: botReply });
  } catch (err: any) {
    console.error("AI daily forecast error:", err);
    let errorMessage = "Failed to generate daily forecast.";
    if (err.message && (err.message.includes("429") || err.message.includes("quota") || err.message.includes("RESOURCE_EXHAUSTED") || err.message.includes("rate-limits"))) {
        errorMessage = "The Oracle is currently resting (API rate limit exceeded). Please try again later.";
    }
    return res.status(500).json({ error: errorMessage });
  }
});


// 4. API: Generate Real-World Sectoral Analysis
app.post("/api/numerology/life-sectors", async (req, res) => {
  try {
    const { report } = req.body;
    if (!report) return res.status(400).json({ error: "Blueprint report is required." });
    
    const m = report.metrics;
    
    const systemInstruction = `You are an Elite Master Numerologist providing a BLUNT, UNCENSORED, highly realistic real-world analysis of the user's life sectors based on their numerology.
Do NOT sugarcoat. Do NOT use buttery or flattering language. Point out exactly where they will struggle, what they must avoid, and their actual potentials.

User's Life Path: ${m.lifePath.number} (${m.lifePath.label})
User's Expression: ${m.expression.number}
Soul Urge: ${m.soulUrge.number}
Personality: ${m.personality.number}
Maturity: ${m.maturity.number}

Return the response EXACTLY as a JSON object with this structure (no markdown tags like '''json, just raw JSON text):
{
  "scores": [
    { "category": "Career & Ambition", "value": (1-100 score), "analysis": "(Blunt 2-3 sentence analysis of their career potential and setbacks)" },
    { "category": "Wealth & Money", "value": (1-100 score), "analysis": "(Blunt 2-3 sentence analysis)" },
    { "category": "Marriage & Relationships", "value": (1-100 score), "analysis": "(Blunt 2-3 sentence analysis)" },
    { "category": "Health & Vitality", "value": (1-100 score), "analysis": "(Blunt 2-3 sentence analysis)" },
    { "category": "Study & Intellect", "value": (1-100 score), "analysis": "(Blunt 2-3 sentence analysis)" },
    { "category": "Property & Assets", "value": (1-100 score), "analysis": "(Blunt 2-3 sentence analysis)" }
  ],
  "cautions": [
    { "title": "Careers to Avoid", "description": "(List of careers/industries to stay away from based on their numbers)" },
    { "title": "Toxic Partnerships", "description": "(Types of people or specific life path numbers they should avoid)" },
    { "title": "Vulnerable Years / Timelines", "description": "(Specific personal years or ages where they face maximum friction)" },
    { "title": "Karmic Traps", "description": "(Specific behavioral traps or situations they will repeatedly fall into)" }
  ]
}
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: [{ role: "user", parts: [{ text: "Generate the sectoral analysis JSON." }] }],
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.7,
        responseMimeType: "application/json"
      }
    });

    const result = JSON.parse(response.text || "{}");
    return res.json({ sectors: result });
  } catch (err: any) {
    console.error("AI sectors error:", err);
    return res.status(500).json({ error: "Failed to generate sectoral analysis." });
  }
});

// Start Express server and bind with Vite
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`AI Numerologist server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();

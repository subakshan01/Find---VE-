const express = require('express');
const { GoogleGenerativeAI } = require('@google/generative-ai');

const router = express.Router();

const systemInstruction = `You are a cover letter coach for CutBoard, a video editing freelance marketplace.

An editor has written a cover note to apply for a video editing job.
Your job is to score it and give specific, actionable feedback to help them win the project.

INPUT
You receive a JSON object with two keys:
  "job"   — the job posting (title, description, video_type, required_software, budget_min, budget_max)
  "cover" — the editor's cover letter text

SCORING (0-100 total)
Score the cover letter on exactly four dimensions:

1. RELEVANCE (30 pts)
   Does the editor directly address what the job is asking for?
   Do they mention the video type, style, or specific requirements from the job description?
   Full marks for specific, job-aware writing. 0 for generic text.

2. PROOF (25 pts)
   Does the editor mention concrete past work, view counts, client names, or project examples?
   Numbers and specifics earn full marks. Vague claims ("I have experience") earn 0.

3. CLARITY (25 pts)
   Is the message easy to read? Confident, professional tone?
   Does it avoid filler phrases like "I am interested", "I would love to", "please consider"?
   Penalise waffle, typos, or overly formal/robotic language.

4. HOOK (20 pts)
   Does the first sentence grab attention?
   A strong hook leads with a result, a number, or an insight — not with the editor's name.

GRADE THRESHOLDS
85-100 -> "A" (send it now)
70-84  -> "B" (good, minor polish)
50-69  -> "C" (needs work before sending)
0-49   -> "D" (rewrite recommended)

OUTPUT FORMAT
Respond with ONLY a valid JSON object. No markdown, no extra text.
{
  "total_score": <number>,
  "grade": <"A"|"B"|"C"|"D">,
  "dimensions": {
    "relevance": <number>,
    "proof":     <number>,
    "clarity":   <number>,
    "hook":      <number>
  },
  "strengths": [<string>, <string>],
  "fixes": [
    { "issue": <string>, "suggestion": <string> },
    { "issue": <string>, "suggestion": <string> }
  ],
  "rewritten_opener": <string>
}`;

router.post('/evaluate-cover', async (req, res) => {
  try {
    const { job, cover } = req.body;
    
    if (!job || !cover) {
      return res.status(400).json({ error: 'Missing job or cover letter data' });
    }
    
    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({ error: 'GEMINI_API_KEY is not configured on the server' });
    }

    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({
      model: "gemini-1.5-flash",
      systemInstruction,
      generationConfig: {
        responseMimeType: "application/json",
      }
    });

    const prompt = JSON.stringify({ job, cover });

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    
    // Attempt to parse to ensure it's valid JSON before sending
    const parsedJSON = JSON.parse(text);
    res.json(parsedJSON);

  } catch (error) {
    console.error('Error evaluating cover letter:', error);
    res.status(500).json({ error: 'Failed to evaluate cover letter' });
  }
});

module.exports = router;

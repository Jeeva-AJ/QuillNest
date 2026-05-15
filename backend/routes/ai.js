const router = require('express').Router();
const { protect } = require('../middleware/auth');
const Groq = require('groq-sdk');

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY || 'placeholder' });

const SYSTEM_PROMPTS = {
  Admin: `You are an intelligent project management assistant for QuillNest, a collaborative anthology platform. 
You help Admin users with:
- Project summaries and status overviews
- Team productivity analysis
- Deadline management recommendations  
- Member performance insights
Keep responses concise, professional, and data-driven.`,

  Author: `You are a creative writing assistant for QuillNest, a collaborative anthology platform.
You help Authors with:
- Writing prompts and story ideas
- Character development suggestions
- Plot structure and pacing advice
- Overcoming writer's block
- Chapter and scene development
Be encouraging, creative, and specific to literary fiction and anthology writing.`,

  Editor: `You are a professional editorial assistant for QuillNest, a collaborative anthology platform.
You help Editors with:
- Grammar and syntax improvements
- Tone and style consistency checks
- Structural feedback suggestions
- Clarity and readability analysis
- Specific line editing recommendations
Be precise, constructive, and professional in editorial feedback.`,
};

// POST /api/ai/chat
router.post('/chat', protect, async (req, res) => {
  try {
    const { message, history } = req.body;
    if (!message) return res.status(400).json({ message: 'Message is required' });

    const systemPrompt = SYSTEM_PROMPTS[req.user.role] || SYSTEM_PROMPTS.Author;

    if (!process.env.GROQ_API_KEY || process.env.GROQ_API_KEY === 'your_groq_api_key_here') {
      // Demo mode — return a helpful static response
      const demoResponses = {
        Admin: `📊 **Project Overview**: I'd analyze your anthology's progress, highlight team bottlenecks, and suggest optimizations. Add your Groq API key in .env to enable full AI capabilities.`,
        Author: `✍️ **Writing Prompt**: Imagine your protagonist discovers an old letter that changes everything they believed about their past. What do they do next? Add your Groq API key in .env to enable full AI capabilities.`,
        Editor: `📝 **Editorial Note**: Consider varying sentence length for rhythm. Short sentences create impact. Longer ones allow ideas to breathe and develop naturally. Add your Groq API key in .env to enable full AI capabilities.`,
      };
      return res.json({ reply: demoResponses[req.user.role] || demoResponses.Author });
    }

    // Filter and build chat history for context
    const filteredHistory = (history || []).filter((h, i) => {
      if (i === 0 && h.role === 'model') return false; // Skip initial AI greeting
      return true;
    });

    const chatMessages = filteredHistory.map((h) => ({
      role: h.role === 'model' ? 'assistant' : 'user',
      content: h.content,
    }));

    const completion = await groq.chat.completions.create({
      messages: [
        { role: 'system', content: systemPrompt },
        ...chatMessages,
        { role: 'user', content: message },
      ],
      model: 'llama-3.3-70b-versatile',
    });

    const reply = completion.choices[0]?.message?.content || "";

    res.json({ reply });
  } catch (err) {
    console.error('AI route error details:', err);
    res.status(500).json({ message: 'AI service error: ' + err.message });
  }
});

module.exports = router;

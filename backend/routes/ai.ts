import express from 'express';
import OpenAI from 'openai';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { auth } from '../middleware/auth';
import Teacher from '../models/Teacher';
import Review from '../models/Review';

const router = express.Router();

// OpenAI Client
let openaiClient: OpenAI | null = null;
const getOpenAI = () => {
  if (!openaiClient) {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey || apiKey === 'your_openai_api_key') {
      return null;
    }
    openaiClient = new OpenAI({ apiKey });
  }
  return openaiClient;
};

// Gemini Client
let genAI: GoogleGenerativeAI | null = null;
const getGemini = () => {
  if (!genAI) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (apiKey) {
      genAI = new GoogleGenerativeAI(apiKey);
    }
  }
  return genAI;
};

router.post('/chat', auth, async (req: any, res) => {
  try {
    const { message, history } = req.body;
    const lowerMsg = message.toLowerCase();

    // Simple keyword-based search logic for "generic" questions
    if (lowerMsg.includes('best') && (lowerMsg.includes('teacher') || lowerMsg.includes('prof'))) {
      const subject = lowerMsg.replace(/who is the best|teacher|prof|in|for|\?/g, '').trim();
      let query: any = { averageRating: { $gt: 0 } };
      if (subject) {
        query.subjects = { $regex: subject, $options: 'i' };
      }

      const bestTeacher = await Teacher.findOne(query)
        .populate('userId', 'name')
        .sort({ averageRating: -1 });

      if (bestTeacher) {
        return res.json({
          reply: `Based on student ratings, the top-rated teacher ${subject ? `for ${subject}` : ''} is ${(bestTeacher.userId as any).name} from the ${bestTeacher.department} department, with an average rating of ${bestTeacher.averageRating.toFixed(1)}/5.`
        });
      }
    }

    if (lowerMsg.includes('summarize') && (lowerMsg.includes('review') || lowerMsg.includes('prof'))) {
      const name = lowerMsg.replace(/summarize reviews for|prof|teacher|\?/g, '').trim();
      if (name) {
        const teacherUser = await Teacher.find().populate({
          path: 'userId',
          match: { name: { $regex: name, $options: 'i' } }
        });
        const teacher = teacherUser.find(t => t.userId);

        if (teacher) {
          const reviews = await Review.find({ teacherId: teacher._id }).limit(5);
          if (reviews.length > 0) {
            const summary = reviews.map(r => `- ${r.comment}`).join('\n');
            return res.json({
              reply: `Here are some recent reviews for ${(teacher.userId as any).name}:\n${summary}`
            });
          }
          return res.json({ reply: `I couldn't find any reviews for ${(teacher.userId as any).name} yet.` });
        }
      }
    }

    // Fetch some context from DB to make the AI smarter
    const teachers = await Teacher.find({ averageRating: { $gt: 0 } })
      .populate('userId', 'name')
      .sort({ averageRating: -1 })
      .limit(5);

    const context = teachers.map(t =>
      `Teacher: ${(t.userId as any).name}, Dept: ${t.department}, Rating: ${t.averageRating}/5, Subjects: ${t.subjects.join(', ')}`
    ).join('\n');

    const systemPrompt = `You are TeachInsight AI Advisor. You help students find the best teachers and provide advice on learning based on teacher reviews. 
    Here is some current data from our platform:
    ${context}
    
    Be helpful, professional, and objective. If you don't have specific data about a teacher, say so.`;

    const openai = getOpenAI();
    if (openai) {
      try {
        const response = await openai.chat.completions.create({
          model: 'gpt-3.5-turbo',
          messages: [
            { role: 'system', content: systemPrompt },
            ...history,
            { role: 'user', content: message }
          ],
        });
        return res.json({ reply: response.choices[0].message.content });
      } catch (err) {
        console.error('OpenAI Error, falling back to Gemini:', err);
      }
    }

    // Fallback to Gemini
    const gemini = getGemini();
    if (gemini) {
      const model = gemini.getGenerativeModel({ model: 'gemini-1.5-flash' });
      const chat = model.startChat({
        history: history.map((h: any) => ({
          role: h.role === 'assistant' ? 'model' : 'user',
          parts: [{ text: h.content }],
        })),
      });

      const fullPrompt = `${systemPrompt}\n\nUser: ${message}`;
      const result = await chat.sendMessage(fullPrompt);
      const response = await result.response;
      return res.json({ reply: response.text() });
    }

    res.status(500).json({ message: 'AI services unavailable. Please check API keys.' });
  } catch (err) {
    console.error('AI Route Error:', err);
    res.status(500).json({ message: 'AI error' });
  }
});

router.get('/growth-plan', auth, async (req: any, res) => {
  try {
    const teacher = await Teacher.findOne({ userId: req.user.id });
    if (!teacher) return res.status(404).json({ message: 'Teacher not found' });

    const reviews = await Review.find({ teacherId: teacher._id, isFlagged: false }).limit(20);
    const reviewTexts = reviews.map(r => r.comment).join('\n');

    const systemPrompt = `You are a professional pedagogical advisor. Based on these student reviews, provide a personalized growth plan.
    You MUST return the response in the following JSON format:
    {
      "plan": "A detailed summary of the growth plan...",
      "strengths": ["Strength 1", "Strength 2", "Strength 3"],
      "focusAreas": ["Area 1", "Area 2", "Area 3"],
      "tips": [
        {"title": "Tip 1", "description": "Description 1"},
        {"title": "Tip 2", "description": "Description 2"}
      ]
    }`;
    const userPrompt = `Reviews:\n${reviewTexts || "No reviews yet. Provide a general plan for a new teacher."}`;

    let aiResponse = '';

    const openai = getOpenAI();
    if (openai) {
      try {
        const response = await openai.chat.completions.create({
          model: 'gpt-3.5-turbo',
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt }
          ],
          response_format: { type: 'json_object' }
        });
        aiResponse = response.choices[0].message.content || '';
      } catch (err) {
        console.error('OpenAI Growth Plan Error, falling back to Gemini:', err);
      }
    }

    if (!aiResponse) {
      const gemini = getGemini();
      if (gemini) {
        const model = gemini.getGenerativeModel({
          model: 'gemini-1.5-flash',
          generationConfig: { responseMimeType: "application/json" }
        });
        const result = await model.generateContent(`${systemPrompt}\n\n${userPrompt}`);
        const response = await result.response;
        aiResponse = response.text();
      }
    }

    if (aiResponse) {
      try {
        const parsedPlan = JSON.parse(aiResponse);
        await Teacher.findByIdAndUpdate(teacher._id, { growthPlan: aiResponse });
        return res.json(parsedPlan);
      } catch (e) {
        console.error('Failed to parse AI response as JSON:', aiResponse);
      }
    }

    res.status(500).json({ message: 'AI services unavailable.' });
  } catch (err) {
    console.error('AI Growth Plan Route Error:', err);
    res.status(500).json({ message: 'AI error' });
  }
});

export default router;

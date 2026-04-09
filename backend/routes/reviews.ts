import express from 'express';
import Review from '../models/Review';
import Teacher from '../models/Teacher';
import SystemLog from '../models/SystemLog';
import { auth } from '../middleware/auth';
import OpenAI from 'openai';
import { GoogleGenerativeAI } from '@google/generative-ai';

const router = express.Router();

let openaiClient: OpenAI | null = null;
const getOpenAI = () => {
  if (!openaiClient) {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey || apiKey === 'your_openai_api_key') return null;
    openaiClient = new OpenAI({ apiKey });
  }
  return openaiClient;
};

let genAI: GoogleGenerativeAI | null = null;
const getGemini = () => {
  if (!genAI) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (apiKey) genAI = new GoogleGenerativeAI(apiKey);
  }
  return genAI;
};

router.post('/', auth, async (req: any, res) => {
  try {
    const { teacherId, rating, comment, wouldTakeAgain } = req.body;
    const openai = getOpenAI();
    const gemini = getGemini();

    // 1. Manual Profanity Filter (Instant Catch)
    const profanityList = ['fuck', 'basterd', 'bastard', 'shit', 'asshole', 'bitch', 'fucker', 'dick'];
    const containsProfanity = profanityList.some(word => comment.toLowerCase().includes(word));

    let sentiment = 'neutral';
    let isFlagged = containsProfanity;
    let moderationReason = containsProfanity ? 'Flagged for profanity (Manual Filter)' : '';

    // 2. AI Moderation Check
    if (!isFlagged) {
      if (openai) {
        try {
          const modResponse = await openai.moderations.create({ input: comment });
          if (modResponse.results[0].flagged) {
            isFlagged = true;
            moderationReason = 'AI flagged for inappropriate content';
          }
        } catch (err) {
          console.error('OpenAI Moderation Error:', err);
        }
      }

      if (!isFlagged && (openai || gemini)) {
        try {
          const systemPrompt = 'You are a strict content moderator. If the text contains ANY insults, hate speech, or unprofessional language, respond with "FLAGGED". Otherwise respond with "CLEAN".';
          let resultText = '';

          if (openai) {
            const strictCheck = await openai.chat.completions.create({
              model: 'gpt-3.5-turbo',
              messages: [
                { role: 'system', content: systemPrompt },
                { role: 'user', content: comment }
              ],
            });
            resultText = strictCheck.choices[0].message.content || '';
          } else if (gemini) {
            const model = gemini.getGenerativeModel({ model: 'gemini-1.5-flash' });
            const result = await model.generateContent(`${systemPrompt}\n\nText: ${comment}`);
            resultText = result.response.text();
          }

          if (resultText.includes('FLAGGED')) {
            isFlagged = true;
            moderationReason = 'Flagged for unprofessional language';
          }
        } catch (err) {
          console.error('AI Professionalism Check Error:', err);
        }
      }
    }

    // 3. Sentiment Analysis
    if (openai || gemini) {
      try {
        const systemPrompt = 'Analyze the sentiment of this teacher review. Respond with only one word: positive, neutral, or negative.';
        if (openai) {
          const sentResponse = await openai.chat.completions.create({
            model: 'gpt-3.5-turbo',
            messages: [
              { role: 'system', content: systemPrompt },
              { role: 'user', content: comment }
            ],
          });
          sentiment = sentResponse.choices[0].message.content?.toLowerCase().trim() || 'neutral';
        } else if (gemini) {
          const model = gemini.getGenerativeModel({ model: 'gemini-1.5-flash' });
          const result = await model.generateContent(`${systemPrompt}\n\nReview: ${comment}`);
          sentiment = result.response.text().toLowerCase().trim();
        }

        // Sanitize sentiment
        if (!['positive', 'neutral', 'negative'].includes(sentiment)) {
          sentiment = 'neutral';
        }
      } catch (err) {
        console.error('Sentiment Analysis Error:', err);
      }
    }

    const review = new Review({
      studentId: req.user.id,
      teacherId,
      rating,
      comment,
      wouldTakeAgain,
      sentiment,
      isFlagged,
      moderationReason,
    });

    await review.save();

    await new SystemLog({
      type: isFlagged ? 'review_flagged' : 'review_posted',
      message: isFlagged ? `Review flagged for moderation` : `New review posted with ${rating} stars`,
      metadata: { reviewId: review._id, teacherId, isFlagged }
    }).save();

    // Update Teacher Stats (only if not flagged)
    if (!isFlagged) {
      const reviews = await Review.find({ teacherId, isFlagged: false });
      const avgRating = reviews.reduce((acc, curr) => acc + curr.rating, 0) / reviews.length;
      const wouldTakeAgainCount = reviews.filter(r => r.wouldTakeAgain).length;

      await Teacher.findByIdAndUpdate(teacherId, {
        averageRating: avgRating,
        reviewCount: reviews.length,
        wouldTakeAgainCount: wouldTakeAgainCount,
        totalTakeAgainResponses: reviews.length
      });
    }

    res.status(201).json(review);
  } catch (err) {
    console.error('Review Post Error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

router.get('/teacher/:teacherId', async (req, res) => {
  try {
    const reviews = await Review.find({ teacherId: req.params.teacherId, isFlagged: false })
      .populate('studentId', 'name avatar')
      .sort({ createdAt: -1 });
    res.json(reviews);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.get('/me', auth, async (req: any, res) => {
  try {
    const reviews = await Review.find({ studentId: req.user.id })
      .populate('teacherId')
      .sort({ createdAt: -1 });
    res.json(reviews);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.delete('/:id', auth, async (req: any, res) => {
  try {
    const review = await Review.findOneAndDelete({ _id: req.params.id, studentId: req.user.id });
    if (!review) return res.status(404).json({ message: 'Review not found or unauthorized' });
    res.json({ message: 'Review deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.post('/:id/upvote', auth, async (req: any, res) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) return res.status(404).json({ message: 'Review not found' });

    const userId = req.user.id;
    const upvotes = review.upvotes as any[];
    const downvotes = review.downvotes as any[];

    // Remove from downvotes if present
    const downvoteIndex = downvotes.indexOf(userId);
    if (downvoteIndex > -1) downvotes.splice(downvoteIndex, 1);

    // Toggle upvote
    const upvoteIndex = upvotes.indexOf(userId);
    if (upvoteIndex > -1) {
      upvotes.splice(upvoteIndex, 1);
    } else {
      upvotes.push(userId);
    }

    await review.save();
    res.json(review);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.post('/:id/downvote', auth, async (req: any, res) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) return res.status(404).json({ message: 'Review not found' });

    const userId = req.user.id;
    const upvotes = review.upvotes as any[];
    const downvotes = review.downvotes as any[];

    // Remove from upvotes if present
    const upvoteIndex = upvotes.indexOf(userId);
    if (upvoteIndex > -1) upvotes.splice(upvoteIndex, 1);

    // Toggle downvote
    const downvoteIndex = downvotes.indexOf(userId);
    if (downvoteIndex > -1) {
      downvotes.splice(downvoteIndex, 1);
    } else {
      downvotes.push(userId);
    }

    await review.save();
    res.json(review);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;

import express from 'express';
import Teacher from '../models/Teacher';
import User from '../models/User';
import Review from '../models/Review';
import { auth } from '../middleware/auth';

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const teachers = await Teacher.find().populate('userId', 'name avatar');
    res.json(teachers);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const teacher = await Teacher.findByIdAndUpdate(
      req.params.id,
      { $inc: { views: 1 } },
      { new: true }
    ).populate('userId', 'name avatar');
    if (!teacher) return res.status(404).json({ message: 'Teacher not found' });
    res.json(teacher);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.get('/profile/me', auth, async (req: any, res) => {
  try {
    const teacher = await Teacher.findOne({ userId: req.user.id }).populate('userId', 'name avatar');
    if (!teacher) return res.status(404).json({ message: 'Teacher profile not found' });

    // Fetch reviews to calculate stats
    const reviews = await Review.find({ teacherId: teacher._id });
    const reviewCount = reviews.length;
    const averageRating = reviewCount > 0 ? reviews.reduce((acc, r) => acc + r.rating, 0) / reviewCount : 0;

    // Calculate sentiment score (percentage of positive reviews)
    const positiveReviews = reviews.filter(r => r.sentiment === 'positive').length;
    const sentimentScore = reviewCount > 0 ? Math.round((positiveReviews / reviewCount) * 100) : 0;

    // Calculate Would Take Again percentage
    const wouldTakeAgainCount = reviews.filter(r => r.wouldTakeAgain).length;
    const wouldTakeAgainPercent = reviewCount > 0 ? Math.round((wouldTakeAgainCount / reviewCount) * 100) : 0;

    // Get rating trend (last 10 reviews)
    const trend = reviews.slice(-10).map(r => ({
      name: new Date(r.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      rating: r.rating
    }));

    res.json({
      ...teacher.toObject(),
      reviewCount,
      averageRating,
      sentimentScore,
      wouldTakeAgainPercent,
      trend: trend.length > 0 ? trend : [
        { name: 'No Data', rating: 0 }
      ]
    });
  } catch (err) {
    console.error('Profile Me Error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

router.put('/profile/me', auth, async (req: any, res) => {
  try {
    const { bio, subjects, department } = req.body;
    const teacher = await Teacher.findOneAndUpdate(
      { userId: req.user.id },
      { bio, subjects, department },
      { new: true }
    );
    res.json(teacher);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;

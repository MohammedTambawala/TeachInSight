import express from 'express';
import { auth, checkRole } from '../middleware/auth';
import User from '../models/User';
import Teacher from '../models/Teacher';
import Review from '../models/Review';
import SystemLog from '../models/SystemLog';

const router = express.Router();

router.use(auth, checkRole(['admin']));

router.get('/stats', async (req, res) => {
  try {
    const studentCount = await User.countDocuments({ role: 'student' });
    const teacherCount = await User.countDocuments({ role: 'teacher' });
    const reviewCount = await Review.countDocuments();
    const flaggedCount = await Review.countDocuments({ isFlagged: true });

    res.json({ studentCount, teacherCount, reviewCount, flaggedCount });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.get('/flagged-reviews', async (req, res) => {
  try {
    const reviews = await Review.find({ isFlagged: true })
      .populate('studentId', 'name email')
      .populate('teacherId');
    res.json(reviews);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.get('/reviews', async (req, res) => {
  try {
    const reviews = await Review.find()
      .populate('studentId', 'name email')
      .populate('teacherId')
      .sort({ createdAt: -1 });
    res.json(reviews);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.post('/reviews/:id/resolve', async (req, res) => {
  try {
    const { action } = req.body; // 'approve' or 'delete'
    if (action === 'approve') {
      await Review.findByIdAndUpdate(req.params.id, { isFlagged: false });
    } else {
      await Review.findByIdAndDelete(req.params.id);
    }
    res.json({ message: 'Review resolved' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.get('/users', async (req, res) => {
  try {
    const users = await User.find().select('-password');
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.delete('/users/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    if (user.role === 'admin') return res.status(403).json({ message: 'Cannot delete admin' });

    if (user.role === 'teacher') {
      await Teacher.findOneAndDelete({ userId: user._id });
    }
    await Review.deleteMany({ studentId: user._id });
    await User.findByIdAndDelete(req.params.id);

    res.json({ message: 'User deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.patch('/users/:id/suspend', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    if (user.role === 'admin') return res.status(403).json({ message: 'Cannot suspend admin' });

    user.isSuspended = !user.isSuspended;
    await user.save();

    res.json({ message: `User ${user.isSuspended ? 'suspended' : 'unsuspended'}` });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.get('/logs', async (req, res) => {
  try {
    const logs = await SystemLog.find().sort({ createdAt: -1 }).limit(50);
    res.json(logs);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;

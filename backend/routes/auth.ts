import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User';
import Teacher from '../models/Teacher';
import SystemLog from '../models/SystemLog';

const router = express.Router();

router.post('/register', async (req, res) => {
  try {
    const { name, email, password, role, department, bio, subjects } = req.body;

    let user = await User.findOne({ email });
    if (user) return res.status(400).json({ message: 'User already exists' });

    const hashedPassword = await bcrypt.hash(password, 10);
    const avatar = `https://api.dicebear.com/7.x/avataaars/svg?seed=${name}`;

    user = new User({ name, email, password: hashedPassword, role, avatar });
    await user.save();

    await new SystemLog({
      type: 'user_registered',
      message: `New ${role} registered: ${name}`,
      metadata: { userId: user._id, role }
    }).save();

    if (role === 'teacher') {
      const teacher = new Teacher({
        userId: user._id,
        department,
        bio,
        subjects: subjects || [],
      });
      await teacher.save();
    }

    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET || 'secret',
      { expiresIn: '1d' }
    );

    res.status(201).json({ token, user: { id: user._id, name, email, role, avatar } });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user: any = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: 'Invalid credentials' });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ message: 'Invalid credentials' });

    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET || 'secret',
      { expiresIn: '1d' }
    );

    res.json({ token, user: { id: user._id, name: user.name, email: user.email, role: user.role, avatar: user.avatar } });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;

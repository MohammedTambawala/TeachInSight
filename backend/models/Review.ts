import mongoose from 'mongoose';

const ReviewSchema = new mongoose.Schema({
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  teacherId: { type: mongoose.Schema.Types.ObjectId, ref: 'Teacher', required: true },
  rating: { type: Number, required: true, min: 1, max: 5 },
  comment: { type: String, required: true },
  wouldTakeAgain: { type: Boolean, default: true },
  upvotes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  downvotes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  sentiment: { type: String, enum: ['positive', 'neutral', 'negative'] },
  isFlagged: { type: Boolean, default: false },
  moderationReason: { type: String },
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.model('Review', ReviewSchema);

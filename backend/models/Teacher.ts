import mongoose from 'mongoose';

const TeacherSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  department: { type: String, required: true },
  bio: { type: String },
  subjects: [{ type: String }],
  averageRating: { type: Number, default: 0 },
  reviewCount: { type: Number, default: 0 },
  sentimentScore: { type: Number, default: 0 }, // percentage
  wouldTakeAgainCount: { type: Number, default: 0 },
  totalTakeAgainResponses: { type: Number, default: 0 },
  views: { type: Number, default: 0 },
  growthPlan: { type: String }, // AI generated
  isVerified: { type: Boolean, default: false },
});

export default mongoose.model('Teacher', TeacherSchema);

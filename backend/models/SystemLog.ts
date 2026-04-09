import mongoose from 'mongoose';

const SystemLogSchema = new mongoose.Schema({
  type: { type: String, required: true }, // 'user_registered', 'review_posted', 'review_flagged', etc.
  message: { type: String, required: true },
  metadata: { type: mongoose.Schema.Types.Mixed },
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.model('SystemLog', SystemLogSchema);

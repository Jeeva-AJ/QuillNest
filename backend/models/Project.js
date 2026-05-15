const mongoose = require('mongoose');
const { Schema } = mongoose;

const MemberSchema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  role: { type: String, enum: ['Author', 'Editor'], required: true },
  status: { type: String, enum: ['Pending', 'Accepted', 'Declined'], default: 'Pending' },
  chapterDescription: { type: String, default: '' },
  invitedAt: { type: Date, default: Date.now },
  respondedAt: { type: Date },
});

const ProjectSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    admin: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    members: [MemberSchema],
    deadline: { type: Date },
    targetPages: { type: Number, default: 100 },
    status: { type: String, enum: ['Active', 'Completed', 'Archived'], default: 'Active' },
    genre: { type: String, default: 'General' },
    coverColor: { type: String, default: '#6366f1' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Project', ProjectSchema);

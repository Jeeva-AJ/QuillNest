const mongoose = require('mongoose');
const { Schema } = mongoose;

const ManuscriptSchema = new Schema(
  {
    project: { type: Schema.Types.ObjectId, ref: 'Project', required: true },
    author: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    chapterTitle: { type: String, required: true, trim: true },
    chapterDescription: { type: String, default: '' },
    content: { type: String, default: '' }, // HTML string from React-Quill
    status: {
      type: String,
      enum: ['Draft', 'PendingReview', 'ChangesRequested', 'Approved', 'EditorRevision'],
      default: 'Draft',
    },
    pageCount: { type: Number, default: 0 },
    wordCount: { type: Number, default: 0 },
    charCount: { type: Number, default: 0 },
    workHours: { type: Number, default: 0 }, // cumulative hours logged
    editCount: { type: Number, default: 0 },
    lastSavedAt: { type: Date, default: Date.now },
    submittedAt: { type: Date },
    approvedAt: { type: Date },
    assignedEditor: { type: Schema.Types.ObjectId, ref: 'User' },
    version: { type: Number, default: 1 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Manuscript', ManuscriptSchema);

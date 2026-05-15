const mongoose = require('mongoose');
const { Schema } = mongoose;

const CommentSchema = new Schema(
  {
    manuscript:      { type: Schema.Types.ObjectId, ref: 'Manuscript', required: true },
    editor:          { type: Schema.Types.ObjectId, ref: 'User', required: true },
    anchorText:      { type: String, default: '' },   // quoted text excerpt / selected text
    body:            { type: String, required: true }, // editorial note
    resolved:        { type: Boolean, default: false },
    resolvedAt:      { type: Date },
    highlightColor:  { type: String, default: '#fef08a' },
    // Change-request specific fields
    isChangeRequest: { type: Boolean, default: false }, // true when sent via "Request Changes"
    overallFeedback: { type: String, default: '' },     // editor's overall review note
  },
  { timestamps: true }
);

module.exports = mongoose.model('Comment', CommentSchema);

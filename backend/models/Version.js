const mongoose = require('mongoose');
const { Schema } = mongoose;

const VersionSchema = new Schema(
  {
    manuscript: { type: Schema.Types.ObjectId, ref: 'Manuscript', required: true },
    versionNumber: { type: Number, required: true },
    content: { type: String, required: true }, // HTML snapshot
    wordCount: { type: Number, default: 0 },
    charCount: { type: Number, default: 0 },
    pageCount: { type: Number, default: 0 },
    savedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    label: { type: String, default: '' }, // e.g. "Auto-save", "Manual save"
    changePercent: { type: Number, default: 0 }, // % difference from previous
  },
  { timestamps: true }
);

module.exports = mongoose.model('Version', VersionSchema);

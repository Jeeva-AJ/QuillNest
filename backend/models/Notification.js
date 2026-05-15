const mongoose = require('mongoose');
const { Schema } = mongoose;

const NotificationSchema = new Schema(
  {
    recipient: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    type: {
      type: String,
      enum: ['invitation', 'status_change', 'deadline', 'comment', 'approval', 'general'],
      default: 'general',
    },
    title: { type: String, required: true },
    message: { type: String, required: true },
    read: { type: Boolean, default: false },
    link: { type: String, default: '' }, // frontend route to navigate to
    relatedProject: { type: Schema.Types.ObjectId, ref: 'Project' },
    relatedManuscript: { type: Schema.Types.ObjectId, ref: 'Manuscript' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Notification', NotificationSchema);

const Notification = require('../models/Notification');

/**
 * Creates a notification in the DB and pushes it via Socket.io
 */
const createNotification = async (io, { recipientId, type, title, message, link, relatedProject, relatedManuscript }) => {
  const notification = await Notification.create({
    recipient: recipientId,
    type,
    title,
    message,
    link: link || '',
    relatedProject: relatedProject || null,
    relatedManuscript: relatedManuscript || null,
  });

  // Push real-time notification
  if (io) {
    io.to(`user-${recipientId}`).emit('notification', {
      _id: notification._id,
      type,
      title,
      message,
      link,
      createdAt: notification.createdAt,
    });
  }

  return notification;
};

module.exports = { createNotification };

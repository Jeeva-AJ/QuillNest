const cron = require('node-cron');
const Project = require('../models/Project');
const User = require('../models/User');
const { createNotification } = require('./notificationService');
const { sendDeadlineEmail } = require('./emailService');

/**
 * Check if a deadline is within a given hour window
 */
const isWithinHours = (deadline, hours) => {
  const now = new Date();
  const target = new Date(deadline);
  const diff = (target - now) / (1000 * 60 * 60); // hours
  return diff > 0 && diff <= hours;
};

/**
 * Send deadline pressure notifications
 * @param {Object} io - Socket.io instance
 */
const startDeadlineCron = (io) => {
  // Run every 30 minutes to check deadlines
  cron.schedule('*/30 * * * *', async () => {
    console.log('[Cron] Checking project deadlines...');
    try {
      const projects = await Project.find({
        status: 'Active',
        deadline: { $exists: true, $ne: null },
      }).populate('members.user', 'name email');

      for (const project of projects) {
        const deadline = new Date(project.deadline);
        const now = new Date();
        const hoursLeft = (deadline - now) / (1000 * 60 * 60);

        if (hoursLeft <= 0) continue; // already passed

        let urgency = null;
        let emoji = '';
        if (hoursLeft <= 1) {
          urgency = '1h';
          emoji = '🚨';
        } else if (hoursLeft <= 24) {
          urgency = '24h';
          emoji = '⚠️';
        } else if (hoursLeft <= 48) {
          urgency = '48h';
          emoji = '⏰';
        }

        if (!urgency) continue;

        const urgencyKey = `deadline_notif_${project._id}_${urgency}`;
        // Use a simple in-memory set to avoid spamming (resets on restart)
        if (global._sentDeadlineNotifs?.has(urgencyKey)) continue;
        if (!global._sentDeadlineNotifs) global._sentDeadlineNotifs = new Set();
        global._sentDeadlineNotifs.add(urgencyKey);

        const urgencyMessages = {
          '48h': `48 hours remaining`,
          '24h': `Only 24 hours left!`,
          '1h': `FINAL HOUR — deadline in less than 60 minutes!`,
        };

        const acceptedMembers = project.members.filter((m) => m.status === 'Accepted');

        for (const member of acceptedMembers) {
          await createNotification(io, {
            recipientId: member.user._id,
            type: 'deadline',
            title: `${emoji} Deadline Alert: "${project.title}"`,
            message: `${urgencyMessages[urgency]} — ${new Date(deadline).toLocaleString()}`,
            link: `/discussion/${project._id}`,
            relatedProject: project._id,
          });

          // Also send email for critical alerts (24h and 1h)
          if (urgency !== '48h') {
            sendDeadlineEmail({
              to: member.user.email,
              toName: member.user.name,
              projectTitle: project.title,
              deadline,
            });
          }
        }

        // Notify admin too
        await createNotification(io, {
          recipientId: project.admin,
          type: 'deadline',
          title: `${emoji} Deadline Alert: "${project.title}"`,
          message: `Project deadline: ${urgencyMessages[urgency]}`,
          link: `/admin/projects/${project._id}`,
          relatedProject: project._id,
        });

        console.log(`[Cron] Sent ${urgency} deadline notifications for "${project.title}"`);
      }
    } catch (err) {
      console.error('[Cron] Deadline check error:', err.message);
    }
  });

  console.log('[Cron] Deadline notification scheduler started (every 30 min)');
};

module.exports = { startDeadlineCron };

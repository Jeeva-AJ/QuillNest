const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

const sendInvitationEmail = async ({ to, toName, fromName, projectTitle, role }) => {
  try {
    await transporter.sendMail({
      from: `"QuillNest" <${process.env.EMAIL_USER}>`,
      to,
      subject: `You've been invited to "${projectTitle}" on QuillNest`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #f8f9fa; padding: 20px; border-radius: 12px;">
          <div style="background: linear-gradient(135deg, #6366f1, #8b5cf6); padding: 30px; border-radius: 8px; text-align: center; margin-bottom: 20px;">
            <h1 style="color: white; margin: 0; font-size: 28px;">✒️ QuillNest</h1>
            <p style="color: rgba(255,255,255,0.8); margin: 8px 0 0;">Collaborative Anthology Platform</p>
          </div>
          <div style="background: white; padding: 30px; border-radius: 8px;">
            <h2 style="color: #1f2937;">Hello, ${toName}!</h2>
            <p style="color: #4b5563; line-height: 1.6;">
              <strong>${fromName}</strong> has invited you to collaborate on the anthology 
              <strong>"${projectTitle}"</strong> as an <strong>${role}</strong>.
            </p>
            <p style="color: #4b5563; line-height: 1.6;">
              Log in to your QuillNest account to view the invitation and respond.
            </p>
            <a href="${process.env.CLIENT_URL}/author/dashboard" 
               style="display: inline-block; background: linear-gradient(135deg, #6366f1, #8b5cf6); color: white; padding: 12px 28px; border-radius: 8px; text-decoration: none; font-weight: 600; margin-top: 16px;">
              View Invitation
            </a>
          </div>
          <p style="color: #9ca3af; text-align: center; font-size: 13px; margin-top: 20px;">
            © 2024 QuillNest. All rights reserved.
          </p>
        </div>
      `,
    });
    console.log(`Invitation email sent to ${to}`);
  } catch (err) {
    console.error('Email send error:', err.message);
    // Don't throw — email failure shouldn't block the API response
  }
};

const sendDeadlineEmail = async ({ to, toName, projectTitle, deadline }) => {
  try {
    await transporter.sendMail({
      from: `"QuillNest" <${process.env.EMAIL_USER}>`,
      to,
      subject: `Deadline Updated for "${projectTitle}" — QuillNest`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2>⏰ Deadline Updated</h2>
          <p>Hello ${toName},</p>
          <p>The deadline for <strong>"${projectTitle}"</strong> has been updated to:</p>
          <p style="font-size: 20px; font-weight: bold; color: #6366f1;">${new Date(deadline).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
          <a href="${process.env.CLIENT_URL}" style="background: #6366f1; color: white; padding: 10px 20px; border-radius: 6px; text-decoration: none;">Open QuillNest</a>
        </div>
      `,
    });
  } catch (err) {
    console.error('Deadline email error:', err.message);
  }
};

module.exports = { sendInvitationEmail, sendDeadlineEmail };

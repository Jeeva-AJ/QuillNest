const router = require('express').Router();
const Project = require('../models/Project');
const Manuscript = require('../models/Manuscript');
const { protect, authorize } = require('../middleware/auth');
const { createNotification } = require('../services/notificationService');
const { sendInvitationEmail, sendDeadlineEmail } = require('../services/emailService');
const { generateAnthologyPDF } = require('../services/puppeteerService');
const User = require('../models/User');

// GET /api/projects
router.get('/', protect, async (req, res) => {
  try {
    let projects;
    if (req.user.role === 'Admin') {
      projects = await Project.find({ admin: req.user._id })
        .populate('admin', 'name email avatar')
        .populate('members.user', 'name email role avatar')
        .sort({ createdAt: -1 });
    } else {
      projects = await Project.find({ 'members.user': req.user._id })
        .populate('admin', 'name email avatar')
        .populate('members.user', 'name email role avatar')
        .sort({ createdAt: -1 });
    }
    res.json(projects);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/projects/:id
router.get('/:id', protect, async (req, res) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate('admin', 'name email avatar')
      .populate('members.user', 'name email role avatar');
    if (!project) return res.status(404).json({ message: 'Project not found' });

    const isMember =
      project.admin._id.toString() === req.user._id.toString() ||
      project.members.some((m) => m.user._id.toString() === req.user._id.toString());
    if (!isMember) return res.status(403).json({ message: 'Access denied' });

    const manuscripts = await Manuscript.find({ project: req.params.id })
      .populate('author', 'name email avatar')
      .populate('assignedEditor', 'name email avatar');

    res.json({ project, manuscripts });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/projects
router.post('/', protect, authorize('Admin'), async (req, res) => {
  try {
    const { title, description, deadline, targetPages, genre, coverColor } = req.body;
    if (!title) return res.status(400).json({ message: 'Title is required' });

    const project = await Project.create({
      title, description, admin: req.user._id,
      deadline, targetPages: targetPages || 100,
      genre, coverColor: coverColor || '#6366f1',
    });
    await project.populate('admin', 'name email avatar');
    res.status(201).json(project);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PATCH /api/projects/:id
router.patch('/:id', protect, authorize('Admin'), async (req, res) => {
  try {
    const project = await Project.findOne({ _id: req.params.id, admin: req.user._id });
    if (!project) return res.status(404).json({ message: 'Project not found' });

    const io = req.app.get('io');
    const { title, description, deadline, targetPages, status, genre, coverColor } = req.body;
    const prevDeadline = project.deadline;

    if (title) project.title = title;
    if (description !== undefined) project.description = description;
    if (deadline) project.deadline = deadline;
    if (targetPages) project.targetPages = targetPages;
    if (status) project.status = status;
    if (genre) project.genre = genre;
    if (coverColor) project.coverColor = coverColor;
    await project.save();

    if (deadline && prevDeadline?.toString() !== new Date(deadline).toString()) {
      const acceptedMembers = project.members.filter((m) => m.status === 'Accepted');
      for (const member of acceptedMembers) {
        await createNotification(io, {
          recipientId: member.user,
          type: 'deadline',
          title: 'Deadline Updated',
          message: `Deadline for "${project.title}" updated to ${new Date(deadline).toLocaleDateString()}`,
          link: `/discussion/${project._id}`,
          relatedProject: project._id,
        });
        io.to(`project-${project._id}`).emit('deadline-updated', { projectId: project._id, deadline });
      }
      const memberUsers = await User.find({ _id: { $in: acceptedMembers.map((m) => m.user) } });
      for (const u of memberUsers) {
        sendDeadlineEmail({ to: u.email, toName: u.name, projectTitle: project.title, deadline });
      }
    }

    await project.populate('admin', 'name email avatar');
    await project.populate('members.user', 'name email role avatar');
    res.json(project);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE /api/projects/:id
router.delete('/:id', protect, authorize('Admin'), async (req, res) => {
  try {
    const project = await Project.findOneAndDelete({ _id: req.params.id, admin: req.user._id });
    if (!project) return res.status(404).json({ message: 'Project not found' });
    res.json({ message: 'Project deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/projects/:id/invite
router.post('/:id/invite', protect, authorize('Admin'), async (req, res) => {
  try {
    const { userId, role } = req.body;
    if (!userId || !role) return res.status(400).json({ message: 'userId and role required' });

    const project = await Project.findOne({ _id: req.params.id, admin: req.user._id });
    if (!project) return res.status(404).json({ message: 'Project not found' });

    const alreadyMember = project.members.find((m) => m.user.toString() === userId);
    if (alreadyMember) return res.status(400).json({ message: 'User already invited' });

    project.members.push({ user: userId, role, status: 'Pending' });
    await project.save();

    const invitedUser = await User.findById(userId);
    const io = req.app.get('io');

    await createNotification(io, {
      recipientId: userId,
      type: 'invitation',
      title: 'New Project Invitation',
      message: `${req.user.name} invited you as ${role} to "${project.title}"`,
      link: role === 'Author' ? '/author/dashboard' : '/editor/dashboard',
      relatedProject: project._id,
    });

    if (invitedUser) {
      sendInvitationEmail({
        to: invitedUser.email, toName: invitedUser.name,
        fromName: req.user.name, projectTitle: project.title, role,
      });
    }

    await project.populate('members.user', 'name email role avatar');
    res.json(project);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PATCH /api/projects/:id/respond
router.patch('/:id/respond', protect, async (req, res) => {
  try {
    const { response, chapterDescription } = req.body;
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ message: 'Project not found' });

    const memberIndex = project.members.findIndex(
      (m) => m.user.toString() === req.user._id.toString()
    );
    if (memberIndex === -1) return res.status(403).json({ message: 'You are not invited' });

    project.members[memberIndex].status = response;
    project.members[memberIndex].respondedAt = new Date();
    if (chapterDescription) project.members[memberIndex].chapterDescription = chapterDescription;
    await project.save();

    const io = req.app.get('io');

    if (response === 'Accepted' && project.members[memberIndex].role === 'Author') {
      const existing = await Manuscript.findOne({ project: project._id, author: req.user._id });
      if (!existing) {
        await Manuscript.create({
          project: project._id,
          author: req.user._id,
          chapterTitle: `Chapter by ${req.user.name}`,
          chapterDescription: chapterDescription || '',
          status: 'Draft',
        });
      }
    }

    await createNotification(io, {
      recipientId: project.admin,
      type: 'status_change',
      title: `Invitation ${response}`,
      message: `${req.user.name} has ${response.toLowerCase()} your invitation to "${project.title}"`,
      link: `/admin/projects/${project._id}`,
      relatedProject: project._id,
    });

    await project.populate('members.user', 'name email role avatar');
    res.json(project);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/projects/:id/stats
router.get('/:id/stats', protect, async (req, res) => {
  try {
    const project = await Project.findById(req.params.id).populate('members.user', 'name email avatar');
    if (!project) return res.status(404).json({ message: 'Project not found' });

    const manuscripts = await Manuscript.find({ project: req.params.id }).populate('author', 'name email avatar');

    const totalPages = manuscripts.reduce((s, m) => s + (m.pageCount || 0), 0);
    const totalWordCount = manuscripts.reduce((s, m) => s + (m.wordCount || 0), 0);
    const totalEdits = manuscripts.reduce((s, m) => s + (m.editCount || 0), 0);
    const totalHours = manuscripts.reduce((s, m) => s + (m.workHours || 0), 0);
    const approvedCount = manuscripts.filter((m) => m.status === 'Approved').length;

    const byAuthor = manuscripts.map((m) => ({
      author: m.author,
      chapterTitle: m.chapterTitle,
      status: m.status,
      pageCount: m.pageCount,
      wordCount: m.wordCount,
      editCount: m.editCount,
      workHours: m.workHours,
    }));

    // Velocity: avg pages/day since project creation
    const daysSinceCreation = Math.max(1, (new Date() - new Date(project.createdAt)) / (1000 * 60 * 60 * 24));
    const velocity = (totalPages / daysSinceCreation).toFixed(2);

    // Deadline risk
    let deadlineRisk = 'low';
    if (project.deadline) {
      const daysLeft = (new Date(project.deadline) - new Date()) / (1000 * 60 * 60 * 24);
      const pagesLeft = project.targetPages - totalPages;
      const projectedDays = velocity > 0 ? pagesLeft / velocity : Infinity;
      if (projectedDays > daysLeft) deadlineRisk = daysLeft < 3 ? 'critical' : 'high';
      else if (daysLeft < 7) deadlineRisk = 'medium';
    }

    res.json({
      totalPages, targetPages: project.targetPages, totalWordCount,
      totalEdits, totalHours, approvedCount,
      byAuthor, memberCount: project.members.length, deadline: project.deadline,
      velocity: parseFloat(velocity), deadlineRisk,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/projects/:id/finalize — Generate and return PDF
router.post('/:id/finalize', protect, authorize('Admin'), async (req, res) => {
  try {
    const project = await Project.findOne({ _id: req.params.id, admin: req.user._id })
      .populate('admin', 'name email')
      .populate('members.user', 'name email');
    if (!project) return res.status(404).json({ message: 'Project not found' });

    const manuscripts = await Manuscript.find({ project: req.params.id, status: 'Approved' })
      .populate('author', 'name email')
      .sort({ createdAt: 1 });

    if (manuscripts.length === 0) {
      return res.status(400).json({ message: 'No approved chapters to export. At least one chapter must be approved.' });
    }

    const pdfBuffer = await generateAnthologyPDF(project, manuscripts);

    res.contentType('application/pdf');
    res.send(pdfBuffer);
  } catch (err) {
    console.error('Export Error:', err);
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;

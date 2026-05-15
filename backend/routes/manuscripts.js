const router = require('express').Router();
const Manuscript = require('../models/Manuscript');
const Version = require('../models/Version');
const Project = require('../models/Project');
const Comment = require('../models/Comment');
const { protect } = require('../middleware/auth');
const { createNotification } = require('../services/notificationService');

// Helper: strip HTML and count chars
const stripHtml = (html) => html.replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ');

// Helper: calculate change % between two strings
const changePercent = (prev, next) => {
  if (!prev) return 100;
  const maxLen = Math.max(prev.length, next.length);
  if (maxLen === 0) return 0;
  let diff = 0;
  for (let i = 0; i < maxLen; i++) {
    if (prev[i] !== next[i]) diff++;
  }
  return Math.round((diff / maxLen) * 100);
};

// Helper: create a VCS snapshot (only if change is significant >= 5%)
const maybeCreateVersion = async (manuscript, newContent, userId, label = 'Auto-save') => {
  const prev = manuscript.content || '';
  const pct = changePercent(prev, newContent);
  if (pct < 5) return; // not significant enough

  const latest = await Version.findOne({ manuscript: manuscript._id }).sort({ versionNumber: -1 });
  const nextNum = (latest?.versionNumber || 0) + 1;

  const plain = stripHtml(newContent);
  await Version.create({
    manuscript: manuscript._id,
    versionNumber: nextNum,
    content: newContent,
    wordCount: plain.trim().split(/\s+/).filter(Boolean).length,
    charCount: plain.length,
    pageCount: Math.ceil(plain.length / 3000),
    savedBy: userId,
    label,
    changePercent: pct,
  });
};

// GET /api/manuscripts
router.get('/', protect, async (req, res) => {
  try {
    const { projectId } = req.query;
    const filter = {};
    if (projectId) filter.project = projectId;
    if (req.user.role === 'Author') filter.author = req.user._id;

    const manuscripts = await Manuscript.find(filter)
      .populate('author', 'name email avatar')
      .populate('assignedEditor', 'name email avatar')
      .populate('project', 'title admin deadline members targetPages')
      .sort({ updatedAt: -1 });

    res.json(manuscripts);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/manuscripts/:id
router.get('/:id', protect, async (req, res) => {
  try {
    const manuscript = await Manuscript.findById(req.params.id)
      .populate('author', 'name email avatar bio')
      .populate('assignedEditor', 'name email avatar')
      .populate('project', 'title admin deadline members targetPages coverColor genre');
    if (!manuscript) return res.status(404).json({ message: 'Manuscript not found' });
    res.json(manuscript);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PATCH /api/manuscripts/:id/save — Save draft with VCS snapshot
router.patch('/:id/save', protect, async (req, res) => {
  try {
    const manuscript = await Manuscript.findById(req.params.id);
    if (!manuscript) return res.status(404).json({ message: 'Manuscript not found' });

    if (manuscript.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not your manuscript' });
    }

    const allowedStates = ['Draft', 'ChangesRequested', 'EditorRevision'];
    if (!allowedStates.includes(manuscript.status)) {
      return res.status(400).json({ message: `Cannot save in ${manuscript.status} state` });
    }

    const { content, chapterTitle, chapterDescription, label } = req.body;

    if (content !== undefined) {
      // VCS: create snapshot if change is significant
      await maybeCreateVersion(manuscript, content, req.user._id, label || 'Auto-save');

      manuscript.content = content;
      const plainText = stripHtml(content);
      manuscript.charCount = plainText.length;
      // 300 words = 1 page (as specified)
      manuscript.wordCount = plainText.trim().split(/\s+/).filter(Boolean).length;
      manuscript.pageCount = Math.ceil(manuscript.wordCount / 300);
    }
    if (chapterTitle) manuscript.chapterTitle = chapterTitle;
    if (chapterDescription !== undefined) manuscript.chapterDescription = chapterDescription;

    manuscript.lastSavedAt = new Date();
    manuscript.editCount += 1;
    await manuscript.save();

    res.json({
      message: 'Saved',
      lastSavedAt: manuscript.lastSavedAt,
      pageCount: manuscript.pageCount,
      wordCount: manuscript.wordCount,
      charCount: manuscript.charCount,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PATCH /api/manuscripts/:id/submit — Author submits for review
router.patch('/:id/submit', protect, async (req, res) => {
  try {
    const manuscript = await Manuscript.findById(req.params.id).populate('project');
    if (!manuscript) return res.status(404).json({ message: 'Manuscript not found' });

    if (manuscript.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not your manuscript' });
    }

    if (!['Draft', 'ChangesRequested', 'EditorRevision'].includes(manuscript.status)) {
      return res.status(400).json({ message: `Cannot submit from ${manuscript.status} state` });
    }

    // Create a "submitted" version snapshot
    if (manuscript.content) {
      await maybeCreateVersion(manuscript, manuscript.content, req.user._id, 'Submitted for review');
    }

    manuscript.status = 'PendingReview';
    manuscript.submittedAt = new Date();
    await manuscript.save();

    const io = req.app.get('io');
    const project = manuscript.project;

    const editors = project.members.filter((m) => m.role === 'Editor' && m.status === 'Accepted');
    for (const editor of editors) {
      await createNotification(io, {
        recipientId: editor.user,
        type: 'status_change',
        title: 'New Submission for Review',
        message: `${req.user.name} submitted "${manuscript.chapterTitle}" for review`,
        link: `/editor/review/${manuscript._id}`,
        relatedProject: project._id,
        relatedManuscript: manuscript._id,
      });
    }

    io.to(`project-${project._id}`).emit('document-locked', {
      manuscriptId: manuscript._id,
      authorName: req.user.name,
      chapterTitle: manuscript.chapterTitle,
    });

    res.json({ message: 'Submitted for review', status: manuscript.status });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PATCH /api/manuscripts/:id/request-changes
router.patch('/:id/request-changes', protect, async (req, res) => {
  try {
    if (req.user.role !== 'Editor' && req.user.role !== 'Admin') {
      return res.status(403).json({ message: 'Only editors can request changes' });
    }

    const manuscript = await Manuscript.findById(req.params.id).populate('project');
    if (!manuscript) return res.status(404).json({ message: 'Manuscript not found' });

    if (manuscript.status !== 'PendingReview') {
      return res.status(400).json({ message: 'Manuscript is not pending review' });
    }

    const { overallFeedback } = req.body;

    manuscript.status = 'ChangesRequested';
    manuscript.assignedEditor = req.user._id;
    await manuscript.save();

    // Save overallFeedback as a special "change request" Comment so the author can see it
    if (overallFeedback && overallFeedback.trim()) {
      await Comment.create({
        manuscript: manuscript._id,
        editor: req.user._id,
        anchorText: '',
        body: overallFeedback.trim(),
        highlightColor: '#fca5a5', // red-ish to signal change request
        isChangeRequest: true,
        overallFeedback: overallFeedback.trim(),
      });
    }

    const io = req.app.get('io');

    const feedbackPreview = overallFeedback
      ? `: "${overallFeedback.slice(0, 80)}${overallFeedback.length > 80 ? '...' : ''}"`
      : '';

    await createNotification(io, {
      recipientId: manuscript.author,
      type: 'status_change',
      title: '✏️ Changes Requested on Your Manuscript',
      message: `${req.user.name} requested changes on "${manuscript.chapterTitle}"${feedbackPreview}`,
      link: `/author/workspace/${manuscript._id}`,
      relatedProject: manuscript.project._id,
      relatedManuscript: manuscript._id,
    });

    io.to(`project-${manuscript.project._id}`).emit('document-unlocked', {
      manuscriptId: manuscript._id,
      editorName: req.user.name,
    });

    res.json({ message: 'Changes requested', status: manuscript.status });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});


// PATCH /api/manuscripts/:id/approve
router.patch('/:id/approve', protect, async (req, res) => {
  try {
    if (req.user.role !== 'Editor' && req.user.role !== 'Admin') {
      return res.status(403).json({ message: 'Only editors can approve' });
    }

    const manuscript = await Manuscript.findById(req.params.id).populate('project');
    if (!manuscript) return res.status(404).json({ message: 'Manuscript not found' });

    if (manuscript.status !== 'PendingReview') {
      return res.status(400).json({ message: 'Manuscript is not pending review' });
    }

    manuscript.status = 'Approved';
    manuscript.approvedAt = new Date();
    manuscript.assignedEditor = req.user._id;
    await manuscript.save();

    const io = req.app.get('io');

    await createNotification(io, {
      recipientId: manuscript.author,
      type: 'approval',
      title: '✅ Manuscript Approved!',
      message: `${req.user.name} approved "${manuscript.chapterTitle}"`,
      link: `/author/workspace/${manuscript._id}`,
      relatedProject: manuscript.project._id,
      relatedManuscript: manuscript._id,
    });

    await createNotification(io, {
      recipientId: manuscript.project.admin,
      type: 'approval',
      title: 'Manuscript Approved',
      message: `"${manuscript.chapterTitle}" approved by ${req.user.name}`,
      link: `/admin/projects/${manuscript.project._id}`,
      relatedProject: manuscript.project._id,
    });

    res.json({ message: 'Manuscript approved', status: manuscript.status });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PATCH /api/manuscripts/:id/editor-revision — Open specific sections for editor revision
router.patch('/:id/editor-revision', protect, async (req, res) => {
  try {
    if (req.user.role !== 'Editor' && req.user.role !== 'Admin') {
      return res.status(403).json({ message: 'Only editors can set revision mode' });
    }

    const manuscript = await Manuscript.findById(req.params.id).populate('project');
    if (!manuscript) return res.status(404).json({ message: 'Not found' });

    if (manuscript.status !== 'PendingReview') {
      return res.status(400).json({ message: 'Must be in PendingReview to enable editor revision' });
    }

    manuscript.status = 'EditorRevision';
    manuscript.assignedEditor = req.user._id;
    await manuscript.save();

    const io = req.app.get('io');
    await createNotification(io, {
      recipientId: manuscript.author,
      type: 'status_change',
      title: '✏️ Editor Revision Mode Enabled',
      message: `${req.user.name} has opened your manuscript for collaborative revision`,
      link: `/author/workspace/${manuscript._id}`,
      relatedProject: manuscript.project._id,
    });

    res.json({ message: 'Editor revision mode enabled', status: manuscript.status });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PATCH /api/manuscripts/:id/chapter-info
router.patch('/:id/chapter-info', protect, async (req, res) => {
  try {
    const manuscript = await Manuscript.findById(req.params.id);
    if (!manuscript) return res.status(404).json({ message: 'Not found' });
    if (manuscript.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not your manuscript' });
    }
    const { chapterTitle, chapterDescription } = req.body;
    if (chapterTitle) manuscript.chapterTitle = chapterTitle;
    if (chapterDescription !== undefined) manuscript.chapterDescription = chapterDescription;
    await manuscript.save();
    res.json(manuscript);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;

const router = require('express').Router();
const Comment = require('../models/Comment');
const { protect } = require('../middleware/auth');
const { createNotification } = require('../services/notificationService');
const Manuscript = require('../models/Manuscript');

// GET /api/comments?manuscriptId=xxx  (add ?changeRequests=true to get only change-request notes)
router.get('/', protect, async (req, res) => {
  try {
    const { manuscriptId, changeRequests } = req.query;
    if (!manuscriptId) return res.status(400).json({ message: 'manuscriptId required' });

    const filter = { manuscript: manuscriptId };
    if (changeRequests === 'true') filter.isChangeRequest = true;

    const comments = await Comment.find(filter)
      .populate('editor', 'name email avatar')
      .sort({ createdAt: 1 });
    res.json(comments);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/comments
router.post('/', protect, async (req, res) => {
  try {
    const { manuscriptId, anchorText, body, highlightColor } = req.body;
    if (!manuscriptId || !body) return res.status(400).json({ message: 'manuscriptId and body required' });

    const comment = await Comment.create({
      manuscript: manuscriptId,
      editor: req.user._id,
      anchorText: anchorText || '',
      body,
      highlightColor: highlightColor || '#fef08a',
    });

    await comment.populate('editor', 'name email avatar');

    const manuscript = await Manuscript.findById(manuscriptId).populate('project', 'admin');
    const io = req.app.get('io');

    // Notify the author
    if (manuscript) {
      await createNotification(io, {
        recipientId: manuscript.author,
        type: 'comment',
        title: 'New Comment on Your Manuscript',
        message: `${req.user.name}: "${body.slice(0, 80)}${body.length > 80 ? '...' : ''}"`,
        link: `/author/workspace/${manuscriptId}`,
        relatedManuscript: manuscriptId,
        relatedProject: manuscript.project?._id,
      });
    }

    res.status(201).json(comment);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PATCH /api/comments/:id/resolve
router.patch('/:id/resolve', protect, async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.id);
    if (!comment) return res.status(404).json({ message: 'Comment not found' });
    comment.resolved = !comment.resolved;
    comment.resolvedAt = comment.resolved ? new Date() : undefined;
    await comment.save();
    res.json(comment);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE /api/comments/:id
router.delete('/:id', protect, async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.id);
    if (!comment) return res.status(404).json({ message: 'Comment not found' });
    if (comment.editor.toString() !== req.user._id.toString() && req.user.role !== 'Admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }
    await Comment.deleteOne({ _id: comment._id });
    res.json({ message: 'Comment deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;

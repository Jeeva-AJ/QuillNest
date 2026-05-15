const router = require('express').Router();
const Version = require('../models/Version');
const Manuscript = require('../models/Manuscript');
const { protect } = require('../middleware/auth');

// GET /api/versions?manuscriptId=xxx
router.get('/', protect, async (req, res) => {
  try {
    const { manuscriptId } = req.query;
    if (!manuscriptId) return res.status(400).json({ message: 'manuscriptId required' });

    const versions = await Version.find({ manuscript: manuscriptId })
      .populate('savedBy', 'name avatar')
      .sort({ versionNumber: -1 })
      .limit(50);

    res.json(versions);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/versions/:id/restore — Restore a specific version
router.post('/:id/restore', protect, async (req, res) => {
  try {
    const version = await Version.findById(req.params.id);
    if (!version) return res.status(404).json({ message: 'Version not found' });

    const manuscript = await Manuscript.findById(version.manuscript);
    if (!manuscript) return res.status(404).json({ message: 'Manuscript not found' });

    if (manuscript.author.toString() !== req.user._id.toString() && req.user.role !== 'Admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    if (!['Draft', 'ChangesRequested'].includes(manuscript.status)) {
      return res.status(400).json({ message: 'Cannot restore in current manuscript state' });
    }

    // Create a new version snapshot of current before restore
    const latestVersion = await Version.findOne({ manuscript: manuscript._id }).sort({ versionNumber: -1 });
    const nextNum = (latestVersion?.versionNumber || 0) + 1;

    await Version.create({
      manuscript: manuscript._id,
      versionNumber: nextNum,
      content: manuscript.content,
      wordCount: manuscript.wordCount,
      charCount: manuscript.charCount,
      pageCount: manuscript.pageCount,
      savedBy: req.user._id,
      label: 'Pre-restore snapshot',
      changePercent: 0,
    });

    // Restore
    manuscript.content = version.content;
    manuscript.wordCount = version.wordCount;
    manuscript.charCount = version.charCount;
    manuscript.pageCount = version.pageCount;
    manuscript.lastSavedAt = new Date();
    await manuscript.save();

    res.json({ message: `Restored to version ${version.versionNumber}`, manuscript });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;

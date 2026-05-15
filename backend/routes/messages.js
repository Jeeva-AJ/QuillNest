const router = require('express').Router();
const Message = require('../models/Message');
const { protect } = require('../middleware/auth');

// GET /api/messages?projectId=xxx
router.get('/', protect, async (req, res) => {
  try {
    const { projectId } = req.query;
    if (!projectId) return res.status(400).json({ message: 'projectId required' });
    const messages = await Message.find({ project: projectId })
      .populate('sender', 'name avatar role')
      .sort({ createdAt: 1 })
      .limit(200);
    res.json(messages);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/messages
router.post('/', protect, async (req, res) => {
  try {
    const { projectId, text } = req.body;
    if (!projectId || !text) return res.status(400).json({ message: 'projectId and text required' });

    const message = await Message.create({
      project: projectId,
      sender: req.user._id,
      text,
    });

    await message.populate('sender', 'name avatar role');
    res.status(201).json(message);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;

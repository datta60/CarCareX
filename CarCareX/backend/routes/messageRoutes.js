const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const Message = require('../models/Message');
const { protect } = require('../middleware/authMiddleware');

// @desc    Get messages for the current conversation thread
// @route   GET /api/messages
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    let messages;
    if (req.user.role === 'center' || req.user.role === 'admin') {
      messages = await Message.find({}).populate('senderId', 'name role').sort({ createdAt: 1 });
    } else {
      messages = await Message.find({ ownerId: req.user._id }).populate('senderId', 'name role').sort({ createdAt: 1 });
    }
    res.json(messages);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Get all conversation threads (one per owner) with per-technician unread counts
// @route   GET /api/messages/threads
// @access  Private (center/admin only)
router.get('/threads', protect, async (req, res) => {
  try {
    if (req.user.role !== 'center' && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const threads = await Message.aggregate([
      { $sort: { createdAt: -1 } },
      { $group: { _id: '$ownerId', lastMessage: { $first: '$$ROOT' } } },
      { $lookup: { from: 'users', localField: '_id', foreignField: '_id', as: 'owner' } },
      { $unwind: '$owner' },
      { $project: { ownerId: '$_id', ownerName: '$owner.name', ownerPhone: '$owner.phone', lastMessage: 1 } },
      { $sort: { 'lastMessage.createdAt': -1 } }
    ]);

    // Compute unread count for this specific technician per thread
    const threadsWithUnread = await Promise.all(threads.map(async (t) => {
      const unreadCount = await Message.countDocuments({
        ownerId: t.ownerId,
        senderRole: 'owner',
        readByTechnicians: { $ne: req.user._id }
      });
      return { ...t, unreadCount };
    }));

    res.json(threadsWithUnread);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Get messages for a specific owner thread (technician view)
// @route   GET /api/messages/thread/:ownerId
// @access  Private (center/admin only)
router.get('/thread/:ownerId', protect, async (req, res) => {
  try {
    if (req.user.role !== 'center' && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }
    const messages = await Message.find({ ownerId: req.params.ownerId })
      .populate('senderId', 'name role')
      .sort({ createdAt: 1 });
    res.json(messages);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Get total and per-thread unread message counts
// @route   GET /api/messages/unread-count
// @access  Private
router.get('/unread-count', protect, async (req, res) => {
  try {
    if (req.user.role === 'owner') {
      const count = await Message.countDocuments({
        ownerId: req.user._id,
        senderRole: { $ne: 'owner' },
        readByOwner: false
      });
      return res.json({ count, threadCounts: {} });
    }

    // Technician / Admin unread count (independent per technician)
    const unreadMessages = await Message.find({
      senderRole: 'owner',
      readByTechnicians: { $ne: req.user._id }
    }).select('ownerId');

    const threadCounts = {};
    unreadMessages.forEach(m => {
      const key = m.ownerId.toString();
      threadCounts[key] = (threadCounts[key] || 0) + 1;
    });

    res.json({
      count: unreadMessages.length,
      threadCounts
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Mark messages in a thread as read
// @route   POST /api/messages/mark-read
// @access  Private
router.post('/mark-read', protect, async (req, res) => {
  try {
    const { ownerId, lastMessageId } = req.body;

    if (!ownerId) {
      return res.status(400).json({ message: 'ownerId is required' });
    }

    if (req.user.role === 'owner') {
      if (req.user._id.toString() !== ownerId.toString()) {
        return res.status(403).json({ message: 'Cannot mark messages in another owner thread' });
      }

      const query = {
        ownerId: req.user._id,
        senderRole: { $ne: 'owner' },
        readByOwner: false
      };
      if (lastMessageId && mongoose.Types.ObjectId.isValid(lastMessageId)) {
        query._id = { $lte: new mongoose.Types.ObjectId(lastMessageId) };
      }

      const updateRes = await Message.updateMany(query, {
        $set: { readByOwner: true, readByOwnerAt: new Date() }
      });
      return res.json({ success: true, updatedCount: updateRes.modifiedCount });
    }

    // Technician / Admin marking read
    if (req.user.role === 'center' || req.user.role === 'admin') {
      const query = {
        ownerId: new mongoose.Types.ObjectId(ownerId),
        senderRole: 'owner',
        readByTechnicians: { $ne: req.user._id }
      };
      if (lastMessageId && mongoose.Types.ObjectId.isValid(lastMessageId)) {
        query._id = { $lte: new mongoose.Types.ObjectId(lastMessageId) };
      }

      const updateRes = await Message.updateMany(query, {
        $addToSet: { readByTechnicians: req.user._id }
      });
      return res.json({ success: true, updatedCount: updateRes.modifiedCount });
    }

    res.status(400).json({ message: 'Invalid role' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Send a message
// @route   POST /api/messages
// @access  Private
router.post('/', protect, async (req, res) => {
  try {
    const { text, ownerId: bodyOwnerId } = req.body;

    if (!text || !text.trim()) {
      return res.status(400).json({ message: 'Message text is required' });
    }

    let ownerId;
    let readByOwner = false;
    const readByTechnicians = [];

    if (req.user.role === 'owner') {
      ownerId = req.user._id;
      readByOwner = true; // Own message is read by owner
    } else if (req.user.role === 'center' || req.user.role === 'admin') {
      if (!bodyOwnerId) {
        return res.status(400).json({ message: 'ownerId is required for technician/admin replies' });
      }
      ownerId = bodyOwnerId;
      readByTechnicians.push(req.user._id); // Own reply is read by sender technician
      readByOwner = false; // Unread for owner
    }

    const message = await Message.create({
      ownerId,
      senderId: req.user._id,
      senderName: req.user.name,
      senderRole: req.user.role,
      text: text.trim(),
      readByOwner,
      readByTechnicians,
    });

    const populated = await Message.findById(message._id).populate('senderId', 'name role');
    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;

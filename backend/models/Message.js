const mongoose = require('mongoose');

// ownerId groups messages into a conversation thread between an owner and the central workshop.
// Messages between owner & workshop are linked by ownerId (always the owner's _id).
const MessageSchema = new mongoose.Schema({
  ownerId:           { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  senderId:          { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  senderName:        { type: String, required: true },
  senderRole:        { type: String, required: true },
  text:              { type: String, required: true },
  readByOwner:       { type: Boolean, default: false },
  readByOwnerAt:     { type: Date, default: null },
  readByTechnicians: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
}, { timestamps: true });

module.exports = mongoose.model('Message', MessageSchema);

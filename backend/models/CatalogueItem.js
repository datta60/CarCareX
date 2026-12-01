const mongoose = require('mongoose');

const catalogueItemSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ['service', 'offer', 'part'],
      required: true,
      index: true,
    },
    itemId: {
      type: String,
      required: true,
      trim: true,
    },
    categoryId: {
      type: String,
      default: '',
      trim: true,
    },
    data: {
      type: mongoose.Schema.Types.Mixed,
      required: true,
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  { timestamps: true }
);

catalogueItemSchema.index({ type: 1, itemId: 1 }, { unique: true });

module.exports = mongoose.model('CatalogueItem', catalogueItemSchema);

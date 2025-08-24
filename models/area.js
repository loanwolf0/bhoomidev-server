const mongoose = require('mongoose');

const areaSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
    unique: true
  },
  isActive: {
    type: Boolean,
    default: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  collection: 'areas'
});

// Middleware to update the updatedAt field before saving
areaSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Static method to check if area exists
areaSchema.statics.areaExists = async function(name, excludeId = null) {
  const query = { name };
  if (excludeId) {
    query._id = { $ne: excludeId };
  }
  const area = await this.findOne(query);
  return !!area;
};

const Area = mongoose.model('Area', areaSchema);

module.exports = Area;
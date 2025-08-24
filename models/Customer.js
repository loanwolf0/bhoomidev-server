const mongoose = require('mongoose');

const customerSchema = new mongoose.Schema({
  shopName: {
    type: String,
    required: [true, 'Shop Name is required'],
    trim: true
  },
  email: {
    type: String,
    trim: true,
    lowercase: true,
  },
  area: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'areas'
  },
  phone: {
    type: String,
    required: [true, 'Phone number is required'],
    trim: true
  },
  address: {
    type: String,
    trim: true
  },
  tokenNumber: {
    type: String,
    unique: true,
    sparse: true
  },
  assignedStaff: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Staff'
  },
  isActive: {
    type: Boolean,
    default: true
  },
  notes: {
    type: String,
    trim: true
  },
  longitude: {
    type: Number,
  },
  latitude: {
    type: Number
  },
  addedBy: {
    type: Number,
    default: 0
  },
  priority: {
    type: String,
    enum: ['high', 'low', 'average'],
    default: 'average'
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
  collection: 'Customer'
});

// Update `updatedAt` before save
customerSchema.pre('save', function (next) {
  this.updatedAt = Date.now();
  if (!this.tokenNumber) {
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    this.tokenNumber = `TKN${timestamp}${random}`;
  }
  next();
});

// Static method to generate unique token number
customerSchema.statics.generateTokenNumber = async function () {
  let tokenNumber;
  let isUnique = false;

  while (!isUnique) {
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    tokenNumber = `TKN${timestamp}${random}`;

    const existing = await this.findOne({ tokenNumber });
    if (!existing) isUnique = true;
  }

  return tokenNumber;
};

// Static method to check if customer exists (by phone or email)
customerSchema.statics.customerExists = async function (phone, email, excludeId = null) {
  const query = { $or: [{ phone }] };
  if (email && email.trim() && email.length > 0) {
    query.$or.push({ email })
  }
  if (excludeId) {
    query._id = { $ne: excludeId };
  }
  const customer = await this.findOne(query);
  return !!customer;
};

customerSchema.statics.findCustomer = async function (phone, email) {
  const query = { $or: [{ phone }, { email }] };
  return await this.findOne(query);
};

const Customer = mongoose.model('Customer', customerSchema);

module.exports = Customer;

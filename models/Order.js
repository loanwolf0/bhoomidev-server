const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  orderId: {
    type: String,
    unique: true
  },
  orderedBy: {
    type: String,
    default: null
  },
  customerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Customer',
    default: null,
  },
  areaId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Area',
    required: true,
  },
  finalAmount: {
    type: Number,
    required: true,
    min: 0
  },
  paidAmount: {
    type: Number,
    required: true,
    min: 0
  },
  deliveredAt: {
    type: Date,
    default: null
  },
  expectedDate: {
    type: Date,
    default: null
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'somePaid', 'paid', 'npa'],
    default: 'pending'
  },
  status: {
    type: String,
    enum: ['pending', 'ordered', 'rejected', 'failed', 'canceled', 'inProcess', 'ofd', 'delivered'],
    default: 'pending'
  },
  invoiceId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Invoice',
    default: null
  },
  notes: {
    type: String,
    default: ''
  },
  items: [
    {
      item: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Inventory',
        required: true
      },
      price: {
        type: Number,
        required: true,
        min: 0
      },
      quantity: {
        type: Number,
        required: true,
        min: 1
      },
      totalAmount: {
        type: Number,
        required: true,
        min: 0
      },
    }
  ],
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  },
  longitude: {
    type: Number,
  },
  latitude: {
    type: Number
  },
  accuracy: {
    type: Number
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Pre-save middleware to generate order ID
orderSchema.pre('save', async function (next) {
  if (!this.orderId) {
    // Take last 3 digits from timestamp + 3 random digits
    const timePart = Date.now().toString().slice(-3); // e.g. "527"
    const randomPart = Math.floor(100 + Math.random() * 900); // e.g. "384"
    this.orderId = `ORD${timePart}${randomPart}`; // e.g. "ORD527384"
  }
  next();
});

// Pre-save middleware to calculate final amount
orderSchema.pre('save', function (next) {
  if (this.isModified('items')) {
    this.finalAmount = this.items.reduce((total, item) => {
      return total + (item.price * item.quantity);
    }, 0);
  }
  next();
});

// Update payment status based on paid amount
orderSchema.pre('save', function (next) {
  if (this.isModified('paidAmount')) {
    if (this.paidAmount === 0) {
      this.paymentStatus = 'pending';
    } else if (this.paidAmount < this.finalAmount) {
      this.paymentStatus = 'somePaid';
    } else {
      this.paymentStatus = 'paid';
    }
  }
  next();
});

// Add virtual for rest amount
orderSchema.virtual('restAmount').get(function () {
  return this.finalAmount - this.paidAmount;
});

const Order = mongoose.model('Order', orderSchema);

module.exports = Order;
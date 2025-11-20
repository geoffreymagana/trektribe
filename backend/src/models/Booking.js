import mongoose from 'mongoose';

const bookingSchema = new mongoose.Schema(
  {
    event: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Event',
      required: [true, 'Event reference is required']
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User reference is required']
    },
    quantity: {
      type: Number,
      required: [true, 'Quantity is required'],
      min: [1, 'Quantity must be at least 1'],
      default: 1
    },
    totalAmount: {
      type: Number,
      required: [true, 'Total amount is required'],
      min: [0, 'Total amount cannot be negative']
    },
    currency: {
      type: String,
      default: 'KES',
      uppercase: true,
      trim: true
    },
    paymentStatus: {
      type: String,
      enum: {
        values: ['pending', 'completed', 'failed', 'refunded'],
        message: '{VALUE} is not a valid payment status'
      },
      default: 'pending'
    },
    transactionId: {
      type: String,
      trim: true,
      default: null
    }
  },
  {
    timestamps: true
  }
);

// Unique compound index on event and user (one booking per user per event)
bookingSchema.index({ event: 1, user: 1 }, { unique: true });

// Index on transactionId for efficient payment provider lookups
bookingSchema.index({ transactionId: 1 });

// Additional indexes for common queries
bookingSchema.index({ user: 1, paymentStatus: 1 });
bookingSchema.index({ event: 1, paymentStatus: 1 });

// Instance method to check if booking is completed
bookingSchema.methods.isCompleted = function() {
  return this.paymentStatus === 'completed';
};

// Instance method to check if booking can be cancelled
bookingSchema.methods.canBeCancelled = function() {
  return this.paymentStatus === 'pending' || this.paymentStatus === 'completed';
};

const Booking = mongoose.model('Booking', bookingSchema);

export default Booking;

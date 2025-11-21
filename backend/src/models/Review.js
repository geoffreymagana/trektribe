import mongoose from 'mongoose';

const reviewSchema = new mongoose.Schema(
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
    rating: {
      type: Number,
      required: [true, 'Rating is required'],
      min: [1, 'Rating must be at least 1'],
      max: [5, 'Rating must be at most 5']
    },
    comment: {
      type: String,
      maxlength: [1000, 'Comment cannot exceed 1000 characters'],
      trim: true,
      default: ''
    }
  },
  {
    timestamps: true
  }
);

// Unique compound index on event and user (one review per user per event)
reviewSchema.index({ event: 1, user: 1 }, { unique: true });

// Index on event for efficient review queries
reviewSchema.index({ event: 1 });

// Additional indexes for common queries
reviewSchema.index({ user: 1 });
reviewSchema.index({ rating: 1 });

// Instance method to check if review can be edited
reviewSchema.methods.canBeEditedBy = function(userId) {
  return this.user.toString() === userId.toString();
};

const Review = mongoose.model('Review', reviewSchema);

export default Review;

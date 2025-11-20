import mongoose from 'mongoose';

const organizationSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Organization name is required'],
      unique: true,
      trim: true,
      maxlength: [200, 'Organization name cannot exceed 200 characters']
    },
    description: {
      type: String,
      trim: true,
      maxlength: [2000, 'Description cannot exceed 2000 characters']
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Organization owner is required']
    },
    members: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      }
    ],
    websiteUrl: {
      type: String,
      trim: true,
      match: [
        /^(https?:\/\/)?([\da-z\.-]+)\.([a-z\.]{2,6})([\/\w \.-]*)*\/?$/,
        'Please provide a valid website URL'
      ]
    },
    avatarUrl: {
      type: String,
      trim: true,
      default: ''
    },
    bannerUrl: {
      type: String,
      trim: true,
      default: ''
    },
    accountType: {
      type: String,
      enum: {
        values: ['Corporate', 'NGO', 'Community', 'Non-profit'],
        message: '{VALUE} is not a valid account type'
      },
      required: [true, 'Account type is required']
    },
    verificationStatus: {
      type: String,
      enum: {
        values: ['unverified', 'pending', 'verified-blue', 'verified-gold'],
        message: '{VALUE} is not a valid verification status'
      },
      default: 'unverified'
    },
    followers: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      }
    ],
    followerCount: {
      type: Number,
      default: 0,
      min: [0, 'Follower count cannot be negative']
    }
  },
  {
    timestamps: true
  }
);

// Indexes
organizationSchema.index({ name: 1 });
organizationSchema.index({ owner: 1 });
organizationSchema.index({ verificationStatus: 1 });

// Instance method to check if user is owner
organizationSchema.methods.isOwner = function(userId) {
  return this.owner.toString() === userId.toString();
};

// Instance method to check if user is member
organizationSchema.methods.isMember = function(userId) {
  return this.members.some(memberId => memberId.toString() === userId.toString());
};

// Instance method to check if user is follower
organizationSchema.methods.isFollower = function(userId) {
  return this.followers.some(followerId => followerId.toString() === userId.toString());
};

// Pre-save middleware to update follower count
organizationSchema.pre('save', function(next) {
  if (this.isModified('followers')) {
    this.followerCount = this.followers.length;
  }
  next();
});

const Organization = mongoose.model('Organization', organizationSchema);

export default Organization;

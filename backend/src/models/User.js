import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      maxlength: [100, 'Name cannot exceed 100 characters']
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [
        /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
        'Please provide a valid email address'
      ]
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters'],
      select: false // Don't include password in queries by default
    },
    role: {
      type: String,
      enum: {
        values: ['visitor', 'user', 'corporate', 'admin'],
        message: '{VALUE} is not a valid role'
      },
      default: 'user'
    },
    organization: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Organization',
      default: null
    },
    avatarUrl: {
      type: String,
      default: ''
    },
    preferences: {
      eventTypes: {
        type: [String],
        default: []
      },
      difficulty: {
        type: [String],
        default: []
      },
      themes: {
        type: [String],
        default: []
      },
      maxDistance: {
        type: Number,
        min: [0, 'Max distance cannot be negative'],
        default: null
      }
    },
    savedEvents: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Event'
      }
    ],
    attendingHistory: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Event'
      }
    ],
    accountStatus: {
      type: String,
      enum: ['active', 'suspended', 'banned'],
      default: 'active'
    }
  },
  {
    timestamps: true
  }
);

// Indexes
// Note: email index is automatically created by unique: true in schema
userSchema.index({ role: 1 });
userSchema.index({ organization: 1 });
userSchema.index({ accountStatus: 1 });

// Instance method to check if user has a specific role
userSchema.methods.hasRole = function(role) {
  return this.role === role;
};

// Instance method to check if account is active
userSchema.methods.isActive = function() {
  return this.accountStatus === 'active';
};

const User = mongoose.model('User', userSchema);

export default User;

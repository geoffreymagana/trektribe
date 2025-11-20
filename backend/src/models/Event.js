import mongoose from 'mongoose';

const eventSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Event title is required'],
      trim: true,
      maxlength: [200, 'Title cannot exceed 200 characters']
    },
    organizerType: {
      type: String,
      enum: {
        values: ['User', 'Organization'],
        message: '{VALUE} is not a valid organizer type'
      },
      required: [true, 'Organizer type is required']
    },
    organizer: {
      type: mongoose.Schema.Types.ObjectId,
      refPath: 'organizerType',
      required: [true, 'Organizer reference is required']
    },
    coordinates: {
      type: {
        type: String,
        enum: ['Point'],
        default: 'Point'
      },
      coordinates: {
        type: [Number],
        required: [true, 'Coordinates are required'],
        validate: {
          validator: function(coords) {
            return coords.length === 2 && 
                   coords[0] >= -180 && coords[0] <= 180 && // longitude
                   coords[1] >= -90 && coords[1] <= 90;     // latitude
          },
          message: 'Invalid coordinates. Format: [longitude, latitude]'
        }
      }
    },
    theme: {
      type: String,
      required: [true, 'Event theme is required'],
      trim: true
    },
    cause: {
      type: String,
      trim: true,
      default: null
    },
    difficulty: {
      type: String,
      enum: {
        values: ['easy', 'moderate', 'hard', 'extreme'],
        message: '{VALUE} is not a valid difficulty level'
      },
      required: [true, 'Difficulty level is required']
    },
    distance: {
      type: Number,
      min: [0, 'Distance cannot be negative'],
      default: null
    },
    snacksAvailable: {
      type: Boolean,
      default: false
    },
    price: {
      type: Number,
      min: [0, 'Price cannot be negative'],
      default: 0
    },
    registrationLink: {
      type: String,
      trim: true,
      default: null
    },
    paymentDetails: {
      method: {
        type: String,
        trim: true,
        default: null
      },
      instructions: {
        type: String,
        trim: true,
        default: null
      }
    },
    verified: {
      type: Boolean,
      default: false
    },
    isPromoted: {
      type: Boolean,
      default: false
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Event creator is required']
    },
    eventType: {
      type: String,
      enum: {
        values: ['hike', 'marathon', 'bike-ride', 'mountain-climb', 'community-impact'],
        message: '{VALUE} is not a valid event type'
      },
      required: [true, 'Event type is required']
    },
    eventDate: {
      type: Date,
      required: [true, 'Event date is required'],
      validate: {
        validator: function(date) {
          return date >= new Date();
        },
        message: 'Event date must be in the future'
      }
    },
    maxParticipants: {
      type: Number,
      min: [1, 'Maximum participants must be at least 1'],
      default: null
    },
    currentParticipants: {
      type: Number,
      min: [0, 'Current participants cannot be negative'],
      default: 0
    },
    description: {
      type: String,
      trim: true,
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
      default: ''
    },
    views: {
      type: Number,
      min: [0, 'Views cannot be negative'],
      default: 0
    }
  },
  {
    timestamps: true
  }
);

// Geospatial index for location-based queries
eventSchema.index({ coordinates: '2dsphere' });

// Compound index for common query patterns as per requirements
eventSchema.index({ eventType: 1, difficulty: 1, theme: 1, verified: 1, eventDate: 1 });

// Additional indexes for specific queries
eventSchema.index({ createdBy: 1 });
eventSchema.index({ verified: 1, eventDate: 1 });
eventSchema.index({ organizerType: 1, organizer: 1 });
eventSchema.index({ isPromoted: 1 });

// Instance method to check if event is full
eventSchema.methods.isFull = function() {
  if (!this.maxParticipants) return false;
  return this.currentParticipants >= this.maxParticipants;
};

// Instance method to increment views
eventSchema.methods.incrementViews = async function() {
  this.views += 1;
  return await this.save();
};

// Instance method to add participant
eventSchema.methods.addParticipant = async function() {
  if (this.isFull()) {
    throw new Error('Event is full');
  }
  this.currentParticipants += 1;
  return await this.save();
};

// Static method to find events near a location
eventSchema.statics.findNearby = function(longitude, latitude, maxDistance = 50000) {
  return this.find({
    coordinates: {
      $near: {
        $geometry: {
          type: 'Point',
          coordinates: [longitude, latitude]
        },
        $maxDistance: maxDistance // in meters
      }
    }
  });
};

const Event = mongoose.model('Event', eventSchema);

export default Event;

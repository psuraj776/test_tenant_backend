import mongoose, { Document, Schema } from 'mongoose';

export interface IMapPin extends Document {
  userId: mongoose.Types.ObjectId;
  latitude: number;
  longitude: number;
  type: 'flat' | 'flatmate' | 'review' | 'sell';
  title: string;
  description: string;
  address?: string;
  ageInDays: number;
  images?: string[];
  contactInfo?: {
    phone?: string;
    email?: string;
  };
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const mapPinSchema = new Schema<IMapPin>({
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  latitude: {
    type: Number,
    required: true,
    min: -90,
    max: 90
  },
  longitude: {
    type: Number,
    required: true,
    min: -180,
    max: 180
  },
  type: {
    type: String,
    required: true,
    enum: ['flat', 'flatmate', 'review', 'sell']
  },
  title: {
    type: String,
    required: true,
    trim: true,
    maxlength: 200
  },
  description: {
    type: String,
    required: true,
    trim: true,
    maxlength: 1000
  },
  address: {
    type: String,
    trim: true,
    maxlength: 500
  },
  ageInDays: {
    type: Number,
    default: 0
  },
  images: [{
    type: String,
    trim: true
  }],
  contactInfo: {
    phone: {
      type: String,
      trim: true
    },
    email: {
      type: String,
      trim: true,
      lowercase: true
    }
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Indexes for geospatial queries
mapPinSchema.index({ latitude: 1, longitude: 1 });
mapPinSchema.index({ type: 1 });
mapPinSchema.index({ userId: 1 });
mapPinSchema.index({ isActive: 1 });
mapPinSchema.index({ createdAt: -1 });

// Geospatial index for location-based queries
mapPinSchema.index({ location: '2dsphere' });

// Virtual for calculating age in days
mapPinSchema.virtual('ageInDays').get(function() {
  return Math.floor((Date.now() - this.createdAt.getTime()) / (1000 * 60 * 60 * 24));
});

export const MapPin = mongoose.model<IMapPin>('MapPin', mapPinSchema);
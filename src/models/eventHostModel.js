import mongoose from 'mongoose';

/**
 * EventHost — standalone collection.
 * Event hosts have their own credentials and are completely independent
 * from the regular User collection.
 */
const eventHostSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      maxlength: 100,
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
    },
    organizationName: {
      type: String,
      maxlength: 150,
      trim: true,
    },
    phoneNumber: {
      type: String,
      trim: true,
    },
    bio: {
      type: String,
      maxlength: 500,
    },
    accountStatus: {
      type: String,
      enum: ['active', 'suspended', 'not_verified'],
      default: 'not_verified',
    },
    verify: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model('EventHost', eventHostSchema);
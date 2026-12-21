import mongoose from 'mongoose';

const packageSchema = new mongoose.Schema(
  {
    destination: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Destination',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150,
    },
    description: {
      type: String,
    },
    durationDays: {
      type: Number,
      required: true,
      min: 1,
    },
    pricePerPerson: {
      type: Number,
      required: true,
      min: 0,
      index: true,
    },
    maxGroupSize: {
      type: Number,
      default: 20,
      min: 1,
    },
    isAvailable: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

packageSchema.index({ destination: 1, pricePerPerson: 1 });
packageSchema.index({ isAvailable: 1, pricePerPerson: 1 });

export default mongoose.model('Package', packageSchema);

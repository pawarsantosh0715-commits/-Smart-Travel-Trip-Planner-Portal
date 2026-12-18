import mongoose from 'mongoose';

const travelerSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    age: {
      type: Number,
      required: true,
      min: 0,
      max: 120,
    },
    gender: {
      type: String,
      enum: ['Male', 'Female', 'Other', 'Prefer not to say'],
      default: 'Prefer not to say',
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      maxlength: 120,
    },
    phone: {
      type: String,
      trim: true,
      maxlength: 20,
    },
    idType: {
      type: String,
      enum: ['Passport', 'Aadhaar', 'Driving License', 'National ID', 'Other'],
    },
    idNumber: {
      type: String,
      trim: true,
      maxlength: 50,
    },
    specialRequests: {
      type: String,
      trim: true,
      maxlength: 300,
    },
  },
  { _id: false }
);

const bookingSchema = new mongoose.Schema(
  {
    bookingReference: {
      type: String,
<<<<<<< HEAD
      unique: true,
      sparse: true,
      trim: true,
      index: true,
=======
      required: true,
      unique: true,
      index: true,
      trim: true,
      uppercase: true,
>>>>>>> 3f31142665eaa24581f655e5cb905036adfb3410
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      index: true,
    },
    package: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Package',
      required: true,
      index: true,
    },
    travelDate: {
      type: Date,
      required: true,
      index: true,
    },
    numTravelers: {
      type: Number,
      required: true,
      min: 1,
    },
<<<<<<< HEAD
=======
    travelers: {
      type: [travelerSchema],
      required: true,
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length >= 1,
        message: 'At least one traveler is required',
      },
    },
>>>>>>> 3f31142665eaa24581f655e5cb905036adfb3410
    hotelTier: {
      type: String,
      enum: ['Standard', 'Deluxe', 'Luxury'],
      default: 'Standard',
    },
    cabAddon: {
      type: Boolean,
      default: false,
    },
<<<<<<< HEAD
    travelerDetails: {
      fullName: { type: String, trim: true, maxlength: 100 },
      email: { type: String, trim: true, lowercase: true, maxlength: 120 },
      phone: { type: String, trim: true, maxlength: 20 },
      specialRequests: { type: String, trim: true, maxlength: 500 },
=======
    pricingBreakdown: {
      currency: { type: String, default: 'INR' },
      basePackageTotal: { type: Number, min: 0 },
      hotelUpgradeCost: { type: Number, min: 0 },
      cabAddonCost: { type: Number, min: 0 },
      subtotal: { type: Number, min: 0 },
      groupDiscountPercent: { type: Number, min: 0 },
      groupDiscountAmount: { type: Number, min: 0 },
      taxableAmount: { type: Number, min: 0 },
      gstAmount: { type: Number, min: 0 },
      grandTotal: { type: Number, min: 0 },
>>>>>>> 3f31142665eaa24581f655e5cb905036adfb3410
    },
    totalAmount: {
      type: Number,
      required: true,
      min: 0,
    },
    contactEmail: {
      type: String,
      trim: true,
      lowercase: true,
      maxlength: 120,
    },
    contactPhone: {
      type: String,
      trim: true,
      maxlength: 20,
    },
    specialRequests: {
      type: String,
      trim: true,
      maxlength: 500,
    },
    bookingStatus: {
      type: String,
      enum: ['Pending', 'Confirmed', 'Cancelled'],
      default: 'Confirmed',
    },
    paymentStatus: {
      type: String,
      enum: ['Unpaid', 'Paid', 'Refunded'],
      default: 'Paid',
    },
  },
  { timestamps: true }
);

export default mongoose.model('Booking', bookingSchema);

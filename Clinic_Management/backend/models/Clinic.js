import mongoose from 'mongoose';

const clinicSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    subscriptionPlan: { type: mongoose.Schema.Types.ObjectId, ref: 'SubscriptionPlan' },
    subscriptionStatus: { type: String, enum: ['active', 'trial', 'expired', 'cancelled'], default: 'trial' },
    subscriptionEndsAt: { type: Date },
    settings: {
      allowAIDiagnosis: { type: Boolean, default: true },
      allowPatientPortal: { type: Boolean, default: true },
      appointmentDurationMinutes: { type: Number, default: 15 },
    },
  },
  { timestamps: true }
);

const Clinic = mongoose.model('Clinic', clinicSchema);
export default Clinic;

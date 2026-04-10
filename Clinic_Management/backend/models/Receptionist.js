import mongoose from 'mongoose';

const receptionistSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    employeeId: { type: String, trim: true, unique: true, sparse: true },
    department: { type: String, trim: true, default: 'Reception' },
    canBookAppointments: { type: Boolean, default: true },
    canRegisterPatients: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const Receptionist = mongoose.model('Receptionist', receptionistSchema);
export default Receptionist;

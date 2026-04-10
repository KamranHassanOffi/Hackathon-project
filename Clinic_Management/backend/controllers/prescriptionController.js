import Prescription from '../models/Prescription.js';
import Patient from '../models/Patient.js';

const buildPatientDisplayName = (prescription) => {
  const directUser = prescription?.patient?.user;
  const apptUser = prescription?.appointment?.patient?.user;
  const user = (directUser && typeof directUser === 'object') ? directUser : (apptUser && typeof apptUser === 'object' ? apptUser : null);

  const first = user?.firstName || '';
  const last = user?.lastName || '';
  const full = `${first} ${last}`.trim();
  if (full) return full;
  if (user?.email) return user.email;

  const patientId = prescription?.patient?._id || prescription?.appointment?.patient?._id || prescription?.patient;
  if (patientId) return `Patient #${String(patientId).slice(-6)}`;
  return 'Patient not linked';
};

export const getPrescriptions = async (req, res) => {
  try {
    const { role } = req.user;
    let query = {};
    if (role === 'doctor') query.doctor = req.user.id;
    if (role === 'patient') {
      const patient = await Patient.findOne({ user: req.user.id });
      if (!patient) return res.json([]);
      query.patient = patient._id;
    }
    const prescriptions = await Prescription.find(query)
      .populate({
        path: 'patient',
        populate: { path: 'user', select: 'firstName lastName email phone' },
      })
      .populate('doctor', 'firstName lastName')
      .populate({
        path: 'appointment',
        populate: {
          path: 'patient',
          populate: { path: 'user', select: 'firstName lastName email phone' },
        },
      })
      .sort({ createdAt: -1 });
    const withDisplayName = prescriptions.map((p) => {
      const obj = p.toObject();
      obj.patientDisplayName = buildPatientDisplayName(obj);
      return obj;
    });
    res.json(withDisplayName);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getPrescriptionById = async (req, res) => {
  try {
    const prescription = await Prescription.findById(req.params.id)
      .populate({
        path: 'patient',
        populate: { path: 'user', select: 'firstName lastName email phone' },
      })
      .populate('doctor', 'firstName lastName')
      .populate({
        path: 'appointment',
        populate: {
          path: 'patient',
          populate: { path: 'user', select: 'firstName lastName email phone' },
        },
      });
    if (!prescription) return res.status(404).json({ message: 'Prescription not found.' });
    const obj = prescription.toObject();
    obj.patientDisplayName = buildPatientDisplayName(obj);
    res.json(obj);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createPrescription = async (req, res) => {
  try {
    const { patient, appointment, diagnosis, medicines, labTests, notes, followUpDate, aiExplanation } = req.body;
    const prescription = await Prescription.create({
      patient,
      doctor: req.user.id,
      appointment: appointment || undefined,
      diagnosis: diagnosis || '',
      medicines: medicines || [],
      labTests: labTests || [],
      notes: notes || '',
      followUpDate: followUpDate || undefined,
      aiExplanation: aiExplanation || '',
    });
    const populated = await Prescription.findById(prescription._id)
      .populate({
        path: 'patient',
        populate: { path: 'user', select: 'firstName lastName email phone' },
      })
      .populate('doctor', 'firstName lastName')
      .populate({
        path: 'appointment',
        populate: {
          path: 'patient',
          populate: { path: 'user', select: 'firstName lastName email phone' },
        },
      });
    const obj = populated.toObject();
    obj.patientDisplayName = buildPatientDisplayName(obj);
    res.status(201).json(obj);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updatePrescription = async (req, res) => {
  try {
    const prescription = await Prescription.findById(req.params.id);
    if (!prescription) return res.status(404).json({ message: 'Prescription not found.' });

    const { diagnosis, medicines, labTests, notes, followUpDate, aiExplanation } = req.body;
    if (diagnosis !== undefined) prescription.diagnosis = diagnosis;
    if (medicines !== undefined) prescription.medicines = medicines;
    if (labTests !== undefined) prescription.labTests = labTests;
    if (notes !== undefined) prescription.notes = notes;
    if (followUpDate !== undefined) prescription.followUpDate = followUpDate;
    if (aiExplanation !== undefined) prescription.aiExplanation = aiExplanation;
    await prescription.save();

    const populated = await Prescription.findById(prescription._id)
      .populate({
        path: 'patient',
        populate: { path: 'user', select: 'firstName lastName email phone' },
      })
      .populate('doctor', 'firstName lastName')
      .populate({
        path: 'appointment',
        populate: {
          path: 'patient',
          populate: { path: 'user', select: 'firstName lastName email phone' },
        },
      });
    const obj = populated.toObject();
    obj.patientDisplayName = buildPatientDisplayName(obj);
    res.json(obj);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

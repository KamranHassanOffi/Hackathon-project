import Patient from '../models/Patient.js';
import User from '../models/User.js';

export const getPatients = async (req, res) => {
  try {
    const patients = await Patient.find()
      .populate('user', 'firstName lastName email phone')
      .populate('assignedDoctor', 'firstName lastName')
      .sort({ createdAt: -1 });
    res.json(patients);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getPatientById = async (req, res) => {
  try {
    const patient = await Patient.findById(req.params.id)
      .populate('user', 'firstName lastName email phone avatar')
      .populate('assignedDoctor', 'firstName lastName');
    if (!patient) return res.status(404).json({ message: 'Patient not found.' });
    res.json(patient);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createPatient = async (req, res) => {
  try {
    const {
      email,
      password,
      firstName,
      lastName,
      phone,
      dateOfBirth,
      gender,
      bloodGroup,
      address,
      emergencyContact,
      allergies,
      chronicConditions,
      notes,
      insuranceInfo,
    } = req.body;

    const exists = await User.findOne({ email });
    if (exists) return res.status(400).json({ message: 'Email already registered.' });

    const user = await User.create({
      email,
      password: password || 'Patient@123',
      role: 'patient',
      firstName,
      lastName,
      phone,
    });
    const patient = await Patient.create({
      user: user._id,
      dateOfBirth: dateOfBirth || undefined,
      gender: gender || '',
      bloodGroup: bloodGroup || '',
      address: address || {},
      emergencyContact: emergencyContact || {},
      allergies: allergies || [],
      chronicConditions: chronicConditions || [],
      notes: notes || '',
      insuranceInfo: insuranceInfo || {},
    });
    const populated = await Patient.findById(patient._id).populate('user', 'firstName lastName email phone');
    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updatePatient = async (req, res) => {
  try {
    const patient = await Patient.findById(req.params.id);
    if (!patient) return res.status(404).json({ message: 'Patient not found.' });

    const user = await User.findById(patient.user);
    if (!user) return res.status(404).json({ message: 'User not found.' });

    const { firstName, lastName, phone, dateOfBirth, gender, bloodGroup, address, emergencyContact, allergies, chronicConditions, notes, insuranceInfo, assignedDoctor } = req.body;

    if (firstName !== undefined) user.firstName = firstName;
    if (lastName !== undefined) user.lastName = lastName;
    if (phone !== undefined) user.phone = phone;
    await user.save();

    if (dateOfBirth !== undefined) patient.dateOfBirth = dateOfBirth;
    if (gender !== undefined) patient.gender = gender;
    if (bloodGroup !== undefined) patient.bloodGroup = bloodGroup;
    if (address !== undefined) patient.address = { ...patient.address, ...address };
    if (emergencyContact !== undefined) patient.emergencyContact = { ...patient.emergencyContact, ...emergencyContact };
    if (allergies !== undefined) patient.allergies = allergies;
    if (chronicConditions !== undefined) patient.chronicConditions = chronicConditions;
    if (notes !== undefined) patient.notes = notes;
    if (insuranceInfo !== undefined) patient.insuranceInfo = { ...patient.insuranceInfo, ...insuranceInfo };
    if (assignedDoctor !== undefined) patient.assignedDoctor = assignedDoctor;
    await patient.save();

    const updated = await Patient.findById(patient._id).populate('user', 'firstName lastName email phone').populate('assignedDoctor', 'firstName lastName');
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

import User from '../models/User.js';
import Doctor from '../models/Doctor.js';
import Receptionist from '../models/Receptionist.js';
import Patient from '../models/Patient.js';

export const getDoctors = async (req, res) => {
  try {
    const doctors = await Doctor.find()
      .populate('user', 'firstName lastName email phone isActive avatar')
      .sort({ createdAt: -1 });
    res.json(doctors);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getReceptionists = async (req, res) => {
  try {
    const receptionists = await Receptionist.find()
      .populate('user', 'firstName lastName email phone isActive avatar')
      .sort({ createdAt: -1 });
    res.json(receptionists);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createDoctor = async (req, res) => {
  try {
    const { email, password, firstName, lastName, phone, specialization, qualification, licenseNumber, experienceYears, consultationFee, bio } = req.body;
    const exists = await User.findOne({ email });
    if (exists) return res.status(400).json({ message: 'Email already registered.' });

    const user = await User.create({
      email,
      password: password || 'Doctor@123',
      role: 'doctor',
      firstName,
      lastName,
      phone,
    });
    await Doctor.create({
      user: user._id,
      specialization: specialization || 'General',
      qualification,
      licenseNumber,
      experienceYears: experienceYears || 0,
      consultationFee: consultationFee || 0,
      bio: bio || '',
    });
    const doctor = await Doctor.findOne({ user: user._id }).populate('user', 'firstName lastName email phone');
    res.status(201).json(doctor);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createReceptionist = async (req, res) => {
  try {
    const { email, password, firstName, lastName, phone, employeeId, department } = req.body;
    const exists = await User.findOne({ email });
    if (exists) return res.status(400).json({ message: 'Email already registered.' });

    const user = await User.create({
      email,
      password: password || 'Receptionist@123',
      role: 'receptionist',
      firstName,
      lastName,
      phone,
    });
    await Receptionist.create({
      user: user._id,
      employeeId: employeeId || '',
      department: department || 'Reception',
    });
    const receptionist = await Receptionist.findOne({ user: user._id }).populate('user', 'firstName lastName email phone');
    res.status(201).json(receptionist);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateUserStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { isActive } = req.body;
    const user = await User.findByIdAndUpdate(id, { isActive }, { new: true }).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found.' });
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateDoctor = async (req, res) => {
  try {
    const { id } = req.params;
    const doctor = await Doctor.findOne({ user: id });
    if (!doctor) return res.status(404).json({ message: 'Doctor not found.' });
    const { specialization, qualification, licenseNumber, experienceYears, consultationFee, bio, isAvailable } = req.body;
    if (specialization !== undefined) doctor.specialization = specialization;
    if (qualification !== undefined) doctor.qualification = qualification;
    if (licenseNumber !== undefined) doctor.licenseNumber = licenseNumber;
    if (experienceYears !== undefined) doctor.experienceYears = experienceYears;
    if (consultationFee !== undefined) doctor.consultationFee = consultationFee;
    if (bio !== undefined) doctor.bio = bio;
    if (isAvailable !== undefined) doctor.isAvailable = isAvailable;
    await doctor.save();
    const updated = await Doctor.findById(doctor._id).populate('user', 'firstName lastName email phone');
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateReceptionist = async (req, res) => {
  try {
    const { id } = req.params;
    const receptionist = await Receptionist.findOne({ user: id });
    if (!receptionist) return res.status(404).json({ message: 'Receptionist not found.' });
    const { employeeId, department, canBookAppointments, canRegisterPatients } = req.body;
    if (employeeId !== undefined) receptionist.employeeId = employeeId;
    if (department !== undefined) receptionist.department = department;
    if (canBookAppointments !== undefined) receptionist.canBookAppointments = canBookAppointments;
    if (canRegisterPatients !== undefined) receptionist.canRegisterPatients = canRegisterPatients;
    await receptionist.save();
    const updated = await Receptionist.findById(receptionist._id).populate('user', 'firstName lastName email phone');
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getAllPatients = async (req, res) => {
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

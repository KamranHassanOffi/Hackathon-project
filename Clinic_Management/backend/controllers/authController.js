import User from '../models/User.js';
import Patient from '../models/Patient.js';
import Doctor from '../models/Doctor.js';
import Receptionist from '../models/Receptionist.js';
import jwt from 'jsonwebtoken';

const generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRE || '7d' });

export const register = async (req, res) => {
  try {
    const { email, password, role, firstName, lastName, phone } = req.body;
    const exists = await User.findOne({ email });
    if (exists) return res.status(400).json({ message: 'Email already registered.' });

    const user = await User.create({ email, password, role, firstName, lastName, phone });
    if (role === 'patient') {
      await Patient.create({ user: user._id });
    } else if (role === 'doctor') {
      await Doctor.create({ user: user._id, specialization: req.body.specialization || 'General' });
    } else if (role === 'receptionist') {
      await Receptionist.create({ user: user._id, employeeId: req.body.employeeId || '' });
    }

    const token = generateToken(user._id);
    const populated = await User.findById(user._id).select('-password');
    res.status(201).json({ token, user: populated });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Registration failed.' });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email }).select('+password');
    if (!user) return res.status(401).json({ message: 'Invalid email or password.' });
    if (!user.isActive) return res.status(401).json({ message: 'Account is deactivated.' });

    const match = await user.matchPassword(password);
    if (!match) return res.status(401).json({ message: 'Invalid email or password.' });

    user.lastLogin = new Date();
    await user.save({ validateBeforeSave: false });

    const token = generateToken(user._id);
    const populated = await User.findById(user._id).select('-password');
    res.json({ token, user: populated });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Login failed.' });
  }
};

export const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found.' });
    let extra = {};
    if (user.role === 'patient') {
      extra.patient = await Patient.findOne({ user: user._id }).populate('user', 'firstName lastName email phone');
    } else if (user.role === 'doctor') {
      extra.doctor = await Doctor.findOne({ user: user._id }).populate('user', 'firstName lastName email phone');
    } else if (user.role === 'receptionist') {
      extra.receptionist = await Receptionist.findOne({ user: user._id }).populate('user', 'firstName lastName email phone');
    }
    res.json({ user, ...extra });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

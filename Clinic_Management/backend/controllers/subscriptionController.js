import SubscriptionPlan from '../models/SubscriptionPlan.js';

export const getPlans = async (req, res) => {
  try {
    const plans = await SubscriptionPlan.find({ isActive: true }).sort({ price: 1 });
    res.json(plans);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getAllPlansAdmin = async (req, res) => {
  try {
    const plans = await SubscriptionPlan.find().sort({ price: 1 });
    res.json(plans);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createPlan = async (req, res) => {
  try {
    const { name, description, price, billingCycle, features, maxDoctors, maxReceptionists, maxPatients } = req.body;
    const plan = await SubscriptionPlan.create({
      name: name || 'Basic',
      description: description || '',
      price: price || 0,
      billingCycle: billingCycle || 'monthly',
      features: features || [],
      maxDoctors: maxDoctors ?? 1,
      maxReceptionists: maxReceptionists ?? 1,
      maxPatients: maxPatients ?? 100,
    });
    res.status(201).json(plan);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updatePlan = async (req, res) => {
  try {
    const plan = await SubscriptionPlan.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!plan) return res.status(404).json({ message: 'Plan not found.' });
    res.json(plan);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deletePlan = async (req, res) => {
  try {
    const plan = await SubscriptionPlan.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true });
    if (!plan) return res.status(404).json({ message: 'Plan not found.' });
    res.json(plan);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

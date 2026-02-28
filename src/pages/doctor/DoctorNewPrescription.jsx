import { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import api from '../../utils/api';
import toast from 'react-hot-toast';

export default function DoctorNewPrescription() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const appointmentId = searchParams.get('appointment');
  const patientIdParam = searchParams.get('patient');

  const [patients, setPatients] = useState([]);
  const [selectedPatient, setSelectedPatient] = useState(patientIdParam || '');
  const [diagnosis, setDiagnosis] = useState('');
  const [symptoms, setSymptoms] = useState('');
  const [aiSuggestion, setAiSuggestion] = useState('');
  const [loadingAi, setLoadingAi] = useState(false);
  const [medicines, setMedicines] = useState([{ name: '', dosage: '', frequency: '', duration: '', instructions: '' }]);
  const [labTests, setLabTests] = useState('');
  const [notes, setNotes] = useState('');
  const [followUpDate, setFollowUpDate] = useState('');
  const [aiExplanation, setAiExplanation] = useState('');
  const [loadingExplain, setLoadingExplain] = useState(false);

  useEffect(() => {
    api.get('/patients').then((res) => setPatients(res.data)).catch(() => setPatients([]));
    if (patientIdParam) setSelectedPatient(patientIdParam);
  }, [patientIdParam]);

  const addMedicine = () => setMedicines((m) => [...m, { name: '', dosage: '', frequency: '', duration: '', instructions: '' }]);
  const updateMedicine = (i, field, value) => {
    setMedicines((m) => m.map((item, j) => (j === i ? { ...item, [field]: value } : item)));
  };
  const removeMedicine = (i) => setMedicines((m) => m.filter((_, j) => j !== i));

  const fetchAISuggestion = async () => {
    if (!symptoms && !diagnosis) {
      toast.error('Enter symptoms or diagnosis first');
      return;
    }
    setLoadingAi(true);
    try {
      const { data } = await api.post('/ai/diagnosis', {
        symptoms: symptoms || diagnosis,
        patientAge: null,
        patientGender: null,
        existingConditions: [],
      });
      setAiSuggestion(data.suggestion || 'No suggestion.');
    } catch (err) {
      setAiSuggestion('AI not configured or error. Add OPENAI_API_KEY for suggestions.');
    } finally {
      setLoadingAi(false);
    }
  };

  const fetchAIExplanation = async () => {
    setLoadingExplain(true);
    try {
      const { data } = await api.post('/ai/prescription-explanation', {
        diagnosis,
        medicines: medicines.filter((m) => m.name.trim()),
      });
      setAiExplanation(data.explanation || '');
    } catch (err) {
      setAiExplanation('Could not generate explanation.');
    } finally {
      setLoadingExplain(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedPatient || !diagnosis) {
      toast.error('Select patient and enter diagnosis');
      return;
    }
    const meds = medicines.filter((m) => m.name.trim()).map((m) => ({
      name: m.name,
      dosage: m.dosage,
      frequency: m.frequency,
      duration: m.duration,
      instructions: m.instructions,
    }));
    if (meds.length === 0) {
      toast.error('Add at least one medicine');
      return;
    }
    try {
      await api.post('/prescriptions', {
        patient: selectedPatient,
        appointment: appointmentId || undefined,
        diagnosis,
        medicines: meds,
        labTests: labTests ? labTests.split(',').map((s) => s.trim()).filter(Boolean) : [],
        notes,
        followUpDate: followUpDate || undefined,
        aiExplanation,
      });
      toast.success('Prescription saved');
      navigate('/doctor/prescriptions');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save');
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-800 mb-6">New Prescription</h1>
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="card">
          <h2 className="font-semibold text-slate-800 mb-4">Patient & diagnosis</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="label">Patient</label>
              <select
                value={selectedPatient}
                onChange={(e) => setSelectedPatient(e.target.value)}
                className="input-field"
                required
              >
                <option value="">Select patient</option>
                {patients.map((p) => (
                  <option key={p._id} value={p._id}>{p.user?.firstName} {p.user?.lastName}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Diagnosis</label>
              <input value={diagnosis} onChange={(e) => setDiagnosis(e.target.value)} className="input-field" placeholder="e.g. Upper respiratory infection" required />
            </div>
            <div className="md:col-span-2">
              <label className="label">Symptoms / notes (for AI)</label>
              <textarea value={symptoms} onChange={(e) => setSymptoms(e.target.value)} className="input-field" rows="2" placeholder="Optional: for AI suggestion" />
              <button type="button" onClick={fetchAISuggestion} disabled={loadingAi} className="mt-2 btn-secondary text-sm">
                {loadingAi ? 'Loading...' : 'Get AI diagnosis suggestion'}
              </button>
            </div>
            {aiSuggestion && (
              <div className="md:col-span-2 p-3 bg-primary-50 rounded-lg border border-primary-200 text-sm text-slate-700 whitespace-pre-wrap">
                {aiSuggestion}
              </div>
            )}
          </div>
        </div>

        <div className="card">
          <div className="flex justify-between items-center mb-4">
            <h2 className="font-semibold text-slate-800">Medicines</h2>
            <button type="button" onClick={addMedicine} className="text-primary-600 hover:underline text-sm">+ Add medicine</button>
          </div>
          {medicines.map((m, i) => (
            <div key={i} className="grid grid-cols-1 md:grid-cols-5 gap-3 mb-3 p-3 bg-slate-50 rounded-lg">
              <input value={m.name} onChange={(e) => updateMedicine(i, 'name', e.target.value)} className="input-field" placeholder="Medicine name" />
              <input value={m.dosage} onChange={(e) => updateMedicine(i, 'dosage', e.target.value)} className="input-field" placeholder="Dosage" />
              <input value={m.frequency} onChange={(e) => updateMedicine(i, 'frequency', e.target.value)} className="input-field" placeholder="Frequency" />
              <input value={m.duration} onChange={(e) => updateMedicine(i, 'duration', e.target.value)} className="input-field" placeholder="Duration" />
              <div className="flex gap-2">
                <input value={m.instructions} onChange={(e) => updateMedicine(i, 'instructions', e.target.value)} className="input-field flex-1" placeholder="Instructions" />
                <button type="button" onClick={() => removeMedicine(i)} className="text-red-600 hover:underline">Remove</button>
              </div>
            </div>
          ))}
        </div>

        <div className="card">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="label">Lab tests (comma-separated)</label>
              <input value={labTests} onChange={(e) => setLabTests(e.target.value)} className="input-field" placeholder="CBC, X-Ray" />
            </div>
            <div>
              <label className="label">Follow-up date</label>
              <input type="date" value={followUpDate} onChange={(e) => setFollowUpDate(e.target.value)} className="input-field" />
            </div>
            <div className="md:col-span-2">
              <label className="label">Notes</label>
              <textarea value={notes} onChange={(e) => setNotes(e.target.value)} className="input-field" rows="2" />
            </div>
            <div className="md:col-span-2">
              <label className="label">AI explanation for patient (optional)</label>
              <button type="button" onClick={fetchAIExplanation} disabled={loadingExplain} className="btn-secondary text-sm mb-2">
                {loadingExplain ? 'Generating...' : 'Generate AI explanation'}
              </button>
              <textarea value={aiExplanation} onChange={(e) => setAiExplanation(e.target.value)} className="input-field" rows="3" placeholder="Plain-language explanation for patient" />
            </div>
          </div>
        </div>

        <div className="flex gap-3">
          <button type="submit" className="btn-primary">Save prescription</button>
          <button type="button" onClick={() => navigate('/doctor/prescriptions')} className="btn-secondary">Cancel</button>
        </div>
      </form>
    </div>
  );
}

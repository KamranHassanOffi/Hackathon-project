import { useEffect, useState } from 'react';
import api from '../../utils/api';
import { jsPDF } from 'jspdf';

export default function PatientPrescriptions() {
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/prescriptions').then((res) => setList(res.data)).catch(() => setList([])).finally(() => setLoading(false));
  }, []);

  const downloadPDF = (p) => {
    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.text('Prescription', 20, 20);
    doc.setFontSize(12);
    doc.text(`Date: ${new Date(p.createdAt).toLocaleDateString()}`, 20, 28);
    doc.text(`Doctor: ${p.doctor?.firstName} ${p.doctor?.lastName}`, 20, 35);
    doc.text(`Diagnosis: ${p.diagnosis}`, 20, 42);
    let y = 52;
    doc.text('Medicines:', 20, y);
    y += 8;
    (p.medicines || []).forEach((m) => {
      doc.text(`• ${m.name} - ${m.dosage}${m.frequency ? `, ${m.frequency}` : ''}${m.duration ? `, ${m.duration}` : ''}`, 25, y);
      y += 6;
      if (m.instructions) {
        doc.text(`  ${m.instructions}`, 25, y);
        y += 6;
      }
    });
    y += 4;
    if ((p.labTests || []).length > 0) {
      doc.text('Lab tests: ' + p.labTests.join(', '), 20, y);
      y += 8;
    }
    if (p.notes) {
      doc.text('Notes: ' + p.notes, 20, y);
      y += 8;
    }
    if (p.aiExplanation) {
      y += 4;
      doc.setFontSize(10);
      doc.text('Explanation (for your understanding):', 20, y);
      y += 6;
      const lines = doc.splitTextToSize(p.aiExplanation, 170);
      lines.forEach((line) => {
        doc.text(line, 20, y);
        y += 5;
      });
    }
    doc.save(`prescription-${p._id}.pdf`);
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-800 mb-6">Prescriptions</h1>
      {loading ? <p className="text-slate-500">Loading...</p> : (
        <div className="space-y-4">
          {list.map((p) => (
            <div key={p._id} className="card">
              <div className="flex justify-between items-start flex-wrap gap-2">
                <div>
                  <p className="font-semibold text-slate-800">{p.diagnosis}</p>
                  <p className="text-sm text-slate-500">{new Date(p.createdAt).toLocaleDateString()} — Dr. {p.doctor?.firstName} {p.doctor?.lastName}</p>
                </div>
                <button onClick={() => downloadPDF(p)} className="btn-primary text-sm">Download PDF</button>
              </div>
              <div className="mt-4">
                <p className="text-sm font-medium text-slate-700 mb-1">Medicines</p>
                <ul className="list-disc list-inside text-slate-600 text-sm space-y-0.5">
                  {(p.medicines || []).map((m, i) => (
                    <li key={i}>{m.name} — {m.dosage}{m.frequency ? `, ${m.frequency}` : ''}{m.duration ? `, ${m.duration}` : ''}{m.instructions ? `. ${m.instructions}` : ''}</li>
                  ))}
                </ul>
              </div>
              {p.aiExplanation && (
                <div className="mt-4 p-3 bg-primary-50 rounded-lg border border-primary-100">
                  <p className="text-sm font-medium text-slate-700 mb-1">AI-generated explanation</p>
                  <p className="text-sm text-slate-600 whitespace-pre-wrap">{p.aiExplanation}</p>
                </div>
              )}
            </div>
          ))}
          {list.length === 0 && <p className="text-slate-500">No prescriptions yet.</p>}
        </div>
      )}
    </div>
  );
}

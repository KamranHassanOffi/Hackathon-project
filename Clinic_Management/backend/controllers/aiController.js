import OpenAI from 'openai';

const hasValidOpenAIKey = () => {
  const key = process.env.OPENAI_API_KEY;
  return Boolean(key && key.trim() && !key.includes('your_openai_api_key'));
};

const createOpenAIClient = () => new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export const getAIStatus = async (req, res) => {
  const configured = hasValidOpenAIKey();
  return res.json({
    configured,
    model: 'gpt-4o-mini',
    role: req.user?.role || null,
    message: configured
      ? 'AI is configured on backend.'
      : 'OPENAI_API_KEY missing/invalid in backend/.env. Restart backend after updating.',
  });
};

export const getAIDiagnosisSuggestion = async (req, res) => {
  try {
    if (!hasValidOpenAIKey()) {
      return res.status(503).json({
        message: 'AI service is not configured. Set OPENAI_API_KEY in backend/.env and restart backend.',
        suggestion: 'Configure symptoms and diagnosis manually.',
      });
    }
    const openai = createOpenAIClient();
    const { symptoms, patientAge, patientGender, existingConditions } = req.body;
    const prompt = `You are a medical assistant. Based on the following information, suggest possible diagnoses and recommendations. Do NOT replace a doctor's judgment. Keep response concise and professional.

Symptoms: ${symptoms || 'Not provided'}
Patient age: ${patientAge || 'Not provided'}
Gender: ${patientGender || 'Not provided'}
Existing conditions: ${(existingConditions && existingConditions.join(', ')) || 'None'}

Provide: 1) Possible differential diagnoses (brief), 2) Suggested lab tests if relevant, 3) General recommendations. Format as clear bullet points.`;

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: prompt }],
      max_tokens: 500,
    });

    const suggestion = completion.choices[0]?.message?.content || 'No suggestion generated.';
    res.json({ suggestion });
  } catch (error) {
    console.error('AI diagnosis error:', error);
    res.status(500).json({
      message: error.message || 'AI service error.',
      suggestion: 'Please complete diagnosis manually.',
    });
  }
};

export const getPrescriptionExplanation = async (req, res) => {
  try {
    if (!hasValidOpenAIKey()) {
      return res.json({
        explanation: 'AI explanation is not configured. Set OPENAI_API_KEY in backend/.env and restart backend.',
      });
    }
    const openai = createOpenAIClient();
    const { diagnosis, medicines } = req.body;
    const medList = (medicines || []).map((m) => `${m.name}: ${m.dosage}, ${m.frequency || ''} - ${m.instructions || ''}`).join('\n');
    const prompt = `Explain this prescription in simple, patient-friendly language (2-3 short paragraphs). Do not give medical advice beyond explaining what was prescribed.

Diagnosis: ${diagnosis || 'Not specified'}
Medicines:
${medList}

Write in a reassuring, clear tone.`;

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: prompt }],
      max_tokens: 400,
    });

    const explanation = completion.choices[0]?.message?.content || 'Explanation not available.';
    res.json({ explanation });
  } catch (error) {
    console.error('AI explanation error:', error);
    res.status(500).json({
      explanation: 'We could not generate an AI explanation at this time. Your doctor can explain your prescription.',
    });
  }
};

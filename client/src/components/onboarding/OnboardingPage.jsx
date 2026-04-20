import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import api from '../../utils/api.js';
import { Brain, ChevronRight, ChevronLeft } from 'lucide-react';

const FIELDS = [
  'Software Engineering', 'Finance', 'Marketing', 'Business Strategy',
  'Design', 'Data Science', 'Product Management', 'Law',
  'Consulting', 'Operations',
];

const POSITIONS = [
  'Student', 'Junior', 'Mid-level', 'Senior',
  'Lead / Principal', 'Manager / Director', 'Executive (C-Suite)',
];

const EXPERIENCES = [
  'Less than 1 year', '1–2 years', '3–5 years',
  '6–10 years', '10+ years',
];

const STEP_LABELS = ['Your Field', 'Your Role', 'Experience', 'Diagnostics'];

export default function OnboardingPage() {
  const navigate = useNavigate();
  const { refreshUser } = useAuth();

  const [step, setStep]           = useState(0);
  const [field, setField]         = useState('');
  const [position, setPosition]   = useState('');
  const [experience, setExp]      = useState('');
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers]     = useState({});
  const [loadingQ, setLoadingQ]   = useState(false);
  const [saving, setSaving]       = useState(false);
  const [error, setError]         = useState('');

  // Fetch diagnostic questions when we reach step 3
  useEffect(() => {
    if (step === 3 && questions.length === 0 && field && position) {
      setLoadingQ(true);
      api.get('/onboarding/questions', { params: { field, position } })
        .then(res => setQuestions(res.data.questions || []))
        .catch(() => setQuestions([
          { id: 'q1', question: 'How do you approach a complex problem you have never encountered before?' },
          { id: 'q2', question: 'Describe how you make high-stakes decisions under time pressure with incomplete information.' },
          { id: 'q3', question: 'When have you changed your mind about something important? What drove the change?' },
        ]))
        .finally(() => setLoadingQ(false));
    }
  }, [step]);

  const progress = ((step) / 3) * 100;

  const canAdvance = [
    !!field,
    !!position,
    !!experience,
    !loadingQ && questions.length > 0 && questions.every(q => (answers[q.id] || '').length > 10),
  ][step];

  async function handleComplete() {
    setSaving(true);
    setError('');
    try {
      await api.post('/onboarding/complete', { field, position, experience, diagnosticAnswers: answers });
      await refreshUser();
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to save profile');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div style={{ minHeight:'100vh', background:'var(--bg)', display:'flex', flexDirection:'column', alignItems:'center', padding:'40px 20px' }}>
      {/* Header */}
      <div style={{ display:'flex', alignItems:'center', gap:9, marginBottom:44 }}>
        <div style={{ width:30, height:30, background:'var(--primary)', borderRadius:8, display:'flex', alignItems:'center', justifyContent:'center' }}>
          <Brain size={16} color="white" />
        </div>
        <span style={{ fontFamily:'var(--font-display)', fontSize:16, fontWeight:700 }}>Thinking League</span>
      </div>

      <div style={{ width:'100%', maxWidth:560 }}>
        {/* Progress */}
        <div style={{ display:'flex', justifyContent:'space-between', fontSize:12, marginBottom:8 }}>
          <span style={{ color:'var(--primary)', fontWeight:600 }}>Step {step + 1} of 4</span>
          <span style={{ color:'var(--muted)' }}>{STEP_LABELS[step]}</span>
        </div>
        <div className="progress-bar" style={{ marginBottom:36 }}>
          <div className="progress-fill" style={{ width:`${progress}%` }} />
        </div>

        {/* Step content */}
        <div className="anim-fade-up" key={step}>
          {step === 0 && <StepField value={field} onChange={setField} />}
          {step === 1 && <StepPosition value={position} onChange={setPosition} />}
          {step === 2 && <StepExperience value={experience} onChange={setExp} />}
          {step === 3 && <StepDiagnostic questions={questions} answers={answers} onChange={setAnswers} loading={loadingQ} />}
        </div>

        {/* Error */}
        {error && (
          <div style={{ background:'rgba(220,38,38,0.07)', border:'1px solid rgba(220,38,38,0.2)', borderRadius:10, padding:'10px 14px', marginTop:16, fontSize:13, color:'var(--red)' }}>
            {error}
          </div>
        )}

        {/* Navigation */}
        <div style={{ display:'flex', justifyContent:'space-between', marginTop:32, gap:12 }}>
          {step > 0 ? (
            <button className="btn btn-secondary btn-sm" onClick={() => setStep(s => s - 1)}>
              <ChevronLeft size={14} /> Back
            </button>
          ) : <div />}

          {step < 3 ? (
            <button className="btn btn-primary" disabled={!canAdvance} onClick={() => setStep(s => s + 1)}>
              Continue <ChevronRight size={14} />
            </button>
          ) : (
            <button className="btn btn-primary" disabled={!canAdvance || saving} onClick={handleComplete}>
              {saving ? <><div className="spinner spinner-white" style={{ width:16, height:16 }} /> Saving…</> : 'Start Thinking →'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

// ── Step sub-components ────────────────────────────────────────────────────

function StepField({ value, onChange }) {
  return (
    <>
      <h2 style={{ fontSize:26, fontWeight:700, marginBottom:6 }}>What's your professional field?</h2>
      <p style={{ color:'var(--muted)', marginBottom:24, fontSize:14 }}>Calibrates problem types and difficulty for your sessions.</p>
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:9 }}>
        {FIELDS.map(f => {
          const active = value === f;
          return (
            <button key={f} onClick={() => onChange(f)} style={{
              padding:'13px 16px', borderRadius:12, border:`1.5px solid ${active ? 'var(--primary)' : 'var(--border)'}`,
              background: active ? 'rgba(255,114,76,0.08)' : '#fff',
              color: active ? 'var(--primary)' : 'var(--text)',
              cursor:'pointer', fontSize:13, fontWeight: active ? 600 : 400,
              textAlign:'left', transition:'all 0.15s',
              display:'flex', alignItems:'center', gap:8,
            }}>
              {active && <span style={{ color:'var(--primary)', fontSize:12 }}>✓</span>}
              {f}
            </button>
          );
        })}
      </div>
    </>
  );
}

function StepPosition({ value, onChange }) {
  return (
    <>
      <h2 style={{ fontSize:26, fontWeight:700, marginBottom:6 }}>What's your current position?</h2>
      <p style={{ color:'var(--muted)', marginBottom:24, fontSize:14 }}>Problem difficulty and context adapts to your seniority level.</p>
      <div style={{ display:'flex', flexDirection:'column', gap:9 }}>
        {POSITIONS.map(p => {
          const active = value === p;
          return (
            <button key={p} onClick={() => onChange(p)} style={{
              padding:'14px 18px', borderRadius:12,
              border:`1.5px solid ${active ? 'var(--dark)' : 'var(--border)'}`,
              background: active ? 'var(--dark)' : '#fff',
              color: active ? '#fff' : 'var(--text)',
              cursor:'pointer', fontSize:14, textAlign:'left',
              display:'flex', alignItems:'center', gap:10, transition:'all 0.15s',
            }}>
              {active && <span style={{ fontSize:12 }}>✓</span>}
              {p}
            </button>
          );
        })}
      </div>
    </>
  );
}

function StepExperience({ value, onChange }) {
  return (
    <>
      <h2 style={{ fontSize:26, fontWeight:700, marginBottom:6 }}>Years of experience?</h2>
      <p style={{ color:'var(--muted)', marginBottom:24, fontSize:14 }}>Helps set the right benchmark for your evaluations.</p>
      <div style={{ display:'flex', flexDirection:'column', gap:9 }}>
        {EXPERIENCES.map(e => {
          const active = value === e;
          return (
            <button key={e} onClick={() => onChange(e)} style={{
              padding:'14px 18px', borderRadius:12,
              border:`1.5px solid ${active ? 'var(--dark)' : 'var(--border)'}`,
              background: active ? 'var(--dark)' : '#fff',
              color: active ? '#fff' : 'var(--text)',
              cursor:'pointer', fontSize:14, textAlign:'left',
              display:'flex', alignItems:'center', gap:10, transition:'all 0.15s',
            }}>
              {active && <span style={{ fontSize:12 }}>✓</span>}
              {e}
            </button>
          );
        })}
      </div>
    </>
  );
}

function StepDiagnostic({ questions, answers, onChange, loading }) {
  function update(id, val) {
    onChange(prev => ({ ...prev, [id]: val }));
  }

  return (
    <>
      <h2 style={{ fontSize:26, fontWeight:700, marginBottom:6 }}>Diagnostic questions</h2>
      <p style={{ color:'var(--muted)', marginBottom:24, fontSize:14 }}>
        Calibrate your starting thinking level. Be honest — there are no wrong answers.
      </p>
      {loading ? (
        <div style={{ display:'flex', justifyContent:'center', padding:'40px 0' }}>
          <div className="spinner spinner-lg" />
        </div>
      ) : (
        <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
          {questions.map((q, i) => (
            <div key={q.id} className="card" style={{ padding:'20px 22px' }}>
              <div style={{ fontSize:11, fontWeight:600, color:'var(--muted)', textTransform:'uppercase', letterSpacing:'0.06em', marginBottom:8 }}>
                Question {i + 1}
              </div>
              <p style={{ fontSize:14, fontWeight:500, marginBottom:12, lineHeight:1.55 }}>{q.question}</p>
              <textarea
                className="input-field"
                placeholder="Share your honest thinking…"
                value={answers[q.id] || ''}
                onChange={e => update(q.id, e.target.value)}
                rows={3}
                style={{ resize:'vertical', minHeight:80 }}
              />
              <div style={{ fontSize:11, color:'var(--light)', marginTop:5, textAlign:'right' }}>
                {(answers[q.id] || '').length} chars {(answers[q.id] || '').length < 10 && '(min 10)'}
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../utils/api.js';
import { Brain, Clock, Shield, Eye, Lock, Activity, AlertTriangle, Send, ChevronRight } from 'lucide-react';

export default function SessionPage() {
  const { sessionId } = useParams();
  const navigate      = useNavigate();

  const [session,     setSession]     = useState(null);
  const [loading,     setLoading]     = useState(true);
  const [answer,      setAnswer]      = useState('');
  const [timeLeft,    setTimeLeft]    = useState(null);
  const [submitting,  setSubmitting]  = useState(false);
  const [tabWarnings, setTabWarnings] = useState(0);
  const [pastePrev,   setPastePrev]   = useState(false);
  const [keystrokes,  setKeystrokes]  = useState(0);

  const timerRef = useRef(null);

  // Load session
  useEffect(() => {
    api.get(`/sessions/${sessionId}`)
      .then(res => {
        const s = res.data;
        if (s.status !== 'active') { navigate(`/results/${sessionId}`); return; }
        setSession(s);
        const mins = s.problem?.timeMinutes || (s.sessionType === 'deep' ? 25 : 10);
        setTimeLeft(mins * 60);
      })
      .catch(() => navigate('/dashboard'))
      .finally(() => setLoading(false));
  }, [sessionId, navigate]);

  // Countdown timer
  useEffect(() => {
    if (timeLeft === null) return;
    if (timeLeft <= 0) { doSubmit(true); return; }
    timerRef.current = setInterval(() => {
      setTimeLeft(t => {
        if (t <= 1) { clearInterval(timerRef.current); return 0; }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(timerRef.current);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeLeft !== null]);

  // Tab-switch detection
  useEffect(() => {
    const handler = () => { if (document.hidden) setTabWarnings(w => w + 1); };
    document.addEventListener('visibilitychange', handler);
    return () => document.removeEventListener('visibilitychange', handler);
  }, []);

  const handlePaste = useCallback(e => {
    e.preventDefault();
    setPastePrev(true);
    setTimeout(() => setPastePrev(false), 2500);
  }, []);

  const fmt = s => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

  const wordCount = answer.trim() ? answer.trim().split(/\s+/).length : 0;
  const urgent    = timeLeft !== null && timeLeft < 120;
  const critical  = timeLeft !== null && timeLeft < 30;

  async function doSubmit(auto = false) {
    if (submitting) return;
    if (!auto && wordCount < 20) {
      if (!window.confirm('Your response is under 20 words. Submit anyway?')) return;
    }
    clearInterval(timerRef.current);
    setSubmitting(true);
    try {
      await api.post(`/sessions/${sessionId}/submit`, { answer });
      navigate(`/results/${sessionId}`);
    } catch (err) {
      alert(err.response?.data?.error || err.message || 'Submission failed');
      setSubmitting(false);
    }
  }

  if (loading) return (
    <div style={{ minHeight:'100vh', background:'var(--bg)', display:'flex', alignItems:'center', justifyContent:'center', flexDirection:'column', gap:16 }}>
      <div className="spinner spinner-lg" />
      <p style={{ color:'var(--muted)' }}>Generating your problem…</p>
    </div>
  );
  if (!session) return null;

  return (
    <div style={{ minHeight:'100vh', background:'var(--bg)', display:'flex', flexDirection:'column' }}>

      {/* ── Header ── */}
      <header style={{
        background:'var(--dark)', padding:'11px 26px',
        display:'flex', alignItems:'center', justifyContent:'space-between',
        position:'sticky', top:0, zIndex:100,
        borderBottom:'1px solid rgba(255,255,255,0.06)',
      }}>
        {/* Left — session info */}
        <div style={{ display:'flex', alignItems:'center', gap:9 }}>
          <div style={{ width:28, height:28, background:'var(--primary)', borderRadius:7, display:'flex', alignItems:'center', justifyContent:'center' }}>
            <Brain size={15} color="white" />
          </div>
          <span style={{ fontSize:13, fontWeight:600, color:'#fff', fontFamily:'var(--font-display)' }}>
            {session.sessionType === 'deep' ? 'Deep Thinking Session' : 'Quick Challenge'}
          </span>
          <span className="tag tag-orange" style={{ fontSize:11 }}>{session.profile?.field}</span>
        </div>

        {/* Centre — timer */}
        <div style={{
          display:'flex', alignItems:'center', gap:8,
          background: critical ? 'rgba(220,38,38,0.15)' : urgent ? 'rgba(255,114,76,0.1)' : 'rgba(255,255,255,0.06)',
          border:`1px solid ${critical ? 'rgba(220,38,38,0.4)' : urgent ? 'rgba(255,114,76,0.3)' : 'rgba(255,255,255,0.1)'}`,
          borderRadius:10, padding:'8px 16px',
        }}>
          <Clock size={14} color={critical ? '#ef4444' : urgent ? 'var(--primary)' : 'rgba(255,255,255,0.6)'} />
          <span style={{
            fontSize:20, fontWeight:700, fontVariantNumeric:'tabular-nums', letterSpacing:'0.04em',
            color: critical ? '#ef4444' : urgent ? 'var(--primary)' : '#fff',
          }}>
            {timeLeft !== null ? fmt(timeLeft) : '--:--'}
          </span>
        </div>

        {/* Right — anti-cheat status */}
        <div style={{ display:'flex', gap:8 }}>
          <ACBadge icon={Shield}   label="Secured"                        ok />
          <ACBadge icon={Eye}      label={tabWarnings > 0 ? `${tabWarnings} switch${tabWarnings > 1 ? 'es' : ''}` : 'Monitoring'} ok={tabWarnings === 0} />
          <ACBadge icon={Lock}     label={pastePrev ? 'Paste blocked!' : 'No paste'} ok={!pastePrev} />
          <ACBadge icon={Activity} label={`${keystrokes} keys`}           ok />
        </div>
      </header>

      {/* Paste warning */}
      {pastePrev && (
        <div style={{ background:'#ef4444', color:'#fff', textAlign:'center', padding:'8px', fontSize:13, fontWeight:600 }}>
          <AlertTriangle size={13} style={{ display:'inline', marginRight:6 }} />
          Paste is disabled. Your response must be original work.
        </div>
      )}

      {/* Tab warning */}
      {tabWarnings > 0 && (
        <div style={{ background:'rgba(255,114,76,0.1)', borderBottom:'1px solid rgba(255,114,76,0.2)', color:'var(--primary)', textAlign:'center', padding:'7px', fontSize:12 }}>
          <AlertTriangle size={12} style={{ display:'inline', marginRight:5 }} />
          {tabWarnings} tab switch{tabWarnings > 1 ? 'es' : ''} detected and logged.
        </div>
      )}

      {/* ── Main layout ── */}
      <div style={{ flex:1, display:'flex', maxWidth:1120, margin:'0 auto', width:'100%', padding:'26px 22px', gap:22 }}>

        {/* Problem card */}
        <aside style={{ flex:'0 0 400px' }}>
          <div className="card" style={{ padding:24, position:'sticky', top:72 }}>
            <div style={{ display:'flex', gap:7, flexWrap:'wrap', marginBottom:14 }}>
              <span className="tag tag-orange">{session.problem?.tag}</span>
              <span className={`tag ${session.sessionType === 'deep' ? 'tag-blue' : 'tag-green'}`} style={{ fontSize:11 }}>
                {session.sessionType === 'deep' ? '25 min · Deep' : '10 min · Quick'}
              </span>
            </div>
            <h2 style={{ fontSize:18, fontWeight:700, lineHeight:1.35, marginBottom:14 }}>
              {session.problem?.title}
            </h2>
            <div style={{ background:'var(--bg)', borderRadius:9, padding:'12px 14px', marginBottom:14, borderLeft:'3px solid var(--primary)' }}>
              <p style={{ fontSize:11, fontWeight:600, color:'var(--muted)', marginBottom:5, textTransform:'uppercase', letterSpacing:'0.05em' }}>Scenario</p>
              <p style={{ fontSize:13, lineHeight:1.75 }}>{session.problem?.scenario}</p>
            </div>
            <p style={{ fontSize:11, fontWeight:600, color:'var(--muted)', marginBottom:7, textTransform:'uppercase', letterSpacing:'0.05em' }}>Your Challenge</p>
            <p style={{ fontSize:14, fontWeight:500, lineHeight:1.65, marginBottom:14 }}>{session.problem?.challenge}</p>
            {session.problem?.constraints?.length > 0 && (
              <>
                <p style={{ fontSize:11, fontWeight:600, color:'var(--muted)', marginBottom:8, textTransform:'uppercase', letterSpacing:'0.05em' }}>Constraints</p>
                <div style={{ display:'flex', flexDirection:'column', gap:5 }}>
                  {session.problem.constraints.map((c, i) => (
                    <div key={i} style={{ display:'flex', gap:7, fontSize:12, color:'var(--muted)', lineHeight:1.5 }}>
                      <ChevronRight size={13} color="var(--primary)" style={{ flexShrink:0, marginTop:2 }} />
                      {c}
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </aside>

        {/* Answer area */}
        <div style={{ flex:1, display:'flex', flexDirection:'column', gap:12, minWidth:0 }}>
          <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between' }}>
            <h3 style={{ fontSize:14, fontWeight:600 }}>Your Response</h3>
            <span style={{ fontSize:11, color:'var(--muted)' }}>{wordCount} words</span>
          </div>

          <textarea
            value={answer}
            onChange={e => setAnswer(e.target.value)}
            onPaste={handlePaste}
            onKeyDown={() => setKeystrokes(k => k + 1)}
            placeholder={`Structure your response clearly.\n\nTip: The AI jury rewards reasoning transparency — show HOW you think, not just what you conclude.\n\nConsider: What is the core problem? What are the key trade-offs? What would you prioritise and why?`}
            style={{
              flex:1, minHeight:420, fontSize:14, lineHeight:1.8,
              background:'white', border:'1.5px solid var(--border)',
              borderRadius:13, padding:'18px 20px', resize:'vertical',
              fontFamily:'var(--font-body)', color:'var(--text)',
              transition:'border-color 0.2s', outline:'none',
            }}
            onFocus={e => { e.target.style.borderColor='var(--primary)'; e.target.style.boxShadow='0 0 0 3px rgba(255,114,76,0.1)'; }}
            onBlur={e => { e.target.style.borderColor='var(--border)'; e.target.style.boxShadow='none'; }}
          />

          {wordCount > 0 && wordCount < 60 && (
            <div style={{ background:'rgba(253,191,80,0.1)', border:'1px solid rgba(253,191,80,0.3)', borderRadius:8, padding:'9px 13px', fontSize:13, color:'#92640a' }}>
              💡 The jury rewards depth. Aim for 150–300 words for a strong evaluation.
            </div>
          )}

          <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', gap:16 }}>
            <p style={{ fontSize:12, color:'var(--muted)' }}>
              3 independent AI evaluators · ~20 seconds
            </p>
            <button
              className="btn btn-primary"
              onClick={() => doSubmit(false)}
              disabled={submitting || wordCount < 5}
              style={{ minWidth:180, justifyContent:'center' }}
            >
              {submitting
                ? <><div className="spinner spinner-white" style={{ width:16, height:16 }} /> Evaluating…</>
                : <><Send size={14} /> Submit to AI Jury</>}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function ACBadge({ icon: Icon, label, ok }) {
  return (
    <div style={{
      display:'flex', alignItems:'center', gap:5,
      padding:'5px 10px', borderRadius:7,
      background: !ok ? 'rgba(239,68,68,0.15)' : 'rgba(255,255,255,0.05)',
      border:`1px solid ${!ok ? 'rgba(239,68,68,0.3)' : 'rgba(255,255,255,0.08)'}`,
      fontSize:11, color: !ok ? '#ef4444' : 'rgba(255,255,255,0.4)',
    }}>
      <div style={{ width:5, height:5, borderRadius:'50%', background: !ok ? '#ef4444' : '#22c55e', flexShrink:0 }} />
      <Icon size={11} />
      <span>{label}</span>
    </div>
  );
}

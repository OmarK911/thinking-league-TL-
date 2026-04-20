import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../utils/api.js';
import { Brain, TrendingUp, RotateCcw, Home, ChevronDown, ChevronUp, Lightbulb } from 'lucide-react';

const JUROR_META = {
  logician: { emoji:'⚖️', color:'#4f46e5', bg:'rgba(79,70,229,0.06)',  border:'rgba(79,70,229,0.18)' },
  creative: { emoji:'✨', color:'#16a34a', bg:'rgba(22,163,74,0.06)',  border:'rgba(22,163,74,0.18)' },
  critic:   { emoji:'🔬', color:'#dc2626', bg:'rgba(220,38,38,0.06)',  border:'rgba(220,38,38,0.18)' },
};

export default function ResultsPage() {
  const { sessionId } = useParams();
  const navigate       = useNavigate();

  const [session,       setSession]       = useState(null);
  const [loading,       setLoading]       = useState(true);
  const [phase,         setPhase]         = useState('deliberating'); // deliberating | revealing | complete
  const [revealedKeys,  setRevealedKeys]  = useState([]);
  const [expandedKey,   setExpandedKey]   = useState(null);

  useEffect(() => {
    api.get(`/sessions/${sessionId}`)
      .then(res => {
        const s = res.data;
        setSession(s);
        if (s.status === 'completed') {
          startRevealSequence(s.jurorResults || []);
        } else {
          navigate(`/session/${sessionId}`);
        }
      })
      .catch(() => navigate('/dashboard'))
      .finally(() => setLoading(false));
  }, [sessionId, navigate]);

  function startRevealSequence(jurors) {
    setTimeout(() => setPhase('revealing'), 1800);
    jurors.forEach((j, i) => {
      setTimeout(() => setRevealedKeys(prev => [...prev, j.jurorKey]), 2400 + i * 1100);
    });
    setTimeout(() => setPhase('complete'), 2400 + jurors.length * 1100 + 600);
  }

  if (loading || !session) return (
    <div style={{ minHeight:'100vh', background:'var(--bg)', display:'flex', alignItems:'center', justifyContent:'center', flexDirection:'column', gap:16 }}>
      <div className="spinner spinner-lg" />
      <p style={{ color:'var(--muted)' }}>Loading results…</p>
    </div>
  );

  const { jurorResults = [], scores = {}, summary = {}, problem = {} } = session;

  return (
    <div style={{ minHeight:'100vh', background:'var(--bg)' }}>

      {/* Deliberating fullscreen overlay */}
      {phase === 'deliberating' && (
        <div style={{
          position:'fixed', inset:0, background:'var(--dark)', zIndex:200,
          display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', gap:20,
          animation:'fadeIn 0.3s ease',
        }}>
          <div style={{ display:'flex', gap:14 }}>
            {['⚖️','✨','🔬'].map((e, i) => (
              <div key={i} style={{
                width:60, height:60, borderRadius:'50%',
                background:'rgba(255,255,255,0.07)', border:'1px solid rgba(255,255,255,0.1)',
                display:'flex', alignItems:'center', justifyContent:'center', fontSize:26,
                animation:`pulse-dot ${0.8 + i * 0.25}s ease-in-out infinite alternate`,
              }}>
                {e}
              </div>
            ))}
          </div>
          <h2 style={{ fontSize:26, fontWeight:800, color:'#fff', fontFamily:'var(--font-display)' }}>
            AI Jury Deliberating…
          </h2>
          <p style={{ color:'rgba(255,255,255,0.45)', fontSize:15 }}>
            Three independent evaluators analysing your response
          </p>
          <div style={{ width:200, height:3, background:'rgba(255,255,255,0.1)', borderRadius:3, overflow:'hidden', marginTop:8 }}>
            <div style={{ width:'100%', height:'100%', background:'var(--primary)', borderRadius:3, animation:'progress-bar 1.8s ease forwards' }} />
          </div>
        </div>
      )}

      {/* Header */}
      <header style={{ background:'var(--dark)', padding:'13px 30px', display:'flex', alignItems:'center', justifyContent:'space-between' }}>
        <div style={{ display:'flex', alignItems:'center', gap:10 }}>
          <div style={{ width:28, height:28, background:'var(--primary)', borderRadius:7, display:'flex', alignItems:'center', justifyContent:'center' }}>
            <Brain size={15} color="white" />
          </div>
          <span style={{ fontSize:14, fontWeight:600, color:'#fff', fontFamily:'var(--font-display)' }}>
            AI Jury Verdict
          </span>
        </div>
        <div style={{ display:'flex', gap:10 }}>
          <button className="btn btn-sm" onClick={() => navigate('/dashboard')} style={{ background:'rgba(255,255,255,0.07)', color:'rgba(255,255,255,0.55)', border:'none', borderRadius:8 }}>
            <Home size={13} /> Dashboard
          </button>
          <button className="btn btn-sm" onClick={() => navigate('/progress')} style={{ background:'rgba(255,255,255,0.07)', color:'rgba(255,255,255,0.55)', border:'none', borderRadius:8 }}>
            <TrendingUp size={13} /> Progress
          </button>
        </div>
      </header>

      {/* Content */}
      <div style={{ maxWidth:1040, margin:'0 auto', padding:'30px 22px', display:'grid', gridTemplateColumns:'1fr 310px', gap:22, alignItems:'start' }}>

        {/* Left — juror cards */}
        <div>
          <div style={{ marginBottom:22 }}>
            <p style={{ fontSize:12, color:'var(--muted)', marginBottom:4 }}>Problem evaluated</p>
            <h2 style={{ fontSize:20, fontWeight:700, fontFamily:'var(--font-display)', marginBottom:8 }}>{problem.title}</h2>
            {problem.tag && <span className="tag tag-orange">{problem.tag}</span>}
          </div>

          <div style={{ display:'flex', flexDirection:'column', gap:13, marginBottom:26 }}>
            {jurorResults.map(juror => {
              const key      = juror.jurorKey;
              const meta     = JUROR_META[key] || JUROR_META.logician;
              const revealed = revealedKeys.includes(key) || phase === 'complete';
              const expanded = expandedKey === key;

              return (
                <div
                  key={key}
                  className="card"
                  style={{
                    padding:0, overflow:'hidden',
                    opacity: revealed ? 1 : 0,
                    transform: revealed ? 'translateY(0)' : 'translateY(20px)',
                    transition:'opacity 0.5s ease, transform 0.5s ease',
                    border:`1px solid ${meta.border}`,
                  }}
                >
                  {/* Card header */}
                  <div style={{ padding:'18px 22px', background:meta.bg }}>
                    <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between' }}>
                      <div style={{ display:'flex', alignItems:'center', gap:12 }}>
                        <div style={{ width:44, height:44, borderRadius:12, background:'#fff', border:`1px solid ${meta.border}`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:22, flexShrink:0 }}>
                          {meta.emoji}
                        </div>
                        <div>
                          <div style={{ fontSize:15, fontWeight:700, fontFamily:'var(--font-display)' }}>{juror.name}</div>
                          <div style={{ fontSize:11, color:'var(--muted)' }}>{juror.role}</div>
                        </div>
                      </div>
                      <div style={{ display:'flex', alignItems:'center', gap:14 }}>
                        <div style={{ textAlign:'right' }}>
                          <div style={{ fontSize:32, fontWeight:800, color:meta.color, lineHeight:1, fontFamily:'var(--font-display)' }}>
                            {revealed ? juror.score : '—'}
                          </div>
                          <div style={{ fontSize:10, color:'var(--muted)' }}>/ 100</div>
                        </div>
                        <button
                          onClick={() => setExpandedKey(expanded ? null : key)}
                          style={{ background:'none', border:'none', cursor:'pointer', color:'var(--muted)', padding:4, display:'flex' }}
                        >
                          {expanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                        </button>
                      </div>
                    </div>

                    {revealed && (
                      <>
                        <div style={{ marginTop:14 }}>
                          <div className="score-bar">
                            <div className="score-fill" style={{ width:`${juror.score}%`, background:meta.color }} />
                          </div>
                        </div>
                        <p style={{ marginTop:11, fontSize:14, fontStyle:'italic', lineHeight:1.6, borderLeft:`3px solid ${meta.color}`, paddingLeft:12, color:'var(--text)' }}>
                          "{juror.verdict}"
                        </p>
                      </>
                    )}
                  </div>

                  {/* Expanded detail */}
                  {expanded && revealed && (
                    <div style={{ padding:'18px 22px', borderTop:`1px solid ${meta.border}`, animation:'fadeUp 0.25s ease' }}>
                      <p style={{ fontSize:13, lineHeight:1.75, color:'var(--muted)', marginBottom:16 }}>
                        {juror.feedback}
                      </p>
                      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:14 }}>
                        <div>
                          <p style={{ fontSize:11, fontWeight:600, color:'var(--green)', marginBottom:8, textTransform:'uppercase', letterSpacing:'0.06em' }}>✓ Strengths</p>
                          {(juror.strengths || []).map((s, i) => (
                            <div key={i} style={{ fontSize:13, padding:'5px 0', borderBottom:'1px solid var(--border)', color:'var(--text)' }}>{s}</div>
                          ))}
                        </div>
                        <div>
                          <p style={{ fontSize:11, fontWeight:600, color:'var(--red)', marginBottom:8, textTransform:'uppercase', letterSpacing:'0.06em' }}>✗ Weaknesses</p>
                          {(juror.weaknesses || []).map((w, i) => (
                            <div key={i} style={{ fontSize:13, padding:'5px 0', borderBottom:'1px solid var(--border)', color:'var(--text)' }}>{w}</div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {phase === 'complete' && (
            <div style={{ display:'flex', gap:12, animation:'fadeUp 0.4s ease' }}>
              <button className="btn btn-secondary" style={{ borderRadius:50 }} onClick={() => navigate('/dashboard')}>
                <RotateCcw size={14} /> New Session
              </button>
              <button className="btn btn-primary" style={{ borderRadius:50 }} onClick={() => navigate('/progress')}>
                <TrendingUp size={14} /> View Progress
              </button>
            </div>
          )}
        </div>

        {/* Right — score card + summary */}
        <div style={{ display:'flex', flexDirection:'column', gap:14, position:'sticky', top:72 }}>

          {phase === 'complete' && (
            <>
              {/* Score card */}
              <div className="card" style={{ background:'var(--dark)', border:'none', animation:'fadeUp 0.5s ease' }}>
                <div style={{ textAlign:'center', paddingTop:4, marginBottom:18 }}>
                  <div style={{ fontSize:10, color:'rgba(255,255,255,0.4)', fontWeight:600, letterSpacing:'0.12em', textTransform:'uppercase', marginBottom:8 }}>
                    TL Score
                  </div>
                  <div style={{ fontSize:68, fontWeight:800, color:'var(--primary)', lineHeight:1, fontFamily:'var(--font-display)', animation:'score-reveal 0.6s ease' }}>
                    {scores.tlScore ?? '—'}
                  </div>
                  <div style={{ fontSize:11, color:'rgba(255,255,255,0.4)', marginTop:6 }}>Thinking League Score</div>
                </div>
                <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:9, marginBottom:14 }}>
                  {[['SPTL', scores.sptlScore, 'Specialized', '#4f46e5'], ['GTL', scores.gtlScore, 'General', '#22c55e']].map(([label, val, sub, color]) => (
                    <div key={label} style={{ background:'rgba(255,255,255,0.05)', borderRadius:9, padding:'12px', textAlign:'center' }}>
                      <div style={{ fontSize:9, color:'rgba(255,255,255,0.4)', fontWeight:600, letterSpacing:'0.1em', marginBottom:5 }}>{label}</div>
                      <div style={{ fontSize:24, fontWeight:800, color, fontFamily:'var(--font-display)' }}>{val ?? '—'}</div>
                      <div style={{ fontSize:10, color:'rgba(255,255,255,0.3)', marginTop:2 }}>{sub}</div>
                    </div>
                  ))}
                </div>
                {summary.thinkerArchetype && (
                  <div style={{ background:'rgba(255,114,76,0.1)', border:'1px solid rgba(255,114,76,0.2)', borderRadius:9, padding:'11px 14px', textAlign:'center' }}>
                    <div style={{ fontSize:9, color:'rgba(255,255,255,0.4)', marginBottom:4 }}>YOUR ARCHETYPE</div>
                    <div style={{ fontSize:14, fontWeight:700, color:'var(--primary)', fontFamily:'var(--font-display)' }}>
                      {summary.thinkerArchetype}
                    </div>
                  </div>
                )}
                {session.scoreDecayAt && (
                  <div style={{ marginTop:10, fontSize:10, color:'rgba(255,255,255,0.28)', textAlign:'center' }}>
                    ⏱ Score valid 24h · decays {new Date(session.scoreDecayAt).toLocaleTimeString([], { hour:'2-digit', minute:'2-digit' })}
                  </div>
                )}
              </div>

              {/* Thinking profile */}
              {summary.thinkingProfile && (
                <div className="card" style={{ animation:'fadeUp 0.6s ease' }}>
                  <h3 style={{ fontSize:13, fontWeight:700, marginBottom:10, fontFamily:'var(--font-display)' }}>Thinking Profile</h3>
                  <p style={{ fontSize:13, color:'var(--muted)', lineHeight:1.75, marginBottom:14 }}>{summary.thinkingProfile}</p>
                  {[
                    ['💡', 'Top Strength',  summary.topStrength,        'var(--green)'],
                    ['🔍', 'Key Blind Spot', summary.topWeakness,        'var(--red)'],
                    summary.nextChallengeHint && ['🎯', 'Next Challenge', summary.nextChallengeHint, 'var(--indigo)'],
                  ].filter(Boolean).map(([icon, label, val, color]) => (
                    <div key={label} style={{ background:'var(--bg)', borderRadius:7, padding:'9px 11px', borderLeft:`3px solid ${color}`, marginBottom:8 }}>
                      <div style={{ fontSize:10, color:'var(--muted)', fontWeight:600, marginBottom:2 }}>{icon} {label}</div>
                      <div style={{ fontSize:12, color:'var(--text)', lineHeight:1.55 }}>{val}</div>
                    </div>
                  ))}
                </div>
              )}

              {/* Suggestions */}
              {summary.suggestions?.length > 0 && (
                <div className="card" style={{ animation:'fadeUp 0.7s ease' }}>
                  <h3 style={{ fontSize:13, fontWeight:700, marginBottom:10, fontFamily:'var(--font-display)', display:'flex', alignItems:'center', gap:6 }}>
                    <Lightbulb size={13} color="var(--secondary)" /> Suggestions
                  </h3>
                  {summary.suggestions.map((s, i) => (
                    <div key={i} style={{ display:'flex', gap:9, fontSize:12, color:'var(--muted)', padding:'7px 0', borderBottom: i < summary.suggestions.length - 1 ? '1px solid var(--border)' : 'none', lineHeight:1.6 }}>
                      <span style={{ color:'var(--secondary)', fontWeight:700, flexShrink:0 }}>{i + 1}.</span>
                      {s}
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

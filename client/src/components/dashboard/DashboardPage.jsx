import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import api from '../../utils/api.js';
import Sidebar from '../shared/Sidebar.jsx';
import { Zap, Brain, Award, BarChart2, Flame, TrendingUp, ChevronRight, Clock, Plus } from 'lucide-react';

export default function DashboardPage() {
  const navigate  = useNavigate();
  const { user }  = useAuth();
  const [sessions,  setSessions]  = useState([]);
  const [loadingS,  setLoadingS]  = useState(true);
  const [starting,  setStarting]  = useState(null); // 'quick' | 'deep' | null

  useEffect(() => {
    api.get('/sessions')
      .then(res => setSessions(Array.isArray(res.data) ? res.data : []))
      .catch(() => setSessions([]))
      .finally(() => setLoadingS(false));
  }, []);

  const completed  = sessions.filter(s => s.status === 'completed');
  const latestScore = completed[0]?.scores?.tlScore;
  const avgScore    = completed.length
    ? Math.round(completed.reduce((a, s) => a + (s.scores?.tlScore || 0), 0) / completed.length)
    : null;

  async function startSession(type) {
    setStarting(type);
    try {
      const res = await api.post('/sessions', { sessionType: type });
      navigate(`/session/${res.data.id}`);
    } catch (err) {
      alert(err.response?.data?.error || err.message || 'Failed to create session');
      setStarting(null);
    }
  }

  return (
    <div style={{ minHeight:'100vh', background:'var(--bg)', display:'flex' }}>
      <Sidebar />
      <main style={{ marginLeft:220, flex:1, padding:'36px 32px', minWidth:0 }}>

        {/* Header */}
        <div style={{ marginBottom:32 }}>
          <div style={{ fontSize:12, color:'var(--muted)', marginBottom:5 }}>
            {new Date().toLocaleDateString('en-US', { weekday:'long', month:'long', day:'numeric' })}
          </div>
          <h1 style={{ fontSize:28, fontWeight:800 }}>
            Welcome back, {user?.name?.split(' ')[0]} 👋
          </h1>
          <p style={{ color:'var(--muted)', marginTop:4, fontSize:14 }}>
            Prove how you think. Build your score.
          </p>
        </div>

        {/* Stat cards */}
        <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:14, marginBottom:32 }}>
          {[
            { icon:Award,      label:'TL Score',  value:latestScore ?? '—', sub:'Latest session',        color:'var(--primary)' },
            { icon:BarChart2,  label:'Avg Score', value:avgScore ?? '—',    sub:`${completed.length} sessions`, color:'var(--indigo)' },
            { icon:Flame,      label:'Sessions',  value:completed.length,   sub:'Completed',              color:'var(--secondary)' },
            { icon:TrendingUp, label:'Streak',    value:completed.length > 0 ? `${Math.min(completed.length, 7)}d` : '—', sub:'Keep it up', color:'var(--green)' },
          ].map(({ icon:Icon, label, value, sub, color }) => (
            <div key={label} className="card" style={{ padding:'18px 20px' }}>
              <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:10 }}>
                <div style={{ width:28, height:28, borderRadius:7, background:`${color}18`, display:'flex', alignItems:'center', justifyContent:'center' }}>
                  <Icon size={13} color={color} />
                </div>
                <span style={{ fontSize:11, color:'var(--muted)', fontWeight:500 }}>{label}</span>
              </div>
              <div style={{ fontSize:26, fontWeight:800, color, fontFamily:'var(--font-display)', lineHeight:1 }}>{value}</div>
              <div style={{ fontSize:11, color:'var(--muted)', marginTop:4 }}>{sub}</div>
            </div>
          ))}
        </div>

        {/* Session launchers */}
        <h2 style={{ fontSize:17, fontWeight:700, marginBottom:14 }}>Start a Thinking Session</h2>
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:14, marginBottom:36 }}>

          {/* Quick */}
          <div
            className="card"
            onClick={() => !starting && startSession('quick')}
            style={{
              padding:26, cursor: starting ? 'not-allowed' : 'pointer',
              position:'relative', overflow:'hidden',
              transition:'transform 0.2s, box-shadow 0.2s',
              opacity: starting === 'deep' ? 0.5 : 1,
            }}
            onMouseEnter={e => { if (!starting) { e.currentTarget.style.transform='translateY(-3px)'; e.currentTarget.style.boxShadow='0 12px 36px rgba(255,114,76,0.15)'; }}}
            onMouseLeave={e => { e.currentTarget.style.transform='none'; e.currentTarget.style.boxShadow='var(--shadow)'; }}
          >
            <div style={{ position:'absolute', top:-40, right:-40, width:140, height:140, borderRadius:'50%', background:'rgba(255,114,76,0.06)', pointerEvents:'none' }} />
            <div style={{ width:44, height:44, borderRadius:12, background:'rgba(255,114,76,0.1)', display:'flex', alignItems:'center', justifyContent:'center', marginBottom:14 }}>
              {starting === 'quick' ? <div className="spinner" /> : <Zap size={22} color="var(--primary)" />}
            </div>
            <h3 style={{ fontSize:17, fontWeight:700, marginBottom:5 }}>Quick Challenge</h3>
            <p style={{ fontSize:13, color:'var(--muted)', marginBottom:18, lineHeight:1.65 }}>
              A focused 10-minute problem. Sharp, targeted, evaluated instantly.
            </p>
            <div style={{ display:'flex', gap:8 }}>
              <span className="tag tag-orange" style={{ fontSize:11 }}><Clock size={10} /> 10 min</span>
              <span className="tag tag-blue" style={{ fontSize:11 }}>Focused</span>
            </div>
          </div>

          {/* Deep */}
          <div
            className="card"
            onClick={() => !starting && startSession('deep')}
            style={{
              padding:26, cursor: starting ? 'not-allowed' : 'pointer',
              background:'var(--dark)', border:'none',
              position:'relative', overflow:'hidden',
              transition:'transform 0.2s, box-shadow 0.2s',
              opacity: starting === 'quick' ? 0.5 : 1,
            }}
            onMouseEnter={e => { if (!starting) { e.currentTarget.style.transform='translateY(-3px)'; e.currentTarget.style.boxShadow='0 12px 36px rgba(42,44,65,0.35)'; }}}
            onMouseLeave={e => { e.currentTarget.style.transform='none'; e.currentTarget.style.boxShadow='var(--shadow)'; }}
          >
            <div style={{ position:'absolute', top:-40, right:-40, width:160, height:160, borderRadius:'50%', background:'rgba(253,191,80,0.07)', pointerEvents:'none' }} />
            <div style={{ width:44, height:44, borderRadius:12, background:'rgba(253,191,80,0.15)', display:'flex', alignItems:'center', justifyContent:'center', marginBottom:14 }}>
              {starting === 'deep' ? <div className="spinner" style={{ borderTopColor:'var(--secondary)' }} /> : <Brain size={22} color="var(--secondary)" />}
            </div>
            <h3 style={{ fontSize:17, fontWeight:700, color:'#fff', marginBottom:5 }}>Deep Session</h3>
            <p style={{ fontSize:13, color:'rgba(255,255,255,0.45)', marginBottom:18, lineHeight:1.65 }}>
              Complex 25-minute problem. Multi-layered, fully jury-evaluated.
            </p>
            <div style={{ display:'flex', gap:8 }}>
              <span style={{ background:'rgba(253,191,80,0.15)', color:'var(--secondary)', padding:'3px 10px', borderRadius:50, fontSize:11, fontWeight:500 }}>
                <Clock size={10} style={{ display:'inline', marginRight:3 }} /> 25 min
              </span>
              <span style={{ background:'rgba(255,255,255,0.07)', color:'rgba(255,255,255,0.4)', padding:'3px 10px', borderRadius:50, fontSize:11, fontWeight:500 }}>
                Full jury
              </span>
            </div>
          </div>
        </div>

        {/* Recent sessions */}
        <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:14 }}>
          <h2 style={{ fontSize:17, fontWeight:700 }}>Recent Sessions</h2>
          {completed.length > 0 && (
            <button className="btn btn-secondary btn-sm" style={{ borderRadius:50 }} onClick={() => navigate('/progress')}>
              View all <ChevronRight size={13} />
            </button>
          )}
        </div>

        {loadingS ? (
          <div style={{ display:'flex', justifyContent:'center', padding:40 }}>
            <div className="spinner spinner-lg" />
          </div>
        ) : completed.length === 0 ? (
          <div className="card" style={{ padding:44, textAlign:'center' }}>
            <Brain size={40} color="var(--light)" style={{ marginBottom:14 }} />
            <p style={{ color:'var(--muted)', fontSize:14, marginBottom:20 }}>
              No sessions yet. Start your first challenge above.
            </p>
            <button className="btn btn-primary btn-sm" style={{ borderRadius:50 }} onClick={() => !starting && startSession('quick')} disabled={!!starting}>
              <Plus size={13} /> Quick Start
            </button>
          </div>
        ) : (
          <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
            {completed.slice(0, 5).map(s => (
              <SessionRow key={s.id} session={s} onClick={() => navigate(`/results/${s.id}`)} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

function SessionRow({ session, onClick }) {
  const score = session.scores?.tlScore;
  const color = score >= 80 ? 'var(--green)' : score >= 60 ? 'var(--amber)' : 'var(--primary)';
  const decay = session.scoreDecayAt ? new Date(session.scoreDecayAt) : null;
  const hrsLeft = decay ? Math.max(0, Math.round((decay - Date.now()) / 3_600_000)) : null;

  return (
    <div
      className="card"
      onClick={onClick}
      style={{ padding:'14px 18px', display:'flex', alignItems:'center', gap:14, cursor:'pointer', transition:'border-color 0.15s' }}
      onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--primary)'}
      onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}
    >
      <div style={{ width:44, height:44, borderRadius:10, background:`${color}18`, display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
        <span style={{ fontSize:15, fontWeight:800, color, fontFamily:'var(--font-display)' }}>{score ?? '?'}</span>
      </div>
      <div style={{ flex:1, minWidth:0 }}>
        <div style={{ fontSize:13, fontWeight:600, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap', marginBottom:2 }}>
          {session.problem?.title || 'Thinking Session'}
        </div>
        <div style={{ fontSize:11, color:'var(--muted)' }}>
          {session.problem?.tag} · {new Date(session.createdAt).toLocaleDateString('en-US', { month:'short', day:'numeric' })}
        </div>
      </div>
      <div style={{ display:'flex', alignItems:'center', gap:8, flexShrink:0 }}>
        {hrsLeft !== null && hrsLeft > 0 && (
          <span style={{ fontSize:11, color:'var(--muted)', background:'var(--bg)', padding:'2px 8px', borderRadius:6, border:'1px solid var(--border)' }}>
            Decays in {hrsLeft}h
          </span>
        )}
        <span className={`tag ${session.sessionType === 'deep' ? 'tag-blue' : 'tag-orange'}`} style={{ fontSize:11 }}>
          {session.sessionType === 'deep' ? 'Deep' : 'Quick'}
        </span>
        <ChevronRight size={14} color="var(--light)" />
      </div>
    </div>
  );
}

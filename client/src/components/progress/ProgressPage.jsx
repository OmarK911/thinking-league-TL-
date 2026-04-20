import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import api from '../../utils/api.js';
import {
  AreaChart, Area, LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, ReferenceLine,
} from 'recharts';
import Sidebar from '../shared/Sidebar.jsx';
import { Brain, Award, TrendingUp, Zap, Clock, ArrowLeft } from 'lucide-react';

export default function ProgressPage() {
  const navigate     = useNavigate();
  const { user }     = useAuth();
  const [sessions,   setSessions]  = useState([]);
  const [loading,    setLoading]   = useState(true);

  useEffect(() => {
    api.get('/sessions')
      .then(res => {
        const all = Array.isArray(res.data) ? res.data : [];
        setSessions(all.filter(s => s.status === 'completed').reverse());
      })
      .catch(() => setSessions([]))
      .finally(() => setLoading(false));
  }, []);

  // Chart data — apply score decay simulation
  const chartData = sessions.map((s, i) => {
    const decayMs  = s.scoreDecayAt ? Math.max(0, Date.now() - new Date(s.scoreDecayAt).getTime()) : 0;
    const raw      = s.scores?.tlScore || 0;
    const displayed = decayMs > 0 ? Math.max(0, raw - Math.floor(decayMs / 3_600_000) * 2) : raw;
    return {
      label:   `S${i + 1}`,
      date:    new Date(s.createdAt).toLocaleDateString('en-US', { month:'short', day:'numeric' }),
      tlScore: displayed,
      sptl:    s.scores?.sptlScore || 0,
      gtl:     s.scores?.gtlScore  || 0,
      type:    s.sessionType,
      title:   s.problem?.title,
      id:      s.id,
      decayed: decayMs > 0,
    };
  });

  const best   = sessions.length ? Math.max(...sessions.map(s => s.scores?.tlScore || 0)) : 0;
  const latest = sessions[sessions.length - 1]?.scores?.tlScore || 0;
  const avg    = sessions.length ? Math.round(sessions.reduce((a, s) => a + (s.scores?.tlScore || 0), 0) / sessions.length) : 0;
  const trend  = sessions.length >= 2
    ? (sessions[sessions.length - 1]?.scores?.tlScore || 0) - (sessions[sessions.length - 2]?.scores?.tlScore || 0)
    : 0;

  const CustomTooltip = ({ active, payload }) => {
    if (!active || !payload?.length) return null;
    const d = payload[0]?.payload;
    return (
      <div style={{ background:'var(--dark)', border:'1px solid rgba(255,255,255,0.1)', borderRadius:10, padding:'12px 16px', fontSize:13 }}>
        <p style={{ color:'rgba(255,255,255,0.5)', marginBottom:4 }}>{d?.date} · {d?.label}</p>
        {d?.title && <p style={{ color:'rgba(255,255,255,0.8)', marginBottom:8, fontSize:12 }}>{d.title}</p>}
        <div style={{ display:'flex', gap:14 }}>
          <Score color="var(--primary)" label="TL"   value={d?.tlScore} />
          <Score color="#4f46e5"        label="SPTL" value={d?.sptl} />
          <Score color="#22c55e"        label="GTL"  value={d?.gtl} />
        </div>
        {d?.decayed && <p style={{ color:'rgba(255,114,76,0.7)', fontSize:11, marginTop:6 }}>⚠ Score has decayed</p>}
      </div>
    );
  };

  return (
    <div style={{ minHeight:'100vh', background:'var(--bg)', display:'flex' }}>
      <Sidebar />
      <main style={{ marginLeft:220, flex:1, padding:'36px 32px', minWidth:0 }}>

        {/* Header */}
        <div style={{ display:'flex', alignItems:'center', gap:14, marginBottom:28 }}>
          <button className="btn btn-secondary btn-sm" style={{ borderRadius:50 }} onClick={() => navigate('/dashboard')}>
            <ArrowLeft size={13} /> Back
          </button>
          <div>
            <h1 style={{ fontSize:24, fontWeight:800 }}>Thinking Progress</h1>
            <p style={{ fontSize:12, color:'var(--muted)' }}>{user?.name} · {user?.profile?.field}</p>
          </div>
          <button className="btn btn-primary btn-sm" style={{ marginLeft:'auto', borderRadius:50 }} onClick={() => navigate('/dashboard')}>
            <Zap size={13} /> New Session
          </button>
        </div>

        {loading ? (
          <div style={{ display:'flex', justifyContent:'center', padding:64 }}>
            <div className="spinner spinner-lg" />
          </div>
        ) : sessions.length === 0 ? (
          <div className="card" style={{ padding:56, textAlign:'center' }}>
            <Brain size={44} color="var(--light)" style={{ marginBottom:14 }} />
            <h3 style={{ fontSize:17, fontWeight:700, marginBottom:8 }}>No sessions yet</h3>
            <p style={{ color:'var(--muted)', fontSize:13, marginBottom:22 }}>
              Complete your first session to see your trajectory.
            </p>
            <button className="btn btn-primary btn-sm" style={{ borderRadius:50 }} onClick={() => navigate('/dashboard')}>
              Start First Session
            </button>
          </div>
        ) : (
          <>
            {/* Stats */}
            <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:14, marginBottom:26 }}>
              {[
                { icon:Award,      label:'Best Score', value:best,   color:'var(--secondary)' },
                { icon:TrendingUp, label:'Latest',     value:latest, color:'var(--primary)' },
                { icon:Brain,      label:'Average',    value:avg,    color:'var(--indigo)' },
                {
                  icon:TrendingUp,
                  label:'Trend',
                  value: trend === 0 ? '→' : trend > 0 ? `↑ +${trend}` : `↓ ${trend}`,
                  color: trend > 0 ? 'var(--green)' : trend < 0 ? 'var(--red)' : 'var(--muted)',
                },
              ].map(({ icon:Icon, label, value, color }) => (
                <div key={label} className="card" style={{ padding:'18px 20px' }}>
                  <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:9 }}>
                    <Icon size={13} color={color} />
                    <span style={{ fontSize:11, color:'var(--muted)' }}>{label}</span>
                  </div>
                  <div style={{ fontSize:26, fontWeight:800, color, fontFamily:'var(--font-display)' }}>{value}</div>
                </div>
              ))}
            </div>

            {/* Chart */}
            <div className="card" style={{ padding:26, marginBottom:22 }}>
              <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:20 }}>
                <div>
                  <h2 style={{ fontSize:15, fontWeight:700 }}>Thinking Trajectory</h2>
                  <p style={{ fontSize:11, color:'var(--muted)', marginTop:2 }}>
                    TL score over time — includes 24h decay simulation
                  </p>
                </div>
                <div style={{ display:'flex', gap:14 }}>
                  {[['var(--primary)','TL Score'], ['#4f46e5','SPTL'], ['#22c55e','GTL']].map(([color, label]) => (
                    <div key={label} style={{ display:'flex', alignItems:'center', gap:5, fontSize:12, color:'var(--muted)' }}>
                      <div style={{ width:8, height:8, borderRadius:'50%', background:color }} /> {label}
                    </div>
                  ))}
                </div>
              </div>
              <ResponsiveContainer width="100%" height={260}>
                <AreaChart data={chartData} margin={{ top:8, right:16, left:-12, bottom:0 }}>
                  <defs>
                    <linearGradient id="tlGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%"  stopColor="#ff724c" stopOpacity={0.18} />
                      <stop offset="95%" stopColor="#ff724c" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis dataKey="label" tick={{ fontSize:12, fill:'var(--muted)' }} axisLine={false} tickLine={false} />
                  <YAxis domain={[0, 100]} tick={{ fontSize:12, fill:'var(--muted)' }} axisLine={false} tickLine={false} />
                  <Tooltip content={<CustomTooltip />} />
                  {avg > 0 && (
                    <ReferenceLine
                      y={avg}
                      stroke="var(--light)"
                      strokeDasharray="4 3"
                      label={{ value:`avg ${avg}`, position:'insideRight', fontSize:11, fill:'var(--muted)' }}
                    />
                  )}
                  <Area
                    type="monotone" dataKey="tlScore"
                    stroke="#ff724c" strokeWidth={2.5}
                    fill="url(#tlGrad)"
                    dot={{ fill:'#ff724c', r:4, strokeWidth:0 }}
                    activeDot={{ r:6 }}
                  />
                  <Line type="monotone" dataKey="sptl" stroke="#4f46e5" strokeWidth={1.5} dot={false} strokeDasharray="5 3" />
                  <Line type="monotone" dataKey="gtl"  stroke="#22c55e" strokeWidth={1.5} dot={false} strokeDasharray="5 3" />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            {/* Session list */}
            <h3 style={{ fontSize:15, fontWeight:700, marginBottom:13 }}>Session History</h3>
            <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
              {[...sessions].reverse().map(s => {
                const score     = s.scores?.tlScore;
                const color     = score >= 80 ? 'var(--green)' : score >= 60 ? 'var(--amber)' : 'var(--primary)';
                const decay     = s.scoreDecayAt ? new Date(s.scoreDecayAt) : null;
                const isDecayed = decay ? Date.now() > decay.getTime() : false;
                const hrsLeft   = decay && !isDecayed ? Math.max(0, Math.round((decay - Date.now()) / 3_600_000)) : null;

                return (
                  <div
                    key={s.id}
                    className="card"
                    onClick={() => navigate(`/results/${s.id}`)}
                    style={{ padding:'14px 18px', display:'flex', alignItems:'center', gap:14, cursor:'pointer', transition:'border-color 0.15s' }}
                    onMouseEnter={e => e.currentTarget.style.borderColor='var(--primary)'}
                    onMouseLeave={e => e.currentTarget.style.borderColor='var(--border)'}
                  >
                    <div style={{ width:44, height:44, borderRadius:10, background:`${color}18`, display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
                      <span style={{ fontSize:14, fontWeight:800, color: isDecayed ? 'var(--light)' : color, fontFamily:'var(--font-display)' }}>
                        {isDecayed ? '↓' : (score ?? '?')}
                      </span>
                    </div>
                    <div style={{ flex:1, minWidth:0 }}>
                      <div style={{ fontSize:13, fontWeight:600, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap', marginBottom:2 }}>
                        {s.problem?.title || 'Session'}
                      </div>
                      <div style={{ fontSize:11, color:'var(--muted)' }}>
                        {s.problem?.tag} · {new Date(s.createdAt).toLocaleDateString('en-US', { month:'short', day:'numeric', year:'numeric' })}
                      </div>
                    </div>
                    <div style={{ display:'flex', gap:7, alignItems:'center', flexShrink:0 }}>
                      {s.summary?.thinkerArchetype && (
                        <span className="tag tag-blue" style={{ fontSize:11 }}>{s.summary.thinkerArchetype}</span>
                      )}
                      {hrsLeft !== null && (
                        <span style={{ fontSize:11, color:'var(--muted)', background:'var(--bg)', padding:'2px 8px', borderRadius:6, border:'1px solid var(--border)' }}>
                          <Clock size={10} style={{ display:'inline', marginRight:3 }} />{hrsLeft}h
                        </span>
                      )}
                      {isDecayed && <span className="tag tag-gray" style={{ fontSize:11 }}>Decayed</span>}
                      <span className={`tag ${s.sessionType === 'deep' ? 'tag-blue' : 'tag-orange'}`} style={{ fontSize:11 }}>
                        {s.sessionType === 'deep' ? 'Deep' : 'Quick'}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </main>
    </div>
  );
}

function Score({ color, label, value }) {
  return (
    <div>
      <span style={{ color, fontWeight:700, fontSize:16 }}>{value}</span>
      <span style={{ color:'rgba(255,255,255,0.4)', fontSize:11, marginLeft:2 }}>{label}</span>
    </div>
  );
}

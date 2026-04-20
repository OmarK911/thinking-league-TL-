import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { Brain, Eye, EyeOff } from 'lucide-react';

export default function AuthPage({ mode = 'login' }) {
  const navigate = useNavigate();
  const { login, register } = useAuth();
  const isLogin = mode === 'login';

  const [name,     setName]     = useState('');
  const [email,    setEmail]    = useState('');
  const [password, setPassword] = useState('');
  const [showPw,   setShowPw]   = useState(false);
  const [error,    setError]    = useState('');
  const [loading,  setLoading]  = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    if (!email || !password) { setError('Email and password are required'); return; }
    if (!isLogin && !name)   { setError('Name is required'); return; }
    if (password.length < 6) { setError('Password must be at least 6 characters'); return; }
    setLoading(true);
    try {
      const user = isLogin
        ? await login(email, password)
        : await register(name, email, password);
      navigate(user.onboardingComplete ? '/dashboard' : '/onboarding');
    } catch (err) {
      setError(err.response?.data?.error || err.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex' }}>
      {/* ── Left panel ── */}
      <div style={{
        flex: '0 0 44%',
        background: 'var(--dark)',
        padding: '52px 48px',
        display: 'flex',
        flexDirection: 'column',
        position: 'relative',
        overflow: 'hidden',
      }}>
        {/* Decorative blobs */}
        <div style={{ position:'absolute', width:380, height:380, background:'var(--primary)', borderRadius:'50%', top:-100, right:-100, opacity:0.08, pointerEvents:'none' }} />
        <div style={{ position:'absolute', width:280, height:280, background:'var(--secondary)', borderRadius:'50%', bottom:-80, left:-80, opacity:0.07, pointerEvents:'none' }} />

        {/* Logo */}
        <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:52, position:'relative' }}>
          <div style={{ width:34, height:34, background:'var(--primary)', borderRadius:9, display:'flex', alignItems:'center', justifyContent:'center' }}>
            <Brain size={18} color="white" />
          </div>
          <span style={{ fontFamily:'var(--font-display)', fontSize:18, fontWeight:700, color:'#fff' }}>Thinking League</span>
        </div>

        {/* Copy */}
        <div style={{ position:'relative', flex:1, display:'flex', flexDirection:'column', justifyContent:'center' }}>
          <div style={{
            display:'inline-flex', alignItems:'center', gap:6,
            background:'rgba(255,114,76,0.15)', border:'1px solid rgba(255,114,76,0.3)',
            borderRadius:50, padding:'4px 14px', marginBottom:20, width:'fit-content',
          }}>
            <div style={{ width:5, height:5, background:'var(--primary)', borderRadius:'50%', animation:'pulse-dot 1.5s infinite' }} />
            <span style={{ fontSize:11, color:'var(--primary)', fontWeight:600, letterSpacing:'0.06em', textTransform:'uppercase' }}>
              Merit-Based Evaluation
            </span>
          </div>
          <h1 style={{ fontSize:42, fontWeight:800, color:'#fff', lineHeight:1.1, marginBottom:18 }}>
            Your thinking<br />
            <span style={{ color:'var(--primary)' }}>is your resume.</span>
          </h1>
          <p style={{ fontSize:15, color:'rgba(255,255,255,0.48)', lineHeight:1.75, maxWidth:340 }}>
            Stop sending CVs. Get evaluated on how you actually think. An AI jury of three independent evaluators scores your raw cognitive ability.
          </p>

          <div style={{ marginTop:40, display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
            {[
              ['AI Jury System',    '3 independent evaluators'],
              ['Thinking Score',    'Quantified cognition'],
              ['Domain Adaptive',   'Problems fit your field'],
              ['Score Trajectory',  'Track your improvement'],
            ].map(([title, desc]) => (
              <div key={title} style={{
                background:'rgba(255,255,255,0.05)',
                border:'1px solid rgba(255,255,255,0.08)',
                borderRadius:12, padding:'14px 16px',
              }}>
                <div style={{ fontSize:13, fontWeight:600, color:'#fff', marginBottom:3 }}>{title}</div>
                <div style={{ fontSize:12, color:'rgba(255,255,255,0.38)' }}>{desc}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Right panel ── */}
      <div style={{ flex:1, display:'flex', alignItems:'center', justifyContent:'center', padding:'52px 40px' }}>
        <div style={{ width:'100%', maxWidth:380 }} className="anim-fade-up">
          <h2 style={{ fontSize:28, fontWeight:700, marginBottom:6 }}>
            {isLogin ? 'Welcome back' : 'Create account'}
          </h2>
          <p style={{ color:'var(--muted)', marginBottom:28, fontSize:14 }}>
            {isLogin ? 'Sign in to continue your evaluation journey.' : 'Join and get your thinking evaluated by AI.'}
          </p>

          {error && (
            <div style={{
              background:'rgba(220,38,38,0.07)', border:'1px solid rgba(220,38,38,0.2)',
              borderRadius:10, padding:'10px 14px', marginBottom:18,
              fontSize:13, color:'var(--red)',
            }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display:'flex', flexDirection:'column', gap:16 }}>
            {!isLogin && (
              <div>
                <label style={{ display:'block', fontSize:12, fontWeight:500, color:'var(--muted)', marginBottom:5 }}>
                  Full name
                </label>
                <input
                  className="input-field"
                  type="text"
                  placeholder="Alex Morgan"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  autoComplete="name"
                />
              </div>
            )}
            <div>
              <label style={{ display:'block', fontSize:12, fontWeight:500, color:'var(--muted)', marginBottom:5 }}>
                Email address
              </label>
              <input
                className="input-field"
                type="email"
                placeholder="you@company.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                autoComplete="email"
              />
            </div>
            <div>
              <label style={{ display:'block', fontSize:12, fontWeight:500, color:'var(--muted)', marginBottom:5 }}>
                Password
              </label>
              <div style={{ position:'relative' }}>
                <input
                  className="input-field"
                  type={showPw ? 'text' : 'password'}
                  placeholder="At least 6 characters"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  autoComplete={isLogin ? 'current-password' : 'new-password'}
                  style={{ paddingRight:42 }}
                />
                <button
                  type="button"
                  onClick={() => setShowPw(s => !s)}
                  style={{ position:'absolute', right:12, top:'50%', transform:'translateY(-50%)', background:'none', border:'none', cursor:'pointer', color:'var(--light)', display:'flex' }}
                >
                  {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
            <button type="submit" className="btn btn-primary" style={{ width:'100%', marginTop:4 }} disabled={loading}>
              {loading ? <><div className="spinner spinner-white" style={{ width:16, height:16 }} /> Processing…</> : (isLogin ? 'Sign in →' : 'Get started →')}
            </button>
          </form>

          <p style={{ marginTop:20, textAlign:'center', fontSize:13, color:'var(--muted)' }}>
            {isLogin ? "Don't have an account? " : 'Already have an account? '}
            <Link to={isLogin ? '/signup' : '/login'} style={{ color:'var(--primary)', fontWeight:500, textDecoration:'none' }}>
              {isLogin ? 'Sign up' : 'Sign in'}
            </Link>
          </p>

          <div style={{
            marginTop:24, background:'var(--bg)', border:'1px solid var(--border)',
            borderRadius:10, padding:'11px 14px', fontSize:12, color:'var(--muted)',
          }}>
            <strong style={{ color:'var(--text)' }}>Demo mode:</strong> Use any email and password (6+ chars). Data lives in server memory.
          </div>
        </div>
      </div>
    </div>
  );
}

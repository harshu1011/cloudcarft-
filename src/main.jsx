import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  Bell, BookOpen, ChevronRight, Cloud, Code2, Compass, Cpu, Grid2X2,
  Home, Layers3, Play, Search, Settings, Sparkles, Terminal, Trophy,
  CheckCircle2, Clock3, Lock, Flame, ArrowUpRight, MoreHorizontal,
  ShieldCheck, UsersRound, LogOut, X, KeyRound, Video, ExternalLink
} from 'lucide-react';
import './styles.css';
import './admin.css';
import './videos.css';
import './auth.css';
import './loading.css';
import { isSupabaseConfigured, supabase } from './lib/supabase';

const paths = [
  { id: 'aws', name: 'AWS', subtitle: 'Cloud Practitioner', progress: 64, color: '#ff9900', icon: 'aws', lessons: '18 / 28 lessons', next: 'EC2 pricing models', time: '12 min', accent: '#fff3df' },
  { id: 'azure', name: 'Microsoft Azure', subtitle: 'AZ-900 Fundamentals', progress: 32, color: '#0875d1', icon: 'az', lessons: '7 / 22 lessons', next: 'Identity & access', time: '18 min', accent: '#e6f3ff' },
  { id: 'gcp', name: 'Google Cloud', subtitle: 'Cloud Digital Leader', progress: 10, color: '#4285f4', icon: 'gcp', lessons: '2 / 20 lessons', next: 'The global infrastructure', time: '10 min', accent: '#eef4ff' },
];

const activity = [
  ['Completed', 'AWS: Regions & availability zones', 'Today, 9:42 AM', 'done'],
  ['Scored 9/10', 'Quiz: Cloud economics', 'Yesterday', 'score'],
  ['Lab started', 'Deploy a static site with S3', 'Nov 27', 'lab'],
];

const videoCourses = [
  { id: 'SOTamWNgDKc', provider: 'aws', level: 'Foundations', duration: '13h 26m', title: 'AWS Cloud Practitioner', exam: 'CLF-C01 / CLF-C02', description: 'Cloud concepts, core services, security, pricing, and billing.' },
  { id: 'WZeZZ8_W-M4', provider: 'aws', level: 'AI & ML', duration: '15h+', title: 'AWS AI Practitioner', exam: 'AIF-C01', description: 'Generative AI, Bedrock, SageMaker, data, and responsible AI.' },
  { id: 'NKEFWyqJ5XA', provider: 'azure', level: 'Foundations', duration: '3h', title: 'Azure Fundamentals', exam: 'AZ-900', description: 'Azure core services, governance, pricing, and cloud concepts.' },
  { id: 'hHjmr_YOqnU', provider: 'azure', level: 'AI & ML', duration: '4h+', title: 'Azure AI Fundamentals', exam: 'AI-900', description: 'Machine learning, Azure AI Services, OpenAI, and responsible AI.' },
  { id: 'cbcd6-m8sHg', provider: 'gcp', level: 'Foundations', duration: '6h 30m', title: 'Google Cloud Digital Leader', exam: 'Cloud Digital Leader', description: 'Digital transformation, core services, data, AI, and business value.' },
  { id: 'OlAmyf8_4O4', provider: 'gcp', level: 'Associate', duration: '11h 30m', title: 'Google Cloud Associate Engineer', exam: 'Associate Cloud Engineer', description: 'IAM, billing, compute, GKE, networking, Terraform, and operations.' },
  { id: 'rjjES5IsPdg', provider: 'skills', level: 'Cloud-native', duration: 'Full course', title: 'Docker for Deployments', exam: 'Container fundamentals', description: 'Build, ship, and deploy containerized applications with Docker.' },
  { id: 'kTp5xUtcalw', provider: 'skills', level: 'Cloud-native', duration: 'Hands-on', title: 'Docker & Kubernetes Fundamentals', exam: 'Containers + orchestration', description: 'Docker CLI, Compose, registries, multi-container apps, and Kubernetes.' },
  { id: '_4uQI4ihGVU', provider: 'skills', level: 'Cloud-native', duration: '6h', title: 'Kubernetes in 6 Hours', exam: 'Kubernetes foundations', description: 'Deploy a real microservices app and learn core cluster architecture.' },
  { id: 'Fr9GqFwl6NM', provider: 'skills', level: 'Operations', duration: '2h+', title: 'Kubernetes Administrator', exam: 'CKA preparation', description: 'Cluster operations, workloads, networking, storage, and troubleshooting.' },
  { id: 'sWbUDq4S6Y8', provider: 'skills', level: 'Infrastructure', duration: '6h+', title: 'Linux for Cloud Beginners', exam: 'Linux foundations', description: 'Command line, files, processes, system configuration, and network operations.' },
  { id: 'zN8YNNHcaZc', provider: 'skills', level: 'Networking', duration: '2h', title: 'How the Internet Works', exam: 'Networking foundations', description: 'Switches, routers, WANs, ISPs, and the concepts beneath cloud networking.' },
];

// Kept in .env.local (which is deliberately ignored by Git). These values are
// intended only for local development; production authentication needs a server.
const ADMIN_EMAIL = import.meta.env.VITE_ADMIN_EMAIL;
const ADMIN_PASSWORD = import.meta.env.VITE_ADMIN_PASSWORD;

function ProviderMark({ type, small = false }) {
  return <div className={`provider-mark ${type} ${small ? 'small' : ''}`}>
    {type === 'aws' && <><span>aws</span><i /></>}
    {type === 'az' && <span className="azure-mark">A</span>}
    {type === 'gcp' && <span className="gcp-mark"><b>G</b></span>}
  </div>;
}

function App({ user, onAccountSignOut }) {
  const [active, setActive] = useState('Dashboard');
  const [selectedPath, setSelectedPath] = useState('aws');
  const [toast, setToast] = useState('');
  const [loginOpen, setLoginOpen] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [isAdmin, setIsAdmin] = useState(() => sessionStorage.getItem('cloudcraft-admin') === 'true');
  const [videoFilter, setVideoFilter] = useState('all');
  const [activeVideo, setActiveVideo] = useState(null);
  const displayName = user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'Learner';
  const firstName = displayName.split(' ')[0];
  const initials = displayName.split(' ').map(part => part[0]).join('').slice(0, 2).toUpperCase();
  const current = paths.find(p => p.id === selectedPath);
  const notify = (message) => {
    setToast(message);
    setTimeout(() => setToast(''), 2400);
  };

  const nav = [
    [Home, 'Dashboard'], [Compass, 'Explore'], [BookOpen, 'My learning'],
    [Terminal, 'Labs'], [Trophy, 'Achievements']
  ];

  const signIn = (event) => {
    event.preventDefault();
    if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
      setLoginError('Admin credentials have not been configured yet.');
      return;
    }
    if (email.trim().toLowerCase() !== ADMIN_EMAIL.trim().toLowerCase() || password !== ADMIN_PASSWORD) {
      setLoginError('That email or password is not correct.');
      return;
    }
    sessionStorage.setItem('cloudcraft-admin', 'true');
    setIsAdmin(true); setLoginOpen(false); setLoginError(''); setPassword(''); setActive('Admin');
    notify('Signed in to the admin console.');
  };

  const signOut = () => {
    sessionStorage.removeItem('cloudcraft-admin'); setIsAdmin(false); setActive('Dashboard'); notify('Signed out of the admin console.');
  };

  return <main className="app-shell">
    <aside className="sidebar">
      <div className="brand"><div className="brand-orbit"><span /></div><span>cloudcraft</span></div>
      <nav>{nav.map(([Icon, label]) => <button key={label} onClick={() => setActive(label)} className={`nav-item ${active === label ? 'active' : ''}`}><Icon size={19}/><span>{label}</span></button>)}
      {isAdmin && <><p className="nav-label">MANAGEMENT</p><button onClick={() => setActive('Admin')} className={`nav-item admin-nav ${active === 'Admin' ? 'active' : ''}`}><ShieldCheck size={19}/><span>Admin console</span></button></>}</nav>
      <div className="sidebar-bottom">
        <button className="nav-item" onClick={() => notify('Settings are coming soon.')}><Settings size={19}/><span>Settings</span></button>
        <button className="profile" onClick={() => isAdmin ? setActive('Admin') : setLoginOpen(true)}><div className="avatar">{initials}</div><div><strong>{displayName}</strong><small>{isAdmin ? 'Administrator' : 'Explorer'}</small></div>{isAdmin ? <ShieldCheck size={18}/> : <MoreHorizontal size={18}/>}</button>
        <button className="nav-item signout-nav" onClick={onAccountSignOut}><LogOut size={18}/><span>Sign out</span></button>
      </div>
    </aside>

    <section className="content">
      <header className="topbar">
        <div className="crumb"><span>Learning</span><ChevronRight size={15}/><strong>{active}</strong></div>
        <div className="top-actions">{isAdmin ? <button className="admin-chip" onClick={() => setActive('Admin')}><ShieldCheck size={15}/>Admin</button> : <button className="admin-chip muted" onClick={() => setLoginOpen(true)}><Lock size={14}/>Admin sign in</button>}<button className="icon-button"><Search size={20}/></button><button className="icon-button bell"><Bell size={20}/><i /></button><div className="top-avatar">{initials}</div></div>
      </header>

      {active === 'Admin' && isAdmin ? <AdminConsole notify={notify} signOut={signOut} /> : <div className="page-body">
        <section className="welcome-row">
          <div><p className="eyebrow"><Sparkles size={14}/>YOUR LEARNING SPACE</p><h1>Good morning, {firstName} <span>✦</span></h1><p className="intro">You’re making great progress. Keep building your cloud foundation.</p></div>
          <div className="streak"><div className="flame"><Flame size={21} fill="currentColor" /></div><div><strong>7 day streak</strong><small>Personal best: 14 days</small></div></div>
        </section>

        <section className="overview-grid">
          <div className="continue-card">
            <div className="continue-top"><div><p className="eyebrow orange"><Play size={13} fill="currentColor"/>CONTINUE LEARNING</p><h2>{current.name}</h2><p>{current.subtitle}</p></div><ProviderMark type={current.icon}/></div>
            <div className="lesson-block"><span className="lesson-label">UP NEXT</span><strong>{current.next}</strong><div className="lesson-meta"><Clock3 size={14}/>{current.time} lesson <span>•</span> 3 short videos</div></div>
            <button className="resume" onClick={() => notify(`Opening “${current.next}”…`)}><Play size={16} fill="currentColor"/>Resume lesson <ChevronRight size={17}/></button>
          </div>
          <div className="progress-card">
            <div className="card-title"><div><p className="eyebrow"><Layers3 size={14}/>YOUR PROGRESS</p><h3>Learning momentum</h3></div><button onClick={() => notify('Progress report downloaded.')}><ArrowUpRight size={18}/></button></div>
            <div className="stats"><div><strong>27<span>h</span> 40<span>m</span></strong><small>time invested</small></div><div><strong>41</strong><small>lessons completed</small></div></div>
            <div className="week-bars">{[35, 53, 38, 78, 64, 92, 42].map((h, i) => <div key={i} className="bar-col"><i style={{height: `${h}%`}} className={i === 5 ? 'today-bar' : ''}/><span>{['M','T','W','T','F','S','S'][i]}</span></div>)}</div>
          </div>
        </section>

        <section className="section-heading"><div><p className="eyebrow"><Grid2X2 size={14}/>LEARNING PATHS</p><h2>Build cloud confidence</h2></div><button className="text-button" onClick={() => setActive('Explore')}>Explore all paths <ChevronRight size={17}/></button></section>
        <section className="paths-grid">
          {paths.map((path) => <article key={path.id} className={`path-card ${selectedPath === path.id ? 'selected' : ''}`} onClick={() => setSelectedPath(path.id)}>
            <div className="path-head"><div className="provider-wrap" style={{background:path.accent}}><ProviderMark type={path.icon} small/></div><button className="more" onClick={(e)=>{e.stopPropagation();notify(`${path.name} learning path options`)}}><MoreHorizontal size={19}/></button></div>
            <h3>{path.name}</h3><p>{path.subtitle}</p><div className="path-progress"><div><span>{path.lessons}</span><b>{path.progress}%</b></div><div className="progress-line"><i style={{width:`${path.progress}%`, background:path.color}} /></div></div>
            <button className="path-action" style={{color:path.color}}>{path.progress ? 'Continue path' : 'Start path'} <ChevronRight size={16}/></button>
          </article>)}
        </section>

        <section className="lower-grid">
          <div className="recent-card"><div className="card-title"><div><p className="eyebrow"><Clock3 size={14}/>RECENT ACTIVITY</p><h3>Keep the momentum going</h3></div><button className="text-button" onClick={() => notify('All activity loaded.')}>View all</button></div>
            <div className="activity-list">{activity.map(([tag, text, date, type]) => <div className="activity" key={text}><div className={`activity-icon ${type}`}>{type === 'done' ? <CheckCircle2 size={18}/> : type === 'score' ? <Trophy size={17}/> : <Code2 size={17}/>}</div><div className="activity-main"><strong>{tag}<span> · </span>{text}</strong><small>{date}</small></div><ChevronRight size={18}/></div>)}</div>
          </div>
          <div className="challenge-card"><div className="challenge-art"><div className="grid-sphere"/><Cloud size={31}/></div><div><p className="eyebrow light">WEEKLY CHALLENGE</p><h3>Architect a resilient app</h3><p>Put your multi-cloud skills to the test in this guided scenario.</p></div><button onClick={() => notify('Challenge added to your learning queue.')}>Take the challenge <ChevronRight size={16}/></button></div>
        </section>
        <VideoLibrary filter={videoFilter} setFilter={setVideoFilter} onPlay={setActiveVideo}/>
      </div>}
    </section>
    {loginOpen && <div className="modal-backdrop" onMouseDown={() => setLoginOpen(false)}><form className="login-modal" onSubmit={signIn} onMouseDown={e => e.stopPropagation()}>
      <button type="button" className="modal-close" onClick={() => setLoginOpen(false)}><X size={18}/></button>
      <div className="login-lock"><KeyRound size={21}/></div><p className="eyebrow">PRIVATE ACCESS</p><h2>Admin sign in</h2><p className="login-copy">Use the private credentials stored in your local development settings.</p>
      <label>Email<input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" autoComplete="email" required /></label>
      <label>Password<input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Enter your password" autoComplete="current-password" required /></label>
      {loginError && <p className="login-error">{loginError}</p>}<button className="login-submit" type="submit"><ShieldCheck size={16}/>Secure sign in</button>
    </form></div>}
    {activeVideo && <VideoPlayer course={activeVideo} onClose={() => setActiveVideo(null)} />}
    {toast && <div className="toast"><CheckCircle2 size={18}/>{toast}</div>}
  </main>;
}

function VideoLibrary({ filter, setFilter, onPlay }) {
  const filtered = filter === 'all' ? videoCourses : videoCourses.filter(course => course.provider === filter);
  return <section className="video-library"><div className="video-heading"><div><p className="eyebrow"><Video size={14}/>FREECODECAMP VIDEO LIBRARY</p><h2>Cloud courses and essential skills</h2><p>Provider certifications plus the hands-on foundations behind modern cloud roles.</p></div><a href="https://www.youtube.com/@freecodecamp" target="_blank" rel="noreferrer">Visit channel <ExternalLink size={15}/></a></div>
    <div className="video-filters">{[['all','All topics'],['aws','AWS'],['azure','Azure'],['gcp','Google Cloud'],['skills','Cloud skills']].map(([id, label]) => <button className={filter === id ? 'selected' : ''} key={id} onClick={() => setFilter(id)}>{label}</button>)}</div>
    <div className="video-grid">{filtered.map(course => <article className="video-card" key={course.id}><button className="thumbnail" onClick={() => onPlay(course)}><img src={`https://i.ytimg.com/vi/${course.id}/hqdefault.jpg`} alt=""/><span className={`video-provider ${course.provider}`}>{course.provider === 'gcp' ? 'Google Cloud' : course.provider === 'aws' ? 'AWS' : course.provider === 'azure' ? 'Azure' : 'Cloud skills'}</span><span className="play-circle"><Play size={17} fill="currentColor"/></span><span className="video-duration">{course.duration}</span></button><div className="video-copy"><div><span className="video-level">{course.level}</span><h3>{course.title}</h3></div><span className="video-exam">{course.exam}</span><p>{course.description}</p><button onClick={() => onPlay(course)}>Watch course <ChevronRight size={15}/></button></div></article>)}</div>
  </section>;
}

function VideoPlayer({ course, onClose }) {
  return <div className="modal-backdrop video-backdrop" onMouseDown={onClose}><div className="video-modal" onMouseDown={event => event.stopPropagation()}><button className="modal-close" onClick={onClose}><X size={18}/></button><p className="eyebrow">FREECODECAMP.ORG · {course.exam}</p><h2>{course.title}</h2><div className="youtube-frame"><iframe src={`https://www.youtube-nocookie.com/embed/${course.id}?autoplay=1`} title={course.title} allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen /></div><a href={`https://www.youtube.com/watch?v=${course.id}`} target="_blank" rel="noreferrer">Watch on YouTube <ExternalLink size={15}/></a></div></div>;
}

function AdminConsole({ notify, signOut }) {
  return <div className="page-body admin-page">
    <section className="admin-hero"><div><p className="eyebrow light"><ShieldCheck size={14}/>PRIVATE ADMINISTRATION</p><h1>Control center</h1><p>Manage your learning catalog and review platform activity from one private workspace.</p></div><button onClick={signOut}><LogOut size={16}/>Sign out</button></section>
    <section className="admin-stats"><div><UsersRound size={20}/><strong>128</strong><span>active learners</span></div><div><BookOpen size={20}/><strong>70</strong><span>published lessons</span></div><div><Terminal size={20}/><strong>12</strong><span>hands-on labs</span></div><div><Trophy size={20}/><strong>86%</strong><span>course completion</span></div></section>
    <section className="admin-grid"><div className="admin-card"><div className="card-title"><div><p className="eyebrow"><Layers3 size={14}/>CONTENT STATUS</p><h3>Learning paths</h3></div><button onClick={() => notify('New path creation opened.')}><span>+</span> New path</button></div>{paths.map(path => <div className="admin-row" key={path.id}><ProviderMark type={path.icon} small/><div><strong>{path.name}</strong><small>{path.lessons} · {path.subtitle}</small></div><span className="status published">Published</span><button onClick={() => notify(`${path.name} editor opened.`)}>Manage</button></div>)}</div><div className="admin-card access-card"><Lock size={20}/><p className="eyebrow">ACCESS CONTROL</p><h3>Private by default</h3><p>This console is restricted to a locally configured email and password. Credentials are excluded from Git.</p><button onClick={() => notify('Update VITE_ADMIN_EMAIL and VITE_ADMIN_PASSWORD in .env.local.')}>View setup note <ChevronRight size={16}/></button></div></section>
  </div>
}

function AuthScreen({ connectionError = '' }) {
  const [mode, setMode] = useState('signin');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [token, setToken] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const configured = isSupabaseConfigured;
  const reset = next => { setMode(next); setError(''); setMessage(''); setToken(''); };
  const submit = async event => {
    event.preventDefault(); setError(''); setMessage(''); setLoading(true);
    try {
      if (mode === 'signin') {
        const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
        if (signInError) throw signInError;
      } else if (mode === 'signup') {
        const { error: signUpError } = await supabase.auth.signUp({ email, password, options: { data: { full_name: fullName } } });
        if (signUpError) throw signUpError;
        setMode('otp'); setMessage(`We sent a verification code to ${email}.`);
      } else {
        const { error: verifyError } = await supabase.auth.verifyOtp({ email, token, type: 'signup' });
        if (verifyError) throw verifyError;
        setMessage('Email verified. Signing you in…');
      }
    } catch (authError) { setError(authError.message || 'Something went wrong. Please try again.'); }
    finally { setLoading(false); }
  };
  const resend = async () => {
    setError(''); setLoading(true);
    const { error: resendError } = await supabase.auth.resend({ type: 'signup', email });
    setLoading(false);
    if (resendError) setError(resendError.message); else setMessage(`A new verification code was sent to ${email}.`);
  };
  const heading = mode === 'signin' ? 'Welcome back' : mode === 'signup' ? 'Create your account' : 'Verify your email';
  const subtitle = connectionError || (mode === 'signin' ? 'Sign in to continue your cloud learning journey.' : mode === 'signup' ? 'Start your multi-cloud learning journey for free.' : 'Enter the one-time code from your inbox to complete registration.');
  return <main className="auth-shell"><section className="auth-story"><div className="auth-brand"><div className="auth-orbit"><span/></div>cloudcraft</div><div><h1>Build the cloud skills that move your career forward.</h1><p>One learning space for AWS, Azure, Google Cloud, and the cloud-native tools that bring everything together.</p><div className="auth-points"><div><CheckCircle2 size={15}/>Guided paths</div><div><CheckCircle2 size={15}/>Hands-on labs</div><div><CheckCircle2 size={15}/>Free video courses</div></div></div></section><section className="auth-panel"><form className="auth-card" onSubmit={submit}><p className="eyebrow"><ShieldCheck size={14}/>SECURE LEARNER ACCESS</p><h2>{heading}</h2><p className="auth-subtitle">{subtitle}</p>{!configured ? <div className="setup-note"><strong>Supabase is not connected yet.</strong><br/>Set <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_PUBLISHABLE_KEY</code> in <code>.env.local</code>, then restart the app.</div> : <>{mode === 'signup' && <label>Full name<input value={fullName} onChange={event => setFullName(event.target.value)} placeholder="Your name" required /></label>}{mode !== 'otp' && <><label>Email<input type="email" value={email} onChange={event => setEmail(event.target.value)} placeholder="you@example.com" autoComplete="email" required /></label><label>Password<input type="password" value={password} onChange={event => setPassword(event.target.value)} placeholder="At least 8 characters" minLength="8" autoComplete={mode === 'signin' ? 'current-password' : 'new-password'} required /></label></>}{mode === 'otp' && <label>6-digit verification code<input className="otp-input" inputMode="numeric" pattern="[0-9]{6}" maxLength="6" value={token} onChange={event => setToken(event.target.value.replace(/\D/g, ''))} placeholder="000000" autoComplete="one-time-code" required /></label>}{error && <p className="auth-error">{error}</p>}{message && <p className="auth-notice">{message}</p>}<button className="auth-button" disabled={loading} type="submit">{loading ? 'Please wait…' : mode === 'signin' ? 'Sign in' : mode === 'signup' ? 'Send verification code' : 'Verify & continue'} <ChevronRight size={16}/></button>{mode === 'signin' && <button type="button" className="auth-switch" onClick={() => reset('signup')}>New here? Create an account</button>}{mode === 'signup' && <button type="button" className="auth-switch" onClick={() => reset('signin')}>Already have an account? Sign in</button>}{mode === 'otp' && <><button type="button" className="auth-switch" disabled={loading} onClick={resend}>Resend code</button><button type="button" className="auth-switch" onClick={() => reset('signin')}>Back to sign in</button></>}</>}</form></section></main>;
}

function AuthGate() {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(isSupabaseConfigured);
  const [connectionError, setConnectionError] = useState('');
  useEffect(() => {
    if (!isSupabaseConfigured) return undefined;
    supabase.auth.getSession().then(({ data, error }) => { if (error) setConnectionError(error.message); setSession(data.session); setLoading(false); }).catch(() => { setConnectionError('Unable to reach Supabase. Check the project URL and publishable key.'); setLoading(false); });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => setSession(nextSession));
    return () => listener.subscription.unsubscribe();
  }, []);
  if (loading) return <div className="auth-loading">Loading secure access…</div>;
  if (!session) return <AuthScreen connectionError={connectionError}/>;
  return <App user={session.user} onAccountSignOut={() => supabase.auth.signOut()} />;
}

createRoot(document.getElementById('root')).render(<AuthGate />);

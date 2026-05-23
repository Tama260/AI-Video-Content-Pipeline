import { useState, useEffect } from 'react';
import {
  Play,
  Settings,
  LayoutTemplate,
  Plus,
  CheckCircle2,
  Clock,
  Link2,
  Sparkles,
  Trash2,
  Copy,
  Check,
  Loader2,
  Video,
  Image as ImageIcon,
  Search,
  Film,
} from 'lucide-react';

const mockProjectData = {
  id: '1',
  topic: 'Morning Routines for Productivity',
  audience: 'Entrepreneurs & Creatives',
  contentType: 'Educational',
  date: 'Oct 24, 2023',
  videos: [
    { id: 'v1', title: 'Video 1: The First Hour' },
    { id: 'v2', title: 'Video 2: Habit Stacking' },
    { id: 'v3', title: 'Video 3: Common Mistakes' },
  ],
  content: {
    tiktok: '[HOOK] Stop checking your phone in the morning!\nHere\'s what 7-figure creators do instead.\n\n[INTRO] I\'ve studied the morning routines of 50 successful entrepreneurs, and they all share these 3 weird habits.\n\n[MAIN CONTENT] First, delay caffeine 90 minutes. Prevents afternoon crash. Second, get sunlight within 10 minutes — sets your circadian rhythm. Third, write down just ONE must-do task.\n\n[CTA] Want the full routine? Link in bio!',
    youtube: '[HOOK] If you\'re waking up tired and feeling behind before you even start working — your morning routine is broken.\n\n[INTRO] Welcome back! Today we\'re breaking down the science-backed morning routine that actually improves focus and energy.\n\n[CHAPTER 1: The 90-Minute Rule]\nDelaying caffeine allows adenosine to clear from your brain naturally...\n\n[MAIN CONTENT] The biggest mistake is reaching for the phone. This spikes dopamine and ruins baseline motivation for the rest of the day.\n\n[OUTRO] Subscribe for more productivity breakdowns every week.',
    broll: '• Close-up: Alarm clock showing 6:00 AM, soft morning light\n• Wide shot: Person opening blinds, golden sunlight streaming in\n• B-roll: Pouring water into a glass, drinking it slowly\n• B-roll: Making coffee but leaving it on the counter (delaying)\n• Action shot: Writing in a physical notebook with a pen',
    thumbnail: 'Concept 1: Split screen. Left side — groggy person in bed, red X overlay. Right side — energized person at desk, green check. Bold text: "FIX YOUR MORNING"\n\nConcept 2: Close up of alarm clock but the face reads "DO NOT TOUCH PHONE". High contrast, dramatic lighting.',
    seo: 'Title: The Perfect Morning Routine for Productivity (Science-Backed)\n\nTags: morning routine, productivity, habits, dopamine detox, circadian rhythm, Andrew Huberman\n\nDescription: Learn the 3-step morning routine used by highly productive entrepreneurs. We break down the science of adenosine, dopamine, and circadian rhythms to help you start every day at peak performance.',
    notes: 'Tone: Energetic but authoritative.\nPacing: Fast hooks, slow down for scientific explanations.\nLighting: Bright morning-light aesthetic. Use practical lights in background.\nMusic: Lo-fi beats for intro, silence for key points.',
  },
};

const LOADING_STEPS = [
  'Analyzing topic & audience parameters',
  'Writing Video 1 scripts & concepts',
  'Writing Video 2 scripts & concepts',
  'Writing Video 3 scripts & concepts',
  'Structuring metadata & saving to database',
];

function HighlightedScript({ content }: { content: string }) {
  const parts = content.split(/(\[[A-Z0-9\s:]+\])/g);
  return (
    <div style={{ fontFamily: "'Space Mono', monospace", fontSize: '12px', lineHeight: '1.8', color: '#d1d5db', whiteSpace: 'pre-wrap' }}>
      {parts.map((part, i) => {
        if (/^\[HOOK\]$/.test(part)) return <span key={i} style={{ background: 'rgba(168,85,247,0.2)', color: '#c084fc', borderRadius: '4px', padding: '1px 6px', margin: '0 2px', fontWeight: 700 }}>{part}</span>;
        if (/^\[CTA\]$/.test(part)) return <span key={i} style={{ background: 'rgba(6,182,212,0.2)', color: '#22d3ee', borderRadius: '4px', padding: '1px 6px', margin: '0 2px', fontWeight: 700 }}>{part}</span>;
        if (/^\[INTRO\]$/.test(part)) return <span key={i} style={{ background: 'rgba(99,102,241,0.2)', color: '#a5b4fc', borderRadius: '4px', padding: '1px 6px', margin: '0 2px', fontWeight: 700 }}>{part}</span>;
        if (/^\[MAIN CONTENT\]$/.test(part)) return <span key={i} style={{ background: 'rgba(59,130,246,0.2)', color: '#93c5fd', borderRadius: '4px', padding: '1px 6px', margin: '0 2px', fontWeight: 700 }}>{part}</span>;
        if (/^\[OUTRO\]$/.test(part)) return <span key={i} style={{ background: 'rgba(244,63,94,0.2)', color: '#fda4af', borderRadius: '4px', padding: '1px 6px', margin: '0 2px', fontWeight: 700 }}>{part}</span>;
        if (/^\[CHAPTER/.test(part)) return <span key={i} style={{ background: 'rgba(16,185,129,0.2)', color: '#6ee7b7', borderRadius: '4px', padding: '1px 6px', margin: '0 2px', fontWeight: 700 }}>{part}</span>;
        return <span key={i}>{part}</span>;
      })}
    </div>
  );
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  const handleCopy = () => {
    navigator.clipboard.writeText(text).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <button
      onClick={handleCopy}
      style={{
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        width: '32px', height: '32px', borderRadius: '8px', border: 'none',
        cursor: 'pointer', transition: 'all 0.15s ease',
        background: copied ? 'rgba(16,185,129,0.1)' : 'transparent',
        color: copied ? '#34d399' : '#6b7280',
      }}
      onMouseEnter={e => { if (!copied) { (e.currentTarget as HTMLButtonElement).style.background = 'rgba(255,255,255,0.05)'; (e.currentTarget as HTMLButtonElement).style.color = '#e5e7eb'; } }}
      onMouseLeave={e => { if (!copied) { (e.currentTarget as HTMLButtonElement).style.background = 'transparent'; (e.currentTarget as HTMLButtonElement).style.color = '#6b7280'; } }}
    >
      {copied ? <Check size={15} /> : <Copy size={15} />}
    </button>
  );
}

function SectionCard({ title, icon: Icon, color, content, isScript = false }: {
  title: string; icon: React.ElementType; color: string; content: string; isScript?: boolean;
}) {
  return (
    <div style={{
      display: 'flex', flexDirection: 'column',
      background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.07)',
      borderRadius: '12px', overflow: 'hidden', position: 'relative',
      transition: 'background 0.15s ease',
    }}>
      <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: '3px', background: color }} />
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '14px 18px 14px 20px', borderBottom: '1px solid rgba(255,255,255,0.05)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            width: '30px', height: '30px', borderRadius: '8px',
            background: color + '18', color: color,
          }}>
            <Icon size={15} />
          </div>
          <span style={{ fontSize: '13px', fontWeight: 600, color: '#e5e7eb' }}>{title}</span>
        </div>
        <CopyButton text={content} />
      </div>
      <div style={{ padding: '16px 18px 16px 20px', maxHeight: '220px', overflowY: 'auto' }}
        className="custom-scroll">
        {isScript ? (
          <HighlightedScript content={content} />
        ) : (
          <div style={{ fontFamily: "'Space Mono', monospace", fontSize: '12px', lineHeight: '1.8', color: '#9ca3af', whiteSpace: 'pre-wrap' }}>
            {content}
          </div>
        )}
      </div>
    </div>
  );
}

export function PremiumApp() {
  const [activeView, setActiveView] = useState<'form' | 'results' | 'loading'>('results');
  const [activeVideoTab, setActiveVideoTab] = useState('v1');
  const [loadingStep, setLoadingStep] = useState(0);

  useEffect(() => {
    if (activeView === 'loading') {
      setLoadingStep(0);
      let step = 0;
      const interval = setInterval(() => {
        step++;
        setLoadingStep(step);
        if (step >= LOADING_STEPS.length - 1) {
          clearInterval(interval);
          setTimeout(() => setActiveView('results'), 800);
        }
      }, 1200);
      return () => clearInterval(interval);
    }
  }, [activeView]);

  const sidebarProjects = [
    { id: 'results', label: 'Morning Routines for Productivity', meta: 'Oct 24 · Educational', status: 'completed' as const },
    { id: 'loading', label: 'AI Tools for Freelancers', meta: 'Generating...', status: 'generating' as const },
  ];

  return (
    <div style={{
      width: '100%', height: '100dvh', display: 'flex',
      backgroundColor: '#0a0a0f',
      backgroundImage: 'radial-gradient(ellipse at 50% 0%, rgba(120,40,200,0.13) 0%, transparent 68%)',
      fontFamily: '"Inter", -apple-system, sans-serif',
      color: '#e5e7eb',
      overflow: 'hidden',
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Space+Mono:wght@400;700&display=swap');
        .custom-scroll::-webkit-scrollbar { width: 4px; }
        .custom-scroll::-webkit-scrollbar-track { background: #1a0d3a; }
        .custom-scroll::-webkit-scrollbar-thumb { background: #7c3aed; border-radius: 4px; }
        .sidebar-item { transition: all 0.15s ease; }
        .sidebar-item:hover { background: rgba(124,58,237,0.07) !important; }
        .btn-new:hover { box-shadow: 0 0 22px rgba(124,58,237,0.45) !important; }
        .gen-btn:hover { box-shadow: 0 8px 32px rgba(124,58,237,0.45) !important; transform: scale(1.01); }
        .video-tab:hover { background: rgba(255,255,255,0.05) !important; color: #e5e7eb !important; }
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes glow-pulse { 0%,100% { box-shadow: 0 0 6px rgba(16,185,129,0.3); } 50% { box-shadow: 0 0 14px rgba(16,185,129,0.7); } }
        @keyframes shimmer { 0% { transform: skewX(-20deg) translateX(-200%); } 100% { transform: skewX(-20deg) translateX(400%); } }
        .gen-btn::after { content: ''; position: absolute; top: 0; left: 0; width: 40%; height: 100%; background: linear-gradient(to right, transparent, rgba(255,255,255,0.18), transparent); transform: skewX(-20deg) translateX(-200%); }
        .gen-btn:hover::after { animation: shimmer 1.2s ease infinite; }
      `}</style>

      {/* ── Sidebar ── */}
      <div style={{
        width: '240px', flexShrink: 0, display: 'flex', flexDirection: 'column',
        backgroundColor: '#0d0d14', borderRight: '1px solid rgba(255,255,255,0.06)',
        zIndex: 10,
      }}>
        {/* Logo */}
        <div style={{ height: '60px', display: 'flex', alignItems: 'center', padding: '0 20px', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontWeight: 700, fontSize: '15px', color: '#fff' }}>
            <div style={{
              width: '28px', height: '28px', borderRadius: '7px',
              background: 'linear-gradient(135deg, #a855f7, #7c3aed)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 0 14px rgba(168,85,247,0.3)',
            }}>
              <Play size={13} style={{ color: '#fff', marginLeft: '2px' }} />
            </div>
            VidPipeline
          </div>
        </div>

        {/* New Project */}
        <div style={{ padding: '14px 14px 10px' }}>
          <button
            className="btn-new"
            onClick={() => setActiveView('form')}
            style={{
              width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center',
              gap: '7px', padding: '9px 0', borderRadius: '8px', border: 'none', cursor: 'pointer',
              background: 'linear-gradient(to right, #7c3aed, #6366f1)',
              color: '#fff', fontSize: '13px', fontWeight: 600,
              transition: 'box-shadow 0.2s ease',
            }}
          >
            <Plus size={15} /> New Project
          </button>
        </div>

        {/* Project list label */}
        <div style={{ padding: '8px 20px 6px', fontSize: '10px', fontWeight: 700, color: '#4b5563', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
          Projects
        </div>

        {/* Projects */}
        <div className="custom-scroll" style={{ flex: 1, overflowY: 'auto', padding: '0 8px' }}>
          {sidebarProjects.map(p => (
            <button
              key={p.id}
              className="sidebar-item"
              onClick={() => setActiveView(p.id as 'form' | 'results' | 'loading')}
              style={{
                width: '100%', textAlign: 'left', display: 'flex', flexDirection: 'column',
                padding: '10px 12px', borderRadius: '7px', border: 'none', cursor: 'pointer',
                position: 'relative', marginBottom: '2px',
                background: activeView === p.id ? 'rgba(124,58,237,0.09)' : 'transparent',
                transition: 'background 0.15s ease',
              }}
            >
              {activeView === p.id && (
                <div style={{ position: 'absolute', left: 0, top: '6px', bottom: '6px', width: '2px', background: '#7c3aed', borderRadius: '2px' }} />
              )}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '3px' }}>
                <span style={{ fontSize: '12.5px', fontWeight: 500, color: activeView === p.id ? '#fff' : '#d1d5db', lineHeight: '1.3' }}>
                  {p.label}
                </span>
                <div style={{
                  width: '7px', height: '7px', borderRadius: '50%', flexShrink: 0, marginTop: '3px',
                  background: p.status === 'completed' ? '#10b981' : '#f59e0b',
                  animation: p.status === 'generating' ? 'glow-pulse 2s infinite' : 'glow-pulse 3s infinite',
                }} />
              </div>
              <span style={{ fontSize: '11px', color: '#6b7280' }}>{p.meta}</span>
            </button>
          ))}
        </div>

        {/* Footer */}
        <div style={{ padding: '12px 20px', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
          <button style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#6b7280', fontSize: '13px', fontWeight: 500, background: 'none', border: 'none', cursor: 'pointer' }}>
            <Settings size={15} /> Settings
          </button>
        </div>
      </div>

      {/* ── Main ── */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>

        {/* Top bar */}
        <header style={{
          height: '60px', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '0 32px', borderBottom: '1px solid rgba(255,255,255,0.04)', flexShrink: 0,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <h1 style={{
              fontSize: '16px', fontWeight: 800, letterSpacing: '-0.3px',
              background: 'linear-gradient(to right, #a855f7, #06b6d4)',
              WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
              margin: 0,
            }}>
              AI Video Content Pipeline
            </h1>
            <div style={{ width: '1px', height: '16px', background: 'rgba(255,255,255,0.1)' }} />
            <span style={{ fontSize: '13px', color: '#6b7280', fontWeight: 500 }}>
              1 Topic → 3 Videos + Full Production Package
            </span>
          </div>
          <div style={{
            display: 'flex', alignItems: 'center', gap: '5px',
            padding: '5px 12px', borderRadius: '100px',
            border: '1px solid rgba(168,85,247,0.35)',
            background: 'rgba(168,85,247,0.07)',
            color: '#c084fc', fontSize: '10px', fontWeight: 700,
            letterSpacing: '0.07em', textTransform: 'uppercase',
          }}>
            <Sparkles size={9} />
            Powered by Groq + Llama 3.3 70B
          </div>
        </header>

        {/* Content */}
        <main className="custom-scroll" style={{ flex: 1, overflowY: 'auto', padding: '32px' }}>
          <div style={{ maxWidth: '960px', margin: '0 auto' }}>

            {/* ── FORM VIEW ── */}
            {activeView === 'form' && (
              <div style={{ maxWidth: '600px', margin: '0 auto', paddingTop: '24px' }}>
                <div style={{ marginBottom: '28px', textAlign: 'center' }}>
                  <h2 style={{ fontSize: '26px', fontWeight: 800, color: '#fff', margin: '0 0 8px', letterSpacing: '-0.4px' }}>
                    New Production Run
                  </h2>
                  <p style={{ fontSize: '14px', color: '#6b7280', margin: 0 }}>
                    Enter a topic and we'll generate scripts, b-roll, and metadata for 3 complete videos.
                  </p>
                </div>

                <div style={{
                  padding: '28px', borderRadius: '16px',
                  background: 'rgba(255,255,255,0.025)',
                  border: '1px solid rgba(168,85,247,0.16)',
                  backdropFilter: 'blur(12px)',
                  boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.05)',
                  position: 'relative', overflow: 'hidden',
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '22px' }}>
                    <div style={{ width: '3px', height: '20px', borderRadius: '3px', background: '#a855f7' }} />
                    <h3 style={{ fontSize: '15px', fontWeight: 700, color: '#fff', margin: 0 }}>Content Parameters</h3>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#7a7a9a', marginBottom: '6px' }}>Topic / Subject *</label>
                      <textarea
                        placeholder="e.g. The history of mechanical keyboards and why enthusiasts love them"
                        style={{
                          width: '100%', minHeight: '72px', padding: '10px 14px',
                          background: '#0f0f1a', border: '1px solid rgba(255,255,255,0.08)',
                          borderRadius: '8px', color: '#e5e7eb', fontSize: '13.5px',
                          outline: 'none', resize: 'vertical', fontFamily: 'inherit',
                          boxSizing: 'border-box',
                        }}
                      />
                      <p style={{ fontSize: '11px', color: '#4b5563', marginTop: '4px' }}>Be specific. This drives the entire production.</p>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                      <div>
                        <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#7a7a9a', marginBottom: '6px' }}>Target Audience</label>
                        <input type="text" placeholder="e.g. Tech-savvy millennials"
                          style={{ width: '100%', height: '40px', padding: '0 12px', background: '#0f0f1a', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '8px', color: '#e5e7eb', fontSize: '13px', outline: 'none', fontFamily: 'inherit', boxSizing: 'border-box' }} />
                      </div>
                      <div>
                        <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#7a7a9a', marginBottom: '6px' }}>Output Format</label>
                        <select style={{ width: '100%', height: '40px', padding: '0 12px', background: '#0f0f1a', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '8px', color: '#e5e7eb', fontSize: '13px', outline: 'none', fontFamily: 'inherit', boxSizing: 'border-box', cursor: 'pointer' }}>
                          <option>Both (TikTok &amp; YouTube)</option>
                          <option>TikTok / Reels Only</option>
                          <option>YouTube Only</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#7a7a9a', marginBottom: '6px' }}>Reference Video URL (Optional)</label>
                      <div style={{ position: 'relative' }}>
                        <div style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#4b5563' }}>
                          <Link2 size={15} />
                        </div>
                        <input type="url" placeholder="https://youtube.com/watch?v=..."
                          style={{ width: '100%', height: '40px', paddingLeft: '36px', paddingRight: '12px', background: '#0f0f1a', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '8px', color: '#e5e7eb', fontSize: '13px', outline: 'none', fontFamily: 'inherit', boxSizing: 'border-box' }} />
                      </div>
                      <p style={{ fontSize: '11px', color: '#4b5563', marginTop: '4px' }}>Provide an existing video URL for style/pacing reference.</p>
                    </div>
                  </div>

                  <div style={{ marginTop: '24px' }}>
                    <button
                      className="gen-btn"
                      onClick={() => setActiveView('loading')}
                      style={{
                        width: '100%', position: 'relative', overflow: 'hidden',
                        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
                        padding: '14px 0', borderRadius: '10px', border: 'none', cursor: 'pointer',
                        background: 'linear-gradient(to right, #7c3aed, #6366f1, #0891b2)',
                        color: '#fff', fontSize: '14px', fontWeight: 700,
                        transition: 'all 0.2s ease',
                      }}
                    >
                      <Sparkles size={16} />
                      Generate Production Package
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* ── LOADING VIEW ── */}
            {activeView === 'loading' && (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '60vh', gap: '0' }}>
                <div style={{ position: 'relative', width: '88px', height: '88px', marginBottom: '28px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <div style={{ position: 'absolute', inset: 0, borderRadius: '50%', border: '3px solid rgba(255,255,255,0.05)' }} />
                  <div style={{ position: 'absolute', inset: 0, borderRadius: '50%', border: '3px solid transparent', borderTopColor: '#a855f7', animation: 'spin 1.4s linear infinite' }} />
                  <Sparkles size={28} style={{ color: '#a855f7' }} />
                </div>

                <h2 style={{ fontSize: '22px', fontWeight: 800, color: '#fff', margin: '0 0 6px', letterSpacing: '-0.3px' }}>Generating Production</h2>
                <p style={{ fontSize: '13px', color: '#6b7280', margin: '0 0 28px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Clock size={13} /> Estimated time: ~30 seconds
                </p>

                <div style={{
                  width: '100%', maxWidth: '440px',
                  background: 'rgba(255,255,255,0.025)', border: '1px solid rgba(255,255,255,0.07)',
                  borderRadius: '14px', padding: '24px',
                }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginBottom: '20px' }}>
                    {LOADING_STEPS.map((step, i) => (
                      <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <div style={{ width: '18px', height: '18px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                          {i < loadingStep ? (
                            <CheckCircle2 size={16} style={{ color: '#10b981' }} />
                          ) : i === loadingStep ? (
                            <Loader2 size={16} style={{ color: '#a855f7', animation: 'spin 1s linear infinite' }} />
                          ) : (
                            <div style={{ width: '7px', height: '7px', borderRadius: '50%', background: 'rgba(255,255,255,0.1)' }} />
                          )}
                        </div>
                        <span style={{
                          fontSize: '13px', fontWeight: 500,
                          color: i < loadingStep ? '#9ca3af' : i === loadingStep ? '#fff' : '#4b5563',
                          transition: 'color 0.3s',
                        }}>
                          {step}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div style={{ height: '5px', background: 'rgba(255,255,255,0.05)', borderRadius: '99px', overflow: 'hidden' }}>
                    <div style={{
                      height: '100%', borderRadius: '99px',
                      background: 'linear-gradient(to right, #a855f7, #06b6d4)',
                      width: (loadingStep / (LOADING_STEPS.length - 1) * 100) + '%',
                      transition: 'width 0.6s ease',
                    }} />
                  </div>
                </div>
              </div>
            )}

            {/* ── RESULTS VIEW ── */}
            {activeView === 'results' && (
              <div style={{ display: 'flex', flexDirection: 'column' }}>

                {/* Project header */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px', flexWrap: 'wrap' }}>
                      <h1 style={{ fontSize: '26px', fontWeight: 800, color: '#fff', margin: 0, letterSpacing: '-0.4px' }}>
                        {mockProjectData.topic}
                      </h1>
                      <div style={{
                        display: 'flex', alignItems: 'center', gap: '7px',
                        padding: '4px 10px', borderRadius: '6px',
                        border: '1px solid rgba(16,185,129,0.3)', background: 'rgba(16,185,129,0.12)',
                        color: '#10b981', fontSize: '10px', fontWeight: 700, letterSpacing: '0.07em',
                        animation: 'glow-pulse 3s infinite',
                      }}>
                        <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#10b981' }} />
                        COMPLETED
                      </div>
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                      {[
                        { icon: Search, label: mockProjectData.audience },
                        { icon: LayoutTemplate, label: mockProjectData.contentType },
                        { icon: Clock, label: mockProjectData.date },
                      ].map(({ icon: Icon, label }) => (
                        <span key={label} style={{
                          display: 'flex', alignItems: 'center', gap: '6px',
                          padding: '5px 10px', borderRadius: '7px', fontSize: '12px', fontWeight: 500,
                          color: '#9ca3af', background: 'rgba(255,255,255,0.035)', border: '1px solid rgba(255,255,255,0.06)',
                        }}>
                          <Icon size={12} /> {label}
                        </span>
                      ))}
                    </div>
                  </div>
                  <button style={{
                    display: 'flex', alignItems: 'center', padding: '8px', borderRadius: '8px',
                    border: '1px solid transparent', background: 'transparent', cursor: 'pointer',
                    color: 'rgba(239,68,68,0.6)', transition: 'all 0.15s ease',
                  }}>
                    <Trash2 size={17} />
                  </button>
                </div>

                {/* Video tabs */}
                <div style={{
                  display: 'flex', gap: '4px', padding: '4px',
                  background: 'rgba(255,255,255,0.025)', border: '1px solid rgba(255,255,255,0.06)',
                  borderRadius: '10px', width: 'fit-content', marginBottom: '20px',
                }}>
                  {mockProjectData.videos.map(v => (
                    <button
                      key={v.id}
                      className="video-tab"
                      onClick={() => setActiveVideoTab(v.id)}
                      style={{
                        display: 'flex', alignItems: 'center', gap: '6px',
                        padding: '7px 16px', borderRadius: '7px', border: 'none', cursor: 'pointer',
                        fontSize: '12.5px', fontWeight: 600, transition: 'all 0.15s ease',
                        background: activeVideoTab === v.id ? 'linear-gradient(to right, #7c3aed, #6366f1)' : 'transparent',
                        color: activeVideoTab === v.id ? '#fff' : '#6b7280',
                      }}
                    >
                      <Film size={13} /> {v.title}
                    </button>
                  ))}
                </div>

                {/* Content grid */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                  <SectionCard title="TikTok / Reels Script" icon={Video} color="#ff0050" content={mockProjectData.content.tiktok} isScript />
                  <SectionCard title="YouTube Script" icon={Video} color="#ff4040" content={mockProjectData.content.youtube} isScript />
                  <SectionCard title="Visual B-Roll Direction" icon={ImageIcon} color="#3b82f6" content={mockProjectData.content.broll} />
                  <SectionCard title="Thumbnail Concept" icon={LayoutTemplate} color="#f59e0b" content={mockProjectData.content.thumbnail} />
                  <SectionCard title="SEO Metadata" icon={Search} color="#10b981" content={mockProjectData.content.seo} />
                  <SectionCard title="Production Notes" icon={Settings} color="#8b5cf6" content={mockProjectData.content.notes} />
                </div>

              </div>
            )}

          </div>
        </main>
      </div>
    </div>
  );
}

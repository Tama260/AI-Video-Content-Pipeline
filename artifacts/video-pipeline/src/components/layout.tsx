import { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { useListProjects } from "@workspace/api-client-react";
import { Play, Plus, Settings } from "lucide-react";

export function AppLayout({ children }: { children: ReactNode }) {
  return (
    <div style={{
      width: '100%', height: '100dvh', display: 'flex',
      backgroundColor: '#0a0a0f',
      backgroundImage: 'radial-gradient(ellipse at 50% 0%, rgba(120,40,200,0.13) 0%, transparent 68%)',
      fontFamily: "'Inter', -apple-system, sans-serif",
      color: '#e5e7eb',
      overflow: 'hidden',
    }}>
      <Sidebar />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', minWidth: 0 }}>
        {children}
      </div>
    </div>
  );
}

function Sidebar() {
  const [location] = useLocation();
  const { data: projects, isLoading } = useListProjects();

  return (
    <div style={{
      width: '240px', flexShrink: 0, display: 'flex', flexDirection: 'column',
      backgroundColor: '#0d0d14',
      borderRight: '1px solid rgba(255,255,255,0.06)',
      zIndex: 10, height: '100%',
    }}>
      {/* Logo */}
      <div style={{ height: '60px', display: 'flex', alignItems: 'center', padding: '0 20px', borderBottom: '1px solid rgba(255,255,255,0.05)', flexShrink: 0 }}>
        <Link href="/" style={{ textDecoration: 'none' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontWeight: 700, fontSize: '15px', color: '#fff' }}>
            <div style={{
              width: '28px', height: '28px', borderRadius: '7px',
              background: 'linear-gradient(135deg, #a855f7, #7c3aed)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 0 14px rgba(168,85,247,0.3)',
              flexShrink: 0,
            }}>
              <Play size={13} style={{ color: '#fff', marginLeft: '2px' }} />
            </div>
            VidPipeline
          </div>
        </Link>
      </div>

      {/* New project button */}
      <div style={{ padding: '14px 14px 10px', flexShrink: 0 }}>
        <Link href="/" style={{ textDecoration: 'none' }}>
          <button
            className="vp-new-btn"
            style={{
              width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center',
              gap: '7px', padding: '9px 0', borderRadius: '8px', border: 'none', cursor: 'pointer',
              background: location === '/' ? 'linear-gradient(to right, #6d28d9, #4f46e5)' : 'linear-gradient(to right, #7c3aed, #6366f1)',
              color: '#fff', fontSize: '13px', fontWeight: 600,
            }}
          >
            <Plus size={15} /> New Project
          </button>
        </Link>
      </div>

      {/* Projects label */}
      <div style={{ padding: '6px 20px 4px', fontSize: '10px', fontWeight: 700, color: '#4b5563', textTransform: 'uppercase', letterSpacing: '0.08em', flexShrink: 0 }}>
        Projects
      </div>

      {/* Project list */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '4px 8px' }}>
        {isLoading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '20px' }}>
            <div style={{ width: '18px', height: '18px', borderRadius: '50%', border: '2px solid rgba(255,255,255,0.1)', borderTopColor: '#7c3aed' }} className="vp-spin" />
          </div>
        ) : !projects || projects.length === 0 ? (
          <div style={{ padding: '16px 12px', fontSize: '12px', color: '#4b5563', textAlign: 'center' }}>
            No projects yet. Create your first one!
          </div>
        ) : (
          [...projects].reverse().map((project) => {
            const isActive = location === `/projects/${project._id}`;
            const isGenerating = project.status === 'generating';
            const isFailed = project.status === 'failed';
            const dotColor = isFailed ? '#ef4444' : isGenerating ? '#f59e0b' : '#10b981';
            const dotClass = isFailed ? '' : isGenerating ? 'vp-glow-yellow' : 'vp-glow-green';
            return (
              <Link key={project._id} href={`/projects/${project._id}`} style={{ textDecoration: 'none' }}>
                <button
                  className="vp-sidebar-item"
                  style={{
                    width: '100%', textAlign: 'left', display: 'flex', flexDirection: 'column',
                    padding: '9px 12px', borderRadius: '7px', border: 'none', cursor: 'pointer',
                    position: 'relative', marginBottom: '2px',
                    background: isActive ? 'rgba(124,58,237,0.09)' : 'transparent',
                  }}
                >
                  {isActive && (
                    <div style={{ position: 'absolute', left: 0, top: '6px', bottom: '6px', width: '2px', background: '#7c3aed', borderRadius: '2px' }} />
                  )}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '2px' }}>
                    <span style={{
                      fontSize: '12.5px', fontWeight: 500, lineHeight: '1.35',
                      color: isActive ? '#fff' : '#d1d5db',
                      overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                      maxWidth: '170px', display: 'block',
                    }}>
                      {project.topic}
                    </span>
                    <div className={dotClass} style={{
                      width: '7px', height: '7px', borderRadius: '50%',
                      background: dotColor, flexShrink: 0, marginTop: '4px', marginLeft: '6px',
                    }} />
                  </div>
                  <span style={{ fontSize: '11px', color: '#6b7280' }}>
                    {isGenerating ? 'Generating...' : isFailed ? 'Failed' : new Date(project.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) + ' · ' + project.contentType}
                  </span>
                </button>
              </Link>
            );
          })
        )}
      </div>

      {/* Footer */}
      <div style={{ padding: '12px 16px', borderTop: '1px solid rgba(255,255,255,0.05)', flexShrink: 0 }}>
        <button style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#6b7280', fontSize: '13px', fontWeight: 500, background: 'none', border: 'none', cursor: 'pointer', marginBottom: '10px' }}>
          <Settings size={15} /> Settings
        </button>
        <div style={{ borderTop: '1px solid rgba(255,255,255,0.04)', paddingTop: '10px' }}>
          <p style={{ fontSize: '10px', color: '#4b5563', margin: '0 0 5px', lineHeight: '1.4' }}>
            Built by <span style={{ color: '#9ca3af', fontWeight: 600 }}>Daffa Novendra Aditama</span>
          </p>
          <div style={{ display: 'flex', gap: '10px' }}>
            <a
              href="https://linkedin.com/in/daffanovendraaditama"
              target="_blank"
              rel="noreferrer"
              style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '10px', color: '#6b7280', textDecoration: 'none', fontWeight: 500 }}
              onMouseEnter={e => (e.currentTarget.style.color = '#a855f7')}
              onMouseLeave={e => (e.currentTarget.style.color = '#6b7280')}
            >
              <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/></svg>
              LinkedIn
            </a>
            <a
              href="https://github.com/Tama260"
              target="_blank"
              rel="noreferrer"
              style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '10px', color: '#6b7280', textDecoration: 'none', fontWeight: 500 }}
              onMouseEnter={e => (e.currentTarget.style.color = '#a855f7')}
              onMouseLeave={e => (e.currentTarget.style.color = '#6b7280')}
            >
              <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor"><path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"/></svg>
              GitHub
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

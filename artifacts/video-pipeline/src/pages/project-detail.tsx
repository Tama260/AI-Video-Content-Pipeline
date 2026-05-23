import { useRoute, useLocation } from "wouter";
import { useGetProject, getGetProjectQueryKey, useDeleteProject, getListProjectsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import type { VideoScript } from "@workspace/api-client-react";
import {
  Copy, Check, Trash2, Sparkles, Clock, Search,
  LayoutTemplate, Film, Video, Image as ImageIcon,
  Settings, AlertCircle, CheckCircle2, Loader2,
} from "lucide-react";
import { useState } from "react";

const LOADING_STEPS = [
  "Analyzing topic & audience parameters",
  "Writing Video 1 scripts & concepts",
  "Writing Video 2 scripts & concepts",
  "Writing Video 3 scripts & concepts",
  "Structuring metadata & saving to database",
];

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
      className="vp-copy-btn"
      style={{
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        width: '32px', height: '32px', borderRadius: '8px', border: 'none',
        cursor: 'pointer', flexShrink: 0,
        background: copied ? 'rgba(16,185,129,0.1)' : 'transparent',
        color: copied ? '#34d399' : '#6b7280',
      }}
    >
      {copied ? <Check size={15} /> : <Copy size={15} />}
    </button>
  );
}

function HighlightedScript({ content }: { content: string }) {
  const parts = content.split(/(\[[A-Z0-9\s:/#]+\])/g);
  const tagStyle = (bg: string, color: string): React.CSSProperties => ({
    background: bg, color, borderRadius: '4px', padding: '1px 6px',
    margin: '0 2px', fontWeight: 700, display: 'inline',
  });
  return (
    <div style={{ fontFamily: "'Space Mono', monospace", fontSize: '12px', lineHeight: '1.85', color: '#d1d5db', whiteSpace: 'pre-wrap' }}>
      {parts.map((part, i) => {
        if (/^\[HOOK\]$/.test(part)) return <span key={i} style={tagStyle('rgba(168,85,247,0.2)', '#c084fc')}>{part}</span>;
        if (/^\[CTA\]$/.test(part)) return <span key={i} style={tagStyle('rgba(6,182,212,0.2)', '#22d3ee')}>{part}</span>;
        if (/^\[INTRO\]$/.test(part)) return <span key={i} style={tagStyle('rgba(99,102,241,0.2)', '#a5b4fc')}>{part}</span>;
        if (/^\[MAIN CONTENT\]$/.test(part)) return <span key={i} style={tagStyle('rgba(59,130,246,0.2)', '#93c5fd')}>{part}</span>;
        if (/^\[OUTRO\]$/.test(part)) return <span key={i} style={tagStyle('rgba(244,63,94,0.2)', '#fda4af')}>{part}</span>;
        if (/^\[CHAPTER/.test(part) || /^\[SECTION/.test(part)) return <span key={i} style={tagStyle('rgba(16,185,129,0.2)', '#6ee7b7')}>{part}</span>;
        return <span key={i}>{part}</span>;
      })}
    </div>
  );
}

function SectionCard({
  title, icon: Icon, color, children, copyText,
}: {
  title: string; icon: React.ElementType; color: string;
  children: React.ReactNode; copyText: string;
}) {
  return (
    <div style={{
      display: 'flex', flexDirection: 'column',
      background: 'rgba(255,255,255,0.02)',
      border: '1px solid rgba(255,255,255,0.07)',
      borderRadius: '12px', overflow: 'hidden', position: 'relative',
    }}>
      <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: '3px', background: color }} />
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '13px 16px 13px 18px',
        borderBottom: '1px solid rgba(255,255,255,0.05)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '9px' }}>
          <div style={{
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            width: '28px', height: '28px', borderRadius: '7px',
            background: color + '18', color,
          }}>
            <Icon size={14} />
          </div>
          <span style={{ fontSize: '13px', fontWeight: 600, color: '#e5e7eb' }}>{title}</span>
        </div>
        <CopyButton text={copyText} />
      </div>
      <div style={{ padding: '14px 16px 14px 18px', overflowY: 'auto', maxHeight: '240px' }}>
        {children}
      </div>
    </div>
  );
}

function MonoContent({ content }: { content: string }) {
  return (
    <div style={{ fontFamily: "'Space Mono', monospace", fontSize: '12px', lineHeight: '1.85', color: '#9ca3af', whiteSpace: 'pre-wrap' }}>
      {content}
    </div>
  );
}

function LoadingView() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', flex: 1, padding: '32px' }} className="vp-fade-in">
      <div style={{ position: 'relative', width: '88px', height: '88px', marginBottom: '28px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ position: 'absolute', inset: 0, borderRadius: '50%', border: '3px solid rgba(255,255,255,0.05)' }} />
        <div style={{ position: 'absolute', inset: 0, borderRadius: '50%', border: '3px solid transparent', borderTopColor: '#a855f7' }} className="vp-spin" />
        <Sparkles size={28} style={{ color: '#a855f7' }} className="vp-pulse" />
      </div>
      <h2 style={{ fontSize: '22px', fontWeight: 800, color: '#fff', margin: '0 0 6px', letterSpacing: '-0.3px' }}>
        Generating Production
      </h2>
      <p style={{ fontSize: '13px', color: '#6b7280', margin: '0 0 28px', display: 'flex', alignItems: 'center', gap: '6px' }}>
        <Clock size={13} /> Estimated time: ~30–60 seconds
      </p>
      <div style={{
        width: '100%', maxWidth: '420px',
        background: 'rgba(255,255,255,0.025)',
        border: '1px solid rgba(255,255,255,0.07)',
        borderRadius: '14px', padding: '22px',
      }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginBottom: '18px' }}>
          {LOADING_STEPS.map((step, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{ width: '18px', height: '18px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Loader2 size={16} style={{ color: '#a855f7' }} className="vp-spin-fast" />
              </div>
              <span style={{ fontSize: '13px', fontWeight: 500, color: '#9ca3af' }}>{step}</span>
            </div>
          ))}
        </div>
        <div style={{ height: '4px', background: 'rgba(255,255,255,0.05)', borderRadius: '99px', overflow: 'hidden' }}>
          <div style={{
            height: '100%', borderRadius: '99px',
            background: 'linear-gradient(to right, #a855f7, #06b6d4)',
            width: '35%',
            animation: 'vp-shimmer 1.8s ease infinite',
          }} />
        </div>
      </div>
    </div>
  );
}

function VideoContent({ video, contentType }: { video: VideoScript; contentType: string }) {
  const seoText = [
    video.seoMetadata?.title && `Title: ${video.seoMetadata.title}`,
    video.seoMetadata?.description && `\nDescription: ${video.seoMetadata.description}`,
    video.seoMetadata?.tags?.length && `\nTags: ${video.seoMetadata.tags.join(', ')}`,
    video.seoMetadata?.hashtags?.length && `\nHashtags: ${video.seoMetadata.hashtags.join(' ')}`,
  ].filter(Boolean).join('');

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
      {(contentType === 'tiktok' || contentType === 'both') && (
        <SectionCard title="TikTok / Reels Script" icon={Video} color="#ff0050" copyText={video.tiktokScript}>
          <HighlightedScript content={video.tiktokScript} />
        </SectionCard>
      )}
      {(contentType === 'youtube' || contentType === 'both') && (
        <SectionCard title="YouTube Script" icon={Video} color="#ff4040" copyText={video.youtubeScript}>
          <HighlightedScript content={video.youtubeScript} />
        </SectionCard>
      )}
      {contentType === 'tiktok' && (
        <SectionCard title="Thumbnail Concept" icon={LayoutTemplate} color="#f59e0b" copyText={video.thumbnailConcept}>
          <MonoContent content={video.thumbnailConcept} />
        </SectionCard>
      )}
      {contentType === 'youtube' && (
        <SectionCard title="Thumbnail Concept" icon={LayoutTemplate} color="#f59e0b" copyText={video.thumbnailConcept}>
          <MonoContent content={video.thumbnailConcept} />
        </SectionCard>
      )}
      {contentType === 'both' && (
        <>
          <SectionCard title="Visual B-Roll Direction" icon={ImageIcon} color="#3b82f6" copyText={video.visualPrompts?.join('\n') || ''}>
            <MonoContent content={video.visualPrompts?.map((p, i) => `#${i+1}  ${p}`).join('\n\n') || ''} />
          </SectionCard>
          <SectionCard title="Thumbnail Concept" icon={LayoutTemplate} color="#f59e0b" copyText={video.thumbnailConcept}>
            <MonoContent content={video.thumbnailConcept} />
          </SectionCard>
        </>
      )}
      {(contentType === 'tiktok' || contentType === 'youtube') && (
        <SectionCard title="Visual B-Roll Direction" icon={ImageIcon} color="#3b82f6" copyText={video.visualPrompts?.join('\n') || ''}>
          <MonoContent content={video.visualPrompts?.map((p, i) => `#${i+1}  ${p}`).join('\n\n') || ''} />
        </SectionCard>
      )}
      <SectionCard title="SEO Metadata" icon={Search} color="#10b981" copyText={seoText}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {video.seoMetadata?.title && (
            <div>
              <div style={{ fontSize: '10px', fontWeight: 700, color: '#4b5563', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: '3px' }}>Title</div>
              <div style={{ fontSize: '12.5px', color: '#e5e7eb', fontWeight: 500 }}>{video.seoMetadata.title}</div>
            </div>
          )}
          {video.seoMetadata?.description && (
            <div>
              <div style={{ fontSize: '10px', fontWeight: 700, color: '#4b5563', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: '3px' }}>Description</div>
              <div style={{ fontSize: '12px', color: '#9ca3af', lineHeight: '1.6' }}>{video.seoMetadata.description}</div>
            </div>
          )}
          {video.seoMetadata?.tags?.length && (
            <div>
              <div style={{ fontSize: '10px', fontWeight: 700, color: '#4b5563', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: '5px' }}>Tags</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                {video.seoMetadata.tags.map(t => (
                  <span key={t} style={{ padding: '2px 8px', borderRadius: '5px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.07)', fontSize: '11px', color: '#9ca3af' }}>{t}</span>
                ))}
              </div>
            </div>
          )}
          {video.seoMetadata?.hashtags?.length && (
            <div>
              <div style={{ fontSize: '10px', fontWeight: 700, color: '#4b5563', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: '5px' }}>Hashtags</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                {video.seoMetadata.hashtags.map(h => (
                  <span key={h} style={{ fontSize: '11px', color: '#a855f7', fontFamily: "'Space Mono', monospace" }}>{h}</span>
                ))}
              </div>
            </div>
          )}
        </div>
      </SectionCard>
      <SectionCard title="Production Notes" icon={Settings} color="#8b5cf6" copyText={video.productionNotes}>
        <MonoContent content={video.productionNotes} />
      </SectionCard>
    </div>
  );
}

export default function ProjectDetail() {
  const [, params] = useRoute("/projects/:id");
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const id = params?.id || "";
  const [activeVideoTab, setActiveVideoTab] = useState(0);

  const { data: project, isLoading, isError } = useGetProject(id, {
    query: {
      enabled: !!id,
      queryKey: getGetProjectQueryKey(id),
      refetchInterval: (query) => query.state.data?.status === "generating" ? 3000 : false,
    }
  });

  const deleteProject = useDeleteProject();

  const handleDelete = () => {
    if (confirm("Delete this production package? This cannot be undone.")) {
      deleteProject.mutate({ id }, {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListProjectsQueryKey() });
          setLocation("/");
        }
      });
    }
  };

  if (isLoading) {
    return (
      <>
        <TopBar title="Loading…" />
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ width: '28px', height: '28px', borderRadius: '50%', border: '3px solid rgba(255,255,255,0.08)', borderTopColor: '#a855f7' }} className="vp-spin" />
        </div>
      </>
    );
  }

  if (isError || !project) {
    return (
      <>
        <TopBar title="Project not found" />
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '16px', padding: '32px', textAlign: 'center' }}>
          <AlertCircle size={40} style={{ color: '#ef4444' }} />
          <h2 style={{ fontSize: '20px', fontWeight: 700, color: '#fff', margin: 0 }}>Project not found</h2>
          <p style={{ fontSize: '14px', color: '#6b7280', margin: 0 }}>This project may have been deleted or doesn't exist.</p>
          <button onClick={() => setLocation("/")} style={{ padding: '9px 20px', borderRadius: '8px', background: '#7c3aed', color: '#fff', border: 'none', cursor: 'pointer', fontSize: '13px', fontWeight: 600 }}>
            Go Home
          </button>
        </div>
      </>
    );
  }

  const isGenerating = project.status === "generating";
  const isFailed = project.status === "failed";
  const isCompleted = project.status === "completed";

  return (
    <>
      {/* Top bar */}
      <header style={{
        height: '60px', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '0 32px', borderBottom: '1px solid rgba(255,255,255,0.04)', flexShrink: 0,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', minWidth: 0 }}>
          <h1 style={{
            fontSize: '16px', fontWeight: 800, letterSpacing: '-0.3px', margin: 0,
            background: 'linear-gradient(to right, #a855f7, #06b6d4)',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
            overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '480px',
          }}>
            AI Video Content Pipeline
          </h1>
          <div style={{ width: '1px', height: '16px', background: 'rgba(255,255,255,0.1)', flexShrink: 0 }} />
          <span style={{ fontSize: '13px', color: '#6b7280', fontWeight: 500, whiteSpace: 'nowrap' }}>
            1 Topic → 3 Videos + Full Production Package
          </span>
        </div>
        <div style={{
          display: 'flex', alignItems: 'center', gap: '5px', flexShrink: 0,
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

      {/* Main scrollable area */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '28px 32px' }} className="vp-fade-in">
        <div style={{ maxWidth: '1060px', margin: '0 auto' }}>

          {/* Project header */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '22px' }}>
            <div style={{ minWidth: 0, flex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px', flexWrap: 'wrap' }}>
                <h2 style={{ fontSize: '24px', fontWeight: 800, color: '#fff', margin: 0, letterSpacing: '-0.4px' }}>
                  {project.topic}
                </h2>
                {isCompleted && (
                  <div style={{
                    display: 'flex', alignItems: 'center', gap: '7px',
                    padding: '4px 10px', borderRadius: '6px',
                    border: '1px solid rgba(16,185,129,0.3)', background: 'rgba(16,185,129,0.12)',
                    color: '#10b981', fontSize: '10px', fontWeight: 700, letterSpacing: '0.07em',
                  }} className="vp-glow-green">
                    <CheckCircle2 size={11} /> COMPLETED
                  </div>
                )}
                {isGenerating && (
                  <div style={{
                    display: 'flex', alignItems: 'center', gap: '7px',
                    padding: '4px 10px', borderRadius: '6px',
                    border: '1px solid rgba(245,158,11,0.3)', background: 'rgba(245,158,11,0.1)',
                    color: '#f59e0b', fontSize: '10px', fontWeight: 700, letterSpacing: '0.07em',
                  }}>
                    <Loader2 size={11} className="vp-spin-fast" /> GENERATING
                  </div>
                )}
                {isFailed && (
                  <div style={{
                    display: 'flex', alignItems: 'center', gap: '7px',
                    padding: '4px 10px', borderRadius: '6px',
                    border: '1px solid rgba(239,68,68,0.3)', background: 'rgba(239,68,68,0.1)',
                    color: '#f87171', fontSize: '10px', fontWeight: 700, letterSpacing: '0.07em',
                  }}>
                    <AlertCircle size={11} /> FAILED
                  </div>
                )}
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                {[
                  { icon: Search, label: project.targetAudience },
                  { icon: LayoutTemplate, label: project.contentType },
                  { icon: Film, label: new Date(project.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) },
                ].map(({ icon: Icon, label }) => (
                  <span key={label} style={{
                    display: 'flex', alignItems: 'center', gap: '6px',
                    padding: '4px 10px', borderRadius: '7px', fontSize: '12px', fontWeight: 500,
                    color: '#9ca3af', background: 'rgba(255,255,255,0.035)', border: '1px solid rgba(255,255,255,0.06)',
                  }}>
                    <Icon size={12} /> {label}
                  </span>
                ))}
              </div>
            </div>
            <button
              onClick={handleDelete}
              className="vp-delete-btn"
              style={{
                display: 'flex', alignItems: 'center', padding: '8px', marginLeft: '16px',
                borderRadius: '8px', border: '1px solid transparent', background: 'transparent',
                cursor: 'pointer', color: 'rgba(239,68,68,0.55)', flexShrink: 0,
              }}
            >
              <Trash2 size={17} />
            </button>
          </div>

          {/* Generating state */}
          {isGenerating && <LoadingView />}

          {/* Failed state */}
          {isFailed && (
            <div style={{
              padding: '18px 20px', borderRadius: '12px', marginBottom: '24px',
              background: 'rgba(239,68,68,0.07)', border: '1px solid rgba(239,68,68,0.2)',
              display: 'flex', gap: '12px', alignItems: 'flex-start',
            }}>
              <AlertCircle size={18} style={{ color: '#f87171', flexShrink: 0, marginTop: '1px' }} />
              <div>
                <div style={{ fontWeight: 700, color: '#f87171', fontSize: '14px', marginBottom: '4px' }}>Generation Failed</div>
                <div style={{ fontSize: '13px', color: '#9ca3af' }}>
                  {project.errorMessage || "An unexpected error occurred. Please try creating a new project."}
                </div>
              </div>
            </div>
          )}

          {/* Completed state with video tabs */}
          {isCompleted && project.videos && project.videos.length > 0 && (
            <>
              {/* Video tabs */}
              <div style={{
                display: 'flex', gap: '4px', padding: '4px',
                background: 'rgba(255,255,255,0.025)', border: '1px solid rgba(255,255,255,0.06)',
                borderRadius: '10px', width: 'fit-content', marginBottom: '20px',
              }}>
                {project.videos.map((v, idx) => (
                  <button
                    key={v.videoNumber}
                    onClick={() => setActiveVideoTab(idx)}
                    className="vp-video-tab"
                    style={{
                      display: 'flex', alignItems: 'center', gap: '6px',
                      padding: '7px 16px', borderRadius: '7px', border: 'none', cursor: 'pointer',
                      fontSize: '12.5px', fontWeight: 600,
                      background: activeVideoTab === idx ? 'linear-gradient(to right, #7c3aed, #6366f1)' : 'transparent',
                      color: activeVideoTab === idx ? '#fff' : '#6b7280',
                    }}
                  >
                    <Film size={13} />
                    Video {v.videoNumber}{v.title ? `: ${v.title}` : ''}
                  </button>
                ))}
              </div>

              {/* Content for active video */}
              {project.videos[activeVideoTab] && (
                <VideoContent
                  video={project.videos[activeVideoTab]}
                  contentType={project.contentType}
                />
              )}
            </>
          )}
        </div>
      </div>
    </>
  );
}

function TopBar({ title }: { title: string }) {
  return (
    <header style={{
      height: '60px', display: 'flex', alignItems: 'center',
      padding: '0 32px', borderBottom: '1px solid rgba(255,255,255,0.04)', flexShrink: 0,
    }}>
      <span style={{ fontSize: '16px', fontWeight: 700, color: '#e5e7eb' }}>{title}</span>
    </header>
  );
}

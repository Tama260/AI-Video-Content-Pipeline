import { useState } from "react";
import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useCreateProject, getListProjectsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Sparkles, Link2 } from "lucide-react";

const projectSchema = z.object({
  topic: z.string().min(3, "Topic must be at least 3 characters").max(200),
  targetAudience: z.string().min(3, "Target audience must be at least 3 characters").max(100),
  contentType: z.enum(["tiktok", "youtube", "both"]),
  referenceVideo: z.string().url("Must be a valid URL").optional().or(z.literal("")),
});

type ProjectFormValues = z.infer<typeof projectSchema>;

const S = {
  label: { display: 'block', fontSize: '12px', fontWeight: 600, color: '#7a7a9a', marginBottom: '6px' } as React.CSSProperties,
  input: {
    width: '100%', height: '40px', padding: '0 12px',
    background: '#0f0f1a', border: '1px solid rgba(255,255,255,0.08)',
    borderRadius: '8px', color: '#e5e7eb', fontSize: '13.5px',
    fontFamily: "'Inter', sans-serif", boxSizing: 'border-box' as const,
  } as React.CSSProperties,
  select: {
    width: '100%', height: '40px', padding: '0 12px',
    background: '#0f0f1a', border: '1px solid rgba(255,255,255,0.08)',
    borderRadius: '8px', color: '#e5e7eb', fontSize: '13.5px',
    fontFamily: "'Inter', sans-serif", boxSizing: 'border-box' as const,
    cursor: 'pointer', appearance: 'none' as const,
  } as React.CSSProperties,
  error: { fontSize: '11px', color: '#f87171', marginTop: '4px' } as React.CSSProperties,
  hint: { fontSize: '11px', color: '#4b5563', marginTop: '4px' } as React.CSSProperties,
};

export default function Home() {
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const createProject = useCreateProject();

  const { register, handleSubmit, formState: { errors }, setValue, watch } = useForm<ProjectFormValues>({
    resolver: zodResolver(projectSchema),
    defaultValues: { topic: '', targetAudience: '', contentType: 'both', referenceVideo: '' },
  });

  const onSubmit = (data: ProjectFormValues) => {
    createProject.mutate({
      data: {
        topic: data.topic,
        targetAudience: data.targetAudience,
        contentType: data.contentType,
        referenceVideo: data.referenceVideo || undefined,
      }
    }, {
      onSuccess: (res) => {
        queryClient.invalidateQueries({ queryKey: getListProjectsQueryKey() });
        setLocation(`/projects/${res.projectId}`);
      },
    });
  };

  const isPending = createProject.isPending;

  return (
    <>
      {/* Top bar */}
      <header style={{
        height: '60px', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '0 32px', borderBottom: '1px solid rgba(255,255,255,0.04)', flexShrink: 0,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <h1 style={{
            fontSize: '16px', fontWeight: 800, letterSpacing: '-0.3px', margin: 0,
            background: 'linear-gradient(to right, #a855f7, #06b6d4)',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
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

      {/* Form content */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '32px' }}>
        <div style={{ maxWidth: '580px', margin: '0 auto', paddingTop: '16px' }} className="vp-fade-in">
          <div style={{ marginBottom: '24px', textAlign: 'center' }}>
            <h2 style={{ fontSize: '26px', fontWeight: 800, color: '#fff', margin: '0 0 8px', letterSpacing: '-0.4px' }}>
              New Production Run
            </h2>
            <p style={{ fontSize: '14px', color: '#6b7280', margin: 0 }}>
              Enter a topic and we'll generate scripts, b-roll, and metadata for 3 complete videos.
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)}>
            <div style={{
              padding: '28px', borderRadius: '16px',
              background: 'rgba(255,255,255,0.025)',
              border: '1px solid rgba(168,85,247,0.16)',
              backdropFilter: 'blur(12px)',
              boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.05)',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '22px' }}>
                <div style={{ width: '3px', height: '20px', borderRadius: '3px', background: '#a855f7' }} />
                <h3 style={{ fontSize: '15px', fontWeight: 700, color: '#fff', margin: 0 }}>Content Parameters</h3>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
                {/* Topic */}
                <div>
                  <label style={S.label}>Topic / Subject *</label>
                  <textarea
                    {...register('topic')}
                    placeholder="e.g. How to build a morning routine that actually sticks"
                    className="vp-input"
                    style={{
                      ...S.input, height: '76px', padding: '10px 12px',
                      resize: 'vertical', lineHeight: '1.5',
                    }}
                  />
                  {errors.topic && <p style={S.error}>{errors.topic.message}</p>}
                  <p style={S.hint}>Be specific — this drives scripts, visuals, and metadata.</p>
                </div>

                {/* Audience + Format */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                  <div>
                    <label style={S.label}>Target Audience *</label>
                    <input
                      {...register('targetAudience')}
                      type="text"
                      placeholder="e.g. Busy entrepreneurs"
                      className="vp-input"
                      style={S.input}
                    />
                    {errors.targetAudience && <p style={S.error}>{errors.targetAudience.message}</p>}
                  </div>
                  <div>
                    <label style={S.label}>Output Format</label>
                    <div style={{ position: 'relative' }}>
                      <select
                        className="vp-input"
                        style={S.select}
                        onChange={(e) => setValue('contentType', e.target.value as 'tiktok' | 'youtube' | 'both')}
                        defaultValue="both"
                      >
                        <option value="both">Both (TikTok + YouTube)</option>
                        <option value="tiktok">TikTok / Reels Only</option>
                        <option value="youtube">YouTube Only</option>
                      </select>
                      <div style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none', color: '#6b7280' }}>
                        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6"/></svg>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Reference URL */}
                <div>
                  <label style={S.label}>Reference Video URL (Optional)</label>
                  <div style={{ position: 'relative' }}>
                    <div style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#4b5563', pointerEvents: 'none' }}>
                      <Link2 size={15} />
                    </div>
                    <input
                      {...register('referenceVideo')}
                      type="url"
                      placeholder="https://youtube.com/watch?v=..."
                      className="vp-input"
                      style={{ ...S.input, paddingLeft: '36px' }}
                    />
                  </div>
                  {errors.referenceVideo && <p style={S.error}>{errors.referenceVideo.message}</p>}
                  <p style={S.hint}>Provide an existing video URL for tone/pacing reference.</p>
                </div>
              </div>

              {/* Submit */}
              <div style={{ marginTop: '24px' }}>
                <button
                  type="submit"
                  disabled={isPending}
                  className="vp-btn-gen"
                  style={{
                    width: '100%',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
                    padding: '14px 0', borderRadius: '10px', border: 'none', cursor: isPending ? 'not-allowed' : 'pointer',
                    background: 'linear-gradient(to right, #7c3aed, #6366f1, #0891b2)',
                    color: '#fff', fontSize: '14px', fontWeight: 700,
                    opacity: isPending ? 0.7 : 1,
                  }}
                >
                  {isPending ? (
                    <>
                      <div style={{ width: '16px', height: '16px', borderRadius: '50%', border: '2px solid rgba(255,255,255,0.3)', borderTopColor: '#fff' }} className="vp-spin" />
                      Initializing Pipeline...
                    </>
                  ) : (
                    <>
                      <Sparkles size={16} />
                      Generate Production Package
                    </>
                  )}
                </button>
              </div>

              {createProject.isError && (
                <div style={{ marginTop: '12px', padding: '10px 14px', borderRadius: '8px', background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)', color: '#f87171', fontSize: '13px' }}>
                  Failed to create project. Please try again.
                </div>
              )}
            </div>
          </form>
        </div>
      </div>
    </>
  );
}

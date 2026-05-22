/* ─── API helpers ─────────────────────────────────────────────────────── */
const API = {
  async post(path, body) {
    const res = await fetch(`/api${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: 'Request failed' }));
      throw new Error(err.error || 'Request failed');
    }
    return res.json();
  },
  async get(path) {
    const res = await fetch(`/api${path}`);
    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: 'Request failed' }));
      throw new Error(err.error || 'Request failed');
    }
    return res.json();
  },
  async del(path) {
    const res = await fetch(`/api${path}`, { method: 'DELETE' });
    if (!res.ok) throw new Error('Delete failed');
    return res.json();
  },
};

/* ─── State ───────────────────────────────────────────────────────────── */
let state = {
  projects: [],
  activeProjectId: null,
  pollingTimer: null,
  activeVideoTab: 0,
};

/* ─── Toast ───────────────────────────────────────────────────────────── */
function toast(msg, type = 'default') {
  const container = document.getElementById('toast-container');
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  el.textContent = msg;
  container.appendChild(el);
  setTimeout(() => el.remove(), 3000);
}

/* ─── View switching ──────────────────────────────────────────────────── */
function showView(name) {
  document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
  document.getElementById(`view-${name}`)?.classList.add('active');
}

/* ─── Sidebar ─────────────────────────────────────────────────────────── */
function renderSidebar() {
  const list = document.getElementById('projects-list');
  if (!state.projects.length) {
    list.innerHTML = '<li class="empty-state">No projects yet</li>';
    return;
  }

  list.innerHTML = state.projects.map(p => {
    const isActive = p._id === state.activeProjectId;
    const date = new Date(p.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    const typeLabel = p.contentType === 'both' ? 'TT + YT' : p.contentType === 'tiktok' ? 'TikTok' : 'YouTube';
    return `
      <li class="project-item ${isActive ? 'active' : ''}" data-id="${p._id}">
        <div class="project-item-title">${escHtml(p.topic)}</div>
        <div class="project-item-meta">
          <span class="status-dot ${p.status}"></span>
          <span>${typeLabel}</span>
          <span>·</span>
          <span>${date}</span>
        </div>
      </li>
    `;
  }).join('');

  list.querySelectorAll('.project-item').forEach(item => {
    item.addEventListener('click', () => loadProject(item.dataset.id));
  });
}

/* ─── Load projects list ──────────────────────────────────────────────── */
async function fetchProjects() {
  try {
    state.projects = await API.get('/projects');
    renderSidebar();
  } catch (e) {
    console.error('Failed to load projects', e);
  }
}

/* ─── Load single project ─────────────────────────────────────────────── */
async function loadProject(id) {
  stopPolling();
  state.activeProjectId = id;
  renderSidebar();

  try {
    const project = await API.get(`/projects/${id}`);

    if (project.status === 'generating') {
      showGeneratingView();
      startPolling(id);
      return;
    }

    if (project.status === 'failed') {
      document.getElementById('error-message').textContent =
        project.errorMessage || 'Generation failed. Please try again.';
      showView('error');
      return;
    }

    renderProjectView(project);
  } catch (e) {
    toast('Failed to load project', 'error');
  }
}

/* ─── Render project view ─────────────────────────────────────────────── */
function renderProjectView(project) {
  const typeLabel = { both: 'TikTok + YouTube', tiktok: 'TikTok', youtube: 'YouTube' }[project.contentType];
  const date = new Date(project.createdAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });

  document.getElementById('project-breadcrumb').textContent = 'Projects';
  document.getElementById('project-title').textContent = project.topic;
  document.getElementById('project-meta').innerHTML = `
    <span class="meta-tag ${project.contentType}">${typeLabel}</span>
    <span class="meta-tag date">${project.targetAudience}</span>
    <span class="meta-tag date">${date}</span>
  `;

  // Video tabs
  const tabsEl = document.getElementById('video-tabs');
  tabsEl.innerHTML = project.videos.map((v, i) => `
    <button class="video-tab ${i === 0 ? 'active' : ''}" data-index="${i}">
      Video ${v.videoNumber}
    </button>
  `).join('');

  tabsEl.querySelectorAll('.video-tab').forEach(btn => {
    btn.addEventListener('click', () => {
      tabsEl.querySelectorAll('.video-tab').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      showVideoPanel(parseInt(btn.dataset.index));
    });
  });

  // Video panels
  const contentEl = document.getElementById('video-content');
  contentEl.innerHTML = project.videos.map((v, i) => renderVideoPanel(v, i)).join('');

  // Show first panel
  showVideoPanel(0);

  // Wire copy buttons
  contentEl.querySelectorAll('.copy-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const target = document.getElementById(btn.dataset.target);
      if (!target) return;
      const text = target.dataset.copyText || target.textContent;
      navigator.clipboard.writeText(text).then(() => {
        btn.textContent = 'Copied!';
        btn.classList.add('copied');
        setTimeout(() => {
          btn.textContent = 'Copy';
          btn.classList.remove('copied');
        }, 2000);
      });
    });
  });

  // Delete button
  document.getElementById('delete-project-btn').onclick = () => deleteProject(project._id);

  showView('project');
}

function showVideoPanel(index) {
  document.querySelectorAll('.video-panel').forEach((p, i) => {
    p.classList.toggle('active', i === index);
  });
}

function renderVideoPanel(video, index) {
  const tiktokId = `tiktok-${index}`;
  const ytId = `youtube-${index}`;
  const thumbId = `thumb-${index}`;
  const prodId = `prod-${index}`;

  const visualPromptsHtml = (video.visualPrompts || []).map((p, i) => `
    <div class="visual-prompt-item">
      <span class="prompt-num">${i + 1}</span>
      <span class="prompt-text">${escHtml(p)}</span>
    </div>
  `).join('');

  const tagsHtml = (video.seoMetadata?.tags || []).map(t =>
    `<span class="tag-chip">${escHtml(t)}</span>`
  ).join('');

  const hashtagsHtml = (video.seoMetadata?.hashtags || []).map(t =>
    `<span class="hashtag-chip">${escHtml(t)}</span>`
  ).join('');

  return `
    <div class="video-panel" data-panel="${index}">

      <!-- TikTok Script -->
      <div class="content-section">
        <div class="section-header">
          <div class="section-title">
            <span class="section-badge badge-tiktok">TIKTOK</span>
            Script
          </div>
          <button class="copy-btn" data-target="${tiktokId}">Copy</button>
        </div>
        <div class="section-body">
          <pre class="script-text" id="${tiktokId}" data-copy-text="${escAttr(video.tiktokScript)}">${escHtml(video.tiktokScript)}</pre>
        </div>
      </div>

      <!-- YouTube Script -->
      <div class="content-section">
        <div class="section-header">
          <div class="section-title">
            <span class="section-badge badge-youtube">YOUTUBE</span>
            Script
          </div>
          <button class="copy-btn" data-target="${ytId}">Copy</button>
        </div>
        <div class="section-body">
          <pre class="script-text" id="${ytId}" data-copy-text="${escAttr(video.youtubeScript)}">${escHtml(video.youtubeScript)}</pre>
        </div>
      </div>

      <!-- Visual Prompts -->
      <div class="content-section">
        <div class="section-header">
          <div class="section-title">
            <span class="section-badge badge-visual">VISUALS</span>
            B-Roll Prompts
          </div>
        </div>
        <div class="section-body">
          <div class="visual-prompts-list">${visualPromptsHtml}</div>
        </div>
      </div>

      <!-- Thumbnail -->
      <div class="content-section">
        <div class="section-header">
          <div class="section-title">
            <span class="section-badge badge-thumb">THUMBNAIL</span>
            Concept
          </div>
          <button class="copy-btn" data-target="${thumbId}">Copy</button>
        </div>
        <div class="section-body">
          <p class="thumbnail-text" id="${thumbId}" data-copy-text="${escAttr(video.thumbnailConcept)}">${escHtml(video.thumbnailConcept)}</p>
        </div>
      </div>

      <!-- SEO Metadata -->
      <div class="content-section full-width">
        <div class="section-header">
          <div class="section-title">
            <span class="section-badge badge-seo">SEO</span>
            Metadata
          </div>
        </div>
        <div class="section-body">
          <div class="seo-grid">
            <div class="seo-row">
              <label>Optimized Title</label>
              <div class="seo-value">${escHtml(video.seoMetadata?.title || '')}</div>
            </div>
            <div class="seo-row">
              <label>Description</label>
              <div class="seo-value">${escHtml(video.seoMetadata?.description || '')}</div>
            </div>
            <div class="seo-row">
              <label>Tags</label>
              <div class="tags-row">${tagsHtml}</div>
            </div>
            <div class="seo-row">
              <label>Hashtags</label>
              <div class="tags-row">${hashtagsHtml}</div>
            </div>
          </div>
        </div>
      </div>

      <!-- Production Notes -->
      <div class="content-section full-width">
        <div class="section-header">
          <div class="section-title">
            <span class="section-badge badge-prod">PRODUCTION</span>
            Notes
          </div>
          <button class="copy-btn" data-target="${prodId}">Copy</button>
        </div>
        <div class="section-body">
          <p class="production-text" id="${prodId}" data-copy-text="${escAttr(video.productionNotes)}">${escHtml(video.productionNotes)}</p>
        </div>
      </div>

    </div>
  `;
}

/* ─── Generating / polling ────────────────────────────────────────────── */
function showGeneratingView() {
  showView('generating');

  // Animate steps with delays
  const steps = [1, 2, 3, 4];
  steps.forEach((n, i) => {
    setTimeout(() => {
      // Mark prev as done
      if (i > 0) {
        const prev = document.getElementById(`step-${steps[i - 1]}`);
        prev?.classList.remove('active');
        prev?.classList.add('done');
      }
      const el = document.getElementById(`step-${n}`);
      el?.classList.add('active');
    }, i * 5000);
  });
}

function startPolling(id) {
  stopPolling();
  state.pollingTimer = setInterval(async () => {
    try {
      const project = await API.get(`/projects/${id}`);
      // Update in local list
      const idx = state.projects.findIndex(p => p._id === id);
      if (idx >= 0) {
        state.projects[idx] = { ...state.projects[idx], status: project.status };
        renderSidebar();
      }

      if (project.status === 'completed') {
        stopPolling();
        toast('Content pipeline ready!', 'success');
        renderProjectView(project);
      } else if (project.status === 'failed') {
        stopPolling();
        document.getElementById('error-message').textContent =
          project.errorMessage || 'Generation failed. Please try again.';
        showView('error');
      }
    } catch (e) {
      console.error('Polling error', e);
    }
  }, 3000);
}

function stopPolling() {
  if (state.pollingTimer) {
    clearInterval(state.pollingTimer);
    state.pollingTimer = null;
  }
}

/* ─── Delete project ──────────────────────────────────────────────────── */
async function deleteProject(id) {
  if (!confirm('Delete this project? This cannot be undone.')) return;
  try {
    await API.del(`/projects/${id}`);
    state.projects = state.projects.filter(p => p._id !== id);
    state.activeProjectId = null;
    renderSidebar();
    showView('new');
    toast('Project deleted');
  } catch (e) {
    toast('Failed to delete project', 'error');
  }
}

/* ─── Form submit ─────────────────────────────────────────────────────── */
document.getElementById('generate-form').addEventListener('submit', async (e) => {
  e.preventDefault();

  const topic = document.getElementById('topic').value.trim();
  const targetAudience = document.getElementById('target-audience').value.trim();
  const contentType = document.querySelector('input[name="content-type"]:checked').value;
  const referenceVideo = document.getElementById('reference-video').value.trim();

  if (!topic || !targetAudience) {
    toast('Please fill in all required fields', 'error');
    return;
  }

  const btn = document.getElementById('generate-btn');
  btn.disabled = true;
  btn.innerHTML = `<div class="spinner-ring" style="width:16px;height:16px;border-width:2px"></div> Generating…`;

  try {
    const result = await API.post('/projects', { topic, targetAudience, contentType, referenceVideo });

    // Add to local state immediately
    const newProject = {
      _id: result.projectId,
      topic,
      targetAudience,
      contentType,
      status: 'generating',
      createdAt: new Date().toISOString(),
    };
    state.projects.unshift(newProject);
    state.activeProjectId = result.projectId;
    renderSidebar();

    showGeneratingView();
    startPolling(result.projectId);
  } catch (err) {
    toast(err.message || 'Failed to start generation', 'error');
  } finally {
    btn.disabled = false;
    btn.innerHTML = `<svg width="18" height="18" viewBox="0 0 18 18" fill="none"><path d="M9 1l2.39 5.26L17 7.27l-4 3.89.94 5.5L9 14.01 4.06 16.66l.94-5.5L1 7.27l5.61-1.01L9 1z" fill="currentColor"/></svg> Generate 3 Video Scripts`;
  }
});

/* ─── New project button ──────────────────────────────────────────────── */
document.getElementById('new-project-btn').addEventListener('click', () => {
  stopPolling();
  state.activeProjectId = null;
  renderSidebar();
  document.getElementById('generate-form').reset();
  showView('new');
});

/* ─── Retry button ────────────────────────────────────────────────────── */
document.getElementById('retry-btn').addEventListener('click', () => {
  state.activeProjectId = null;
  renderSidebar();
  showView('new');
});

/* ─── Utilities ───────────────────────────────────────────────────────── */
function escHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function escAttr(str) {
  if (!str) return '';
  return String(str).replace(/"/g, '&quot;').replace(/\n/g, '&#10;');
}

/* ─── Init ────────────────────────────────────────────────────────────── */
fetchProjects().then(() => {
  showView('new');
});

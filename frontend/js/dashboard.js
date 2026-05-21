/* ================================================================
   Research Radar AI — dashboard.js
   Full controller with all new features integrated.
   ================================================================ */

const API = 'http://localhost:8000';
let currentData = null;
let activeTab = 'search';

// ── Sidebar nav items ──────────────────────────────────────
const NAV = [
  { id:'search',         icon:'🔍', label:'Research Search',    group:'core' },
  { id:'dashboard',      icon:'📊', label:'Dashboard',          group:'core' },
  { id:'breakthroughs',  icon:'⚡', label:'Breakthroughs',       group:'core' },
  { id:'contradictions', icon:'🔀', label:'Contradictions',      group:'core' },
  { id:'forecasts',      icon:'🔭', label:'Future Forecasts',    group:'core' },
  { id:'startups',       icon:'💡', label:'Startup Opps',        group:'core' },
  { id:'timeline',       icon:'⏱️', label:'Research Timeline',   group:'core' },
  { id:'scores',         icon:'📈', label:'Intelligence Scores', group:'core' },
  { id:'papers',         icon:'📄', label:'Source Papers',       group:'core' },
  { id:'citation-graph', icon:'🕸️', label:'Citation Graph',      group:'ai' },
  { id:'gaps',           icon:'🔭', label:'Research Gaps',       group:'ai' },
  { id:'compare',        icon:'⚖️', label:'Multi-Compare',       group:'ai' },
  { id:'velocity',       icon:'🚀', label:'Trend Velocity',      group:'ai' },
  { id:'charts',         icon:'📊', label:'Momentum Charts',     group:'ai' },
  { id:'saved',          icon:'📚', label:'Saved Reports',       group:'lib' },
  { id:'history',        icon:'🕐', label:'Search History',      group:'lib' },
  { id:'notifications',  icon:'🔔', label:'Notifications',       group:'lib' },
  { id:'author-intel',      icon:'👤', label:'Author Intel',      group:'ai' },
  { id:'world-map',         icon:'🌍', label:'World Map',          group:'ai' },
  { id:'timeline-scrubber', icon:'⏱️', label:'Timeline Scrubber',  group:'ai' },
];

const GROUP_LABELS = {
  core: 'CORE ANALYSIS',
  ai:   'AI FEATURES',
  lib:  'LIBRARY',
};

// ── Build sidebar ──────────────────────────────────────────
function buildSidebar() {
  const nav = document.getElementById('sidebarNav');
  let lastGroup = null;
  let html = '';
  NAV.forEach(item => {
    if (item.group !== lastGroup) {
      html += `<div class="nav-group-label">${GROUP_LABELS[item.group]}</div>`;
      lastGroup = item.group;
    }
    html += `
      <div class="nav-item ${item.id === activeTab ? 'active' : ''}"
           onclick="switchTab('${item.id}')">
        <span class="nav-icon">${item.icon}</span>
        ${item.label}
      </div>
    `;
  });
  nav.innerHTML = html;
}

function switchTab(id) {
  activeTab = id;
  buildSidebar();
  render();
}

// ── Score helpers ──────────────────────────────────────────
function scoreColor(v) {
  if (v >= 8) return '#00ff88';
  if (v >= 6) return '#00d4ff';
  if (v >= 4) return '#fbbf24';
  return '#ef4444';
}
function scoreLabel(v) {
  if (v >= 8) return 'CRITICAL';
  if (v >= 6) return 'HIGH';
  if (v >= 4) return 'MEDIUM';
  return 'LOW';
}
function impactColor(l) {
  if (l === 'HIGH')   return '#00ff88';
  if (l === 'MEDIUM') return '#00d4ff';
  return '#fbbf24';
}
function diffColor(d) {
  if (d === 'low')    return '#00ff88';
  if (d === 'medium') return '#fbbf24';
  return '#ef4444';
}
function confPct(c) { return Math.round(c * 100) + '%'; }
function trajectory(t) {
  if (t === 'exponential') return '🚀 Exponential';
  if (t === 'linear')      return '📈 Linear';
  return '🐢 Slow';
}
function stageColor(s) {
  const m = { theory:'#00d4ff', prototype:'#bf00ff', optimization:'#fbbf24', commercialization:'#00ff88' };
  return m[s] || '#64748b';
}
function sourceColor(s) {
  const m = { arxiv:'#fb923c', semantic_scholar:'#60a5fa', crossref:'#c084fc', pubmed:'#4ade80' };
  return m[s] || '#64748b';
}

// ── Loading UI ─────────────────────────────────────────────
function renderLoading() {
  return `
    <div class="loading-wrap">
      <div class="loading-radar-ring">
        <div class="ring" style="width:40%;height:40%;animation:radarRing 2.5s ease-out infinite"></div>
        <div class="ring" style="width:70%;height:70%;animation:radarRing 2.5s 0.5s ease-out infinite"></div>
        <div class="ring" style="width:100%;height:100%;animation:radarRing 2.5s 1s ease-out infinite"></div>
        <div class="radar-spinner" style="position:absolute;inset:0;border-radius:50%"></div>
        <div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center">
          <div style="width:8px;height:8px;border-radius:50%;background:#00d4ff;box-shadow:0 0 10px #00d4ff"></div>
        </div>
      </div>
      <div style="text-align:center">
        <div class="loading-label">ANALYZING RESEARCH SPACE</div>
        <div style="font-size:10px;color:#1e293b;margin-top:6px;letter-spacing:0.2em">
          FETCHING PAPERS · EMBEDDING · SYNTHESIZING
        </div>
      </div>
      <div class="loading-steps">
        ${['Fetching papers','Generating embeddings','AI synthesis'].map((s,i) => `
          <div class="loading-step">
            <span class="loading-step-label">${s}</span>
            <div class="loading-bar">
              <div class="loading-bar-fill" style="animation-delay:${i*0.6}s"></div>
            </div>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

// ── Search panel ───────────────────────────────────────────
function renderSearch() {
  const examples = [
    'Semiconductor cooling breakthroughs',
    'Quantum battery technology',
    'mRNA cancer therapeutics 2024',
    'Neuromorphic computing advances',
    'Solid-state battery commercialization',
  ];
  return `
    <div class="search-panel">
      <div class="search-box">
        <span class="search-label">RESEARCH INTELLIGENCE QUERY</span>
        <div class="search-row">
          <div class="search-input-wrap">
            <svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
              <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
            </svg>
            <input class="search-input" id="queryInput"
              placeholder="Enter any research topic or technology..."
              onkeydown="if(event.key==='Enter') doSearch()" />
          </div>
          <button class="btn btn-cyan" onclick="doSearch()" id="searchBtn">⚡ ANALYZE</button>
        </div>
        <div class="search-examples">
          <span class="search-ex-label">Try:</span>
          ${examples.map(ex => `<span class="ex-pill" onclick="setQuery('${ex}')">${ex}</span>`).join('')}
        </div>
        <div id="aiThinking" style="display:none;margin-top:14px;padding-top:14px;
             border-top:1px solid rgba(30,41,59,0.5)">
          <div style="display:flex;align-items:center;gap:10px;color:#00d4ff">
            <div style="display:flex;gap:4px" id="thinkDots"></div>
            <span style="font-size:11px;color:rgba(0,212,255,0.6)">Groq AI synthesizing intelligence report...</span>
          </div>
        </div>
      </div>

      ${currentData ? `
        <div style="display:flex;gap:8px;margin-top:12px;padding:12px 16px;
                    background:rgba(0,212,255,0.04);border:1px solid rgba(0,212,255,0.1);
                    border-radius:10px;flex-wrap:wrap;align-items:center">
          <span style="font-family:'Orbitron',sans-serif;font-size:9px;color:#475569;
                       letter-spacing:0.2em;flex:1;min-width:120px">CURRENT REPORT ACTIONS</span>
          <button class="btn btn-green" style="font-size:10px;padding:6px 14px"
                  onclick="SavedReports.save(currentData,'General')">💾 Save Report</button>
          <button class="btn btn-outline" style="font-size:10px;padding:6px 14px"
                  onclick="PDFExport.export_report(currentData)">📄 Export PDF</button>
          <button class="btn btn-outline" style="font-size:10px;padding:6px 14px"
                  onclick="switchTab('charts')">📊 View Charts</button>
          <button class="btn btn-outline" style="font-size:10px;padding:6px 14px"
                  onclick="switchTab('gaps')">🔭 Find Gaps</button>
          <button class="btn btn-outline" style="font-size:10px;padding:6px 14px"
                  onclick="switchTab('papers')">📄 View Papers</button>
        </div>
      ` : ''}
    </div>
  `;
}

function setQuery(text) {
  const input = document.getElementById('queryInput');
  if (input) input.value = text;
}

// ── Main search handler ────────────────────────────────────
async function doSearch() {
  const input = document.getElementById('queryInput');
  const query = input ? input.value.trim() : '';
  if (!query) return;

  document.getElementById('topbarQuery').textContent = `Query: "${query}"`;
  const main = document.getElementById('dashMain');
  main.innerHTML = renderLoading();

  try {
    const res = await fetch(`${API}/api/research/query`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query, max_papers: 15, use_cache: true }),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    currentData = await res.json();
    document.getElementById('topbarQuery').textContent =
      `Query: "${query}" · ${currentData.papers_analyzed} papers analyzed`;

    SearchHistory.add(query);
    Notifications.check(query, currentData.intelligence?.scores || {});

    activeTab = 'dashboard';
    buildSidebar();
    render();
  } catch (err) {
    main.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:center;height:60%;padding:40px">
        <div class="glass" style="border:1px solid rgba(239,68,68,0.2);padding:32px;text-align:center;
             max-width:480px;border-radius:16px">
          <div style="font-family:'Orbitron',sans-serif;font-size:12px;color:#ef4444;margin-bottom:10px">
            CONNECTION ERROR
          </div>
          <div style="font-size:13px;color:#64748b">
            Could not connect to backend.<br>
            Make sure it's running:
            <code style="color:#00d4ff">uvicorn app.main:app --port 8000</code>
          </div>
          <div style="margin-top:16px;font-size:11px;color:#334155">${err.message}</div>
        </div>
      </div>
    `;
  }
}

// ── History re-search helper ───────────────────────────────
function historySearch(query) {
  const input = document.getElementById('queryInput');
  if (input) input.value = query;
  activeTab = 'search';
  buildSidebar();
  render();
  setTimeout(() => doSearch_with(query), 100);
}

async function doSearch_with(query) {
  const main = document.getElementById('dashMain');
  document.getElementById('topbarQuery').textContent = `Query: "${query}"`;
  main.innerHTML = renderLoading();
  try {
    const res = await fetch(`${API}/api/research/query`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query, max_papers: 15, use_cache: true }),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    currentData = await res.json();
    document.getElementById('topbarQuery').textContent =
      `Query: "${query}" · ${currentData.papers_analyzed} papers analyzed`;
    SearchHistory.add(query);
    Notifications.check(query, currentData.intelligence?.scores || {});
    activeTab = 'dashboard';
    buildSidebar();
    render();
  } catch (e) {
    document.getElementById('dashMain').innerHTML =
      '<div style="padding:40px;text-align:center;color:#ef4444">Connection error — check backend is running.</div>';
  }
}

// ── Load a saved report ────────────────────────────────────
function loadSavedReport(id) {
  const report = SavedReports.getAll().find(r => r.id === id);
  if (report?.snapshot) {
    currentData = report.snapshot;
    document.getElementById('topbarQuery').textContent =
      `Query: "${currentData.query}" · (saved report)`;
    activeTab = 'dashboard';
    buildSidebar();
    render();
  }
}

function filterSaved(tag) {
  if (typeof SavedReports.filterSaved === 'function') SavedReports.filterSaved(tag);
}

// ── Render helpers ─────────────────────────────────────────
function renderBreakthroughs(list) {
  if (!list || !list.length)
    return '<div style="padding:24px;color:#334155">No breakthroughs found.</div>';
  return `
    <div class="dash-section">
      <div class="dash-section-title">
        ⚡ BREAKTHROUGH CLUSTERS
        <span class="count">${list.length} detected</span>
      </div>
      <div class="grid-3">
        ${list.map(b => `
          <div class="bt-card">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
              <span class="impact-badge"
                style="color:${impactColor(b.impact_level)};
                       border-color:${impactColor(b.impact_level)}44;
                       background:${impactColor(b.impact_level)}11">
                ${b.impact_level} IMPACT
              </span>
              <span style="font-size:10px;color:#475569">${b.year}</span>
            </div>
            <div class="bt-title">${b.title}</div>
            <div class="bt-desc">${b.simplified_explanation || b.description}</div>
            <div class="momentum-bar">
              <span class="momentum-label">MOMENTUM</span>
              <div class="bar-track">
                <div class="bar-fill"
                     style="width:${b.momentum_score * 10}%;background:${scoreColor(b.momentum_score)}">
                </div>
              </div>
              <span class="momentum-val"
                    style="color:${scoreColor(b.momentum_score)}">${b.momentum_score.toFixed(1)}</span>
            </div>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

function renderContradictions(list) {
  if (!list || !list.length)
    return '<div style="padding:24px;color:#334153">No contradictions found.</div>';
  return `
    <div class="dash-section">
      <div class="dash-section-title">
        🔀 CONTRADICTION ANALYSIS
        <span class="count">${list.length} conflicts</span>
      </div>
      ${list.map(c => `
        <div class="contra-card">
          <div class="contra-header">
            ⚠️ ${c.conflict_type.toUpperCase()} CONFLICT
            <span class="contra-score">credibility: ${c.credibility_score.toFixed(1)}/10</span>
          </div>
          <div class="contra-body">
            <div class="contra-claim-a">
              <div class="contra-source" style="color:#00d4ff">CLAIM A · ${c.paper_a}</div>
              ${c.claim_a}
            </div>
            <div class="contra-claim-b contra-divider">
              <div class="contra-source" style="color:#ef4444">CLAIM B · ${c.paper_b}</div>
              ${c.claim_b}
            </div>
          </div>
          <div class="contra-footer">
            <span>RESOLUTION:</span> ${c.resolution_suggestion}
          </div>
        </div>
      `).join('')}
    </div>
  `;
}

function renderForecasts(list) {
  if (!list || !list.length)
    return '<div style="padding:24px;color:#334153">No forecasts found.</div>';
  return `
    <div class="dash-section">
      <div class="dash-section-title">🔭 FUTURE FORECAST ENGINE</div>
      ${list.map(f => `
        <div class="forecast-card">
          <div class="forecast-header">
            <div>
              <div class="forecast-tech">${f.technology}</div>
              <div class="forecast-timeline">${f.timeline} · ${trajectory(f.growth_trajectory)}</div>
            </div>
            <div style="text-align:right">
              <div class="forecast-conf">${confPct(f.confidence)}</div>
              <div class="forecast-conf-label">confidence</div>
            </div>
          </div>
          <div class="conf-bar">
            <div class="conf-fill" style="width:${confPct(f.confidence)}"></div>
          </div>
          <div class="market-est">${f.market_size_estimate}</div>
          <div class="industry-tags">
            ${f.disrupted_industries.map(i => `<span class="industry-tag">${i}</span>`).join('')}
          </div>
        </div>
      `).join('')}
    </div>
  `;
}

function renderStartups(list) {
  if (!list || !list.length)
    return '<div style="padding:24px;color:#334153">No startup opportunities found.</div>';
  return `
    <div class="dash-section">
      <div class="dash-section-title">💡 STARTUP OPPORTUNITIES</div>
      <div class="grid-3">
        ${list.map(s => `
          <div class="startup-card">
            <div class="startup-header">
              <div><div class="startup-name">${s.name}</div></div>
              <span class="difficulty-badge"
                style="color:${diffColor(s.difficulty)};
                       border-color:${diffColor(s.difficulty)}44;
                       background:${diffColor(s.difficulty)}11">
                ${s.difficulty.toUpperCase()}
              </span>
            </div>
            <div class="startup-tagline">${s.tagline}</div>
            <div class="startup-desc">${s.description}</div>
            <div class="startup-scores">
              ${[['Scalability', s.scalability], ['Investment', s.investment_attractiveness]]
                .map(([lbl, val]) => `
                  <div class="score-row">
                    <span class="score-label">${lbl}</span>
                    <div class="bar-track">
                      <div class="bar-fill"
                           style="width:${val*10}%;background:${scoreColor(val)}"></div>
                    </div>
                    <span style="font-size:11px;font-weight:700;color:${scoreColor(val)};
                                 min-width:28px;text-align:right">${val.toFixed(1)}</span>
                  </div>
                `).join('')}
            </div>
            <div class="startup-footer">
              <span class="market-val">${s.market_potential}</span>
              <span class="adopt-time">📈 ${s.adoption_timeline}</span>
            </div>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

function renderScores(scores) {
  if (!scores) return '';
  const labels = {
    momentum_score:           'Research Momentum',
    commercial_potential:     'Commercial Potential',
    innovation_velocity:      'Innovation Velocity',
    market_readiness:         'Market Readiness',
    investment_attractiveness:'Investment Score',
    scalability_score:        'Scalability',
  };
  const r = 32;
  const circ = 2 * Math.PI * r;
  return `
    <div class="dash-section">
      <div class="dash-section-title">📈 INTELLIGENCE SCORES</div>
      <div class="scores-grid">
        ${Object.entries(scores).map(([key, val]) => {
          const pct = val / 10;
          const offset = circ * (1 - pct);
          const col = scoreColor(val);
          return `
            <div class="score-card">
              <div class="score-circle">
                <svg width="80" height="80" viewBox="0 0 80 80">
                  <circle cx="40" cy="40" r="${r}" fill="none" stroke="#1e293b" stroke-width="6"/>
                  <circle cx="40" cy="40" r="${r}" fill="none" stroke="${col}" stroke-width="6"
                    stroke-linecap="round"
                    stroke-dasharray="${circ}"
                    stroke-dashoffset="${offset}"
                    style="transition:stroke-dashoffset 1.2s ease;filter:drop-shadow(0 0 6px ${col}88)"
                    class="score-arc"/>
                </svg>
                <div class="score-val" style="color:${col}">${val.toFixed(1)}</div>
              </div>
              <div class="score-name">${labels[key] || key}</div>
              <div class="score-level" style="color:${col}">${scoreLabel(val)}</div>
            </div>
          `;
        }).join('')}
      </div>
    </div>
  `;
}

function renderTimeline(list) {
  if (!list || !list.length) return '';
  return `
    <div class="dash-section">
      <div class="dash-section-title">⏱️ RESEARCH EVOLUTION TIMELINE</div>
      <div class="timeline-wrap">
        <div class="timeline-line"></div>
        ${list.map(item => {
          const col = stageColor(item.stage);
          return `
            <div class="timeline-item">
              <div class="timeline-dot"
                   style="border-color:${col}44;background:${col}11;color:${col}">
                ${String(item.year).slice(2)}
              </div>
              <div class="timeline-content">
                <div class="timeline-stage" style="color:${col}">${item.stage.toUpperCase()}</div>
                <div class="timeline-milestone">${item.milestone}</div>
                <div class="timeline-desc">${item.description}</div>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    </div>
  `;
}

// ── SOURCE PAPERS — full enhanced version ──────────────────
function renderPapers(list) {
  if (!list || !list.length) return `
    <div class="dash-section">
      <div class="dash-section-title">📄 SOURCE PAPERS</div>
      <div style="padding:32px;text-align:center;color:#334153">No papers found for this query.</div>
    </div>
  `;

  const sourceLabels = {
    arxiv: 'arXiv',
    semantic_scholar: 'Semantic Scholar',
    crossref: 'CrossRef',
    pubmed: 'PubMed'
  };

  const totalCitations = list.reduce((sum, p) => sum + (p.citations || 0), 0);

  return `
    <div class="dash-section">
      <div class="dash-section-title">
        📄 SOURCE PAPERS
        <span class="count">${list.length} papers analyzed</span>
      </div>

      <!-- Source stats bar -->
      <div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:20px;align-items:center">
        ${['arxiv','semantic_scholar','crossref','pubmed'].map(src => {
          const count = list.filter(p => p.source === src).length;
          if (!count) return '';
          const col = sourceColor(src);
          return `
            <div style="display:flex;align-items:center;gap:6px;padding:5px 12px;
                        background:${col}11;border:1px solid ${col}33;border-radius:8px">
              <span style="width:7px;height:7px;border-radius:50%;background:${col};
                           box-shadow:0 0 6px ${col};display:inline-block;flex-shrink:0"></span>
              <span style="font-size:9px;color:${col};font-family:'Orbitron',sans-serif;
                           letter-spacing:0.1em">${sourceLabels[src]}</span>
              <span style="font-size:11px;color:#94a3b8;font-weight:700">${count}</span>
            </div>
          `;
        }).join('')}
        <div style="margin-left:auto;display:flex;align-items:center;gap:6px;
                    padding:5px 14px;background:rgba(0,255,136,0.06);
                    border:1px solid rgba(0,255,136,0.2);border-radius:8px">
          <span style="font-size:9px;color:#00ff88;font-family:'Orbitron',sans-serif;
                       letter-spacing:0.1em">TOTAL CITATIONS</span>
          <span style="font-size:12px;color:#00ff88;font-weight:700">
            ${totalCitations.toLocaleString()}
          </span>
        </div>
      </div>

      <!-- Papers list -->
      <div style="display:flex;flex-direction:column;gap:14px">
        ${list.map((p, i) => {
          const sc = sourceColor(p.source);
          const srcLabel = sourceLabels[p.source] || p.source;
          const authors = (p.authors || []).slice(0, 3).join(', ');
          const hasMoreAuthors = (p.authors || []).length > 3;
          const abstract = p.abstract
            ? (p.abstract.length > 240 ? p.abstract.slice(0, 240) + '…' : p.abstract)
            : null;

          return `
            <div style="
              background:rgba(15,23,42,0.6);
              border:1px solid rgba(30,41,59,0.8);
              border-left:3px solid ${sc};
              border-radius:12px;
              padding:18px 20px;
              transition:background 0.2s,border-color 0.2s;
              cursor:default;
            "
            onmouseover="this.style.background='rgba(30,41,59,0.7)';this.style.borderColor='rgba(0,212,255,0.25)'"
            onmouseout="this.style.background='rgba(15,23,42,0.6)';this.style.borderColor='rgba(30,41,59,0.8)'"
            >
              <div style="display:flex;align-items:flex-start;gap:14px">

                <!-- Index number -->
                <div style="
                  min-width:30px;height:30px;border-radius:7px;
                  background:${sc}15;border:1px solid ${sc}30;
                  display:flex;align-items:center;justify-content:center;
                  font-family:'Orbitron',sans-serif;font-size:10px;
                  color:${sc};font-weight:700;flex-shrink:0;margin-top:2px
                ">${String(i+1).padStart(2,'0')}</div>

                <div style="flex:1;min-width:0">

                  <!-- Badges row -->
                  <div style="display:flex;align-items:center;gap:8px;margin-bottom:7px;flex-wrap:wrap">
                    <span style="
                      font-size:9px;font-family:'Orbitron',sans-serif;letter-spacing:0.12em;
                      color:${sc};background:${sc}12;border:1px solid ${sc}30;
                      padding:2px 8px;border-radius:4px;flex-shrink:0
                    ">${srcLabel.toUpperCase()}</span>

                    ${p.year ? `
                      <span style="font-size:10px;color:#64748b;background:rgba(100,116,139,0.1);
                                   padding:2px 7px;border-radius:4px">${p.year}</span>
                    ` : ''}

                    ${p.citations ? `
                      <span style="font-size:10px;color:#fbbf24;display:flex;align-items:center;gap:3px">
                        ★ <span style="color:#94a3b8">${p.citations.toLocaleString()} citations</span>
                      </span>
                    ` : ''}

                    ${p.journal ? `
                      <span style="font-size:10px;color:#475569;font-style:italic;
                                   overflow:hidden;text-overflow:ellipsis;white-space:nowrap;
                                   max-width:180px" title="${p.journal}">
                        📰 ${p.journal}
                      </span>
                    ` : ''}
                  </div>

                  <!-- Title -->
                  <div style="
                    font-size:13px;font-weight:700;color:#e2e8f0;
                    line-height:1.55;margin-bottom:7px
                  ">${p.title}</div>

                  <!-- Authors -->
                  ${authors ? `
                    <div style="font-size:11px;color:#64748b;margin-bottom:10px;
                                display:flex;align-items:center;gap:5px;flex-wrap:wrap">
                      <span style="color:#475569">👤</span>
                      <span>${authors}${hasMoreAuthors
                        ? ` <span style="color:#334153">+${(p.authors||[]).length - 3} more</span>`
                        : ''}</span>
                    </div>
                  ` : ''}

                  <!-- Abstract -->
                  ${abstract ? `
                    <div style="
                      font-size:11px;color:#475569;line-height:1.75;
                      padding:10px 14px;
                      background:rgba(0,0,0,0.25);
                      border-radius:8px;
                      border-left:2px solid rgba(0,212,255,0.15);
                      margin-bottom:12px;
                      font-style:italic
                    ">${abstract}</div>
                  ` : ''}

                  <!-- DOI -->
                  ${p.doi ? `
                    <div style="font-size:10px;color:#334153;font-family:monospace;
                                margin-bottom:10px;overflow:hidden;text-overflow:ellipsis;
                                white-space:nowrap">
                      DOI: <span style="color:#475569">${p.doi}</span>
                    </div>
                  ` : ''}

                  <!-- Action buttons -->
                  <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
                    ${p.url ? `
                      <a href="${p.url}" target="_blank" rel="noopener" style="
                        font-size:9px;font-family:'Orbitron',sans-serif;letter-spacing:0.1em;
                        color:#00d4ff;background:rgba(0,212,255,0.08);
                        border:1px solid rgba(0,212,255,0.25);
                        padding:5px 13px;border-radius:6px;
                        text-decoration:none;transition:background 0.2s;display:inline-flex;
                        align-items:center;gap:5px
                      "
                      onmouseover="this.style.background='rgba(0,212,255,0.18)'"
                      onmouseout="this.style.background='rgba(0,212,255,0.08)'"
                      >🔗 OPEN PAPER</a>
                    ` : ''}

                    ${p.doi ? `
                      <a href="https://doi.org/${p.doi}" target="_blank" rel="noopener" style="
                        font-size:9px;font-family:'Orbitron',sans-serif;letter-spacing:0.1em;
                        color:#bf00ff;background:rgba(191,0,255,0.08);
                        border:1px solid rgba(191,0,255,0.25);
                        padding:5px 13px;border-radius:6px;
                        text-decoration:none;transition:background 0.2s;display:inline-flex;
                        align-items:center;gap:5px
                      "
                      onmouseover="this.style.background='rgba(191,0,255,0.18)'"
                      onmouseout="this.style.background='rgba(191,0,255,0.08)'"
                      >📎 DOI</a>
                    ` : ''}

                    ${p.source === 'arxiv' && p.url ? `
                      <a href="${p.url.replace('abs','pdf')}" target="_blank" rel="noopener" style="
                        font-size:9px;font-family:'Orbitron',sans-serif;letter-spacing:0.1em;
                        color:#fb923c;background:rgba(251,146,60,0.08);
                        border:1px solid rgba(251,146,60,0.25);
                        padding:5px 13px;border-radius:6px;
                        text-decoration:none;transition:background 0.2s;display:inline-flex;
                        align-items:center;gap:5px
                      "
                      onmouseover="this.style.background='rgba(251,146,60,0.18)'"
                      onmouseout="this.style.background='rgba(251,146,60,0.08)'"
                      >📄 PDF</a>
                    ` : ''}
                  </div>

                </div>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    </div>
  `;
}

function renderSummary(intel) {
  return `
    <div class="dash-section">
      <div class="dash-section-title">📋 EXECUTIVE SUMMARY</div>
      <div class="summary-box">
        <div class="summary-text">${intel.summary}</div>
        ${intel.key_themes && intel.key_themes.length ? `
          <div class="theme-tags">
            ${intel.key_themes.map(t => `<span class="theme-tag">${t}</span>`).join('')}
          </div>
        ` : ''}
        ${intel.top_institutions && intel.top_institutions.length ? `
          <div style="margin-top:12px;font-size:10px;color:#475569">
            <span style="font-family:'Orbitron',sans-serif;color:#334153;margin-right:8px">
              TOP INSTITUTIONS:
            </span>
            ${intel.top_institutions.join(' · ')}
          </div>
        ` : ''}
      </div>
    </div>
  `;
}

// ── Main render router ─────────────────────────────────────
function render() {
  const main = document.getElementById('dashMain');
  if (!main) return;

  if (activeTab === 'search' || !currentData) {
    main.innerHTML = renderSearch() + `
      <div class="empty-state">
        <div class="empty-radar">◎</div>
        <div class="empty-title">ENTER A QUERY TO BEGIN</div>
        <div class="empty-sub">Intelligence engine standing by</div>
      </div>
    `;
    return;
  }

  if (activeTab === 'citation-graph') { CitationGraph.render(currentData?.query || ''); return; }
  if (activeTab === 'gaps')           { ResearchGaps.render(currentData); return; }
  if (activeTab === 'compare')        { MultiQuery.render(); return; }
  if (activeTab === 'velocity')       { TrendVelocity.render(currentData); return; }
  if (activeTab === 'charts')         { MomentumChart.render(currentData); return; }
  if (activeTab === 'saved')          { SavedReports.renderPage(); return; }
  if (activeTab === 'history')        { main.innerHTML = SearchHistory.renderFullPage(); return; }
  if (activeTab === 'notifications')  { main.innerHTML = Notifications.renderPage(); return; }
  if (activeTab === 'author-intel')   { AuthorIntel.render(null); return; }
  if (activeTab === 'world-map')      { WorldMap.render(currentData); return; }
  if (activeTab === 'timeline-scrubber') { TimelineScrubber.render(currentData); return; }

  const intel = currentData.intelligence;
  let html = '';

  if (activeTab === 'dashboard') {
    html = renderSearch()
         + renderSummary(intel)
         + renderScores(intel.scores)
         + renderBreakthroughs(intel.breakthroughs)
         + renderPapers(currentData.papers);
  } else if (activeTab === 'breakthroughs') {
    html = renderBreakthroughs(intel.breakthroughs);
  } else if (activeTab === 'contradictions') {
    html = renderContradictions(intel.contradictions);
  } else if (activeTab === 'forecasts') {
    html = renderForecasts(intel.forecasts);
  } else if (activeTab === 'startups') {
    html = renderStartups(intel.startups);
  } else if (activeTab === 'timeline') {
    html = renderTimeline(intel.timeline);
  } else if (activeTab === 'scores') {
    html = renderScores(intel.scores);
  } else if (activeTab === 'papers') {
    html = renderPapers(currentData.papers);
  } else {
    html = `<div class="empty-state">
      <div class="empty-radar">◎</div>
      <div class="empty-title">RUN A QUERY FIRST</div>
    </div>`;
  }

  main.innerHTML = html;

  requestAnimationFrame(() => {
    document.querySelectorAll('.score-arc').forEach(arc => {
      const final = arc.getAttribute('stroke-dashoffset');
      arc.style.strokeDashoffset = arc.getAttribute('stroke-dasharray');
      setTimeout(() => { arc.style.strokeDashoffset = final; }, 50);
    });
  });
}

// ── Init ───────────────────────────────────────────────────
buildSidebar();
render();
SearchHistory.renderSidebarHistory();
Notifications.renderBell();
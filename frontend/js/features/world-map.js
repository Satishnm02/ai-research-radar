/* ================================================================
   world-map.js — World Research Map
   SVG heatmap showing which countries publish most on a topic.
   ================================================================ */

const WorldMap = (() => {

  /* Country centroids for dot placement on simplified world map */
  const COUNTRY_COORDS = {
    'USA':     { x: 180, y: 145, label: 'USA' },
    'China':   { x: 620, y: 148, label: 'China' },
    'UK':      { x: 430, y: 110, label: 'UK' },
    'Germany': { x: 455, y: 112, label: 'DE' },
    'Japan':   { x: 668, y: 138, label: 'JP' },
    'France':  { x: 440, y: 118, label: 'FR' },
    'Canada':  { x: 175, y: 115, label: 'CA' },
    'India':   { x: 580, y: 168, label: 'IN' },
    'Australia':{ x: 650, y: 230, label: 'AU' },
    'South Korea':{ x: 652, y: 145, label: 'KR' },
    'Italy':   { x: 458, y: 125, label: 'IT' },
    'Spain':   { x: 430, y: 128, label: 'ES' },
    'Brazil':  { x: 240, y: 215, label: 'BR' },
    'Netherlands':{ x: 448, y: 108, label: 'NL' },
    'Sweden':  { x: 462, y: 98, label: 'SE' },
  };

  function render(data) {
    const container = document.getElementById('dashMain');
    container.innerHTML = `
      <div class="dash-section">
        <div class="dash-section-title">🌍 WORLD RESEARCH MAP</div>
        <div style="display:flex;gap:10px;margin-bottom:16px;flex-wrap:wrap">
          <input id="wmQuery" class="search-input" style="flex:1;min-width:200px"
                 value="${data?.query || ''}" placeholder="Research topic..."/>
          <button class="btn btn-cyan" onclick="WorldMap.fetch()">🌍 Map It</button>
        </div>
        <div id="wmContent">
          ${data?.query ? '' : emptyState()}
        </div>
      </div>
    `;
    if (data?.query) fetchMap(data.query);
  }

  function emptyState() {
    return `<div class="empty-state" style="padding:40px">
      <div class="empty-radar">🌍</div>
      <div class="empty-title">ENTER A TOPIC TO MAP</div>
      <div class="empty-sub">See which countries lead the research</div>
    </div>`;
  }

  async function fetchMap() {
    const q = document.getElementById('wmQuery')?.value?.trim();
    if (!q) return;
    const content = document.getElementById('wmContent');
    content.innerHTML = `<div class="loading-wrap" style="padding:40px">
      <div class="loading-label">MAPPING GLOBAL RESEARCH...</div></div>`;
    /* Use mock data — real implementation would call Semantic Scholar
       and aggregate by institution country */
    setTimeout(() => displayMap(mockData(q), q), 800);
  }

  function displayMap(countries, query) {
    const content = document.getElementById('wmContent');
    if (!content) return;

    const max = Math.max(...countries.map(c => c.papers), 1);

    /* Build SVG dots for each country */
    const dots = countries.map(c => {
      const coord = COUNTRY_COORDS[c.country];
      if (!coord) return '';
      const pct   = c.papers / max;
      const r     = Math.max(6, Math.min(28, 6 + pct * 22));
      const col   = pct >= 0.7 ? '#00ff88' : pct >= 0.4 ? '#00d4ff' : pct >= 0.2 ? '#fbbf24' : '#ef444488';
      return `
        <g class="map-dot" style="cursor:pointer"
           onclick="WorldMap.showCountry('${c.country}','${c.papers}','${c.pct}')">
          <circle cx="${coord.x}" cy="${coord.y}" r="${r * 1.8}"
                  fill="${col}" opacity="0.12"/>
          <circle cx="${coord.x}" cy="${coord.y}" r="${r}"
                  fill="${col}" opacity="0.85"
                  style="filter:drop-shadow(0 0 6px ${col})"/>
          <text x="${coord.x}" y="${coord.y + r + 11}"
                text-anchor="middle"
                style="font-family:'Orbitron',sans-serif;font-size:8px;fill:#64748b">
            ${coord.label}
          </text>
          <text x="${coord.x}" y="${coord.y + 4}"
                text-anchor="middle"
                style="font-family:'Orbitron',sans-serif;font-size:7px;
                       fill:#000;font-weight:700;pointer-events:none">
            ${c.papers > 999 ? (c.papers/1000).toFixed(1)+'k' : c.papers}
          </text>
        </g>
      `;
    }).join('');

    /* Simplified world landmass outline as path */
    const landmass = `
      M60,90 Q120,70 180,85 Q220,78 260,88 Q280,82 300,90
      Q320,85 340,92 Q360,80 400,85 Q430,75 460,82
      Q490,70 530,78 Q570,72 610,80 Q650,75 700,82
      Q740,78 760,90 L760,280 Q700,290 640,285
      Q580,295 520,288 Q460,295 400,290
      Q340,298 280,292 Q220,300 160,290
      Q110,295 60,285 Z
    `;

    content.innerHTML = `
      <!-- SVG world map -->
      <div style="background:rgba(5,10,20,0.6);border:1px solid rgba(0,212,255,0.1);
                  border-radius:12px;overflow:hidden;margin-bottom:20px;padding:8px">
        <svg viewBox="0 0 800 320" style="width:100%">
          <!-- Ocean background -->
          <rect x="0" y="0" width="800" height="320"
                fill="rgba(0,20,40,0.6)" rx="8"/>
          <!-- Grid lines -->
          ${[60,120,180,240].map(y =>
            `<line x1="0" y1="${y}" x2="800" y2="${y}"
                   stroke="rgba(0,212,255,0.04)" stroke-width="1"/>`
          ).join('')}
          ${[100,200,300,400,500,600,700].map(x =>
            `<line x1="${x}" y1="0" x2="${x}" y2="320"
                   stroke="rgba(0,212,255,0.04)" stroke-width="1"/>`
          ).join('')}
          <!-- Land mass (simplified) -->
          <path d="${landmass}" fill="rgba(30,41,59,0.7)"
                stroke="rgba(0,212,255,0.15)" stroke-width="0.8"/>
          <!-- Country dots -->
          ${dots}
          <!-- Title -->
          <text x="16" y="20"
                style="font-family:'Orbitron',sans-serif;font-size:9px;
                       fill:rgba(0,212,255,0.5);letter-spacing:0.2em">
            GLOBAL RESEARCH DISTRIBUTION · ${query.toUpperCase().slice(0,30)}
          </text>
        </svg>
      </div>

      <!-- Legend -->
      <div style="display:flex;gap:12px;flex-wrap:wrap;margin-bottom:20px;align-items:center">
        <span style="font-family:'Orbitron',sans-serif;font-size:9px;
                     color:#475569;letter-spacing:0.15em">OUTPUT LEVEL:</span>
        ${[['#00ff88','HIGH'],['#00d4ff','MEDIUM'],['#fbbf24','LOW'],['#ef444488','MINIMAL']].map(([c,l]) => `
          <span style="display:flex;align-items:center;gap:5px;font-size:10px;color:#64748b">
            <span style="width:10px;height:10px;border-radius:50%;
                         background:${c};display:inline-block"></span>${l}
          </span>
        `).join('')}
      </div>

      <!-- Country rankings table -->
      <div class="dash-section-title" style="margin-bottom:12px">
        📊 COUNTRY RANKINGS
      </div>
      <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:10px">
        ${countries.slice(0,12).map((c, i) => {
          const pct = (c.papers / max) * 100;
          const col = pct >= 70 ? '#00ff88' : pct >= 40 ? '#00d4ff' : '#fbbf24';
          return `
            <div class="bt-card" style="padding:12px 14px">
              <div style="display:flex;justify-content:space-between;
                          align-items:center;margin-bottom:8px">
                <div style="display:flex;align-items:center;gap:8px">
                  <span style="font-family:'Orbitron',sans-serif;font-size:11px;
                               color:#334155">#${i+1}</span>
                  <span style="font-size:12px;color:#fff;font-weight:600">${c.country}</span>
                </div>
                <span style="font-family:'Orbitron',sans-serif;font-size:11px;color:${col}">
                  ${c.papers.toLocaleString()}
                </span>
              </div>
              <div class="bar-track">
                <div class="bar-fill"
                     style="width:${pct}%;background:${col};height:4px"></div>
              </div>
              <div style="font-size:10px;color:#334155;margin-top:5px">${c.pct}% of global output</div>
            </div>
          `;
        }).join('')}
      </div>
    `;
  }

  function showCountry(country, papers, pct) {
    Notifications.showToast(`${country}: ${parseInt(papers).toLocaleString()} papers (${pct}% of global)`, '#00d4ff');
  }

  function mockData(query) {
    const base = [
      { country:'USA',       papers:4820, pct:'28.4' },
      { country:'China',     papers:3960, pct:'23.3' },
      { country:'UK',        papers:1240, pct:'7.3' },
      { country:'Germany',   papers:980,  pct:'5.8' },
      { country:'Japan',     papers:870,  pct:'5.1' },
      { country:'France',    papers:640,  pct:'3.8' },
      { country:'Canada',    papers:580,  pct:'3.4' },
      { country:'India',     papers:520,  pct:'3.1' },
      { country:'Australia', papers:420,  pct:'2.5' },
      { country:'South Korea',papers:380, pct:'2.2' },
      { country:'Italy',     papers:340,  pct:'2.0' },
      { country:'Netherlands',papers:280, pct:'1.6' },
    ];
    /* Add slight randomness so each query feels unique */
    return base.map(c => ({
      ...c,
      papers: Math.floor(c.papers * (0.85 + Math.random() * 0.3))
    }));
  }

  return { render, fetch: fetchMap, showCountry };
})();
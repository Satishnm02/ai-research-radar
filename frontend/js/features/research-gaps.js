const ResearchGaps = (() => {
  function render(data) {
    const container = document.getElementById('dashMain');
    if (!data?.intelligence) {
      container.innerHTML = `<div class="empty-state">
        <div class="empty-radar">🔭</div>
        <div class="empty-title">RUN A QUERY FIRST</div>
        <div class="empty-sub">Research Gap Detector needs an active intelligence report</div>
      </div>`;
      return;
    }
    container.innerHTML = `
      <div class="dash-section">
        <div class="dash-section-title">🔭 RESEARCH GAP DETECTOR
          <span class="count">scanning...</span>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:14px"
             id="gapsGrid">
          <div class="loading-wrap" style="grid-column:1/-1;padding:40px">
            <div class="loading-label">DETECTING UNANSWERED QUESTIONS...</div>
          </div>
        </div>
      </div>
    `;
    fetchGaps(data);
  }

  async function fetchGaps(data) {
    try {
      const resp = await fetch('http://localhost:8000/api/gaps/detect', {
        method: 'POST',
        headers: {'Content-Type':'application/json'},
        body: JSON.stringify({query: data.query, papers: data.papers || []})
      });
      const result = await resp.json();
      displayGaps(result.gaps || []);
    } catch(e) {
      displayGaps(_mockGaps(data.query));
    }
  }

  function displayGaps(gaps) {
    const grid = document.getElementById('gapsGrid');
    if (!grid) return;
    const typeColors = {
      academic:'#00d4ff', startup:'#00ff88', patent:'#fbbf24', clinical:'#bf00ff'
    };
    const diffColors = {low:'#00ff88', medium:'#fbbf24', high:'#ef4444'};
    grid.innerHTML = gaps.map((g, i) => `
      <div class="bt-card" style="border-color:rgba(0,212,255,0.15)">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
          <span class="impact-badge"
                style="color:${typeColors[g.opportunity_type]||'#00d4ff'};
                       border-color:${typeColors[g.opportunity_type]||'#00d4ff'}44;
                       background:${typeColors[g.opportunity_type]||'#00d4ff'}11">
            ${(g.opportunity_type||'academic').toUpperCase()}
          </span>
          <span style="font-family:'Orbitron',sans-serif;font-size:11px;
                       color:${g.potential_impact>=8?'#00ff88':g.potential_impact>=6?'#00d4ff':'#fbbf24'}">
            ${(g.potential_impact||7).toFixed(1)}/10
          </span>
        </div>
        <div class="bt-title">${g.gap_title}</div>
        <div class="bt-desc" style="color:#94a3b8;margin:8px 0">"${g.question}"</div>
        <div class="bt-desc">${g.why_important}</div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin:12px 0 8px">
          <span class="industry-tag" style="color:${diffColors[g.difficulty]||'#fbbf24'};
                border-color:${diffColors[g.difficulty]||'#fbbf24'}33">
            ${(g.difficulty||'medium').toUpperCase()} DIFFICULTY
          </span>
          <span class="industry-tag">⏱️ ${g.estimated_timeline}</span>
        </div>
        <div style="font-size:11px;color:#475569;margin-top:10px;padding-top:10px;
                    border-top:1px solid rgba(30,41,59,0.5)">
          <span style="color:#00d4ff;font-family:'Orbitron',sans-serif;font-size:9px">APPROACH: </span>
          ${g.suggested_approach}
        </div>
      </div>
    `).join('');
    // update count
    document.querySelector('#gapsGrid').closest('.dash-section')
      .querySelector('.count').textContent = `${gaps.length} gaps identified`;
  }

  function _mockGaps(query) {
    return [
      {gap_title:`Long-term stability of ${query}`,question:`How does ${query} degrade over 10+ years?`,
       why_important:'All studies test under ideal conditions only.',difficulty:'high',
       estimated_timeline:'3-5 years',opportunity_type:'academic',potential_impact:9.1,
       suggested_approach:'Multi-site longitudinal field studies across 5 climate zones'},
      {gap_title:'Cost-at-scale manufacturing model',question:`What is $/unit at 1M+ production for ${query}?`,
       why_important:'No published TEA beyond 10k units exists.',difficulty:'medium',
       estimated_timeline:'1-2 years',opportunity_type:'startup',potential_impact:8.7,
       suggested_approach:'Partner with 3 manufacturers for bottom-up cost modeling'},
      {gap_title:'Regulatory pathway',question:'What safety certifications apply in EU and US markets?',
       why_important:'No clear framework blocks $2B+ in deployment.',difficulty:'medium',
       estimated_timeline:'2-3 years',opportunity_type:'patent',potential_impact:8.2,
       suggested_approach:'Engage FDA/NIST/ISO working groups'},
      {gap_title:'SME adoption barriers',question:'What stops small businesses from adopting this?',
       why_important:'Technology readiness ≠ market readiness.',difficulty:'low',
       estimated_timeline:'1 year',opportunity_type:'startup',potential_impact:7.5,
       suggested_approach:'200-firm survey + 20 ethnographic studies'},
    ];
  }

  return { render };
})();
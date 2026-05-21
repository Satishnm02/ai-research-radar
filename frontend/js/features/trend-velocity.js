const TrendVelocity = (() => {
  function render(data) {
    const container = document.getElementById('dashMain');
    container.innerHTML = `
      <div class="dash-section">
        <div class="dash-section-title">📈 TREND VELOCITY TRACKER</div>
        <div style="display:flex;gap:10px;margin-bottom:20px;flex-wrap:wrap">
          <input id="tvQuery" class="search-input" style="flex:1;min-width:200px"
                 value="${data?.query||''}" placeholder="Research topic..."/>
          <button class="btn btn-cyan" onclick="TrendVelocity.fetch()">Track Velocity</button>
        </div>
        <div id="tvContent">
          ${data?.query ? '' : '<div class="empty-state" style="padding:40px"><div class="empty-radar">📈</div><div class="empty-title">ENTER A TOPIC TO TRACK</div></div>'}
        </div>
      </div>
    `;
    if (data?.query) fetchVelocity(data.query);
  }

  async function fetch_it() {
    const q = document.getElementById('tvQuery')?.value?.trim();
    if (q) fetchVelocity(q);
  }

  async function fetchVelocity(query) {
    const content = document.getElementById('tvContent');
    content.innerHTML = `<div class="loading-wrap" style="padding:40px">
      <div class="loading-label">CALCULATING VELOCITY...</div></div>`;
    try {
      const resp = await fetch('http://localhost:8000/api/trends/velocity', {
        method:'POST', headers:{'Content-Type':'application/json'},
        body: JSON.stringify({query})
      });
      const data = await resp.json();
      displayVelocity(data);
    } catch(e) {
      displayVelocity(_mockVelocity(query));
    }
  }

  function displayVelocity(d) {
    const content = document.getElementById('tvContent');
    const trendColor = d.trend==='accelerating'?'#00ff88':d.trend==='growing'?'#00d4ff':
                       d.trend==='plateauing'?'#fbbf24':'#ef4444';
    const maxCount = Math.max(...d.yearly_data.map(y => y.count), 1);

    content.innerHTML = `
      <!-- KPI row -->
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:12px;margin-bottom:24px">
        ${[
          ['Trend', `${d.trend_icon} ${d.trend.toUpperCase()}`, trendColor],
          ['YoY Growth', `${d.yoy_growth>0?'+':''}${d.yoy_growth}%`, d.yoy_growth>0?'#00ff88':'#ef4444'],
          ['3yr CAGR', `${d.cagr_3yr>0?'+':''}${d.cagr_3yr}%`, d.cagr_3yr>0?'#00d4ff':'#fbbf24'],
          ['Peak Year', d.peak_year, '#bf00ff'],
          ['Total Papers', d.total_papers.toLocaleString(), '#fff'],
          ['Momentum', `${d.momentum_score.toFixed(1)}/10`, '#00ff88'],
        ].map(([lbl,val,col]) => `
          <div class="score-card" style="padding:16px">
            <div style="font-size:10px;color:#475569;font-family:'Orbitron',sans-serif;
                        letter-spacing:0.1em;margin-bottom:6px">${lbl}</div>
            <div style="font-family:'Orbitron',sans-serif;font-size:16px;font-weight:900;color:${col}">${val}</div>
          </div>
        `).join('')}
      </div>

      <!-- Bar chart -->
      <div class="summary-box">
        <div style="font-family:'Orbitron',sans-serif;font-size:10px;color:#64748b;
                    letter-spacing:0.2em;margin-bottom:16px">PAPERS PUBLISHED PER YEAR</div>
        <div style="display:flex;align-items:flex-end;gap:8px;height:160px">
          ${d.yearly_data.map(y => {
            const pct = (y.count / maxCount) * 100;
            return `
              <div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:6px;height:100%">
                <div style="flex:1;width:100%;display:flex;align-items:flex-end">
                  <div style="width:100%;height:${pct}%;background:linear-gradient(to top,#00d4ff,#0066ff);
                              border-radius:4px 4px 0 0;min-height:4px;transition:height 1s ease;
                              box-shadow:0 0 10px rgba(0,212,255,0.3)"></div>
                </div>
                <div style="font-family:'Orbitron',sans-serif;font-size:9px;color:#475569">${y.year}</div>
                <div style="font-size:10px;color:#00d4ff;font-weight:700">${y.count.toLocaleString()}</div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  function _mockVelocity(query) {
    const base = 100 + Math.floor(Math.random()*100);
    return {
      query, trend:'accelerating', trend_icon:'🚀',
      yoy_growth: 31.2, cagr_3yr: 27.8, peak_year: 2024,
      total_papers: base*15, momentum_score: 8.7,
      yearly_data:[
        {year:2019,count:base},{year:2020,count:Math.floor(base*1.2)},
        {year:2021,count:Math.floor(base*1.6)},{year:2022,count:Math.floor(base*2.1)},
        {year:2023,count:Math.floor(base*2.8)},{year:2024,count:Math.floor(base*3.6)},
      ]
    };
  }

  return { render, fetch: fetch_it };
})();
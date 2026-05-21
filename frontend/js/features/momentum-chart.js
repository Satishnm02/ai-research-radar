const MomentumChart = (() => {
  function render(data) {
    const container = document.getElementById('dashMain');
    container.innerHTML = `
      <div class="dash-section">
        <div class="dash-section-title">📊 MOMENTUM & TREND CHARTS</div>

        ${data?.intelligence?.scores ? `
          <div style="margin-bottom:24px">
            <div style="font-family:'Orbitron',sans-serif;font-size:10px;color:#475569;
                        letter-spacing:0.2em;margin-bottom:14px">INTELLIGENCE RADAR</div>
            ${RadarChart.render(data.intelligence.scores)}
          </div>
        ` : ''}

        <div style="margin-bottom:24px">
          <div style="font-family:'Orbitron',sans-serif;font-size:10px;color:#475569;
                      letter-spacing:0.2em;margin-bottom:14px">PUBLICATION VELOCITY</div>
          <div style="display:flex;gap:10px;margin-bottom:16px">
            <input id="mcQuery" class="search-input" style="flex:1"
                   value="${data?.query||''}" placeholder="Topic to track..."/>
            <button class="btn btn-cyan" onclick="MomentumChart.fetchVelocity()">Load Chart</button>
          </div>
          <div id="mcChartArea"></div>
        </div>
      </div>
    `;
    if (data?.query) loadVelocity(data.query);
  }

  async function fetchVelocity() {
    const q = document.getElementById('mcQuery')?.value?.trim();
    if (q) loadVelocity(q);
  }

  async function loadVelocity(query) {
    const area = document.getElementById('mcChartArea');
    if (!area) return;
    area.innerHTML = `<div class="loading-wrap" style="padding:20px"><div class="loading-label">LOADING...</div></div>`;
    try {
      const resp = await fetch('http://localhost:8000/api/trends/velocity', {
        method:'POST', headers:{'Content-Type':'application/json'},
        body: JSON.stringify({query})
      });
      const data = await resp.json();
      drawChart(area, data);
    } catch(e) {
      drawChart(area, _mockVelocity(query));
    }
  }

  function drawChart(area, d) {
    const years = d.yearly_data || [];
    const max = Math.max(...years.map(y => y.count), 1);
    const trendColor = d.trend==='accelerating'?'#00ff88':d.trend==='growing'?'#00d4ff':'#fbbf24';

    // SVG line chart
    const W=560, H=180, pad=40;
    const xs = years.map((_,i) => pad + i*(W-2*pad)/(years.length-1||1));
    const ys = years.map(y => H - pad - (y.count/max)*(H-2*pad));
    const pathD = xs.map((x,i) => `${i===0?'M':'L'}${x},${ys[i]}`).join(' ');
    const areaD = `${pathD} L${xs[xs.length-1]},${H-pad} L${xs[0]},${H-pad} Z`;

    area.innerHTML = `
      <div class="summary-box">
        <svg viewBox="0 0 ${W} ${H}" style="width:100%">
          <defs>
            <linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="${trendColor}" stop-opacity="0.3"/>
              <stop offset="100%" stop-color="${trendColor}" stop-opacity="0"/>
            </linearGradient>
          </defs>
          <!-- Grid -->
          ${[0.25,0.5,0.75,1].map(v => `
            <line x1="${pad}" y1="${H-pad-(H-2*pad)*v}" x2="${W-pad}" y2="${H-pad-(H-2*pad)*v}"
                  stroke="rgba(100,116,139,0.1)" stroke-width="1" stroke-dasharray="4,4"/>
            <text x="${pad-6}" y="${H-pad-(H-2*pad)*v+4}" font-size="9"
                  fill="#334155" text-anchor="end" font-family="'Space Mono',monospace">
              ${Math.round(max*v)}
            </text>
          `).join('')}
          <!-- Area fill -->
          <path d="${areaD}" fill="url(#chartGrad)"/>
          <!-- Line -->
          <path d="${pathD}" fill="none" stroke="${trendColor}" stroke-width="2.5"
                stroke-linecap="round" stroke-linejoin="round"
                style="filter:drop-shadow(0 0 6px ${trendColor}88)"/>
          <!-- Dots + year labels -->
          ${xs.map((x,i) => `
            <circle cx="${x}" cy="${ys[i]}" r="4" fill="${trendColor}"
                    style="filter:drop-shadow(0 0 4px ${trendColor})"/>
            <text x="${x}" y="${H-12}" text-anchor="middle" font-size="9"
                  fill="#475569" font-family="'Orbitron',sans-serif">${years[i].year}</text>
          `).join('')}
        </svg>
        <div style="display:flex;justify-content:space-between;align-items:center;margin-top:12px;
                    padding-top:12px;border-top:1px solid rgba(30,41,59,0.5)">
          <div>
            <span style="font-family:'Orbitron',sans-serif;font-size:14px;font-weight:900;color:${trendColor}">
              ${d.trend_icon} ${d.trend.toUpperCase()}
            </span>
            <span style="font-size:12px;color:#475569;margin-left:12px">
              YoY: ${d.yoy_growth>0?'+':''}${d.yoy_growth}%
            </span>
          </div>
          <div style="font-size:11px;color:#475569">
            Peak: <span style="color:#fff">${d.peak_year}</span> ·
            Total: <span style="color:#fff">${d.total_papers.toLocaleString()} papers</span>
          </div>
        </div>
      </div>
    `;
  }

  function _mockVelocity(q) {
    const b = 120;
    return {query:q,trend:'accelerating',trend_icon:'🚀',yoy_growth:31.2,cagr_3yr:27.8,
      peak_year:2024,total_papers:b*15,momentum_score:8.7,
      yearly_data:[{year:2019,count:b},{year:2020,count:b*1.2|0},{year:2021,count:b*1.6|0},
                   {year:2022,count:b*2.1|0},{year:2023,count:b*2.8|0},{year:2024,count:b*3.6|0}]};
  }

  return { render, fetchVelocity };
})();
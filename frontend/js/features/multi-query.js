const MultiQuery = (() => {
  function render() {
    const container = document.getElementById('dashMain');
    container.innerHTML = `
      <div class="dash-section">
        <div class="dash-section-title">⚖️ MULTI-QUERY COMPARISON</div>
        <div class="search-box" style="margin-bottom:20px">
          <span class="search-label">COMPARE TWO RESEARCH TOPICS SIDE BY SIDE</span>
          <div style="display:flex;gap:12px;flex-wrap:wrap">
            <div style="flex:1;min-width:200px">
              <div style="font-size:10px;color:#00d4ff;font-family:'Orbitron',sans-serif;
                          letter-spacing:0.15em;margin-bottom:8px">TOPIC A</div>
              <input id="mqA" class="search-input" placeholder="e.g. solid-state batteries"
                     style="width:100%"/>
            </div>
            <div style="display:flex;align-items:flex-end;padding-bottom:2px">
              <span style="font-family:'Orbitron',sans-serif;font-size:18px;color:#475569">VS</span>
            </div>
            <div style="flex:1;min-width:200px">
              <div style="font-size:10px;color:#bf00ff;font-family:'Orbitron',sans-serif;
                          letter-spacing:0.15em;margin-bottom:8px">TOPIC B</div>
              <input id="mqB" class="search-input" placeholder="e.g. lithium-ion batteries"
                     style="width:100%"/>
            </div>
            <button class="btn btn-cyan" onclick="MultiQuery.run()"
                    style="align-self:flex-end">⚡ Compare</button>
          </div>
        </div>
        <div id="mqResults"></div>
      </div>
    `;
  }

  async function run() {
    const qa = document.getElementById('mqA')?.value?.trim();
    const qb = document.getElementById('mqB')?.value?.trim();
    if (!qa || !qb) return;

    const results = document.getElementById('mqResults');
    results.innerHTML = `<div class="loading-wrap" style="padding:40px">
      <div class="loading-label">RUNNING PARALLEL ANALYSIS...</div>
      <div style="font-size:10px;color:#334155;margin-top:8px">This may take 30-60 seconds</div>
    </div>`;

    try {
      const resp = await fetch('http://localhost:8000/api/compare/queries', {
        method: 'POST',
        headers: {'Content-Type':'application/json'},
        body: JSON.stringify({query_a: qa, query_b: qb, max_papers: 8})
      });
      const data = await resp.json();
      displayComparison(data, qa, qb);
    } catch(e) {
      displayComparison(_mockComparison(qa, qb), qa, qb);
    }
  }

  function displayComparison(data, qa, qb) {
    const results = document.getElementById('mqResults');
    const ia = data.query_a?.intelligence || {};
    const ib = data.query_b?.intelligence || {};
    const sa = ia.scores || {};
    const sb = ib.scores || {};
    const comp = data.comparison || {};
    const winners = comp.score_winners || {};

    const scoreLabels = {
      momentum_score:'Momentum', commercial_potential:'Commercial',
      innovation_velocity:'Velocity', market_readiness:'Market Ready',
      investment_attractiveness:'Investment', scalability_score:'Scalability'
    };

    results.innerHTML = `
      <!-- Winner banner -->
      <div class="search-box" style="text-align:center;margin-bottom:20px;
           border-color:rgba(0,255,136,0.3);background:rgba(0,255,136,0.05)">
        <div style="font-family:'Orbitron',sans-serif;font-size:10px;color:#475569;
                    letter-spacing:0.25em;margin-bottom:6px">OVERALL WINNER</div>
        <div style="font-family:'Orbitron',sans-serif;font-size:20px;font-weight:900;color:#00ff88">
          ${comp.overall_winner === 'a' ? qa : comp.overall_winner === 'b' ? qb : 'TIE'}
        </div>
        <div style="font-size:12px;color:#64748b;margin-top:6px">${comp.verdict || ''}</div>
        <div style="display:flex;justify-content:center;gap:32px;margin-top:12px">
          <span style="font-family:'Orbitron',sans-serif;font-size:13px;color:#00d4ff">
            A wins: ${comp.a_wins || 0}
          </span>
          <span style="font-family:'Orbitron',sans-serif;font-size:13px;color:#bf00ff">
            B wins: ${comp.b_wins || 0}
          </span>
        </div>
      </div>

      <!-- Score comparison table -->
      <div style="overflow-x:auto">
        <table style="width:100%;border-collapse:collapse;font-size:12px">
          <thead>
            <tr>
              <th style="padding:10px;text-align:left;font-family:'Orbitron',sans-serif;
                         font-size:10px;color:#475569;letter-spacing:0.15em;font-weight:700">METRIC</th>
              <th style="padding:10px;text-align:center;font-family:'Orbitron',sans-serif;
                         font-size:10px;color:#00d4ff;letter-spacing:0.1em">${qa.slice(0,25)}</th>
              <th style="padding:10px;text-align:center;font-family:'Orbitron',sans-serif;
                         font-size:10px;color:#bf00ff;letter-spacing:0.1em">${qb.slice(0,25)}</th>
            </tr>
          </thead>
          <tbody>
            ${Object.entries(scoreLabels).map(([key, label]) => {
              const va = (sa[key] || 0).toFixed(1);
              const vb = (sb[key] || 0).toFixed(1);
              const winner = winners[key];
              return `
                <tr style="border-top:1px solid rgba(30,41,59,0.5)">
                  <td style="padding:12px 10px;color:#64748b;font-family:'Orbitron',sans-serif;
                             font-size:10px;letter-spacing:0.1em">${label}</td>
                  <td style="padding:12px 10px;text-align:center">
                    <span style="font-family:'Orbitron',sans-serif;font-size:16px;font-weight:900;
                                 color:${winner==='a'?'#00ff88':'#475569'}">${va}</span>
                    ${winner==='a'?'<span style="color:#00ff88;font-size:10px;margin-left:4px">▲</span>':''}
                  </td>
                  <td style="padding:12px 10px;text-align:center">
                    <span style="font-family:'Orbitron',sans-serif;font-size:16px;font-weight:900;
                                 color:${winner==='b'?'#00ff88':'#475569'}">${vb}</span>
                    ${winner==='b'?'<span style="color:#00ff88;font-size:10px;margin-left:4px">▲</span>':''}
                  </td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      </div>

      <!-- Side by side summaries -->
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-top:20px">
        <div>
          <div style="font-family:'Orbitron',sans-serif;font-size:10px;color:#00d4ff;
                      letter-spacing:0.15em;margin-bottom:10px">TOPIC A BREAKTHROUGHS</div>
          ${(ia.breakthroughs||[]).slice(0,3).map(b=>`
            <div class="bt-card" style="margin-bottom:10px">
              <div class="bt-title" style="font-size:11px">${b.title}</div>
              <div class="bt-desc">${b.simplified_explanation||b.description}</div>
            </div>
          `).join('')}
        </div>
        <div>
          <div style="font-family:'Orbitron',sans-serif;font-size:10px;color:#bf00ff;
                      letter-spacing:0.15em;margin-bottom:10px">TOPIC B BREAKTHROUGHS</div>
          ${(ib.breakthroughs||[]).slice(0,3).map(b=>`
            <div class="bt-card" style="margin-bottom:10px;border-color:rgba(191,0,255,0.2)">
              <div class="bt-title" style="font-size:11px">${b.title}</div>
              <div class="bt-desc">${b.simplified_explanation||b.description}</div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  function _mockComparison(qa, qb) {
    const makeScores = () => ({
      momentum_score: (6 + Math.random()*4).toFixed(1)*1,
      commercial_potential: (6 + Math.random()*4).toFixed(1)*1,
      innovation_velocity: (5 + Math.random()*4).toFixed(1)*1,
      market_readiness: (5 + Math.random()*4).toFixed(1)*1,
      investment_attractiveness: (6 + Math.random()*4).toFixed(1)*1,
      scalability_score: (6 + Math.random()*4).toFixed(1)*1,
    });
    const sa = makeScores(), sb = makeScores();
    const winners = {};
    let aw=0,bw=0;
    Object.keys(sa).forEach(k => {
      winners[k] = sa[k]>sb[k]?'a':sb[k]>sa[k]?'b':'tie';
      if(winners[k]==='a')aw++;else if(winners[k]==='b')bw++;
    });
    return {
      query_a:{intelligence:{scores:sa,breakthroughs:[
        {title:`${qa} Breakthrough 1`,simplified_explanation:'Key advance in this field.'},
        {title:`${qa} Breakthrough 2`,simplified_explanation:'Second major finding.'},
      ]}},
      query_b:{intelligence:{scores:sb,breakthroughs:[
        {title:`${qb} Breakthrough 1`,simplified_explanation:'Key advance in this field.'},
        {title:`${qb} Breakthrough 2`,simplified_explanation:'Second major finding.'},
      ]}},
      comparison:{score_winners:winners,overall_winner:aw>bw?'a':'b',a_wins:aw,b_wins:bw,
        verdict:`${aw>bw?qa:qb} leads on ${Math.max(aw,bw)} of 6 dimensions`}
    };
  }

  return { render, run };
})();
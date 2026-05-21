const RadarChart = (() => {
  function render(scores) {
    if (!scores) return '<div class="empty-state"><div class="empty-title">NO DATA</div></div>';

    const keys = Object.keys(scores);
    const vals = Object.values(scores);
    const labels = {
      momentum_score:'Momentum', commercial_potential:'Commercial',
      innovation_velocity:'Velocity', market_readiness:'Market',
      investment_attractiveness:'Investment', scalability_score:'Scale'
    };

    const W = 380, H = 380, cx = W/2, cy = H/2, R = 140;
    const n = keys.length;
    const angles = keys.map((_, i) => (i / n) * 2 * Math.PI - Math.PI/2);

    // Grid rings
    const rings = [2,4,6,8,10].map(v => {
      const pts = angles.map(a => `${cx + R*(v/10)*Math.cos(a)},${cy + R*(v/10)*Math.sin(a)}`).join(' ');
      return `<polygon points="${pts}" fill="none" stroke="rgba(0,212,255,0.1)" stroke-width="1"/>`;
    }).join('');

    // Axes
    const axes = angles.map((a, i) => `
      <line x1="${cx}" y1="${cy}"
            x2="${cx + R*Math.cos(a)}" y2="${cy + R*Math.sin(a)}"
            stroke="rgba(0,212,255,0.15)" stroke-width="1"/>
    `).join('');

    // Data polygon
    const dataPoints = angles.map((a, i) => {
      const v = (vals[i] || 0) / 10;
      return `${cx + R*v*Math.cos(a)},${cy + R*v*Math.sin(a)}`;
    });
    const polygon = `<polygon points="${dataPoints.join(' ')}"
      fill="rgba(0,212,255,0.15)" stroke="#00d4ff" stroke-width="2"/>`;

    // Dots
    const dots = angles.map((a, i) => {
      const v = (vals[i] || 0) / 10;
      const x = cx + R*v*Math.cos(a);
      const y = cy + R*v*Math.sin(a);
      const col = vals[i]>=8?'#00ff88':vals[i]>=6?'#00d4ff':'#fbbf24';
      return `<circle cx="${x}" cy="${y}" r="5" fill="${col}"
               style="filter:drop-shadow(0 0 6px ${col})"/>`;
    }).join('');

    // Labels
    const labelsHtml = angles.map((a, i) => {
      const lx = cx + (R+30)*Math.cos(a);
      const ly = cy + (R+30)*Math.sin(a);
      const anchor = Math.cos(a) > 0.1 ? 'start' : Math.cos(a) < -0.1 ? 'end' : 'middle';
      return `<text x="${lx}" y="${ly}" text-anchor="${anchor}" dominant-baseline="middle"
               font-family="'Orbitron',sans-serif" font-size="10" fill="#64748b"
               letter-spacing="0.05em">
               ${labels[keys[i]]||keys[i]}
               </text>
               <text x="${lx}" y="${ly+14}" text-anchor="${anchor}" dominant-baseline="middle"
               font-family="'Orbitron',sans-serif" font-size="11" font-weight="700"
               fill="${vals[i]>=8?'#00ff88':vals[i]>=6?'#00d4ff':'#fbbf24'}">
               ${(vals[i]||0).toFixed(1)}
               </text>`;
    }).join('');

    return `
      <div style="display:flex;justify-content:center">
        <svg viewBox="0 0 ${W} ${H}" style="width:100%;max-width:400px">
          ${rings}
          <!-- Ring labels -->
          ${[2,4,6,8,10].map(v=>`
            <text x="${cx+4}" y="${cy - R*(v/10) + 4}"
                  font-size="8" fill="rgba(100,116,139,0.5)" font-family="'Space Mono',monospace">${v}</text>
          `).join('')}
          ${axes}
          ${polygon}
          ${dots}
          ${labelsHtml}
        </svg>
      </div>
    `;
  }

  return { render };
})();
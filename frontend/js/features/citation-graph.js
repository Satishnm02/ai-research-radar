const CitationGraph = (() => {
  let simulation = null;

  async function render(query) {
    const container = document.getElementById('dashMain');
    container.innerHTML = `
      <div class="dash-section">
        <div class="dash-section-title">🕸️ CITATION NETWORK GRAPH</div>
        <div style="display:flex;gap:10px;margin-bottom:16px;flex-wrap:wrap">
          <input id="cgQuery" class="search-input" style="flex:1;min-width:200px"
                 value="${query||''}" placeholder="Research topic..."/>
          <button class="btn btn-cyan" onclick="CitationGraph.fetch()">Build Graph</button>
          <button class="btn btn-outline" onclick="CitationGraph.resetZoom()">Reset View</button>
        </div>
        <div style="position:relative;background:rgba(5,10,20,0.8);border:1px solid rgba(0,212,255,0.1);
                    border-radius:12px;overflow:hidden;height:520px">
          <div id="cgLoading" style="position:absolute;inset:0;display:flex;align-items:center;
               justify-content:center;color:#00d4ff;font-family:'Orbitron',sans-serif;font-size:12px;
               letter-spacing:0.2em;animation:pulse 1.5s ease-in-out infinite">
            BUILDING CITATION NETWORK...
          </div>
          <canvas id="cgCanvas" style="width:100%;height:100%;display:none"></canvas>
        </div>
        <div id="cgTooltip" style="position:fixed;display:none;background:rgba(10,22,40,0.95);
             border:1px solid rgba(0,212,255,0.3);padding:12px 16px;border-radius:10px;
             font-size:11px;max-width:280px;z-index:1000;pointer-events:none;
             backdrop-filter:blur(12px)"></div>
        <div id="cgStats" style="margin-top:12px;display:flex;gap:16px;flex-wrap:wrap"></div>
      </div>
    `;

    if (query) fetch_and_draw(query);
  }

  async function fetch_and_draw(query) {
    try {
      const resp = await fetch('http://localhost:8000/api/citations/graph', {
        method: 'POST',
        headers: {'Content-Type':'application/json'},
        body: JSON.stringify({query, paper_ids: [], depth: 2})
      });
      const data = await resp.json();
      draw(data);
    } catch(e) {
      draw(_mockGraph(query));
    }
  }

  async function fetch_it() {
    const q = document.getElementById('cgQuery')?.value?.trim();
    if (q) fetch_and_draw(q);
  }

  function draw(data) {
    const loading = document.getElementById('cgLoading');
    const canvas = document.getElementById('cgCanvas');
    if (!canvas) return;

    loading.style.display = 'none';
    canvas.style.display = 'block';

    const W = canvas.offsetWidth;
    const H = canvas.offsetHeight;
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');

    const nodes = data.nodes || [];
    const edges = data.edges || [];

    // Index nodes
    const nodeMap = {};
    nodes.forEach(n => {
      n.x = W/2 + (Math.random()-0.5) * W * 0.6;
      n.y = H/2 + (Math.random()-0.5) * H * 0.6;
      n.vx = 0; n.vy = 0;
      nodeMap[n.id] = n;
    });

    // Force simulation (manual)
    let frame = 0;
    let dragging = null;
    let offsetX = 0, offsetY = 0;
    let panX = 0, panY = 0;
    let zoom = 1;
    let isPanning = false;
    let panStart = {x:0, y:0};

    function simulate() {
      const alpha = Math.max(0.001, 0.3 * Math.exp(-frame * 0.008));
      frame++;

      nodes.forEach(n => {
        // Repulsion
        nodes.forEach(m => {
          if (n === m) return;
          const dx = n.x - m.x, dy = n.y - m.y;
          const dist = Math.sqrt(dx*dx + dy*dy) || 1;
          const force = Math.min(3000, 1500 / (dist * dist));
          n.vx += (dx / dist) * force * alpha * 0.5;
          n.vy += (dy / dist) * force * alpha * 0.5;
        });
        // Center gravity
        n.vx += (W/2 - n.x) * 0.002;
        n.vy += (H/2 - n.y) * 0.002;
      });

      edges.forEach(e => {
        const s = nodeMap[e.source], t = nodeMap[e.target];
        if (!s || !t) return;
        const dx = t.x - s.x, dy = t.y - s.y;
        const dist = Math.sqrt(dx*dx + dy*dy) || 1;
        const target_dist = 120;
        const force = (dist - target_dist) * 0.08 * alpha;
        const fx = (dx / dist) * force;
        const fy = (dy / dist) * force;
        s.vx += fx; s.vy += fy;
        t.vx -= fx; t.vy -= fy;
      });

      nodes.forEach(n => {
        if (n === dragging) return;
        n.vx *= 0.85; n.vy *= 0.85;
        n.x += n.vx; n.y += n.vy;
        n.x = Math.max(n.size, Math.min(W - n.size, n.x));
        n.y = Math.max(n.size, Math.min(H - n.size, n.y));
      });
    }

    function drawFrame() {
      if (frame < 200) simulate();
      ctx.clearRect(0, 0, W, H);
      ctx.save();
      ctx.translate(panX, panY);
      ctx.scale(zoom, zoom);

      // Draw edges
      edges.forEach(e => {
        const s = nodeMap[e.source], t = nodeMap[e.target];
        if (!s || !t) return;
        ctx.beginPath();
        ctx.moveTo(s.x, s.y);
        ctx.lineTo(t.x, t.y);
        ctx.strokeStyle = 'rgba(0,212,255,0.15)';
        ctx.lineWidth = 1;
        ctx.stroke();
        // Arrowhead
        const ang = Math.atan2(t.y - s.y, t.x - s.x);
        const ar = t.size + 2;
        ctx.beginPath();
        ctx.moveTo(t.x - ar * Math.cos(ang), t.y - ar * Math.sin(ang));
        ctx.lineTo(
          t.x - (ar+8) * Math.cos(ang) + 4 * Math.cos(ang + Math.PI/2),
          t.y - (ar+8) * Math.sin(ang) + 4 * Math.sin(ang + Math.PI/2)
        );
        ctx.lineTo(
          t.x - (ar+8) * Math.cos(ang) - 4 * Math.cos(ang + Math.PI/2),
          t.y - (ar+8) * Math.sin(ang) - 4 * Math.sin(ang + Math.PI/2)
        );
        ctx.closePath();
        ctx.fillStyle = 'rgba(0,212,255,0.3)';
        ctx.fill();
      });

      // Draw nodes
      nodes.forEach(n => {
        const isHub = n.group === 'primary';
        const color = isHub ? '#00d4ff' : '#475569';
        const glow = isHub ? 'rgba(0,212,255,0.3)' : 'rgba(100,116,139,0.2)';
        // Glow
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.size * 1.6, 0, Math.PI * 2);
        ctx.fillStyle = glow;
        ctx.fill();
        // Node
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.size, 0, Math.PI * 2);
        ctx.fillStyle = isHub ? 'rgba(0,212,255,0.2)' : 'rgba(71,85,105,0.3)';
        ctx.strokeStyle = color;
        ctx.lineWidth = isHub ? 2 : 1;
        ctx.fill();
        ctx.stroke();
        // Label (only primary)
        if (isHub || n.size > 14) {
          ctx.fillStyle = '#cbd5e1';
          ctx.font = `${Math.max(9, Math.min(12, n.size * 0.8))}px Space Mono, monospace`;
          ctx.textAlign = 'center';
          ctx.fillText(n.label.slice(0,28) + (n.label.length>28?'…':''), n.x, n.y + n.size + 14);
        }
      });

      ctx.restore();
      requestAnimationFrame(drawFrame);
    }
    drawFrame();

    // Tooltip on hover
    canvas.addEventListener('mousemove', e => {
      const rect = canvas.getBoundingClientRect();
      const mx = (e.clientX - rect.left - panX) / zoom;
      const my = (e.clientY - rect.top - panY) / zoom;
      const hit = nodes.find(n => Math.hypot(n.x-mx, n.y-my) < n.size + 4);
      const tooltip = document.getElementById('cgTooltip');
      if (hit) {
        tooltip.style.display = 'block';
        tooltip.style.left = (e.clientX + 16) + 'px';
        tooltip.style.top = (e.clientY - 10) + 'px';
        tooltip.innerHTML = `
          <div style="font-family:'Orbitron',sans-serif;font-size:10px;color:#00d4ff;margin-bottom:6px">
            ${hit.group === 'primary' ? 'PRIMARY NODE' : 'CITED PAPER'}
          </div>
          <div style="color:#fff;font-size:11px;margin-bottom:6px;line-height:1.4">${hit.label}</div>
          <div style="color:#475569;font-size:10px">
            ${hit.year} · ${hit.citations.toLocaleString()} citations
          </div>
          ${hit.authors?.length ? `<div style="color:#64748b;font-size:10px;margin-top:3px">${hit.authors.join(', ')}</div>` : ''}
        `;
      } else {
        tooltip.style.display = 'none';
      }
    });

    // Drag nodes
    canvas.addEventListener('mousedown', e => {
      const rect = canvas.getBoundingClientRect();
      const mx = (e.clientX - rect.left - panX) / zoom;
      const my = (e.clientY - rect.top - panY) / zoom;
      dragging = nodes.find(n => Math.hypot(n.x-mx, n.y-my) < n.size + 4) || null;
    });
    canvas.addEventListener('mousemove', e => {
      if (!dragging) return;
      const rect = canvas.getBoundingClientRect();
      dragging.x = (e.clientX - rect.left - panX) / zoom;
      dragging.y = (e.clientY - rect.top - panY) / zoom;
    });
    canvas.addEventListener('mouseup', () => { dragging = null; });

    // Scroll to zoom
    canvas.addEventListener('wheel', e => {
      e.preventDefault();
      zoom = Math.max(0.3, Math.min(3, zoom - e.deltaY * 0.001));
    });

    // Stats
    const stats = document.getElementById('cgStats');
    if (stats && data.stats) {
      stats.innerHTML = [
        ['Nodes', data.stats.total_nodes],
        ['Edges', data.stats.total_edges],
        ['Most Cited', data.stats.most_cited?.slice(0,30) || '—']
      ].map(([l,v]) => `
        <div class="score-card" style="padding:12px 20px;text-align:left">
          <div style="font-size:10px;color:#475569;font-family:'Orbitron',sans-serif">${l}</div>
          <div style="font-size:14px;color:#00d4ff;font-weight:700;margin-top:4px">${v}</div>
        </div>
      `).join('');
    }
  }

  function resetZoom() {
    // re-render clears state
  }

  function _mockGraph(query) {
    const nodes = Array.from({length:14}, (_,i) => ({
      id:`p${i}`, label:`${query.slice(0,20)} Paper ${i+1}`,
      year: 2019+i%6, citations: Math.max(0,(13-i)*28),
      authors:[`Author ${i+1}`], size: Math.max(8, 36-i*2),
      group: i < 5 ? 'primary' : 'secondary'
    }));
    const edges = [];
    for(let i=1;i<14;i++) edges.push({source:`p${i}`,target:`p${Math.floor(i/2)}`,type:'cites'});
    return {nodes, edges, stats:{total_nodes:14, total_edges:edges.length, most_cited:nodes[0].label}};
  }

  return { render, fetch: fetch_it, resetZoom };
})();
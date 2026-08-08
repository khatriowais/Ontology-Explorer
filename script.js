/* =========================================================================
   PADĀRTHA INDEX — data model + force-directed graph + classifier + UI
   Pure vanilla JS. No build step, no external runtime dependencies.
   ========================================================================= */

const CATEGORY_COLORS = {
  dravya:   '#D4A24C',
  guna:     '#C1554A',
  karma:    '#4C9A8B',
  samanya:  '#6C6FB0',
  vishesha: '#B67B4A',
  samavaya: '#8B5FA3',
  abhava:   '#5B6270',
};

function categoryColor(catId){ return CATEGORY_COLORS[catId] || '#999'; }

/* ---------------------------- DATA MODEL ---------------------------- */

const ROOTS = [
  { id:'dravya', name:'Dravya', sanskrit:'द्रव्य', glyph:'द्र', meaning:'Substance',
    description:'The substrate that carries every quality and performs every action. Nine kinds of dravya make up the whole physical and mental world, from solid earth to the individual self.',
    importance:10, keywords:['substance','matter','object','thing','entity','stuff','material','physical'] },
  { id:'guna', name:'Guna', sanskrit:'गुण', glyph:'गु', meaning:'Quality',
    description:'A property that inheres permanently in a substance without moving on its own — colour, taste, number and cognition are all gunas riding inside some dravya.',
    importance:10, keywords:['quality','attribute','property','characteristic','trait','feature'] },
  { id:'karma', name:'Karma', sanskrit:'कर्म', glyph:'क', meaning:'Motion',
    description:'The physical activity a single substance performs — the direct mechanical cause behind things coming together or separating.',
    importance:10, keywords:['action','motion','movement','activity','work','doing'] },
  { id:'samanya', name:'Samanya', sanskrit:'सामान्य', glyph:'सा', meaning:'Universal',
    description:'The shared class-essence that lets many different particulars — every cow, every pot — be recognised as instances of one kind.',
    importance:10, keywords:['universal','generality','class','kind','category','common','shared'] },
  { id:'vishesha', name:'Vishesha', sanskrit:'विशेष', glyph:'वि', meaning:'Particularity',
    description:'The bare individuator that keeps two eternal, partless substances — two atoms, two selves — distinct even when they are identical in every other respect. Not itself further subdivided.',
    importance:9, keywords:['particularity','individuality','distinctness','uniqueness','specific'] },
  { id:'samavaya', name:'Samavaya', sanskrit:'समवाय', glyph:'सम', meaning:'Inherence',
    description:'The single permanent relation binding a whole to its parts, a substance to its qualities, and a universal to the individuals that share it. A single eternal relation, not further subdivided.',
    importance:9, keywords:['inherence','relation','connection','binding','tie','link'] },
  { id:'abhava', name:'Abhava', sanskrit:'अभाव', glyph:'अ', meaning:'Absence',
    description:'Non-existence itself, treated as a real object of knowledge — added by later Vaisheshika thinkers so the system could account for what is missing, destroyed, or impossible, not only what is present.',
    importance:8, keywords:['absence','non-existence','nothing','missing','negation','lack'] },
];

const SUBS = [
  // Dravya
  { id:'prithvi', category:'dravya', name:'Prithvi', sanskrit:'पृथ्वी', meaning:'Earth', importance:7,
    description:'Known chiefly by its unique quality of smell; every solid object owes its earthy character to this substance.',
    keywords:['earth','soil','ground','dust','land','fragrance of soil'] },
  { id:'ap', category:'dravya', name:'Ap', sanskrit:'अप्', meaning:'Water', importance:7,
    description:'Known through its unique quality of taste; the substance behind everything liquid and fluid.',
    keywords:['water','liquid','moisture','wet','taste','rain','ocean','river'] },
  { id:'tejas', category:'dravya', name:'Tejas', sanskrit:'तेजस्', meaning:'Fire', importance:7,
    description:'Known through its unique quality of colour and form; responsible for heat, light and visible brightness.',
    keywords:['fire','heat','flame','light','warmth','sun','bright','burning'] },
  { id:'vayu', category:'dravya', name:'Vayu', sanskrit:'वायु', meaning:'Air', importance:6,
    description:'Invisible and known only through the unique quality of touch; the substance behind wind and breath.',
    keywords:['air','wind','breeze','breath','gust','invisible'] },
  { id:'akasha', category:'dravya', name:'Akasha', sanskrit:'आकाश', meaning:'Ether', importance:6,
    description:'The single all-pervading substance whose unique quality is sound — space in the acoustic, not the geometric, sense.',
    keywords:['ether','sky','space','sound','acoustic','vibration'] },
  { id:'kala', category:'dravya', name:'Kala', sanskrit:'काल', meaning:'Time', importance:8,
    description:'One eternal, all-pervading substance behind every notion of before, after, and simultaneity.',
    keywords:['time','moment','duration','before','after','simultaneous','clock','past','future'] },
  { id:'dik', category:'dravya', name:'Dik', sanskrit:'दिक्', meaning:'Direction', importance:6,
    description:'One eternal, all-pervading substance behind every notion of near, far, and direction.',
    keywords:['direction','location','north','south','east','west','near','far'] },
  { id:'atman', category:'dravya', name:'Atman', sanskrit:'आत्मन्', meaning:'Self', importance:9,
    description:'The substance in which cognition, desire, aversion and effort actually inhere — the true experiencer behind every mental state.',
    keywords:['self','soul','consciousness','experiencer','spirit'] },
  { id:'manas', category:'dravya', name:'Manas', sanskrit:'मनस्', meaning:'Mind', importance:7,
    description:'An atomic, imperceptible internal substance that ferries sense-data to the self one item at a time.',
    keywords:['mind','thought','attention','mental','internal sense'] },

  // Guna
  { id:'rupa', category:'guna', name:'Rupa', sanskrit:'रूप', meaning:'Colour / Form', importance:6,
    description:'The visual quality perceived by the eye alone; every visible object shows some rupa.',
    keywords:['colour','color','form','shape','visual','appearance','hue'] },
  { id:'rasa', category:'guna', name:'Rasa', sanskrit:'रस', meaning:'Taste', importance:5,
    description:'The gustatory quality perceived by the tongue; sweetness and bitterness are both varieties of rasa.',
    keywords:['taste','flavor','flavour','sweet','bitter','sour','gustatory'] },
  { id:'gandha', category:'guna', name:'Gandha', sanskrit:'गन्ध', meaning:'Smell', importance:5,
    description:'The olfactory quality perceived by the nose; fragrance and stench are both varieties of gandha.',
    keywords:['smell','odor','odour','fragrance','scent','stench','aroma'] },
  { id:'sparsha', category:'guna', name:'Sparsha', sanskrit:'स्पर्श', meaning:'Touch', importance:5,
    description:'The tactile quality perceived by the skin; warmth, coolness and texture are all varieties of sparsha.',
    keywords:['touch','texture','feel','tactile','warm','cold','rough','smooth'] },
  { id:'shabda', category:'guna', name:'Shabda', sanskrit:'शब्द', meaning:'Sound', importance:6,
    description:'The auditory quality carried only by akasha; every word and note is a shabda.',
    keywords:['sound','noise','voice','music','tone','hearing','audio'] },
  { id:'sankhya', category:'guna', name:'Sankhya', sanskrit:'संख्या', meaning:'Number', importance:5,
    description:'The quality that lets a single object be counted as one, or a group be counted as many.',
    keywords:['number','count','quantity','numeral','amount'] },
  { id:'parimana', category:'guna', name:'Parimana', sanskrit:'परिमाण', meaning:'Magnitude', importance:5,
    description:'The quality of size, from the infinitesimal atom to the boundlessly large ether.',
    keywords:['size','magnitude','measure','big','small','extent','dimension'] },
  { id:'samyoga', category:'guna', name:'Samyoga', sanskrit:'संयोग', meaning:'Conjunction', importance:6,
    description:'A temporary contact between two otherwise separate substances, produced or ended by motion.',
    keywords:['conjunction','contact','touching','joined','combined','meeting'] },
  { id:'buddhi', category:'guna', name:'Buddhi', sanskrit:'बुद्धि', meaning:'Cognition', importance:8,
    description:'Any episode of knowing — perception, memory or inference — that occurs in the self.',
    keywords:['cognition','knowledge','understanding','awareness','perception','memory'] },

  // Karma
  { id:'utksepana', category:'karma', name:'Utksepana', sanskrit:'उत्क्षेपण', meaning:'Throwing Upward', importance:4,
    description:'Motion that carries a substance upward, away from the earth.',
    keywords:['throw up','toss','upward motion','rise','lift'] },
  { id:'avaksepana', category:'karma', name:'Avaksepana', sanskrit:'अवक्षेपण', meaning:'Throwing Downward', importance:4,
    description:'Motion that carries a substance downward, toward the earth.',
    keywords:['throw down','drop','downward motion','fall','descend'] },
  { id:'akuncana', category:'karma', name:'Akuncana', sanskrit:'आकुञ्चन', meaning:'Contraction', importance:4,
    description:'Motion that draws the parts of a substance closer together, as a hand curls into a fist.',
    keywords:['contraction','shrink','curl','bend','fold'] },
  { id:'prasarana', category:'karma', name:'Prasarana', sanskrit:'प्रसारण', meaning:'Expansion', importance:4,
    description:'Motion that spreads the parts of a substance further apart, as an arm extends outward.',
    keywords:['expansion','stretch','extend','spread','unfold'] },
  { id:'gamana', category:'karma', name:'Gamana', sanskrit:'गमन', meaning:'Locomotion', importance:6,
    description:"Any motion of translation not covered by the other four — walking, running, or travelling from one place to another.",
    keywords:['motion','movement','walk','run','locomotion','travel'] },

  // Samanya
  { id:'para-samanya', category:'samanya', name:'Para-samanya', sanskrit:'परसामान्य', meaning:'Existence', importance:7,
    description:"The broadest universal of all — mere 'existence' or 'being', shared by every substance, quality and motion without exception.",
    keywords:['existence','being','most general','everything'] },
  { id:'apara-samanya', category:'samanya', name:'Apara-samanya', sanskrit:'अपरसामान्य', meaning:'Class-nature', importance:6,
    description:"A narrower, nested universal such as 'cowness' or 'potness' that groups some things but excludes others.",
    keywords:['class','species','kind','type','cowness','category','grouping'] },

  // Abhava
  { id:'pragabhava', category:'abhava', name:'Pragabhava', sanskrit:'प्रागभाव', meaning:'Prior Absence', importance:5,
    description:"The absence of an effect in its material cause before that effect is produced — the pot's absence in the clay before it is thrown.",
    keywords:['prior absence','not yet','before creation'] },
  { id:'pradhvamsabhava', category:'abhava', name:'Pradhvamsabhava', sanskrit:'प्रध्वंसाभाव', meaning:'Posterior Absence', importance:5,
    description:"The absence of a thing after it has been destroyed — the pot's absence in its shards once it is broken.",
    keywords:['posterior absence','destroyed','broken','gone'] },
  { id:'anyonyabhava', category:'abhava', name:'Anyonyabhava', sanskrit:'अन्योन्याभाव', meaning:'Mutual Absence', importance:5,
    description:"The absence of one thing being identical to another — a cloth's simply not being a pot.",
    keywords:['mutual absence','difference','distinct','otherness'] },
  { id:'atyantabhava', category:'abhava', name:'Atyantabhava', sanskrit:'अत्यन्ताभाव', meaning:'Absolute Absence', importance:5,
    description:"The permanent absence of a thing in a location across all three times — fire's absence in a lake, now and always.",
    keywords:['absolute absence','never','impossible','permanent absence'] },
];

const ALL_CONCEPTS = [
  ...ROOTS.map(r => ({...r, isRoot:true, category:r.id})),
  ...SUBS.map(s => ({...s, isRoot:false})),
];
const CONCEPT_BY_ID = {};
ALL_CONCEPTS.forEach(c => CONCEPT_BY_ID[c.id] = c);

const LINKS = [
  ...SUBS.map(s => ({ source:s.id, target:s.category, type:'IS_A' })),
  { source:'prithvi', target:'gandha', type:'HAS_QUALITY' },
  { source:'ap', target:'rasa', type:'HAS_QUALITY' },
  { source:'tejas', target:'rupa', type:'HAS_QUALITY' },
  { source:'vayu', target:'sparsha', type:'HAS_QUALITY' },
  { source:'akasha', target:'shabda', type:'HAS_QUALITY' },
  { source:'atman', target:'buddhi', type:'HAS_QUALITY' },
  { source:'gamana', target:'samyoga', type:'CAUSES' },
  { source:'guna', target:'dravya', type:'DEPENDS_ON' },
  { source:'karma', target:'dravya', type:'DEPENDS_ON' },
  { source:'samavaya', target:'dravya', type:'RELATED_TO' },
  { source:'samavaya', target:'guna', type:'RELATED_TO' },
  { source:'samavaya', target:'karma', type:'RELATED_TO' },
  { source:'samavaya', target:'samanya', type:'RELATED_TO' },
  { source:'samanya', target:'vishesha', type:'OPPOSITE_OF' },
  { source:'apara-samanya', target:'vishesha', type:'SIMILAR_TO' },
  { source:'pragabhava', target:'pradhvamsabhava', type:'RELATED_TO' },
  { source:'anyonyabhava', target:'atyantabhava', type:'RELATED_TO' },
  { source:'manas', target:'atman', type:'RELATED_TO' },
  { source:'kala', target:'gamana', type:'RELATED_TO' },
  { source:'para-samanya', target:'samavaya', type:'RELATED_TO' },
];

/* ---------------------------- DEGREE / STATS ---------------------------- */

function computeDegreeMap(){
  const deg = {};
  ALL_CONCEPTS.forEach(c => deg[c.id] = 0);
  LINKS.forEach(l => { deg[l.source] = (deg[l.source]||0)+1; deg[l.target] = (deg[l.target]||0)+1; });
  return deg;
}

/* ---------------------------- FORCE LAYOUT ---------------------------- */

function computeLayout(nodes, links, width, height){
  const nodeById = {};
  nodes.forEach(n => nodeById[n.id] = n);
  const center = { x: width/2, y: height/2 };
  const roots = nodes.filter(n => n.isRoot);
  const rootRadius = Math.min(width,height) * 0.30;

  roots.forEach((r,i) => {
    const angle = (i/Math.max(roots.length,1)) * Math.PI*2 - Math.PI/2;
    r.anchorX = center.x + rootRadius*Math.cos(angle);
    r.anchorY = center.y + rootRadius*Math.sin(angle);
    r.x = r.anchorX; r.y = r.anchorY; r.vx = 0; r.vy = 0;
  });

  nodes.filter(n => !n.isRoot).forEach(n => {
    const parent = nodeById[n.category];
    const jAngle = Math.random()*Math.PI*2;
    const jR = 55 + Math.random()*70;
    const baseX = parent ? parent.anchorX : center.x;
    const baseY = parent ? parent.anchorY : center.y;
    n.x = baseX + Math.cos(jAngle)*jR;
    n.y = baseY + Math.sin(jAngle)*jR;
    n.vx = 0; n.vy = 0;
  });

  const iterations = 240;
  for(let it=0; it<iterations; it++){
    for(let i=0;i<nodes.length;i++){
      for(let j=i+1;j<nodes.length;j++){
        const a = nodes[i], b = nodes[j];
        let dx = a.x-b.x, dy = a.y-b.y;
        let distSq = dx*dx+dy*dy;
        if(distSq < 0.01){ dx = (Math.random()-0.5); dy = (Math.random()-0.5); distSq = 1; }
        const dist = Math.sqrt(distSq);
        if(dist < 320){
          const force = 1500/distSq;
          const fx = (dx/dist)*force, fy = (dy/dist)*force;
          if(!a.isRoot){ a.vx += fx; a.vy += fy; }
          if(!b.isRoot){ b.vx -= fx; b.vy -= fy; }
        }
      }
    }
    links.forEach(l => {
      const a = nodeById[l.source], b = nodeById[l.target];
      if(!a || !b) return;
      let dx = b.x-a.x, dy = b.y-a.y;
      const dist = Math.sqrt(dx*dx+dy*dy) || 1;
      const rest = l.type === 'IS_A' ? 100 : 155;
      const force = (dist-rest) * 0.02;
      const fx = (dx/dist)*force, fy = (dy/dist)*force;
      if(!a.isRoot){ a.vx += fx; a.vy += fy; }
      if(!b.isRoot){ b.vx -= fx; b.vy -= fy; }
    });
    nodes.forEach(n => {
      if(n.isRoot) return;
      const parent = nodeById[n.category];
      if(parent){
        n.vx += (parent.anchorX - n.x) * 0.0035;
        n.vy += (parent.anchorY - n.y) * 0.0035;
      }
      n.vx += (center.x - n.x) * 0.0005;
      n.vy += (center.y - n.y) * 0.0005;
    });
    nodes.forEach(n => {
      if(n.isRoot) return;
      n.vx *= 0.82; n.vy *= 0.82;
      n.x += n.vx; n.y += n.vy;
    });
  }
}

/* ---------------------------- SVG GRAPH RENDER ---------------------------- */

function renderGraph(container, nodesInput, linksInput, opts){
  opts = opts || {};
  const width = 1000, height = opts.height || 620;
  container.innerHTML = '';
  const svgNS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(svgNS, 'svg');
  svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
  container.appendChild(svg);

  const nodeById = {};
  nodesInput.forEach(n => nodeById[n.id] = n);
  computeLayout(nodesInput, linksInput, width, height);

  const g = document.createElementNS(svgNS, 'g');
  svg.appendChild(g);

  const validLinks = linksInput.filter(l => nodeById[l.source] && nodeById[l.target]);

  validLinks.forEach(l => {
    const a = nodeById[l.source], b = nodeById[l.target];
    const line = document.createElementNS(svgNS, 'line');
    line.setAttribute('x1', a.x); line.setAttribute('y1', a.y);
    line.setAttribute('x2', b.x); line.setAttribute('y2', b.y);
    line.setAttribute('stroke', 'rgba(230,214,196,0.22)');
    line.setAttribute('stroke-width', l.type === 'IS_A' ? 1.4 : 1);
    if(l.type !== 'IS_A') line.setAttribute('stroke-dasharray', '3,3');
    g.appendChild(line);
    l._el = line;
  });

  nodesInput.forEach(n => {
    const nodeG = document.createElementNS(svgNS, 'g');
    nodeG.setAttribute('data-node', '1');
    nodeG.setAttribute('transform', `translate(${n.x},${n.y})`);
    const r = n.isRoot ? 25 : 12 + (n.importance||5) * 0.8;
    const circle = document.createElementNS(svgNS, 'circle');
    circle.setAttribute('r', r);
    circle.setAttribute('fill', categoryColor(n.category));
    circle.setAttribute('fill-opacity', n.isRoot ? '1' : '0.85');
    circle.setAttribute('stroke', n.isRoot ? 'rgba(255,255,255,0.35)' : 'rgba(0,0,0,0.35)');
    circle.setAttribute('stroke-width', n.isRoot ? 2 : 1);
    nodeG.appendChild(circle);

    if(opts.highlightIds && opts.highlightIds.has(n.id)){
      const ring = document.createElementNS(svgNS, 'circle');
      ring.setAttribute('r', r+5);
      ring.setAttribute('fill', 'none');
      ring.setAttribute('stroke', '#EDE6DC');
      ring.setAttribute('stroke-width', 1.5);
      ring.setAttribute('stroke-dasharray', '2,3');
      nodeG.appendChild(ring);
    }

    const label = document.createElementNS(svgNS, 'text');
    label.setAttribute('text-anchor', 'middle');
    label.setAttribute('y', r + 13);
    label.setAttribute('fill', '#EDE6DC');
    label.setAttribute('font-size', n.isRoot ? '13' : '10');
    label.setAttribute('font-family', 'IBM Plex Sans, sans-serif');
    label.setAttribute('font-weight', n.isRoot ? '700' : '500');
    label.textContent = n.name;
    nodeG.appendChild(label);

    g.appendChild(nodeG);
    n._el = nodeG;

    nodeG.addEventListener('click', (e) => {
      e.stopPropagation();
      if(opts.onNodeClick) opts.onNodeClick(n);
    });

    if(opts.interactive !== false){
      makeDraggable(nodeG, n, svg, g, validLinks, nodeById);
    }
  });

  setupPanZoom(svg, g);
  return svg;
}

function makeDraggable(nodeG, n, svg, g, links, nodeById){
  let dragging = false;
  nodeG.style.cursor = 'grab';

  function toLocal(evt){
    const pt = svg.createSVGPoint();
    pt.x = evt.clientX; pt.y = evt.clientY;
    const ctm = g.getScreenCTM();
    if(!ctm) return {x:n.x, y:n.y};
    return pt.matrixTransform(ctm.inverse());
  }

  nodeG.addEventListener('pointerdown', (e) => {
    e.stopPropagation();
    dragging = true;
    nodeG.setPointerCapture(e.pointerId);
    nodeG.style.cursor = 'grabbing';
  });
  nodeG.addEventListener('pointermove', (e) => {
    if(!dragging) return;
    const loc = toLocal(e);
    n.x = loc.x; n.y = loc.y;
    nodeG.setAttribute('transform', `translate(${n.x},${n.y})`);
    links.forEach(l => {
      if(!l._el) return;
      if(l.source === n.id){ l._el.setAttribute('x1', n.x); l._el.setAttribute('y1', n.y); }
      if(l.target === n.id){ l._el.setAttribute('x2', n.x); l._el.setAttribute('y2', n.y); }
    });
  });
  nodeG.addEventListener('pointerup', (e) => {
    dragging = false;
    nodeG.style.cursor = 'grab';
  });
}

function setupPanZoom(svg, g){
  let scale = 1, tx = 0, ty = 0;
  let panning = false, startX = 0, startY = 0, startTx = 0, startTy = 0;

  function apply(){
    g.setAttribute('transform', `translate(${tx},${ty}) scale(${scale})`);
  }

  svg.addEventListener('wheel', (e) => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? -0.08 : 0.08;
    scale = Math.min(2.4, Math.max(0.5, scale + delta));
    apply();
  }, { passive:false });

  svg.addEventListener('pointerdown', (e) => {
    if(e.target.closest && e.target.closest('[data-node]')) return;
    panning = true;
    startX = e.clientX; startY = e.clientY;
    startTx = tx; startTy = ty;
    svg.style.cursor = 'grabbing';
  });
  window.addEventListener('pointermove', (e) => {
    if(!panning) return;
    tx = startTx + (e.clientX - startX);
    ty = startTy + (e.clientY - startY);
    apply();
  });
  window.addEventListener('pointerup', () => { panning = false; svg.style.cursor = 'grab'; });
}

/* ---------------------------- CLASSIFIER ---------------------------- */

function classifyText(text){
  const lower = text.toLowerCase().trim();
  if(!lower) return { scores:{}, rootTotals:{} };
  const words = (lower.match(/[a-zA-Z']+/g) || []).filter(w => w.length > 2);
  const scores = {};

  ALL_CONCEPTS.forEach(c => {
    let score = 0;
    (c.keywords || []).forEach(k => {
      if(lower.includes(k.toLowerCase())) score += 3;
    });
    if(lower.includes(c.name.toLowerCase())) score += 4;
    if(lower.includes(c.meaning.toLowerCase())) score += 3;
    if(lower.includes(c.sanskrit)) score += 4;
    const descLower = c.description.toLowerCase();
    words.forEach(w => {
      if(descLower.includes(w)) score += 0.4;
    });
    if(score > 0) scores[c.id] = score;
  });

  const rootTotals = {};
  ROOTS.forEach(r => rootTotals[r.id] = 0);
  Object.keys(scores).forEach(id => {
    const c = CONCEPT_BY_ID[id];
    const rootId = c.isRoot ? c.id : c.category;
    rootTotals[rootId] = (rootTotals[rootId] || 0) + scores[id];
  });

  return { scores, rootTotals };
}

/* ---------------------------- SMALL UI HELPERS ---------------------------- */

function el(tag, cls, html){
  const e = document.createElement(tag);
  if(cls) e.className = cls;
  if(html !== undefined) e.innerHTML = html;
  return e;
}

function renderBarChartHTML(container, rows, opts){
  opts = opts || {};
  container.innerHTML = '';
  const maxVal = opts.max || Math.max(1, ...rows.map(r => r.value));
  rows.forEach(r => {
    const row = el('div', 'bar-chart-row');
    const label = el('div', 'bar-chart-label');
    const dot = el('span', 'cat-dot'); dot.style.background = r.color;
    label.appendChild(dot);
    label.appendChild(document.createTextNode(r.label));
    const track = el('div', 'bar-chart-track');
    const fill = el('div', 'bar-chart-fill');
    fill.style.width = Math.max(2, (r.value/maxVal)*100) + '%';
    fill.style.background = r.color;
    track.appendChild(fill);
    const val = el('div', 'bar-chart-val', String(opts.decimals ? r.value.toFixed(1) : Math.round(r.value)));
    row.appendChild(label); row.appendChild(track); row.appendChild(val);
    container.appendChild(row);
  });
}

/* ---------------------------- PAGE: LANDING ---------------------------- */

function renderLanding(){
  const grid = document.getElementById('periodic-grid');
  grid.innerHTML = '';
  ROOTS.forEach((r, i) => {
    const tile = el('div', 'element-tile');
    tile.style.setProperty('--cat-color', categoryColor(r.id));
    tile.innerHTML = `
      <span class="element-index">${String(i+1).padStart(2,'0')}</span>
      <span class="element-glyph">${r.sanskrit}</span>
      <div>
        <div class="element-name">${r.name}</div>
        <div class="element-meaning">${r.meaning}</div>
      </div>`;
    tile.addEventListener('click', () => {
      navigate('explorer');
      setTimeout(() => selectNode(r.id), 60);
    });
    grid.appendChild(tile);
  });

  document.getElementById('stat-concepts').textContent = ALL_CONCEPTS.length;
  document.getElementById('stat-relationships').textContent = LINKS.length;
}

/* ---------------------------- PAGE: DASHBOARD ---------------------------- */

function renderDashboard(){
  document.getElementById('d-total-concepts').textContent = ALL_CONCEPTS.length;
  document.getElementById('d-total-rel').textContent = LINKS.length;
  const n = ALL_CONCEPTS.length;
  const possible = n*(n-1)/2;
  const density = ((LINKS.length/possible)*100).toFixed(1);
  document.getElementById('d-density').textContent = density + '%';

  const wrap = document.getElementById('dash-graph-wrap');
  renderGraph(wrap, ALL_CONCEPTS.map(c=>({...c})), LINKS, { height: 460, onNodeClick: (n)=>{ navigate('explorer'); setTimeout(()=>selectNode(n.id),60); } });

  const deg = computeDegreeMap();
  const top = ALL_CONCEPTS.slice().sort((a,b)=>deg[b.id]-deg[a.id]).slice(0,6);
  const list = document.getElementById('top-connected-list');
  list.innerHTML = '';
  top.forEach(c => {
    const li = el('li');
    li.innerHTML = `<span class="rank-name"><span class="cat-dot" style="background:${categoryColor(c.category)}"></span>${c.name}</span><span class="rank-count">${deg[c.id]} links</span>`;
    list.appendChild(li);
  });

  const recentList = document.getElementById('recent-search-list');
  if(window._recentClassifications && window._recentClassifications.length){
    recentList.innerHTML = '';
    window._recentClassifications.slice(0,6).forEach(r => {
      const li = el('li');
      li.innerHTML = `<span class="rank-name"><span class="cat-dot" style="background:${categoryColor(r.topCategory)}"></span>"${r.text}"</span><span class="rank-count">${r.topLabel}</span>`;
      recentList.appendChild(li);
    });
  }
}

/* ---------------------------- PAGE: EXPLORER ---------------------------- */

let explorerActiveCategories = new Set(ROOTS.map(r=>r.id));

function renderCategoryChips(){
  const row = document.getElementById('category-chips');
  row.innerHTML = '';
  ROOTS.forEach(r => {
    const chip = el('button', 'chip' + (explorerActiveCategories.has(r.id) ? ' active' : ''));
    chip.style.setProperty('--cat-color', categoryColor(r.id));
    chip.textContent = r.name;
    chip.addEventListener('click', () => {
      if(explorerActiveCategories.has(r.id)) explorerActiveCategories.delete(r.id);
      else explorerActiveCategories.add(r.id);
      renderCategoryChips();
      renderExplorerGraph();
    });
    row.appendChild(chip);
  });
}

function renderExplorerGraph(){
  const nodes = ALL_CONCEPTS.filter(c => explorerActiveCategories.has(c.category)).map(c=>({...c}));
  const ids = new Set(nodes.map(n=>n.id));
  const links = LINKS.filter(l => ids.has(l.source) && ids.has(l.target));
  const wrap = document.getElementById('explorer-graph-wrap');
  renderGraph(wrap, nodes, links, { height: 520, onNodeClick: (n) => selectNode(n.id) });
}

function selectNode(id){
  const c = CONCEPT_BY_ID[id];
  if(!c) return;
  if(!explorerActiveCategories.has(c.category)){
    explorerActiveCategories.add(c.category);
    renderCategoryChips();
    renderExplorerGraph();
  }
  const panel = document.getElementById('detail-panel');
  const deg = computeDegreeMap();
  const related = LINKS.filter(l => l.source === id || l.target === id).map(l => {
    const otherId = l.source === id ? l.target : l.source;
    const other = CONCEPT_BY_ID[otherId];
    const dir = l.source === id ? '→' : '←';
    return { other, type: l.type, dir };
  });

  panel.innerHTML = `
    <p class="detail-eyebrow">${c.isRoot ? 'Root category' : 'Sub-category of ' + CONCEPT_BY_ID[c.category].name}</p>
    <div class="detail-glyph" style="color:${categoryColor(c.category)}">${c.sanskrit}</div>
    <div class="detail-title">${c.name}</div>
    <div class="detail-meaning">${c.meaning}</div>
    <p class="detail-desc">${c.description}</p>
    <div class="detail-row"><span>Importance</span><span class="importance-bar-track"><span class="importance-bar-fill" style="width:${c.importance*10}%; background:${categoryColor(c.category)}"></span></span></div>
    <div class="detail-row"><span>Connections</span><span>${deg[c.id]||0}</span></div>
    <div class="detail-rel-title">Relationships</div>
    ${related.length ? related.map(r => `<div class="detail-rel-item"><span>${r.dir} ${r.other ? r.other.name : '—'}</span><span class="rel-type-tag">${r.type}</span></div>`).join('') : '<p class="muted-line">No direct relationships recorded.</p>'}
  `;
}

/* ---------------------------- PAGE: ANALYZER / CLASSIFIER ---------------------------- */

function runClassification(){
  const input = document.getElementById('classify-input');
  const text = input.value;
  const { scores, rootTotals } = classifyText(text);

  const breakdownEl = document.getElementById('breakdown-chart');
  const matchedEl = document.getElementById('matched-list');
  const graphWrap = document.getElementById('analyzer-graph-wrap');

  const totalScore = Object.values(rootTotals).reduce((a,b)=>a+b, 0);

  if(!text.trim() || totalScore === 0){
    breakdownEl.innerHTML = '<p class="muted-line">No strong match found. Try a sentence using everyday words for substance, quality, motion, class, or absence — e.g. "the fire\'s warmth and colour filled the room".</p>';
    matchedEl.innerHTML = '<p class="muted-line">No Padārthas matched this input.</p>';
    graphWrap.innerHTML = '<p class="muted-line">Nothing to graph yet — run a classification with a matching sentence.</p>';
    return;
  }

  breakdownEl.innerHTML = '';
  ROOTS.slice().sort((a,b)=>rootTotals[b.id]-rootTotals[a.id]).forEach(r => {
    const pct = (rootTotals[r.id]/totalScore) * 100;
    const row = el('div', 'breakdown-row');
    row.innerHTML = `
      <div class="breakdown-label"><span class="cat-dot" style="background:${categoryColor(r.id)}"></span>${r.name}</div>
      <div class="breakdown-track"><div class="breakdown-fill" style="width:${pct}%; background:${categoryColor(r.id)}"></div></div>
      <div class="breakdown-pct">${pct.toFixed(1)}%</div>`;
    breakdownEl.appendChild(row);
  });

  const matchedIds = Object.keys(scores).sort((a,b)=>scores[b]-scores[a]).slice(0, 10);
  const maxScore = scores[matchedIds[0]] || 1;
  matchedEl.innerHTML = '';
  matchedIds.forEach(id => {
    const c = CONCEPT_BY_ID[id];
    const conf = Math.round((scores[id]/maxScore) * 100);
    const item = el('div', 'matched-item');
    item.innerHTML = `
      <div>
        <div class="matched-name"><span class="cat-dot" style="background:${categoryColor(c.category)}"></span>${c.name}${c.isRoot ? ' (root)' : ''}</div>
        <div class="matched-meaning">${c.meaning}</div>
      </div>
      <div class="matched-conf">${conf}%</div>`;
    matchedEl.appendChild(item);
  });

  const graphIds = new Set(matchedIds);
  matchedIds.forEach(id => { const c = CONCEPT_BY_ID[id]; if(!c.isRoot) graphIds.add(c.category); });
  const graphNodes = ALL_CONCEPTS.filter(c => graphIds.has(c.id)).map(c=>({...c}));
  const graphLinks = LINKS.filter(l => graphIds.has(l.source) && graphIds.has(l.target));
  renderGraph(graphWrap, graphNodes, graphLinks, { height: 320, highlightIds: new Set(matchedIds) });

  const topRoot = ROOTS.slice().sort((a,b)=>rootTotals[b.id]-rootTotals[a.id])[0];
  window._recentClassifications = window._recentClassifications || [];
  window._recentClassifications.unshift({
    text: text.length > 38 ? text.slice(0,38)+'…' : text,
    topCategory: topRoot.id,
    topLabel: topRoot.name + ' ' + ((rootTotals[topRoot.id]/totalScore)*100).toFixed(0) + '%'
  });
  window._recentClassifications = window._recentClassifications.slice(0,8);
}

/* ---------------------------- PAGE: ANALYTICS ---------------------------- */

function renderAnalytics(){
  const distRows = ROOTS.map(r => ({
    label: r.name,
    value: SUBS.filter(s => s.category === r.id).length,
    color: categoryColor(r.id)
  }));
  renderBarChartHTML(document.getElementById('chart-distribution'), distRows);

  const impRows = ROOTS.map(r => {
    const subs = SUBS.filter(s => s.category === r.id);
    const avg = subs.length ? subs.reduce((a,s)=>a+s.importance,0)/subs.length : r.importance;
    return { label: r.name, value: avg, color: categoryColor(r.id) };
  });
  renderBarChartHTML(document.getElementById('chart-importance'), impRows, { decimals:true, max:10 });

  const relTypes = {};
  LINKS.forEach(l => relTypes[l.type] = (relTypes[l.type]||0)+1);
  const relRows = Object.keys(relTypes).map(t => ({ label:t.replace(/_/g,' '), value:relTypes[t], color:'#D4A24C' }));
  renderBarChartHTML(document.getElementById('chart-reltype'), relRows);

  const deg = computeDegreeMap();
  const topRows = ALL_CONCEPTS.slice().sort((a,b)=>deg[b.id]-deg[a.id]).slice(0,8)
    .map(c => ({ label:c.name, value: deg[c.id], color: categoryColor(c.category) }));
  renderBarChartHTML(document.getElementById('chart-topconnected'), topRows);
}

/* ---------------------------- ROUTING ---------------------------- */

const PAGE_TITLES = { dashboard:'Dashboard', explorer:'Ontology Explorer', analyzer:'Sentence Classifier', analytics:'Index Analytics' };

function navigate(page){
  if(page === 'landing'){
    document.getElementById('page-landing').classList.add('active');
    document.getElementById('app-shell').classList.remove('active');
    return;
  }
  document.getElementById('page-landing').classList.remove('active');
  document.getElementById('app-shell').classList.add('active');

  document.querySelectorAll('.page-panel').forEach(p => p.classList.remove('active'));
  document.getElementById('page-' + page).classList.add('active');

  document.querySelectorAll('.nav-item').forEach(b => b.classList.toggle('active', b.dataset.page === page));
  document.getElementById('page-title').textContent = PAGE_TITLES[page] || page;

  if(page === 'dashboard') renderDashboard();
  if(page === 'explorer') renderExplorerGraph();
  if(page === 'analytics') renderAnalytics();
}

/* ---------------------------- INIT ---------------------------- */

document.addEventListener('DOMContentLoaded', () => {
  renderLanding();
  renderCategoryChips();

  document.querySelectorAll('[data-goto]').forEach(elm => {
    elm.addEventListener('click', () => navigate(elm.dataset.goto));
  });

  document.getElementById('classify-btn').addEventListener('click', runClassification);
  document.getElementById('classify-input').addEventListener('keydown', (e) => {
    if(e.key === 'Enter' && (e.ctrlKey || e.metaKey)) runClassification();
  });

  document.getElementById('theme-toggle').addEventListener('click', () => {
    const html = document.documentElement;
    const isLight = html.getAttribute('data-theme') === 'light';
    html.setAttribute('data-theme', isLight ? 'dark' : 'light');
  });

  document.getElementById('global-search').addEventListener('keydown', (e) => {
    if(e.key !== 'Enter') return;
    const q = e.target.value.toLowerCase().trim();
    if(!q) return;
    const found = ALL_CONCEPTS.find(c => c.name.toLowerCase().includes(q) || c.meaning.toLowerCase().includes(q));
    if(found){
      navigate('explorer');
      setTimeout(() => selectNode(found.id), 60);
    }
  });
});

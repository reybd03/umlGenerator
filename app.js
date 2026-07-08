// Initialize Mermaid with Dark Mode configuration
mermaid.initialize({
  startOnLoad: false,
  theme: 'dark',
  securityLevel: 'loose',
  themeVariables: {
    background: '#11131f',
    primaryColor: '#6366f1',
    primaryTextColor: '#f3f4f6',
    lineColor: '#3b82f6',
    secondaryColor: '#0b0d19',
    tertiaryColor: '#1b1e32'
  }
});

// App State
const state = {
  activeTemplateType: 'flowchart',
  zoom: 1,
  panX: 0,
  panY: 0,
  isDragging: false,
  startX: 0,
  startY: 0,
  currentFilename: 'my-diagram.mermaid',
  
  // Data models for the Visual Builder
  flowchart: {
    direction: 'TD',
    nodes: [
      { id: 'A', text: 'Start', shape: 'square' },
      { id: 'B', text: 'Is it working?', shape: 'rhombus' },
      { id: 'C', text: 'Success!', shape: 'round' },
      { id: 'D', text: 'Debug Code', shape: 'square' }
    ],
    links: [
      { from: 'A', to: 'B', text: '' },
      { from: 'B', to: 'C', text: 'Yes' },
      { from: 'B', to: 'D', text: 'No' },
      { from: 'D', to: 'A', text: 'Retry' }
    ]
  },
  
  classDiag: {
    classes: [
      { name: 'User', attributes: ['String username', 'String email'], methods: ['login() void', 'logout() void'] },
      { name: 'Admin', attributes: ['String privileges'], methods: ['deleteUser() void'] }
    ],
    relations: [
      { classA: 'User', type: '<|--', classB: 'Admin', label: 'inherits' }
    ]
  },
  
  sequence: {
    participants: ['Client', 'AuthServer', 'Database'],
    messages: [
      { from: 'Client', to: 'AuthServer', style: '->>', text: 'POST /login (credentials)' },
      { from: 'AuthServer', to: 'Database', style: '->>', text: 'Query User' },
      { from: 'Database', to: 'AuthServer', style: '-->>', text: 'User Records' },
      { from: 'AuthServer', to: 'Client', style: '-->>', text: '200 OK (JWT Token)' }
    ]
  },
  
  erd: {
    entities: [
      { name: 'CUSTOMER', fields: ['int id PK', 'string name', 'string email'] },
      { name: 'ORDER', fields: ['int id PK', 'int customer_id FK', 'date created_at'] }
    ],
    relations: [
      { entityA: 'CUSTOMER', cardA: '||', cardB: 'o{', entityB: 'ORDER', label: 'places' }
    ]
  },
  
  stateDiag: {
    states: [
      { name: 'Idle', description: 'Waiting for input' },
      { name: 'Processing', description: 'Running calculations' },
      { name: 'ErrorState', description: 'Failed state' }
    ],
    transitions: [
      { from: '[*]', to: 'Idle', label: '' },
      { from: 'Idle', to: 'Processing', label: 'Start Trigger' },
      { from: 'Processing', to: 'Idle', label: 'Complete' },
      { from: 'Processing', to: 'ErrorState', label: 'Exception' },
      { from: 'ErrorState', to: 'Idle', label: 'Reset' }
    ]
  },
  
  gantt: {
    title: 'Software Project',
    tasks: [
      { section: 'Design', name: 'UI Mockups', id: 't1', start: '2026-06-01', duration: '5d' },
      { section: 'Design', name: 'Database Schema', id: 't2', start: 'after t1', duration: '3d' },
      { section: 'Development', name: 'Backend APIs', id: 't3', start: 'after t2', duration: '10d' },
      { section: 'Development', name: 'Frontend App', id: 't4', start: 'after t3', duration: '8d' }
    ]
  }
};

// Templates Markdown/Mermaid representations
const templates = {
  flowchart: `flowchart TD
    A[Start] --> B{Is it working?}
    B -- Yes --> C(Success!)
    B -- No --> D[Debug Code]
    D --> A`,
    
  class: `classDiagram
    class User {
        +String username
        +String email
        +login() void
        +logout() void
    }
    class Admin {
        +String privileges
        +deleteUser() void
    }
    User <|-- Admin : inherits`,
    
  sequence: `sequenceDiagram
    Client->>AuthServer: POST /login (credentials)
    AuthServer->>Database: Query User
    Database-->>AuthServer: User Records
    AuthServer-->>Client: 200 OK (JWT Token)`,
    
  erd: `erDiagram
    CUSTOMER ||--o{ ORDER : places
    CUSTOMER {
        int id PK
        string name
        string email
    }
    ORDER {
        int id PK
        int customer_id FK
        date created_at
    }`,
    
  state: `stateDiagram-v2
    [*] --> Idle
    Idle --> Processing : Start Trigger
    Processing --> Idle : Complete
    Processing --> ErrorState : Exception
    ErrorState --> Idle : Reset`,
    
  gantt: `gantt
    title Software Project
    dateFormat YYYY-MM-DD
    section Design
    UI Mockups :t1, 2026-06-01, 5d
    Database Schema :t2, after t1, 3d
    section Development
    Backend APIs :t3, after t2, 10d
    Frontend App :t4, after t3, 8d`
};

// DOM Elements
const elements = {
  codeEditor: document.getElementById('mermaid-code'),
  preview: document.getElementById('mermaid-preview'),
  canvasWrapper: document.getElementById('canvas-wrapper'),
  errorBanner: document.getElementById('mermaid-error'),
  errorMessage: document.getElementById('error-message'),
  btnFormat: document.getElementById('btn-format'),
  
  // Header Actions
  filenameInput: document.getElementById('filename-input'),
  btnSave: document.getElementById('btn-save'),
  loadDropdown: document.getElementById('load-dropdown'),
  btnCopyCode: document.getElementById('btn-copy-code'),
  btnExportSvg: document.getElementById('btn-export-svg'),
  btnExportPng: document.getElementById('btn-export-png'),
  
  // Navigation / Tabs
  tabEditor: document.getElementById('tab-editor'),
  tabBuilder: document.getElementById('tab-builder'),
  btnTabBuilder: document.getElementById('btn-tab-builder'),
  
  // Zoom Controls
  btnZoomIn: document.getElementById('btn-zoom-in'),
  btnZoomOut: document.getElementById('btn-zoom-out'),
  btnZoomReset: document.getElementById('btn-zoom-reset'),
  btnPanReset: document.getElementById('btn-pan-reset'),
  
  // Visual Builder form
  builderForm: document.getElementById('visual-builder-form'),
  
  // Notification
  notification: document.getElementById('notification'),
  notificationText: document.getElementById('notification-text')
};

// Debounce Timer for live preview rendering
let renderTimeout = null;

// Initialize Application
window.addEventListener('DOMContentLoaded', () => {
  setupEventListeners();
  loadTemplate('flowchart');
  loadDiagramList();
  lucide.createIcons();
});

// Event Listeners Configuration
function setupEventListeners() {
  // Live Editor Typing
  elements.codeEditor.addEventListener('input', () => {
    debounceRender();
  });

  // Tab Switch logic
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const tabId = btn.getAttribute('data-tab');
      
      document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
      
      btn.classList.add('active');
      document.getElementById(tabId).classList.add('active');
      
      if (tabId === 'tab-builder') {
        buildFormUI();
      }
    });
  });

  // Template Buttons
  document.querySelectorAll('.tpl-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const type = btn.getAttribute('data-type');
      loadTemplate(type);
      
      // Update template button active state
      document.querySelectorAll('.tpl-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
    });
  });

  // Format Code
  elements.btnFormat.addEventListener('click', formatCode);

  // Save to Disk
  elements.btnSave.addEventListener('click', saveDiagram);

  // Load from Disk
  elements.loadDropdown.addEventListener('change', loadDiagram);

  // Export Controls
  elements.btnCopyCode.addEventListener('click', copyCode);
  elements.btnExportSvg.addEventListener('click', exportSVG);
  elements.btnExportPng.addEventListener('click', exportPNG);

  // Zoom & Pan Events
  elements.btnZoomIn.addEventListener('click', () => adjustZoom(0.1));
  elements.btnZoomOut.addEventListener('click', () => adjustZoom(-0.1));
  elements.btnZoomReset.addEventListener('click', () => {
    state.zoom = 1;
    applyTransform();
  });
  elements.btnPanReset.addEventListener('click', () => {
    state.panX = 0;
    state.panY = 0;
    applyTransform();
  });

  // Zoom & Pan Mouse Interactions on Canvas
  elements.canvasWrapper.addEventListener('mousedown', (e) => {
    if (e.target.closest('.canvas-controls') || e.target.closest('.error-banner')) return;
    state.isDragging = true;
    state.startX = e.clientX - state.panX;
    state.startY = e.clientY - state.panY;
  });

  window.addEventListener('mousemove', (e) => {
    if (!state.isDragging) return;
    state.panX = e.clientX - state.startX;
    state.panY = e.clientY - state.startY;
    applyTransform();
  });

  window.addEventListener('mouseup', () => {
    state.isDragging = false;
  });

  elements.canvasWrapper.addEventListener('wheel', (e) => {
    e.preventDefault();
    const zoomFactor = 0.05;
    const delta = e.deltaY < 0 ? 1 : -1;
    adjustZoom(delta * zoomFactor);
  }, { passive: false });
}

// Show Alert/Notification
function showNotification(text, type = 'success') {
  elements.notificationText.innerText = text;
  
  const icon = elements.notification.querySelector('.notif-icon');
  if (type === 'success') {
    elements.notification.style.borderColor = 'var(--color-success)';
    icon.setAttribute('data-lucide', 'check');
    icon.style.color = 'var(--color-success)';
  } else {
    elements.notification.style.borderColor = 'var(--color-error)';
    icon.setAttribute('data-lucide', 'alert-circle');
    icon.style.color = 'var(--color-error)';
  }
  lucide.createIcons();
  
  elements.notification.classList.remove('hidden');
  setTimeout(() => {
    elements.notification.classList.add('hidden');
  }, 4000);
}

// Adjust Canvas Zoom
function adjustZoom(amount) {
  state.zoom = Math.max(0.1, Math.min(5, state.zoom + amount));
  applyTransform();
}

// Apply Zoom & Pan Transform Matrix
function applyTransform() {
  elements.preview.style.transform = `translate(${state.panX}px, ${state.panY}px) scale(${state.zoom})`;
}

// Template loader
function loadTemplate(type) {
  state.activeTemplateType = type;
  const content = templates[type];
  elements.codeEditor.value = content;
  
  // Set default filename based on template
  elements.filenameInput.value = `${type}-diagram.mermaid`;
  
  // Trigger update
  debounceRender();
}

// Format the Mermaid Code
function formatCode() {
  const raw = elements.codeEditor.value;
  const lines = raw.split('\n');
  const formatted = lines.map(line => {
    // Retain initial spacing but clean up inner double spacing
    const indent = line.match(/^\s*/)[0];
    const content = line.trim().replace(/\s+/g, ' ');
    return content ? indent + content : '';
  }).filter(line => line !== '').join('\n');
  
  elements.codeEditor.value = formatted;
  showNotification('Code Formatted');
}

// Render Debouncer
function debounceRender() {
  if (renderTimeout) clearTimeout(renderTimeout);
  renderTimeout = setTimeout(renderDiagram, 300);
}

// Real-time Diagram Render Engine
async function renderDiagram() {
  const code = elements.codeEditor.value.trim();
  if (!code) return;

  try {
    // Clear previous error
    elements.errorBanner.classList.add('hidden');
    
    // Clear current element
    elements.preview.innerHTML = '';
    
    // Setup a clean ID
    const renderId = 'mermaid-render-' + Date.now();
    
    // Perform parsing & rendering
    const { svg } = await mermaid.render(renderId, code);
    
    // Inject rendered SVG into live canvas
    elements.preview.innerHTML = svg;
    
    // Fix SVG dimensions for scaling support
    const svgEl = elements.preview.querySelector('svg');
    if (svgEl) {
      svgEl.setAttribute('width', '100%');
      svgEl.removeAttribute('height');
    }
  } catch (error) {
    console.error(error);
    
    // Display error banner
    elements.errorMessage.innerText = error.message || error;
    elements.errorBanner.classList.remove('hidden');
    
    // Clean up temporary failed element inserted by Mermaid parser
    const badNode = document.getElementById('d' + renderId);
    if (badNode) badNode.remove();
  }
}

// Copy Mermaid Code
function copyCode() {
  elements.codeEditor.select();
  document.execCommand('copy');
  window.getSelection().removeAllRanges();
  showNotification('Copied code to clipboard');
}

// Export SVG
function exportSVG() {
  const svgEl = elements.preview.querySelector('svg');
  if (!svgEl) {
    showNotification('No diagram rendered to export', 'error');
    return;
  }
  
  // Clone element to edit styling
  const svgClone = svgEl.cloneNode(true);
  svgClone.setAttribute('style', 'background-color: #11131f; padding: 20px; font-family: sans-serif;');
  
  const serializer = new XMLSerializer();
  const source = serializer.serializeToString(svgClone);
  
  const url = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(source);
  const downloadLink = document.createElement("a");
  downloadLink.href = url;
  downloadLink.download = elements.filenameInput.value.replace('.mermaid', '.svg');
  document.body.appendChild(downloadLink);
  downloadLink.click();
  document.body.removeChild(downloadLink);
  
  showNotification('SVG Exported');
}

// Export PNG
function exportPNG() {
  const svgEl = elements.preview.querySelector('svg');
  if (!svgEl) {
    showNotification('No diagram rendered to export', 'error');
    return;
  }
  
  // Get SVG dimensions
  const bbox = svgEl.getBoundingClientRect();
  const width = bbox.width * 2 || 1200; // Double width for retina clarity
  const height = bbox.height * 2 || 800;
  
  const serializer = new XMLSerializer();
  const source = serializer.serializeToString(svgEl);
  const svgUrl = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(source);
  
  const img = new Image();
  img.onload = function() {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    
    const ctx = canvas.getContext('2d');
    
    // Fill background
    ctx.fillStyle = '#11131f';
    ctx.fillRect(0, 0, width, height);
    
    // Draw SVG Image
    ctx.drawImage(img, 20, 20, width - 40, height - 40);
    
    // Download Action
    const pngUrl = canvas.toDataURL('image/png');
    const downloadLink = document.createElement("a");
    downloadLink.href = pngUrl;
    downloadLink.download = elements.filenameInput.value.replace('.mermaid', '.png');
    document.body.appendChild(downloadLink);
    downloadLink.click();
    document.body.removeChild(downloadLink);
    
    showNotification('PNG Exported');
  };
  
  img.onerror = function() {
    showNotification('Failed to generate PNG image', 'error');
  };
  
  img.src = svgUrl;
}

// Save Diagram to Local Server File
async function saveDiagram() {
  const filename = elements.filenameInput.value.trim();
  const content = elements.codeEditor.value;
  
  if (!filename) {
    showNotification('Please enter a valid filename', 'error');
    return;
  }
  
  try {
    const response = await fetch('/api/save', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ filename, content })
    });
    
    const result = await response.json();
    if (result.status === 'success') {
      showNotification(result.message);
      state.currentFilename = filename;
      loadDiagramList(); // Refresh file list
    } else {
      showNotification(result.message, 'error');
    }
  } catch (error) {
    showNotification('Failed to connect to local server API', 'error');
  }
}

// Load Diagram list
async function loadDiagramList() {
  try {
    const response = await fetch('/api/list');
    const files = await response.json();
    
    // Clear list but retain first item
    elements.loadDropdown.innerHTML = '<option value="">Load Diagram...</option>';
    
    files.forEach(file => {
      const option = document.createElement('option');
      option.value = file;
      option.textContent = file;
      elements.loadDropdown.appendChild(option);
    });
  } catch (error) {
    console.error("Failed to load local diagrams list", error);
  }
}

// Load Diagram file details
async function loadDiagram(e) {
  const file = e.target.value;
  if (!file) return;
  
  try {
    const response = await fetch(`/api/load?file=${encodeURIComponent(file)}`);
    const data = await response.json();
    
    if (data.content) {
      elements.codeEditor.value = data.content;
      elements.filenameInput.value = file;
      state.currentFilename = file;
      
      // Determine template type from content to select proper builder form
      if (data.content.includes('flowchart') || data.content.includes('graph')) {
        state.activeTemplateType = 'flowchart';
      } else if (data.content.includes('classDiagram')) {
        state.activeTemplateType = 'class';
      } else if (data.content.includes('sequenceDiagram')) {
        state.activeTemplateType = 'sequence';
      } else if (data.content.includes('erDiagram')) {
        state.activeTemplateType = 'erd';
      } else if (data.content.includes('stateDiagram')) {
        state.activeTemplateType = 'state';
      } else if (data.content.includes('gantt')) {
        state.activeTemplateType = 'gantt';
      }
      
      // Select template button active class
      document.querySelectorAll('.tpl-btn').forEach(btn => {
        if (btn.getAttribute('data-type') === state.activeTemplateType) {
          btn.classList.add('active');
        } else {
          btn.classList.remove('active');
        }
      });
      
      debounceRender();
      showNotification(`Loaded ${file}`);
    } else {
      showNotification('Failed to read file contents', 'error');
    }
  } catch (error) {
    showNotification('Error loading file', 'error');
  }
}

/* ==========================================
   VISUAL BUILDER LOGIC
   ========================================== */

function buildFormUI() {
  const container = elements.builderForm;
  container.innerHTML = '';
  
  const type = state.activeTemplateType;
  
  if (type === 'flowchart') {
    renderFlowchartBuilder(container);
  } else if (type === 'class') {
    renderClassBuilder(container);
  } else if (type === 'sequence') {
    renderSequenceBuilder(container);
  } else if (type === 'erd') {
    renderERDBuilder(container);
  } else if (type === 'state') {
    renderStateBuilder(container);
  } else if (type === 'gantt') {
    renderGanttBuilder(container);
  } else {
    container.innerHTML = `<p style="color:var(--text-muted)">Visual Builder not supported for this type.</p>`;
  }
  
  lucide.createIcons();
}

// 1. Flowchart Builder
function renderFlowchartBuilder(c) {
  const data = state.flowchart;
  
  // Direction selection
  let dirHtml = `
    <div class="builder-section">
      <div class="form-group">
        <label>Orientation Direction</label>
        <select class="form-control" id="fc-dir">
          <option value="TD" ${data.direction === 'TD' ? 'selected' : ''}>Top-to-Bottom (TD)</option>
          <option value="LR" ${data.direction === 'LR' ? 'selected' : ''}>Left-to-Right (LR)</option>
          <option value="BT" ${data.direction === 'BT' ? 'selected' : ''}>Bottom-to-Top (BT)</option>
          <option value="RL" ${data.direction === 'RL' ? 'selected' : ''}>Right-to-Left (RL)</option>
        </select>
      </div>
    </div>
  `;
  
  // Nodes Editor
  let nodesHtml = `
    <div class="builder-section">
      <div class="builder-section-header">
        <span class="builder-section-title">Diagram Nodes</span>
      </div>
      <div id="fc-nodes-list">
  `;
  
  data.nodes.forEach((node, idx) => {
    nodesHtml += `
      <div class="list-item-row" data-node-idx="${idx}">
        <input type="text" class="form-control fc-node-id" value="${node.id}" placeholder="ID (e.g. A)" style="width: 60px;">
        <input type="text" class="form-control fc-node-text" value="${node.text}" placeholder="Display Text" style="flex: 1;">
        <select class="form-control fc-node-shape" style="width: 100px;">
          <option value="square" ${node.shape === 'square' ? 'selected' : ''}>[Square]</option>
          <option value="round" ${node.shape === 'round' ? 'selected' : ''}>(Round)</option>
          <option value="circle" ${node.shape === 'circle' ? 'selected' : ''}>((Circle))</option>
          <option value="rhombus" ${node.shape === 'rhombus' ? 'selected' : ''}>{Rhombus}</option>
          <option value="database" ${node.shape === 'database' ? 'selected' : ''}>[(DB)]</option>
        </select>
        <button class="btn-icon-text btn-danger btn-delete-fc-node" title="Delete Node"><i data-lucide="trash-2"></i></button>
      </div>
    `;
  });
  
  nodesHtml += `
      </div>
      <button class="btn btn-secondary btn-add" id="btn-add-fc-node"><i data-lucide="plus"></i> Add Node</button>
    </div>
  `;
  
  // Connectors Editor
  let linksHtml = `
    <div class="builder-section">
      <div class="builder-section-header">
        <span class="builder-section-title">Connections (Edges)</span>
      </div>
      <div id="fc-links-list">
  `;
  
  data.links.forEach((link, idx) => {
    linksHtml += `
      <div class="list-item-row" data-link-idx="${idx}">
        <select class="form-control fc-link-from" style="flex: 1;">
          ${data.nodes.map(n => `<option value="${n.id}" ${n.id === link.from ? 'selected' : ''}>${n.id}: ${n.text}</option>`).join('')}
        </select>
        <i data-lucide="arrow-right" style="color:var(--text-dark); flex-shrink:0;"></i>
        <input type="text" class="form-control fc-link-text" value="${link.text}" placeholder="Label (optional)" style="flex: 1;">
        <select class="form-control fc-link-to" style="flex: 1;">
          ${data.nodes.map(n => `<option value="${n.id}" ${n.id === link.to ? 'selected' : ''}>${n.id}: ${n.text}</option>`).join('')}
        </select>
        <button class="btn-icon-text btn-danger btn-delete-fc-link" title="Delete Link"><i data-lucide="trash-2"></i></button>
      </div>
    `;
  });
  
  linksHtml += `
      </div>
      <button class="btn btn-secondary btn-add" id="btn-add-fc-link"><i data-lucide="plus"></i> Add Connection</button>
    </div>
  `;
  
  c.innerHTML = dirHtml + nodesHtml + linksHtml;
  
  // Attach events for flowchart builder
  document.getElementById('fc-dir').addEventListener('change', (e) => {
    data.direction = e.target.value;
    syncFlowchartToCode();
  });
  
  // Node list change events
  c.querySelectorAll('#fc-nodes-list input, #fc-nodes-list select').forEach(elem => {
    elem.addEventListener('change', () => {
      updateFlowchartStateFromUI();
      syncFlowchartToCode();
      buildFormUI(); // Rebuild to sync links dropdowns
    });
  });

  c.querySelectorAll('.btn-delete-fc-node').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const idx = parseInt(btn.closest('.list-item-row').getAttribute('data-node-idx'));
      data.nodes.splice(idx, 1);
      syncFlowchartToCode();
      buildFormUI();
    });
  });
  
  document.getElementById('btn-add-fc-node').addEventListener('click', () => {
    const nextLetter = String.fromCharCode(65 + data.nodes.length);
    data.nodes.push({ id: nextLetter, text: `Node ${nextLetter}`, shape: 'square' });
    syncFlowchartToCode();
    buildFormUI();
  });

  // Link list change events
  c.querySelectorAll('#fc-links-list select, #fc-links-list input').forEach(elem => {
    elem.addEventListener('change', () => {
      updateFlowchartStateFromUI();
      syncFlowchartToCode();
    });
  });

  c.querySelectorAll('.btn-delete-fc-link').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const idx = parseInt(btn.closest('.list-item-row').getAttribute('data-link-idx'));
      data.links.splice(idx, 1);
      syncFlowchartToCode();
      buildFormUI();
    });
  });

  document.getElementById('btn-add-fc-link').addEventListener('click', () => {
    if (data.nodes.length >= 2) {
      data.links.push({
        from: data.nodes[data.nodes.length - 2].id,
        to: data.nodes[data.nodes.length - 1].id,
        text: ''
      });
      syncFlowchartToCode();
      buildFormUI();
    } else {
      showNotification('Create at least 2 nodes first', 'error');
    }
  });
}

function updateFlowchartStateFromUI() {
  const data = state.flowchart;
  
  // Nodes
  const nodeRows = document.querySelectorAll('#fc-nodes-list .list-item-row');
  nodeRows.forEach((row, idx) => {
    const id = row.querySelector('.fc-node-id').value.trim();
    const text = row.querySelector('.fc-node-text').value.trim();
    const shape = row.querySelector('.fc-node-shape').value;
    if(data.nodes[idx]) {
      data.nodes[idx] = { id, text, shape };
    }
  });
  
  // Links
  const linkRows = document.querySelectorAll('#fc-links-list .list-item-row');
  linkRows.forEach((row, idx) => {
    const from = row.querySelector('.fc-link-from').value;
    const text = row.querySelector('.fc-link-text').value.trim();
    const to = row.querySelector('.fc-link-to').value;
    if(data.links[idx]) {
      data.links[idx] = { from, to, text };
    }
  });
}

function syncFlowchartToCode() {
  const data = state.flowchart;
  let code = `flowchart ${data.direction}\n`;
  
  // Nodes declarations
  data.nodes.forEach(node => {
    let opening = '[', closing = ']';
    if (node.shape === 'round') { opening = '('; closing = ')'; }
    else if (node.shape === 'circle') { opening = '(('; closing = '))'; }
    else if (node.shape === 'rhombus') { opening = '{'; closing = '}'; }
    else if (node.shape === 'database') { opening = '[('; closing = ')]'; }
    
    code += `    ${node.id}${opening}"${node.text}"${closing}\n`;
  });
  
  // Links declarations
  data.links.forEach(link => {
    if (link.text) {
      code += `    ${link.from} -- "${link.text}" --> ${link.to}\n`;
    } else {
      code += `    ${link.from} --> ${link.to}\n`;
    }
  });
  
  elements.codeEditor.value = code.trim();
  debounceRender();
}

// 2. Class Diagram Builder
function renderClassBuilder(c) {
  const data = state.classDiag;
  
  let classesHtml = `
    <div class="builder-section">
      <div class="builder-section-header">
        <span class="builder-section-title">Classes</span>
      </div>
      <div id="cls-classes-list">
  `;
  
  data.classes.forEach((cls, idx) => {
    classesHtml += `
      <div class="builder-section" style="border: 1px solid var(--border-color); background: rgba(0,0,0,0.15);" data-class-idx="${idx}">
        <div class="builder-section-header" style="margin-bottom:8px;">
          <input type="text" class="form-control cls-name" value="${cls.name}" placeholder="Class Name" style="font-weight:bold;">
          <button class="btn-icon-text btn-danger btn-delete-class" title="Delete Class"><i data-lucide="trash-2"></i></button>
        </div>
        <div class="form-group">
          <label>Attributes (one per line)</label>
          <textarea class="form-control cls-attrs" placeholder="+String name\n-int id">${cls.attributes.join('\n')}</textarea>
        </div>
        <div class="form-group" style="margin-bottom:0;">
          <label>Methods (one per line)</label>
          <textarea class="form-control cls-methods" placeholder="+save() void">${cls.methods.join('\n')}</textarea>
        </div>
      </div>
    `;
  });
  
  classesHtml += `
      </div>
      <button class="btn btn-secondary btn-add" id="btn-add-class"><i data-lucide="plus"></i> Add Class</button>
    </div>
  `;
  
  let relationsHtml = `
    <div class="builder-section">
      <div class="builder-section-header">
        <span class="builder-section-title">Relationships</span>
      </div>
      <div id="cls-relations-list">
  `;
  
  data.relations.forEach((rel, idx) => {
    relationsHtml += `
      <div class="list-item-row" data-rel-idx="${idx}">
        <select class="form-control rel-class-a" style="flex:1;">
          ${data.classes.map(c => `<option value="${c.name}" ${c.name === rel.classA ? 'selected' : ''}>${c.name}</option>`).join('')}
        </select>
        <select class="form-control rel-type" style="width: 100px;">
          <option value="<|--" ${rel.type === '<|--' ? 'selected' : ''}>Inherits</option>
          <option value="*--" ${rel.type === '*--' ? 'selected' : ''}>Composition</option>
          <option value="o--" ${rel.type === 'o--' ? 'selected' : ''}>Aggregation</option>
          <option value="-->" ${rel.type === '-->' ? 'selected' : ''}>Association</option>
          <option value="--" ${rel.type === '--' ? 'selected' : ''}>Link</option>
        </select>
        <select class="form-control rel-class-b" style="flex:1;">
          ${data.classes.map(c => `<option value="${c.name}" ${c.name === rel.classB ? 'selected' : ''}>${c.name}</option>`).join('')}
        </select>
        <input type="text" class="form-control rel-label" value="${rel.label}" placeholder="Label" style="width:80px;">
        <button class="btn-icon-text btn-danger btn-delete-relation" title="Delete"><i data-lucide="trash-2"></i></button>
      </div>
    `;
  });
  
  relationsHtml += `
      </div>
      <button class="btn btn-secondary btn-add" id="btn-add-relation"><i data-lucide="plus"></i> Add Relationship</button>
    </div>
  `;
  
  c.innerHTML = classesHtml + relationsHtml;
  
  // Attach events for classes changing
  c.querySelectorAll('#cls-classes-list input, #cls-classes-list textarea').forEach(elem => {
    elem.addEventListener('change', () => {
      updateClassStateFromUI();
      syncClassToCode();
      buildFormUI(); // Rebuild to sync relationship dropdown options
    });
  });

  c.querySelectorAll('.btn-delete-class').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const idx = parseInt(btn.closest('[data-class-idx]').getAttribute('data-class-idx'));
      data.classes.splice(idx, 1);
      syncClassToCode();
      buildFormUI();
    });
  });

  document.getElementById('btn-add-class').addEventListener('click', () => {
    data.classes.push({ name: `Class${data.classes.length + 1}`, attributes: [], methods: [] });
    syncClassToCode();
    buildFormUI();
  });

  // Attach events for relations
  c.querySelectorAll('#cls-relations-list select, #cls-relations-list input').forEach(elem => {
    elem.addEventListener('change', () => {
      updateClassStateFromUI();
      syncClassToCode();
    });
  });

  c.querySelectorAll('.btn-delete-relation').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const idx = parseInt(btn.closest('.list-item-row').getAttribute('data-rel-idx'));
      data.relations.splice(idx, 1);
      syncClassToCode();
      buildFormUI();
    });
  });

  document.getElementById('btn-add-relation').addEventListener('click', () => {
    if (data.classes.length >= 2) {
      data.relations.push({
        classA: data.classes[0].name,
        type: '<|--',
        classB: data.classes[1].name,
        label: ''
      });
      syncClassToCode();
      buildFormUI();
    } else {
      showNotification('Create at least 2 classes first', 'error');
    }
  });
}

function updateClassStateFromUI() {
  const data = state.classDiag;
  
  const classBlocks = document.querySelectorAll('#cls-classes-list [data-class-idx]');
  classBlocks.forEach((block, idx) => {
    const name = block.querySelector('.cls-name').value.trim();
    const attributes = block.querySelector('.cls-attrs').value.split('\n').map(a => a.trim()).filter(a => a);
    const methods = block.querySelector('.cls-methods').value.split('\n').map(m => m.trim()).filter(m => m);
    if(data.classes[idx]) {
      data.classes[idx] = { name, attributes, methods };
    }
  });

  const relRows = document.querySelectorAll('#cls-relations-list .list-item-row');
  relRows.forEach((row, idx) => {
    const classA = row.querySelector('.rel-class-a').value;
    const type = row.querySelector('.rel-type').value;
    const classB = row.querySelector('.rel-class-b').value;
    const label = row.querySelector('.rel-label').value.trim();
    if(data.relations[idx]) {
      data.relations[idx] = { classA, type, classB, label };
    }
  });
}

function syncClassToCode() {
  const data = state.classDiag;
  let code = `classDiagram\n`;
  
  data.classes.forEach(cls => {
    code += `    class ${cls.name} {\n`;
    cls.attributes.forEach(attr => {
      code += `        +${attr}\n`;
    });
    cls.methods.forEach(m => {
      code += `        +${m}\n`;
    });
    code += `    }\n`;
  });
  
  data.relations.forEach(rel => {
    const labelStr = rel.label ? ` : ${rel.label}` : '';
    code += `    ${rel.classA} ${rel.type} ${rel.classB}${labelStr}\n`;
  });
  
  elements.codeEditor.value = code.trim();
  debounceRender();
}

// 3. Sequence Diagram Builder
function renderSequenceBuilder(c) {
  const data = state.sequence;
  
  // Participants
  let participantsHtml = `
    <div class="builder-section">
      <div class="builder-section-header">
        <span class="builder-section-title">Participants</span>
      </div>
      <div id="seq-participants-list" style="display:flex; flex-direction:column; gap:8px;">
  `;
  
  data.participants.forEach((p, idx) => {
    participantsHtml += `
      <div class="list-item-row" data-part-idx="${idx}" style="margin-bottom:0;">
        <input type="text" class="form-control seq-part-name" value="${p}" placeholder="Participant Name" style="flex:1;">
        <button class="btn-icon-text btn-danger btn-delete-participant" title="Delete"><i data-lucide="trash-2"></i></button>
      </div>
    `;
  });
  
  participantsHtml += `
      </div>
      <button class="btn btn-secondary btn-add" id="btn-add-participant"><i data-lucide="plus"></i> Add Participant</button>
    </div>
  `;
  
  // Messages
  let messagesHtml = `
    <div class="builder-section">
      <div class="builder-section-header">
        <span class="builder-section-title">Messages / Transactions</span>
      </div>
      <div id="seq-messages-list">
  `;
  
  data.messages.forEach((msg, idx) => {
    messagesHtml += `
      <div class="list-item-row" data-msg-idx="${idx}">
        <select class="form-control msg-from" style="flex:1;">
          ${data.participants.map(p => `<option value="${p}" ${p === msg.from ? 'selected' : ''}>${p}</option>`).join('')}
        </select>
        <select class="form-control msg-style" style="width: 70px;">
          <option value="->" ${msg.style === '->' ? 'selected' : ''}>→</option>
          <option value="-->" ${msg.style === '-->' ? 'selected' : ''}>--→</option>
          <option value="->>" ${msg.style === '->>' ? 'selected' : ''}>➔</option>
          <option value="-->>" ${msg.style === '-->>' ? 'selected' : ''}>--➔</option>
        </select>
        <select class="form-control msg-to" style="flex:1;">
          ${data.participants.map(p => `<option value="${p}" ${p === msg.to ? 'selected' : ''}>${p}</option>`).join('')}
        </select>
        <input type="text" class="form-control msg-text" value="${msg.text}" placeholder="Message Text" style="flex:1.5;">
        <button class="btn-icon-text btn-danger btn-delete-message" title="Delete"><i data-lucide="trash-2"></i></button>
      </div>
    `;
  });
  
  messagesHtml += `
      </div>
      <button class="btn btn-secondary btn-add" id="btn-add-message"><i data-lucide="plus"></i> Add Message</button>
    </div>
  `;
  
  c.innerHTML = participantsHtml + messagesHtml;
  
  // Events
  c.querySelectorAll('#seq-participants-list input').forEach(input => {
    input.addEventListener('change', () => {
      updateSequenceStateFromUI();
      syncSequenceToCode();
      buildFormUI(); // Rebuild messages list dropdowns
    });
  });

  c.querySelectorAll('.btn-delete-participant').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const idx = parseInt(btn.closest('.list-item-row').getAttribute('data-part-idx'));
      data.participants.splice(idx, 1);
      syncSequenceToCode();
      buildFormUI();
    });
  });

  document.getElementById('btn-add-participant').addEventListener('click', () => {
    data.participants.push(`Actor${data.participants.length + 1}`);
    syncSequenceToCode();
    buildFormUI();
  });

  c.querySelectorAll('#seq-messages-list select, #seq-messages-list input').forEach(elem => {
    elem.addEventListener('change', () => {
      updateSequenceStateFromUI();
      syncSequenceToCode();
    });
  });

  c.querySelectorAll('.btn-delete-message').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const idx = parseInt(btn.closest('.list-item-row').getAttribute('data-msg-idx'));
      data.messages.splice(idx, 1);
      syncSequenceToCode();
      buildFormUI();
    });
  });

  document.getElementById('btn-add-message').addEventListener('click', () => {
    if (data.participants.length >= 2) {
      data.messages.push({
        from: data.participants[0],
        to: data.participants[1],
        style: '->>',
        text: 'Hello'
      });
      syncSequenceToCode();
      buildFormUI();
    } else {
      showNotification('Create at least 2 participants first', 'error');
    }
  });
}

function updateSequenceStateFromUI() {
  const data = state.sequence;
  
  // Participants
  const partRows = document.querySelectorAll('#seq-participants-list .list-item-row');
  const oldParts = [...data.participants];
  data.participants = [];
  partRows.forEach(row => {
    const val = row.querySelector('.seq-part-name').value.trim();
    if(val) data.participants.push(val);
  });
  
  // Map messages to renamed participants if needed
  const msgRows = document.querySelectorAll('#seq-messages-list .list-item-row');
  msgRows.forEach((row, idx) => {
    const from = row.querySelector('.msg-from').value;
    const style = row.querySelector('.msg-style').value;
    const to = row.querySelector('.msg-to').value;
    const text = row.querySelector('.msg-text').value.trim();
    if(data.messages[idx]) {
      data.messages[idx] = { from, to, style, text };
    }
  });
}

function syncSequenceToCode() {
  const data = state.sequence;
  let code = `sequenceDiagram\n`;
  
  data.participants.forEach(p => {
    code += `    participant ${p}\n`;
  });
  
  data.messages.forEach(m => {
    code += `    ${m.from}${m.style}${m.to}: ${m.text}\n`;
  });
  
  elements.codeEditor.value = code.trim();
  debounceRender();
}

// 4. ER Diagram Builder
function renderERDBuilder(c) {
  const data = state.erd;
  
  // Entities
  let entitiesHtml = `
    <div class="builder-section">
      <div class="builder-section-header">
        <span class="builder-section-title">Entities</span>
      </div>
      <div id="erd-entities-list">
  `;
  
  data.entities.forEach((ent, idx) => {
    entitiesHtml += `
      <div class="builder-section" style="border:1px solid var(--border-color); background:rgba(0,0,0,0.15);" data-ent-idx="${idx}">
        <div class="builder-section-header" style="margin-bottom:8px;">
          <input type="text" class="form-control erd-ent-name" value="${ent.name}" placeholder="Entity Name" style="font-weight:bold;">
          <button class="btn-icon-text btn-danger btn-delete-entity" title="Delete Entity"><i data-lucide="trash-2"></i></button>
        </div>
        <div class="form-group">
          <label>Attributes / Fields (e.g. type name PK)</label>
          <textarea class="form-control erd-ent-fields" placeholder="int id PK\nstring name">${ent.fields.join('\n')}</textarea>
        </div>
      </div>
    `;
  });
  
  entitiesHtml += `
      </div>
      <button class="btn btn-secondary btn-add" id="btn-add-entity"><i data-lucide="plus"></i> Add Entity</button>
    </div>
  `;
  
  // Relations
  let relationsHtml = `
    <div class="builder-section">
      <div class="builder-section-header">
        <span class="builder-section-title">Relationships</span>
      </div>
      <div id="erd-relations-list">
  `;
  
  data.relations.forEach((rel, idx) => {
    relationsHtml += `
      <div class="list-item-row" data-rel-idx="${idx}">
        <select class="form-control erd-rel-a" style="flex:1;">
          ${data.entities.map(e => `<option value="${e.name}" ${e.name === rel.entityA ? 'selected' : ''}>${e.name}</option>`).join('')}
        </select>
        <select class="form-control erd-card-a" style="width: 60px;">
          <option value="||" ${rel.cardA === '||' ? 'selected' : ''}>1</option>
          <option value="o{" ${rel.cardA === 'o{' ? 'selected' : ''}>0..*</option>
          <option value="|{" ${rel.cardA === '|{' ? 'selected' : ''}>1..*</option>
          <option value="o|" ${rel.cardA === 'o|' ? 'selected' : ''}>0..1</option>
        </select>
        <input type="text" class="form-control erd-rel-label" value="${rel.label}" placeholder="label" style="width:70px;">
        <select class="form-control erd-card-b" style="width: 60px;">
          <option value="||" ${rel.cardB === '||' ? 'selected' : ''}>1</option>
          <option value="o{" ${rel.cardB === 'o{' ? 'selected' : ''}>0..*</option>
          <option value="|{" ${rel.cardB === '|{' ? 'selected' : ''}>1..*</option>
          <option value="o|" ${rel.cardB === 'o|' ? 'selected' : ''}>0..1</option>
        </select>
        <select class="form-control erd-rel-b" style="flex:1;">
          ${data.entities.map(e => `<option value="${e.name}" ${e.name === rel.entityB ? 'selected' : ''}>${e.name}</option>`).join('')}
        </select>
        <button class="btn-icon-text btn-danger btn-delete-erd-relation" title="Delete"><i data-lucide="trash-2"></i></button>
      </div>
    `;
  });
  
  relationsHtml += `
      </div>
      <button class="btn btn-secondary btn-add" id="btn-add-erd-relation"><i data-lucide="plus"></i> Add Relationship</button>
    </div>
  `;
  
  c.innerHTML = entitiesHtml + relationsHtml;
  
  // Attach change listeners
  c.querySelectorAll('#erd-entities-list input, #erd-entities-list textarea').forEach(elem => {
    elem.addEventListener('change', () => {
      updateERDStateFromUI();
      syncERDToCode();
      buildFormUI(); // Rebuild to sync dropdown options
    });
  });

  c.querySelectorAll('.btn-delete-entity').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const idx = parseInt(btn.closest('[data-ent-idx]').getAttribute('data-ent-idx'));
      data.entities.splice(idx, 1);
      syncERDToCode();
      buildFormUI();
    });
  });

  document.getElementById('btn-add-entity').addEventListener('click', () => {
    data.entities.push({ name: `ENTITY_${data.entities.length + 1}`, fields: [] });
    syncERDToCode();
    buildFormUI();
  });

  c.querySelectorAll('#erd-relations-list select, #erd-relations-list input').forEach(elem => {
    elem.addEventListener('change', () => {
      updateERDStateFromUI();
      syncERDToCode();
    });
  });

  c.querySelectorAll('.btn-delete-erd-relation').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const idx = parseInt(btn.closest('.list-item-row').getAttribute('data-rel-idx'));
      data.relations.splice(idx, 1);
      syncERDToCode();
      buildFormUI();
    });
  });

  document.getElementById('btn-add-erd-relation').addEventListener('click', () => {
    if (data.entities.length >= 2) {
      data.relations.push({
        entityA: data.entities[0].name,
        cardA: '||',
        cardB: 'o{',
        entityB: data.entities[1].name,
        label: 'contains'
      });
      syncERDToCode();
      buildFormUI();
    } else {
      showNotification('Create at least 2 entities first', 'error');
    }
  });
}

function updateERDStateFromUI() {
  const data = state.erd;
  
  const entBlocks = document.querySelectorAll('#erd-entities-list [data-ent-idx]');
  entBlocks.forEach((block, idx) => {
    const name = block.querySelector('.erd-ent-name').value.trim();
    const fields = block.querySelector('.erd-ent-fields').value.split('\n').map(f => f.trim()).filter(f => f);
    if(data.entities[idx]) {
      data.entities[idx] = { name, fields };
    }
  });

  const relRows = document.querySelectorAll('#erd-relations-list .list-item-row');
  relRows.forEach((row, idx) => {
    const entityA = row.querySelector('.erd-rel-a').value;
    const cardA = row.querySelector('.erd-card-a').value;
    const label = row.querySelector('.erd-rel-label').value.trim();
    const cardB = row.querySelector('.erd-card-b').value;
    const entityB = row.querySelector('.erd-rel-b').value;
    if(data.relations[idx]) {
      data.relations[idx] = { entityA, cardA, cardB, entityB, label };
    }
  });
}

function syncERDToCode() {
  const data = state.erd;
  let code = `erDiagram\n`;
  
  // Relations first
  data.relations.forEach(rel => {
    code += `    ${rel.entityA} ${rel.cardA}--${rel.cardB} ${rel.entityB} : ${rel.label || 'relation'}\n`;
  });
  
  // Entities details
  data.entities.forEach(ent => {
    if(ent.fields.length > 0) {
      code += `    ${ent.name} {\n`;
      ent.fields.forEach(f => {
        code += `        ${f}\n`;
      });
      code += `    }\n`;
    }
  });
  
  elements.codeEditor.value = code.trim();
  debounceRender();
}

// 5. State Diagram Builder
function renderStateBuilder(c) {
  const data = state.stateDiag;
  
  // States
  let statesHtml = `
    <div class="builder-section">
      <div class="builder-section-header">
        <span class="builder-section-title">States</span>
      </div>
      <div id="st-states-list">
  `;
  
  data.states.forEach((st, idx) => {
    statesHtml += `
      <div class="list-item-row" data-st-idx="${idx}">
        <input type="text" class="form-control st-name" value="${st.name}" placeholder="State (e.g. Idle)" style="width: 120px;">
        <input type="text" class="form-control st-desc" value="${st.description}" placeholder="Description/Note" style="flex: 1;">
        <button class="btn-icon-text btn-danger btn-delete-state" title="Delete"><i data-lucide="trash-2"></i></button>
      </div>
    `;
  });
  
  statesHtml += `
      </div>
      <button class="btn btn-secondary btn-add" id="btn-add-state"><i data-lucide="plus"></i> Add State</button>
    </div>
  `;
  
  // Transitions
  let transHtml = `
    <div class="builder-section">
      <div class="builder-section-header">
        <span class="builder-section-title">Transitions</span>
      </div>
      <div id="st-trans-list">
  `;
  
  data.transitions.forEach((trans, idx) => {
    transHtml += `
      <div class="list-item-row" data-trans-idx="${idx}">
        <select class="form-control trans-from" style="flex:1;">
          <option value="[*]">[*] Start</option>
          ${data.states.map(s => `<option value="${s.name}" ${s.name === trans.from ? 'selected' : ''}>${s.name}</option>`).join('')}
        </select>
        <i data-lucide="arrow-right" style="color:var(--text-dark); flex-shrink:0;"></i>
        <input type="text" class="form-control trans-label" value="${trans.label}" placeholder="Trigger Event" style="flex:1.2;">
        <select class="form-control trans-to" style="flex:1;">
          <option value="[*]">[*] End</option>
          ${data.states.map(s => `<option value="${s.name}" ${s.name === trans.to ? 'selected' : ''}>${s.name}</option>`).join('')}
        </select>
        <button class="btn-icon-text btn-danger btn-delete-trans" title="Delete"><i data-lucide="trash-2"></i></button>
      </div>
    `;
  });
  
  transHtml += `
      </div>
      <button class="btn btn-secondary btn-add" id="btn-add-trans"><i data-lucide="plus"></i> Add Transition</button>
    </div>
  `;
  
  c.innerHTML = statesHtml + transHtml;
  
  // Events
  c.querySelectorAll('#st-states-list input').forEach(input => {
    input.addEventListener('change', () => {
      updateStateStateFromUI();
      syncStateToCode();
      buildFormUI(); // Rebuild transition dropdowns
    });
  });

  c.querySelectorAll('.btn-delete-state').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const idx = parseInt(btn.closest('.list-item-row').getAttribute('data-st-idx'));
      data.states.splice(idx, 1);
      syncStateToCode();
      buildFormUI();
    });
  });

  document.getElementById('btn-add-state').addEventListener('click', () => {
    data.states.push({ name: `State${data.states.length + 1}`, description: '' });
    syncStateToCode();
    buildFormUI();
  });

  c.querySelectorAll('#st-trans-list select, #st-trans-list input').forEach(elem => {
    elem.addEventListener('change', () => {
      updateStateStateFromUI();
      syncStateToCode();
    });
  });

  c.querySelectorAll('.btn-delete-trans').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const idx = parseInt(btn.closest('.list-item-row').getAttribute('data-trans-idx'));
      data.transitions.splice(idx, 1);
      syncStateToCode();
      buildFormUI();
    });
  });

  document.getElementById('btn-add-trans').addEventListener('click', () => {
    data.transitions.push({
      from: data.states[0] ? data.states[0].name : '[*]',
      to: '[*]',
      label: 'Trigger'
    });
    syncStateToCode();
    buildFormUI();
  });
}

function updateStateStateFromUI() {
  const data = state.stateDiag;
  
  const stateRows = document.querySelectorAll('#st-states-list .list-item-row');
  stateRows.forEach((row, idx) => {
    const name = row.querySelector('.st-name').value.trim();
    const description = row.querySelector('.st-desc').value.trim();
    if(data.states[idx]) {
      data.states[idx] = { name, description };
    }
  });

  const transRows = document.querySelectorAll('#st-trans-list .list-item-row');
  transRows.forEach((row, idx) => {
    const from = row.querySelector('.trans-from').value;
    const label = row.querySelector('.trans-label').value.trim();
    const to = row.querySelector('.trans-to').value;
    if(data.transitions[idx]) {
      data.transitions[idx] = { from, to, label };
    }
  });
}

function syncStateToCode() {
  const data = state.stateDiag;
  let code = `stateDiagram-v2\n`;
  
  // State description definitions
  data.states.forEach(st => {
    if(st.description) {
      code += `    state ${st.name} : ${st.description}\n`;
    }
  });
  
  // Transition lines
  data.transitions.forEach(tr => {
    const labelStr = tr.label ? ` : ${tr.label}` : '';
    code += `    ${tr.from} --> ${tr.to}${labelStr}\n`;
  });
  
  elements.codeEditor.value = code.trim();
  debounceRender();
}

// 6. Gantt Chart Builder
function renderGanttBuilder(c) {
  const data = state.gantt;
  
  let html = `
    <div class="builder-section">
      <div class="form-group">
        <label>Gantt Title</label>
        <input type="text" class="form-control gantt-title-input" id="gantt-title" value="${data.title}">
      </div>
    </div>
    
    <div class="builder-section">
      <div class="builder-section-header">
        <span class="builder-section-title">Timeline Tasks</span>
      </div>
      <div id="gantt-tasks-list">
  `;
  
  data.tasks.forEach((task, idx) => {
    html += `
      <div class="builder-section" style="border: 1px solid var(--border-color); background: rgba(0,0,0,0.15); margin-bottom:8px;" data-task-idx="${idx}">
        <div class="builder-section-header" style="margin-bottom:8px;">
          <input type="text" class="form-control task-name" value="${task.name}" placeholder="Task Name" style="font-weight:bold; flex:1;">
          <button class="btn-icon-text btn-danger btn-delete-task" title="Delete"><i data-lucide="trash-2"></i></button>
        </div>
        <div class="input-row-three">
          <div class="form-group" style="margin-bottom:0;">
            <label>Section</label>
            <input type="text" class="form-control task-section" value="${task.section}" placeholder="e.g. Design">
          </div>
          <div class="form-group" style="margin-bottom:0;">
            <label>Start / Dep</label>
            <input type="text" class="form-control task-start" value="${task.start}" placeholder="YYYY-MM-DD or after t1">
          </div>
          <div class="form-group" style="margin-bottom:0;">
            <label>Duration</label>
            <input type="text" class="form-control task-duration" value="${task.duration}" placeholder="e.g. 5d">
          </div>
        </div>
      </div>
    `;
  });
  
  html += `
      </div>
      <button class="btn btn-secondary btn-add" id="btn-add-task"><i data-lucide="plus"></i> Add Task</button>
    </div>
  `;
  
  c.innerHTML = html;
  
  // Attach events
  document.getElementById('gantt-title').addEventListener('change', (e) => {
    data.title = e.target.value.trim();
    syncGanttToCode();
  });
  
  c.querySelectorAll('#gantt-tasks-list input').forEach(elem => {
    elem.addEventListener('change', () => {
      updateGanttStateFromUI();
      syncGanttToCode();
    });
  });

  c.querySelectorAll('.btn-delete-task').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const idx = parseInt(btn.closest('[data-task-idx]').getAttribute('data-task-idx'));
      data.tasks.splice(idx, 1);
      syncGanttToCode();
      buildFormUI();
    });
  });

  document.getElementById('btn-add-task').addEventListener('click', () => {
    const section = data.tasks.length > 0 ? data.tasks[data.tasks.length - 1].section : 'Dev';
    const lastId = data.tasks.length > 0 ? data.tasks[data.tasks.length - 1].id : 't1';
    
    // Auto increment task ID
    let nextIdNum = 1;
    if (lastId && lastId.startsWith('t')) {
      const parsedNum = parseInt(lastId.substring(1));
      if (!isNaN(parsedNum)) nextIdNum = parsedNum + 1;
    }
    const nextId = `t${nextIdNum}`;
    
    data.tasks.push({
      section,
      name: `New Task ${nextId}`,
      id: nextId,
      start: lastId ? `after ${lastId}` : '2026-06-01',
      duration: '5d'
    });
    syncGanttToCode();
    buildFormUI();
  });
}

function updateGanttStateFromUI() {
  const data = state.gantt;
  
  const blocks = document.querySelectorAll('#gantt-tasks-list [data-task-idx]');
  blocks.forEach((block, idx) => {
    const name = block.querySelector('.task-name').value.trim();
    const section = block.querySelector('.task-section').value.trim() || 'General';
    const start = block.querySelector('.task-start').value.trim() || '2026-06-01';
    const duration = block.querySelector('.task-duration').value.trim() || '3d';
    
    if(data.tasks[idx]) {
      const id = data.tasks[idx].id || `t${idx+1}`;
      data.tasks[idx] = { section, name, id, start, duration };
    }
  });
}

function syncGanttToCode() {
  const data = state.gantt;
  let code = `gantt\n`;
  code += `    title ${data.title || 'UML Project'}\n`;
  code += `    dateFormat YYYY-MM-DD\n`;
  
  // Group tasks by section
  const sections = {};
  data.tasks.forEach(task => {
    if (!sections[task.section]) sections[task.section] = [];
    sections[task.section].push(task);
  });
  
  for (const [sectionName, taskList] of Object.entries(sections)) {
    code += `    section ${sectionName}\n`;
    taskList.forEach(task => {
      code += `    ${task.name} :${task.id}, ${task.start}, ${task.duration}\n`;
    });
  }
  
  elements.codeEditor.value = code.trim();
  debounceRender();
}

/**
 * AI Architecture Lab - Frontend Orchestrator
 */

class AIApp {
    constructor() {
        this.apiBaseUrl = 'http://localhost:8000';
        this.useMockData = false;
        this.activeLesson = null;
        this.lessonsMetadata = [];
        this.sliderValues = {};
        this.animationController = null;
        
        // Mock data fallback in case local backend isn't started yet
        this.mockLessons = {
            'transformer-attention': {
                id: 'transformer-attention',
                title: 'Transformer Multi-Head Attention',
                subtitle: 'Demystifying the scaled dot-product attention mechanism',
                animation_type: 'transformer-attention',
                shapes: {
                    input: "B × S × D",
                    output: "B × S × D",
                    intermediate: [
                        { name: "Queries (Q)", shape: "B × S × D" },
                        { name: "Keys (K)", shape: "B × S × D" },
                        { name: "Values (V)", shape: "B × S × D" },
                        { name: "Attention Weights", shape: "B × H × S × S" }
                    ]
                },
                flops: {
                    formula: "4 \\cdot B \\cdot S \\cdot D^2 + 2 \\cdot B \\cdot H \\cdot S^2 \\cdot (D / H)",
                    explanation: "Includes Q, K, V projections ($3 \\cdot B \\cdot S \\cdot D^2$), query-key dot product ($B \\cdot H \\cdot S^2 \\cdot d_k$), attention-value multiplication ($B \\cdot H \\cdot S^2 \\cdot d_k$), and the output projection ($B \\cdot S \\cdot D^2$)."
                },
                breakthroughs: [
                    "Replaces sequential recurrence (LSTMs/RNNs) with global self-attention, enabling complete parallelization during training.",
                    "Processes long-range dependencies in constant path length ($O(1)$ operations between distant tokens).",
                    "Introduced in the seminal paper 'Attention Is All You Need' (Vaswani et al., 2017), forming the basis for GPT, BERT, and modern LLMs."
                ],
                parameters: [
                    { id: "B", name: "Batch Size", min: 1, max: 8, default: 2 },
                    { id: "S", name: "Seq Length", min: 8, max: 128, step: 8, default: 32 },
                    { id: "D", name: "Model Dim", min: 64, max: 512, step: 64, default: 128 },
                    { id: "H", name: "Heads", min: 1, max: 8, default: 4 }
                ],
                content: `
The **Multi-Head Attention** mechanism is the core building block of the Transformer architecture. Instead of performing attention once across the entire model dimension $D$, multi-head attention splits the queries, keys, and values into $H$ parallel heads, allowing the model to jointly attend to information from different representation subspaces at different positions.

### Scaled Dot-Product Attention

For each head, the attention is computed as:

$$\\text{Attention}(Q, K, V) = \\text{softmax}\\left(\\frac{Q K^T}{\\sqrt{d_k}}\\right) V$$

Where:
- $Q$ is the matrix of **Queries**
- $K$ is the matrix of **Keys**
- $V$ is the matrix of **Values**
- $d_k = D / H$ is the scaling factor (dimension of keys/queries per head)

The dot product of $Q$ and $K^T$ computes similarity scores between all pairs of tokens. We divide by $\\sqrt{d_k}$ to prevent the dot products from growing excessively large in high dimensions, which would push the softmax function into regions with extremely small gradients.

### The Multi-Head Step

We project the input representations into queries, keys, and values using learned weight matrices:

$$Q = X W_Q, \\quad K = X W_K, \\quad V = X W_V$$

After computing the scaled dot-product attention for each head individually, the outputs of all heads are concatenated and projected once more to produce the final output:

$$\\text{MultiHead}(Q, K, V) = \\text{Concat}(\\text{head}_1, \\dots, \\text{head}_H) W^O$$

$$\\text{where} \\quad \\text{head}_i = \\text{Attention}(X W_i^Q, X W_i^K, X W_i^V)$$
                `
            },
            'resnet-block': {
                id: 'resnet-block',
                title: 'ResNet Residual Block',
                subtitle: 'Overcoming vanishing gradients with identity shortcut connections',
                animation_type: 'resnet-block',
                shapes: {
                    input: "B × C × H × W",
                    output: "B × C × H × W",
                    intermediate: [
                        { name: "First Conv (3x3)", shape: "B × C × H × W" },
                        { name: "First ReLU", shape: "B × C × H × W" },
                        { name: "Second Conv (3x3)", shape: "B × C × H × W" },
                        { name: "Shortcut Branch", shape: "B × C × H × W" }
                    ]
                },
                flops: {
                    formula: "2 \\cdot B \\cdot C^2 \\cdot H \\cdot W \\cdot (3 \\cdot 3 + 3 \\cdot 3)",
                    explanation: "Consists of two 3x3 convolutions. A 3x3 conv with $C$ input channels and $C$ output channels requires $2 \\cdot 3 \\cdot 3 \\cdot C^2$ operations per pixel. Over $H \\cdot W$ pixels and batch size $B$, the FLOP count is $18 \\cdot B \\cdot C^2 \\cdot H \\cdot W$ per conv layer."
                },
                breakthroughs: [
                    "Introduces shortcut/residual connections, allowing gradients to flow directly back through the network without attenuation.",
                    "Solved the degradation problem where deeper neural networks performed worse than shallower ones.",
                    "Enabled training of extremely deep networks (e.g., ResNet-152) and won 1st place in the ILSVRC 2015 challenges."
                ],
                parameters: [
                    { id: "B", name: "Batch Size", min: 1, max: 8, default: 2 },
                    { id: "C", name: "Channels", min: 16, max: 128, step: 16, default: 32 },
                    { id: "H", name: "Height", min: 14, max: 56, step: 14, default: 28 },
                    { id: "W", name: "Width", min: 14, max: 56, step: 14, default: 28 }
                ],
                content: `
The **Residual Block** is the foundational building block of ResNet (Residual Networks). It addresses the "degradation" problem: as networks become deeper, their accuracy saturates and then degrades, which is caused by vanishing or exploding gradients during backpropagation.

### Residual Mapping

Instead of hoping that a few stacked layers can directly fit a desired underlying mapping $\\mathcal{H}(x)$, the residual block explicitly forces these layers to fit a residual mapping $\\mathcal{F}(x) := \\mathcal{H}(x) - x$. 

The original mapping is cast back into:

$$\\mathcal{H}(x) = \\mathcal{F}(x) + x$$

Where:
- $x$ is the input vector to the block.
- $\\mathcal{F}(x)$ is the weight mapping (typically two convolutional layers with ReLU activation in between).
- $\\mathcal{H}(x)$ is the output mapping.

The operation $\\mathcal{F}(x) + x$ is performed by a shortcut connection and element-wise addition.

### Why It Works

If an identity mapping is optimal, it is much easier for optimizer routines to push the weights of the residual mapping $\\mathcal{F}(x)$ toward zero than to learn an identity mapping from scratch using stacked non-linear layers. 

Furthermore, during backpropagation, the gradient with respect to the input contains an additive term:

$$\\frac{\\partial \\mathcal{H}}{\\partial x} = \\frac{\\partial \\mathcal{F}}{\\partial x} + 1$$

Even if the gradient through the weight layers $\\frac{\\partial \\mathcal{F}}{\\partial x}$ becomes extremely small (vanishes), the constant term $+1$ ensures that the gradient flows back through the shortcut connection to earlier layers, preventing vanishing gradient problems.
                `
            }
        };
    }

    init() {
        // Init Canvas Animation
        this.animationController = new AIAnimationController();
        this.animationController.init('vis-canvas', 'vis-overlay');
        
        // Setup Button Listeners
        document.getElementById('btn-play-pause').addEventListener('click', () => this.togglePlayback());
        document.getElementById('btn-reset-vis').addEventListener('click', () => this.resetVis());
        document.getElementById('toggle-mock-data').addEventListener('click', () => this.toggleMockMode());
        
        // Check API and Load Menu
        this.checkBackendConnection();
    }

    async checkBackendConnection() {
        const statusEl = document.getElementById('backend-status');
        
        try {
            const res = await fetch(`${this.apiBaseUrl}/`);
            if (res.ok) {
                statusEl.className = 'status-indicator online';
                statusEl.querySelector('.status-text').textContent = 'Backend Connected';
                this.useMockData = false;
                document.getElementById('toggle-mock-data').classList.remove('active');
            } else {
                throw new Error('Connection failed');
            }
        } catch (e) {
            statusEl.className = 'status-indicator offline';
            statusEl.querySelector('.status-text').textContent = 'Backend Offline';
            this.useMockData = true;
            document.getElementById('toggle-mock-data').classList.add('active');
            console.warn("Backend API not reachable. Automatically running in Mock Data fallback mode.");
        }
        
        this.loadLessonsList();
    }

    toggleMockMode() {
        this.useMockData = !this.useMockData;
        const btn = document.getElementById('toggle-mock-data');
        if (this.useMockData) {
            btn.classList.add('active');
            console.log("Mock Mode manually enabled.");
        } else {
            btn.classList.remove('active');
            console.log("Mock Mode disabled. Re-checking backend server.");
            this.checkBackendConnection();
            return;
        }
        this.loadLessonsList();
    }

    async loadLessonsList() {
        const listEl = document.getElementById('lessons-list');
        listEl.innerHTML = '';
        
        if (this.useMockData) {
            // Load from mock metadata
            this.lessonsMetadata = Object.keys(this.mockLessons).map(key => ({
                id: this.mockLessons[key].id,
                title: this.mockLessons[key].title,
                subtitle: this.mockLessons[key].subtitle
            }));
        } else {
            // Load from FastAPI Backend
            try {
                const res = await fetch(`${this.apiBaseUrl}/api/lessons`);
                this.lessonsMetadata = await res.json();
            } catch (e) {
                console.error("Failed to load backend lessons, reverting to mock data menu.", e);
                this.useMockData = true;
                document.getElementById('toggle-mock-data').classList.add('active');
                this.lessonsMetadata = Object.keys(this.mockLessons).map(key => ({
                    id: this.mockLessons[key].id,
                    title: this.mockLessons[key].title,
                    subtitle: this.mockLessons[key].subtitle
                }));
            }
        }
        
        if (this.lessonsMetadata.length === 0) {
            listEl.innerHTML = '<li class="loading-menu-item">No lessons found.</li>';
            return;
        }
        
        this.lessonsMetadata.forEach(lesson => {
            const li = document.createElement('li');
            li.innerHTML = `
                <button class="lesson-nav-btn" data-id="${lesson.id}">
                    <span class="lesson-title">${lesson.title}</span>
                    <span class="lesson-sub">${lesson.subtitle}</span>
                </button>
            `;
            
            li.querySelector('button').addEventListener('click', (e) => {
                const btn = e.currentTarget;
                const id = btn.getAttribute('data-id');
                this.selectLesson(id);
            });
            
            listEl.appendChild(li);
        });
        
        // Highlight active lesson if any is selected
        if (this.activeLesson) {
            this.highlightActiveMenuItem(this.activeLesson.id);
        }
    }

    highlightActiveMenuItem(id) {
        document.querySelectorAll('.lesson-nav-btn').forEach(btn => {
            if (btn.getAttribute('data-id') === id) {
                btn.classList.add('active');
            } else {
                btn.classList.remove('active');
            }
        });
    }

    async selectLesson(lessonId) {
        console.log(`Loading lesson: ${lessonId}`);
        
        try {
            if (this.useMockData) {
                this.activeLesson = this.mockLessons[lessonId];
            } else {
                const res = await fetch(`${this.apiBaseUrl}/api/lessons/${lessonId}`);
                if (!res.ok) throw new Error("Backend load error");
                this.activeLesson = await res.json();
            }
        } catch (e) {
            console.error("Failed loading lesson details from backend, checking mock fallback...", e);
            this.activeLesson = this.mockLessons[lessonId];
        }
        
        if (!this.activeLesson) {
            alert(`Could not load lesson details for: ${lessonId}`);
            return;
        }
        
        // Highlight in menu
        this.highlightActiveMenuItem(this.activeLesson.id);
        
        // View swap
        document.getElementById('welcome-view').classList.remove('active');
        document.getElementById('lesson-view').classList.add('active');
        
        // Load texts
        document.getElementById('lesson-title').textContent = this.activeLesson.title;
        document.getElementById('lesson-subtitle').textContent = this.activeLesson.subtitle;
        
        // Parse & Render Markdown with LaTeX Math Blocks
        const mdContent = this.activeLesson.content;
        const htmlContent = marked.parse(mdContent);
        const mdContainer = document.getElementById('lesson-markdown');
        mdContainer.innerHTML = htmlContent;
        
        // Trigger KaTeX rendering on the document text
        renderMathInElement(mdContainer, {
            delimiters: [
                {left: "$$", right: "$$", display: true},
                {left: "$", right: "$", display: false},
                {left: "\\(", right: "\\)", display: false},
                {left: "\\[", right: "\\]", display: true}
            ],
            throwOnError: false
        });
        
        // Setup Breakthroughs List
        const breakthroughsList = document.getElementById('breakthroughs-list');
        breakthroughsList.innerHTML = '';
        this.activeLesson.breakthroughs.forEach(text => {
            const li = document.createElement('li');
            li.textContent = text;
            breakthroughsList.appendChild(li);
        });
        
        // Render math formula in KaTeX for complexity card
        const flopsMath = document.getElementById('flops-math-block');
        katex.render(`FLOPS = ${this.activeLesson.flops.formula || '0'}`, flopsMath, {
            displayMode: true,
            throwOnError: false
        });
        
        // Build Interactive Sliders
        this.buildSliders(this.activeLesson.parameters);
        
        // Recalculate and trigger animation start
        this.recalculateMetrics();
        this.animationController.setLesson(this.activeLesson.animation_type, this.sliderValues);
        this.resetVis();
    }

    buildSliders(parameters) {
        const container = document.getElementById('sliders-container');
        container.innerHTML = '';
        this.sliderValues = {};
        
        parameters.forEach(param => {
            const defaultValue = param.default;
            this.sliderValues[param.id] = defaultValue;
            
            const group = document.createElement('div');
            group.className = 'slider-group';
            
            group.innerHTML = `
                <div class="slider-info">
                    <span class="slider-name">${param.name} (${param.id})</span>
                    <span class="slider-value" id="val-${param.id}">${defaultValue}</span>
                </div>
                <input type="range" 
                       class="custom-slider" 
                       id="slider-${param.id}" 
                       min="${param.min}" 
                       max="${param.max}" 
                       step="${param.step || 1}" 
                       value="${defaultValue}">
            `;
            
            const input = group.querySelector('input');
            input.addEventListener('input', (e) => {
                const val = parseInt(e.target.value);
                this.sliderValues[param.id] = val;
                document.getElementById(`val-${param.id}`).textContent = val;
                
                // Recalculate metrics on slider adjustments
                this.recalculateMetrics();
            });
            
            container.appendChild(group);
        });
    }

    recalculateMetrics() {
        if (!this.activeLesson) return;
        
        // Update Static Input/Output display shapes text
        let inShape = this.activeLesson.shapes.input || '';
        let outShape = this.activeLesson.shapes.output || '';
        
        // Dynamic variable replacement in shapes text
        Object.keys(this.sliderValues).forEach(variable => {
            const reg = new RegExp(variable, 'g');
            inShape = inShape.replace(reg, this.sliderValues[variable]);
            outShape = outShape.replace(reg, this.sliderValues[variable]);
        });
        
        document.getElementById('shape-input-val').textContent = inShape;
        document.getElementById('shape-output-val').textContent = outShape;
        
        // Update Intermediate Shapes list
        const intermediateList = document.getElementById('shapes-intermediate');
        intermediateList.innerHTML = '';
        if (this.activeLesson.shapes.intermediate) {
            this.activeLesson.shapes.intermediate.forEach(item => {
                let shapeText = item.shape;
                // Substitute variables
                Object.keys(this.sliderValues).forEach(variable => {
                    const reg = new RegExp(variable, 'g');
                    shapeText = shapeText.replace(reg, this.sliderValues[variable]);
                });
                
                // If it contains heads calculation division, resolve it
                if (shapeText.includes('/')) {
                    // Quick evaluate of expression in string
                    try {
                        const parts = shapeText.split('×');
                        const evaluatedParts = parts.map(part => {
                            if (part.includes('/')) {
                                return Math.round(eval(part.trim()));
                            }
                            return part.trim();
                        });
                        shapeText = evaluatedParts.join(' × ');
                    } catch (err) {}
                }
                
                const li = document.createElement('li');
                li.className = 'intermediate-shape-item';
                li.innerHTML = `
                    <span class="intermediate-shape-name">${item.name}</span>
                    <span class="intermediate-shape-val">${shapeText}</span>
                `;
                intermediateList.appendChild(li);
            });
        }
        
        // Perform FLOPS math evaluation based on selected block
        let flopsCount = 0;
        let explanation = "";
        
        if (this.activeLesson.id === 'transformer-attention') {
            const B = this.sliderValues.B;
            const S = this.sliderValues.S;
            const D = this.sliderValues.D;
            const H = this.sliderValues.H;
            
            // Formula: 4 * B * S * D^2 + 2 * B * H * S^2 * (D/H)
            const projFlops = 4 * B * S * D * D;
            const attnFlops = 2 * B * H * S * S * (D / H);
            flopsCount = projFlops + attnFlops;
            
            explanation = `Calculated: Projections (${(projFlops / 1e6).toFixed(2)}M) + Attention dot-products & updates (${(attnFlops / 1e6).toFixed(2)}M).`;
        } else if (this.activeLesson.id === 'resnet-block') {
            const B = this.sliderValues.B;
            const C = this.sliderValues.C;
            const H = this.sliderValues.H;
            const W = this.sliderValues.W;
            
            // Formula: 2 * B * C^2 * H * W * (3 * 3 + 3 * 3) = 36 * B * C^2 * H * W
            flopsCount = 36 * B * C * C * H * W;
            explanation = `Calculated: 2 conv layers of 3x3 filters ($18 \\cdot B \\cdot C^2 \\cdot H \\cdot W$ operations each).`;
        }
        
        // Render FLOPs output
        const flopsTextVal = flopsCount >= 1e9 
            ? `${(flopsCount / 1e9).toFixed(3)} GFLOPs` 
            : `${(flopsCount / 1e6).toFixed(2)} MFLOPs`;
            
        document.getElementById('flops-number').textContent = flopsTextVal;
        document.getElementById('flops-desc').textContent = explanation;
        
        // Update variables in explanation LaTeX text if present
        renderMathInElement(document.getElementById('flops-desc'), {
            delimiters: [{left: "$", right: "$", display: false}]
        });
        
        // Forward sliders update to animation rendering engine
        this.animationController.updateParameters(this.sliderValues);
    }

    togglePlayback() {
        const icon = document.getElementById('btn-play-pause').querySelector('i');
        if (this.animationController.isPlaying) {
            this.animationController.pause();
            icon.className = 'fa-solid fa-play';
        } else {
            this.animationController.play();
            icon.className = 'fa-solid fa-pause';
        }
    }

    resetVis() {
        this.animationController.reset();
        // Ensure play icon is correct
        const icon = document.getElementById('btn-play-pause').querySelector('i');
        if (this.animationController.isPlaying) {
            icon.className = 'fa-solid fa-pause';
        } else {
            icon.className = 'fa-solid fa-play';
        }
    }

    showWelcome() {
        document.getElementById('lesson-view').classList.remove('active');
        document.getElementById('welcome-view').classList.add('active');
        
        // Remove active class from menu
        document.querySelectorAll('.lesson-nav-btn').forEach(btn => btn.classList.remove('active'));
        
        this.activeLesson = null;
        this.animationController.setLesson(null, {});
    }
}

// Instantiate and start app on page load
const app = new AIApp();
window.app = app; // Bind globally for HTML event handlers
window.addEventListener('DOMContentLoaded', () => {
    app.init();
});

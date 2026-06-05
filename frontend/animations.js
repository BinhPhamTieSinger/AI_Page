/**
 * AI Architecture Lab - Canvas Animation Controller
 * Implements high-performance, interactive, canvas-based visual models of:
 * 1. Transformer Scaled Dot-Product Multi-Head Attention
 * 2. ResNet Residual Block with bypass shortcut & activation paths
 */

class AIAnimationController {
    constructor() {
        this.canvas = null;
        this.ctx = null;
        this.overlay = null;
        this.animationType = null;
        this.params = {};
        this.isPlaying = true;
        this.frameId = null;
        this.time = 0;
        
        // Animation particle arrays
        this.particles = [];
    }

    init(canvasId, overlayId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        this.overlay = document.getElementById(overlayId);
        
        // Resize canvas to match display size (taking into account Retina/DPI screen ratio)
        this.resize();
        window.addEventListener('resize', () => this.resize());
        
        // Start animation loop
        this.loop();
    }

    resize() {
        if (!this.canvas) return;
        const rect = this.canvas.parentElement.getBoundingClientRect();
        
        // Scale for high-DPI screens
        const dpr = window.devicePixelRatio || 1;
        this.canvas.width = rect.width * dpr;
        this.canvas.height = rect.height * dpr;
        
        this.ctx.scale(dpr, dpr);
        this.width = rect.width;
        this.height = rect.height;
    }

    setLesson(animationType, parameters) {
        this.animationType = animationType;
        this.params = { ...parameters };
        this.time = 0;
        this.particles = [];
        
        // Set overlay text
        if (this.overlay) {
            this.overlay.textContent = animationType === 'transformer-attention' 
                ? 'Scale & Product Active' 
                : 'Shortcut Bypass Active';
        }
        
        // Initialize particles if needed
        if (animationType === 'resnet-block') {
            for (let i = 0; i < 25; i++) {
                this.particles.push({
                    progress: Math.random(), // 0 to 1 along path
                    speed: 0.003 + Math.random() * 0.004,
                    branch: Math.random() > 0.4 ? 'conv' : 'shortcut', // main path vs identity
                    size: 2 + Math.random() * 3
                });
            }
        }
    }

    updateParameters(parameters) {
        this.params = { ...this.params, ...parameters };
    }

    play() {
        this.isPlaying = true;
    }

    pause() {
        this.isPlaying = false;
    }

    reset() {
        this.time = 0;
        if (this.animationType === 'resnet-block') {
            this.particles.forEach(p => p.progress = Math.random());
        }
    }

    loop() {
        this.frameId = requestAnimationFrame(() => this.loop());
        
        if (!this.canvas || !this.ctx) return;
        
        // Clear screen with a subtle dark backdrop
        this.ctx.fillStyle = 'rgba(5, 7, 12, 1)';
        this.ctx.fillRect(0, 0, this.width, this.height);
        
        // Run specific animation drawer
        if (this.animationType === 'transformer-attention') {
            this.drawAttention();
        } else if (this.animationType === 'resnet-block') {
            this.drawResNet();
        } else {
            this.drawPlaceholder();
        }
        
        if (this.isPlaying) {
            this.time += 1;
        }
    }

    // Helper: Draw isometric projection block
    drawIsometricBlock(x, y, w, h, d, colorGlow, label = '') {
        const ctx = this.ctx;
        const skew = 0.4; // Skew angle factor
        
        ctx.save();
        
        // Colors
        ctx.shadowBlur = 15;
        ctx.shadowColor = colorGlow;
        ctx.lineWidth = 1.5;
        
        // Front Face
        ctx.fillStyle = 'rgba(20, 25, 40, 0.7)';
        ctx.strokeStyle = colorGlow;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + w, y);
        ctx.lineTo(x + w, y + h);
        ctx.lineTo(x, y + h);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        
        // Top Face
        ctx.fillStyle = 'rgba(30, 40, 60, 0.7)';
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + d * skew, y - d * skew);
        ctx.lineTo(x + w + d * skew, y - d * skew);
        ctx.lineTo(x + w, y);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        
        // Right Face
        ctx.fillStyle = 'rgba(15, 20, 32, 0.7)';
        ctx.beginPath();
        ctx.moveTo(x + w, y);
        ctx.lineTo(x + w + d * skew, y - d * skew);
        ctx.lineTo(x + w + d * skew, y + h - d * skew);
        ctx.lineTo(x + w, y + h);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        
        // Text Label
        if (label) {
            ctx.shadowBlur = 0;
            ctx.fillStyle = 'white';
            ctx.font = 'bold 11px Outfit';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(label, x + w / 2, y + h / 2);
        }
        
        ctx.restore();
    }

    // Helper: Draw line connection with moving dash
    drawConnection(x1, y1, x2, y2, color, isDashed = false) {
        const ctx = this.ctx;
        ctx.save();
        ctx.strokeStyle = color;
        ctx.lineWidth = 1.5;
        
        if (isDashed) {
            ctx.setLineDash([4, 4]);
            ctx.lineDashOffset = -this.time * 0.5;
        }
        
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
        ctx.restore();
    }

    drawAttention() {
        const ctx = this.ctx;
        const B = parseInt(this.params.B || 2);
        const S = parseInt(this.params.S || 32);
        const D = parseInt(this.params.D || 128);
        const H = parseInt(this.params.H || 4);
        
        // Scale values to fit screen beautifully
        const inputWidth = Math.min(60, 20 + D * 0.1);
        const inputHeight = Math.min(100, 30 + S * 0.8);
        const inputDepth = Math.min(30, 5 + B * 5);
        
        // Center alignment calculations
        const centerY = this.height / 2;
        const startX = 50;
        
        // 1. Input Tensor X
        this.drawIsometricBlock(startX, centerY - inputHeight/2, inputWidth, inputHeight, inputDepth, 'hsl(243, 75%, 65%)', 'Input X');
        
        // Label sizes
        ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
        ctx.font = '10px Fira Code';
        ctx.textAlign = 'left';
        ctx.fillText(`[B:${B}, S:${S}, D:${D}]`, startX, centerY + inputHeight/2 + 20);

        // 2. Linear projections arrows and boxes (Q, K, V)
        const projX = startX + inputWidth + 70;
        const qY = centerY - 80;
        const kY = centerY;
        const vY = centerY + 80;
        
        // Draw path arrows from X to projections
        const endX_of_X = startX + inputWidth + 10; // skewed edge
        this.drawConnection(endX_of_X, centerY - 10, projX - 10, qY, 'hsla(243, 75%, 65%, 0.4)', true);
        this.drawConnection(endX_of_X, centerY, projX - 10, kY, 'hsla(243, 75%, 65%, 0.4)', true);
        this.drawConnection(endX_of_X, centerY + 10, projX - 10, vY, 'hsla(243, 75%, 65%, 0.4)', true);
        
        // Draw Q, K, V blocks
        const projW = inputWidth;
        const projH = inputHeight * 0.7; // Smaller split
        const projD = inputDepth;
        
        this.drawIsometricBlock(projX, qY - projH/2, projW, projH, projD, 'hsl(263, 90%, 65%)', 'Query Q');
        this.drawIsometricBlock(projX, kY - projH/2, projW, projH, projD, 'hsl(190, 95%, 50%)', 'Key K');
        this.drawIsometricBlock(projX, vY - projH/2, projW, projH, projD, 'hsl(145, 80%, 50%)', 'Value V');
        
        // 3. Attention calculation step (Q x K^T)
        const attMatX = projX + projW + 90;
        const attMatY = centerY - 40;
        const attMatW = Math.min(80, 20 + S * 0.6); // Attention matrix S x S
        const attMatH = attMatW;
        
        // Draw line connections to Q and K -> Attention Matrix
        this.drawConnection(projX + projW + 10, qY, attMatX - 10, attMatY, 'hsla(263, 90%, 65%, 0.4)');
        this.drawConnection(projX + projW + 10, kY, attMatX - 10, attMatY + 20, 'hsla(190, 95%, 50%, 0.4)');
        
        // Draw Multi-head stacks representing H heads
        for (let h = H - 1; h >= 0; h--) {
            const offset = h * 6;
            const hColor = `hsl(${190 + (h * 70 / H)}, 90%, 55%)`;
            this.drawIsometricBlock(attMatX + offset, attMatY - offset, attMatW, attMatH, 5, hColor, h === 0 ? 'Softmax' : '');
        }
        
        ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
        ctx.font = '10px Fira Code';
        ctx.fillText(`[B:${B}, H:${H}, S:${S}, S:${S}]`, attMatX, attMatY + attMatH + 20);
        ctx.fillText('QKᵀ / √d', attMatX, attMatY - 25 - (H * 3));

        // 4. Dot product with V
        const outX = attMatX + attMatW + 80;
        const outY = centerY;
        const outW = inputWidth;
        const outH = inputHeight;
        
        this.drawConnection(attMatX + attMatW + 10, attMatY + attMatH/2, outX - 10, outY - 10, 'hsla(190, 95%, 50%, 0.4)');
        this.drawConnection(projX + projW + 10, vY, outX - 10, outY + 20, 'hsla(145, 80%, 50%, 0.4)');
        
        // Final Output
        this.drawIsometricBlock(outX, outY - outH/2, outW, outH, inputDepth, 'hsl(243, 75%, 65%)', 'Output Y');
        
        // Draw sliding scanner block in Softmax representing matrix multiplication calculation
        if (this.isPlaying) {
            const pulse = (this.time % 100) / 100;
            ctx.save();
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
            ctx.shadowBlur = 8;
            ctx.shadowColor = 'white';
            ctx.lineWidth = 2;
            
            // Draw a sliding vertical line across the attention matrix front face
            const scanX = attMatX + pulse * attMatW;
            ctx.beginPath();
            ctx.moveTo(scanX, attMatY);
            ctx.lineTo(scanX, attMatY + attMatH);
            ctx.stroke();
            
            // Draw corresponding output slide
            const outScanY = outY - outH/2 + pulse * outH;
            ctx.beginPath();
            ctx.moveTo(outX, outScanY);
            ctx.lineTo(outX + outW, outScanY);
            ctx.stroke();
            
            ctx.restore();
        }
    }

    drawResNet() {
        const ctx = this.ctx;
        const B = parseInt(this.params.B || 2);
        const C = parseInt(this.params.C || 32);
        const H = parseInt(this.params.H || 28);
        const W = parseInt(this.params.W || 28);
        
        // UI dimension scaling
        const tensorDepth = Math.min(45, 8 + C * 0.35); // Thickness based on Channels
        const tensorWidth = Math.min(80, 20 + W * 1.2); // Spatial grid width
        const tensorHeight = Math.min(80, 20 + H * 1.2); // Spatial grid height
        
        // Layout checkpoints
        const centerX = this.width / 2;
        const topY = 60;
        const bottomY = this.height - 70;
        
        // 1. Input Tensor (at top)
        const inputX = centerX - tensorWidth / 2;
        this.drawIsometricBlock(inputX, topY, tensorWidth, tensorHeight, tensorDepth, 'hsl(243, 75%, 65%)', 'Input X');
        ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
        ctx.font = '10px Fira Code';
        ctx.textAlign = 'center';
        ctx.fillText(`[B:${B}, C:${C}, H:${H}, W:${W}]`, centerX, topY - 15);
        
        // Path branches
        const splitY = topY + tensorHeight + 20;
        const leftBranchX = centerX - 100;
        const rightBranchX = centerX + 100;
        
        // Draw flow lines
        // From input to split
        this.drawConnection(centerX, topY + tensorHeight + 5, centerX, splitY, 'hsla(243, 75%, 65%, 0.4)');
        // Branch Split lines
        this.drawConnection(centerX, splitY, leftBranchX, splitY, 'hsla(243, 75%, 65%, 0.4)');
        this.drawConnection(centerX, splitY, rightBranchX, splitY, 'hsla(243, 75%, 65%, 0.4)', true); // Shortcut is dashed
        
        // Left Branch: Convolutions
        const conv1Y = splitY + 45;
        const conv2Y = conv1Y + 70;
        
        // Left line going down through layers
        this.drawConnection(leftBranchX, splitY, leftBranchX, conv2Y + 40, 'hsla(263, 90%, 65%, 0.4)');
        
        // Conv 1 Layer
        this.drawIsometricBlock(leftBranchX - 40, conv1Y - 15, 80, 30, 10, 'hsl(263, 90%, 65%)', 'Conv 3x3');
        // Conv 2 Layer
        this.drawIsometricBlock(leftBranchX - 40, conv2Y - 15, 80, 30, 10, 'hsl(263, 90%, 65%)', 'Conv 3x3');
        
        // Right Branch: Shortcut
        const shortcutJoinY = bottomY - 60;
        this.drawConnection(rightBranchX, splitY, rightBranchX, shortcutJoinY, 'hsla(190, 95%, 50%, 0.4)', true);
        
        // Addition Node "+" (Merge point)
        const mergeX = centerX;
        const mergeY = shortcutJoinY;
        
        // Draw connections merging
        this.drawConnection(leftBranchX, conv2Y + 15, mergeX - 15, mergeY, 'hsla(263, 90%, 65%, 0.4)');
        this.drawConnection(rightBranchX, mergeY, mergeX + 15, mergeY, 'hsla(190, 95%, 50%, 0.4)', true);
        
        // Draw addition node circle
        ctx.save();
        ctx.fillStyle = 'rgba(20, 25, 40, 0.9)';
        ctx.strokeStyle = 'white';
        ctx.shadowBlur = 10;
        ctx.shadowColor = 'white';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(mergeX, mergeY, 15, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        
        ctx.shadowBlur = 0;
        ctx.fillStyle = 'white';
        ctx.font = 'bold 16px Inter';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('+', mergeX, mergeY);
        ctx.restore();
        
        // Flow post-addition to Output
        this.drawConnection(mergeX, mergeY + 15, mergeX, bottomY - 5, 'hsla(145, 80%, 50%, 0.4)');
        
        // Final Output Block
        this.drawIsometricBlock(inputX, bottomY, tensorWidth, tensorHeight, tensorDepth, 'hsl(145, 80%, 50%)', 'Output F(X)+X');
        
        // Render flow particles
        if (this.isPlaying) {
            this.particles.forEach(p => {
                p.progress += p.speed;
                if (p.progress > 1) {
                    p.progress = 0;
                }
                
                let px, py;
                if (p.branch === 'conv') {
                    // Left route
                    if (p.progress < 0.2) {
                        // split center to left
                        const t = p.progress / 0.2;
                        px = centerX - t * (centerX - leftBranchX);
                        py = splitY;
                    } else if (p.progress < 0.8) {
                        // down left path
                        const t = (p.progress - 0.2) / 0.6;
                        px = leftBranchX;
                        py = splitY + t * (mergeY - splitY);
                    } else {
                        // left to merge
                        const t = (p.progress - 0.8) / 0.2;
                        px = leftBranchX + t * (mergeX - leftBranchX);
                        py = mergeY;
                    }
                } else {
                    // Right route (shortcut identity path)
                    if (p.progress < 0.2) {
                        // split center to right
                        const t = p.progress / 0.2;
                        px = centerX + t * (rightBranchX - centerX);
                        py = splitY;
                    } else if (p.progress < 0.8) {
                        // down shortcut
                        const t = (p.progress - 0.2) / 0.6;
                        px = rightBranchX;
                        py = splitY + t * (mergeY - splitY);
                    } else {
                        // right to merge
                        const t = (p.progress - 0.8) / 0.2;
                        px = rightBranchX - t * (rightBranchX - mergeX);
                        py = mergeY;
                    }
                }
                
                // Draw glowing particle
                ctx.save();
                ctx.fillStyle = p.branch === 'conv' ? 'hsl(263, 90%, 75%)' : 'hsl(190, 95%, 70%)';
                ctx.shadowBlur = 8;
                ctx.shadowColor = ctx.fillStyle;
                ctx.beginPath();
                ctx.arc(px, py, p.size, 0, Math.PI * 2);
                ctx.fill();
                ctx.restore();
            });
        }
    }

    drawPlaceholder() {
        const ctx = this.ctx;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
        ctx.font = '14px Inter';
        ctx.textAlign = 'center';
        ctx.fillText('Select a lesson to load architecture model.', this.width / 2, this.height / 2);
    }
}

// Bind to window so app.js can access it
window.AIAnimationController = AIAnimationController;

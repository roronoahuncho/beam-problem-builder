// Beam visualization using Canvas

export function drawBeam(canvas, beam) {
    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;
    
    // Clear
    ctx.clearRect(0, 0, width, height);
    
    // Scaling
    const padding = 60;
    const scale = (width - 2 * padding) / beam.length;
    const beamY = height / 2;
    
    // Helper to convert beam x to canvas x
    const toCanvasX = (x) => padding + x * scale;
    
    // Draw beam line
    ctx.strokeStyle = '#333';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(toCanvasX(0), beamY);
    ctx.lineTo(toCanvasX(beam.length), beamY);
    ctx.stroke();
    
    // Draw supports
    beam.supports.forEach(support => {
        const x = toCanvasX(support.position);
        
        if (support.type === 'pin') {
            // Triangle
            ctx.fillStyle = '#e74c3c';
            ctx.beginPath();
            ctx.moveTo(x, beamY);
            ctx.lineTo(x - 15, beamY + 25);
            ctx.lineTo(x + 15, beamY + 25);
            ctx.closePath();
            ctx.fill();
        } else if (support.type === 'roller') {
            // Circle
            ctx.fillStyle = '#3498db';
            ctx.beginPath();
            ctx.arc(x, beamY + 15, 10, 0, 2 * Math.PI);
            ctx.fill();
            ctx.fillRect(x - 15, beamY + 25, 30, 5);
        }
    });
    
    // Draw loads
    beam.loads.forEach(load => {
        if (load.type === 'point') {
            const x = toCanvasX(load.position);
            const arrowLength = 40;
            const arrowDir = load.magnitude < 0 ? 1 : -1;
            
            // Arrow
            ctx.strokeStyle = '#e67e22';
            ctx.fillStyle = '#e67e22';
            ctx.lineWidth = 3;
            
            ctx.beginPath();
            ctx.moveTo(x, beamY - arrowDir * arrowLength);
            ctx.lineTo(x, beamY);
            ctx.stroke();
            
            // Arrowhead
            ctx.beginPath();
            ctx.moveTo(x, beamY);
            ctx.lineTo(x - 5, beamY - arrowDir * 10);
            ctx.lineTo(x + 5, beamY - arrowDir * 10);
            ctx.closePath();
            ctx.fill();
            
            // Label
            ctx.fillStyle = '#333';
            ctx.font = '12px Arial';
            ctx.textAlign = 'center';
            ctx.fillText(Math.abs(load.magnitude) + ' N', x, beamY - arrowDir * 50);
            
        } else if (load.type === 'distributed') {
            const x1 = toCanvasX(load.start);
            const x2 = toCanvasX(load.end);
            const arrowLength = 30;
            const arrowDir = load.intensity < 0 ? 1 : -1;
            
            // Multiple arrows
            const numArrows = Math.max(3, Math.floor((x2 - x1) / 30));
            ctx.strokeStyle = '#9b59b6';
            ctx.fillStyle = '#9b59b6';
            ctx.lineWidth = 2;
            
            for (let i = 0; i <= numArrows; i++) {
                const x = x1 + (x2 - x1) * (i / numArrows);
                
                ctx.beginPath();
                ctx.moveTo(x, beamY - arrowDir * arrowLength);
                ctx.lineTo(x, beamY);
                ctx.stroke();
                
                ctx.beginPath();
                ctx.moveTo(x, beamY);
                ctx.lineTo(x - 4, beamY - arrowDir * 8);
                ctx.lineTo(x + 4, beamY - arrowDir * 8);
                ctx.closePath();
                ctx.fill();
            }
            
            // Label
            ctx.fillStyle = '#333';
            ctx.font = '12px Arial';
            ctx.textAlign = 'center';
            ctx.fillText(Math.abs(load.intensity) + ' N/m', (x1 + x2) / 2, beamY - arrowDir * 45);
        }
    });
    
    // Draw axis labels
    ctx.fillStyle = '#666';
    ctx.font = '11px Arial';
    ctx.textAlign = 'center';
    
    const numLabels = 5;
    for (let i = 0; i <= numLabels; i++) {
        const x = beam.length * (i / numLabels);
        const canvasX = toCanvasX(x);
        ctx.fillText(x.toFixed(1) + ' m', canvasX, height - 10);
        
        // Tick mark
        ctx.strokeStyle = '#ccc';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(canvasX, beamY + 5);
        ctx.lineTo(canvasX, beamY - 5);
        ctx.stroke();
    }
}

export function drawShearDiagram(canvas, beam) {
    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;
    
    ctx.clearRect(0, 0, width, height);
    
    const padding = 60;
    const paddingBottom = 40; // Extra space for x-axis labels
    const scale = (width - 2 * padding) / beam.length;
    const zeroY = height / 2;
    
    // Find max shear for scaling
    const maxV = beam.getMaxShear();
    const Vscale = (height / 2 - paddingBottom) / Math.abs(maxV.value);
    
    const toCanvasX = (x) => padding + x * scale;
    const toCanvasY = (V) => zeroY - V * Vscale;
    
    // Draw axes
    ctx.strokeStyle = '#ccc';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(padding, 0);
    ctx.lineTo(padding, height - paddingBottom);
    ctx.stroke();
    
    ctx.beginPath();
    ctx.moveTo(padding, zeroY);
    ctx.lineTo(width - padding, zeroY);
    ctx.stroke();
    
    // Draw shear diagram
    ctx.strokeStyle = '#e74c3c';
    ctx.lineWidth = 3;
    ctx.beginPath();
    
    const numPoints = 200;
    for (let i = 0; i <= numPoints; i++) {
        const x = (i / numPoints) * beam.length;
        const V = beam.getShear(x);
        
        if (i === 0) {
            ctx.moveTo(toCanvasX(x), toCanvasY(V));
        } else {
            ctx.lineTo(toCanvasX(x), toCanvasY(V));
        }
    }
    ctx.stroke();
    
    // X-axis labels
    ctx.fillStyle = '#666';
    ctx.font = '11px Arial';
    ctx.textAlign = 'center';
    
    const numLabels = Math.min(10, Math.ceil(beam.length));
    for (let i = 0; i <= numLabels; i++) {
        const x = beam.length * (i / numLabels);
        const canvasX = toCanvasX(x);
        ctx.fillText(x.toFixed(1) + ' m', canvasX, height - 5);
        
        // Tick marks
        ctx.strokeStyle = '#ccc';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(canvasX, zeroY - 5);
        ctx.lineTo(canvasX, zeroY + 5);
        ctx.stroke();
    }
    
    // Y-axis labels
    ctx.textAlign = 'right';
    ctx.fillText('V (N)', padding - 5, 15);
    ctx.fillText('0', padding - 5, zeroY + 5);
    
    const maxVrounded = Math.round(Math.abs(maxV.value) / 1000) * 1000;
    ctx.fillText(maxVrounded.toFixed(0), padding - 5, toCanvasY(maxVrounded) + 5);
    ctx.fillText(-maxVrounded.toFixed(0), padding - 5, toCanvasY(-maxVrounded) + 5);
    
    // Title
    ctx.fillStyle = '#333';
    ctx.font = '14px Arial';
    ctx.textAlign = 'left';
    ctx.fillText('V(x) - Shear Force', 10, 20);
    
    ctx.textAlign = 'right';
    ctx.fillText('Max: ' + Math.abs(maxV.value).toFixed(1) + ' N at x=' + maxV.location.toFixed(2) + ' m', width - 10, 20);
}

export function drawMomentDiagram(canvas, beam) {
    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;
    
    ctx.clearRect(0, 0, width, height);
    
    const padding = 60;
    const paddingBottom = 40; // Extra space for x-axis labels
    const scale = (width - 2 * padding) / beam.length;
    const zeroY = height / 2;
    
    // Find max moment for scaling
    const maxM = beam.getMaxMoment();
    const Mscale = (height / 2 - paddingBottom) / Math.abs(maxM.value);
    
    const toCanvasX = (x) => padding + x * scale;
    const toCanvasY = (M) => zeroY - M * Mscale;
    
    // Draw axes
    ctx.strokeStyle = '#ccc';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(padding, 0);
    ctx.lineTo(padding, height - paddingBottom);
    ctx.stroke();
    
    ctx.beginPath();
    ctx.moveTo(padding, zeroY);
    ctx.lineTo(width - padding, zeroY);
    ctx.stroke();
    
    // Draw moment diagram
    ctx.strokeStyle = '#3498db';
    ctx.lineWidth = 3;
    ctx.beginPath();
    
    const numPoints = 200;
    for (let i = 0; i <= numPoints; i++) {
        const x = (i / numPoints) * beam.length;
        const M = beam.getMoment(x);
        
        if (i === 0) {
            ctx.moveTo(toCanvasX(x), toCanvasY(M));
        } else {
            ctx.lineTo(toCanvasX(x), toCanvasY(M));
        }
    }
    ctx.stroke();
    
    // X-axis labels
    ctx.fillStyle = '#666';
    ctx.font = '11px Arial';
    ctx.textAlign = 'center';
    
    const numLabels = Math.min(10, Math.ceil(beam.length));
    for (let i = 0; i <= numLabels; i++) {
        const x = beam.length * (i / numLabels);
        const canvasX = toCanvasX(x);
        ctx.fillText(x.toFixed(1) + ' m', canvasX, height - 5);
        
        // Tick marks
        ctx.strokeStyle = '#ccc';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(canvasX, zeroY - 5);
        ctx.lineTo(canvasX, zeroY + 5);
        ctx.stroke();
    }
    
    // Y-axis labels
    ctx.textAlign = 'right';
    ctx.fillText('M (N·m)', padding - 5, 15);
    ctx.fillText('0', padding - 5, zeroY + 5);
    
    const maxMrounded = Math.round(Math.abs(maxM.value) / 5000) * 5000;
    ctx.fillText(maxMrounded.toFixed(0), padding - 5, toCanvasY(maxMrounded) + 5);
    if (maxMrounded > 0) {
        ctx.fillText(-maxMrounded.toFixed(0), padding - 5, toCanvasY(-maxMrounded) + 5);
    }
    
    // Title
    ctx.fillStyle = '#333';
    ctx.font = '14px Arial';
    ctx.textAlign = 'left';
    ctx.fillText('M(x) - Bending Moment', 10, 20);
    
    ctx.textAlign = 'right';
    ctx.fillText('Max: ' + Math.abs(maxM.value).toFixed(1) + ' N·m at x=' + maxM.location.toFixed(2) + ' m', width - 10, 20);
}

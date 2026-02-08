// Main application controller
import { Beam, PointLoad, DistributedLoad, AppliedMoment } from './beam_math.js';
import { drawBeam, drawShearDiagram, drawMomentDiagram } from './beam_draw.js';
import { exportToPDF, exportToJSON, generateShareLink } from './export.js';

// Global state
window.beam = null;
window.currentProblem = {
    length: 6,
    units: 'SI',
    type: 'shear-moment',
    supports: [
        { type: 'pin', position: 0 },
        { type: 'roller', position: 6 }
    ],
    loads: [],
    designParams: {
        sigmaAllow: 250e6,
        safetyFactor: 1.5,
        crossSection: 'rectangular'
    }
};

// Initialize
document.addEventListener('DOMContentLoaded', function() {
    console.log('Beam Problem Builder loaded');
    
    // Tab switching
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const tabName = this.dataset.tab;
            switchTab(tabName);
        });
    });
    
    // Problem type change
    document.getElementById('problemType').addEventListener('change', function() {
        const designPanel = document.getElementById('design-panel');
        if (this.value === 'design') {
            designPanel.style.display = 'block';
        } else {
            designPanel.style.display = 'none';
        }
        window.currentProblem.type = this.value;
    });
    
    // Load first example
    loadExample(1);
    updateBeamDiagram();
});

function switchTab(tabName) {
    // Hide all tabs
    document.querySelectorAll('.tab-content').forEach(tab => {
        tab.classList.remove('active');
    });
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    
    // Show selected tab
    document.getElementById(tabName + '-tab').classList.add('active');
    document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');
    
    // Update content based on tab
    if (tabName === 'practice') {
        setupPracticeMode();
    } else if (tabName === 'solution') {
        generateSolution();
    }
}

window.addLoad = function(type) {
    const container = document.getElementById('loads-container');
    const loadId = Date.now();
    
    let html = '<div class="load-item" id="load-' + loadId + '">';
    
    if (type === 'point') {
        html += `
            <label>Point Load:</label>
            Magnitude (N): <input type="number" class="load-magnitude" value="-5000" step="100">
            Position (m): <input type="number" class="load-position" value="3" step="0.5">
            <button class="btn btn-danger btn-sm" onclick="removeLoad(${loadId})">Remove</button>
        `;
    } else if (type === 'distributed') {
        html += `
            <label>Distributed Load:</label>
            Intensity (N/m): <input type="number" class="load-intensity" value="-2000" step="100">
            Start (m): <input type="number" class="load-start" value="0" step="0.5">
            End (m): <input type="number" class="load-end" value="6" step="0.5">
            <button class="btn btn-danger btn-sm" onclick="removeLoad(${loadId})">Remove</button>
        `;
    } else if (type === 'moment') {
        html += `
            <label>Applied Moment:</label>
            Magnitude (N·m): <input type="number" class="load-moment" value="10000" step="100">
            Position (m): <input type="number" class="load-position" value="3" step="0.5">
            <button class="btn btn-danger btn-sm" onclick="removeLoad(${loadId})">Remove</button>
        `;
    }
    
    html += '</div>';
    container.insertAdjacentHTML('beforeend', html);
};

window.removeLoad = function(loadId) {
    const element = document.getElementById('load-' + loadId);
    if (element) element.remove();
};

window.updateBeamDiagram = function() {
    // Read inputs
    const length = parseFloat(document.getElementById('beamLength').value);
    window.currentProblem.length = length;
    
    // Update support positions in currentProblem
    const supportInputs = document.querySelectorAll('.support-pos');
    window.currentProblem.supports[0].position = parseFloat(supportInputs[0].value);
    window.currentProblem.supports[1].position = parseFloat(supportInputs[1].value);
    
    // Parse loads
    window.currentProblem.loads = [];
    document.querySelectorAll('.load-item').forEach(item => {
        const magnitude = item.querySelector('.load-magnitude');
        const intensity = item.querySelector('.load-intensity');
        const position = item.querySelector('.load-position');
        const start = item.querySelector('.load-start');
        const end = item.querySelector('.load-end');
        const moment = item.querySelector('.load-moment');
        
        if (magnitude && position) {
            // Point load
            window.currentProblem.loads.push({
                type: 'point',
                magnitude: parseFloat(magnitude.value),
                position: parseFloat(position.value)
            });
        } else if (intensity && start && end) {
            // Distributed load
            window.currentProblem.loads.push({
                type: 'distributed',
                intensity: parseFloat(intensity.value),
                start: parseFloat(start.value),
                end: parseFloat(end.value)
            });
        } else if (moment && position) {
            // Applied moment
            window.currentProblem.loads.push({
                type: 'moment',
                magnitude: parseFloat(moment.value),
                position: parseFloat(position.value)
            });
        }
    });
    
    // Create beam and solve
    window.beam = new Beam(length);
    
    // Add supports
    window.currentProblem.supports.forEach(support => {
        window.beam.addSupport(support.type, support.position);
    });
    
    // Add loads
    window.currentProblem.loads.forEach(load => {
        if (load.type === 'point') {
            window.beam.addLoad(new PointLoad(load.magnitude, load.position));
        } else if (load.type === 'distributed') {
            window.beam.addLoad(new DistributedLoad(load.intensity, load.start, load.end));
        } else if (load.type === 'moment') {
            window.beam.addLoad(new AppliedMoment(load.magnitude, load.position));
        }
    });
    
    // Solve
    try {
        window.beam.solve();
        
        // Draw
        const canvas = document.getElementById('beamCanvas');
        drawBeam(canvas, window.beam);
        
        console.log('Beam solved successfully');
    } catch (error) {
        alert('Error solving beam: ' + error.message);
        console.error(error);
    }
};

window.randomizeProblem = function() {
    // Generate random problem parameters
    const length = 4 + Math.random() * 8; // 4-12m
    document.getElementById('beamLength').value = length.toFixed(1);
    
    // Clear existing loads
    document.getElementById('loads-container').innerHTML = '';
    
    // Add 1-3 random loads
    const numLoads = 1 + Math.floor(Math.random() * 3);
    for (let i = 0; i < numLoads; i++) {
        const loadType = ['point', 'distributed', 'moment'][Math.floor(Math.random() * 3)];
        addLoad(loadType);
        
        // Randomize values
        setTimeout(() => {
            const lastLoad = document.querySelector('.load-item:last-child');
            if (lastLoad) {
                const inputs = lastLoad.querySelectorAll('input[type="number"]');
                inputs.forEach(input => {
                    if (input.classList.contains('load-magnitude') || input.classList.contains('load-intensity')) {
                        input.value = -1000 - Math.random() * 9000;
                    } else if (input.classList.contains('load-position')) {
                        input.value = (Math.random() * length).toFixed(1);
                    } else if (input.classList.contains('load-start')) {
                        input.value = (Math.random() * length * 0.3).toFixed(1);
                    } else if (input.classList.contains('load-end')) {
                        input.value = (length * 0.7 + Math.random() * length * 0.3).toFixed(1);
                    }
                });
            }
        }, 100 * i);
    }
    
    // Update
    setTimeout(updateBeamDiagram, 500);
};

window.loadExample = function(exampleNum) {
    // Clear
    document.getElementById('loads-container').innerHTML = '';
    
    if (exampleNum === 1) {
        // Simple point load at center
        document.getElementById('beamLength').value = 6;
        addLoad('point');
        setTimeout(() => {
            document.querySelector('.load-magnitude').value = -10000;
            document.querySelector('.load-position').value = 3;
            updateBeamDiagram();
        }, 100);
    }
};

window.resetProblem = function() {
    document.getElementById('beamLength').value = 6;
    document.getElementById('loads-container').innerHTML = '';
    updateBeamDiagram();
};

function setupPracticeMode() {
    if (!window.beam) {
        alert('Please build a problem first!');
        return;
    }
    
    // Draw problem diagram
    const canvas = document.getElementById('practiceCanvas');
    drawBeam(canvas, window.beam);
    
    // Generate problem statement
    const statement = document.getElementById('problemStatement');
    statement.innerHTML = `
        <h4>Problem:</h4>
        <p>A simply supported beam of length ${window.beam.length.toFixed(1)} m is subjected to the following loads:</p>
        <ul>
            ${window.currentProblem.loads.map(load => {
                if (load.type === 'point') {
                    return `<li>Point load of ${Math.abs(load.magnitude)} N at x = ${load.position} m</li>`;
                } else if (load.type === 'distributed') {
                    return `<li>Distributed load of ${Math.abs(load.intensity)} N/m from x = ${load.start} m to x = ${load.end} m</li>`;
                } else {
                    return `<li>Applied moment of ${load.magnitude} N·m at x = ${load.position} m</li>`;
                }
            }).join('')}
        </ul>
        <p><strong>Determine:</strong></p>
        <ol>
            <li>Support reactions</li>
            <li>Maximum shear force and its location</li>
            <li>Maximum bending moment and its location</li>
        </ol>
    `;
    
    // Create answer fields
    const fields = document.getElementById('answer-fields');
    fields.innerHTML = `
        <label>Left Reaction (N):</label>
        <input type="number" id="ans-R1" step="0.1">
        
        <label>Right Reaction (N):</label>
        <input type="number" id="ans-R2" step="0.1">
        
        <label>Maximum |V| (N):</label>
        <input type="number" id="ans-Vmax" step="0.1">
        
        <label>Location of Max |V| (m):</label>
        <input type="number" id="ans-VmaxLoc" step="0.1">
        
        <label>Maximum |M| (N·m):</label>
        <input type="number" id="ans-Mmax" step="0.1">
        
        <label>Location of Max |M| (m):</label>
        <input type="number" id="ans-MmaxLoc" step="0.1">
    `;
};

window.checkAnswers = function() {
    if (!window.beam || !window.beam.solved) {
        alert('No solution available!');
        return;
    }
    
    const tolerance = 0.01; // 1% tolerance
    
    const userR1 = parseFloat(document.getElementById('ans-R1').value);
    const userR2 = parseFloat(document.getElementById('ans-R2').value);
    const userVmax = parseFloat(document.getElementById('ans-Vmax').value);
    const userMmax = parseFloat(document.getElementById('ans-Mmax').value);
    
    const actualR1 = window.beam.reactions[0].value;
    const actualR2 = window.beam.reactions[1].value;
    
    // Find max V and M
    const maxV = window.beam.getMaxShear();
    const maxM = window.beam.getMaxMoment();
    
    const results = document.getElementById('grading-results');
    let html = '<h4>Results:</h4>';
    
    const checkValue = (user, actual, name) => {
        const error = Math.abs(user - actual) / Math.abs(actual);
        const correct = error < tolerance;
        html += `<p class="${correct ? 'correct' : 'incorrect'}">
            ${name}: ${correct ? '✓ Correct' : '✗ Incorrect'} 
            (Your answer: ${user.toFixed(2)}, Actual: ${actual.toFixed(2)})
        </p>`;
    };
    
    checkValue(userR1, actualR1, 'Left Reaction');
    checkValue(userR2, actualR2, 'Right Reaction');
    checkValue(userVmax, Math.abs(maxV.value), 'Max Shear');
    checkValue(userMmax, Math.abs(maxM.value), 'Max Moment');
    
    results.innerHTML = html;
};

function generateSolution() {
    if (!window.beam || !window.beam.solved) {
        alert('Please solve the problem first!');
        return;
    }
    
    const content = document.getElementById('solution-content');
    
    let html = '<h4>Step 1: Calculate Support Reactions</h4>';
    html += '<p>Using equilibrium equations:</p>';
    html += '<p>ΣF_y = 0: R1 + R2 - (total load) = 0</p>';
    html += '<p>ΣM_A = 0: (moments about left support) = 0</p>';
    html += `<p>Solution: R1 = ${window.beam.reactions[0].value.toFixed(2)} N, R2 = ${window.beam.reactions[1].value.toFixed(2)} N</p>`;
    
    html += '<h4>Step 2: Shear Force Diagram</h4>';
    html += '<p>V(x) is piecewise linear, changing at each load point.</p>';
    
    const maxV = window.beam.getMaxShear();
    html += `<p>Maximum shear: |V|_max = ${Math.abs(maxV.value).toFixed(2)} N at x = ${maxV.location.toFixed(2)} m</p>`;
    
    html += '<h4>Step 3: Bending Moment Diagram</h4>';
    html += '<p>M(x) is found by integrating V(x).</p>';
    
    const maxM = window.beam.getMaxMoment();
    html += `<p>Maximum moment: |M|_max = ${Math.abs(maxM.value).toFixed(2)} N·m at x = ${maxM.location.toFixed(2)} m</p>`;
    
    content.innerHTML = html;
    
    // Draw diagrams
    drawShearDiagram(document.getElementById('shearCanvas'), window.beam);
    drawMomentDiagram(document.getElementById('momentCanvas'), window.beam);
    
    // Render math
    if (window.renderMathInElement) {
        renderMathInElement(content);
    }
};

window.exportPDF = exportToPDF;
window.exportJSON = exportToJSON;
window.shareLink = generateShareLink;

console.log('App initialized');

// Export and sharing functions

export function exportToPDF() {
    alert('PDF Export: Use your browser\'s Print function (Ctrl+P / Cmd+P) and select "Save as PDF"');
    window.print();
}

export function exportToJSON() {
    const data = {
        problem: window.currentProblem,
        solution: window.beam ? {
            reactions: window.beam.reactions,
            maxShear: window.beam.getMaxShear(),
            maxMoment: window.beam.getMaxMoment()
        } : null
    };
    
    const json = JSON.stringify(data, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement('a');
    a.href = url;
    a.download = 'beam-problem.json';
    a.click();
    
    URL.revokeObjectURL(url);
}

export function generateShareLink() {
    const data = btoa(JSON.stringify(window.currentProblem));
    const url = window.location.origin + window.location.pathname + '#' + data;
    
    // Copy to clipboard
    navigator.clipboard.writeText(url).then(() => {
        alert('Share link copied to clipboard!\n\n' + url);
    }).catch(() => {
        prompt('Copy this link:', url);
    });
}

// Load from URL hash on page load
window.addEventListener('DOMContentLoaded', function() {
    if (window.location.hash) {
        try {
            const data = JSON.parse(atob(window.location.hash.substring(1)));
            window.currentProblem = data;
            
            // Populate UI with loaded data
            document.getElementById('beamLength').value = data.length;
            // ... populate loads, etc.
            
            console.log('Loaded problem from URL');
        } catch (e) {
            console.error('Failed to load from URL:', e);
        }
    }
});

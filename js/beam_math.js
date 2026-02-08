// Beam mathematics and solver

export class PointLoad {
    constructor(magnitude, position) {
        this.type = 'point';
        this.magnitude = magnitude; // N (negative = downward)
        this.position = position;   // m
    }
}

export class DistributedLoad {
    constructor(intensity, start, end) {
        this.type = 'distributed';
        this.intensity = intensity; // N/m (negative = downward)
        this.start = start;
        this.end = end;
    }
    
    getResultant() {
        return this.intensity * (this.end - this.start);
    }
    
    getResultantLocation() {
        return (this.start + this.end) / 2;
    }
}

export class AppliedMoment {
    constructor(magnitude, position) {
        this.type = 'moment';
        this.magnitude = magnitude; // N·m
        this.position = position;   // m
    }
}

export class Beam {
    constructor(length) {
        this.length = length;
        this.supports = [];
        this.loads = [];
        this.reactions = [];
        this.solved = false;
    }
    
    addSupport(type, position) {
        this.supports.push({ type, position, reaction: 0 });
    }
    
    addLoad(load) {
        this.loads.push(load);
    }
    
    solve() {
        // For simply supported beam (statically determinate)
        if (this.supports.length !== 2) {
            throw new Error('Only 2-support beams supported currently');
        }
        
        // Calculate reactions using equilibrium
        let totalLoad = 0;
        let totalMoment = 0; // About left support
        
        this.loads.forEach(load => {
            if (load.type === 'point') {
                totalLoad += load.magnitude;
                totalMoment += load.magnitude * load.position;
            } else if (load.type === 'distributed') {
                const resultant = load.getResultant();
                totalLoad += resultant;
                totalMoment += resultant * load.getResultantLocation();
            }
        });
        
        // ΣM_A = 0: R2 * L - totalMoment = 0
        const L = this.supports[1].position - this.supports[0].position;
        const R2 = totalMoment / L;
        const R1 = -totalLoad - R2;
        
        this.reactions = [
            { position: this.supports[0].position, value: R1 },
            { position: this.supports[1].position, value: R2 }
        ];
        
        this.solved = true;
    }
    
    getShear(x) {
        // V(x) at position x
        if (!this.solved) throw new Error('Beam not solved');
        
        let V = 0;
        
        // Add reactions to the left
        this.reactions.forEach(reaction => {
            if (reaction.position <= x) {
                V += reaction.value;
            }
        });
        
        // Subtract loads to the left
        this.loads.forEach(load => {
            if (load.type === 'point' && load.position <= x) {
                V += load.magnitude;
            } else if (load.type === 'distributed') {
                if (x >= load.end) {
                    V += load.getResultant();
                } else if (x > load.start) {
                    V += load.intensity * (x - load.start);
                }
            }
        });
        
        return V;
    }
    
    getMoment(x) {
        // M(x) at position x
        if (!this.solved) throw new Error('Beam not solved');
        
        let M = 0;
        
        // Add reactions
        this.reactions.forEach(reaction => {
            if (reaction.position <= x) {
                M += reaction.value * (x - reaction.position);
            }
        });
        
        // Subtract loads
        this.loads.forEach(load => {
            if (load.type === 'point' && load.position <= x) {
                M += load.magnitude * (x - load.position);
            } else if (load.type === 'distributed') {
                if (x >= load.end) {
                    const resultant = load.getResultant();
                    const centroid = load.getResultantLocation();
                    M += resultant * (x - centroid);
                } else if (x > load.start) {
                    const activeLength = x - load.start;
                    const resultant = load.intensity * activeLength;
                    const centroid = load.start + activeLength / 2;
                    M += resultant * (x - centroid);
                }
            } else if (load.type === 'moment' && load.position <= x) {
                M += load.magnitude;
            }
        });
        
        return M;
    }
    
    getMaxShear() {
        // Sample along beam
        const numPoints = 100;
        let maxV = 0;
        let maxLoc = 0;
        
        for (let i = 0; i <= numPoints; i++) {
            const x = (i / numPoints) * this.length;
            const V = Math.abs(this.getShear(x));
            if (V > Math.abs(maxV)) {
                maxV = V * Math.sign(this.getShear(x));
                maxLoc = x;
            }
        }
        
        return { value: maxV, location: maxLoc };
    }
    
    getMaxMoment() {
        const numPoints = 100;
        let maxM = 0;
        let maxLoc = 0;
        
        for (let i = 0; i <= numPoints; i++) {
            const x = (i / numPoints) * this.length;
            const M = Math.abs(this.getMoment(x));
            if (M > Math.abs(maxM)) {
                maxM = M * Math.sign(this.getMoment(x));
                maxLoc = x;
            }
        }
        
        return { value: maxM, location: maxLoc };
    }
}

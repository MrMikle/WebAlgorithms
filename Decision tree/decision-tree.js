class TreeNode {
    predictWithPath() {
        throw new Error('Subclasses must implement predictWithPath');
    }

    collectLeafCounts() {
        throw new Error('Subclasses must implement collectLeafCounts');
    }

    visualizeTree() {
        throw new Error('Subclasses must implement visualizeTree');
    }
}

class LeafNode extends TreeNode {
    constructor(value, count) {
        super();
        this.value = value;
        this.count = count;
    }

    predictWithPath(sample, path = []) {
        return {
            prediction: this.value,
            path: [...path, `Результат: ${this.value} (${this.count} примеров)`]
        };
    }

    collectLeafCounts(counts) {
        counts[this.value] = (counts[this.value] || 0) + this.count;
    }

    visualizeTree(level = 0) {
        return `<div class="tree-leaf" style="margin-left: ${level * 20}px">
                <strong>Результат:</strong> ${this.value} (примеров: ${this.count})
            </div>`;
    }
}

class BranchNode extends TreeNode {
    constructor(feature, children) {
        super();
        this.feature = feature;
        this.children = children;
    }

    predictWithPath(sample, path = []) {
        const featureValue = sample[this.feature];
        const child = this.children[featureValue];

        if (!child) {
            const counts = {};
            this.collectLeafCounts(counts);
            const majority = Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0];
            return {
                prediction: majority,
                path: [...path, `Неизвестное значение "${this.feature} = ${featureValue}", возвращаем наиболее частый результат: ${majority}`]
            };
        }

        path.push(`Признак: ${this.feature} = ${featureValue}`);
        return child.predictWithPath(sample, path);
    }

    collectLeafCounts(counts) {
        Object.values(this.children).forEach(child => {
            child.collectLeafCounts(counts);
        });
    }

    visualizeTree(level = 0) {
        let html = `<div class="tree-node" style="margin-left: ${level * 20}px">
            <strong>${this.feature}</strong>`;

        Object.entries(this.children).forEach(([value, child]) => {
            html += `<div style="margin-left: 20px">
                <strong>→ ${value}:</strong>
                ${child.visualizeTree(level + 1)}
            </div>`;
        });

        html += `</div>`;
        return html;
    }
}

// Класс для реализации дерева решений
class DecisionTree {
    constructor() {
        this.tree = null;
    }
    
    // Основная функция для построения дерева
    buildTree(data, features, target) {
        // Базовые случаи для остановки рекурсии
        const uniqueTargets = [...new Set(data.map(row => row[target]))];
        if (uniqueTargets.length === 1) {
            return new LeafNode(uniqueTargets[0], data.length);
        }
        
        if (features.length === 0) {
            const counts = {};
            data.forEach(row => {
                counts[row[target]] = (counts[row[target]] || 0) + 1;
            });
            const majority = Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0];
            return new LeafNode(majority, data.length);
        }
        
        const bestFeature = this.findBestFeature(data, features, target);
        const featureValues = [...new Set(data.map(row => row[bestFeature]))];
        const remainingFeatures = features.filter(f => f !== bestFeature);
        
        const children = {};
        featureValues.forEach(value => {
            const subset = data.filter(row => row[bestFeature] === value);
            children[value] = this.buildTree(subset, remainingFeatures, target);
        });
        
        return new BranchNode(bestFeature, children);
    }
    
    findBestFeature(data, features, target) {
        let bestFeature = null;
        let bestGini = Infinity;
        
        features.forEach(feature => {
            const gini = this.calculateGiniIndex(data, feature, target);
            if (gini < bestGini) {
                bestGini = gini;
                bestFeature = feature;
            }
        });
        
        return bestFeature;
    }
    
    calculateGiniIndex(data, feature, target) {
        const featureValues = [...new Set(data.map(row => row[feature]))];
        let totalGini = 0;
        
        featureValues.forEach(value => {
            const subset = data.filter(row => row[feature] === value);
            const subsetSize = subset.length;
            const targetCounts = {};
            
            subset.forEach(row => {
                targetCounts[row[target]] = (targetCounts[row[target]] || 0) + 1;
            });
            
            let gini = 1;
            Object.values(targetCounts).forEach(count => {
                gini -= Math.pow(count / subsetSize, 2);
            });
            
            totalGini += (subsetSize / data.length) * gini;
        });
        
        return totalGini;
    }
}

// Функция для парсинга CSV
function parseCSV(csvText) {
    const lines = csvText.trim().split('\n');
    const headers = lines[0].split(',').map(h => h.trim());
    
    const data = [];
    for (let i = 1; i < lines.length; i++) {
        const values = lines[i].split(',');
        if (values.length !== headers.length) continue;
        
        const row = {};
        headers.forEach((header, index) => {
            row[header] = values[index].trim();
        });
        data.push(row);
    }
    
    return {
        headers: headers,
        data: data
    };
}
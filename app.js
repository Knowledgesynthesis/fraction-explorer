// ========================================
// Fraction & Decimal Explorer - App Logic
// ========================================

document.addEventListener('DOMContentLoaded', () => {
    // Initialize all modules
    initTabs();
    initVisualizer();
    initCompare();
    initPlaceValue();
    initPlayground();
    initQuiz();
    initMascot();
});

// ========================================
// Tab Navigation
// ========================================

function initTabs() {
    const tabs = document.querySelectorAll('.nav-tab');
    const contents = document.querySelectorAll('.tab-content');
    
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            const targetId = tab.dataset.tab;
            
            // Update tabs
            tabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            
            // Update content
            contents.forEach(c => c.classList.remove('active'));
            document.getElementById(targetId).classList.add('active');
            
            // Show mascot tip for new tab
            showMascotTip(targetId);
        });
    });
}

// ========================================
// Visualizer Module
// ========================================

function initVisualizer() {
    const numerator = document.getElementById('numerator');
    const denominator = document.getElementById('denominator');
    
    function update() {
        const num = parseInt(numerator.value) || 0;
        const den = parseInt(denominator.value) || 1;
        const decimal = num / den;
        
        // Update decimal display
        document.getElementById('decimalResult').textContent = decimal.toFixed(
            Math.min(6, getDecimalPlaces(decimal))
        );
        
        // Update visualizations
        updatePieChart(num, den);
        updateBarModel(num, den);
        updateGridModel(num, den);
        updateNumberLine(decimal);
        updateFunFact(num, den, decimal);
    }
    
    numerator.addEventListener('input', update);
    denominator.addEventListener('input', update);
    
    // Initial render
    update();
}

function updatePieChart(num, den) {
    const svg = document.getElementById('pieChart');
    const description = document.getElementById('pieDescription');
    svg.innerHTML = '';
    
    const cx = 100, cy = 100, r = 80;
    const effectiveDen = Math.min(den, 20); // Limit slices for visibility
    const effectiveNum = Math.min(num, effectiveDen);
    const sliceAngle = 360 / effectiveDen;
    
    for (let i = 0; i < effectiveDen; i++) {
        const startAngle = i * sliceAngle - 90;
        const endAngle = (i + 1) * sliceAngle - 90;
        const filled = i < effectiveNum;
        
        const path = createPieSlice(cx, cy, r, startAngle, endAngle, filled);
        svg.appendChild(path);
    }
    
    // Center circle for donut effect
    const center = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    center.setAttribute('cx', cx);
    center.setAttribute('cy', cy);
    center.setAttribute('r', 25);
    center.setAttribute('fill', '#1e293b');
    svg.appendChild(center);
    
    description.textContent = `${num} slice${num !== 1 ? 's' : ''} out of ${den}`;
}

function createPieSlice(cx, cy, r, startAngle, endAngle, filled) {
    const start = polarToCartesian(cx, cy, r, startAngle);
    const end = polarToCartesian(cx, cy, r, endAngle);
    const largeArcFlag = endAngle - startAngle > 180 ? 1 : 0;
    
    const d = [
        'M', cx, cy,
        'L', start.x, start.y,
        'A', r, r, 0, largeArcFlag, 1, end.x, end.y,
        'Z'
    ].join(' ');
    
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('d', d);
    path.setAttribute('fill', filled ? 'url(#sliceGradient)' : 'rgba(255,255,255,0.1)');
    path.setAttribute('stroke', '#334155');
    path.setAttribute('stroke-width', '2');
    
    // Add gradient
    if (filled && !document.getElementById('sliceGradient')) {
        const defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
        defs.innerHTML = `
            <linearGradient id="sliceGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" style="stop-color:#6366f1"/>
                <stop offset="100%" style="stop-color:#8b5cf6"/>
            </linearGradient>
        `;
        document.getElementById('pieChart').prepend(defs);
    }
    
    return path;
}

function polarToCartesian(cx, cy, r, angle) {
    const rad = (angle * Math.PI) / 180;
    return {
        x: cx + r * Math.cos(rad),
        y: cy + r * Math.sin(rad)
    };
}

function updateBarModel(num, den) {
    const container = document.getElementById('barModel');
    const description = document.getElementById('barDescription');
    container.innerHTML = '';
    
    const effectiveDen = Math.min(den, 20);
    const effectiveNum = Math.min(num, effectiveDen);
    
    for (let i = 0; i < effectiveDen; i++) {
        const segment = document.createElement('div');
        segment.className = `bar-segment ${i < effectiveNum ? 'filled' : 'empty'}`;
        segment.style.width = `${100 / effectiveDen}%`;
        container.appendChild(segment);
    }
    
    description.textContent = `${num} part${num !== 1 ? 's' : ''} filled out of ${den} parts`;
}

function updateGridModel(num, den) {
    const container = document.getElementById('gridModel');
    const description = document.getElementById('gridDescription');
    container.innerHTML = '';
    
    // Calculate grid size (try to make it square-ish)
    let cols, rows;
    if (den <= 16) {
        cols = Math.ceil(Math.sqrt(den));
        rows = Math.ceil(den / cols);
    } else {
        cols = 10;
        rows = Math.ceil(Math.min(den, 100) / cols);
    }
    
    container.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;
    
    const effectiveDen = Math.min(den, 100);
    const effectiveNum = Math.min(num, effectiveDen);
    
    for (let i = 0; i < effectiveDen; i++) {
        const cell = document.createElement('div');
        cell.className = `grid-cell ${i < effectiveNum ? 'filled' : 'empty'}`;
        container.appendChild(cell);
    }
    
    description.textContent = `${num} square${num !== 1 ? 's' : ''} out of ${den} squares`;
}

function updateNumberLine(decimal) {
    const svg = document.getElementById('numberLine');
    const description = document.getElementById('lineDescription');
    svg.innerHTML = '';
    
    const width = 500, height = 80;
    const margin = 40;
    const lineY = 40;
    
    // Draw main line
    const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    line.setAttribute('x1', margin);
    line.setAttribute('y1', lineY);
    line.setAttribute('x2', width - margin);
    line.setAttribute('y2', lineY);
    line.setAttribute('stroke', '#64748b');
    line.setAttribute('stroke-width', '3');
    svg.appendChild(line);
    
    // Draw tick marks and labels
    const range = Math.ceil(decimal + 0.5);
    const tickCount = Math.min(range + 1, 11);
    const tickSpacing = (width - 2 * margin) / Math.max(range, 1);
    
    for (let i = 0; i <= range && i < 11; i++) {
        const x = margin + i * tickSpacing;
        
        // Tick
        const tick = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        tick.setAttribute('x1', x);
        tick.setAttribute('y1', lineY - 10);
        tick.setAttribute('x2', x);
        tick.setAttribute('y2', lineY + 10);
        tick.setAttribute('stroke', '#94a3b8');
        tick.setAttribute('stroke-width', '2');
        svg.appendChild(tick);
        
        // Label
        const label = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        label.setAttribute('x', x);
        label.setAttribute('y', lineY + 30);
        label.setAttribute('text-anchor', 'middle');
        label.setAttribute('fill', '#94a3b8');
        label.setAttribute('font-size', '14');
        label.textContent = i;
        svg.appendChild(label);
    }
    
    // Draw marker for the decimal
    if (decimal >= 0 && decimal <= range) {
        const markerX = margin + (decimal / Math.max(range, 1)) * (width - 2 * margin);
        
        // Marker circle
        const marker = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        marker.setAttribute('cx', markerX);
        marker.setAttribute('cy', lineY);
        marker.setAttribute('r', '12');
        marker.setAttribute('fill', '#10b981');
        svg.appendChild(marker);
        
        // Value label
        const valueLabel = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        valueLabel.setAttribute('x', markerX);
        valueLabel.setAttribute('y', lineY - 25);
        valueLabel.setAttribute('text-anchor', 'middle');
        valueLabel.setAttribute('fill', '#10b981');
        valueLabel.setAttribute('font-size', '14');
        valueLabel.setAttribute('font-weight', 'bold');
        valueLabel.textContent = decimal.toFixed(2);
        svg.appendChild(valueLabel);
    }
    
    description.textContent = `${decimal.toFixed(2)} is ${decimal < 1 ? 'between 0 and 1' : `between ${Math.floor(decimal)} and ${Math.ceil(decimal)}`}`;
}

function updateFunFact(num, den, decimal) {
    const facts = [
        `A fraction is just a division problem! ${num} ÷ ${den} = ${decimal.toFixed(4)}`,
        `${num}/${den} means "${num} out of ${den} equal parts"`,
        `If you had ${den} cookies and ate ${num}, you'd eat ${(decimal * 100).toFixed(1)}% of them!`,
        `${decimal.toFixed(2)} means ${Math.floor(decimal * 100)} hundredths`,
        `Think of it as: ${num} pieces when something is cut into ${den} pieces`
    ];
    
    document.getElementById('funFact').textContent = facts[Math.floor(Math.random() * facts.length)];
}

// ========================================
// Compare Module
// ========================================

function initCompare() {
    const inputs = ['compare1Num', 'compare1Den', 'compare2Num', 'compare2Den'];
    
    function update() {
        const num1 = parseInt(document.getElementById('compare1Num').value) || 0;
        const den1 = parseInt(document.getElementById('compare1Den').value) || 1;
        const num2 = parseInt(document.getElementById('compare2Num').value) || 0;
        const den2 = parseInt(document.getElementById('compare2Den').value) || 1;
        
        const dec1 = num1 / den1;
        const dec2 = num2 / den2;
        
        // Update decimal displays
        document.getElementById('compare1Decimal').textContent = `= ${dec1.toFixed(4)}`;
        document.getElementById('compare2Decimal').textContent = `= ${dec2.toFixed(4)}`;
        
        // Update comparison bars
        const maxDec = Math.max(dec1, dec2, 0.001);
        document.getElementById('compareBar1').style.width = `${(dec1 / maxDec) * 100}%`;
        document.getElementById('compareBar2').style.width = `${(dec2 / maxDec) * 100}%`;
        
        // Update comparison symbol
        const result = document.getElementById('compareResult');
        const symbol = result.querySelector('.compare-symbol');
        const text = result.querySelector('.compare-text');
        
        if (dec1 < dec2) {
            symbol.textContent = '<';
            text.textContent = 'is less than';
        } else if (dec1 > dec2) {
            symbol.textContent = '>';
            text.textContent = 'is greater than';
        } else {
            symbol.textContent = '=';
            text.textContent = 'is equal to';
        }
        
        // Update thousand grids
        updateThousandGrid('thousandGrid1', num1, den1);
        updateThousandGrid('thousandGrid2', num2, den2);
        
        document.getElementById('gridLabel1').textContent = `${num1} out of ${den1} squares`;
        document.getElementById('gridLabel2').textContent = `${num2} out of ${den2} squares`;
        
        // Update insight
        updateCompareInsight(num1, den1, num2, den2, dec1, dec2);
    }
    
    inputs.forEach(id => {
        document.getElementById(id).addEventListener('input', update);
    });
    
    update();
}

function updateThousandGrid(containerId, num, den) {
    const container = document.getElementById(containerId);
    container.innerHTML = '';
    
    // Normalize to show proportional filling based on 625 cells (25x25)
    const totalCells = 625;
    const filledCells = Math.round((num / den) * totalCells);
    
    for (let i = 0; i < totalCells; i++) {
        const cell = document.createElement('div');
        cell.className = `thousand-cell ${i < filledCells ? 'filled' : ''}`;
        container.appendChild(cell);
    }
}

function updateCompareInsight(num1, den1, num2, den2, dec1, dec2) {
    const insight = document.getElementById('compareInsight');
    
    let message = '';
    
    if (den1 === den2) {
        // Same denominator
        const ratio = num1 !== 0 ? (num2 / num1).toFixed(1) : 'many';
        if (num2 > num1) {
            message = `Since both fractions have ${den1} as the bottom number, we just compare the top numbers. ${num2} is bigger than ${num1}, so ${num2}/${den2} wins!`;
        } else if (num1 > num2) {
            message = `Since both fractions have ${den1} as the bottom number, we just compare the top numbers. ${num1} is bigger than ${num2}, so ${num1}/${den1} wins!`;
        } else {
            message = `Both fractions are exactly the same! ${num1}/${den1} = ${num2}/${den2}`;
        }
        
        // Special case for the 51/1000 vs 510/1000 example
        if (den1 === 1000 && den2 === 1000) {
            if (num1 === 51 && num2 === 510) {
                message = `510/1000 is exactly 10 times bigger than 51/1000! Think of it like having $0.51 vs $0.05 - that's a big difference!`;
            } else if (num1 === 510 && num2 === 51) {
                message = `510/1000 is exactly 10 times bigger than 51/1000! One is like 51 cents, the other is like 5 cents!`;
            }
        }
    } else {
        // Different denominators
        const diff = Math.abs(dec1 - dec2);
        if (diff < 0.001) {
            message = `These fractions are almost equal! The difference is tiny: ${diff.toFixed(4)}`;
        } else {
            const bigger = dec1 > dec2 ? `${num1}/${den1}` : `${num2}/${den2}`;
            const smaller = dec1 > dec2 ? `${num2}/${den2}` : `${num1}/${den1}`;
            const times = Math.max(dec1, dec2) / Math.min(dec1, dec2);
            
            if (times > 1.5) {
                message = `${bigger} is about ${times.toFixed(1)} times bigger than ${smaller}!`;
            } else {
                message = `${bigger} is a bit bigger than ${smaller}. The difference is ${diff.toFixed(4)}.`;
            }
        }
    }
    
    insight.textContent = message;
}

// ========================================
// Place Value Module
// ========================================

function initPlaceValue() {
    const input = document.getElementById('placeValueInput');
    
    function update() {
        const value = input.value.trim();
        updatePlaceValueTable(value);
        updateMoneyVisual(value);
        updateBlocksVisual(value);
    }
    
    input.addEventListener('input', update);
    update();
}

function updatePlaceValueTable(value) {
    const container = document.getElementById('placeValueTable');
    container.innerHTML = '';
    
    // Parse the number
    const num = parseFloat(value) || 0;
    const parts = value.split('.');
    const wholePart = parts[0] || '0';
    const decimalPart = parts[1] || '';
    
    const placeNames = {
        '-3': ['Thousandths', '1/1000'],
        '-2': ['Hundredths', '1/100'],
        '-1': ['Tenths', '1/10'],
        '0': ['Ones', '1'],
        '1': ['Tens', '10'],
        '2': ['Hundreds', '100'],
        '3': ['Thousands', '1000']
    };
    
    // Determine which places to show
    const maxWholePlace = Math.max(wholePart.length - 1, 0);
    const maxDecimalPlace = Math.min(decimalPart.length, 3);
    
    // Build columns from highest to lowest
    for (let place = Math.min(maxWholePlace, 3); place >= -maxDecimalPlace; place--) {
        if (place === -1 && maxDecimalPlace === 0) continue; // Skip if no decimals
        
        const col = document.createElement('div');
        col.className = 'place-column';
        
        // Add decimal point before tenths
        if (place === 0 && maxDecimalPlace > 0) {
            const pointCol = document.createElement('div');
            pointCol.className = 'place-column';
            pointCol.innerHTML = `
                <div class="place-header"></div>
                <div class="place-digit decimal-point">.</div>
            `;
            // We'll add this after the ones column
        }
        
        const names = placeNames[place.toString()] || ['', ''];
        
        // Get the digit for this place
        let digit;
        if (place >= 0) {
            const idx = wholePart.length - 1 - place;
            digit = idx >= 0 && idx < wholePart.length ? wholePart[idx] : '0';
        } else {
            const idx = -place - 1;
            digit = idx < decimalPart.length ? decimalPart[idx] : '0';
        }
        
        col.innerHTML = `
            <div class="place-header">${names[0]}<br><small>(${names[1]})</small></div>
            <div class="place-digit ${digit !== '0' ? 'highlighted' : ''}">${digit}</div>
            <div class="place-value-label">${digit} × ${names[1]} = ${(parseInt(digit) * parseFloat(names[1])).toFixed(place < 0 ? -place : 0)}</div>
        `;
        
        container.appendChild(col);
        
        // Add decimal point after ones
        if (place === 0 && maxDecimalPlace > 0) {
            const pointCol = document.createElement('div');
            pointCol.className = 'place-column';
            pointCol.innerHTML = `
                <div class="place-header"></div>
                <div class="place-digit decimal-point">.</div>
                <div class="place-value-label"></div>
            `;
            container.appendChild(pointCol);
        }
    }
}

function updateMoneyVisual(value) {
    const container = document.getElementById('moneyDisplay');
    const explanation = document.getElementById('moneyExplanation');
    container.innerHTML = '';
    
    const num = parseFloat(value) || 0;
    
    // Convert to cents
    const totalCents = Math.round(num * 100);
    
    const dollars = Math.floor(totalCents / 100);
    const quarters = Math.floor((totalCents % 100) / 25);
    const dimes = Math.floor((totalCents % 25) / 10);
    const nickels = Math.floor((totalCents % 10) / 5);
    const pennies = totalCents % 5;
    
    const moneyItems = [
        { icon: '💵', count: dollars, label: 'Dollar' },
        { icon: '🪙', count: quarters, label: 'Quarter (25¢)' },
        { icon: '🔵', count: dimes, label: 'Dime (10¢)' },
        { icon: '⚪', count: nickels, label: 'Nickel (5¢)' },
        { icon: '🟤', count: pennies, label: 'Penny (1¢)' }
    ];
    
    moneyItems.forEach(item => {
        if (item.count > 0) {
            const div = document.createElement('div');
            div.className = 'money-item';
            div.innerHTML = `
                <span class="money-icon">${item.icon}</span>
                <span class="money-count">${item.count} ${item.label}${item.count > 1 ? 's' : ''}</span>
            `;
            container.appendChild(div);
        }
    });
    
    if (container.children.length === 0) {
        container.innerHTML = '<p style="color: var(--text-muted);">Enter a number to see it as money!</p>';
    }
    
    explanation.textContent = `$${num.toFixed(2)} = ${totalCents} cents total`;
}

function updateBlocksVisual(value) {
    const container = document.getElementById('blocksContainer');
    container.innerHTML = '';
    
    const num = parseFloat(value) || 0;
    const thousandths = Math.round(num * 1000);
    
    const hundreds = Math.floor(thousandths / 100);
    const tens = Math.floor((thousandths % 100) / 10);
    const ones = thousandths % 10;
    
    const groups = [
        { count: hundreds, type: 'hundred', label: 'Flats (100 cubes each)', max: 10 },
        { count: tens, type: 'ten', label: 'Rods (10 cubes each)', max: 10 },
        { count: ones, type: 'one', label: 'Unit cubes', max: 10 }
    ];
    
    groups.forEach(group => {
        if (group.count > 0) {
            const div = document.createElement('div');
            div.className = 'block-group';
            
            const blocksDiv = document.createElement('div');
            blocksDiv.className = 'blocks';
            
            const displayCount = Math.min(group.count, group.max);
            for (let i = 0; i < displayCount; i++) {
                const block = document.createElement('div');
                block.className = `block ${group.type}`;
                blocksDiv.appendChild(block);
            }
            
            div.innerHTML = `<div class="block-label">${group.label}</div>`;
            div.appendChild(blocksDiv);
            div.innerHTML += `<div class="block-count">${group.count}${group.count > group.max ? '+' : ''}</div>`;
            
            container.appendChild(div);
        }
    });
    
    if (container.children.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: var(--text-muted);">Enter a decimal to see the blocks!</p>';
    }
}

// ========================================
// Playground Module
// ========================================

function initPlayground() {
    initPizza();
    initSlider();
    initMatchGame();
}

// Pizza Game
let pizzaSlices = 8;
let eatenSlices = [];

function initPizza() {
    document.getElementById('resetPizza').addEventListener('click', resetPizza);
    drawPizza();
}

function drawPizza() {
    const svg = document.getElementById('pizzaSvg');
    svg.innerHTML = '';
    
    const cx = 100, cy = 100, r = 90;
    const sliceAngle = 360 / pizzaSlices;
    
    // Add gradient definitions
    const defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
    defs.innerHTML = `
        <linearGradient id="pizzaGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" style="stop-color:#fbbf24"/>
            <stop offset="100%" style="stop-color:#f59e0b"/>
        </linearGradient>
        <linearGradient id="crustGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" style="stop-color:#92400e"/>
            <stop offset="100%" style="stop-color:#78350f"/>
        </linearGradient>
    `;
    svg.appendChild(defs);
    
    // Draw crust (outer circle)
    const crust = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    crust.setAttribute('cx', cx);
    crust.setAttribute('cy', cy);
    crust.setAttribute('r', r);
    crust.setAttribute('fill', 'url(#crustGradient)');
    svg.appendChild(crust);
    
    // Draw slices
    for (let i = 0; i < pizzaSlices; i++) {
        const startAngle = i * sliceAngle - 90;
        const endAngle = (i + 1) * sliceAngle - 90;
        
        const slice = createPizzaSlice(cx, cy, r - 8, startAngle, endAngle, i);
        svg.appendChild(slice);
    }
    
    updatePizzaInfo();
}

function createPizzaSlice(cx, cy, r, startAngle, endAngle, index) {
    const start = polarToCartesian(cx, cy, r, startAngle);
    const end = polarToCartesian(cx, cy, r, endAngle);
    const largeArcFlag = endAngle - startAngle > 180 ? 1 : 0;
    
    const d = [
        'M', cx, cy,
        'L', start.x, start.y,
        'A', r, r, 0, largeArcFlag, 1, end.x, end.y,
        'Z'
    ].join(' ');
    
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('d', d);
    path.setAttribute('fill', 'url(#pizzaGradient)');
    path.setAttribute('stroke', '#92400e');
    path.setAttribute('stroke-width', '2');
    path.setAttribute('class', `pizza-slice ${eatenSlices.includes(index) ? 'eaten' : ''}`);
    path.setAttribute('data-index', index);
    
    // Add pepperoni
    if (!eatenSlices.includes(index)) {
        const midAngle = (startAngle + endAngle) / 2;
        const pepX = cx + (r * 0.6) * Math.cos((midAngle * Math.PI) / 180);
        const pepY = cy + (r * 0.6) * Math.sin((midAngle * Math.PI) / 180);
        
        path.addEventListener('click', () => eatSlice(index));
    }
    
    path.addEventListener('click', () => eatSlice(index));
    
    return path;
}

function eatSlice(index) {
    if (!eatenSlices.includes(index)) {
        eatenSlices.push(index);
        drawPizza();
    }
}

function resetPizza() {
    eatenSlices = [];
    drawPizza();
}

function updatePizzaInfo() {
    const remaining = pizzaSlices - eatenSlices.length;
    const decimal = remaining / pizzaSlices;
    const percent = (decimal * 100).toFixed(0);
    
    document.getElementById('pizzaFraction').textContent = `${remaining}/${pizzaSlices}`;
    document.getElementById('pizzaDecimal').textContent = decimal.toFixed(2);
    document.getElementById('pizzaPercent').textContent = `(${percent}%)`;
}

// Decimal Slider
function initSlider() {
    const slider = document.getElementById('decimalSlider');
    
    function update() {
        const value = slider.value / 100;
        document.getElementById('sliderValue').textContent = value.toFixed(2);
        document.getElementById('sliderBarFill').style.width = `${slider.value}%`;
        
        // Find simplest fraction
        const fraction = decimalToFraction(value);
        document.getElementById('sliderFraction').textContent = 
            `= ${slider.value}/100 = ${fraction.num}/${fraction.den}`;
    }
    
    slider.addEventListener('input', update);
    update();
}

function decimalToFraction(decimal) {
    const tolerance = 0.0001;
    let num = 1, den = 1;
    let lower_n = 0, lower_d = 1;
    let upper_n = 1, upper_d = 1;
    
    while (true) {
        let middle_n = lower_n + upper_n;
        let middle_d = lower_d + upper_d;
        
        if (middle_d > 100) break;
        
        if (middle_n / middle_d < decimal - tolerance) {
            lower_n = middle_n;
            lower_d = middle_d;
        } else if (middle_n / middle_d > decimal + tolerance) {
            upper_n = middle_n;
            upper_d = middle_d;
        } else {
            num = middle_n;
            den = middle_d;
            break;
        }
        
        num = middle_n;
        den = middle_d;
    }
    
    return { num, den };
}

// Match Game
let matchScore = 0;
const matchQuestions = [
    { fraction: '1/2', answer: 0.5, options: [0.5, 0.2, 0.12, 0.25] },
    { fraction: '1/4', answer: 0.25, options: [0.25, 0.4, 0.14, 0.75] },
    { fraction: '3/4', answer: 0.75, options: [0.75, 0.34, 0.25, 0.43] },
    { fraction: '1/5', answer: 0.2, options: [0.2, 0.5, 0.15, 0.02] },
    { fraction: '1/10', answer: 0.1, options: [0.1, 0.01, 0.11, 0.9] },
    { fraction: '2/5', answer: 0.4, options: [0.4, 0.25, 0.52, 0.04] },
    { fraction: '3/10', answer: 0.3, options: [0.3, 0.03, 0.31, 0.13] },
    { fraction: '7/10', answer: 0.7, options: [0.7, 0.17, 0.71, 0.07] },
    { fraction: '1/8', answer: 0.125, options: [0.125, 0.18, 0.8, 0.08] },
    { fraction: '3/8', answer: 0.375, options: [0.375, 0.38, 0.83, 0.308] }
];
let currentMatchQuestion;

function initMatchGame() {
    newMatchQuestion();
}

function newMatchQuestion() {
    currentMatchQuestion = matchQuestions[Math.floor(Math.random() * matchQuestions.length)];
    
    document.getElementById('matchQuestion').textContent = currentMatchQuestion.fraction;
    document.getElementById('matchFeedback').textContent = '';
    
    const optionsContainer = document.getElementById('matchOptions');
    optionsContainer.innerHTML = '';
    
    // Shuffle options
    const shuffledOptions = [...currentMatchQuestion.options].sort(() => Math.random() - 0.5);
    
    shuffledOptions.forEach(opt => {
        const btn = document.createElement('button');
        btn.className = 'match-option';
        btn.textContent = opt;
        btn.addEventListener('click', () => checkMatchAnswer(opt, btn));
        optionsContainer.appendChild(btn);
    });
}

function checkMatchAnswer(selected, btn) {
    const correct = selected === currentMatchQuestion.answer;
    const feedback = document.getElementById('matchFeedback');
    
    if (correct) {
        btn.classList.add('correct');
        feedback.textContent = '🎉 Correct! Great job!';
        feedback.style.color = '#10b981';
        matchScore++;
        document.getElementById('matchScore').textContent = matchScore;
        
        setTimeout(newMatchQuestion, 1500);
    } else {
        btn.classList.add('wrong');
        feedback.textContent = `❌ Not quite! ${currentMatchQuestion.fraction} = ${currentMatchQuestion.answer}`;
        feedback.style.color = '#ef4444';
        
        // Show correct answer
        document.querySelectorAll('.match-option').forEach(opt => {
            if (parseFloat(opt.textContent) === currentMatchQuestion.answer) {
                opt.classList.add('correct');
            }
        });
        
        setTimeout(newMatchQuestion, 2000);
    }
}

// ========================================
// Quiz Module
// ========================================

let quizQuestions = [];
let currentQuizIndex = 0;
let quizScore = 0;
let quizDifficulty = 'easy';

function initQuiz() {
    // Difficulty buttons
    document.querySelectorAll('.difficulty-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.difficulty-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            quizDifficulty = btn.dataset.difficulty;
        });
    });
    
    // Start button
    document.getElementById('startQuiz').addEventListener('click', startQuiz);
    document.getElementById('retryQuiz').addEventListener('click', () => {
        document.getElementById('quizResults').classList.add('hidden');
        document.getElementById('quizStart').classList.remove('hidden');
    });
}

function generateQuizQuestions() {
    const questions = [];
    
    const easyFractions = [
        { num: 1, den: 2 }, { num: 1, den: 4 }, { num: 3, den: 4 },
        { num: 1, den: 5 }, { num: 2, den: 5 }, { num: 1, den: 10 }
    ];
    
    const mediumFractions = [
        { num: 3, den: 8 }, { num: 5, den: 8 }, { num: 2, den: 3 },
        { num: 1, den: 3 }, { num: 3, den: 5 }, { num: 7, den: 10 }
    ];
    
    const hardFractions = [
        { num: 51, den: 1000 }, { num: 510, den: 1000 }, { num: 5, den: 1000 },
        { num: 7, den: 8 }, { num: 11, den: 20 }, { num: 3, den: 25 }
    ];
    
    const fractionPool = quizDifficulty === 'easy' ? easyFractions :
                         quizDifficulty === 'medium' ? [...easyFractions, ...mediumFractions] :
                         [...easyFractions, ...mediumFractions, ...hardFractions];
    
    const questionTypes = ['convert', 'compare', 'identify'];
    
    for (let i = 0; i < 10; i++) {
        const type = questionTypes[Math.floor(Math.random() * questionTypes.length)];
        const frac = fractionPool[Math.floor(Math.random() * fractionPool.length)];
        
        if (type === 'convert') {
            const decimal = frac.num / frac.den;
            const correctAnswer = decimal.toFixed(quizDifficulty === 'hard' ? 3 : 2);
            const wrongAnswers = generateWrongDecimals(decimal, 3);
            
            questions.push({
                type: '🎯 Convert',
                text: `What is ${frac.num}/${frac.den} as a decimal?`,
                correct: correctAnswer,
                options: shuffleArray([correctAnswer, ...wrongAnswers])
            });
        } else if (type === 'compare') {
            const frac2 = fractionPool[Math.floor(Math.random() * fractionPool.length)];
            const dec1 = frac.num / frac.den;
            const dec2 = frac2.num / frac2.den;
            
            let correct;
            if (Math.abs(dec1 - dec2) < 0.001) {
                correct = '=';
            } else if (dec1 > dec2) {
                correct = '>';
            } else {
                correct = '<';
            }
            
            questions.push({
                type: '⚖️ Compare',
                text: `${frac.num}/${frac.den} ? ${frac2.num}/${frac2.den}`,
                correct: correct,
                options: ['<', '=', '>']
            });
        } else {
            const decimal = frac.num / frac.den;
            const correctFrac = `${frac.num}/${frac.den}`;
            const wrongFracs = generateWrongFractions(frac, 3);
            
            questions.push({
                type: '🔍 Identify',
                text: `Which fraction equals ${decimal.toFixed(3)}?`,
                correct: correctFrac,
                options: shuffleArray([correctFrac, ...wrongFracs])
            });
        }
    }
    
    return questions;
}

function generateWrongDecimals(correct, count) {
    const wrongs = [];
    const variations = [0.1, -0.1, 0.25, -0.25, 0.5, 0.01, -0.01];
    
    while (wrongs.length < count) {
        const variation = variations[Math.floor(Math.random() * variations.length)];
        let wrong = correct + variation;
        if (wrong < 0) wrong = Math.abs(wrong);
        if (wrong > 2) wrong = wrong / 10;
        
        const wrongStr = wrong.toFixed(correct.toString().split('.')[1]?.length || 2);
        if (!wrongs.includes(wrongStr) && wrongStr !== correct.toFixed(2)) {
            wrongs.push(wrongStr);
        }
    }
    
    return wrongs;
}

function generateWrongFractions(correct, count) {
    const wrongs = [];
    const variations = [
        { numAdd: 1, denAdd: 0 },
        { numAdd: -1, denAdd: 0 },
        { numAdd: 0, denAdd: 1 },
        { numAdd: 0, denAdd: -1 },
        { numMult: 10, denMult: 1 }
    ];
    
    while (wrongs.length < count) {
        const v = variations[Math.floor(Math.random() * variations.length)];
        let newNum = correct.num + (v.numAdd || 0);
        let newDen = correct.den + (v.denAdd || 0);
        
        if (v.numMult) newNum *= v.numMult;
        if (v.denMult) newDen *= v.denMult;
        
        if (newNum < 0) newNum = 1;
        if (newDen < 1) newDen = 2;
        
        const wrongStr = `${newNum}/${newDen}`;
        const correctStr = `${correct.num}/${correct.den}`;
        
        if (!wrongs.includes(wrongStr) && wrongStr !== correctStr) {
            wrongs.push(wrongStr);
        }
    }
    
    return wrongs;
}

function shuffleArray(arr) {
    return [...arr].sort(() => Math.random() - 0.5);
}

function startQuiz() {
    quizQuestions = generateQuizQuestions();
    currentQuizIndex = 0;
    quizScore = 0;
    
    document.getElementById('quizStart').classList.add('hidden');
    document.getElementById('quizResults').classList.add('hidden');
    document.getElementById('quizContainer').classList.remove('hidden');
    document.getElementById('quizQuestionCard').classList.remove('hidden');
    
    showQuizQuestion();
}

function showQuizQuestion() {
    const question = quizQuestions[currentQuizIndex];
    
    // Update progress
    document.getElementById('quizProgress').style.width = `${((currentQuizIndex) / 10) * 100}%`;
    document.getElementById('progressText').textContent = `Question ${currentQuizIndex + 1} of 10`;
    
    // Update question
    document.getElementById('questionType').textContent = question.type;
    document.getElementById('questionText').textContent = question.text;
    document.getElementById('quizFeedback').textContent = '';
    
    // Update options
    const optionsContainer = document.getElementById('answerOptions');
    optionsContainer.innerHTML = '';
    
    question.options.forEach(opt => {
        const btn = document.createElement('button');
        btn.className = 'answer-option';
        btn.textContent = opt;
        btn.addEventListener('click', () => checkQuizAnswer(opt, btn));
        optionsContainer.appendChild(btn);
    });
}

function checkQuizAnswer(selected, btn) {
    const question = quizQuestions[currentQuizIndex];
    const correct = selected === question.correct;
    const feedback = document.getElementById('quizFeedback');
    
    // Disable all buttons
    document.querySelectorAll('.answer-option').forEach(b => {
        b.style.pointerEvents = 'none';
        if (b.textContent === question.correct) {
            b.classList.add('correct');
        }
    });
    
    if (correct) {
        btn.classList.add('correct');
        feedback.textContent = '🎉 Correct!';
        feedback.style.color = '#10b981';
        quizScore++;
    } else {
        btn.classList.add('wrong');
        feedback.textContent = `❌ The answer was ${question.correct}`;
        feedback.style.color = '#ef4444';
    }
    
    // Next question or end
    setTimeout(() => {
        currentQuizIndex++;
        if (currentQuizIndex < 10) {
            showQuizQuestion();
        } else {
            endQuiz();
        }
    }, 1500);
}

function endQuiz() {
    document.getElementById('quizQuestionCard').classList.add('hidden');
    document.getElementById('quizContainer').classList.add('hidden');
    document.getElementById('quizResults').classList.remove('hidden');
    
    const emoji = quizScore >= 9 ? '🏆' : quizScore >= 7 ? '🌟' : quizScore >= 5 ? '👍' : '💪';
    const title = quizScore >= 9 ? 'Perfect!' : quizScore >= 7 ? 'Amazing Job!' : quizScore >= 5 ? 'Good Work!' : 'Keep Practicing!';
    const message = quizScore >= 9 ? "You're a fraction master!" : 
                    quizScore >= 7 ? "You really know your stuff!" :
                    quizScore >= 5 ? "You're getting the hang of it!" : 
                    "Practice makes perfect!";
    
    document.getElementById('resultsEmoji').textContent = emoji;
    document.getElementById('resultsTitle').textContent = title;
    document.getElementById('resultsScore').textContent = `${quizScore}/10`;
    document.getElementById('resultsMessage').textContent = message;
    
    // Confetti for good scores!
    if (quizScore >= 7) {
        createConfetti();
    }
}

function createConfetti() {
    const colors = ['#6366f1', '#ec4899', '#10b981', '#f59e0b', '#8b5cf6'];
    
    for (let i = 0; i < 50; i++) {
        setTimeout(() => {
            const confetti = document.createElement('div');
            confetti.className = 'confetti';
            confetti.style.left = Math.random() * 100 + 'vw';
            confetti.style.top = '-20px';
            confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
            confetti.style.width = Math.random() * 10 + 5 + 'px';
            confetti.style.height = confetti.style.width;
            confetti.style.borderRadius = '50%';
            confetti.style.transition = 'all 3s ease-out';
            
            document.body.appendChild(confetti);
            
            setTimeout(() => {
                confetti.style.top = '110vh';
                confetti.style.transform = `rotate(${Math.random() * 720}deg)`;
            }, 10);
            
            setTimeout(() => confetti.remove(), 3000);
        }, i * 50);
    }
}

// ========================================
// Mascot Module
// ========================================

const mascotTips = {
    visualizer: [
        "Try changing the numbers to see how the pictures change! 🎨",
        "The pie chart and bar model show the same fraction in different ways!",
        "A bigger denominator means smaller pieces! 🍕",
        "Notice how the number line shows where your fraction lives!"
    ],
    compare: [
        "When denominators are the same, just compare the numerators! 📊",
        "51/1000 vs 510/1000 - the zeros matter a lot!",
        "Try comparing 1/2 and 2/4 - surprise, they're equal! 🤯",
        "Bigger denominators don't always mean bigger numbers!"
    ],
    placevalue: [
        "Each place is 10 times bigger than the one to its right! 🔢",
        "The decimal point is like a fence between wholes and parts!",
        "0.5 and 0.50 are the same - trailing zeros don't change the value!",
        "But 0.5 and 0.05 are VERY different! Watch those zeros! ⚠️"
    ],
    playground: [
        "Click the pizza slices to eat them! 🍕",
        "The slider shows how fractions and decimals are connected!",
        "Try to beat your high score in the matching game! 🎮"
    ],
    quiz: [
        "Take your time - there's no rush! ⏰",
        "If you're stuck, think about what the fraction means!",
        "You can always try again to improve your score! 💪"
    ]
};

function initMascot() {
    const mascot = document.getElementById('mascot');
    const bubble = document.getElementById('mascotBubble');
    
    mascot.addEventListener('click', () => {
        const currentTab = document.querySelector('.nav-tab.active').dataset.tab;
        showMascotTip(currentTab);
        bubble.classList.add('show');
        
        setTimeout(() => {
            bubble.classList.remove('show');
        }, 5000);
    });
    
    // Show initial tip
    setTimeout(() => {
        document.getElementById('mascotBubble').classList.add('show');
        setTimeout(() => {
            document.getElementById('mascotBubble').classList.remove('show');
        }, 4000);
    }, 2000);
}

function showMascotTip(tab) {
    const tips = mascotTips[tab] || mascotTips.visualizer;
    const tip = tips[Math.floor(Math.random() * tips.length)];
    document.getElementById('mascotText').textContent = tip;
}

// ========================================
// Utility Functions
// ========================================

function getDecimalPlaces(num) {
    const str = num.toString();
    if (str.includes('.')) {
        return str.split('.')[1].length;
    }
    return 0;
}

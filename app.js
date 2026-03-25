let healthData = null;
let currentDate = new Date().toISOString().split('T')[0];
let currentNutrient = '';
let charts = {};

// Nutriments majeurs pour les statistiques
const MAJOR_NUTRIENTS = [
    'Calories',
    'Glucides',
    'Protéines',
    'Lipides totaux',
    'Fibres',
    'Sucres'
];

async function loadData() {
    try {
        const response = await fetch('health-data.json');
        if (!response.ok) throw new Error('Impossible de charger les données');
        
        healthData = await response.json();
        
        // Mettre à jour header info
        const metadata = healthData.metadata;
        document.getElementById('headerInfo').innerHTML = `
            📅 ${metadata.dateRange.start} à ${metadata.dateRange.end} | 
            🍽️ ${metadata.foodItems} aliments | 
            📊 ${metadata.nutrientRecords.toLocaleString()} enregistrements
        `;
        
        // Remplir le sélecteur de nutriments
        fillNutrientSelect();
        
        // Afficher le conteneur principal
        document.getElementById('loading').style.display = 'none';
        document.getElementById('mainContent').style.display = 'block';
        
        // Définir la date par défaut pour les trois inputs
        const dateInput = document.getElementById('singleDateInput');
        const startDateInput = document.getElementById('startDateInput');
        const endDateInput = document.getElementById('endDateInput');
        
        dateInput.value = currentDate;
        dateInput.min = metadata.dateRange.start;
        dateInput.max = metadata.dateRange.end;
        dateInput.addEventListener('change', updateSingleDayDisplay);
        
        startDateInput.min = metadata.dateRange.start;
        startDateInput.max = metadata.dateRange.end;
        startDateInput.value = currentDate;
        startDateInput.addEventListener('change', updateRangeDisplay);
        
        endDateInput.min = metadata.dateRange.start;
        endDateInput.max = metadata.dateRange.end;
        endDateInput.value = currentDate;
        endDateInput.addEventListener('change', updateRangeDisplay);
        
        // Mettre en place l'écouteur du sélecteur de nutriments
        document.getElementById('nutrientSelect').addEventListener('change', (e) => {
            currentNutrient = e.target.value;
            updateDisplay();
        });
        
        // Initialiser les dates des graphes
        const graphStartDate = document.getElementById('graphStartDate');
        const graphEndDate = document.getElementById('graphEndDate');
        
        // Par défaut: 1er janvier de l'année courante et date actuelle
        const currentYear = new Date().getFullYear();
        const defaultStartDate = `${currentYear}-01-01`;
        
        graphStartDate.value = defaultStartDate;
        graphStartDate.min = metadata.dateRange.start;
        graphStartDate.max = metadata.dateRange.end;
        
        graphEndDate.value = currentDate;
        graphEndDate.min = metadata.dateRange.start;
        graphEndDate.max = metadata.dateRange.end;
        
        // Initialiser les checkboxes des nutriments
        setupNutrientCheckboxes();
        
        // Écouteur pour le checkbox des sports
        const showWorkoutsCheckbox = document.getElementById('showWorkoutsCheckbox');
        if (showWorkoutsCheckbox) {
            showWorkoutsCheckbox.addEventListener('change', updateDisplay);
        }
        
        updateDisplay();
    } catch (error) {
        console.error('Erreur:', error);
        document.getElementById('loading').style.display = 'none';
        document.getElementById('mainContent').style.display = 'block';
        const errorDiv = document.getElementById('error');
        errorDiv.textContent = `❌ Erreur: ${error.message}`;
        errorDiv.style.display = 'block';
    }
}

function fillNutrientSelect() {
    const select = document.getElementById('nutrientSelect');
    const nutrients = new Set();
    
    for (const day of Object.values(healthData.days)) {
        if (day.foods) {
            for (const food of day.foods) {
                for (const nutrient of Object.keys(food.nutrients || {})) {
                    nutrients.add(nutrient);
                }
            }
        }
    }
    
    Array.from(nutrients).sort().forEach(nutrient => {
        const option = document.createElement('option');
        option.value = nutrient;
        option.textContent = nutrient;
        select.appendChild(option);
    });
}

function getAllNutrients() {
    const nutrients = new Set();
    
    for (const day of Object.values(healthData.days)) {
        if (day.foods) {
            for (const food of day.foods) {
                for (const nutrient of Object.keys(food.nutrients || {})) {
                    nutrients.add(nutrient);
                }
            }
        }
    }
    
    return Array.from(nutrients).sort();
}

function setupNutrientCheckboxes() {
    const container = document.getElementById('nutrientCheckboxes');
    const nutrients = getAllNutrients();
    
    // Nutriments prioritaires par défaut
    const priorityNutrients = [
        'Calories', 'Protéines', 'Glucides', 'Lipides totaux', 'Fibres', 'Sucres',
        'Sodium', 'Calcium', 'Fer', 'Vitamine C', 'Vitamine D'
    ];
    
    container.innerHTML = '';
    
    nutrients.forEach(nutrient => {
        const isChecked = priorityNutrients.includes(nutrient) ? 'checked' : '';
        
        const label = document.createElement('label');
        label.className = 'nutrient-checkbox';
        label.innerHTML = `
            <input type="checkbox" value="${nutrient}" ${isChecked}>
            <label>${nutrient}</label>
        `;
        
        container.appendChild(label);
    });
}

function generateNutrientGraphs() {
    const graphStartDate = document.getElementById('graphStartDate').value;
    const graphEndDate = document.getElementById('graphEndDate').value;
    const checkboxes = document.querySelectorAll('#nutrientCheckboxes input[type="checkbox"]:checked');
    
    if (!graphStartDate || !graphEndDate) {
        alert('Veuillez sélectionner les deux dates');
        return;
    }
    
    if (checkboxes.length === 0) {
        alert('Veuillez sélectionner au moins un nutriment');
        return;
    }
    
    const selectedNutrients = Array.from(checkboxes).map(cb => cb.value);
    const container = document.getElementById('graphsContainer');
    container.innerHTML = '';
    
    selectedNutrients.forEach(nutrient => {
        const chartDiv = document.createElement('div');
        chartDiv.className = 'chart-container';
        chartDiv.innerHTML = `
            <h3>${nutrient}</h3>
            <div class="chart-wrapper">
                <canvas id="chart-${nutrient.replace(/[^a-zA-Z0-9]/g, '-')}"></canvas>
            </div>
        `;
        container.appendChild(chartDiv);
    });
    
    // Générer les graphes
    selectedNutrients.forEach(nutrient => {
        const data = getNutrientTrend(nutrient, graphStartDate, graphEndDate);
        drawNutrientChart(nutrient, data);
    });
}

function getNutrientTrend(nutrient, startDate, endDate) {
    const dates = [];
    const values = [];
    
    for (let d = new Date(startDate); d <= new Date(endDate); d.setDate(d.getDate() + 1)) {
        const dateStr = d.toISOString().split('T')[0];
        const dayData = healthData.days[dateStr];
        
        if (dayData && dayData.foods) {
            let total = 0;
            dayData.foods.forEach(food => {
                if (food.nutrients[nutrient]) {
                    total += food.nutrients[nutrient].value;
                }
            });
            
            if (total > 0 || dates.length > 0) { // Inclure les jours sans aliment après le premier jour avec aliment
                dates.push(dateStr);
                values.push(total);
            }
        }
    }
    
    return { dates, values };
}

function drawNutrientChart(nutrient, data) {
    const canvasId = `chart-${nutrient.replace(/[^a-zA-Z0-9]/g, '-')}`;
    const ctx = document.getElementById(canvasId);
    
    if (charts[canvasId]) {
        charts[canvasId].destroy();
    }
    
    charts[canvasId] = new Chart(ctx, {
        type: 'line',
        data: {
            labels: data.dates,
            datasets: [{
                label: nutrient,
                data: data.values,
                borderColor: `hsl(${Math.random() * 360}, 70%, 60%)`,
                backgroundColor: `hsla(${Math.random() * 360}, 70%, 60%, 0.1)`,
                fill: true,
                tension: 0.4,
                pointRadius: 3,
                pointBackgroundColor: `hsl(${Math.random() * 360}, 70%, 60%)`,
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: true,
                    position: 'top'
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: (value) => value.toFixed(0)
                    }
                }
            }
        }
    });
}

function updateDisplay() {
    if (document.getElementById('meals-view').style.display !== 'none') {
        updateSingleDayDisplay();
        updateRangeDisplay();
    } else if (document.getElementById('graph-view').style.display !== 'none') {
        // Les graphes se génèrent on-demand avec le bouton
    } else if (document.getElementById('stats-view').style.display !== 'none') {
        displayStatsView();
    }
}

function updateSingleDayDisplay() {
    const dateInput = document.getElementById('singleDateInput');
    const date = dateInput.value;
    const dayData = healthData.days[date];
    const showWorkouts = document.getElementById('showWorkoutsCheckbox')?.checked ?? true;
    let text = '';
    
    if (dayData && dayData.foods && dayData.foods.length > 0) {
        // Trier les aliments par heure
        let foods = [...dayData.foods];
        
        // Filtrer les workouts si nécessaire
        if (!showWorkouts) {
            foods = foods.filter(f => f.type !== 'workout');
        }
        
        const sortedFoods = foods.sort((a, b) => {
            return parseInt(a.time) - parseInt(b.time);
        });
        
        sortedFoods.forEach(food => {
            const time = String(food.time).padStart(2, '0');
            if (food.type === 'workout') {
                text += `${time}h - ${food.name} (${food.duration} min)\n`;
            } else {
                text += `${time}h - ${food.name}\n`;
            }
        });
    } else {
        text = 'Aucun aliment pour cette date';
    }
    
    document.getElementById('singleDayTextarea').value = text;
}

function updateRangeDisplay() {
    const startDateInput = document.getElementById('startDateInput');
    const endDateInput = document.getElementById('endDateInput');
    const startDate = startDateInput.value;
    const endDate = endDateInput.value;
    const showWorkouts = document.getElementById('showWorkoutsCheckbox')?.checked ?? true;
    let text = '';
    
    if (!startDate || !endDate) {
        document.getElementById('rangeTextarea').value = 'Sélectionnez les deux dates';
        return;
    }
    
    if (new Date(startDate) > new Date(endDate)) {
        document.getElementById('rangeTextarea').value = 'La date de début doit être avant la date de fin';
        return;
    }
    
    // Parcourir toutes les dates de la plage
    for (let d = new Date(startDate); d <= new Date(endDate); d.setDate(d.getDate() + 1)) {
        const dateStr = d.toISOString().split('T')[0];
        const dayData = healthData.days[dateStr];
        
        if (dayData && dayData.foods && dayData.foods.length > 0) {
            // Filtrer les workouts si nécessaire
            let foods = dayData.foods;
            if (!showWorkouts) {
                foods = foods.filter(f => f.type !== 'workout');
            }
            
            if (foods.length > 0) {
                text += `\n${dateStr}:\n`;
                // Trier les aliments par heure
                const sortedFoods = [...foods].sort((a, b) => {
                    return parseInt(a.time) - parseInt(b.time);
                });
                
                sortedFoods.forEach(food => {
                    const time = String(food.time).padStart(2, '0');
                    if (food.type === 'workout') {
                        text += `${time}h - ${food.name} (${food.duration} min)\n`;
                    } else {
                        text += `${time}h - ${food.name}\n`;
                    }
                });
            }
        }
    }
    
    if (!text) {
        text = 'Aucun aliment pour cette période';
    }
    
    document.getElementById('rangeTextarea').value = text.trim();
}

function displayStatsView() {
    // Calculer les moyennes des 30 derniers jours
    const last30Days = {};
    const startDate = new Date(currentDate);
    startDate.setDate(startDate.getDate() - 30);
    
    for (let d = new Date(startDate); d <= new Date(currentDate); d.setDate(d.getDate() + 1)) {
        const dateStr = d.toISOString().split('T')[0];
        const dayData = healthData.days[dateStr];
        
        if (dayData && dayData.foods) {
            // Sommer les nutriments de tous les aliments du jour
            dayData.foods.forEach(food => {
                for (const [nutrient, data] of Object.entries(food.nutrients || {})) {
                    if (!last30Days[nutrient]) {
                        last30Days[nutrient] = [];
                    }
                    last30Days[nutrient].push(data.value);
                }
            });
        }
    }
    
    // Afficher les cartes de statistiques
    let html = '';
    
    for (const [nutrient, values] of Object.entries(last30Days)) {
        const avg = values.reduce((a, b) => a + b, 0) / values.length;
        const max = Math.max(...values);
        const min = Math.min(...values);
        
        html += `
            <div class="card">
                <div class="card-title">${nutrient}</div>
                <div class="card-value">${avg.toFixed(1)}</div>
                <div class="card-unit">Moyenne sur 30 jours | Min: ${min.toFixed(1)} | Max: ${max.toFixed(1)}</div>
            </div>
        `;
    }
    
    document.getElementById('statsCards').innerHTML = html;
    
    // Graphe des nutriments majeurs
    drawMacroChart(last30Days);
}

function drawMacroChart(last30Days) {
    const labels = MAJOR_NUTRIENTS.filter(n => last30Days[n]);
    const data = labels.map(n => {
        const values = last30Days[n];
        return (values.reduce((a, b) => a + b, 0) / values.length).toFixed(1);
    });
    
    const ctx = document.getElementById('macroChart');
    
    if (charts.macro) {
        charts.macro.destroy();
    }
    
    charts.macro = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Moyenne (30 jours)',
                data: data,
                backgroundColor: [
                    'rgba(102, 126, 234, 0.8)',
                    'rgba(118, 75, 162, 0.8)',
                    'rgba(240, 147, 251, 0.8)',
                    'rgba(79, 172, 254, 0.8)',
                    'rgba(0, 242, 254, 0.8)',
                    'rgba(67, 233, 123, 0.8)'
                ],
                borderColor: [
                    '#667eea',
                    '#764ba2',
                    '#f093fb',
                    '#4facfe',
                    '#00f2fe',
                    '#43e97b'
                ],
                borderWidth: 2
            }]
        },
        options: {
            indexAxis: 'y',
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: true,
                    position: 'top'
                }
            },
            scales: {
                x: {
                    beginAtZero: true
                }
            }
        }
    });
}

function switchTab(tab) {
    // Masquer tous les onglets
    document.getElementById('meals-view').style.display = 'none';
    document.getElementById('graph-view').style.display = 'none';
    document.getElementById('stats-view').style.display = 'none';
    
    // Désactiver tous les boutons
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
    
    // Afficher l'onglet sélectionné
    document.getElementById(tab).style.display = 'block';
    
    // Activer le bouton correspondant
    event.target.classList.add('active');
    
    updateDisplay();
}

function copyToClipboard(elementId) {
    const textarea = document.getElementById(elementId);
    textarea.select();
    document.execCommand('copy');
    
    // Feedback visuel
    const btn = event.target;
    const originalText = btn.textContent;
    btn.textContent = 'Copié !';
    setTimeout(() => {
        btn.textContent = originalText;
    }, 2000);
}

function formatDate(dateStr) {
    const date = new Date(dateStr + 'T00:00:00');
    return date.toLocaleDateString('fr-FR', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
}

// Charger les données au démarrage
document.addEventListener('DOMContentLoaded', () => {
    loadData();
    setupTheme();
});

function setupTheme() {
    const themeSelect = document.getElementById('themeSelect');
    const savedTheme = localStorage.getItem('healthAppTheme') || 'default';
    
    themeSelect.value = savedTheme;
    applyTheme(savedTheme);
    
    themeSelect.addEventListener('change', (e) => {
        const theme = e.target.value;
        applyTheme(theme);
        localStorage.setItem('healthAppTheme', theme);
    });
}

function applyTheme(theme) {
    document.body.classList.remove('theme-purple', 'theme-dark', 'theme-light', 'theme-blue', 'theme-green', 'theme-gray');
    
    if (theme !== 'default') {
        document.body.classList.add(`theme-${theme}`);
    }
}

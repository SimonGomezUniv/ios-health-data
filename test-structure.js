#!/usr/bin/env node

/**
 * Script de test: Simulation d'une nouvelle export
 * Crée un dossier de test dans data/ avec un répertoire de structure validée
 */

'use strict';
const fs = require('fs');
const path = require('path');

console.log('🧪 Test: Vérification de la structure du projet\n');

// Test 1: Vérifier que data/ existe
const dataDir = path.join(__dirname, 'data');
if (fs.existsSync(dataDir)) {
  console.log('✅ Dossier data/ existe');
} else {
  console.log('❌ Dossier data/ manquant!');
  process.exit(1);
}

// Test 2: Lister les exports disponibles
const exports = fs.readdirSync(dataDir).filter(f => {
  const fullPath = path.join(dataDir, f);
  return fs.statSync(fullPath).isDirectory() && /^\d{8}$/.test(f);
});

console.log(`✅ Exports trouvées: ${exports.join(', ')}`);

// Test 3: Valider structure de chaque export
exports.forEach(exportDate => {
  const exportPath = path.join(dataDir, exportDate, 'apple_health_export');
  const xmlFile = path.join(exportPath, 'export.xml');
  
  if (fs.existsSync(xmlFile)) {
    const stats = fs.statSync(xmlFile);
    const sizeMB = (stats.size / 1024 / 1024).toFixed(2);
    console.log(`✅ ${exportDate}: export.xml (${sizeMB} MB)`);
  } else {
    console.log(`⚠️  ${exportDate}: export.xml manquant`);
  }
});

// Test 4: Vérifier health-data.json
const healthDataPath = path.join(__dirname, 'health-data.json');
if (fs.existsSync(healthDataPath)) {
  const stats = fs.statSync(healthDataPath);
  const sizeMB = (stats.size / 1024 / 1024).toFixed(2);
  const data = JSON.parse(fs.readFileSync(healthDataPath, 'utf8'));
  
  console.log(`\n✅ health-data.json (${sizeMB} MB)`);
  console.log(`   📊 Aliments: ${data.metadata.foodItems}`);
  console.log(`   📈 Enregistrements: ${data.metadata.nutrientRecords}`);
  console.log(`   📅 Période: ${data.metadata.dateRange.start} → ${data.metadata.dateRange.end}`);
  console.log(`   📂 Jours: ${Object.keys(data.days).length}`);
} else {
  console.log('❌ health-data.json manquant! Lancez: node parse-health-data.js');
}

// Test 5: Vérifier serveur
console.log('\n🔗 Vérification du serveur...');
try {
  const http = require('http');
  const options = {
    hostname: 'localhost',
    port: 3000,
    path: '/api/health-data',
    method: 'GET',
    timeout: 2000
  };
  
  const req = http.request(options, (res) => {
    if (res.statusCode === 200) {
      console.log('✅ API /api/health-data répond');
      console.log('✅ Serveur: http://localhost:3000');
    } else {
      console.log(`⚠️  API retourne: HTTP ${res.statusCode}`);
    }
  });
  
  req.on('error', (err) => {
    console.log('⚠️  Serveur pas accessible (npm start?)');
  });
  
  req.end();
} catch (err) {
  console.log('⚠️  Erreur test serveur:', err.message);
}

console.log('\n📋 Commandes disponibles:');
console.log('  node parse-health-data.js       → Parser la dernière export');
console.log('  node update-export.js <path>   → Ajouter une nouvelle export');
console.log('  npm start                       → Démarrer le serveur web');
console.log('  node test-structure.js          → Ce script');

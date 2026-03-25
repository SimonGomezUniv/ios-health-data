#!/usr/bin/env node

/**
 * QUICK START - Santé Data Visualizer
 * 
 * Commandes principales pour gérer le projet
 */

const fs = require('fs');
const path = require('path');

console.log(`
╔════════════════════════════════════════════════════════════════╗
║         📊 HEALTH DATA VISUALIZER - Quick Reference           ║
╚════════════════════════════════════════════════════════════════╝

🚀 DÉMARRAGE RAPIDE
───────────────────────────────────────────────────────────────

  1️⃣  npm start                    → Lancer le serveur
  2️⃣  Ouvrir http://localhost:3000 → Voir l'interface

💡 COMMANDES PRINCIPALES
───────────────────────────────────────────────────────────────

  Données:
    node parse-health-data.js       → Parser export actuelle
    node test-structure.mjs         → Vérifier la structure

  Ajouter une export:
    node update-export.js <path>              → Auto-date
    node update-export.js <path> 20260401    → Date spécifique

  Serveur:
    npm start                       → Port 3000
    npm run parse                   → Juste parser
    npm run dev                     → Parse + server

📊 INFORMATIONS ACTUELLES
───────────────────────────────────────────────────────────────
`);

// Afficher les données actuelles
const healthDataPath = path.join(__dirname, 'health-data.json');
if (fs.existsSync(healthDataPath)) {
  const data = JSON.parse(fs.readFileSync(healthDataPath, 'utf8'));
  const {metadata} = data;
  
  console.log(`  Aliments:          ${metadata.foodItems} variétés`);
  console.log(`  Enregistrements:   ${metadata.nutrientRecords} données`);
  console.log(`  Période couverte:  ${metadata.dateRange.start} → ${metadata.dateRange.end}`);
  console.log(`  Jours:             ${Object.keys(data.days).length} jours`);
  console.log(`  Mise à jour:       ${new Date(metadata.exportDate).toLocaleString('fr-FR')}`);
}

console.log(`
📁 EXPORTS DISPONIBLES
───────────────────────────────────────────────────────────────
`);

const dataDir = path.join(__dirname, 'data');
if (fs.existsSync(dataDir)) {
  const exports = fs.readdirSync(dataDir)
    .filter(f => {
      const fullPath = path.join(dataDir, f);
      return fs.statSync(fullPath).isDirectory() && /^\d{8}$/.test(f);
    })
    .sort();
  
  exports.forEach((exp, idx) => {
    const isLatest = idx === exports.length - 1;
    const marker = isLatest ? '⭐' : '  ';
    const xmlPath = path.join(dataDir, exp, 'apple_health_export', 'export.xml');
    const size = fs.statSync(xmlPath).size / 1024 / 1024;
    console.log(`  ${marker} ${exp}  (${size.toFixed(2)} MB)`);
  });
}

console.log(`
📚 DOCUMENTATION
───────────────────────────────────────────────────────────────

  USER_GUIDE.md      → Guide complet d'utilisation
  STRUCTURE.md       → Architecture et fonctionnement
  CHANGELOG.md       → Historique des changements

🔗 LIENS UTILES
───────────────────────────────────────────────────────────────

  http://localhost:3000            → Interface web
  http://localhost:3000/api/health-data → API JSON

🆘 BESOIN D'AIDE?
───────────────────────────────────────────────────────────────

  Vérifier la structure:     node test-structure.mjs
  Voir les logs parser:      node parse-health-data.js
  Lire la documentation:     cat USER_GUIDE.md

🎯 PROCHAINES ÉTAPES
───────────────────────────────────────────────────────────────

  Nouvelle export Apple Health?
    → node update-export.js "/chemin/vers/export"
  
  Serveur ne repeat pas?
    → npm start
  
  Données ne s'affichent pas?
    → Vérifier: node test-structure.mjs

════════════════════════════════════════════════════════════════
Version: 2.0 | Architecture: data/YYYYMMDD | Status: ✅ Ready
════════════════════════════════════════════════════════════════
`);

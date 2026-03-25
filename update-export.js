#!/usr/bin/env node

/**
 * Script pour ajouter une nouvelle export Apple Health et mettre à jour les données
 * 
 * Utilisation:
 *   node update-export.js /chemin/vers/apple_health_export [YYYYMMDD]
 * 
 * Exemples:
 *   node update-export.js "C:\Users\simon\Downloads\apple_health_export"
 *   node update-export.js "C:\Users\simon\Downloads\apple_health_export" 20260401
 */

const fs = require('fs');
const path = require('path');

const args = process.argv.slice(2);

if (args.length === 0) {
  console.log('❌ Erreur: veuillez fournir le chemin vers le dossier apple_health_export');
  console.log('\nUtilisation:');
  console.log('  node update-export.js <chemin> [date]');
  console.log('\nExemples:');
  console.log('  node update-export.js "C:\\Downloads\\apple_health_export"');
  console.log('  node update-export.js "C:\\Downloads\\apple_health_export" 20260401');
  console.log('\nNote: La date par défaut est aujourd\'hui au format YYYYMMDD');
  process.exit(1);
}

const exportPath = args[0];
const dateString = args[1] || new Date().toISOString().split('T')[0].replace(/-/g, '');

// Vérifier que le chemin existe
if (!fs.existsSync(exportPath)) {
  console.error(`❌ Erreur: le chemin "${exportPath}" n'existe pas`);
  process.exit(1);
}

// Vérifier que export.xml existe
const xmlFile = path.join(exportPath, 'export.xml');
if (!fs.existsSync(xmlFile)) {
  console.error(`❌ Erreur: le fichier "${xmlFile}" n'existe pas`);
  process.exit(1);
}

// Créer le dossier data s'il n'existe pas
const dataDir = path.join(__dirname, 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
  console.log(`✅ Dossier ${dataDir} créé`);
}

// Créer le dossier daté
const targetDir = path.join(dataDir, dateString);
if (fs.existsSync(targetDir)) {
  console.log(`⚠️  Le dossier ${dateString} existe déjà. Remplacement...`);
  fs.rmSync(targetDir, { recursive: true, force: true });
}

// Copier le dossier export
const destExportPath = path.join(targetDir, 'apple_health_export');
fs.mkdirSync(destExportPath, { recursive: true });

function copyRecursive(src, dest) {
  const files = fs.readdirSync(src);
  
  files.forEach(file => {
    const srcPath = path.join(src, file);
    const destPath = path.join(dest, file);
    
    if (fs.statSync(srcPath).isDirectory()) {
      if (!fs.existsSync(destPath)) {
        fs.mkdirSync(destPath, { recursive: true });
      }
      copyRecursive(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  });
}

copyRecursive(exportPath, destExportPath);
console.log(`✅ Export copié vers ${targetDir}`);

// Lancer le parser
console.log('\n🔄 Relancement du parser...\n');
require('./parse-health-data.js');

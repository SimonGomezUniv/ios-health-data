const express = require('express');
const path = require('path');
const fs = require('fs');
const app = express();
const PORT = 3000;

app.use(express.static(__dirname));

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

// API endpoint pour les données de santé
app.get('/api/health-data', (req, res) => {
  try {
    const healthDataPath = path.join(__dirname, 'health-data.json');
    const healthData = JSON.parse(fs.readFileSync(healthDataPath, 'utf8'));
    res.json(healthData);
  } catch (err) {
    console.error('Erreur chargement health-data.json:', err);
    res.status(500).json({ error: 'Impossible de charger les données' });
  }
});

app.listen(PORT, () => {
  console.log(`\n🌐 Serveur démarré: http://localhost:${PORT}`);
  console.log('Appuyez sur Ctrl+C pour arrêter');
});

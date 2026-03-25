# 📊 Guide d'Utilisation - Health Data Visualizer

## 🚀 Démarrage Rapide

```bash
# 1. Parser les données (première utilisation)
node parse-health-data.js

# 2. Lancer le serveur
npm start

# 3. Ouvrir http://localhost:3000
```

## 📁 Structure du Projet (Nouvelle Architecture)

```
health-data/
├── server.js                    # Serveur Express
├── parse-health-data.js         # Parser (auto-détecte la dernière export)
├── update-export.js             # Script pour ajouter une nouvelle export
├── app.js                       # Logique client (3 onglets)
├── index.html                   # Interface web
├── health-data.json             # Données (regénéré après parse)
├── test-structure.mjs           # Script de test/diagnostic
├── data/                        # Dossier contenant les exports
│   └── 20260325/                # Format: YYYYMMDD (date de l'export)
│       └── apple_health_export/
│           ├── export.xml       # Fichier XML principal
│           ├── export_cda.xml   # CDA format
│           ├── electrocardiograms/
│           └── workout-routes/
└── archive/                     # Ancienne structure (obsolète)
```

## 🔄 Ajouter une Nouvelle Export Apple Health

### Option 1: Script Automatique ⚡ (Recommandé)

```bash
# Avec date automatique (date du jour)
node update-export.js "C:\chemin\vers\apple_health_export"

# Avec date spécifique
node update-export.js "C:\chemin\vers\apple_health_export" 20260401
```

Le script:
- ✅ Crée le dossier `data/YYYYMMDD/`
- ✅ Copie le dossier `apple_health_export/`
- ✅ Relance le parser automatiquement
- ✅ Régénère `health-data.json`

### Option 2: Manuel

1. Créer un dossier `data/YYYYMMDD/` (ex: `data/20260401/`)
2. Placer l'export: `data/20260401/apple_health_export/`
3. Exécuter: `node parse-health-data.js`
4. Redémarrer le serveur: `npm start`

## 📂 Format des Dates

| Exemple | Signification |
|---------|--------------|
| `20260325` | 25 mars 2026 |
| `20260401` | 1er avril 2026 |
| `20231231` | 31 décembre 2023 |

**Format**: `YYYYMMDD` (8 chiffres, 4 + 2 + 2)

## 🔍 Diagnostic et Tests

```bash
# Tester la structure et afficher les statistiques
node test-structure.mjs

# Voir les enregistrements traités
node parse-health-data.js

# Vérifier l'API
curl http://localhost:3000/api/health-data
```

### Résultat Attendu

```
🧪 Test: Vérification de la structure du projet

✅ Dossier data/ existe
✅ Exports trouvées: 20260325
✅ 20260325: export.xml (2240.31 MB)

✅ health-data.json (0.70 MB)
   📊 Aliments: 1226
   📈 Enregistrements: 40170
   📅 Période: 2023-12-31 → 2026-03-25
   📂 Jours: 369

✅ API /api/health-data répond
✅ Serveur: http://localhost:3000
```

## 🎯 Fonctionnement du Parser Automatique

Le parser utilise **`getLatestExportFolder()`** qui:

1. 📂 Lit le dossier `data/`
2. 🔍 Filtre les sous-dossiers au format YYYYMMDD
3. 📊 Trie alphabétiquement
4. ✅ Utilise le dernier (le plus récent = la plus grande date)

**Exemple**:
```
data/
├── 20260325/  ← Parser scan ces dossiers
├── 20260326/
└── 20260401/  ← SÉLECTIONNÉ (20260401 > 20260326 > 20260325)
```

## 📋 Commandes Disponibles

| Commande | Description |
|----------|------------|
| `npm start` | Démarrer le serveur (port 3000) |
| `npm run parse` | Parser l'export la plus récente |
| `npm run dev` | Parse + server (batch) |
| `node parse-health-data.js` | Parser avec logs détaillés |
| `node update-export.js <path> [date]` | Ajouter une nouvelle export |
| `node test-structure.mjs` | Tester la structure |

## 🌐 Interface Web

### Onglet 1: **Repas** 🍽️
- Liste de tous les aliments par date
- Heure du repas
- Filtrage des séances de sport (optionnel)

### Onglet 2: **Graphes** 📈
- Calories par jour (graphique en barres)
- Protéines, lipides, glucides (lignes)
- Sélection de plage de dates
- Téléchargement en CSV

### Onglet 3: **Statistiques** 📊
- Aliment le plus consommé
- Calories moyennes
- Macronutriments (P/L/G)
- Tendances temporelles

## 🛠️ Troubleshooting

### ❌ "Port 3000 déjà utilisé"
```bash
# Arrêter tous les processus Node.js
Get-Process node | Stop-Process -Force

# Ou utiliser un autre port
npm start -- --port=3001
```

### ❌ "export.xml non trouvé"
```bash
# Vérifier le chemin
ls data/20260325/apple_health_export/export.xml

# Vérifier que le dossier existe
ls data/YYYYMMDD/apple_health_export/
```

### ❌ "health-data.json vide ou ancien"
```bash
# Régénérer les données
node parse-health-data.js

# Vérifier les métadonnées
node -e "console.log(require('./health-data.json').metadata)"
```

### ❌ "Données ne s'affichent pas"
1. Vérifier que le serveur répond: `npm start`
2. Vérifier que health-data.json existe et n'est pas vide
3. Ouvrir la console du navigateur (F12) pour les erreurs
4. Relancer: `npm start`

## 🔐 Notes Importantes

- **Permissions**: Assurez-vous que les dossiers sont lisibles
- **Taille**: 2 GB+ d'XML est normal - le parsing prend ~20 secondes
- **Cache**: health-data.json est regénéré à chaque parse
- **Autosave**: Le serveur ne sauvegarde pas automatiquement les personnalisations

## 📚 Ressources

- [Express.js](https://express.js.com/)
- [Chart.js](https://www.chartjs.org/)
- [fast-xml-parser](https://github.com/NaturalIntelligence/fast-xml-parser)
- Apple Health Documentation

---

**Version**: 2.0 (Architecture refactorisée avec data/)  
**Dernière mise à jour**: 2026-03-25  
**Statut**: ✅ Production-ready

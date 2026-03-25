# 🏥 Apple Health Data Visualizer

A complete solution for extracting, processing and visualizing your Apple Health data exported via Yazio.

## 🎯 Version 2.0 - Scalable Architecture

**New**: Dynamic folder detection for multiple exports! 🚀

```
✅ Auto-discovers latest export in data/YYYYMMDD/ format
✅ Supports unlimited historical exports
✅ Zero code changes needed for new imports
✅ RESTful API for frontend
```

## 📊 Current Data Status

| Metric | Value |
|--------|-------|
| Foods | 1,226 unique items |
| Records | 40,170 nutrient entries |
| Date Range | 2023-12-31 to 2026-03-25 |
| Days | 369 days of data |
| Export | 20260325 (Latest) |

## 🚀 Quick Start

```bash
# 1. Start server
npm start
# → Visit http://localhost:3000

# 2. Add new export (when available)
node update-export.js "/path/to/apple_health_export"

# 3. Verify everything works
node test-structure.mjs
```

## 📁 Project Structure

```
health-data/
├── server.js                    # Express server + /api/health-data endpoint
├── parse-health-data.js         # Smart XML parser (auto-detects latest export)
├── update-export.js             # Script to import new exports
├── test-structure.mjs           # Diagnostic & verification
├── app.js                       # Client-side logic
├── index.html                   # Web interface
├── health-data.json             # Generated data
│
├── data/                        # All exports (NEW!)
│   └── 20260325/
│       └── apple_health_export/
│           ├── export.xml
│           ├── export_cda.xml
│           ├── electrocardiograms/
│           └── workout-routes/
│
└── Documentation/
    ├── USER_GUIDE.md            # Complete user guide
    ├── STRUCTURE.md             # Technical architecture
    ├── CHANGELOG.md             # Change history
    └── README_FR.md             # French version
```

## 💡 How It Works

### Smart Export Detection

Parser automatically finds the latest export:

```javascript
// Routes: data/ → filter YYYYMMDD dirs → sort alphabetically → pick last
// Result: Most recent export loaded automatically ✅

// Example:
// data/20260325/ (March 25, 2026)
// data/20260401/ (April 1, 2026) ← SELECTED! Auto-updated when parsing
```

## 📝 Features

### 3-Tab Interface
1. **Meals** 🍽️ - Daily food log with timestamps
2. **Graphs** 📈 - Calories, macros, date range selection
3. **Stats** 📊 - Food frequency, averages, trends

### Data Processing
- ✅ XML streaming (handles 2GB+ files)
- ✅ Automatic deduplication (name + time)
- ✅ Workout extraction (50+ types)
- ✅ Nutrient aggregation

### API
- `GET /api/health-data` - Fetch all data
- `GET /` - Web interface
- Static file serving

## 🔧 Commands

```bash
# Core
npm start                           # Launch server (port 3000)
node parse-health-data.js          # Parse latest export
npm run dev                         # Parse + server

# Imports
node update-export.js "<path>"     # Auto-date
node update-export.js "<path>" 20260401  # Custom date

# Tools
npm run test                        # Run diagnostics
npm run help                        # Show quick reference
```

## 📥 Adding New Exports

### When you have a new Apple Health export (e.g., April 2026)

```bash
# Method 1: Automatic (Recommended)
node update-export.js "C:\Users\YourName\Downloads\apple_health_export"

# Method 2: Manual
# 1. Create: data/20260401/apple_health_export/
# 2. Run: node parse-health-data.js
```

The parser will **automatically** detect and use the latest date! ✅

### Date Format: YYYYMMDD
- `20260325` = March 25, 2026
- `20260401` = April 1, 2026
- Alphabetically sorted = Chronologically sorted for 8-digit dates

## 📊 Data Statistics

Last generated: 2026-03-25

```
📁 Parser: Found data/20260325/
📖 Processing: 2,240 MB XML file
✓ Extracted: 40,170 nutrient records
✓ Identified: 1,226 unique foods
✓ Covered: 369 days of data
✅ Generated: 0.70 MB health-data.json
```

## 🔍 Verify Installation

```bash
node test-structure.mjs

# Expected:
# ✅ Dossier data/ exists
# ✅ Exports found: 20260325
# ✅ Files valid
# ✅ health-data.json ready
# ✅ API responds
```

## 🆘 Troubleshooting

| Issue | Solution |
|-------|----------|
| Port 3000 in use | `Get-Process node \| Stop-Process`  |
| File not found | Check `data/20260325/apple_health_export/export.xml` |
| No data displayed | `npm start` and refresh browser |
| JSON empty | Run `node parse-health-data.js` |

## 📚 Documentation

- **USER_GUIDE.md** - Complete tutorial and reference
- **README_FR.md** - French version
- **STRUCTURE.md** - Technical deep dive
- **CHANGELOG.md** - What changed in v2.0

## 🛠️ Tech Stack

- **Backend**: Node.js + Express
- **Data**: fast-xml-parser (streaming)
- **Frontend**: Vanilla JS + Chart.js 4.x
- **API**: RESTful JSON endpoints

## 🎯 Key Improvements (v2.0)

| Before | After |
|--------|-------|
| ❌ Hardcoded path | ✅ Dynamic detection |
| ❌ Single export | ✅ Multiple exports |
| ❌ No API | ✅ RESTful API |
| ❌ Manual updates | ✅ Auto-import script |
| ❌ No diagnostics | ✅ Test utilities |

## 📈 Future Enhancements

- [ ] Database integration (SQLite/PostgreSQL)
- [ ] Multi-user support
- [ ] Advanced trend analysis
- [ ] Export to different formats (CSV, PDF)
- [ ] Comparative analysis (date ranges)
- [ ] Mobile responsive design

## 📄 License

MIT

## 🎉 Status

**✅ Production Ready**
- Tested and verified
- Full documentation
- Scalable architecture
- Zero breaking changes

---

**Updated**: March 25, 2026  
**Version**: 2.0 (Scalable Architecture)  
**Quick Start**: `npm start`
├── index.html                # Interface web
├── app.js                    # Logique JavaScript côté client
├── package.json              # Dépendances
└── 20260325/
    └── apple_health_export/
        └── export.xml        # Votre export Apple Health (~2 GB)
```

## 🚀 Installation et Utilisation

### 1. Installer les dépendances

```bash
npm install
```

### 2. Parser les données XML

```bash
npm run parse
```

⏱️ **Note:** La première exécution prendra du temps (dépend de votre processeur et de la taille du fichier XML). Le script affiche la progression en temps réel.

**Résultat:** Un fichier `health-data.json` sera créé contenant vos données structurées.

### 3. Lancer le serveur

```bash
npm run server
```

Ouvrez votre navigateur à **http://localhost:3000**

### Ou tout en un :

```bash
npm run dev
```

## 📊 Fonctionnalités

### Vue Jour
- 📅 Sélectionnez une date
- 🍽️ Voir tous les aliments consommés
- 📊 Vue d'ensemble des nutriments du jour

### Vue Graphes
- 📈 Tendance d'un nutriment sur 90 jours
- 🥧 Répartition des aliments par nutriment
- Sélectionnez le nutriment avec le dropdown

### Vue Statistiques
- 📊 Moyennes, min et max sur les 30 derniers jours
- 📉 Comparaison des 6 nutriments majeurs
- Cartes récapitulatives

## 📝 Données Extraites

Le parser charge les informations suivantes depuis l'export Yazio :

### Nutriments Majeurs
- **Énergie:** Calories, Énergie Active
- **Macronutriments:** Glucides, Protéines, Lipides (total, saturés, monoinsaturés, polyinsaturés)
- **Fibre & Sucres:** Fibres, Sucres
- **Minéraux:** Sodium, Potassium, Calcium, Magnésium, Fer, Zinc, Cuivre, Manganèse, Phosphore, Iode, Sélénium, Chlorure
- **Vitamines:** A, B6, B12, C, D, E, K, Folate, Niacine, Acide Pantothénique, Riboflavine, Thiamine, Biotine
- **Autres:** Eau, Cholestérol

### Structure du JSON

```json
{
  "metadata": {
    "exportDate": "2026-03-25T...",
    "source": "Apple Health Export (Yazio)",
    "totalRecords": 50000,
    "nutrientRecords": 45000,
    "foodItems": 1500,
    "dateRange": {
      "start": "2024-01-01",
      "end": "2026-03-25"
    }
  },
  "days": {
    "2026-03-25": {
      "date": "2026-03-25",
      "foods": [
        {
          "foods": "Banane",
          "nutrients": {
            "Protéines": 1.09,
            "Calories": 89,
            ...
          }
        }
      ],
      "nutrients": {
        "Protéines": {
          "total": 45.5,
          "unit": "g",
          "details": [...]
        }
      }
    }
  }
}
```

## ⚙️ Détails Techniques

### Parser (`parse-health-data.js`)
- Utilise un parser streaming pour gérer les gros fichiers XML
- Traite le XML par chunks pour éviter les débordements mémoire
- Filtre uniquement les données Yazio (sourceName="Yazio")
- Agrège les données par date et par nutriment

### Frontend (`app.js`)
- **100% traitement côté client** après le chargement des données
- Pas de requête serveur supplémentaire après le JSON
- Graphes interactifs avec Chart.js
- Calculs en temps réel

## 🔒 Confidentialité

- Toutes vos données restent **localement** après le parsing initial
- Le serveur ne fait que servir les fichiers statiques
- Les données ne sont jamais envoyées ailleurs

## 💡 Astuces

### Optimiser la performance du parser

Si le fichier XML est très volumineux et le parsing lent :

1. **Augmenter la RAM Node.js:**
   ```bash
   node --max-old-space-size=4096 parse-health-data.js
   ```

2. **Filtrer les dates** (si vous n'avez besoin que d'une période):
   Modifiez `parse-health-data.js` ligne ~50 pour ajouter un filtre de date

### Utiliser le JSON pour autre chose

Vous pouvez aussi utiliser `health-data.json` dans:
- Des scripts Python d'analyse
- Des dashboards externes (Grafana, etc.)
- Des exports Excel/CSV personnalisés

## 📦 Format de sortie alternatif

Pour générer d'autres formats (CSV, Excel, etc.), modifiez la fonction `save()` dans `parse-health-data.js`.

## 🐛 Dépannage

### Erreur: "Cannot find module 'fast-xml-parser'"
```bash
npm install
```

### Le parser prend trop de temps
- Normal pour 2 GB. Peut prendre 30-60 minutes selon le système
- Utilisez `node --max-old-space-size=4096` si ça plante

### Le JSON est trop volumineux
- Le fichier est comprimé sans espacements
- Vous pouvez réduire les nutriments mesurés (voir ligne ~20 du parser)

## 📄 Licence

Libre d'utilisation pour usage personnel.

---

**Créé pour vos données de santé personnelles. À vous de les explorer ! 📊**

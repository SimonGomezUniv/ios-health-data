# Structure du Projet Health Data

## 📁 Architecture Refactorisée

```
health-data/
├── parse-health-data.js       # Parser XML → JSON (découverte auto)
├── update-export.js           # Script pour ajouter une nouvelle export
├── app.js                      # Logique client
├── index.html                  # Interface web
├── health-data.json            # Données générées (à jour)
├── data/                       # Nouvelles exports (créé automatiquement)
│   ├── 20260325/               # Export du 2025-03-25
│   │   └── apple_health_export/
│   │       ├── export.xml
│   │       ├── export_cda.xml
│   │       ├── electrocardiograms/
│   │       └── workout-routes/
│   ├── 20260401/               # Export du 2026-04-01 (futur)
│   │   └── apple_health_export/
│   └── ...
└── archive/                    # Ancienne structure (déprécié)
```

## 🔄 Fonctionnement du Parser Dynamique

Le `parse-health-data.js` utilise la fonction `getLatestExportFolder()` qui:

1. **Scanne** le dossier `/data/`
2. **Filtre** les sous-dossiers au format `YYYYMMDD` (8 chiffres)
3. **Trie** alphabétiquement
4. **Sélectionne** le plus récent (le dernier alphabétiquement)
5. **Parse** l'export trouvé

**Résultat**: À chaque exécution du parser, l'export le plus récent est automatiquement utilisé ✅

```javascript
// À partir du parse-health-data.js ligne 1-30
function getLatestExportFolder() {
  const dataDir = path.join(__dirname, 'data');
  const folders = fs.readdirSync(dataDir).filter(f => {
    const fullPath = path.join(dataDir, f);
    return fs.statSync(fullPath).isDirectory() && /^\d{8}$/.test(f);
  });
  const latestFolder = folders.sort().pop();
  console.log(`📁 Utilisation de l'export: ${latestFolder}`);
  return path.join(dataDir, latestFolder);
}
```

## 📋 Ajouter une Nouvelle Export

### Méthode 1: Script Automatique (Recommandé)

```bash
# Avec date automatique (aujourd'hui)
node update-export.js "C:\chemin\vers\apple_health_export"

# Avec date spécifique
node update-export.js "C:\chemin\vers\apple_health_export" 20260401
```

Le script:
- ✅ Crée le dossier data/ si nécessaire
- ✅ Crée `data/YYYYMMDD/`
- ✅ Copie le dossier `apple_health_export/`
- ✅ Relance automatiquement le parser
- ✅ Génère `health-data.json` à jour

### Méthode 2: Manuel

```bash
# 1. Placer le dossier export
#    C:\Users\simon\Desktop\cmder\src\health-data\data\20260401\apple_health_export\

# 2. Relancer le parser
node parse-health-data.js

# 3. Redémarrer le serveur (si en production)
npm start
```

## 🎯 Format des Données

Format de date: **YYYYMMDD** (8 chiffres)
- `20260325` = 25 mars 2026
- `20260401` = 1er avril 2026
- `20231231` = 31 décembre 2023

Le parser trie alphabétiquement → la plus grande date est la plus récente ✅

## 📊 Exemple: Ajouter une Export Janvier 2026

```
health-data/
├── data/
│   ├── 20260325/  ← Export actuelle
│   │   └── apple_health_export/...
│   └── 20260401/  ← Nouvelle export
│       └── apple_health_export/...
```

**Exécution du parser**: Détecte `20260401 > 20260325` → utilise 20260401 ✅

## 📈 Historique des Versions

Avant la refactorisation:
```
health-data/
└── 20260325/apple_health_export/...  ← Hardcodé dans le parser
```

Après la refactorisation:
```
health-data/
└── data/
    ├── 20260325/apple_health_export/...
    ├── 20260326/apple_health_export/...  ← Auto-détecté
    └── ...
```

## 🚀 Démarrage

```bash
# 1. Parser les données (une seule fois ou à chaque nouvel export)
node parse-health-data.js

# 2. Démarrer le serveur
npm start

# 3. Ouvrir http://localhost:3000
```

## 🔍 Diagnostic

Vérifier quel export est utilisé:
```bash
node parse-health-data.js
# Output: 📁 Utilisation de l'export: 20260325
```

Voir la taille des données:
```bash
# Windows PowerShell
ls health-data.json | Select-Object Length
```

Voir les statistiques:
```bash
node parse-health-data.js
# Output:
# 📊 Statistiques:
# - Enregistrements traités: 40170
# - Aliments uniques: 1226
# - Période couverte: 2023-12-31 à 2026-03-25
```

---

**Maintenu par**: Agent Copilot  
**Dernière mise à jour**: 2026-03-25

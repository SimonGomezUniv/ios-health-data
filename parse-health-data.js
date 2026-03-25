const fs = require('fs');
const path = require('path');
const { XMLParser } = require('fast-xml-parser');

// Fonction pour trouver le dossier d'export le plus récent
function getLatestExportFolder() {
  const dataDir = path.join(__dirname, 'data');
  
  if (!fs.existsSync(dataDir)) {
    throw new Error(`Dossier data/ n'existe pas. Créez ${dataDir} et ajoutez des dossiers datés (ex: 20260325).`);
  }
  
  const folders = fs.readdirSync(dataDir).filter(f => {
    const fullPath = path.join(dataDir, f);
    return fs.statSync(fullPath).isDirectory() && /^\d{8}$/.test(f);
  });
  
  if (folders.length === 0) {
    throw new Error(`Aucun dossier daté trouvé dans ${dataDir}. Créez au moins un dossier au format YYYYMMDD (ex: 20260325).`);
  }
  
  // Trier les dossiers par date (le plus récent en dernier)
  const latestFolder = folders.sort().pop();
  const latestPath = path.join(dataDir, latestFolder);
  
  console.log(`📁 Utilisation de l'export: ${latestFolder}`);
  
  return latestPath;
}

const EXPORT_FOLDER = getLatestExportFolder();
const XML_FILE = path.join(EXPORT_FOLDER, 'apple_health_export/export.xml');
const OUTPUT_FILE = path.join(__dirname, 'health-data.json');

// Configuration pour le parser XML
const xmlOptions = {
  ignoreAttributes: false,
  attributeNamePrefix: '@_',
  textNodeName: 'value',
  parseAttributeValue: true,
};

// Dictionnaire pour les types de sports
const WORKOUT_TYPES = {
  'HKWorkoutActivityTypeSwimming': 'Natation',
  'HKWorkoutActivityTypeTraditionalStrengthTraining': 'Renforcement musculaire',
  'HKWorkoutActivityTypeWalking': 'Marche',
  'HKWorkoutActivityTypeRunning': 'Course',
  'HKWorkoutActivityTypeCycling': 'Vélo',
  'HKWorkoutActivityTypeDownhillSkiing': 'Ski alpin',
  'HKWorkoutActivityTypeCross-CountrySkiing': 'Ski de fond',
  'HKWorkoutActivityTypeSnowboarding': 'Snowboard',
  'HKWorkoutActivityTypeRowing': 'Aviron',
  'HKWorkoutActivityTypeHiking': 'Randonnée',
  'HKWorkoutActivityTypeYoga': 'Yoga',
  'HKWorkoutActivityTypePilates': 'Pilates',
  'HKWorkoutActivityTypeElliptical': 'Elliptique',
  'HKWorkoutActivityTypeStairClimbing': 'Escaliers'
};

// Liste des nutriments dont nous voulons tracker les données
const NUTRIENT_TYPES = {
  'HKQuantityTypeIdentifierDietaryEnergyConsumed': 'Calories',
  'HKQuantityTypeIdentifierDietaryCarbohydrates': 'Glucides',
  'HKQuantityTypeIdentifierDietaryProtein': 'Protéines',
  'HKQuantityTypeIdentifierDietaryFatTotal': 'Lipides totaux',
  'HKQuantityTypeIdentifierDietaryFatSaturated': 'Lipides saturés',
  'HKQuantityTypeIdentifierDietaryFatMonounsaturated': 'Lipides monoinsaturés',
  'HKQuantityTypeIdentifierDietaryFatPolyunsaturated': 'Lipides polyinsaturés',
  'HKQuantityTypeIdentifierDietaryFiber': 'Fibres',
  'HKQuantityTypeIdentifierDietarySugar': 'Sucres',
  'HKQuantityTypeIdentifierDietarySodium': 'Sodium',
  'HKQuantityTypeIdentifierDietaryPotassium': 'Potassium',
  'HKQuantityTypeIdentifierDietaryCalcium': 'Calcium',
  'HKQuantityTypeIdentifierDietaryMagnesium': 'Magnésium',
  'HKQuantityTypeIdentifierDietaryIron': 'Fer',
  'HKQuantityTypeIdentifierDietaryZinc': 'Zinc',
  'HKQuantityTypeIdentifierDietaryCopper': 'Cuivre',
  'HKQuantityTypeIdentifierDietaryManganese': 'Manganèse',
  'HKQuantityTypeIdentifierDietaryPhosphorus': 'Phosphore',
  'HKQuantityTypeIdentifierDietaryIodine': 'Iode',
  'HKQuantityTypeIdentifierDietarySelenium': 'Sélénium',
  'HKQuantityTypeIdentifierDietaryChloride': 'Chlorure',
  'HKQuantityTypeIdentifierDietaryVitaminA': 'Vitamine A',
  'HKQuantityTypeIdentifierDietaryVitaminB6': 'Vitamine B6',
  'HKQuantityTypeIdentifierDietaryVitaminB12': 'Vitamine B12',
  'HKQuantityTypeIdentifierDietaryVitaminC': 'Vitamine C',
  'HKQuantityTypeIdentifierDietaryVitaminD': 'Vitamine D',
  'HKQuantityTypeIdentifierDietaryVitaminE': 'Vitamine E',
  'HKQuantityTypeIdentifierDietaryVitaminK': 'Vitamine K',
  'HKQuantityTypeIdentifierDietaryFolate': 'Folate',
  'HKQuantityTypeIdentifierDietaryNiacin': 'Niacine',
  'HKQuantityTypeIdentifierDietaryPantothenicAcid': 'Acide pantothénique',
  'HKQuantityTypeIdentifierDietaryRiboflavin': 'Riboflavine',
  'HKQuantityTypeIdentifierDietaryThiamin': 'Thiamine',
  'HKQuantityTypeIdentifierDietaryBiotin': 'Biotine',
  'HKQuantityTypeIdentifierDietaryWater': 'Eau',
  'HKQuantityTypeIdentifierDietaryCholesterol': 'Cholestérol',
};

class HealthDataParser {
  constructor() {
    this.data = {};
    this.stats = {
      totalRecords: 0,
      nutrientRecords: 0,
      foodItems: 0,
      dateRange: { start: null, end: null }
    };
  }

  parseDate(dateString) {
    // Format: "2026-03-25 14:01:08 +0100" -> "2026-03-25"
    return dateString.split(' ')[0];
  }

  parseTime(dateString) {
    // Format: "2026-03-25 14:01:08 +0100" -> 14
    const timePart = dateString.split(' ')[1];
    const hour = timePart.split(':')[0];
    return hour;
  }

  extractFoodType(record) {
    // Chercher la MetadataEntry avec la clé HKFoodType
    let metadata = record['MetadataEntry'];
    
    if (!metadata) return 'Unknown';
    
    // Si c'est un array
    if (Array.isArray(metadata)) {
      for (const entry of metadata) {
        if (entry['@_key'] === 'HKFoodType') {
          return entry['@_value'] || 'Unknown';
        }
      }
    }
    // Si c'est un objet unique
    else if (metadata['@_key'] === 'HKFoodType') {
      return metadata['@_value'] || 'Unknown';
    }
    
    return 'Unknown';
  }

  processRecord(record) {
    const type = record['@_type'];
    const source = record['@_sourceName'];

    // On traite uniquement les données de Yazio
    if (source !== 'Yazio') return;

    this.stats.totalRecords++;

    // Traiter les données nutritionnelles
    if (NUTRIENT_TYPES[type]) {
      this.stats.nutrientRecords++;
      const date = this.parseDate(record['@_startDate']);
      const nutrientKey = NUTRIENT_TYPES[type];
      const value = parseFloat(record['@_value']);
      const unit = record['@_unit'] || '';
      const foodType = this.extractFoodType(record);

      // Initialiser la date si nécessaire
      if (!this.data[date]) {
        this.data[date] = {
          date: date,
          foods: []
        };
        if (!this.stats.dateRange.start || date < this.stats.dateRange.start) {
          this.stats.dateRange.start = date;
        }
        if (!this.stats.dateRange.end || date > this.stats.dateRange.end) {
          this.stats.dateRange.end = date;
        }
      }

      // Trouver ou créer l'aliment pour ce jour (par nom + heure pour éviter de perdre les portions multiples)
      const hour = this.parseTime(record['@_startDate']);
      let foodEntry = this.data[date].foods.find(f => f.name === foodType && f.time === hour);
      if (!foodEntry) {
        foodEntry = {
          name: foodType,
          time: hour,
          nutrients: {}
        };
        this.data[date].foods.push(foodEntry);
        this.stats.foodItems++;
      }

      // Ajouter le nutriment à cet aliment
      if (!foodEntry.nutrients[nutrientKey]) {
        foodEntry.nutrients[nutrientKey] = {
          value: value,
          unit: unit
        };
      }
    }
  }

  parseXMLStreaming() {
    return new Promise((resolve, reject) => {
      console.log('📖 Lecture du fichier XML...');
      
      const readStream = fs.createReadStream(XML_FILE, { encoding: 'utf8' });
      let buffer = '';
      let recordBuffer = '';
      let insideRecord = false;
      let depth = 0;

      const parser = new XMLParser(xmlOptions);

      readStream.on('data', (chunk) => {
        buffer += chunk;
        let lastIndex = 0;

        // Traiter par ligne ou par chunks logiques
        const lines = buffer.split('\n');
        
        for (let i = 0; i < lines.length - 1; i++) {
          const line = lines[i];
          
          if (line.includes('<Record ')) {
            insideRecord = true;
            recordBuffer = line;
            depth = 1;
          } else if (insideRecord) {
            recordBuffer += '\n' + line;
            
            if (line.includes('</Record>')) {
              depth--;
              insideRecord = false;

              try {
                const parsed = parser.parse(recordBuffer);
                if (parsed.Record) {
                  this.processRecord(parsed.Record);
                  this.stats.totalRecords = (this.stats.totalRecords % 100000) + 1;
                  
                  if (this.stats.nutrientRecords % 10000 === 0) {
                    process.stdout.write(`\r✓ ${this.stats.nutrientRecords} enregistrements nutritionnels traités...`);
                  }
                }
              } catch (e) {
                // Ignorer les erreurs de parsing individuelles
              }

              recordBuffer = '';
            }
          }
        }

        buffer = lines[lines.length - 1];
      });

      readStream.on('end', () => {
        console.log('\n✅ Parsing XML terminé!');
        resolve();
      });

      readStream.on('error', reject);
    });
  }

  parseWorkoutsFromStream() {
    return new Promise((resolve, reject) => {
      const readStream = fs.createReadStream(XML_FILE, { encoding: 'utf8' });
      let buffer = '';

      readStream.on('data', (chunk) => {
        buffer += chunk;

        // Chercher les Workouts complètes
        const workoutRegex = /<Workout\s+workoutActivityType="([^"]+)"[^>]*duration="([^"]+)"[^>]*startDate="([^"]+)"[^>]*endDate="([^"]+)"[^>]*>/g;
        let match;

        while ((match = workoutRegex.exec(buffer)) !== null) {
          const activityType = match[1];
          const duration = parseFloat(match[2]);
          const startDate = match[3];

          const date = this.parseDate(startDate);
          const hour = this.parseTime(startDate);

          // Initialiser la date si nécessaire
          if (!this.data[date]) {
            this.data[date] = { date: date, foods: [] };
          }

          // Ajouter le workout à la liste des aliments (comme "exercice")
          const sportName = WORKOUT_TYPES[activityType] || activityType.replace('HKWorkoutActivityType', '');
          const workoutEntry = {
            name: '🏃 ' + sportName,
            time: hour,
            duration: Math.round(duration),
            type: 'workout',
            nutrients: {}
          };

          this.data[date].foods.push(workoutEntry);
        }

        // Garder la fin du buffer pour le prochain chunk
        const lastNewline = buffer.lastIndexOf('\n');
        if (lastNewline !== -1) {
          buffer = buffer.substring(lastNewline + 1);
        }
      });

      readStream.on('end', () => {
        console.log('\n✅ Parsing des Workouts terminé!');
        resolve();
      });

      readStream.on('error', reject);
    });
  }

  convertToArray() {
    // La structure est déjà un array, pas besoin de conversion
    return this.data;
  }

  save() {
    const data = this.convertToArray();
    const output = {
      metadata: {
        exportDate: new Date().toISOString(),
        source: 'Apple Health Export (Yazio)',
        ...this.stats
      },
      days: data
    };

    const json = JSON.stringify(output, null, 2);
    const compressed = JSON.stringify(output); // Version comprimée pour le navigateur

    fs.writeFileSync(OUTPUT_FILE, compressed);
    console.log(`\n💾 Données sauvegardées: ${OUTPUT_FILE}`);
    console.log(`   Taille: ${(compressed.length / 1024 / 1024).toFixed(2)} MB`);
    console.log(`\n📊 Statistiques:`);
    console.log(`   - Enregistrements traités: ${this.stats.nutrientRecords}`);
    console.log(`   - Aliments uniques: ${this.stats.foodItems}`);
    console.log(`   - Période couverte: ${this.stats.dateRange.start} à ${this.stats.dateRange.end}`);
  }
}

async function main() {
  try {
    console.log('🏥 Parsing des données Apple Health...\n');
    
    const parser = new HealthDataParser();
    await parser.parseXMLStreaming();
    await parser.parseWorkoutsFromStream();
    parser.save();
    
    console.log('\n✅ Terminé! Vous pouvez maintenant ouvrir index.html');
  } catch (error) {
    console.error('❌ Erreur:', error.message);
    process.exit(1);
  }
}

main();

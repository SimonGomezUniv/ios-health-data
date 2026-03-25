const fs = require('fs');

console.log('📖 Recherche des workouts dans le XML...');

const xmlContent = fs.readFileSync('20260325/apple_health_export/export.xml', 'utf8');

// Rechercher tous les types de workouts
const workoutRegex = /<Workout[^>]*type="([^"]*)"[^>]*startDate="([^"]*)"[^>]*endDate="([^"]*)"[^>]*duration="([^"]*)"[^>]*durationUnit="([^"]*)"[^>]*calories="([^"]*)"/g;

let matches = [];
let match;
let count = 0;

while ((match = workoutRegex.exec(xmlContent)) !== null) {
  matches.push({
    type: match[1],
    startDate: match[2],
    endDate: match[3],
    duration: match[4],
    durationUnit: match[5],
    calories: match[6]
  });
  count++;
}

console.log('\n✅ Trouvé ' + count + ' workouts');

// Compter par type
let byType = {};
matches.forEach(w => {
  const type = w.type.split('').pop(); // Dernière partie du type
  byType[type] = (byType[type] || 0) + 1;
});

console.log('\nTypes de sports trouvés:');
Object.entries(byType).forEach(([type, count]) => {
  console.log('  - ' + type + ': ' + count);
});

// Afficher quelques exemples
console.log('\nPremiers workouts:');
matches.slice(0, 5).forEach(w => {
  console.log('  ' + w.startDate + ' - ' + w.type.split('').pop() + ' (' + w.duration + ' ' + w.durationUnit + ')');
});

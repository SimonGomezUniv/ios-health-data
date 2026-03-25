const fs = require('fs');
const parser = require('fast-xml-parser');

console.log('📖 Lecture du XML...');
const xmlContent = fs.readFileSync('20260325/apple_health_export/export.xml', 'utf8');
const data = parser.parse(xmlContent);

const records = Array.isArray(data.HealthData.Record) 
  ? data.HealthData.Record 
  : [data.HealthData.Record];

// Analyser pour: asian salad + 2026-03-24
const calorieRecords = records.filter(r => {
  if (r['@_source'] !== 'Yazio') return false;
  if (!r['@_type']?.includes('Nutrition')) return false;
  if (!r['@_startDate']?.includes('2026-03-24')) return false;
  
  // Check if food type is asian salad
  let metadata = Array.isArray(r.MetadataEntry) ? r.MetadataEntry : [r.MetadataEntry];
  let isAsianSalad = metadata?.some(e => 
    e['@_key'] === 'HKFoodType' && 
    e['@_value']?.toLowerCase().includes('asian')
  );
  
  // Get nutrient type
  let isCal = r['@_type'] === 'HKQuantityTypeIdentifierDietaryEnergyConsumed';
  
  return isAsianSalad && isCal;
});

console.log('\n🍲 Asian salad records pour 2026-03-24:');
console.log('Total de Calories trouvées:', calorieRecords.length);

calorieRecords.forEach((r, i) => {
  const metadata = Array.isArray(r.MetadataEntry) ? r.MetadataEntry : [r.MetadataEntry];
  const foodType = metadata?.find(e => e['@_key'] === 'HKFoodType')?.['@_value'] || 'Unknown';
  
  console.log(`  #${i+1}: ${foodType} = ${r['@_value']} ${r['@_unit']} @ ${r['@_startDate']}`);
});

// Faire pareil pour une date d'aujourd'hui (2026-03-25)
console.log('\n---\n');

const todayRecords = records.filter(r => {
  if (r['@_source'] !== 'Yazio') return false;
  if (!r['@_type']?.includes('Nutrition')) return false;
  if (!r['@_startDate']?.includes('2026-03-25')) return false;
  
  let metadata = Array.isArray(r.MetadataEntry) ? r.MetadataEntry : [r.MetadataEntry];
  let isCarpacio = metadata?.some(e => 
    e['@_key'] === 'HKFoodType' && 
    e['@_value']?.toLowerCase().includes('carpacio')
  );
  
  let isCal = r['@_type'] === 'HKQuantityTypeIdentifierDietaryEnergyConsumed';
  
  return isCarpacio && isCal;
});

console.log('🥗 Carpacio records pour 2026-03-25:');
console.log('Total de Calories trouvées:', todayRecords.length);

todayRecords.forEach((r, i) => {
  const metadata = Array.isArray(r.MetadataEntry) ? r.MetadataEntry : [r.MetadataEntry];
  const foodType = metadata?.find(e => e['@_key'] === 'HKFoodType')?.['@_value'] || 'Unknown';
  
  console.log(`  #${i+1}: ${foodType} = ${r['@_value']} ${r['@_unit']} @ ${r['@_startDate']}`);
});

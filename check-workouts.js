const fs = require('fs');
const json = JSON.parse(fs.readFileSync('health-data.json'));

for (let i = 0; i <= 2; i++) {
  const d = new Date('2026-03-25');
  d.setDate(d.getDate() - i);
  const date = d.toISOString().split('T')[0];
  
  const day = json.days[date];
  if (day) {
    console.log('\n📅 ' + date);
    day.foods.forEach(f => {
      if (f.type === 'workout') {
        console.log('  🏃 ' + f.time + 'h - ' + f.name.replace('🏃 ', '') + ' (' + f.duration + ' min)');
      } else {
        console.log('  🍽️  ' + f.time + 'h - ' + f.name);
      }
    });
  }
}

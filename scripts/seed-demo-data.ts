import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.VITE_SUPABASE_URL || '';
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY || '';

if (!supabaseUrl || !supabaseKey) {
  console.error('Missing Supabase credentials');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

const demoLectures = [
  {
    title: 'Introduction to Photosynthesis',
    original_text: `Photosynthesis is the process by which plants convert light energy into chemical energy. Plants absorb carbon dioxide from the atmosphere and water from the soil. Using chlorophyll in their chloroplasts, they convert these materials into glucose and release oxygen as a byproduct.

The process occurs in two main stages: the light-dependent reactions and the Calvin cycle. During light-dependent reactions, chlorophyll molecules absorb photons and convert light energy into ATP and NADPH. The Calvin cycle then uses these energy carriers to fix atmospheric CO₂ into organic molecules, primarily glucose.

This fundamental process is essential for life on Earth as it produces oxygen and serves as the base of the food chain.`,
    original_language: 'en',
    translated_text: {
      hi: 'प्रकाश संश्लेषण वह प्रक्रिया है जिसके द्वारा पौधे प्रकाश ऊर्जा को रासायनिक ऊर्जा में परिवर्तित करते हैं। पौधे वायुमंडल से कार्बन डाइऑक्साइड और मिट्टी से पानी अवशोषित करते हैं। अपने क्लोरोप्लास्ट में क्लोरोफिल का उपयोग करके, वे इन सामग्रियों को ग्लूकोज में परिवर्तित करते हैं और ऑक्सीजन को उपोत्पाद के रूप में छोड़ते हैं।',
      es: 'La fotosíntesis es el proceso mediante el cual las plantas convierten la energía luminosa en energía química. Las plantas absorben dióxido de carbono de la atmósfera y agua del suelo. Usando clorofila en sus cloroplastos, convierten estos materiales en glucosa y liberan oxígeno como subproducto.',
    },
    simplified_text: {
      basic: 'Plants make their own food using sunlight, water, and air. This process is called photosynthesis. Plants take in carbon dioxide from the air and water from the ground. They use the green color in their leaves (chlorophyll) to turn these into food (sugar) and release oxygen for us to breathe.',
      intermediate: 'Photosynthesis is how plants create energy from sunlight. Plants absorb CO₂ and water, then use chlorophyll to convert them into glucose (sugar) and oxygen. This happens in two stages: first, light energy is captured, then carbon is fixed into sugar molecules.',
    },
  },
  {
    title: 'Understanding the Water Cycle',
    original_text: `The water cycle, also known as the hydrological cycle, describes the continuous movement of water on, above, and below the surface of Earth. Water molecules continuously move between different locations including the ocean, atmosphere, land, and living organisms.

The main processes involved are evaporation, condensation, precipitation, and collection. Solar energy drives evaporation of water from oceans, lakes, and rivers. Water vapor rises, cools, and condenses into clouds. When clouds become saturated, precipitation occurs as rain, snow, or hail. Water then collects in bodies of water and the cycle continues.

This cycle is crucial for distributing fresh water across the planet and maintaining Earth's climate and ecosystems.`,
    original_language: 'en',
    translated_text: {
      hi: 'जल चक्र, जिसे हाइड्रोलॉजिकल चक्र के रूप में भी जाना जाता है, पृथ्वी की सतह पर, ऊपर और नीचे पानी की निरंतर गति का वर्णन करता है। पानी के अणु लगातार महासागर, वायुमंडल, भूमि और जीवित जीवों सहित विभिन्न स्थानों के बीच घूमते हैं।',
    },
    simplified_text: {
      basic: 'Water moves around Earth in a never-ending cycle. The sun heats water in oceans and rivers, making it evaporate (turn into vapor). The vapor goes up into the sky and forms clouds. When clouds get too full, water falls back down as rain or snow. This water goes back to rivers and oceans, and the cycle starts again.',
    },
  },
  {
    title: 'The Solar System',
    original_text: `Our Solar System consists of the Sun and all celestial bodies bound to it by gravity. This includes eight planets, their moons, dwarf planets, asteroids, comets, and meteoroids. The Sun contains 99.86% of the system's mass.

The four inner planets - Mercury, Venus, Earth, and Mars - are terrestrial planets with solid, rocky surfaces. The four outer planets - Jupiter, Saturn, Uranus, and Neptune - are gas giants with primarily hydrogen and helium composition.

The Solar System formed approximately 4.6 billion years ago from the gravitational collapse of a giant molecular cloud. Understanding our Solar System helps us learn about planetary formation and the potential for life elsewhere in the universe.`,
    original_language: 'en',
    translated_text: {
      hi: 'हमारा सौर मंडल सूर्य और गुरुत्वाकर्षण द्वारा इससे बंधे सभी खगोलीय पिंडों से मिलकर बना है। इसमें आठ ग्रह, उनके चंद्रमा, बौने ग्रह, क्षुद्रग्रह, धूमकेतु और उल्कापिंड शामिल हैं।',
    },
    simplified_text: {
      basic: 'The Solar System is our Sun and everything that goes around it. There are eight planets that orbit the Sun. The four closest planets (Mercury, Venus, Earth, Mars) are made of rock. The four farther planets (Jupiter, Saturn, Uranus, Neptune) are huge balls of gas.',
      intermediate: 'Our Solar System formed 4.6 billion years ago and includes the Sun, eight planets, their moons, and smaller objects like asteroids and comets. The inner four planets are rocky, while the outer four are gas giants. The Sun contains most of the Solar System\'s mass.',
    },
  },
];

async function seedDemoData() {
  console.log('Seeding demo data...');

  console.log('\nNote: You need to create a demo user first using the sign up form.');
  console.log('The demo lectures will be created for the authenticated user.\n');

  console.log('Demo lecture data is available in the application:');
  demoLectures.forEach((lecture, index) => {
    console.log(`\n${index + 1}. ${lecture.title}`);
    console.log(`   - Original language: ${lecture.original_language}`);
    console.log(`   - Translations: ${Object.keys(lecture.translated_text).join(', ')}`);
    console.log(`   - Simplification levels: ${Object.keys(lecture.simplified_text).join(', ')}`);
  });

  console.log('\n✓ Demo data prepared successfully');
  console.log('\nTo add lectures:');
  console.log('1. Sign up or sign in to the application');
  console.log('2. Use the "Upload Lecture" feature on the dashboard');
  console.log('3. Or run the live translation demo');
}

seedDemoData();

// Preset libraries for the demo. In the real app these become Supabase tables
// (`exercises`, `foods`) curated by the FitWithJeet team.

export type MuscleGroup =
  | 'Chest'
  | 'Back'
  | 'Shoulders'
  | 'Arms'
  | 'Legs'
  | 'Glutes'
  | 'Core'
  | 'Cardio';

export const muscleGroups: MuscleGroup[] = [
  'Glutes',
  'Legs',
  'Back',
  'Chest',
  'Shoulders',
  'Arms',
  'Core',
  'Cardio',
];

export type Exercise = {
  id: string;
  name: string;
  muscle: MuscleGroup;
  equipment: 'Bodyweight' | 'Dumbbell' | 'Barbell' | 'Machine' | 'Cable' | 'Band' | 'Kettlebell';
  // Cardio is logged as minutes in the reps field and no weight.
  unit?: 'reps' | 'minutes';
};

const ex = (
  id: string,
  name: string,
  muscle: MuscleGroup,
  equipment: Exercise['equipment'],
  unit: Exercise['unit'] = 'reps',
): Exercise => ({ id, name, muscle, equipment, unit });

export const exercises: Exercise[] = [
  ex('hip-thrust', 'Barbell hip thrust', 'Glutes', 'Barbell'),
  ex('glute-bridge', 'Glute bridge', 'Glutes', 'Bodyweight'),
  ex('cable-kickback', 'Cable kickback', 'Glutes', 'Cable'),
  ex('band-walk', 'Banded lateral walk', 'Glutes', 'Band'),
  ex('abduction', 'Hip abduction machine', 'Glutes', 'Machine'),
  ex('goblet-squat', 'Goblet squat', 'Legs', 'Dumbbell'),
  ex('back-squat', 'Back squat', 'Legs', 'Barbell'),
  ex('rdl', 'Romanian deadlift', 'Legs', 'Dumbbell'),
  ex('walking-lunge', 'Walking lunge', 'Legs', 'Dumbbell'),
  ex('leg-press', 'Leg press', 'Legs', 'Machine'),
  ex('leg-curl', 'Lying leg curl', 'Legs', 'Machine'),
  ex('step-up', 'Step-up', 'Legs', 'Dumbbell'),
  ex('calf-raise', 'Standing calf raise', 'Legs', 'Machine'),
  ex('lat-pulldown', 'Lat pulldown', 'Back', 'Cable'),
  ex('seated-row', 'Seated cable row', 'Back', 'Cable'),
  ex('db-row', 'One-arm dumbbell row', 'Back', 'Dumbbell'),
  ex('assisted-pullup', 'Assisted pull-up', 'Back', 'Machine'),
  ex('deadlift', 'Deadlift', 'Back', 'Barbell'),
  ex('superman', 'Superman hold', 'Back', 'Bodyweight'),
  ex('pushup', 'Push-up', 'Chest', 'Bodyweight'),
  ex('incline-pushup', 'Incline push-up', 'Chest', 'Bodyweight'),
  ex('db-bench', 'Dumbbell bench press', 'Chest', 'Dumbbell'),
  ex('chest-press', 'Chest press machine', 'Chest', 'Machine'),
  ex('cable-fly', 'Cable fly', 'Chest', 'Cable'),
  ex('shoulder-press', 'Dumbbell shoulder press', 'Shoulders', 'Dumbbell'),
  ex('lateral-raise', 'Lateral raise', 'Shoulders', 'Dumbbell'),
  ex('face-pull', 'Face pull', 'Shoulders', 'Cable'),
  ex('front-raise', 'Front raise', 'Shoulders', 'Dumbbell'),
  ex('bicep-curl', 'Dumbbell bicep curl', 'Arms', 'Dumbbell'),
  ex('hammer-curl', 'Hammer curl', 'Arms', 'Dumbbell'),
  ex('tricep-pushdown', 'Tricep pushdown', 'Arms', 'Cable'),
  ex('tricep-dip', 'Bench dip', 'Arms', 'Bodyweight'),
  ex('overhead-ext', 'Overhead tricep extension', 'Arms', 'Dumbbell'),
  ex('plank', 'Plank (seconds as reps)', 'Core', 'Bodyweight'),
  ex('dead-bug', 'Dead bug', 'Core', 'Bodyweight'),
  ex('bicycle-crunch', 'Bicycle crunch', 'Core', 'Bodyweight'),
  ex('russian-twist', 'Russian twist', 'Core', 'Dumbbell'),
  ex('leg-raise', 'Lying leg raise', 'Core', 'Bodyweight'),
  ex('kb-swing', 'Kettlebell swing', 'Cardio', 'Kettlebell'),
  ex('brisk-walk', 'Brisk walk', 'Cardio', 'Bodyweight', 'minutes'),
  ex('treadmill-incline', 'Incline treadmill walk', 'Cardio', 'Machine', 'minutes'),
  ex('cycling', 'Stationary bike', 'Cardio', 'Machine', 'minutes'),
  ex('skipping', 'Skipping rope', 'Cardio', 'Bodyweight', 'minutes'),
  ex('surya-namaskar', 'Surya namaskar (rounds)', 'Cardio', 'Bodyweight'),
];

export const exerciseById = Object.fromEntries(exercises.map((e) => [e.id, e])) as Record<
  string,
  Exercise
>;

export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snacks';

export const mealTypes: { id: MealType; label: string; share: number }[] = [
  { id: 'breakfast', label: 'Breakfast', share: 0.25 },
  { id: 'lunch', label: 'Lunch', share: 0.35 },
  { id: 'dinner', label: 'Dinner', share: 0.3 },
  { id: 'snacks', label: 'Snacks', share: 0.1 },
];

export type Food = {
  id: string;
  name: string;
  serving: string;
  kcal: number;
  protein: number;
  carbs: number;
  fat: number;
  veg: boolean;
  tags: MealType[];
};

const f = (
  id: string,
  name: string,
  serving: string,
  kcal: number,
  protein: number,
  carbs: number,
  fat: number,
  tags: MealType[],
  veg = true,
): Food => ({ id, name, serving, kcal, protein, carbs, fat, veg, tags });

// Approximate values per serving for the demo, in the spirit of IFCT 2017 /
// INDB. The production list must be checked by Jeet's team.
export const foods: Food[] = [
  f('poha', 'Poha', '1 plate (180 g)', 250, 5, 45, 6, ['breakfast', 'snacks']),
  f('upma', 'Rava upma', '1 bowl (200 g)', 230, 6, 36, 7, ['breakfast']),
  f('idli', 'Idli', '2 pieces', 120, 4, 25, 0.5, ['breakfast']),
  f('masala-dosa', 'Masala dosa', '1 dosa', 390, 8, 55, 15, ['breakfast', 'dinner']),
  f('plain-dosa', 'Plain dosa', '1 dosa', 170, 4, 28, 4, ['breakfast', 'dinner']),
  f('sambar', 'Sambar', '1 katori (150 ml)', 130, 6, 18, 4, ['breakfast', 'lunch', 'dinner']),
  f('coconut-chutney', 'Coconut chutney', '2 tbsp', 70, 1, 3, 6, ['breakfast']),
  f('aloo-paratha', 'Aloo paratha', '1 paratha', 300, 6, 40, 13, ['breakfast']),
  f('besan-chilla', 'Besan chilla', '2 chillas', 240, 12, 28, 8, ['breakfast', 'dinner']),
  f('moong-chilla', 'Moong dal chilla', '2 chillas', 220, 13, 26, 6, ['breakfast', 'dinner']),
  f('oats-milk', 'Oats with milk', '1 bowl', 230, 9, 34, 6, ['breakfast']),
  f('veg-omelette', 'Vegetable omelette', '2 eggs', 190, 13, 3, 14, ['breakfast'], false),
  f('boiled-eggs', 'Boiled eggs', '2 eggs', 155, 13, 1, 11, ['breakfast', 'snacks'], false),
  f('egg-bhurji', 'Egg bhurji', '2 eggs', 200, 13, 3, 15, ['breakfast', 'dinner'], false),
  f('roti', 'Roti / chapati', '1 roti', 100, 3, 18, 2.5, ['lunch', 'dinner']),
  f('phulka', 'Phulka (no ghee)', '1 phulka', 70, 2.5, 14, 0.5, ['lunch', 'dinner']),
  f('rice', 'Steamed rice', '1 katori (150 g)', 195, 4, 43, 0.4, ['lunch', 'dinner']),
  f('brown-rice', 'Brown rice', '1 katori (150 g)', 170, 4, 36, 1.4, ['lunch', 'dinner']),
  f('jeera-rice', 'Jeera rice', '1 katori (150 g)', 240, 4, 42, 6, ['lunch', 'dinner']),
  f('dal-tadka', 'Dal tadka', '1 katori (150 g)', 180, 9, 22, 6, ['lunch', 'dinner']),
  f('moong-dal', 'Moong dal', '1 katori (150 g)', 150, 9, 20, 3, ['lunch', 'dinner']),
  f('rajma', 'Rajma', '1 katori (150 g)', 210, 11, 30, 5, ['lunch', 'dinner']),
  f('chole', 'Chole', '1 katori (150 g)', 240, 11, 32, 8, ['lunch', 'dinner']),
  f('palak-paneer', 'Palak paneer', '1 katori (150 g)', 270, 12, 9, 20, ['lunch', 'dinner']),
  f('paneer-bhurji', 'Paneer bhurji', '1 katori (120 g)', 280, 16, 6, 21, ['lunch', 'dinner']),
  f('paneer-tikka', 'Paneer tikka', '6 pieces (150 g)', 320, 22, 8, 22, ['dinner', 'snacks']),
  f('mixed-veg', 'Mixed veg sabzi', '1 katori (150 g)', 120, 3, 14, 6, ['lunch', 'dinner']),
  f('bhindi', 'Bhindi masala', '1 katori (150 g)', 140, 3, 12, 9, ['lunch', 'dinner']),
  f('aloo-gobi', 'Aloo gobi', '1 katori (150 g)', 160, 4, 18, 8, ['lunch', 'dinner']),
  f('baingan-bharta', 'Baingan bharta', '1 katori (150 g)', 130, 3, 12, 8, ['lunch', 'dinner']),
  f('khichdi', 'Moong dal khichdi', '1 bowl (250 g)', 260, 9, 42, 6, ['lunch', 'dinner']),
  f('veg-biryani', 'Veg biryani', '1 plate (300 g)', 400, 9, 62, 12, ['lunch', 'dinner']),
  f('chicken-curry', 'Chicken curry', '1 katori (150 g)', 260, 24, 6, 15, ['lunch', 'dinner'], false),
  f('tandoori-chicken', 'Tandoori chicken', '2 pieces (200 g)', 260, 32, 4, 12, ['lunch', 'dinner'], false),
  f('chicken-biryani', 'Chicken biryani', '1 plate (300 g)', 500, 22, 60, 18, ['lunch', 'dinner'], false),
  f('fish-curry', 'Fish curry', '1 katori (150 g)', 220, 20, 5, 13, ['lunch', 'dinner'], false),
  f('dahi', 'Dahi (curd)', '1 katori (150 g)', 95, 5, 7, 5, ['lunch', 'dinner', 'snacks']),
  f('raita', 'Cucumber raita', '1 katori (150 g)', 80, 3, 6, 4, ['lunch', 'dinner']),
  f('salad', 'Kachumber salad', '1 bowl', 40, 1.5, 8, 0.3, ['lunch', 'dinner']),
  f('sprouts', 'Sprouts chaat', '1 bowl', 120, 8, 18, 1, ['snacks', 'breakfast']),
  f('dhokla', 'Khaman dhokla', '4 pieces', 160, 6, 26, 4, ['snacks', 'breakfast']),
  f('roasted-chana', 'Roasted chana', '30 g', 110, 6, 17, 2, ['snacks']),
  f('makhana', 'Roasted makhana', '30 g', 105, 3, 20, 0.5, ['snacks']),
  f('almonds', 'Almonds', '10 almonds', 70, 2.6, 2.5, 6, ['snacks']),
  f('banana', 'Banana', '1 medium', 105, 1.3, 27, 0.4, ['snacks', 'breakfast']),
  f('apple', 'Apple', '1 medium', 95, 0.5, 25, 0.3, ['snacks']),
  f('papaya', 'Papaya', '1 bowl (150 g)', 60, 0.7, 15, 0.2, ['snacks', 'breakfast']),
  f('masala-chai', 'Masala chai with sugar', '1 cup', 90, 2.5, 13, 3, ['breakfast', 'snacks']),
  f('filter-coffee', 'Filter coffee', '1 tumbler', 110, 3, 14, 4, ['breakfast', 'snacks']),
  f('chaas', 'Chaas (buttermilk)', '1 glass', 40, 2, 4, 1.5, ['lunch', 'snacks']),
  f('sweet-lassi', 'Sweet lassi', '1 glass', 260, 8, 40, 7, ['snacks']),
  f('whey', 'Whey protein in water', '1 scoop', 120, 24, 3, 1.5, ['snacks']),
  f('samosa', 'Samosa', '1 piece', 260, 4, 30, 14, ['snacks']),
  f('vada-pav', 'Vada pav', '1 piece', 290, 6, 40, 12, ['snacks']),
  f('pav-bhaji', 'Pav bhaji', '1 plate', 400, 10, 55, 16, ['dinner', 'snacks']),
  f('gulab-jamun', 'Gulab jamun', '1 piece', 150, 2, 25, 5, ['snacks']),
];

export const foodById = Object.fromEntries(foods.map((x) => [x.id, x])) as Record<string, Food>;

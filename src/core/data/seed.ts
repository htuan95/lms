import type { User, Course, Question, Game, Exam } from './types'

export const users: User[] = [
  { id: 'student-1', name: 'Minh Anh', role: 'student', createdAt: '2026-01-15' },
  { id: 'student-2', name: 'Bao Nguyen', role: 'student', createdAt: '2026-02-01' },
  { id: 'student-3', name: 'Linh Tran', role: 'student', createdAt: '2026-03-10' },
  { id: 'parent-1', name: 'Thu Huong', role: 'parent', parentOf: ['student-1', 'student-2'], createdAt: '2026-01-15' },
  { id: 'admin-1', name: 'Admin', role: 'admin', createdAt: '2026-01-01' },
]

export const courses: Course[] = [
  {
    id: 'course-math-3',
    title: 'Math Grade 3 — Numbers & Operations',
    subject: 'math',
    grade: 3,
    topic: 'Numbers & Operations',
    description: 'Learn addition, subtraction, multiplication and division with fun exercises.',
    slides: [
      { id: 'sl-m3-1', type: 'text', content: '# Addition & Subtraction\n\nLet\'s practice adding and subtracting numbers up to 1000.\n\nRemember: always start from the ones column!', order: 1 },
      { id: 'sl-m3-2', type: 'text', content: '# Multiplication Tables\n\nTime to learn the times tables from 2 to 9!\n\nTip: use skip counting to help you remember.', order: 2 },
      { id: 'sl-m3-3', type: 'text', content: '# Division\n\nDivision is the opposite of multiplication.\n\n24 ÷ 6 = 4 because 6 × 4 = 24', order: 3 },
    ],
    gameIds: ['game-math3-quiz', 'game-math3-drag', 'game-math3-fill'],
    examIds: ['exam-math-3'],
    thumbnailUrl: 'https://placehold.co/400x300/3b82f6/white?text=Math+G3',
  },
  {
    id: 'course-math-4',
    title: 'Math Grade 4 — Fractions & Decimals',
    subject: 'math',
    grade: 4,
    topic: 'Fractions & Decimals',
    description: 'Understand fractions, decimals, and how they relate to each other.',
    slides: [
      { id: 'sl-m4-1', type: 'text', content: '# What is a Fraction?\n\nA fraction represents a part of a whole.\n\n1/2 means one out of two equal parts.', order: 1 },
      { id: 'sl-m4-2', type: 'text', content: '# Comparing Fractions\n\nTo compare fractions with the same denominator, just compare the numerators.\n\n3/5 > 2/5 because 3 > 2', order: 2 },
    ],
    gameIds: ['game-math4-quiz', 'game-math4-match'],
    examIds: ['exam-math-4'],
    thumbnailUrl: 'https://placehold.co/400x300/6366f1/white?text=Math+G4',
  },
  {
    id: 'course-math-5',
    title: 'Math Grade 5 — Geometry',
    subject: 'math',
    grade: 5,
    topic: 'Geometry',
    description: 'Explore shapes, angles, perimeter and area with interactive exercises.',
    slides: [
      { id: 'sl-m5-1', type: 'text', content: '# Types of Angles\n\nAcute: less than 90°\nRight: exactly 90°\nObtuse: more than 90°', order: 1 },
      { id: 'sl-m5-2', type: 'text', content: '# Perimeter & Area\n\nPerimeter = sum of all sides\nArea of rectangle = length × width', order: 2 },
    ],
    gameIds: ['game-math5-quiz'],
    examIds: ['exam-math-5'],
    thumbnailUrl: 'https://placehold.co/400x300/8b5cf6/white?text=Math+G5',
  },
  {
    id: 'course-science-3',
    title: 'Science Grade 3 — Materials & Matter',
    subject: 'science',
    grade: 3,
    topic: 'Materials & Matter',
    description: 'Discover different materials, their properties and states of matter.',
    slides: [
      { id: 'sl-s3-1', type: 'text', content: '# States of Matter\n\nThere are 3 main states:\n- Solid (ice)\n- Liquid (water)\n- Gas (steam)', order: 1 },
      { id: 'sl-s3-2', type: 'text', content: '# Properties of Materials\n\nMaterials can be hard, soft, rough, smooth, transparent, or opaque.', order: 2 },
    ],
    gameIds: ['game-sci3-quiz', 'game-sci3-whack'],
    examIds: ['exam-science-3'],
    thumbnailUrl: 'https://placehold.co/400x300/10b981/white?text=Science+G3',
  },
  {
    id: 'course-science-4',
    title: 'Science Grade 4 — Living Things',
    subject: 'science',
    grade: 4,
    topic: 'Living Things',
    description: 'Explore the world of plants and animals, food chains, and habitats.',
    slides: [
      { id: 'sl-s4-1', type: 'text', content: '# Plants & Animals\n\nAll living things need food, water, and air to survive.', order: 1 },
      { id: 'sl-s4-2', type: 'text', content: '# Food Chains\n\nA food chain shows how energy moves from one living thing to another.\n\nSun → Plant → Herbivore → Carnivore', order: 2 },
      { id: 'sl-s4-3', type: 'text', content: '# Habitats\n\nA habitat is the natural home of a living thing.\n\nExamples: forest, desert, ocean, pond', order: 3 },
    ],
    gameIds: ['game-sci4-flip', 'game-sci4-match'],
    examIds: ['exam-science-4'],
    thumbnailUrl: 'https://placehold.co/400x300/22c55e/white?text=Science+G4',
  },
  {
    id: 'course-science-5',
    title: 'Science Grade 5 — Forces & Energy',
    subject: 'science',
    grade: 5,
    topic: 'Forces & Energy',
    description: 'Learn about gravity, friction, magnets, and different forms of energy.',
    slides: [
      { id: 'sl-s5-1', type: 'text', content: '# What is a Force?\n\nA force is a push or pull that can change how an object moves.\n\nForces are measured in Newtons (N).', order: 1 },
      { id: 'sl-s5-2', type: 'text', content: '# Gravity & Friction\n\nGravity pulls objects toward Earth.\nFriction slows down moving objects.', order: 2 },
    ],
    gameIds: ['game-sci5-quiz'],
    examIds: ['exam-science-5'],
    thumbnailUrl: 'https://placehold.co/400x300/059669/white?text=Science+G5',
  },
]

export const questions: Question[] = [
  // === MATH GRADE 3 ===
  { id: 'q-m3-1', type: 'multiple_choice', subject: 'math', grade: 3, topic: 'Addition', difficulty: 'easy', prompt: 'What is 25 + 37?', options: ['52', '62', '72', '63'], answer: '62' },
  { id: 'q-m3-2', type: 'multiple_choice', subject: 'math', grade: 3, topic: 'Subtraction', difficulty: 'easy', prompt: 'What is 100 - 45?', options: ['45', '55', '65', '54'], answer: '55' },
  { id: 'q-m3-3', type: 'multiple_choice', subject: 'math', grade: 3, topic: 'Multiplication', difficulty: 'medium', prompt: 'What is 7 × 8?', options: ['54', '56', '48', '64'], answer: '56' },
  { id: 'q-m3-4', type: 'fill_blank', subject: 'math', grade: 3, topic: 'Division', difficulty: 'medium', prompt: '36 ÷ 4 = ___', answer: '9' },
  { id: 'q-m3-5', type: 'fill_blank', subject: 'math', grade: 3, topic: 'Multiplication', difficulty: 'easy', prompt: '5 × 6 = ___', answer: '30' },
  { id: 'q-m3-6', type: 'multiple_choice', subject: 'math', grade: 3, topic: 'Addition', difficulty: 'medium', prompt: 'What is 248 + 376?', options: ['614', '624', '524', '634'], answer: '624' },
  { id: 'q-m3-7', type: 'fill_blank', subject: 'math', grade: 3, topic: 'Subtraction', difficulty: 'medium', prompt: '500 - 237 = ___', answer: '263' },
  { id: 'q-m3-8', type: 'multiple_choice', subject: 'math', grade: 3, topic: 'Multiplication', difficulty: 'hard', prompt: 'What is 12 × 9?', options: ['98', '108', '118', '96'], answer: '108' },

  // === MATH GRADE 4 ===
  { id: 'q-m4-1', type: 'multiple_choice', subject: 'math', grade: 4, topic: 'Fractions', difficulty: 'easy', prompt: 'Which fraction is larger: 3/4 or 1/4?', options: ['3/4', '1/4', 'They are equal'], answer: '3/4' },
  { id: 'q-m4-2', type: 'multiple_choice', subject: 'math', grade: 4, topic: 'Fractions', difficulty: 'medium', prompt: 'What is 1/2 + 1/4?', options: ['2/6', '3/4', '1/3', '2/4'], answer: '3/4' },
  { id: 'q-m4-3', type: 'fill_blank', subject: 'math', grade: 4, topic: 'Decimals', difficulty: 'easy', prompt: '0.5 is the same as ___/10', answer: '5' },
  { id: 'q-m4-4', type: 'multiple_choice', subject: 'math', grade: 4, topic: 'Decimals', difficulty: 'medium', prompt: 'Which is greater: 0.7 or 0.65?', options: ['0.7', '0.65', 'They are equal'], answer: '0.7' },
  { id: 'q-m4-5', type: 'fill_blank', subject: 'math', grade: 4, topic: 'Fractions', difficulty: 'hard', prompt: '2/3 of 12 = ___', answer: '8' },
  { id: 'q-m4-6', type: 'multiple_choice', subject: 'math', grade: 4, topic: 'Fractions', difficulty: 'easy', prompt: 'What is 1/2 as a decimal?', options: ['0.2', '0.5', '0.25', '0.12'], answer: '0.5' },

  // === MATH GRADE 5 ===
  { id: 'q-m5-1', type: 'multiple_choice', subject: 'math', grade: 5, topic: 'Angles', difficulty: 'easy', prompt: 'An angle of 45° is called:', options: ['Right angle', 'Acute angle', 'Obtuse angle', 'Straight angle'], answer: 'Acute angle' },
  { id: 'q-m5-2', type: 'fill_blank', subject: 'math', grade: 5, topic: 'Perimeter', difficulty: 'easy', prompt: 'Perimeter of a rectangle with length 8cm and width 5cm = ___ cm', answer: '26' },
  { id: 'q-m5-3', type: 'fill_blank', subject: 'math', grade: 5, topic: 'Area', difficulty: 'medium', prompt: 'Area of a rectangle 6cm × 4cm = ___ cm²', answer: '24' },
  { id: 'q-m5-4', type: 'multiple_choice', subject: 'math', grade: 5, topic: 'Geometry', difficulty: 'medium', prompt: 'How many sides does a hexagon have?', options: ['5', '6', '7', '8'], answer: '6' },
  { id: 'q-m5-5', type: 'multiple_choice', subject: 'math', grade: 5, topic: 'Angles', difficulty: 'hard', prompt: 'The sum of angles in a triangle is:', options: ['90°', '180°', '270°', '360°'], answer: '180°' },

  // === SCIENCE GRADE 3 ===
  { id: 'q-s3-1', type: 'multiple_choice', subject: 'science', grade: 3, topic: 'States of Matter', difficulty: 'easy', prompt: 'What state of matter is ice?', options: ['Solid', 'Liquid', 'Gas'], answer: 'Solid' },
  { id: 'q-s3-2', type: 'multiple_choice', subject: 'science', grade: 3, topic: 'States of Matter', difficulty: 'easy', prompt: 'When water boils, it turns into:', options: ['Ice', 'Steam', 'Juice', 'Oil'], answer: 'Steam' },
  { id: 'q-s3-3', type: 'fill_blank', subject: 'science', grade: 3, topic: 'Materials', difficulty: 'easy', prompt: 'Glass is a ___ material (you can see through it).', answer: 'transparent', hint: 'Starts with "t"' },
  { id: 'q-s3-4', type: 'multiple_choice', subject: 'science', grade: 3, topic: 'Materials', difficulty: 'medium', prompt: 'Which material is magnetic?', options: ['Wood', 'Plastic', 'Iron', 'Glass'], answer: 'Iron' },
  { id: 'q-s3-5', type: 'missing_letters', subject: 'science', grade: 3, topic: 'States of Matter', difficulty: 'easy', prompt: 'Water freezes and becomes s_l_d.', answer: 'solid', hint: '5 letters, starts with "s"' },
  { id: 'q-s3-6', type: 'multiple_choice', subject: 'science', grade: 3, topic: 'Materials', difficulty: 'hard', prompt: 'Which change of state is called "condensation"?', options: ['Solid to liquid', 'Liquid to gas', 'Gas to liquid', 'Liquid to solid'], answer: 'Gas to liquid' },

  // === SCIENCE GRADE 4 ===
  { id: 'q-s4-1', type: 'multiple_choice', subject: 'science', grade: 4, topic: 'Living Things', difficulty: 'easy', prompt: 'Which of these is a living thing?', options: ['Rock', 'Tree', 'Water', 'Sand'], answer: 'Tree' },
  { id: 'q-s4-2', type: 'multiple_choice', subject: 'science', grade: 4, topic: 'Food Chains', difficulty: 'medium', prompt: 'In a food chain, what is a producer?', options: ['A lion', 'A rabbit', 'A green plant', 'A mushroom'], answer: 'A green plant' },
  { id: 'q-s4-3', type: 'missing_letters', subject: 'science', grade: 4, topic: 'Living Things', difficulty: 'easy', prompt: 'Animals need o_y_en to breathe.', answer: 'oxygen', hint: 'Starts with "o", 6 letters' },
  { id: 'q-s4-4', type: 'fill_blank', subject: 'science', grade: 4, topic: 'Habitats', difficulty: 'medium', prompt: 'A ___ is the natural home of an animal or plant.', answer: 'habitat' },
  { id: 'q-s4-5', type: 'multiple_choice', subject: 'science', grade: 4, topic: 'Food Chains', difficulty: 'hard', prompt: 'What happens if all the plants in a food chain die?', options: ['Nothing changes', 'Only herbivores die', 'All animals in the chain are affected', 'Carnivores become stronger'], answer: 'All animals in the chain are affected' },
  { id: 'q-s4-6', type: 'multiple_choice', subject: 'science', grade: 4, topic: 'Living Things', difficulty: 'easy', prompt: 'What do plants need to make food?', options: ['Sunlight and water', 'Meat and water', 'Sand and wind', 'Darkness and cold'], answer: 'Sunlight and water' },
  { id: 'q-s4-7', type: 'fill_blank', subject: 'science', grade: 4, topic: 'Food Chains', difficulty: 'medium', prompt: 'An animal that eats only plants is called a ___.', answer: 'herbivore' },

  // === SCIENCE GRADE 5 ===
  { id: 'q-s5-1', type: 'multiple_choice', subject: 'science', grade: 5, topic: 'Forces', difficulty: 'easy', prompt: 'What force pulls objects toward Earth?', options: ['Friction', 'Gravity', 'Magnetism', 'Air resistance'], answer: 'Gravity' },
  { id: 'q-s5-2', type: 'multiple_choice', subject: 'science', grade: 5, topic: 'Forces', difficulty: 'medium', prompt: 'What unit is force measured in?', options: ['Meters', 'Kilograms', 'Newtons', 'Liters'], answer: 'Newtons' },
  { id: 'q-s5-3', type: 'fill_blank', subject: 'science', grade: 5, topic: 'Forces', difficulty: 'easy', prompt: '___ slows down moving objects by rubbing against them.', answer: 'friction' },
  { id: 'q-s5-4', type: 'multiple_choice', subject: 'science', grade: 5, topic: 'Energy', difficulty: 'medium', prompt: 'Which is NOT a form of energy?', options: ['Heat', 'Light', 'Sound', 'Weight'], answer: 'Weight' },
  { id: 'q-s5-5', type: 'multiple_choice', subject: 'science', grade: 5, topic: 'Energy', difficulty: 'hard', prompt: 'Solar panels convert sunlight into:', options: ['Sound energy', 'Kinetic energy', 'Electrical energy', 'Chemical energy'], answer: 'Electrical energy' },
]

export const games: Game[] = [
  // Math G3
  { id: 'game-math3-quiz', title: 'Math G3 Quick Quiz', type: 'quiz', courseId: 'course-math-3', questionIds: ['q-m3-1', 'q-m3-2', 'q-m3-3', 'q-m3-6', 'q-m3-8'], config: {} },
  { id: 'game-math3-drag', title: 'Drag & Drop Numbers', type: 'drag', courseId: 'course-math-3', questionIds: ['q-m3-4', 'q-m3-5', 'q-m3-7'], config: {} },
  { id: 'game-math3-fill', title: 'Fill the Blanks — Math G3', type: 'fill', courseId: 'course-math-3', questionIds: ['q-m3-4', 'q-m3-5', 'q-m3-7'], config: {} },
  // Math G4
  { id: 'game-math4-quiz', title: 'Fractions Quiz', type: 'quiz', courseId: 'course-math-4', questionIds: ['q-m4-1', 'q-m4-2', 'q-m4-4', 'q-m4-6'], config: {} },
  { id: 'game-math4-match', title: 'Match Fractions & Decimals', type: 'match', courseId: 'course-math-4', questionIds: ['q-m4-1', 'q-m4-3', 'q-m4-6'], config: {} },
  // Math G5
  { id: 'game-math5-quiz', title: 'Geometry Quiz', type: 'quiz', courseId: 'course-math-5', questionIds: ['q-m5-1', 'q-m5-4', 'q-m5-5'], config: {} },
  // Science G3
  { id: 'game-sci3-quiz', title: 'Materials Quiz', type: 'quiz', courseId: 'course-science-3', questionIds: ['q-s3-1', 'q-s3-2', 'q-s3-4', 'q-s3-6'], config: {} },
  { id: 'game-sci3-whack', title: 'Whack the Matter!', type: 'whack', courseId: 'course-science-3', questionIds: ['q-s3-1', 'q-s3-2', 'q-s3-4'], config: {} },
  // Science G4
  { id: 'game-sci4-flip', title: 'Living Things Flip Cards', type: 'flip', courseId: 'course-science-4', questionIds: ['q-s4-1', 'q-s4-2', 'q-s4-6'], config: {} },
  { id: 'game-sci4-match', title: 'Food Chain Matching', type: 'match', courseId: 'course-science-4', questionIds: ['q-s4-1', 'q-s4-2', 'q-s4-4', 'q-s4-7'], config: {} },
  // Science G5
  { id: 'game-sci5-quiz', title: 'Forces & Energy Quiz', type: 'quiz', courseId: 'course-science-5', questionIds: ['q-s5-1', 'q-s5-2', 'q-s5-4', 'q-s5-5'], config: {} },
]

export const exams: Exam[] = [
  { id: 'exam-math-3', title: 'Math Grade 3 — Mid-term', courseId: 'course-math-3', questionIds: ['q-m3-1', 'q-m3-2', 'q-m3-3', 'q-m3-4', 'q-m3-5', 'q-m3-6', 'q-m3-7', 'q-m3-8'], timeLimitMinutes: 15, passingScore: 60 },
  { id: 'exam-math-4', title: 'Math Grade 4 — Fractions Test', courseId: 'course-math-4', questionIds: ['q-m4-1', 'q-m4-2', 'q-m4-3', 'q-m4-4', 'q-m4-5', 'q-m4-6'], timeLimitMinutes: 20, passingScore: 60 },
  { id: 'exam-math-5', title: 'Math Grade 5 — Geometry Test', courseId: 'course-math-5', questionIds: ['q-m5-1', 'q-m5-2', 'q-m5-3', 'q-m5-4', 'q-m5-5'], timeLimitMinutes: 20, passingScore: 60 },
  { id: 'exam-science-3', title: 'Science Grade 3 — Materials Test', courseId: 'course-science-3', questionIds: ['q-s3-1', 'q-s3-2', 'q-s3-3', 'q-s3-4', 'q-s3-5', 'q-s3-6'], timeLimitMinutes: 15, passingScore: 60 },
  { id: 'exam-science-4', title: 'Science Grade 4 — Living Things', courseId: 'course-science-4', questionIds: ['q-s4-1', 'q-s4-2', 'q-s4-3', 'q-s4-4', 'q-s4-5', 'q-s4-6', 'q-s4-7'], timeLimitMinutes: 20, passingScore: 60 },
  { id: 'exam-science-5', title: 'Science Grade 5 — Forces & Energy', courseId: 'course-science-5', questionIds: ['q-s5-1', 'q-s5-2', 'q-s5-3', 'q-s5-4', 'q-s5-5'], timeLimitMinutes: 15, passingScore: 60 },
]

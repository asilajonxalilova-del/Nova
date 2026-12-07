import { QuizItem } from '../types/nova';

export interface SatFormulaCard {
  id: string;
  section: 'Math' | 'Reading & Writing';
  title: string;
  formula: string;
  explanationUz: string;
}

export const SAT_FORMULA_CARDS: SatFormulaCard[] = [
  {
    id: 'sat_f1',
    section: 'Math',
    title: 'Kvadrat tenglama ildizlari yigʻindisi va koʻpaytmasi',
    formula: 'ax² + bx + c = 0  ⇒  x₁ + x₂ = -b/a,  x₁·x₂ = c/a',
    explanationUz:
      "Digital SAT Math boʻlimida diskriminantni hisoblamasdan ildizlar yigʻindisini (-b/a) topish masalalari juda tez-tez uchraydi.",
  },
  {
    id: 'sat_f2',
    section: 'Math',
    title: 'Parabola uchining (Vertex) koordinatalari',
    formula: 'y = a(x - h)² + k  ⇒  Vertex = (h, k),  h = -b/(2a)',
    explanationUz:
      "Maksimum yoki minimum qiymat soʻralganda darhol h = -b/(2a) orqali x qiymatini topib, funksiyaga qoʻying.",
  },
  {
    id: 'sat_f3',
    section: 'Math',
    title: 'Aylana tenglamasi (Circle Equation)',
    formula: '(x - h)² + (y - k)² = r²',
    explanationUz:
      "Markazi (h, k) va radiusi r boʻlgan aylana tenglamasi. Koʻpincha kvadratga toʻldirish (completing the square) talab qilinadi.",
  },
  {
    id: 'sat_f4',
    section: 'Math',
    title: 'Eksponensial oʻsish va kamayish',
    formula: 'y = P · (1 ± r)ᵗ',
    explanationUz:
      "P — boshlangʻich qiymat, r — har bir t davr ichidagi foiz oʻzgarishi (masalan, 12% oʻsish uchun 1.12).",
  },
  {
    id: 'sat_f5',
    section: 'Math',
    title: 'Toʻgʻri burchakli uchburchak trigonometriyasi',
    formula: 'sin(x) = cos(90° - x)  |  SOH-CAH-TOA',
    explanationUz:
      "SAT imtihonida toʻldiruvchi burchaklar xossasi: agar A + B = 90° boʻlsa, sin(A) = cos(B) har doim oʻrinli.",
  },
  {
    id: 'sat_f6',
    section: 'Reading & Writing',
    title: 'Standard English Conventions: Nuqtali vergul va Tire',
    formula: 'Mustaqil gap ; Mustaqil gap  |  Mustaqil gap : Izoh/Roʻyxat',
    explanationUz:
      "SAT Writing savollarida ikkita toʻliq mustaqil gapni faqat vergul bilan bogʻlash (comma splice) har doim xato hisoblanadi.",
  },
];

export const SAT_QUIZZES: QuizItem[] = [
  {
    id: 'sat_rw_reading_1',
    title: "Digital SAT Reading & Writing: Craft, Structure & Central Ideas",
    subject: 'sat',
    category: 'Reading & Writing',
    level: 'SAT 1200–1550',
    description:
      "Digital SAT formatidagi qisqa akademik matnlar, Words in Context, asosiy gʻoya va mantiqiy xulosa chiqarish boʻyicha 8 ta savol.",
    durationMinutes: 14,
    questionCount: 8,
    isSample: true,
    isPublished: true,
    questions: [
      {
        id: 'sat_rw1_q1',
        quizId: 'sat_rw_reading_1',
        passage:
          "In the late nineteenth century, astronomers noticed slight irregularities in the orbit of Uranus that could not be explained solely by the gravitational pull of Jupiter and Saturn. Rather than abandoning Newtonian mechanics, Urbain Le Verrier used mathematical anomalies to predict the exact location of an unseen eighth planet—a prediction triumphantly confirmed with the observation of Neptune in 1846.",
        prompt:
          "As used in the text, what does the word «anomalies» most nearly mean?",
        options: [
          'Deviations from the expected pattern',
          'Instrumental malfunctions',
          'Ancient astronomical myths',
          'Temporary weather obstructions',
        ],
        correctIndex: 0,
        explanation:
          "Matnda Uran orbitasidagi kutilgan harakatdan chetga chiqishlar («slight irregularities») nazarda tutilgan, shu sababli «deviations from the expected pattern» toʻgʻri.",
        topic: 'Words in Context',
        order: 1,
        isPublished: true,
      },
      {
        id: 'sat_rw1_q2',
        quizId: 'sat_rw_reading_1',
        passage:
          "While many early urban planners assumed that widening highways would permanently eliminate traffic congestion, empirical studies over the past fifty years reveal a consistent paradox known as 'induced demand': expanding road capacity tends to encourage more commuters to drive, returning travel times to their previous levels within just a few years.",
        prompt: "Which choice best states the main idea of the text?",
        options: [
          'Expanding highway lanes often fails to reduce traffic long-term because it encourages additional driving.',
          'Early urban planners refused to collect data on commuter driving habits.',
          'Public transit systems are always more expensive to maintain than highways.',
          'Traffic congestion disappeared completely in cities that stopped road construction.',
        ],
        correctIndex: 0,
        explanation:
          "Matnning markaziy gʻoyasi «induced demand» paradoksi — yoʻllarni kengaytirish koʻproq haydovchilarni jalb qilib, tirbandlikni uzoq muddatda kamaytirmasligidir.",
        topic: 'Central Ideas',
        order: 2,
        isPublished: true,
      },
      {
        id: 'sat_rw1_q3',
        quizId: 'sat_rw_reading_1',
        passage:
          "Botanist Dr. Linnea Vance hypothesized that alpine wildflowers bloom earlier primarily because of rising spring air temperatures. However, her five-year mountain study showed that plots shaded from winter winds bloomed weeks later than exposed plots at identical temperatures, because thicker snowpack persisted longer and delayed soil warming.",
        prompt: "Which finding from Dr. Vance's study directly weakens her initial hypothesis?",
        options: [
          'Plots experiencing identical air temperatures bloomed at different times depending on snowpack duration.',
          'Alpine wildflowers depend heavily on bees for pollination during late summer.',
          'Air temperatures at high altitudes fluctuate more sharply than temperatures in valleys.',
          'Winter wind speeds varied considerably from the first year of the study to the fifth.',
        ],
        correctIndex: 0,
        explanation:
          "Dastlabki gipoteza faqat havo harorati hal qiluvchi omil ekanini taxmin qilgan edi; bir xil haroratda qor qoplamiga koʻra gullash vaqti farqlanishi bu gipotezani kuchsizlantiradi.",
        topic: 'Command of Evidence',
        order: 3,
        isPublished: true,
      },
      {
        id: 'sat_rw1_q4',
        quizId: 'sat_rw_reading_1',
        passage:
          "For decades, historians assumed that medieval guilds operated strictly to stifle competition and protect prices. Recent archival analyses of Florentine silk guilds, however, indicate that guild workshops also functioned as rigorous training academies that standardized complex weaving techniques across generations.",
        prompt: "Which choice best describes the overall structure of the text?",
        options: [
          'It introduces a traditional historical view and then presents recent evidence that expands that view.',
          'It outlines a biographical timeline of a Florentine silk merchant.',
          'It compares textile manufacturing in Italy with agriculture in northern Europe.',
          'It argues that archival records from Florence are unreliable.',
        ],
        correctIndex: 0,
        explanation:
          "Matn dastlab tarixchilarning anʼanaviy qarashini («For decades...») keltiradi, soʻngra «however» orqali yangi arxiv topilmalari bu qarashni boyitishini koʻrsatadi.",
        topic: 'Text Structure',
        order: 4,
        isPublished: true,
      },
      {
        id: 'sat_rw1_q5',
        quizId: 'sat_rw_reading_1',
        passage:
          "Economist Elena Rostova contends that microloans empower rural entrepreneurs most effectively when paired with financial literacy workshops. Her field experiment showed that borrowers who received both capital and bookkeeping guidance maintained business profitability at nearly twice the rate of borrowers who received loans alone.",
        prompt:
          "Which statement, if true, would most strongly support Rostova's contention?",
        options: [
          'Entrepreneurs who attended bookkeeping workshops accurately tracked expenses and avoided high-interest debt cycles.',
          'Banks in urban centers issued larger loans than rural credit cooperatives.',
          'Several participants in the control group relocated to different provinces after the study.',
          'Interest rates on microloans decreased slightly during the third quarter of the year.',
        ],
        correctIndex: 0,
        explanation:
          "Moliyaviy savodxonlik mashgʻulotlarida qatnashganlar xarajatlarni toʻgʻri yuritib, qarz tuzogʻidan qochgani Rostova daʼvosini bevosita tasdiqlaydi.",
        topic: 'Command of Evidence',
        order: 5,
        isPublished: true,
      },
      {
        id: 'sat_rw1_q6',
        quizId: 'sat_rw_reading_1',
        passage:
          "Unlike terrestrial mammals, whose bones remain relatively porous to minimize body weight, ancient aquatic reptiles such as plesiosaurs developed unusually dense, solid rib bones. Marine biologists suggest this adaptation functioned much like a diver's weight belt, enabling the reptiles to hover effortlessly beneath the water's surface.",
        prompt: "According to the text, what was the likely function of dense rib bones in plesiosaurs?",
        options: [
          'To help regulate buoyancy and stay submerged underwater',
          'To increase running speed along sandy shorelines',
          'To store extra oxygen during winter hibernation',
          'To protect internal organs from freezing ocean currents',
        ],
        correctIndex: 0,
        explanation:
          "Gʻavvosning ogʻirlik kamariga qiyoslanishi suyak zichligi suv ostida muvozanat (buoyancy) saqlashga xizmat qilganini koʻrsatadi.",
        topic: 'Inferences',
        order: 6,
        isPublished: true,
      },
      {
        id: 'sat_rw1_q7',
        quizId: 'sat_rw_reading_1',
        passage:
          "A research team recorded bee foraging visits in two orchards: Orchard A planted three native wildflower species along its borders, while Orchard B maintained bare soil borders. Orchard A averaged 48 bee visits per hour compared to 14 in Orchard B, even though apple blossom density was identical in both orchards.",
        prompt: "Which conclusion is best supported by the data in the text?",
        options: [
          'Planting native wildflowers along orchard borders may significantly increase pollinator activity.',
          'Apple trees cannot produce fruit without chemical fertilizers.',
          'Bees strongly prefer wildflower nectar over apple blossoms in all seasons.',
          'Bare soil borders completely prevent insects from entering orchards.',
        ],
        correctIndex: 0,
        explanation:
          "Olma gullari zichligi bir xil boʻlsa-da, A bogʻida asalarilar tashrifi 3 baravardan ortiq yuqori boʻlgani yovvoyi gullar changlatuvchilarni jalb qilishini koʻrsatadi.",
        topic: 'Quantitative & Textual Evidence',
        order: 7,
        isPublished: true,
      },
      {
        id: 'sat_rw1_q8',
        quizId: 'sat_rw_reading_1',
        passage:
          "Composer Clara Schumann was not merely an interpreter of her contemporaries' piano works; her own compositions, marked by daring harmonic shifts and lyrical clarity, earned admiration from Chopin and Liszt alike.",
        prompt:
          "Which word choice best preserves the tone and meaning of «daring» in this context?",
        options: ['bold and innovative', 'careless and rushed', 'quiet and repetitive', 'strictly conventional'],
        correctIndex: 0,
        explanation:
          "Musiqiy garmoniya kontekstida «daring» ijobiy maʼnoda «jasoratli va yangilik kirituvchi» (bold and innovative) degan maʼnoni anglatadi.",
        topic: 'Words in Context',
        order: 8,
        isPublished: true,
      },
    ],
  },
  {
    id: 'sat_rw_grammar_1',
    title: "Digital SAT Writing: Standard English Conventions & Transitions",
    subject: 'sat',
    category: 'SAT Grammar',
    level: 'SAT 1250–1600',
    description:
      "Digital SAT Writing boʻlimidagi tinish belgilari, Modifier joylashuvi, Subject-Verb Agreement, Transitions va Rhetorical Synthesis savollari.",
    durationMinutes: 14,
    questionCount: 8,
    isSample: false,
    isPublished: true,
    questions: [
      {
        id: 'sat_rwg_q1',
        quizId: 'sat_rw_grammar_1',
        prompt:
          "«The museum's newly restored astronomical clock features three interlocking brass dials ___ each calibrated to display a different lunar cycle.»",
        options: [
          'dials, each calibrated',
          'dials; each calibrated',
          'dials, each was calibrated',
          'dials: each was calibrated',
        ],
        correctIndex: 0,
        explanation:
          "«Each calibrated...» qismi mustaqil gap emas (absolute phrase), shu bois asosiy gapdan faqat vergul bilan ajratiladi.",
        topic: 'Boundaries & Punctuation',
        order: 1,
        isPublished: true,
      },
      {
        id: 'sat_rwg_q2',
        quizId: 'sat_rw_grammar_1',
        prompt:
          "«Designed to withstand extreme pressure in deep ocean trenches, ___ have allowed marine geologists to map hydrothermal vents.»",
        options: [
          'modern titanium submersibles',
          'marine geologists using modern submersibles',
          'the mapping of hydrothermal vents',
          'there are modern submersibles that',
        ],
        correctIndex: 0,
        explanation:
          "Dangling modifier qoidasi: «Designed to withstand...» sifatdosh birikmasidan keyin bevosita bosimga chidamli boʻlgan predmet — «modern titanium submersibles» kelishi shart.",
        topic: 'Modifiers',
        order: 2,
        isPublished: true,
      },
      {
        id: 'sat_rwg_q3',
        quizId: 'sat_rw_grammar_1',
        prompt:
          "«A comprehensive collection of fifteenth-century Samarkand manuscripts ___ currently housed in the central archive.»",
        options: ['is', 'are', 'were', 'have been'],
        correctIndex: 0,
        explanation:
          "Haqiqiy ega «A comprehensive collection» (birlik) hisoblanadi; «of ... manuscripts» esa aniqlovchi birikma. Shu sababli «is» toʻgʻri.",
        topic: 'Subject-Verb Agreement',
        order: 3,
        isPublished: true,
      },
      {
        id: 'sat_rwg_q4',
        quizId: 'sat_rw_grammar_1',
        prompt:
          "«Solar batteries lose efficiency during prolonged overcast weeks. ___, engineers in northern regions often pair solar arrays with wind turbines.»",
        options: ['Consequently', 'Nevertheless', 'Similarly', 'For example'],
        correctIndex: 0,
        explanation:
          "Birinchi gap sabab (bulutli kunlarda samaradorlik pasayishi), ikkinchisi esa uning mantiqiy natijasi (shamol turbinalari bilan birlashtirish) boʻlgani uchun «Consequently» toʻgʻri.",
        topic: 'Transitions',
        order: 4,
        isPublished: true,
      },
      {
        id: 'sat_rwg_q5',
        quizId: 'sat_rw_grammar_1',
        prompt:
          "«In 1928, Scottish bacteriologist Alexander Fleming noticed that mold on a forgotten petri dish halted bacterial growth ___ discovery paved the way for penicillin.»",
        options: [
          'growth; this',
          'growth, this',
          'growth this',
          'growth, which this',
        ],
        correctIndex: 0,
        explanation:
          "Ikkita toʻliq mustaqil gapni vergul bilan ajratish (comma splice) mumkin emas; ular orasiga nuqtali vergul (;) qoʻyiladi.",
        topic: 'Boundaries & Punctuation',
        order: 5,
        isPublished: true,
      },
      {
        id: 'sat_rwg_q6',
        quizId: 'sat_rw_grammar_1',
        prompt:
          "«The architectural committee praised the new library not only for its natural daylighting ___ for its acoustic insulation.»",
        options: ['but also', 'and as well', 'or rather', 'yet even'],
        correctIndex: 0,
        explanation:
          "Korrelyativ bogʻlovchi juftligi har doim «not only ... but also ...» shaklida parallel ishlatiladi.",
        topic: 'Parallelism',
        order: 6,
        isPublished: true,
      },
      {
        id: 'sat_rwg_q7',
        quizId: 'sat_rw_grammar_1',
        prompt:
          "«Before launching the weather satellite, technicians double-checked ___ solar panels, telemetry antennas, and thermal shields.»",
        options: ['its', "it's", 'their', 'they’re'],
        correctIndex: 0,
        explanation:
          "«The weather satellite» (birlik) ga tegishli egalik olmoshi «its» (apostrofsiz) boʻladi; «it's» = «it is».",
        topic: 'Pronouns & Apostrophes',
        order: 7,
        isPublished: true,
      },
      {
        id: 'sat_rwg_q8',
        quizId: 'sat_rw_grammar_1',
        prompt:
          "«By the time the restorative project concludes next autumn, specialists ___ over four hundred fresco panels.»",
        options: [
          'will have preserved',
          'have preserved',
          'had preserved',
          'are preserving',
        ],
        correctIndex: 0,
        explanation:
          "«By the time ... next autumn» kelajakdagi aniq muddatgacha tugallanadigan ish-harakat uchun Future Perfect («will have preserved») talab qiladi.",
        topic: 'Verb Tense',
        order: 8,
        isPublished: true,
      },
    ],
  },
  {
    id: 'sat_math_algebra_1',
    title: "Digital SAT Math: Algebra, Linear Equations & Functions",
    subject: 'sat',
    category: 'Math: Algebra',
    level: 'SAT Math',
    description:
      "Chiziqli tenglamalar sistemasi, toʻgʻri chiziq tenglamasi (slope-intercept), tengsizliklar va matnli masalalar boʻyicha 8 ta SAT Math testi.",
    durationMinutes: 16,
    questionCount: 8,
    isSample: true,
    isPublished: true,
    questions: [
      {
        id: 'sat_ma_q1',
        quizId: 'sat_math_algebra_1',
        prompt: "If 3(2x - 5) = 4x + 9, what is the value of 2x - 1?",
        options: ['23', '12', '11', '24'],
        correctIndex: 0,
        explanation:
          "6x - 15 = 4x + 9 ⇒ 2x = 24 ⇒ x = 12. Savol x ni emas, balki 2x - 1 ni soʻramoqda: 2(12) - 1 = 23.",
        topic: 'Linear Equations',
        order: 1,
        isPublished: true,
      },
      {
        id: 'sat_ma_q2',
        quizId: 'sat_math_algebra_1',
        prompt: "Line m passes through points (2, 7) and (6, 19). What is the y-intercept of line m?",
        options: ['(0, 1)', '(0, 3)', '(0, -1)', '(0, 5)'],
        correctIndex: 0,
        explanation:
          "Burchak koeffitsiyent k = (19 - 7)/(6 - 2) = 12/4 = 3. Tenglama: y = 3x + b. (2, 7) nuqtani qoʻysak: 7 = 3(2) + b ⇒ b = 1. Demak (0, 1).",
        topic: 'Linear Functions',
        order: 2,
        isPublished: true,
      },
      {
        id: 'sat_ma_q3',
        quizId: 'sat_math_algebra_1',
        prompt: "For what value of k does the system of equations (kx - 6y = 12) and (4x - 3y = 5) have NO solution?",
        options: ['8', '6', '-8', '2'],
        correctIndex: 0,
        explanation:
          "Yechimi boʻlmasligi uchun toʻgʻri chiziqlar parallel boʻlishi kerak: k/4 = (-6)/(-3) ≠ 12/5. Bundan k/4 = 2 ⇒ k = 8.",
        topic: 'Systems of Equations',
        order: 3,
        isPublished: true,
      },
      {
        id: 'sat_ma_q4',
        quizId: 'sat_math_algebra_1',
        prompt: "A line has equation 2x + 5y = 20. What is the slope of a line perpendicular to this line?",
        options: ['5/2', '-2/5', '-5/2', '2/5'],
        correctIndex: 0,
        explanation:
          "Berilgan toʻgʻri chiziq: y = (-2/5)x + 4, burchak koeffitsiyenti m₁ = -2/5. Perpendikulyar chiziq uchun m₂ = -1/m₁ = 5/2.",
        topic: 'Perpendicular Lines',
        order: 4,
        isPublished: true,
      },
      {
        id: 'sat_ma_q5',
        quizId: 'sat_math_algebra_1',
        prompt: "If 5x + 3y = 33 and 2x - 3y = 9, what is the value of x + y?",
        options: ['7', '6', '8', '9'],
        correctIndex: 0,
        explanation:
          "Ikkala tenglamani qoʻshamiz: 7x = 42 ⇒ x = 6. Birinchi tenglamaga qoʻysak: 30 + 3y = 33 ⇒ 3y = 3 ⇒ y = 1. Demak x + y = 6 + 1 = 7.",
        topic: 'Systems of Equations',
        order: 5,
        isPublished: true,
      },
      {
        id: 'sat_ma_q6',
        quizId: 'sat_math_algebra_1',
        prompt: "A bookstore charges $18 per hardcover book and $10 per paperback book. If Amina buys 11 books in total for $158, how many hardcover books did she buy?",
        options: ['6', '5', '7', '4'],
        correctIndex: 0,
        explanation:
          "h + p = 11 va 18h + 10p = 158. p = 11 - h ⇒ 18h + 10(11 - h) = 158 ⇒ 8h + 110 = 158 ⇒ 8h = 48 ⇒ h = 6.",
        topic: 'Word Problems',
        order: 6,
        isPublished: true,
      },
      {
        id: 'sat_ma_q7',
        quizId: 'sat_math_algebra_1',
        prompt: "If f(x) = 4x - 7 and f(a + 2) = 21, what is the value of a?",
        options: ['5', '7', '3', '9'],
        correctIndex: 0,
        explanation:
          "f(a + 2) = 4(a + 2) - 7 = 4a + 1 = 21 ⇒ 4a = 20 ⇒ a = 5.",
        topic: 'Functions',
        order: 7,
        isPublished: true,
      },
      {
        id: 'sat_ma_q8',
        quizId: 'sat_math_algebra_1',
        prompt: "How many integer values of x satisfy the inequality |2x - 3| < 7?",
        options: ['6', '7', '5', '8'],
        correctIndex: 0,
        explanation:
          "-7 < 2x - 3 < 7 ⇒ -4 < 2x < 10 ⇒ -2 < x < 5. Butun sonlar: -1, 0, 1, 2, 3, 4 — jami 6 ta.",
        topic: 'Absolute Value Inequalities',
        order: 8,
        isPublished: true,
      },
    ],
  },
  {
    id: 'sat_math_advanced_1',
    title: "Digital SAT Math: Quadratics, Exponentials & Polynomials",
    subject: 'sat',
    category: 'Math: Advanced & Geometry',
    level: 'SAT Math 650–800',
    description:
      "Kvadrat tenglamalar, parabola, diskriminant, koʻphadlar va eksponensial funksiyalar boʻyicha 8 ta yuqori darajali SAT Math savollari.",
    durationMinutes: 16,
    questionCount: 8,
    isSample: false,
    isPublished: true,
    questions: [
      {
        id: 'sat_mad_q1',
        quizId: 'sat_math_advanced_1',
        prompt: "If x² - 10x + c = 0 has exactly one real solution, what is the value of c?",
        options: ['25', '20', '100', '10'],
        correctIndex: 0,
        explanation:
          "Bitta haqiqiy yechim boʻlishi uchun diskriminant D = b² - 4ac = 0 boʻlishi kerak: (-10)² - 4(1)(c) = 0 ⇒ 100 = 4c ⇒ c = 25.",
        topic: 'Quadratics & Discriminant',
        order: 1,
        isPublished: true,
      },
      {
        id: 'sat_mad_q2',
        quizId: 'sat_math_advanced_1',
        prompt: "What is the sum of the solutions to 2x² - 14x + 15 = 0?",
        options: ['7', '15/2', '-7', '14'],
        correctIndex: 0,
        explanation:
          "Viyet teoremasi (yoki SAT formulasi) boʻyicha ildizlar yigʻindisi: -b/a = -(-14)/2 = 7.",
        topic: 'Quadratics',
        order: 2,
        isPublished: true,
      },
      {
        id: 'sat_mad_q3',
        quizId: 'sat_math_advanced_1',
        prompt: "A population of bacteria doubles every 4 hours. If there are initially 300 bacteria, which expression models the population after t hours?",
        options: [
          '300 · 2^(t/4)',
          '300 · 2^(4t)',
          '300 + 2^(t/4)',
          '600 · (t/4)',
        ],
        correctIndex: 0,
        explanation:
          "t = 4 boʻlganda daraja koʻrsatkichi 1 ga teng boʻlib, qiymat 300·2¹ = 600 boʻlishi kerak; demak 300·2^(t/4) toʻgʻri.",
        topic: 'Exponential Modeling',
        order: 3,
        isPublished: true,
      },
      {
        id: 'sat_mad_q4',
        quizId: 'sat_math_advanced_1',
        prompt: "The polynomial p(x) = x³ - 4x² + kx + 12 is divisible by (x - 2). What is the value of k?",
        options: ['-2', '2', '4', '-6'],
        correctIndex: 0,
        explanation:
          "Qoldiq teoremasiga koʻra p(2) = 0: 2³ - 4(2²) + 2k + 12 = 0 ⇒ 8 - 16 + 2k + 12 = 0 ⇒ 4 + 2k = 0 ⇒ k = -2.",
        topic: 'Polynomial Remainder',
        order: 4,
        isPublished: true,
      },
      {
        id: 'sat_mad_q5',
        quizId: 'sat_math_advanced_1',
        prompt: "What is the minimum value of the function g(x) = 3x² - 12x + 19?",
        options: ['7', '2', '19', '-5'],
        correctIndex: 0,
        explanation:
          "Parabola uchi x = -b/(2a) = 12/6 = 2 nuqtasida. g(2) = 3(4) - 12(2) + 19 = 12 - 24 + 19 = 7.",
        topic: 'Parabola Vertex',
        order: 5,
        isPublished: true,
      },
      {
        id: 'sat_mad_q6',
        quizId: 'sat_math_advanced_1',
        prompt: "If 3^(2x + 1) = 81^(x - 1), what is the value of x?",
        options: ['5/2', '3/2', '5', '2'],
        correctIndex: 0,
        explanation:
          "81 = 3⁴ boʻlgani uchun: 3^(2x + 1) = 3^(4x - 4) ⇒ 2x + 1 = 4x - 4 ⇒ 2x = 5 ⇒ x = 5/2.",
        topic: 'Exponential Equations',
        order: 6,
        isPublished: true,
      },
      {
        id: 'sat_mad_q7',
        quizId: 'sat_math_advanced_1',
        prompt: "If √(x + 7) = x - 5, what is the valid real solution for x?",
        options: ['9', '2', '9 and 2', '11'],
        correctIndex: 0,
        explanation:
          "Kvadratga koʻtaramiz: x + 7 = x² - 10x + 25 ⇒ x² - 11x + 18 = 0 ⇒ (x - 9)(x - 2) = 0. x = 2 qoʻyilsa √9 = -3 (notoʻgʻri), demak faqat x = 9 yechim boʻladi.",
        topic: 'Radical Equations',
        order: 7,
        isPublished: true,
      },
      {
        id: 'sat_mad_q8',
        quizId: 'sat_math_advanced_1',
        prompt: "Which expression is equivalent to (x² - 9) / (x² + 5x + 6) for x > 0?",
        options: [
          '(x - 3) / (x + 2)',
          '(x + 3) / (x + 2)',
          '(x - 3) / (x - 2)',
          '(x - 9) / (5x + 6)',
        ],
        correctIndex: 0,
        explanation:
          "Surat: (x - 3)(x + 3). Maxraj: (x + 2)(x + 3). Umumiy koʻpaytuvchi (x + 3) qisqarib, (x - 3)/(x + 2) qoladi.",
        topic: 'Rational Expressions',
        order: 8,
        isPublished: true,
      },
    ],
  },
  {
    id: 'sat_math_geometry_data_1',
    title: "Digital SAT Math: Geometry, Trigonometry & Data Analysis",
    subject: 'sat',
    category: 'Math: Advanced & Geometry',
    level: 'SAT Math',
    description:
      "Aylana tenglamasi, oʻxshash uchburchaklar, trigonometriya, ehtimollik va statistika (oʻrtacha, mediana) boʻyicha 8 ta SAT testi.",
    durationMinutes: 16,
    questionCount: 8,
    isSample: false,
    isPublished: true,
    questions: [
      {
        id: 'sat_mg_q1',
        quizId: 'sat_math_geometry_data_1',
        prompt: "A circle in the xy-plane has equation x² - 6x + y² + 8y = 11. What is the radius of the circle?",
        options: ['6', '36', '√11', '5'],
        correctIndex: 0,
        explanation:
          "Kvadratga toʻldiramiz: (x - 3)² - 9 + (y + 4)² - 16 = 11 ⇒ (x - 3)² + (y + 4)² = 36 = r². Demak radius r = 6.",
        topic: 'Circle Equations',
        order: 1,
        isPublished: true,
      },
      {
        id: 'sat_mg_q2',
        quizId: 'sat_math_geometry_data_1',
        prompt: "In right triangle ABC, ∠C = 90° and sin(A) = 5/13. What is the value of cos(B)?",
        options: ['5/13', '12/13', '5/12', '13/12'],
        correctIndex: 0,
        explanation:
          "A + B = 90° boʻlgani uchun toʻldiruvchi burchaklar xossasiga koʻra cos(B) = sin(A) = 5/13.",
        topic: 'Trigonometry',
        order: 2,
        isPublished: true,
      },
      {
        id: 'sat_mg_q3',
        quizId: 'sat_math_geometry_data_1',
        prompt: "Two similar triangles have a side length ratio of 2 : 5. If the area of the smaller triangle is 24 cm², what is the area of the larger triangle?",
        options: ['150 cm²', '60 cm²', '120 cm²', '300 cm²'],
        correctIndex: 0,
        explanation:
          "Oʻxshash shakllar yuzalarining nisbati tomonlar nisbatining kvadratiga teng: (5/2)² = 25/4. Demak 24 · (25/4) = 150 cm².",
        topic: 'Similar Triangles',
        order: 3,
        isPublished: true,
      },
      {
        id: 'sat_mg_q4',
        quizId: 'sat_math_geometry_data_1',
        prompt: "The data set {12, 15, 18, 20, x} has a mean of 17. What is the median of the data set?",
        options: ['18', '17', '15', '20'],
        correctIndex: 0,
        explanation:
          "(12 + 15 + 18 + 20 + x)/5 = 17 ⇒ 65 + x = 85 ⇒ x = 20. Tartiblangan qator: {12, 15, 18, 20, 20}, oʻrtadagi son (mediana) = 18.",
        topic: 'Statistics',
        order: 4,
        isPublished: true,
      },
      {
        id: 'sat_mg_q5',
        quizId: 'sat_math_geometry_data_1',
        prompt: "A price of a laptop increases by 20% in January and then decreases by 20% in February. Compared to the original price, the final price is:",
        options: ['4% lower', 'unchanged', '4% higher', '2% lower'],
        correctIndex: 0,
        explanation:
          "100 · 1.20 = 120; 120 · 0.80 = 96. Demak yakuniy narx dastlabkisidan 4% past.",
        topic: 'Percentages',
        order: 5,
        isPublished: true,
      },
      {
        id: 'sat_mg_q6',
        quizId: 'sat_math_geometry_data_1',
        prompt: "A cylinder has a base radius of 3 cm and a volume of 72π cm³. What is the height of the cylinder?",
        options: ['8 cm', '24 cm', '6 cm', '12 cm'],
        correctIndex: 0,
        explanation:
          "Silindr hajmi V = πr²h ⇒ 72π = π(3)²h = 9πh ⇒ h = 8 cm.",
        topic: 'Volume & 3D Geometry',
        order: 6,
        isPublished: true,
      },
      {
        id: 'sat_mg_q7',
        quizId: 'sat_math_geometry_data_1',
        prompt: "In a circle with radius 12, an arc subtends a central angle of 60°. What is the length of this arc?",
        options: ['4π', '2π', '6π', '12π'],
        correctIndex: 0,
        explanation:
          "Yoy uzunligi = (60°/360°) · 2πr = (1/6) · 24π = 4π.",
        topic: 'Circles & Arcs',
        order: 7,
        isPublished: true,
      },
      {
        id: 'sat_mg_q8',
        quizId: 'sat_math_geometry_data_1',
        prompt: "A survey randomly selected 400 residents out of 20,000 in a town and found 65% support building a bike lane (margin of error ±4%). Which is most plausible?",
        options: [
          'Between 61% and 69% of all residents in the town support building a bike lane.',
          'Exactly 65% of all 20,000 residents support building a bike lane.',
          'Less than 50% of all residents in neighboring towns support bike lanes.',
          'No one in the town opposes the bike lane.',
        ],
        correctIndex: 0,
        explanation:
          "65% ± 4% ishonchlilik oraligʻi 61% dan 69% gacha boʻlgan aholini qamrab oladi va natija faqat shu shaharchaga tegishli.",
        topic: 'Sampling & Margin of Error',
        order: 8,
        isPublished: true,
      },
    ],
  },
  {
    id: 'sat_full_mock_1',
    title: "Digital SAT Aralash Simulyatsiya (Reading, Writing & Math)",
    subject: 'sat',
    category: 'Toʻliq simulyatsiya',
    level: 'SAT 1400+',
    description:
      "Digital SAT imtihonining barcha yoʻnalishlarini birlashtiruvchi 8 ta aralash tezkor simulyatsiya savollari.",
    durationMinutes: 16,
    questionCount: 8,
    isSample: false,
    isPublished: true,
    questions: [
      {
        id: 'sat_fm_q1',
        quizId: 'sat_full_mock_1',
        passage:
          "Notes on Silk Road Glassware: Archaeologists excavated cobalt-blue glass bowls in medieval Bukhara dating to the tenth century. Chemical analysis revealed high plant-ash soda content characteristic of regional Central Asian workshops, rather than coastal Mediterranean natron glass.",
        prompt: "The student wants to emphasize the local origin of the Bukhara bowls. Which choice most effectively uses the notes?",
        options: [
          'Chemical testing of tenth-century cobalt-blue bowls found in Bukhara indicates they were produced in regional Central Asian workshops rather than imported from the Mediterranean.',
          'Tenth-century glassmakers across the Mediterranean frequently used coastal natron to create blue bowls.',
          'Archaeologists discovered glass bowls in medieval Bukhara that were brightly colored with cobalt.',
          'Glass workshops in the tenth century relied on either plant ash or coastal natron.',
        ],
        correctIndex: 0,
        explanation:
          "Rhetorical Synthesis savolida maqsad («mahalliy kelib chiqishini taʼkidlash») va dalil («plant-ash soda — Markaziy Osiyo ustaxonalariga xos») aynan A variantida uygʻunlashgan.",
        topic: 'Rhetorical Synthesis',
        order: 1,
        isPublished: true,
      },
      {
        id: 'sat_fm_q2',
        quizId: 'sat_full_mock_1',
        prompt: "If 4x - 2y = 14, what is the value of 16^x / 4^y?",
        options: ['2¹⁴', '4¹⁴', '2⁷', '16⁷'],
        correctIndex: 0,
        explanation:
          "16^x / 4^y = (2⁴)^x / (2²)^y = 2^(4x - 2y) = 2¹⁴.",
        topic: 'Exponents',
        order: 2,
        isPublished: true,
      },
      {
        id: 'sat_fm_q3',
        quizId: 'sat_full_mock_1',
        prompt:
          "«Known for her precision in miniature painting, ___ earned commissions from royal libraries across Herat and Samarkand.»",
        options: [
          'the artist',
          'her studio',
          'these delicate manuscripts',
          'it was the style that',
        ],
        correctIndex: 0,
        explanation:
          "«Known for her precision...» iborasiga mos keluvchi shaxs («the artist») verguldan darhol keyin kelishi kerak.",
        topic: 'Modifiers',
        order: 3,
        isPublished: true,
      },
      {
        id: 'sat_fm_q4',
        quizId: 'sat_full_mock_1',
        prompt: "The equation h(t) = -5t² + 30t + 2 models the height (meters) of a ball t seconds after launch. After how many seconds does it reach maximum height?",
        options: ['3', '6', '47', '5'],
        correctIndex: 0,
        explanation:
          "t_max = -b/(2a) = -30 / (2·(-5)) = 3 soniya.",
        topic: 'Quadratic Modeling',
        order: 4,
        isPublished: true,
      },
      {
        id: 'sat_fm_q5',
        quizId: 'sat_full_mock_1',
        prompt: "If 3x + 2y = 18 and x = 2y, what is the value of x?",
        options: ['9/2', '3', '9/4', '6'],
        correctIndex: 0,
        explanation:
          "x = 2y ⇒ 3(2y) + 2y = 18 ⇒ 8y = 18 ⇒ y = 9/4 ⇒ x = 2·(9/4) = 9/2.",
        topic: 'Systems',
        order: 5,
        isPublished: true,
      },
      {
        id: 'sat_fm_q6',
        quizId: 'sat_full_mock_1',
        passage:
          "Linguist Dr. Tariq Mansour observes that while machine translation models handle literal idioms accurately in business contracts, they often flatten subtle emotional irony in literary poetry.",
        prompt: "What does «flatten» most nearly mean in this context?",
        options: ['diminish or strip of nuance', 'make physically level', 'translate faster', 'exaggerate loudly'],
        correctIndex: 0,
        explanation:
          "Sheʼriyatdagi nozik kinoyani «flatten» qilish — uning nozik maʼno qatlamlarini yoʻqotish, soddalashtirib yuborish (diminish or strip of nuance) demakdir.",
        topic: 'Words in Context',
        order: 6,
        isPublished: true,
      },
      {
        id: 'sat_fm_q7',
        quizId: 'sat_full_mock_1',
        prompt: "What is the value of x if (x - 4)² = 49 and x < 0?",
        options: ['-3', '11', '-11', '-7'],
        correctIndex: 0,
        explanation:
          "x - 4 = ±7 ⇒ x = 11 yoki x = -3. Shartga koʻra x < 0 boʻlgani uchun x = -3.",
        topic: 'Quadratic Equations',
        order: 7,
        isPublished: true,
      },
      {
        id: 'sat_fm_q8',
        quizId: 'sat_full_mock_1',
        prompt:
          "«Every chapter in the new physics textbook includes worked examples, conceptual diagrams, ___ practice sets.»",
        options: ['and graded', 'and, graded', 'also graded', 'yet graded'],
        correctIndex: 0,
        explanation:
          "Uchta uyushiq boʻlak (worked examples, conceptual diagrams, and graded practice sets) roʻyxatida oxirgi element «and» bilan bogʻlanadi (vergul «and» dan keyin qoʻyilmaydi).",
        topic: 'Lists & Punctuation',
        order: 8,
        isPublished: true,
      },
    ],
  },
];

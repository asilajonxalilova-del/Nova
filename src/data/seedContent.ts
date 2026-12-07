import { EXPANDED_SUBJECT_QUIZZES } from './expandedQuizzes';
import { INGLIZ_EXTRA_QUIZZES } from './quizzesInglizExtra';
import { ONA_TILI_EXTRA_QUIZZES } from './quizzesOnaTiliExtra';
import { SAT_EXTRA_QUIZZES } from './quizzesSatExtra';
import { TARIX_EXTRA_QUIZZES } from './quizzesTarixExtra';
import { SAT_QUIZZES } from './satContent';
import {
  DailyQuestionItem,
  HistoryBookItem,
  HistoryFactItem,
  HtmlGameItem,
  QuizItem,
} from '../types/nova';

export const NOVA_LOGO_URL = '/assets/aistudio/image_a01d2a7e.png';
export const AI_USTOZ_LOGO_URL = '/assets/aistudio/image_0c33405e.png';
export const HERO_IMAGE_URL = '/src/assets/images/hero_nova_academy_1796444963219.jpg';
export const CHESS_COVER_URL = '/src/assets/images/game_chess_grandmaster_1796444963261.jpg';
export const GAME_COVER_URL = '/src/assets/images/game_arcade_math_quest_1796444964359.jpg';
export const BOOK_UZ_COVER_URL = '/src/assets/images/book_uzbekistan_history_1796444963096.jpg';
export const BOOK_WORLD_COVER_URL = '/src/assets/images/book_world_history_1796444962546.jpg';

export const INITIAL_DAILY_QUESTIONS: DailyQuestionItem[] = [
  {
    id: 'daily_ona_tili',
    subject: 'ona_tili',
    prompt: "Qaysi qatordagi barcha so'zlarda imlo xatosiga yo'l qo'yilmagan?",
    options: [
      "muvaffaqiyat, taassurot, mas'uliyat",
      "muvofaqiyat, taasurot, ma'suliyat",
      "muvaffaqiyat, ta'surot, mas'uliyat",
      "muvaffaqqiyat, taassurot, masuliyat",
    ],
    correctIndex: 0,
    explanation:
      "O'zbek tilining asosiy imlo qoidalariga ko'ra «muvaffaqiyat» (ikki f), «taassurot» (ikki s) va «mas'uliyat» (tutuq belgisi s dan keyin) tarzida yoziladi.",
    dateLabel: 'Bugungi savol',
    isPublished: true,
  },
  {
    id: 'daily_tarix',
    subject: 'tarix',
    prompt: "Mirzo Ulug'bekning mashhur «Ziji jadidi Ko'ragoniy» asari qaysi fanga bag'ishlangan?",
    options: [
      'Tibbiyot va kimyo',
      'Astronomiya va matematika',
      'Tarix va huquqshunoslik',
      'Geografiya va meʼmorchilik',
    ],
    correctIndex: 1,
    explanation:
      "«Ziji jadidi Ko'ragoniy» XV asrda Samarqand rasadxonasida olib borilgan kuzatishlar natijasida yaratilgan astronomik jadval va nazariy asar bo'lib, unda 1018 ta yulduzning o'rni aniq ko'rsatilgan.",
    dateLabel: 'Bugungi savol',
    isPublished: true,
  },
];

export const INITIAL_QUIZZES: QuizItem[] = [
  {
    id: 'ona_dtm_aralash_1',
    title: "Ona tili: DTM uslubidagi namunaviy aralash test",
    subject: 'ona_tili',
    category: 'DTM uslubida',
    level: 'Abituriyent',
    description:
      "Fonetika, imlo, leksikologiya, morfologiya va sintaksis bo'yicha 8 ta namunaviy test topshirig'i.",
    durationMinutes: 15,
    questionCount: 8,
    isSample: true,
    isPublished: true,
    questions: [
      {
        id: 'ot_q1',
        quizId: 'ona_dtm_aralash_1',
        prompt: "Qaysi gapda paronim so'z noto'g'ri qo'llangan?",
        options: [
          "Uchrashuvda muhim diplomatik shartnoma imzolandi.",
          "Yozuvchi yangi asarida insoniyatning asl maqsadini yoritdi.",
          "Bemorning axvoli kechga borib ancha yaxshilandi.",
          "Shahar markazida muhtasham madaniyat saroyi barpo etildi.",
        ],
        correctIndex: 2,
        explanation:
          "«Ahvol» (holat) va «avval»/«axvol» chalkashtirilgan: to'g'ri shakli — «ahvoli» (h harfi bilan yoziladi).",
        topic: 'Imlo va leksika',
        order: 1,
        isPublished: true,
      },
      {
        id: 'ot_q2',
        quizId: 'ona_dtm_aralash_1',
        prompt: "Quyidagi gapda vergul qaysi qoidaga ko'ra qo'yilgan? «Kitob — bilim manbai, uni asrab-avaylash barchamizning burchimizdir.»",
        options: [
          "Undalma ajratilgan",
          "Bog'lovchisiz qo'shma gap qismlarini ajratish uchun",
          "Kirish so'z ajratilgan",
          "Sifatdosh o'ramini ajratish uchun",
        ],
        correctIndex: 1,
        explanation:
          "Ikki sodda gap o'zaro bog'lovchisiz birikib qo'shma gap hosil qilgani sababli ular orasiga vergul qo'yilgan.",
        topic: 'Punktuatsiya',
        order: 2,
        isPublished: true,
      },
      {
        id: 'ot_q3',
        quizId: 'ona_dtm_aralash_1',
        prompt: "Qaysi qatorda faqat o'zlashma (boshqa tillardan kirgan) so'zlar berilgan?",
        options: [
          "daryo, quyosh, osmon",
          "maktab, daftar, qalam",
          "tog', dala, buloq",
          "yurak, ko'z, qo'l",
        ],
        correctIndex: 1,
        explanation:
          "«Maktab», «daftar» va «qalam» arab tilidan o'zlashgan so'zlardir; qolgan qatorlardagi so'zlar umumturkiy qatlamga mansub.",
        topic: 'Leksikologiya',
        order: 3,
        isPublished: true,
      },
      {
        id: 'ot_q4',
        quizId: 'ona_dtm_aralash_1',
        prompt: "«Bahorgi shabada yaproqlarni ohista silkitardi.» Gapdagi ega qaysi so'z turkumi bilan ifodalangan?",
        options: ['Sifat', 'Feʼl', 'Ot', 'Ravish'],
        correctIndex: 2,
        explanation:
          "«Nima silkitardi?» — «shabada». «Shabada» so'zi bosh kelishikdagi ot bo'lib, gapning egasi vazifasini bajargan.",
        topic: 'Sintaksis',
        order: 4,
        isPublished: true,
      },
      {
        id: 'ot_q5',
        quizId: 'ona_dtm_aralash_1',
        prompt: "Qaysi so'zda tovush o'zgarishi (tovush tushishi) hodisasi yuz bergan?",
        options: ['uyimda', 'shahrimiz', 'kitobingiz', 'maktabgacha'],
        correctIndex: 1,
        explanation:
          "«Shahar» so'ziga egalik qo'shimchasi (-imiz) qo'shilganda o'zakdagi ikkinchi «a» unlisi tushib qoladi: shahrimiz.",
        topic: 'Fonetika va imlo',
        order: 5,
        isPublished: true,
      },
      {
        id: 'ot_q6',
        quizId: 'ona_dtm_aralash_1',
        prompt: "Maʼnodosh (sinonim) juftlik to'g'ri ko'rsatilgan qatorni toping.",
        options: [
          'baland — past',
          'baxt — saodat',
          'yoz — qish',
          'tez — sekin',
        ],
        correctIndex: 1,
        explanation:
          "«Baxt» va «saodat» maʼno jihatidan yaqin bo'lgan sinonim so'zlardir. Qolgan juftliklar antonimlardir.",
        topic: 'Leksikologiya',
        order: 6,
        isPublished: true,
      },
      {
        id: 'ot_q7',
        quizId: 'ona_dtm_aralash_1',
        prompt: "Qaysi gapda chiziqcha (defis) noto'g'ri ishlatilgan?",
        options: [
          'Ota-onalar yigʻilishi soat oʻnda boshlandi.',
          'Uyda katta-kichik hamma mehmonlarni kutib oldi.',
          'Men kecha-kun boʻyi kutubxonada tayyorlandim.',
          'Bolalar bir-biriga samimiy tabassum qilishdi.',
        ],
        correctIndex: 2,
        explanation:
          "«Kechayu kunduz» yoki «kecha-kunduz» juft so'z shaklida yoziladi; «kecha-kun bo'yi» shakli imlo meʼyoriga mos emas.",
        topic: 'Punktuatsiya',
        order: 7,
        isPublished: true,
      },
      {
        id: 'ot_q8',
        quizId: 'ona_dtm_aralash_1',
        prompt: "Qaysi gapda sifatdosh otlashib (substantivatsiyalanib) kelgan?",
        options: [
          "O'qigan bola har doim hurmat topadi.",
          "Bilimli kishilar jamiyatning tayanchidir.",
          "Izlagan imkon topar, izlamagan — bahona.",
          "Yashil barglar quyosh nurida tovlanardi.",
        ],
        correctIndex: 2,
        explanation:
          "«Izlagan» va «izlamagan» sifatdoshlari o'zi aniqlab kelishi kerak bo'lgan ot (odam/kishi) tushib qolgani uchun otlashgan.",
        topic: 'Morfologiya',
        order: 8,
        isPublished: true,
      },
    ],
  },
  {
    id: 'ona_milliy_sertifikat_1',
    title: "Milliy sertifikatga tayyorgarlik: Matn va sintaksis",
    subject: 'ona_tili',
    category: 'Milliy sertifikat',
    level: 'Yuqori daraja',
    description:
      "Ilmiy-ommabop matnni tahlil qilish, uslubiyat va murakkab sintaktik qurilmalar bo'yicha namunaviy mashq.",
    durationMinutes: 15,
    questionCount: 5,
    isSample: true,
    isPublished: true,
    questions: [
      {
        id: 'ms_q1',
        quizId: 'ona_milliy_sertifikat_1',
        passage:
          "Til — millatning ruhiy ko'zgusi. Har bir xalq o'zining ko'p asrlik tajribasini, donishmandligini va dunyoqarashini avvalo so'z xazinasida saqlaydi. So'zga eʼtibor — tafakkurga eʼtibordir.",
        prompt: "Matndagi «ruhining ko'zgusi» birikmasi qanday badiiy tasvir vositasi asosida shakllangan?",
        options: ['Metafora', 'Oʻxshatish', 'Mubolagʻa', 'Sinekdoxa'],
        correctIndex: 0,
        explanation:
          "Tilning ko'zguga o'xshash xususiyati ko'makchi (-dek/-kabi)siz to'g'ridan-to'g'ri ko'chirilgani uchun metafora hisoblanadi.",
        topic: 'Uslubiyat',
        order: 1,
        isPublished: true,
      },
      {
        id: 'ms_q2',
        quizId: 'ona_milliy_sertifikat_1',
        passage:
          "Til — millatning ruhiy ko'zgusi. Har bir xalq o'zining ko'p asrlik tajribasini, donishmandligini va dunyoqarashini avvalo so'z xazinasida saqlaydi.",
        prompt: "Matnning birinchi gapida ega va kesim orasiga tire (—) qo'yilish sababini aniqlang.",
        options: [
          "Kesim feʼl bilan ifodalangani uchun",
          "Ega ham, kesim ham bosh kelishikdagi ot bilan ifodalanib, bogʻlama tushirilgani uchun",
          "Gapda uyushiq boʻlaklar koʻpligi uchun",
          "Kirish soʻzni ajratish uchun",
        ],
        correctIndex: 1,
        explanation:
          "Ega («Til») va kesim («ko'zgusi») ot turkumiga oid bo'lib, «dir» bog'lamasi tushib qolganda ular orasiga tire qo'yiladi.",
        topic: 'Punktuatsiya',
        order: 2,
        isPublished: true,
      },
      {
        id: 'ms_q3',
        quizId: 'ona_milliy_sertifikat_1',
        prompt: "«Ilm olish igna bilan quduq qazishga teng.» Ushbu gapda qaysi gap bo'laklari ishtirok etgan?",
        options: [
          "Ega, to'ldiruvchi, kesim",
          "Ega, aniqlovchi, hol, kesim",
          "Faqat ega va kesim",
          "Ega, to'ldiruvchi, hol, kesim",
        ],
        correctIndex: 0,
        explanation:
          "«Ilm olish» — ega; «igna bilan quduq qazishga» — vositali to'ldiruvchi; «teng» — ot-kesim.",
        topic: 'Sintaksis',
        order: 3,
        isPublished: true,
      },
      {
        id: 'ms_q4',
        quizId: 'ona_milliy_sertifikat_1',
        prompt: "Quyidagi qo'shma so'zlardan qaysi biri ajratib yozilishi lozim?",
        options: ['oshqozon', 'qizilishton', 'hamma vaqt', 'bilaguzuk'],
        correctIndex: 2,
        explanation:
          "«Hamma vaqt» tarkibli ravish/birikma bo'lib, ikki mustaqil so'z sifatida ajratib yoziladi; qolganlari qo'shma otlardir.",
        topic: 'Imlo',
        order: 4,
        isPublished: true,
      },
      {
        id: 'ms_q5',
        quizId: 'ona_milliy_sertifikat_1',
        prompt: "Ergashgan qo'shma gap tarkibidagi bosh gapni aniqlang: «Kim ko'p mutolaa qilsa, uning nutqi ravon bo'ladi.»",
        options: [
          "Kim ko'p mutolaa qilsa",
          "uning nutqi ravon bo'ladi",
          "mutolaa qilsa",
          "ravon bo'ladi",
        ],
        correctIndex: 1,
        explanation:
          "Shart mayli (-sa) orqali bog'langan birinchi qism ergash gap, asosiy fikrni yakunlovchi «uning nutqi ravon bo'ladi» qismi esa bosh gapdir.",
        topic: 'Sintaksis',
        order: 5,
        isPublished: true,
      },
    ],
  },
  {
    id: 'tarix_uzb_1',
    title: "O'zbekiston tarixi: Qadimgi davr va Temuriylar renessansi",
    subject: 'tarix',
    category: "O'zbekiston tarixi",
    level: 'DTM uslubida',
    description:
      "Markaziy Osiyoning qadimgi davlatlari, Buyuk Ipak yo'li va Amir Temur hamda Temuriylar davriga oid namunaviy test.",
    durationMinutes: 15,
    questionCount: 6,
    isSample: true,
    isPublished: true,
    questions: [
      {
        id: 'tu_q1',
        quizId: 'tarix_uzb_1',
        prompt: "Miloddan avvalgi VI–IV asrlarda O'rta Osiyoning katta qismini o'z ichiga olgan qaysi qudratli davlat mavjud bo'lgan?",
        options: ['Ahamoniylar davlati', 'Xorazmshohlar davlati', 'Qoraxoniylar davlati', 'Somoniylar davlati'],
        correctIndex: 0,
        explanation:
          "Miloddan avvalgi VI asrda Kir II boshchiligidagi Ahamoniylar davlati Baqtriya, So'g'diyona va Xorazm hududlarini o'z tarkibiga qo'shib olgan.",
        topic: 'Qadimgi davr',
        order: 1,
        isPublished: true,
      },
      {
        id: 'tu_q2',
        quizId: 'tarix_uzb_1',
        prompt: "Amir Temur qaysi yili Movarounnahr taxtiga o'tirib, markazlashgan davlatga asos soldi?",
        options: ['1336-yil', '1365-yil', '1370-yil', '1395-yil'],
        correctIndex: 2,
        explanation:
          "1370-yil aprel oyida Balx shahrida bo'lib o'tgan qurultoyda Amir Temur Movarounnahrning oliy hukmdori deb eʼlon qilingan.",
        topic: 'Temuriylar davri',
        order: 2,
        isPublished: true,
      },
      {
        id: 'tu_q3',
        quizId: 'tarix_uzb_1',
        prompt: "«Buyuk Ipak yo'li» nomi tarixshunoslikka kim tomonidan va qachon kiritilgan?",
        options: [
          "Ferdinand fon Rixtgofen, 1877-yil",
          "Marko Polo, XIII asr",
          "V.V. Bartold, 1900-yil",
          "Ibn Battuta, XIV asr",
        ],
        correctIndex: 0,
        explanation:
          "«Ipak yo'li» (Seidenstraße) atamasini nemis geografi Ferdinand fon Rixtgofen 1877-yilda ilmiy muomalaga kiritgan.",
        topic: "Buyuk Ipak yo'li",
        order: 3,
        isPublished: true,
      },
      {
        id: 'tu_q4',
        quizId: 'tarix_uzb_1',
        prompt: "Muhammad al-Xorazmiyning qaysi asari «algebra» fanining nomi kelib chiqishiga asos bo'lgan?",
        options: [
          'Ziji al-Xorazmiy',
          'Al-jabr val-muqobala',
          'Kitob surat al-arz',
          'Hind hisobi haqida risola',
        ],
        correctIndex: 1,
        explanation:
          "«Al-kitob al-muxtasar fi hisob al-jabr val-muqobala» asaridagi «al-jabr» so'zi keyinchalik «algebra» atamasiga aylangan.",
        topic: 'Birinchi Renessans',
        order: 4,
        isPublished: true,
      },
      {
        id: 'tu_q5',
        quizId: 'tarix_uzb_1',
        prompt: "Samarqanddagi Registon maydonida joylashgan dastlabki (eng qadimgi) madrasa qaysi?",
        options: [
          'Sherdor madrasasi',
          'Tillakori madrasasi',
          "Ulug'bek madrasasi",
          'Bibixonim madrasasi',
        ],
        correctIndex: 2,
        explanation:
          "Mirzo Ulug'bek madrasasi 1417–1420-yillarda qurilgan bo'lib, Registon ansamblidagi eng qadimgi inshoot hisoblanadi.",
        topic: 'Temuriylar madaniyati',
        order: 5,
        isPublished: true,
      },
      {
        id: 'tu_q6',
        quizId: 'tarix_uzb_1',
        prompt: "O'zbekiston Respublikasining Davlat mustaqilligi qachon eʼlon qilingan?",
        options: [
          '1990-yil 20-iyun',
          '1991-yil 31-avgust',
          '1991-yil 18-noyabr',
          '1992-yil 8-dekabr',
        ],
        correctIndex: 1,
        explanation:
          "1991-yil 31-avgustda Oliy Kengashning navbatdan tashqari sessiyasida O'zbekiston Respublikasining Davlat mustaqilligi eʼlon qilindi.",
        topic: 'Eng yangi tarix',
        order: 6,
        isPublished: true,
      },
    ],
  },
  {
    id: 'tarix_jahon_1',
    title: "Jahon tarixi: Antik dunyo va O'rta asrlar sivilizatsiyasi",
    subject: 'tarix',
    category: 'Jahon tarixi',
    level: 'Mavzular boʻyicha',
    description:
      "Qadimgi Misr, Yunoniston, Rim va Uyg'onish davri bo'yicha bilimni tekshiruvchi namunaviy test.",
    durationMinutes: 12,
    questionCount: 5,
    isSample: true,
    isPublished: true,
    questions: [
      {
        id: 'tj_q1',
        quizId: 'tarix_jahon_1',
        prompt: "Qadimgi Mesopotamiyada mixxat yozuvini birinchi bo'lib kimlar yaratgan?",
        options: ['Shumerlar', 'Finikiyaliklar', 'Xettlar', 'Ossuriyaliklar'],
        correctIndex: 0,
        explanation:
          "Miloddan avvalgi IV ming yillik oxirida Janubiy Mesopotamiyada yashagan shumerlar dastlabki mixxat yozuv tizimini yaratgan.",
        topic: 'Qadimgi Sharq',
        order: 1,
        isPublished: true,
      },
      {
        id: 'tj_q2',
        quizId: 'tarix_jahon_1',
        prompt: "Qadimgi Rim respublikasi davrida oliy qonun chiqaruvchi va davlat boshqaruv organi nima deb atalgan?",
        options: ['Senat', 'Areopag', 'Bule', 'Shtatlar kengashi'],
        correctIndex: 0,
        explanation:
          "Rim respublikasida Senat moliya, tashqi siyosat va harbiy masalalarda hal qiluvchi nufuzga ega bo'lgan.",
        topic: 'Qadimgi Rim',
        order: 2,
        isPublished: true,
      },
      {
        id: 'tj_q3',
        quizId: 'tarix_jahon_1',
        prompt: "Yevropada kitob bosish dastgohini XV asr o'rtalarida kim ixtiro qilgan?",
        options: ['Iogann Gutenberg', 'Leonardo da Vinchi', 'Galileo Galiley', 'Nikolay Kopernik'],
        correctIndex: 0,
        explanation:
          "1440–1450-yillarda nemis ixtirochisi Iogann Gutenberg harakatlanuvchi metall harflar yordamida kitob bosish dastgohini yaratdi.",
        topic: "Uyg'onish davri",
        order: 3,
        isPublished: true,
      },
      {
        id: 'tj_q4',
        quizId: 'tarix_jahon_1',
        prompt: "Buyuk geografik kashfiyotlar davrida ilk bor Yer shari bo'ylab dengiz sayohatini boshlagan ekspeditsiya kimga tegishli?",
        options: ['Fernan Magellan', 'Xristofor Kolumb', 'Vasko da Gama', 'Bartolomeu Diash'],
        correctIndex: 0,
        explanation:
          "1519–1522-yillardagi Fernan Magellan ekspeditsiyasi (Elkano boshchiligida yakunlangan) Yerning sharsimon ekanligini amalda isbotladi.",
        topic: 'Yangi davr boshlanishi',
        order: 4,
        isPublished: true,
      },
      {
        id: 'tj_q5',
        quizId: 'tarix_jahon_1',
        prompt: "1789-yil 14-iyulda Fransiyada qaysi tarixiy voqea yuz bergan?",
        options: [
          'Bastiliya qalʼasining olinishi',
          'Vaterloo jangi',
          'Versal tinchlik shartnomasi',
          'Magna Carta imzolanishi',
        ],
        correctIndex: 0,
        explanation:
          "1789-yil 14-iyulda Parij aholisi tomonidan Bastiliya qalʼasining egallanishi Buyuk Fransiya inqilobining boshlanish ramziga aylangan.",
        topic: 'Yangi davr',
        order: 5,
        isPublished: true,
      },
    ],
  },
  {
    id: 'ingliz_ielts_reading_1',
    title: "IELTS Reading: Academic Passage Practice",
    subject: 'ingliz_tili',
    category: 'IELTS Reading',
    level: 'B2–C1',
    description:
      "Academic matn bilan ishlash, True/False/Not Given va asosiy g'oyani aniqlash bo'yicha namunaviy IELTS Reading mashqi.",
    durationMinutes: 15,
    questionCount: 4,
    isSample: true,
    isPublished: true,
    questions: [
      {
        id: 'ir_q1',
        quizId: 'ingliz_ielts_reading_1',
        passage:
          "Throughout the 11th and 15th centuries, Samarkand stood at the crossroads of Eurasian scholarship. Astronomical observatories and paper mills operated alongside translation houses, allowing scholars from diverse regions to exchange mathematical treatises and medical manuscripts. Historians note that Samarkand rag paper was prized across the Mediterranean for its durability and smooth finish.",
        prompt: "According to the passage, why was Samarkand rag paper valued in the Mediterranean?",
        options: [
          'It was significantly cheaper than parchment.',
          'It offered remarkable durability and a smooth surface.',
          'It was manufactured exclusively by royal astronomers.',
          'It could withstand exposure to sea water.',
        ],
        correctIndex: 1,
        explanation:
          "Matnning oxirgi jumlasida qog'ozning chidamliligi (durability) va silliqligi (smooth finish) uchun qadrlangani aniq ko'rsatilgan.",
        topic: 'IELTS Reading',
        order: 1,
        isPublished: true,
      },
      {
        id: 'ir_q2',
        quizId: 'ingliz_ielts_reading_1',
        passage:
          "Throughout the 11th and 15th centuries, Samarkand stood at the crossroads of Eurasian scholarship. Astronomical observatories and paper mills operated alongside translation houses, allowing scholars from diverse regions to exchange mathematical treatises and medical manuscripts.",
        prompt: "Statement: All scholars in Samarkand came from the same geographic province. (TRUE / FALSE / NOT GIVEN)",
        options: ['TRUE', 'FALSE', 'NOT GIVEN'],
        correctIndex: 1,
        explanation:
          "Matnda «scholars from diverse regions» (turli mintaqalardan kelgan olimlar) deyilgan, demak berilgan fikr matnga zid — FALSE.",
        topic: 'IELTS Reading',
        order: 2,
        isPublished: true,
      },
      {
        id: 'ir_q3',
        quizId: 'ingliz_ielts_reading_1',
        prompt: "Choose the closest synonym to «prized» as used in the passage.",
        options: ['neglected', 'highly valued', 'heavily taxed', 'quickly replaced'],
        correctIndex: 1,
        explanation:
          "«Prized» bu kontekstda «yuqori baholangan / qadrlangan» (highly valued) maʼnosini bildiradi.",
        topic: 'Academic Vocabulary',
        order: 3,
        isPublished: true,
      },
      {
        id: 'ir_q4',
        quizId: 'ingliz_ielts_reading_1',
        prompt: "Complete the sentence with the most accurate academic collocation: «The observatory ___ a decisive role in refining planetary tables.»",
        options: ['made', 'played', 'did', 'created'],
        correctIndex: 1,
        explanation:
          "Ingliz tilida «muhim rol o'ynamoq» birikmasi «play a decisive/crucial role» shaklida qo'llaniladi.",
        topic: 'Collocations',
        order: 4,
        isPublished: true,
      },
    ],
  },
  {
    id: 'ingliz_cefr_test_1',
    title: "CEFR A1–C1 Darajani aniqlash va Grammatika testi",
    subject: 'ingliz_tili',
    category: 'CEFR Daraja testi',
    level: 'A1–C1',
    description:
      "Ingliz tili darajangizni (A2, B1, B2, C1) aniqlashga yordam beruvchi bosqichli grammatika va lug'at testi.",
    durationMinutes: 15,
    questionCount: 6,
    isSample: true,
    isPublished: true,
    questions: [
      {
        id: 'cefr_q1',
        quizId: 'ingliz_cefr_test_1',
        prompt: "A2: «She ___ to Tashkent twice this year.»",
        options: ['has been', 'was going', 'is been', 'have gone'],
        correctIndex: 0,
        explanation:
          "«This year» (hali tugamagan vaqt oralig'i) va «twice» (tajriba) bilan Present Perfect («has been») ishlatiladi.",
        topic: 'CEFR A2',
        order: 1,
        isPublished: true,
      },
      {
        id: 'cefr_q2',
        quizId: 'ingliz_cefr_test_1',
        prompt: "B1: «If I ___ enough time tomorrow, I will review the entire grammar unit.»",
        options: ['had', 'have', 'will have', 'would have'],
        correctIndex: 1,
        explanation:
          "First Conditional (1-tur shart gap): «If + Present Simple, ... will + V1». Shuning uchun «have» to'g'ri.",
        topic: 'CEFR B1',
        order: 2,
        isPublished: true,
      },
      {
        id: 'cefr_q3',
        quizId: 'ingliz_cefr_test_1',
        prompt: "B2: «Hardly ___ the lecture started when the projector turned off.»",
        options: ['had', 'did', 'has', 'was'],
        correctIndex: 0,
        explanation:
          "Inversiya qoidasi: «Hardly + had + subject + V3 ... when + Past Simple».",
        topic: 'CEFR B2',
        order: 3,
        isPublished: true,
      },
      {
        id: 'cefr_q4',
        quizId: 'ingliz_cefr_test_1',
        prompt: "B2: «The committee insisted that every applicant ___ a clear research proposal.»",
        options: ['submits', 'submit', 'submitted', 'to submit'],
        correctIndex: 1,
        explanation:
          "«Insist that + subject + bare infinitive (subjunctive)» qurilmasida feʼl boshlang'ich shaklda («submit») keladi.",
        topic: 'CEFR B2',
        order: 4,
        isPublished: true,
      },
      {
        id: 'cefr_q5',
        quizId: 'ingliz_cefr_test_1',
        prompt: "C1: «Despite initial skepticism, the new curriculum proved ___ in boosting literacy.»",
        options: ['instrumental', 'negligible', 'ambiguous', 'redundant'],
        correctIndex: 0,
        explanation:
          "«Prove instrumental in doing something» — biror natijaga erishishda hal qiluvchi ahamiyatga ega bo'lmoq.",
        topic: 'CEFR C1',
        order: 5,
        isPublished: true,
      },
      {
        id: 'cefr_q6',
        quizId: 'ingliz_cefr_test_1',
        prompt: "C1: «Not only ___ the essay well-structured, but it also demonstrates nuanced reasoning.»",
        options: ['is', 'does', 'was being', 'has'],
        correctIndex: 0,
        explanation:
          "«Not only» gap boshida kelganda yordamchi feʼl egadan oldinga chiqadi; «well-structured» sifat bo'lgani uchun «is» ishlatiladi.",
        topic: 'CEFR C1',
        order: 6,
        isPublished: true,
      },
    ],
  },
  ...EXPANDED_SUBJECT_QUIZZES,
  ...SAT_QUIZZES,
  ...ONA_TILI_EXTRA_QUIZZES,
  ...TARIX_EXTRA_QUIZZES,
  ...INGLIZ_EXTRA_QUIZZES,
  ...SAT_EXTRA_QUIZZES,
];

export const INITIAL_BOOKS: HistoryBookItem[] = [
  {
    id: 'nova_ozbekiston_tarixi_7_11',
    title: "Oʻzbekiston tarixi: Qadimgi davrdan hozirgi zamongacha",
    author: 'NOVA Qoʻshimcha oʻquv qoʻllanma',
    gradeOrLevel: '7–11-sinflar uchun',
    category: "Oʻzbekiston tarixi",
    description:
      "7–11-sinflar uchun mavzular, muhim tarixiy sanalar jadvali, tarixiy tushunchalar, bilimni tekshirish savollari va manba bilan ishlash qoidalarini jamlagan rasmiy qoʻllanma.",
    coverUrl: BOOK_UZ_COVER_URL,
    pdfUrl: '/assets/aistudio/NOVA_Ozbekiston_tarixi_7-11_sinflar_94ef4de9.pdf',
    pagesCount: 8,
    isPublished: true,
    sampleChapters: [
      {
        title: "7-sinf | Qadimgi davr va ilk oʻrta asrlar",
        content:
          "Qadimgi Oʻrta Osiyo (Amudaryo, Sirdaryo, Zarafshon vohalari, Sopollitepa, Jarqoʻton), Baqtriya, Soʻgʻdiyona va Xorazm davlatlari, milodiy I–III asrlarda Kushonlar davlati yuksalishi hamda V–VIII asrlardagi Turk xoqonligi va ilk oʻrta asrlar jarayonlari yoritilgan.",
      },
      {
        title: "8-sinf | Rivojlangan oʻrta asrlar",
        content:
          "IX–X asrlarda Somoniylar davlati va Ismoil Somoniy islohotlari, Qoraxoniylar, Gʻaznaviylar va Saljuqiylar, Anushteginlar sulolasi (Xorazmshohlar), XIII asr Moʻgʻullar istilosi hamda Amir Temur va Temuriylar davri ilm-fan va meʼmorchilik yuksalishi bayon etilgan.",
      },
      {
        title: "9-sinf | Xonliklar va yangi davr",
        content:
          "XVI asr Shayboniylar va Ashtarxoniylar davri, XVIII–XIX asrlarda Buxoro amirligi, Xiva va Qoʻqon xonliklari, 1865–1876-yillardagi Rossiya imperiyasi istilosi hamda Jadidchilik harakati (Behbudiy, Avloniy, Munavvarqori) yoritilgan.",
      },
      {
        title: "10–11-sinf | XX asr va Mustaqil Oʻzbekiston",
        content:
          "1917-yilgi voqealar va Turkiston Muxtoriyati, Sovet hokimiyati davri (1924-yil Oʻzbekiston SSR), Ikkinchi jahon urushi (1941–1945), 1991-yil 31-avgust Mustaqillik eʼlon qilinishi, 1992-yil 2-mart BMTga aʼzolik, 8-dekabr Konstitutsiya hamda davlat qurilishi va zamonaviy islohotlar jamlangan.",
      },
      {
        title: "Muhim sanalar va bilimni tekshirish savollari",
        content:
          "Qoʻllanma oxirida Mil. avv. I ming yillikdan 1992-yilgacha boʻlgan 13 ta asosiy sana jadvali, 10 ta takrorlash savoli, bir sahifalik kichik loyiha topshirigʻi va manba bilan ishlash qoidalari berilgan.",
      },
    ],
  },
  {
    id: 'nova_jahon_tarixi_7_11',
    title: "Jahon tarixi: Qadimgi va oʻrta asrlardan zamonaviy dunyogacha",
    author: 'NOVA Qoʻshimcha oʻquv qoʻllanma',
    gradeOrLevel: '7–11-sinflar uchun',
    category: 'Jahon tarixi',
    description:
      "7–11-sinflar uchun Oʻrta asrlardan XXI asr muammolarigacha boʻlgan asosiy mavzular, muhim tarixiy sanalar jadvali va bilimni tekshirish savollarini oʻz ichiga olgan qoʻllanma.",
    coverUrl: BOOK_WORLD_COVER_URL,
    pdfUrl: '/assets/aistudio/NOVA_Jahon_tarixi_7-11_sinflar_2fcd1469.pdf',
    pagesCount: 7,
    isPublished: true,
    sampleChapters: [
      {
        title: "7-sinf | Oʻrta asrlar tarixi",
        content:
          "476-yilda Gʻarbiy Rim imperiyasining qulashi va Vizantiya, VII asrda Islom sivilizatsiyasining vujudga kelishi (Bagʻdod, Damashq, Qohira markazlari), Xitoy, Hindiston, Yaponiya hamda Yevropa qirolliklari va XIII asr Moʻgʻullar imperiyasi yoritilgan.",
      },
      {
        title: "8-sinf | Yangi davrning boshlanishi",
        content:
          "XIV–XVI asrlarda Yevropada Uygʻonish davri (Leonardo da Vinchi, Mikelanjelo, Rafael), XV–XVI asrlardagi Buyuk geografik kashfiyotlar, Martin Lyuter boshlagan Reformatsiya hamda Fransiya, Angliya va Ispaniyada markazlashgan monarxiyalar tahlil qilingan.",
      },
      {
        title: "9-sinf | Sanoat va inqiloblar davri",
        content:
          "XVI–XVII asr Ilmiy inqilobi (Kopernik, Galiley, Nyuton), XVIII asrda Buyuk Britaniyada Sanoat inqilobi, 1776-yil AQSH Mustaqillik deklaratsiyasi, 1789-yil Fransiya inqilobi hamda XIX asrda Germaniya va Italiyaning birlashishi yoritilgan.",
      },
      {
        title: "10–11-sinf | XX asr va Zamonaviy dunyo",
        content:
          "1914–1918 Birinchi jahon urushi, 1917-yil Rossiya inqiloblari, 1929-yil Buyuk depressiya, 1939–1945 Ikkinchi jahon urushi va 1945-yil BMT tuzilishi, Sovuq urush, dekolonizatsiya, globallashuv va XXI asr global muammolari bayon etilgan.",
      },
      {
        title: "Muhim sanalar va bilimni tekshirish savollari",
        content:
          "476-yildan XX asr ikkinchi yarmigacha boʻlgan 13 ta asosiy jahon tarixi sanasi jadvali, 10 ta takrorlash savoli, tarixiy izlanish loyihasi va manba bilan ishlash qoidalarini oʻz ichiga oladi.",
      },
    ],
  },
  {
    id: 'book_uzb_tarixi_at',
    title: "Oʻzbekiston Tarixi: Qadimgi Davrdan Temuriylargacha",
    author: 'Prof. A. Sagdullayev va NOVA tahririyati',
    gradeOrLevel: '7–10-sinf / Abituriyent',
    category: "Oʻzbekiston tarixi",
    description:
      "Markaziy Osiyo tamadduni, Buyuk Ipak yoʻli shaharlari, Birinchi Renessans allomalari hamda Amir Temur va Temuriylar davrini qamrab oluvchi oʻquv qoʻllanma.",
    coverUrl: BOOK_UZ_COVER_URL,
    pdfUrl: '/books/ozbekiston_tarixi_qadimgidan_temuriylargacha.pdf',
    pagesCount: 8,
    isPublished: true,
    sampleChapters: [
      {
        title: "1-bob. Qadimgi Baqtriya, Soʻgʻdiyona va Xorazm",
        content:
          "Miloddan avvalgi I ming yillik boshlarida Oʻrta Osiyo hududida sugʻorma dehqonchilik va hunarmandchilik rivojlanishi natijasida dastlabki davlat uyushmalari shakllandi. Maroqanda (Samarqand), Baqtra va Koʻzaliqir kabi shaharlar mintaqaviy savdo va madaniyat markazlariga aylandi.",
      },
      {
        title: "2-bob. Buyuk Ipak yoʻli va Ilk Renessans",
        content:
          "IX–XII asrlarda Xorazm, Buxoro va Samarqand ilm-fan markazlariga aylandi. Muhammad al-Xorazmiy algebra asoslarini yaratdi, Abu Rayhon Beruniy Yer radiusini hayratlanarli aniqlikda hisoblab chiqdi, Abu Ali ibn Sino esa «Tib qonunlari» asarini yozdi.",
      },
      {
        title: "3-bob. Amir Temur va Temuriylar Renessansi",
        content:
          "1370-yilda markazlashgan davlat barpo etilgach, meʼmorchilik, adabiyot va aniq fanlar misli koʻrilmagan darajada taraqqiy etdi. Mirzo Ulugʻbek rasadxonasi va Alisher Navoiy ijodi jahon sivilizatsiyasi xazinasidan munosib oʻrin egalladi.",
      },
    ],
  },
  {
    id: 'book_jahon_tarixi_1',
    title: "Jahon Tarixi va Sivilizatsiyalar Xronologiyasi",
    author: 'Dr. M. Karimov va NOVA tahririyati',
    gradeOrLevel: '9–11-sinf / Abituriyent',
    category: 'Jahon tarixi',
    description:
      "Qadimgi Sharq, Antik Yunon-Rim, Oʻrta asrlar va Yangi davrning eng muhim sanalari, kashfiyotlari va siyosiy jarayonlari jamlanmasi.",
    coverUrl: BOOK_WORLD_COVER_URL,
    pdfUrl: '/books/jahon_tarixi_sivilizatsiyalar_xronologiyasi.pdf',
    pagesCount: 7,
    isPublished: true,
    sampleChapters: [
      {
        title: '1-bob. Qadimgi Misr va Mesopotamiya',
        content:
          "Nil hamda Dajla-Frot daryolari vodiylarida ilk yozuv tizimlari (iyeroglif va mixxat), qonunlar majmuasi (Xammurapi qonunlari) hamda monumental meʼmorchilik yodgorliklari vujudga keldi.",
      },
      {
        title: "2-bob. Uygʻonish va Ilmiy Inqilob",
        content:
          "XV–XVII asrlarda Yevropada gumanizm gʻoyalari yoyilib, Kopernik, Galiley va Nyuton kashfiyotlari zamonaviy tabiatshunoslikka poydevor qoʻydi.",
      },
    ],
  },
  {
    id: 'book_xonliklar_jadid',
    title: "Oʻzbekiston Tarixi: Xonliklar Davri va Jadidchilik Harakati",
    author: 'Dots. D. Rahimov va NOVA tahririyati',
    gradeOrLevel: '8–9-sinf / Abituriyent',
    category: "Oʻzbekiston tarixi",
    description:
      "XVI–XX asr boshlaridagi Shayboniylar, Ashtarxoniylar, Buxoro, Xiva va Qoʻqon xonliklari tarixi hamda Turkiston jadidchilik harakati qoʻllanmasi.",
    coverUrl: BOOK_UZ_COVER_URL,
    pdfUrl: '/books/ozbekiston_xonliklar_va_jadidchilik.pdf',
    pagesCount: 6,
    isPublished: true,
    sampleChapters: [
      {
        title: '1-bob. Shayboniylar va Ashtarxoniylar davri',
        content:
          "XVI asrda Shayboniylar davlati markazlashuvi, XVII asrda esa Buxoro va Samarqandda Sherdor hamda Tillakori madrasalarining bunyod etilishi yoritilgan.",
      },
      {
        title: '2-bob. Jadidchilik va milliy uygʻonish',
        content:
          "Mahmudxoʻja Behbudiy, Munavvar qori, Abdurauf Fitrat va Abdulla Avloniy boshchiligidagi yangi usul maktablari hamda milliy matbuot tarixi bayon etiladi.",
      },
    ],
  },
  {
    id: 'book_mustaqillik_davri',
    title: "Oʻzbekiston Mustaqillik Davri va Yangi Taraqqiyot Bosqichi",
    author: 'Prof. Q. Rajabov va NOVA tahririyati',
    gradeOrLevel: '10–11-sinf / Abituriyent',
    category: "Oʻzbekiston tarixi",
    description:
      "1991-yil Davlat mustaqilligi, Konstitutsiya, davlat ramzlari, milliy valyuta hamda Yangi Oʻzbekiston islohotlari boʻyicha tizimli oʻquv qoʻllanma.",
    coverUrl: BOOK_WORLD_COVER_URL,
    pdfUrl: '/books/ozbekiston_mustaqillik_davri_va_konstitutsiya.pdf',
    pagesCount: 5,
    isPublished: true,
    sampleChapters: [
      {
        title: '1-bob. Mustaqillikning eʼlon qilinishi va davlat ramzlari',
        content:
          "1991-yil 31-avgustdagi tarixiy qaror, Davlat bayrogʻi, gerbi, madhiyasi va 1992-yil 8-dekabrda Konstitutsiyaning qabul qilinishi yoritilgan.",
      },
      {
        title: '2-bob. Xalqaro hamkorlik va zamonaviy islohotlar',
        content:
          "Oʻzbekistonning BMTga aʼzo boʻlishi, milliy valyuta joriy etilishi hamda 2023-yilgi yangilangan Konstitutsiya va taʼlim islohotlari tahlil qilingan.",
      },
    ],
  },
];

export const INITIAL_HISTORY_FACTS: HistoryFactItem[] = [
  {
    id: 'fact_amir_temur',
    kind: 'shaxs',
    title: 'Amir Temur (Sohibqiron)',
    period: '1336–1405',
    summary:
      "Markazlashgan Temuriylar saltanati asoschisi, davlat arbobi va sarkarda. «Kuch — adolatdadir» tamoyili asosida boshqaruv tizimini yo'lga qo'ygan, Samarqandni ilm-fan va meʼmorchilik markaziga aylantirgan.",
    region: 'Movarounnahr',
    isPublished: true,
  },
  {
    id: 'fact_ulugbek',
    kind: 'shaxs',
    title: "Mirzo Ulug'bek",
    period: '1394–1449',
    summary:
      "Buyuk astronom, matematik va davlat arbobi. Samarqandda rasadxona hamda madrasalar barpo etib, 1018 ta yulduz koordinatalarini o'z ichiga olgan «Ziji jadidi Ko'ragoniy» asarini yaratgan.",
    region: 'Samarqand',
    isPublished: true,
  },
  {
    id: 'fact_1370',
    kind: 'sana',
    title: '1370-yil — Markazlashgan Temuriylar davlati tashkil topishi',
    period: '1370-yil aprel',
    summary:
      "Balx qurultoyida Amir Temurning Movarounnahr amiri deb eʼlon qilinishi va mamlakatda tarqoqlikka barham berilishi.",
    region: 'Movarounnahr',
    isPublished: true,
  },
  {
    id: 'fact_1991',
    kind: 'sana',
    title: "1991-yil 31-avgust — O'zbekiston Davlat mustaqilligi",
    period: '1991-yil',
    summary:
      "O'zbekiston Respublikasining davlat mustaqilligi eʼlon qilingan va suveren taraqqiyot bosqichi boshlangan tarixiy sana.",
    region: "O'zbekiston",
    isPublished: true,
  },
  {
    id: 'fact_renessans',
    kind: 'voqea',
    title: 'Markaziy Osiyoda Birinchi Renessans',
    period: 'IX–XII asrlar',
    summary:
      "Al-Xorazmiy, Beruniy, Ibn Sino, Al-Farg'oniy, Imom Buxoriy kabi allomalarning jahon ilm-fani va madaniyatiga qo'shgan ulkan hissasi davri.",
    region: 'Markaziy Osiyo',
    isPublished: true,
  },
];

export const INITIAL_GAMES: HtmlGameItem[] = [
  {
    id: 'game_playzone',
    title: "PLAYZONE — 20 ta Oʻyin Markazi",
    description:
      "Penalti Champions 3D, Neon Weaver, Shahar haydovchisi, Samarqand Yuguruvchisi, Kosmik Mudofaa, 2048, Tetris, Xotira kartalari, Ilon va yana 11 ta HTML5 oʻyin bitta markazda.",
    category: '3D, Arkada va Mantiq (20 oʻyin)',
    coverUrl: GAME_COVER_URL,
    entryUrl: '/assets/aistudio/playzone_fc465736.html',
    playsCount: 385,
    isPublished: true,
  },
  {
    id: 'game_tarixiy_juftliklar',
    title: 'Tarixiy Juftliklar (Xotira oʻyini)',
    description:
      "Buyuk allomalar, tarixiy shaxslar va ularning kashfiyotlari hamda sanalarini tezda moslashtiruvchi interaktiv HTML5 o'yin.",
    category: 'Mantiq va Xotira',
    coverUrl: GAME_COVER_URL,
    entryUrl: '/play-game/nova_bilim_xotira/index.html',
    playsCount: 142,
    isPublished: true,
  },
];

export const IELTS_WRITING_PROMPTS = [
  {
    id: 'w1',
    title: 'Task 2: Digital Education vs Traditional Classrooms',
    prompt:
      'Some people believe that online learning platforms will eventually replace traditional schools, while others argue face-to-face instruction remains irreplaceable. Discuss both views and give your own opinion.',
  },
  {
    id: 'w2',
    title: 'Task 2: Preserving Historical Heritage',
    prompt:
      'In rapidly growing cities, governments often face a choice between preserving historic monuments and building modern infrastructure. To what extent do you agree that historical sites should always be prioritized?',
  },
];

export const VOCABULARY_CARDS = [
  { word: 'Resilient', uz: 'Chidamli, moslashuvchan', level: 'B2', example: 'Samarkand paper was remarkably resilient.' },
  { word: 'Ubiquitous', uz: 'Hamma joyda uchraydigan', level: 'C1', example: 'Digital tools have become ubiquitous in modern education.' },
  { word: 'Substantiate', uz: 'Dalillar bilan asoslamoq', level: 'C1', example: 'Please substantiate your argument with historical facts.' },
  { word: 'Coherent', uz: 'Izchil, mantiqan bogʻlangan', level: 'B2', example: 'A coherent essay flows smoothly between paragraphs.' },
  { word: 'Culminate', uz: 'Choʻqqisiga yetmoq, yakunlanmoq', level: 'C1', example: 'Years of research culminated in a groundbreaking discovery.' },
  { word: 'Pragmatic', uz: 'Amaliy, realistik', level: 'B2', example: 'She took a pragmatic approach to exam preparation.' },
  { word: 'Ambiguous', uz: 'Ikki maʼnoli, noaniq', level: 'C1', example: 'The wording of the clause was intentionally ambiguous.' },
  { word: 'Mitigate', uz: 'Yumshatmoq, kamaytirmoq', level: 'C1', example: 'Urban parks help mitigate the summer heat island effect.' },
  { word: 'Ephemeral', uz: 'Oʻtkinchi, qisqa muddatli', level: 'C1', example: 'Fame in social media can be surprisingly ephemeral.' },
  { word: 'Corroborate', uz: 'Tasdiqlamoq, dalil bilan qoʻllab-quvvatlamoq', level: 'C1', example: 'Archival letters corroborate the historian’s theory.' },
];

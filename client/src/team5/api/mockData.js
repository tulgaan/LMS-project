export const MOCK_QUESTION_TYPES = [
  { id: 1, name: "Сонгох асуулт",           priority: 1 },
  { id: 2, name: "Үнэн/Худал асуулт",       priority: 2 },
  { id: 3, name: "Нөхөх асуулт",            priority: 3 },
  { id: 4, name: "Харгалзуулах асуулт",     priority: 4 },
  { id: 5, name: "Бичих асуулт",            priority: 5 },
];

export const MOCK_QUESTION_LEVELS = [
  { id: 1, name: "Сэргээн санах",      priority: 1 },
  { id: 2, name: "Ойлгон хэрэглэх",   priority: 2 },
  { id: 3, name: "Асуудал шийдвэрлэх",priority: 3 },
];

export const MOCK_COURSES = [
  {
    id: 1,
    name: "Компьютерийн сүлжээ",
    image: "https://miro.medium.com/1*Ol-yNPJzAYh7Kyh-Xubwxg.jpeg?w=400&q=80",
  },
  {
    id: 2,
    name: "Дискрет бүтэц",
    image: "https://onlinelearning.telkomuniversity.ac.id/pluginfile.php/918365/course/section/6313/DM-Background.png?w=400&q=80",
  },
  {
    id: 3,
    name: "Веб зохиомж",
    image: "https://www.ntc.edu/sites/default/files/styles/16_9_1600x900/public/2021-06/web-design-header.jpg?itok=KPytPu7S?w=400&q=80",
  },
  {
    id: 4,
    name: "Өгөгдлийн сангийн систем",
    image: "https://www.atulhost.com/wp-content/uploads/2024/01/database.jpg?w=400&q=80",
  },
  {
    id: 5,
    name: "Өгөгдлийн бүтэц ба алгоритм",
    image: "https://www.appacademy.io/wp-content/uploads/2024/03/65788300e4727694b6898722_top-algorithms-and-data-structures-you-really-need-to-know-blog-hero-image.webp?w=400&q=80",
  },
  {
    id: 6,
    name: "Өгөгдлийн сангийн удирдлага",
    image: "https://miro.medium.com/1*szBsfY6lp8A0jb1zOvJ0mw.jpeg?w=400&q=80",
  },
];
// Багш бүрийн харах хичээлүүд (email → course id-ууд)
export const TEACHER_COURSES = {
  "schoolteacher@must.edu.mn": [4, 6], // Өгөгдлийн сангийн систем, Өгөгдлийн сангийн удирдлага
};

export const MOCK_LESSONS = {
  1: [
    { id: 11, name: "OSI загварын давхаргууд",   course_id: 1 },
    { id: 12, name: "TCP/IP протокол",            course_id: 1 },
    { id: 13, name: "IP хаяглалт ба subnet",     course_id: 1 },
  ],
  2: [
    { id: 21, name: "Граф онол",                  course_id: 2 },
    { id: 22, name: "Модны бүтэц",               course_id: 2 },
  ],
  3: [
    { id: 31, name: "HTML үндсэн ойлголт",        course_id: 3 },
    { id: 32, name: "CSS загварчлал",             course_id: 3 },
    { id: 33, name: "JavaScript суурь",           course_id: 3 },
  ],
  4: [
    { id: 41, name: "ER загвар",                  course_id: 4 },
    { id: 42, name: "SQL хэл",                    course_id: 4 },
    { id: 43, name: "Нормалчлал",                course_id: 4 },
  ],
  5: [
    { id: 51, name: "Массив ба холбоос жагсаалт", course_id: 5 },
    { id: 52, name: "Стек ба дараалал",           course_id: 5 },
    { id: 53, name: "Мод ба граф",               course_id: 5 },
  ],
  6: [
    { id: 61, name: "Транзакцийн удирдлага",      course_id: 6 },
    { id: 62, name: "Индекс ба query оновчлол",  course_id: 6 },
  ],
};

// Асуулт объект тодорхойлох 
const T = (id) => MOCK_QUESTION_TYPES.find((t) => t.id === id);
const L = (id) => MOCK_QUESTION_LEVELS.find((l) => l.id === id);
const lesson = (cid, lid) => MOCK_LESSONS[cid]?.find((l) => l.id === lid);

export const MOCK_QUESTIONS = {
  // Хичээл 1: Компьютерийн сүлжээ
  1: [
    {
      id: 101, course_id: 1, lesson_id: 11, type_id: 1, level_id: 1,
      type: T(1), level: L(1), lesson: lesson(1,11),
      question: "OSI загварт хэдэн давхарга байдаг вэ?",
      option: ["5", "6", "7", "8"],
      answer: ["7"],
      children: [],
    },
    {
      id: 102, course_id: 1, lesson_id: 11, type_id: 2, level_id: 1,
      type: T(2), level: L(1), lesson: lesson(1,11),
      question: "Физик давхарга нь OSI загварын хамгийн доод давхарга юм.",
      option: ["Үнэн", "Худал"],
      answer: ["Үнэн"],
      children: [],
    },
    {
      id: 103, course_id: 1, lesson_id: 12, type_id: 1, level_id: 2,
      type: T(1), level: L(2), lesson: lesson(1,12),
      question: "TCP/IP загварт аль давхарга нь найдвартай дамжуулалтыг хангадаг вэ?",
      option: ["Сүлжээний давхарга", "Тээврийн давхарга", "Хэрэглээний давхарга", "Холбооны давхарга"],
      answer: ["Тээврийн давхарга"],
      children: [],
    },
    {
      id: 104, course_id: 1, lesson_id: 13, type_id: 3, level_id: 2,
      type: T(3), level: L(2), lesson: lesson(1,13),
      question: "IPv4 хаяг нь _______ битээс бүрдэнэ.",
      option: [],
      answer: ["32"],
      children: [],
    },
    {
      id: 105, course_id: 1, lesson_id: 12, type_id: 1, level_id: 3,
      type: T(1), level: L(3), lesson: lesson(1,12),
      question: "Дараах протоколуудаас аль нь холболтод тулгуурласан (connection-oriented) протокол вэ?",
      option: ["UDP", "TCP", "IP", "ICMP"],
      answer: ["TCP"],
      children: [],
    },
    {
      id: 106, course_id: 1, lesson_id: 13, type_id: 4, level_id: 2,
      type: T(4), level: L(2), lesson: lesson(1,13),
      question: "Дараах протоколуудыг тэдгээрийн давхарга дугаартай харгалзуул.",
      option: ["HTTP", "TCP", "IP", "Ethernet"],
      answer: ["Хэрэглээний давхарга", "Тээврийн давхарга", "Сүлжээний давхарга", "Холбооны давхарга"],
      children: [],
    },
  ],

  // Хичээл 2: Дискрет бүтэц
  2: [
    {
      id: 201, course_id: 2, lesson_id: 21, type_id: 1, level_id: 1,
      type: T(1), level: L(1), lesson: lesson(2,21),
      question: "Чиглэлтэй граф (directed graph)-ийн ирмэгийг юу гэж нэрлэдэг вэ?",
      option: ["Ирмэг", "Нум", "Зам", "Холбоос"],
      answer: ["Нум"],
      children: [],
    },
    {
      id: 202, course_id: 2, lesson_id: 22, type_id: 2, level_id: 1,
      type: T(2), level: L(1), lesson: lesson(2,22),
      question: "Бүрэн хоёртын мод (full binary tree)-д зангилаа бүр 0 эсвэл 2 хүүтэй байна.",
      option: ["Үнэн", "Худал"],
      answer: ["Үнэн"],
      children: [],
    },
    {
      id: 203, course_id: 2, lesson_id: 21, type_id: 1, level_id: 2,
      type: T(1), level: L(2), lesson: lesson(2,21),
      question: "n оройтой бүрэн граф (complete graph) K_n-д хэдэн ирмэг байдаг вэ?",
      option: ["n(n-1)", "n(n-1)/2", "n²", "2n"],
      answer: ["n(n-1)/2"],
      children: [],
    },
    {
      id: 204, course_id: 2, lesson_id: 22, type_id: 3, level_id: 2,
      type: T(3), level: L(2), lesson: lesson(2,22),
      question: "Хоёртын хайлтын мод (BST)-д зүүн хүүхэд нь эцгийнхээ утгаас _______ байна.",
      option: [],
      answer: ["бага"],
      children: [],
    },
  ],

  // Хичээл 3: Веб зохиомж 
  3: [
    {
      id: 301, course_id: 3, lesson_id: 31, type_id: 2, level_id: 1,
      type: T(2), level: L(1), lesson: lesson(3,31),
      question: "HTML (HyperText Markup Language) нь вэб хуудасны логик үйлдэл, тооцоолол болон динамик өөрчлөлтийг хариуцдаг программчлалын хэл юм.",
      option: ["Үнэн", "Худал"],
      answer: ["Худал"],
      children: [],
    },
    {
      id: 302, course_id: 3, lesson_id: 31, type_id: 1, level_id: 1,
      type: T(1), level: L(1), lesson: lesson(3,31),
      question: 'CSS-ийн "External Style Sheet"-ийг холбохын тулд HTML-ийн аль хэсэгт <link> таг байрлуулах вэ?',
      option: ["<body> хэсгийн хамгийн төгсгөлд", "<head> хэсэг дотор", "<footer> хэсэгт", "<html> таг-ын гадна талд"],
      answer: ["<head> хэсэг дотор"],
      children: [],
    },
    {
      id: 303, course_id: 3, lesson_id: 32, type_id: 1, level_id: 2,
      type: T(1), level: L(2), lesson: lesson(3,32),
      question: "Responsive Web Design-д CSS-ийн ямар технологийг өргөн ашигладаг вэ?",
      option: ["JavaScript Loops", "HTML Tables", "Media Queries", "SQL Queries"],
      answer: ["Media Queries"],
      children: [],
    },
    {
      id: 304, course_id: 3, lesson_id: 33, type_id: 1, level_id: 2,
      type: T(1), level: L(2), lesson: lesson(3,33),
      question: "JavaScript-д массивын элементийн тоог авахад ямар property ашиглах вэ?",
      option: [".size", ".count", ".length", ".total"],
      answer: [".length"],
      children: [],
    },
    {
      id: 305, course_id: 3, lesson_id: 31, type_id: 4, level_id: 2,
      type: T(4), level: L(2), lesson: lesson(3,31),
      question: "Дараах HTML таглуудыг тэдгээрийн зориулалттай харгалзуул.",
      option: ["<h1>", "<p>", "<a>", "<img>"],
      answer: ["Гарчиг", "Параграф", "Холбоос", "Зураг"],
      children: [],
    },
    {
      id: 306, course_id: 3, lesson_id: 32, type_id: 3, level_id: 1,
      type: T(3), level: L(1), lesson: lesson(3,32),
      question: "CSS box model-д margin нь _______ -ийн гадна талд байрладаг.",
      option: [],
      answer: ["border"],
      children: [],
    },
    {
      id: 307, course_id: 3, lesson_id: 33, type_id: 1, level_id: 3,
      type: T(1), level: L(3), lesson: lesson(3,33),
      question: "JavaScript-д асинхрон үйлдлийг гүйцэтгэхэд аль аргыг ашигладаг вэ?",
      option: ["for loop", "async/await", "if/else", "switch"],
      answer: ["async/await"],
      children: [],
    },
  ],

  // Хичээл 4: Өгөгдлийн сангийн систем 
  4: [
    {
      id: 401, course_id: 4, lesson_id: 41, type_id: 1, level_id: 1,
      type: T(1), level: L(1), lesson: lesson(4,41),
      question: "ER загварт аль тэмдэглэгээ нь харилцааг (relationship) илэрхийлдэг вэ?",
      option: ["Тэгш өнцөгт", "Ромб", "Зууван", "Шулуун"],
      answer: ["Ромб"],
      children: [],
    },
    {
      id: 402, course_id: 4, lesson_id: 42, type_id: 1, level_id: 1,
      type: T(1), level: L(1), lesson: lesson(4,42),
      question: "SQL-д өгөгдөл харахад ямар командыг ашиглах вэ?",
      option: ["INSERT", "UPDATE", "SELECT", "DELETE"],
      answer: ["SELECT"],
      children: [],
    },
    {
      id: 403, course_id: 4, lesson_id: 42, type_id: 2, level_id: 1,
      type: T(2), level: L(1), lesson: lesson(4,42),
      question: "DBMS нь зөвхөн өгөгдөл хадгалах үүрэгтэй бөгөөд хамгаалалт, хандалтын хяналт хийдэггүй.",
      option: ["Үнэн", "Худал"],
      answer: ["Худал"],
      children: [],
    },
    {
      id: 404, course_id: 4, lesson_id: 43, type_id: 3, level_id: 2,
      type: T(3), level: L(2), lesson: lesson(4,43),
      question: "Бодит ертөнцийн объект болон тэдгээрийн холбоог дүрслэх загварыг _______ загвар гэнэ.",
      option: [],
      answer: ["ER"],
      children: [],
    },
    {
      id: 405, course_id: 4, lesson_id: 42, type_id: 1, level_id: 2,
      type: T(1), level: L(2), lesson: lesson(4,42),
      question: "SQL асуулгын гүйцэтгэх логик дараалал аль нь зөв вэ?",
      option: ["SELECT → WHERE → FROM", "WHERE → FROM → SELECT", "FROM → SELECT → WHERE", "FROM → WHERE → SELECT"],
      answer: ["FROM → WHERE → SELECT"],
      children: [],
    },
    {
      id: 406, course_id: 4, lesson_id: 43, type_id: 2, level_id: 3,
      type: T(2), level: L(3), lesson: lesson(4,43),
      question: "Durability шинж чанар нь COMMIT хийсний дараа систем унтарсан ч өгөгдөл хадгалагдсан хэвээр байхыг баталгаажуулдаг.",
      option: ["Үнэн", "Худал"],
      answer: ["Үнэн"],
      children: [],
    },
    {
      id: 407, course_id: 4, lesson_id: 42, type_id: 4, level_id: 2,
      type: T(4), level: L(2), lesson: lesson(4,42),
      question: "Дараах SQL командуудыг тэдгээрийн үүрэгтэй харгалзуул.",
      option: ["SELECT", "INSERT", "UPDATE", "DELETE"],
      answer: ["Өгөгдөл харах", "Өгөгдөл нэмэх", "Өгөгдөл засах", "Өгөгдөл устгах"],
      children: [],
    },
  ],

  // Хичээл 5: Өгөгдлийн бүтэц 
  5: [
    {
      id: 501, course_id: 5, lesson_id: 51, type_id: 1, level_id: 1,
      type: T(1), level: L(1), lesson: lesson(5,51),
      question: "Стек (Stack) өгөгдлийн бүтэц ямар зарчмаар ажилладаг вэ?",
      option: ["FIFO", "LIFO", "Random", "Priority"],
      answer: ["LIFO"],
      children: [],
    },
    {
      id: 502, course_id: 5, lesson_id: 52, type_id: 1, level_id: 1,
      type: T(1), level: L(1), lesson: lesson(5,52),
      question: "Дараалал (Queue) өгөгдлийн бүтэц ямар зарчмаар ажилладаг вэ?",
      option: ["FIFO", "LIFO", "Random", "Priority"],
      answer: ["FIFO"],
      children: [],
    },
    {
      id: 503, course_id: 5, lesson_id: 53, type_id: 2, level_id: 2,
      type: T(2), level: L(2), lesson: lesson(5,53),
      question: "Хоёртын хайлтын мод (BST)-д хайлтын хамгийн муу тохиолдолын цаг хугацааны нарийн төвөгтэй байдал O(n) юм.",
      option: ["Үнэн", "Худал"],
      answer: ["Үнэн"],
      children: [],
    },
    {
      id: 504, course_id: 5, lesson_id: 51, type_id: 3, level_id: 1,
      type: T(3), level: L(1), lesson: lesson(5,51),
      question: "Массивын индекс _______ -ээс эхэлдэг.",
      option: [],
      answer: ["0"],
      children: [],
    },
    {
      id: 505, course_id: 5, lesson_id: 53, type_id: 1, level_id: 3,
      type: T(1), level: L(3), lesson: lesson(5,53),
      question: "Breadth-First Search (BFS) алгоритмд ямар өгөгдлийн бүтцийг ашигладаг вэ?",
      option: ["Стек", "Дараалал", "Мод", "Граф"],
      answer: ["Дараалал"],
      children: [],
    },
  ],

  // Хичээл 6: Өгөгдлийн сангийн удирдлага 
  6: [
    {
      id: 601, course_id: 6, lesson_id: 61, type_id: 1, level_id: 1,
      type: T(1), level: L(1), lesson: lesson(6,61),
      question: "ACID-д 'A' үсэг юуг илэрхийлдэг вэ?",
      option: ["Access", "Atomicity", "Authentication", "Authorization"],
      answer: ["Atomicity"],
      children: [],
    },
    {
      id: 602, course_id: 6, lesson_id: 61, type_id: 2, level_id: 2,
      type: T(2), level: L(2), lesson: lesson(6,61),
      question: "Транзакци ROLLBACK хийгдэхэд өгөгдөл өмнөх байдалдаа эргэнэ.",
      option: ["Үнэн", "Худал"],
      answer: ["Үнэн"],
      children: [],
    },
    {
      id: 603, course_id: 6, lesson_id: 62, type_id: 1, level_id: 2,
      type: T(1), level: L(2), lesson: lesson(6,62),
      question: "Индекс (Index) ашиглахын давуу тал юу вэ?",
      option: ["Хадгалах зай хэмнэнэ", "Хайлтын хурдыг нэмэгдүүлнэ", "Өгөгдөл шифрлэнэ", "Транзакци хурдасгана"],
      answer: ["Хайлтын хурдыг нэмэгдүүлнэ"],
      children: [],
    },
    {
      id: 604, course_id: 6, lesson_id: 62, type_id: 4, level_id: 2,
      type: T(4), level: L(2), lesson: lesson(6,62),
      question: "Дараах ACID шинж чанаруудыг тайлбартай нь харгалзуул.",
      option: ["Atomicity", "Consistency", "Isolation", "Durability"],
      answer: ["Бүгд эсвэл юу ч биш", "Хүчинтэй байдал", "Тусгаарлалт", "Тогтвортой байдал"],
      children: [],
    },
  ],
};

export const MOCK_POINTS = {
  1: [{ id: 1, course_id: 1, level_id: 1, point: 1 }, { id: 2, course_id: 1, level_id: 2, point: 2 }, { id: 3, course_id: 1, level_id: 3, point: 3 }],
  2: [{ id: 4, course_id: 2, level_id: 1, point: 1 }, { id: 5, course_id: 2, level_id: 2, point: 2 }, { id: 6, course_id: 2, level_id: 3, point: 3 }],
  3: [{ id: 7, course_id: 3, level_id: 1, point: 1 }, { id: 8, course_id: 3, level_id: 2, point: 2 }, { id: 9, course_id: 3, level_id: 3, point: 3 }],
  4: [{ id:10, course_id: 4, level_id: 1, point: 1 }, { id:11, course_id: 4, level_id: 2, point: 2 }, { id:12, course_id: 4, level_id: 3, point: 3 }],
  5: [{ id:13, course_id: 5, level_id: 1, point: 1 }, { id:14, course_id: 5, level_id: 2, point: 2 }, { id:15, course_id: 5, level_id: 3, point: 3 }],
  6: [{ id:16, course_id: 6, level_id: 1, point: 1 }, { id:17, course_id: 6, level_id: 2, point: 2 }, { id:18, course_id: 6, level_id: 3, point: 3 }],
};

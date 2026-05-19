import {
  MOCK_QUESTION_TYPES,
  MOCK_QUESTION_LEVELS,
  MOCK_COURSES,
  MOCK_LESSONS,
  MOCK_QUESTIONS,
  MOCK_POINTS,
  TEACHER_COURSES,
} from "./mockData.js";

// (loading state мэдрэхийн тулд) 
const delay = (ms = 200) => new Promise((r) => setTimeout(r, ms));

// localStorage дээр mock өгөгдлийг хадгалах helper
function loadStore(key, initial) {
  try {
    const raw = localStorage.getItem(`mock_${key}`);
    return raw ? JSON.parse(raw) : JSON.parse(JSON.stringify(initial));
  } catch { return JSON.parse(JSON.stringify(initial)); }
}
function saveStore(key, data) {
  try { localStorage.setItem(`mock_${key}`, JSON.stringify(data)); } catch {}
}

//  Question Types 
export const questionTypesApi = {
  list: async () => {
    await delay();
    return loadStore("question_types", MOCK_QUESTION_TYPES);
    // TODO (backend): return api.get("/question-types");
  },
  get: async (id) => {
    await delay();
    const list = loadStore("question_types", MOCK_QUESTION_TYPES);
    return list.find((t) => t.id === Number(id));
  },
  create: async (body) => {
    await delay();
    const list = loadStore("question_types", MOCK_QUESTION_TYPES);
    const newItem = { ...body, id: Date.now() };
    list.push(newItem);
    saveStore("question_types", list);
    return newItem;
    // TODO (backend): return api.post("/question-types", body);
  },
  update: async (id, body) => {
    await delay();
    const list = loadStore("question_types", MOCK_QUESTION_TYPES);
    const idx  = list.findIndex((t) => t.id === Number(id));
    if (idx !== -1) { list[idx] = { ...list[idx], ...body }; saveStore("question_types", list); return list[idx]; }
    // TODO (backend): return api.put(`/question-types/${id}`, body);
  },
  delete: async (id) => {
    await delay();
    const list = loadStore("question_types", MOCK_QUESTION_TYPES).filter((t) => t.id !== Number(id));
    saveStore("question_types", list);
    // TODO (backend): return api.delete(`/question-types/${id}`);
  },
};

//  Question Levels 
export const questionLevelsApi = {
  list: async () => {
    await delay();
    return loadStore("question_levels", MOCK_QUESTION_LEVELS);
    // TODO (backend): return api.get("/question-levels");
  },
  get: async (id) => {
    await delay();
    const list = loadStore("question_levels", MOCK_QUESTION_LEVELS);
    return list.find((l) => l.id === Number(id));
  },
  create: async (body) => {
    await delay();
    const list    = loadStore("question_levels", MOCK_QUESTION_LEVELS);
    const newItem = { ...body, id: Date.now() };
    list.push(newItem);
    saveStore("question_levels", list);
    return newItem;
    // TODO (backend): return api.post("/question-levels", body);
  },
  update: async (id, body) => {
    await delay();
    const list = loadStore("question_levels", MOCK_QUESTION_LEVELS);
    const idx  = list.findIndex((l) => l.id === Number(id));
    if (idx !== -1) { list[idx] = { ...list[idx], ...body }; saveStore("question_levels", list); return list[idx]; }
    // TODO (backend): return api.put(`/question-levels/${id}`, body);
  },
  delete: async (id) => {
    await delay();
    const list = loadStore("question_levels", MOCK_QUESTION_LEVELS).filter((l) => l.id !== Number(id));
    saveStore("question_levels", list);
    // TODO (backend): return api.delete(`/question-levels/${id}`);
  },
};

//  Courses 
export const coursesApi = {
  list: async () => {
    await delay();
    const email = localStorage.getItem("user_email") || "";
    const allowed = TEACHER_COURSES[email];
    if (allowed) {
      return MOCK_COURSES.filter((c) => allowed.includes(c.id));
    }
    return MOCK_COURSES;
    // TODO (backend): return api.get("/courses");
  },
  get: async (id) => {
    await delay();
    return MOCK_COURSES.find((c) => c.id === Number(id));
    // TODO (backend): return api.get(`/courses/${id}`);
  },
};

//  Lessons 
export const lessonsApi = {
  list: async (courseId) => {
    await delay();
    return MOCK_LESSONS[Number(courseId)] || [];
    // TODO (backend): return api.get(`/courses/${courseId}/lessons`);
  },
};

//  Questions 
export const questionsApi = {
  list: async (courseId, params = {}) => {
    await delay();
    const storeKey = `questions_${courseId}`;
    const base     = MOCK_QUESTIONS[Number(courseId)] || [];
    let list       = loadStore(storeKey, base);

    // Шүүлтүүр
    if (params.type_id)  list = list.filter((q) => String(q.type_id)  === String(params.type_id));
    if (params.level_id) list = list.filter((q) => String(q.level_id) === String(params.level_id));
    return list;
    // TODO (backend): return api.get(`/courses/${courseId}/questions?...`);
  },
  get: async (courseId, qId) => {
    await delay();
    const storeKey = `questions_${courseId}`;
    const base     = MOCK_QUESTIONS[Number(courseId)] || [];
    const list     = loadStore(storeKey, base);
    return list.find((q) => q.id === Number(qId));
    // TODO (backend): return api.get(`/courses/${courseId}/questions/${qId}`);
  },
  create: async (courseId, body) => {
    await delay();
    const storeKey = `questions_${courseId}`;
    const base     = MOCK_QUESTIONS[Number(courseId)] || [];
    const list     = loadStore(storeKey, base);

    // type, level объект нэмэх
    const types  = loadStore("question_types",  MOCK_QUESTION_TYPES);
    const levels = loadStore("question_levels", MOCK_QUESTION_LEVELS);
    const lessons = MOCK_LESSONS[Number(courseId)] || [];

    const newQ = {
      ...body,
      id:      Date.now(),
      type:    types.find((t) => t.id === Number(body.type_id))   || null,
      level:   levels.find((l) => l.id === Number(body.level_id)) || null,
      lesson:  lessons.find((l) => l.id === Number(body.lesson_id)) || null,
      children: [],
    };
    list.push(newQ);
    saveStore(storeKey, list);
    return newQ;
    // TODO (backend): return api.post(`/courses/${courseId}/questions`, body);
  },
  update: async (courseId, qId, body) => {
    await delay();
    const storeKey = `questions_${courseId}`;
    const base     = MOCK_QUESTIONS[Number(courseId)] || [];
    const list     = loadStore(storeKey, base);
    const idx      = list.findIndex((q) => q.id === Number(qId));
    if (idx !== -1) {
      const types  = loadStore("question_types",  MOCK_QUESTION_TYPES);
      const levels = loadStore("question_levels", MOCK_QUESTION_LEVELS);
      const lessons = MOCK_LESSONS[Number(courseId)] || [];
      list[idx] = {
        ...list[idx], ...body,
        type:   types.find((t)  => t.id === Number(body.type_id))    || list[idx].type,
        level:  levels.find((l) => l.id === Number(body.level_id))   || list[idx].level,
        lesson: lessons.find((l) => l.id === Number(body.lesson_id)) || list[idx].lesson,
      };
      saveStore(storeKey, list);
      return list[idx];
    }
    // TODO (backend): return api.put(`/courses/${courseId}/questions/${qId}`, body);
  },
  delete: async (courseId, qId) => {
    await delay();
    const storeKey = `questions_${courseId}`;
    const base     = MOCK_QUESTIONS[Number(courseId)] || [];
    const list     = loadStore(storeKey, base).filter((q) => q.id !== Number(qId));
    saveStore(storeKey, list);
    // TODO (backend): return api.delete(`/courses/${courseId}/questions/${qId}`);
  },
  report: async (courseId) => {
    await delay();
    const storeKey = `questions_${courseId}`;
    const base     = MOCK_QUESTIONS[Number(courseId)] || [];
    return loadStore(storeKey, base);
  },
};

//  Question Points 
export const pointsApi = {
  list: async (courseId) => {
    await delay();
    return loadStore(`points_${courseId}`, MOCK_POINTS[Number(courseId)] || []);
    // TODO (backend): return api.get(`/courses/${courseId}/question-points`);
  },
  create: async (courseId, body) => {
    await delay();
    const key  = `points_${courseId}`;
    const list = loadStore(key, MOCK_POINTS[Number(courseId)] || []);
    const newP = { ...body, id: Date.now() };
    list.push(newP);
    saveStore(key, list);
    return newP;
    // TODO (backend): return api.post(`/courses/${courseId}/question-points`, body);
  },
  update: async (courseId, id, body) => {
    await delay();
    const key  = `points_${courseId}`;
    const list = loadStore(key, MOCK_POINTS[Number(courseId)] || []);
    const idx  = list.findIndex((p) => p.id === Number(id));
    if (idx !== -1) { list[idx] = { ...list[idx], ...body }; saveStore(key, list); return list[idx]; }
    // TODO (backend): return api.put(`/courses/${courseId}/question-points/${id}`, body);
  },
  delete: async (courseId, id) => {
    await delay();
    const key  = `points_${courseId}`;
    const list = loadStore(key, MOCK_POINTS[Number(courseId)] || []).filter((p) => p.id !== Number(id));
    saveStore(key, list);
    // TODO (backend): return api.delete(`/courses/${courseId}/question-points/${id}`);
  },
};

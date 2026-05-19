const submissionRecords = [
  {
    id: "s-502",
    course_id: 101,
    lesson_id: 3,
    user_id: 4,
    student_name: "Оюутан С",
    title: "Бие даалт 2 frontend хувилбар",
    status: "graded",
    grade_point: 18,
    submitted_at: "2026-04-28T13:00:00.000Z"
  },
  {
    id: "s-503",
    course_id: 101,
    lesson_id: 3,
    user_id: 5,
    student_name: "Бат-Эрдэнэ",
    title: "Submission create page",
    status: "submitted",
    grade_point: null,
    submitted_at: "2026-04-27T10:30:00.000Z"
  },
  {
    id: "s-504",
    course_id: 101,
    lesson_id: 2,
    user_id: 4,
    student_name: "Оюутан С",
    title: "React Router дасгал",
    status: "pending",
    grade_point: null,
    submitted_at: "2026-04-25T02:12:00.000Z"
  }
];

const submissionComments = [];

module.exports = {
  submissionRecords,
  submissionComments
};

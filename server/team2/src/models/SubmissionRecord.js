const mongoose = require("mongoose");

const submissionRecordSchema = new mongoose.Schema(
  {
    course_id: { type: Number, required: true },
    lesson_id: {
  type: mongoose.Schema.Types.Mixed,
  required: true,
},
    user_id: { type: Number, required: true },
    user_email: { type: String, default: "" },
    student_name: { type: String, default: "Оюутан" },
    group_name: { type: String, default: "Team 2" },
    title: { type: String, required: true },
    content: { type: String, default: "" },
    file_url: { type: String, default: "" },
    status: { type: String, default: "Илгээсэн" },
    grade_point: { type: Number, default: null },
    teacher_comment: { type: String, default: "" },
    submitted_at: { type: Date, default: Date.now },
  },
  { timestamps: true, strict: false }
);

module.exports = mongoose.model("SubmissionRecord", submissionRecordSchema, "submissions");

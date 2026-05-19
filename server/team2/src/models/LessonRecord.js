const mongoose = require("mongoose");

const lessonRecordSchema = new mongoose.Schema(
  {
    course_id: {
      type: Number,
      required: true,
    },
    teacher_id: {
      type: Number,
      required: true,
    },
    teacher_name: {
      type: String,
      default: "Болд Багш",
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    type: {
      type: String,
      default: "Лекц",
    },
    content: {
      type: String,
      default: "",
    },
    point: {
      type: Number,
      default: 0,
    },
    is_attendable: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
    collection: "team2lessons",
  }
);

module.exports = mongoose.model("Team2LessonRecord", lessonRecordSchema);
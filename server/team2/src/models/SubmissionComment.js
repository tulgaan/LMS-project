const mongoose = require("mongoose");

const submissionCommentSchema = new mongoose.Schema(
  {
    submission_id: { type: String, required: true },
    teacher_id: { type: Number, required: true },
    teacher_role: { type: String, required: true },
    comment: { type: String, required: true, trim: true },
    created_by: { type: String, default: "Team 2 backend" }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Team2SubmissionComment", submissionCommentSchema);

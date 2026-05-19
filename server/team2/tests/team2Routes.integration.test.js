const request = require("supertest");

jest.mock("../src/models/SubmissionRecord", () => ({
  countDocuments: jest.fn().mockResolvedValue(2),
  find: jest.fn().mockReturnValue({
    sort: jest.fn().mockResolvedValue([
      {
        _id: "s-1",
        course_id: 101,
        lesson_id: 2,
        user_id: 4,
        title: "express.js",
        content: "Даалгаврын хариу",
        grade_point: null,
        createdAt: new Date(),
        toObject() {
          return this;
        },
      },
    ]),
  }),
  create: jest.fn().mockResolvedValue({
    _id: "s-2",
    course_id: 101,
    lesson_id: 2,
    user_id: 4,
    title: "Шинэ даалгавар",
    content: "test",
    grade_point: null,
    createdAt: new Date(),
    toObject() {
      return this;
    },
  }),
}));

jest.mock("../src/models/SubmissionComment", () => ({
  create: jest.fn().mockResolvedValue({
    submission_id: "s-502",
    teacher_id: 3,
    teacher_role: "teacher",
    comment: "Сайн хийсэн байна. Дараагийн удаа тайлбараа дэлгэрүүлээрэй.",
  }),
}));

const app = require("../src/app");

describe("Team 2 assignment 3 endpoints", () => {
  test("GET dashboard summary returns statistics", async () => {
    const res = await request(app).get(
      "/api/team2/teacher/dashboard-summary?role=teacher"
    );

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveProperty("total_submissions");
    expect(res.body.data).toHaveProperty("pending_submissions");
  });

  test("GET student history returns rows", async () => {
    const res = await request(app).get("/api/team2/users/4/submission-history");

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.data)).toBe(true);
  });

  test("POST teacher comment saves feedback", async () => {
    const res = await request(app).post("/api/team2/submission-comments").send({
      submission_id: "s-502",
      teacher_id: 3,
      role: "teacher",
      comment: "Сайн хийсэн байна. Дараагийн удаа тайлбараа дэлгэрүүлээрэй.",
    });

    expect(res.statusCode).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.comment).toContain("Сайн");
  });
});
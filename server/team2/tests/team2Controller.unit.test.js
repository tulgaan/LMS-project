const request = require("supertest");
const app = require("../src/app");

describe("Team 2 unit checks", () => {
  test("teacher dashboard rejects student role", async () => {
    const res = await request(app).get("/api/team2/teacher/dashboard-summary?role=student");
    expect(res.statusCode).toBe(403);
    expect(res.body.success).toBe(false);
  });

  test("comment validation requires comment text", async () => {
    const res = await request(app).post("/api/team2/submission-comments").send({
      submission_id: "s-502",
      teacher_id: 3,
      role: "teacher"
    });
    expect(res.statusCode).toBe(400);
  });
});

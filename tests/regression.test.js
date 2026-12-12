const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { scoreQuiz } = require("../src/utils/quizScoring");
const { sanitizePublicCourse } = require("../src/utils/courseSanitizer");

const root = path.resolve(__dirname, "..");
const read = (relativePath) => fs.readFileSync(path.join(root, relativePath), "utf8");

const sampleQuiz = [
  { question: "A?", options: ["x", "y", "z"], correctIndex: 1 },
  { question: "B?", options: ["p", "q"], correctIndex: 0 },
];

test("quiz scoring returns 100 for a perfect attempt", () => {
  assert.deepEqual(scoreQuiz(sampleQuiz, [1, 0]), { score: 2, total: 2, percent: 100, correctAnswers: [1, 0] });
});

test("quiz scoring returns a correct partial percentage", () => {
  assert.deepEqual(scoreQuiz(sampleQuiz, [1, 1]), { score: 1, total: 2, percent: 50, correctAnswers: [1, 0] });
});

test("quiz scoring returns zero for all incorrect answers", () => {
  assert.deepEqual(scoreQuiz(sampleQuiz, [0, 1]), { score: 0, total: 2, percent: 0, correctAnswers: [1, 0] });
});

test("quiz scoring rejects missing answers", () => {
  assert.throws(() => scoreQuiz(sampleQuiz, [1]), /one answer for every/i);
});

test("quiz scoring rejects an option index outside the question options", () => {
  assert.throws(() => scoreQuiz(sampleQuiz, [1, 8]), /not a valid option/i);
});

test("public course sanitizer removes nested answer keys without deleting question content", () => {
  const input = {
    title: "Example",
    syllabus: [{ lessons: [{ quiz: [{ question: "Q", options: ["A", "B"], correctIndex: 1 }] }] }],
  };
  const result = sanitizePublicCourse(input);
  assert.equal(result.syllabus[0].lessons[0].quiz[0].question, "Q");
  assert.deepEqual(result.syllabus[0].lessons[0].quiz[0].options, ["A", "B"]);
  assert.equal("correctIndex" in result.syllabus[0].lessons[0].quiz[0], false);
  assert.equal(input.syllabus[0].lessons[0].quiz[0].correctIndex, 1, "sanitizer must not mutate input");
});

test("authentication middleware has an explicit fail-closed invalid-token response", () => {
  const source = read("src/middlewares/authMiddleware.js");
  assert.match(source, /return res\.status\(401\)\.json\(\{ message: "Invalid or expired token" \}\)/);
  assert.doesNotMatch(source, /catch\s*\{\s*next\(\)/);
});

test("lesson completion service scopes the enrollment query to the authenticated student", () => {
  const source = read("src/services/enrollment.service.js");
  assert.match(source, /findOne\(\{ _id: enrollId, student: studentId \}\)/);
  assert.match(source, /await enrollment\.save\(\)/);
});

test("CORS configuration allows PATCH and DELETE preflight methods", () => {
  const source = read("app.js");
  assert.match(source, /"PATCH"/);
  assert.match(source, /"DELETE"/);
  assert.doesNotMatch(source, /Access-Control-Allow-Methods.*GET, POST/);
});

test("assignment filtering maps the courseId query to the stored course field", () => {
  const source = read("src/services/admin.service.js");
  assert.match(source, /filter\.course = query\.courseId/);
});


test("login compares the submitted password with the stored bcrypt hash", () => {
  const source = read("src/services/auth.service.js");
  assert.match(source, /bcrypt\.compare\(password, user\.passwordHash\)/);
  assert.doesNotMatch(source, /password\s*===\s*user\.passwordHash/);
});

test("admin role assignment depends on the configured registration key", () => {
  const source = read("src/services/auth.service.js");
  assert.match(source, /matchesSecret\(adminKey, process\.env\.ADMIN_REGISTRATION_KEY\)/);
  assert.match(source, /let role = "student"/);
});

test("quiz answer-key snapshots are stored on the student's own submission", () => {
  const service = read("src/services/quiz.service.js");
  const schema = read("src/models/QuizSubmission.js");
  assert.match(service, /correctAnswers,/);
  assert.match(schema, /correctAnswers: \[\{ type: Number \}\]/);
});

test("seed script requires an explicit destructive-operation flag and private passwords", () => {
  const source = read("seed.js");
  assert.match(source, /ALLOW_DESTRUCTIVE_SEED !== "true"/);
  assert.match(source, /SEED_ADMIN_PASSWORD/);
  assert.match(source, /SEED_STUDENT_PASSWORD/);
  assert.doesNotMatch(source, /bcrypt\.hash\("admin123"/);
});

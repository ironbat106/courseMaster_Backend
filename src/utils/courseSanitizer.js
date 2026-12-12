// Return a plain public-safe course object without exposing quiz answer keys.
const sanitizePublicCourse = (course) => {
  if (!course) return course;
  const result = typeof course.toObject === "function"
    ? course.toObject()
    : JSON.parse(JSON.stringify(course));

  for (const module of result.syllabus || []) {
    for (const lesson of module.lessons || []) {
      for (const question of lesson.quiz || []) {
        delete question.correctIndex;
      }
    }
  }
  return result;
};

module.exports = { sanitizePublicCourse };

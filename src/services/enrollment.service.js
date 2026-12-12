const Enrollment = require("../models/Enrollment");
const Course = require("../models/Course");

const enrollCourse = async (studentId, courseId, batchId = null) => {
  const course = await Course.findById(courseId);
  if (!course) throw new Error("Course not found");

  const existing = await Enrollment.findOne({ student: studentId, course: courseId });
  if (existing) throw new Error("Already enrolled in this course");

  if (batchId && !course.batches.id(batchId)) {
    throw new Error("Selected batch does not belong to this course");
  }

  return Enrollment.create({
    student: studentId,
    course: courseId,
    batchId: batchId || null,
    progress: { completedLessons: [], percent: 0 },
  });
};

const getMyEnrollments = async (studentId) => {
  return Enrollment.find({ student: studentId })
    .populate("course", "title instructorName price category tags")
    .sort({ createdAt: -1 });
};

const completeLesson = async (enrollId, lessonId, studentId) => {
  const enrollment = await Enrollment.findOne({ _id: enrollId, student: studentId });
  if (!enrollment) throw new Error("Enrollment not found for this student");

  const course = await Course.findById(enrollment.course);
  if (!course) throw new Error("Course not found");

  const lessonExists = course.syllabus.some((module) =>
    module.lessons.some((lesson) => String(lesson._id) === String(lessonId))
  );
  if (!lessonExists) throw new Error("Lesson does not belong to this course");

  const completedIds = enrollment.progress.completedLessons.map(String);
  if (!completedIds.includes(String(lessonId))) {
    enrollment.progress.completedLessons.push(lessonId);
  }

  const totalLessons = course.syllabus.reduce(
    (count, module) => count + module.lessons.length,
    0
  );
  const completedCount = enrollment.progress.completedLessons.length;
  enrollment.progress.percent = totalLessons
    ? Math.min(100, Math.round((completedCount / totalLessons) * 100))
    : 0;

  await enrollment.save();
  return enrollment;
};

module.exports = { enrollCourse, getMyEnrollments, completeLesson };

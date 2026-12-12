// Public and administrator course retrieval.
const Course = require("../models/Course");
const { sanitizePublicCourse } = require("../utils/courseSanitizer");

const getCourses = async (query) => {
  const { page = 1, limit = 8, search = "", sort = "", category, tags } = query;
  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 8));
  const filter = {};

  if (search && typeof search === "string") {
    filter.$or = [
      { title: { $regex: search, $options: "i" } },
      { instructorName: { $regex: search, $options: "i" } },
    ];
  }
  if (category && typeof category === "string") filter.category = category;
  if (tags && typeof tags === "string") {
    const tagArray = tags.split(",").map((tag) => tag.trim()).filter(Boolean);
    if (tagArray.length) filter.tags = { $in: tagArray };
  }

  const sortObj = sort === "price_asc" ? { price: 1 } : sort === "price_desc" ? { price: -1 } : {};
  const skip = (pageNum - 1) * limitNum;
  const [courses, total] = await Promise.all([
    Course.find(filter).sort(sortObj).skip(skip).limit(limitNum),
    Course.countDocuments(filter),
  ]);

  return {
    courses: courses.map(sanitizePublicCourse),
    total,
    page: pageNum,
    totalPages: Math.ceil(total / limitNum),
  };
};

const getCourseById = async (id) => {
  const course = await Course.findById(id);
  if (!course) throw new Error("Course not found");
  return sanitizePublicCourse(course);
};

const getAdminCourseById = async (id) => {
  const course = await Course.findById(id);
  if (!course) throw new Error("Course not found");
  return course;
};

module.exports = { getCourses, getCourseById, getAdminCourseById };

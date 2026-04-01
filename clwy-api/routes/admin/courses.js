const express = require("express");
const router = express.Router();

const { Course, Categorie, User } = require("../../models");
const { Op } = require("sequelize");
const { NotFoundError, success, failure } = require("../../utils/response");

// 安全转换整数（用于 ID 类字段）
const toInt = (val, defaultValue = null) => {
  if (val == null || val === "") return defaultValue;
  const num = Number(val);
  return isNaN(num) || !Number.isInteger(num) ? defaultValue : num;
};

// 构建动态查询条件
function buildWhereCondition({ name, categoryId, userId }) {
  const where = {};

  // 模糊匹配名称（仅当有有效值时）
  if (name?.trim()) {
    where.name = { [Op.like]: `%${name.trim()}%` };
  }

  // 精确匹配 categoryId（必须为整数）
  const parsedCategoryId = toInt(categoryId);
  if (parsedCategoryId !== null) {
    where.categoryId = parsedCategoryId;
  }

  // 精确匹配 userId（必须为整数）
  const parsedUserId = toInt(userId);
  if (parsedUserId !== null) {
    where.userId = parsedUserId;
  }

  return Object.keys(where).length > 0 ? where : null;
}

/* GET /courses - 查询所有课程 */
router.get("/", async (req, res, next) => {
  try {
    const { name = "", categoryId = "", userId = "" } = req.query;
    const where = buildWhereCondition({ name, categoryId, userId });

    const courses = await Course.findAll({
      where,
      order: [["id", "DESC"]],
      attributes: { exclude: ["deletedAt"] },
    });
    const categories = await Categorie.findAll();
    const users = await User.findAll();
    courses.forEach((course) => {
      course.dataValues.category =
        categories.find(
          (cat) => cat.dataValues.id === course.dataValues.categoryId,
        )?.dataValues || {};
      const user =
        users.find((user) => user.dataValues.id === course.dataValues.userId)
          ?.dataValues || {};
      course.dataValues.user = user;
    });
    success(res, "查询成功", { data: courses });
  } catch (error) {
    failure(res, error);
  }
});

/* GET /courses/page - 分页查询 */
router.get("/page", async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 10,
      name = "",
      categoryId = "",
      userId = "",
    } = req.query;

    const pageNum = Math.max(1, toInt(page, 1));
    const pageSize = Math.min(100, Math.max(1, toInt(limit, 10)));

    const where = buildWhereCondition({ name, categoryId, userId });

    const { count, rows } = await Course.findAndCountAll({
      where,
      limit: pageSize,
      offset: (pageNum - 1) * pageSize,
      order: [["id", "DESC"]],
      attributes: { exclude: ["deletedAt"] },
    });

    success(res, "查询成功", {
      data: rows,
      pagination: {
        total: count,
        page: pageNum,
        size: pageSize,
        pages: Math.ceil(count / pageSize),
      },
    });
  } catch (error) {
    failure(res, error);
  }
});

/* GET /courses/:id - 查询详情 */
router.get("/:id", async (req, res, next) => {
  try {
    const { id } = req.params;
    const courseId = toInt(id);

    if (courseId === null) {
      throw new NotFoundError("无效的课程ID");
    }

    const course = await Course.findByPk(courseId, {
      attributes: { exclude: ["deletedAt"] },
    });

    if (!course) {
      throw new NotFoundError("课程不存在");
    }

    success(res, "查询成功", { data: course });
  } catch (error) {
    failure(res, error);
  }
});

/* POST /courses - 创建课程 */
router.post("/", async (req, res, next) => {
  try {
    const {
      categoryId,
      userId,
      name,
      image = "",
      recommended = false,
      introductory = "",
      content = "",
      likesCount = 0,
      chaptersCount = 0,
    } = req.body;

    // 必填字段校验
    if (!name?.trim()) {
      return failure(res, "课程名称不能为空", 400);
    }

    const parsedCategoryId = toInt(categoryId);
    if (parsedCategoryId === null) {
      return failure(res, "分类ID必须为有效整数", 400);
    }

    const parsedUserId = toInt(userId);
    if (parsedUserId === null) {
      return failure(res, "用户ID必须为有效整数", 400);
    }

    const course = await Course.create({
      categoryId: parsedCategoryId,
      userId: parsedUserId,
      name: name.trim(),
      image: image || "",
      recommended: Boolean(recommended),
      introductory: introductory || "",
      content: content || "",
      likesCount: Math.max(0, toInt(likesCount, 0)),
      chaptersCount: Math.max(0, toInt(chaptersCount, 0)),
    });

    success(res, "创建成功", { data: course }, 201);
  } catch (error) {
    failure(res, error);
  }
});

/* PUT /courses/:id - 更新课程 */
router.put("/:id", async (req, res, next) => {
  try {
    const { id } = req.params;
    const courseId = toInt(id);

    if (courseId === null) {
      throw new NotFoundError("无效的课程ID");
    }

    const course = await Course.findByPk(courseId);
    if (!course) {
      throw new NotFoundError("课程不存在");
    }

    const {
      categoryId,
      userId,
      name,
      image,
      recommended,
      introductory,
      content,
      likesCount,
      chaptersCount,
    } = req.body;

    const updateData = {};

    // 名称必填且非空
    if (name !== undefined) {
      if (!name?.trim()) {
        return failure(res, "课程名称不能为空", 400);
      }
      updateData.name = name.trim();
    }

    // 可选字段安全更新
    if (categoryId !== undefined) {
      const parsed = toInt(categoryId);
      if (parsed === null) {
        return failure(res, "分类ID必须为有效整数", 400);
      }
      updateData.categoryId = parsed;
    }

    if (userId !== undefined) {
      const parsed = toInt(userId);
      if (parsed === null) {
        return failure(res, "用户ID必须为有效整数", 400);
      }
      updateData.userId = parsed;
    }

    if (image !== undefined) updateData.image = image || "";
    if (recommended !== undefined)
      updateData.recommended = Boolean(recommended);
    if (introductory !== undefined)
      updateData.introductory = introductory || "";
    if (content !== undefined) updateData.content = content || "";
    if (likesCount !== undefined) {
      updateData.likesCount = Math.max(0, toInt(likesCount, 0));
    }
    if (chaptersCount !== undefined) {
      updateData.chaptersCount = Math.max(0, toInt(chaptersCount, 0));
    }

    if (Object.keys(updateData).length === 0) {
      return failure(res, "至少需要提供一个更新字段", 400);
    }

    await Course.update(updateData, { where: { id: courseId } });
    const updatedCourse = await Course.findByPk(courseId, {
      attributes: { exclude: ["deletedAt"] },
    });

    success(res, "更新成功", { data: updatedCourse });
  } catch (error) {
    failure(res, error);
  }
});

/* DELETE /courses/:id - 删除课程 */
router.delete("/:id", async (req, res, next) => {
  try {
    const { id } = req.params;
    const courseId = toInt(id);

    if (courseId === null) {
      throw new NotFoundError("无效的课程ID");
    }

    const deletedRows = await Course.destroy({ where: { id: courseId } });

    if (deletedRows === 0) {
      throw new NotFoundError("课程不存在");
    }

    success(res, "删除成功", null, 204);
  } catch (error) {
    failure(res, error);
  }
});

module.exports = router;

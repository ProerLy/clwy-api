const express = require("express");
const router = express.Router();

const { Chapter } = require("../../models");
const { Op } = require("sequelize");
const { NotFoundError, success, failure } = require("../../utils/response");

// 安全转换数字
const toNumber = (val, defaultValue = null) => {
  if (val == null || val === "") return defaultValue;
  const num = Number(val);
  return isNaN(num) ? defaultValue : num;
};

// 构建动态查询条件
const buildWhereCondition = (query = {}) => {
  const { title = "", courseId } = query;
  const where = {};

  // 标题模糊查询（仅当有值时）
  if (title?.trim()) {
    where.title = { [Op.like]: `%${title.trim()}%` };
  }

  // courseId 精确匹配（数字类型）
  const parsedCourseId = toNumber(courseId);
  if (parsedCourseId !== null) {
    where.courseId = parsedCourseId;
  }

  return Object.keys(where).length ? where : null;
};

/* GET /chapters - 查询所有章节 */
router.get("/", async (req, res, next) => {
  try {
    const where = buildWhereCondition(req.query);
    const chapters = await Chapter.findAll({
      where,
      order: [["id", "DESC"]],
      attributes: { exclude: ["deletedAt"] },
    });
    success(res, "查询成功", { data: chapters });
  } catch (error) {
    failure(res, error);
  }
});

/* GET /chapters/page - 分页查询 */
router.get("/page", async (req, res, next) => {
  try {
    const { page = 1, limit = 10, title = "", courseId } = req.query;

    const pageNum = Math.max(1, toNumber(page, 1));
    const pageSize = Math.min(100, Math.max(1, toNumber(limit, 10)));

    const where = buildWhereCondition({ title, courseId });

    const { count, rows } = await Chapter.findAndCountAll({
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

/* GET /chapters/:id - 查询详情 */
router.get("/:id", async (req, res, next) => {
  try {
    const { id } = req.params;
    const chapterId = toNumber(id);

    if (chapterId === null) {
      throw new NotFoundError("无效的章节ID");
    }

    const chapter = await Chapter.findByPk(chapterId, {
      attributes: { exclude: ["deletedAt"] },
    });

    if (!chapter) {
      throw new NotFoundError("章节不存在");
    }

    success(res, "查询成功", { data: chapter });
  } catch (error) {
    failure(res, error);
  }
});

/* POST /chapters - 创建章节 */
router.post("/", async (req, res, next) => {
  try {
    const { courseId, title, content = "", video = "", rank = 0 } = req.body;

    // 必填字段校验
    if (!title?.trim()) {
      return failure(res, "章节标题不能为空");
    }
    if (toNumber(courseId) === null) {
      return failure(res, "章节ID必须为有效数字");
    }

    const chapter = await Chapter.create({
      courseId: toNumber(courseId),
      title: title.trim(),
      content: content || "",
      video: video || "",
      rank: toNumber(rank, 0),
    });

    success(res, "创建成功", { data: chapter }, 201);
  } catch (error) {
    failure(res, error);
  }
});

/* PUT /chapters/:id - 更新章节 */
router.put("/:id", async (req, res, next) => {
  try {
    const { id } = req.params;
    const chapterId = toNumber(id);

    if (chapterId === null) {
      throw new NotFoundError("无效的章节ID");
    }

    const { courseId, title, content, video, rank } = req.body;
    const updateFields = {};

    // 标题必填且非空
    if (title !== undefined) {
      if (!title?.trim()) {
        return failure(res, "章节标题不能为空");
      }
      updateFields.title = title.trim();
    }

    // 其他字段可选更新
    if (courseId !== undefined) {
      const parsedCourseId = toNumber(courseId);
      if (parsedCourseId === null) {
        return failure(res, "章节ID必须为有效数字");
      }
      updateFields.courseId = parsedCourseId;
    }

    if (content !== undefined) updateFields.content = content || "";
    if (video !== undefined) updateFields.video = video || "";
    if (rank !== undefined) updateFields.rank = toNumber(rank, 0);

    if (Object.keys(updateFields).length === 0) {
      return failure(res, "至少需要提供一个更新字段");
    }

    const [updatedRows] = await Chapter.update(updateFields, {
      where: { id: chapterId },
    });

    if (updatedRows === 0) {
      throw new NotFoundError("章节不存在或未修改");
    }

    const updatedChapter = await Chapter.findByPk(chapterId, {
      attributes: { exclude: ["deletedAt"] },
    });

    success(res, "更新成功", { data: updatedChapter });
  } catch (error) {
    failure(res, error);
  }
});

/* DELETE /chapters/:id - 删除章节 */
router.delete("/:id", async (req, res, next) => {
  try {
    const { id } = req.params;
    const chapterId = toNumber(id);

    if (chapterId === null) {
      throw new NotFoundError("无效的章节ID");
    }

    const deletedRows = await Chapter.destroy({
      where: { id: chapterId },
    });

    if (deletedRows === 0) {
      throw new NotFoundError("章节不存在");
    }

    success(res, "删除成功", null, 204);
  } catch (error) {
    failure(res, error);
  }
});

module.exports = router;

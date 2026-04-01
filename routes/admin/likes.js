const express = require("express");
const router = express.Router();

const { Like } = require("../../models");
const { Op } = require("sequelize");
const { NotFoundError, success, failure } = require("../../utils/response");

// 安全转换整数
const toInt = (val, defaultValue = null) => {
  if (val == null || val === '') return defaultValue;
  const num = Number(val);
  return isNaN(num) || !Number.isInteger(num) ? defaultValue : num;
};

// 构建动态查询条件
const buildWhereCondition = (query = {}) => {
  const { courseId, userId } = query;
  const where = {};

  const parsedCourseId = toInt(courseId);
  if (parsedCourseId !== null) {
    where.courseId = parsedCourseId;
  }

  const parsedUserId = toInt(userId);
  if (parsedUserId !== null) {
    where.userId = parsedUserId;
  }

  return Object.keys(where).length ? where : null;
};

/* GET /likes - 查询所有点赞记录 */
router.get("/", async (req, res, next) => {
  try {
    const where = buildWhereCondition(req.query);
    const likes = await Like.findAll({
      where,
      order: [["id", "DESC"]],
      attributes: { exclude: ["deletedAt"] }
    });
    success(res, "查询成功", { data: likes });
  } catch (error) {
    failure(res, error);
  }
});

/* GET /likes/page - 分页查询 */
router.get("/page", async (req, res, next) => {
  try {
    const { page = 1, limit = 10, courseId, userId } = req.query;
    
    const pageNum = Math.max(1, toInt(page, 1));
    const pageSize = Math.min(100, Math.max(1, toInt(limit, 10)));

    const where = buildWhereCondition({ courseId, userId });
    
    const { count, rows } = await Like.findAndCountAll({
      where,
      limit: pageSize,
      offset: (pageNum - 1) * pageSize,
      order: [["id", "DESC"]],
      attributes: { exclude: ["deletedAt"] }
    });

    success(res, "查询成功", {
      data: rows,
      pagination: {
        total: count,
        page: pageNum,
        size: pageSize,
        pages: Math.ceil(count / pageSize)
      }
    });
  } catch (error) {
    failure(res, error);
  }
});

/* GET /likes/:id - 查询详情 */
router.get("/:id", async (req, res, next) => {
  try {
    const { id } = req.params;
    const likeId = toInt(id);
    
    if (likeId === null) {
      throw new NotFoundError("无效的点赞ID");
    }

    const like = await Like.findByPk(likeId, {
      attributes: { exclude: ["deletedAt"] }
    });
    
    if (!like) {
      throw new NotFoundError("点赞记录不存在");
    }

    success(res, "查询成功", { data: like });
  } catch (error) {
    failure(res, error);
  }
});

/* POST /likes - 创建点赞记录（幂等操作）*/
router.post("/", async (req, res, next) => {
  try {
    const { courseId, userId } = req.body;

    const parsedCourseId = toInt(courseId);
    if (parsedCourseId === null) {
      return failure(res, "课程ID必须为有效整数", 400);
    }

    const parsedUserId = toInt(userId);
    if (parsedUserId === null) {
      return failure(res, "用户ID必须为有效整数", 400);
    }

    // 检查是否已点赞（避免重复）
    const existingLike = await Like.findOne({
      where: { courseId: parsedCourseId, userId: parsedUserId }
    });

    if (existingLike) {
      return success(res, "已点赞", { data: existingLike });
    }

    const like = await Like.create({
      courseId: parsedCourseId,
      userId: parsedUserId
    });

    success(res, "点赞成功", { data: like }, 201);
  } catch (error) {
    failure(res, error);
  }
});

/* DELETE /likes - 取消点赞（通过查询参数）*/
router.delete("/", async (req, res, next) => {
  try {
    const { courseId, userId } = req.query;

    const parsedCourseId = toInt(courseId);
    if (parsedCourseId === null) {
      return failure(res, "课程ID必须为有效整数", 400);
    }

    const parsedUserId = toInt(userId);
    if (parsedUserId === null) {
      return failure(res, "用户ID必须为有效整数", 400);
    }

    const deletedRows = await Like.destroy({
      where: { courseId: parsedCourseId, userId: parsedUserId }
    });

    if (deletedRows === 0) {
      return success(res, "未找到点赞记录，无需取消", null, 204);
    }

    success(res, "取消点赞成功", null, 204);
  } catch (error) {
    failure(res, error);
  }
});

/* DELETE /likes/:id - 通过ID删除（保留用于管理后台）*/
router.delete("/:id", async (req, res, next) => {
  try {
    const { id } = req.params;
    const likeId = toInt(id);
    
    if (likeId === null) {
      throw new NotFoundError("无效的点赞ID");
    }

    const deletedRows = await Like.destroy({ where: { id: likeId } });

    if (deletedRows === 0) {
      throw new NotFoundError("点赞记录不存在");
    }

    success(res, "删除成功", null, 204);
  } catch (error) {
    failure(res, error);
  }
});

module.exports = router;
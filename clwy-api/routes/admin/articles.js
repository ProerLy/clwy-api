const express = require("express");
const router = express.Router();

const { Article } = require("../../models");
const { Op } = require("sequelize");
const { NotFoundError, success, failure } = require("../../utils/response");

// 辅助函数：安全转换数字
const toNumber = (val, defaultValue = 0) => {
  const num = Number(val);
  return isNaN(num) ? defaultValue : Math.max(0, num);
};

// 辅助函数：构建动态查询条件
const buildWhereCondition = (query) => {
  const { title = "", content = "", authorId = "" } = query;
  const where = {};

  if (title.trim()) {
    where.title = { [Op.like]: `%${title.trim()}%` };
  }

  if (content.trim()) {
    where.content = { [Op.like]: `%${content.trim()}%` };
  }

  if (authorId) {
    where.authorId = toNumber(authorId); // 假设有作者ID字段
  }

  return Object.keys(where).length ? where : null;
};

/* GET /articles - 查询所有文章 */
router.get("/", async (req, res, next) => {
  try {
    const where = buildWhereCondition(req.query);
    const articles = await Article.findAll({
      where,
      order: [["id", "DESC"]],
      attributes: { exclude: ["deletedAt"] } // 如果使用软删除
    });
    success(res, "查询成功", { data: articles });
  } catch (error) {
    failure(res, error);
  }
});

/* GET /articles/page - 分页查询 */
router.get("/page", async (req, res, next) => {
  try {
    const { 
      page = 1, 
      limit = 10, 
      title = "", 
      content = "",
      authorId = ""
    } = req.query;

    // 安全分页参数
    const pageNum = Math.max(1, toNumber(page));
    const pageSize = Math.min(100, Math.max(1, toNumber(limit))); // 限制1-100条

    const where = buildWhereCondition({ title, content, authorId });
    
    const { count, rows } = await Article.findAndCountAll({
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

/* GET /articles/:id - 查询详情 */
router.get("/:id", async (req, res, next) => {
  try {
    const { id } = req.params;
    const articleId = toNumber(id);
    
    if (!articleId) {
      throw new NotFoundError("无效的文章ID");
    }

    const article = await Article.findByPk(articleId, {
      attributes: { exclude: ["deletedAt"] }
    });
    
    if (!article) {
      throw new NotFoundError("文章不存在");
    }

    success(res, "查询成功", { data: article });
  } catch (error) {
    failure(res, error);
  }
});

/* POST /articles - 创建文章 */
router.post("/", async (req, res, next) => {
  try {
    const { title, content, authorId } = req.body;

    // 必填字段校验
    if (!title?.trim()) {
      return failure(res, "标题不能为空");
    }
    if (!content?.trim()) {
      return failure(res, "内容不能为空");
    }

    const article = await Article.create({
      title: title.trim(),
      content: content.trim(),
      authorId: toNumber(authorId) || null // 可选字段
    });

    success(res, "创建成功", { data: article }, 201);
  } catch (error) {
    failure(res, error);
  }
});

/* PUT /articles/:id - 更新文章 */
router.put("/:id", async (req, res, next) => {
  try {
    const { id } = req.params;
    const articleId = toNumber(id);
    
    if (!articleId) {
      throw new NotFoundError("无效的文章ID");
    }

    const { title, content, authorId } = req.body;
    const updateFields = {};

    // 只更新传入的非空字段
    if (title !== undefined) {
      if (!title?.trim()) {
        return failure(res, "标题不能为空");
      }
      updateFields.title = title.trim();
    }

    if (content !== undefined) {
      if (!content?.trim()) {
        return failure(res, "内容不能为空");
      }
      updateFields.content = content.trim();
    }

    if (authorId !== undefined) {
      updateFields.authorId = toNumber(authorId) || null;
    }

    if (Object.keys(updateFields).length === 0) {
      return failure(res, "至少需要提供一个更新字段");
    }

    const [updatedRows] = await Article.update(updateFields, {
      where: { id: articleId }
    });

    if (updatedRows === 0) {
      throw new NotFoundError("文章不存在或未修改");
    }

    const updatedArticle = await Article.findByPk(articleId, {
      attributes: { exclude: ["deletedAt"] }
    });

    success(res, "更新成功", { data: updatedArticle });
  } catch (error) {
    failure(res, error);
  }
});

/* DELETE /articles/:id - 删除文章 */
router.delete("/:id", async (req, res, next) => {
  try {
    const { id } = req.params;
    const articleId = toNumber(id);
    
    if (!articleId) {
      throw new NotFoundError("无效的文章ID");
    }

    const deletedRows = await Article.destroy({
      where: { id: articleId }
    });

    if (deletedRows === 0) {
      throw new NotFoundError("文章不存在");
    }

    success(res, "删除成功", null, 204);
  } catch (error) {
    failure(res, error);
  }
});

module.exports = router;
const express = require("express");
const router = express.Router();

const { Categorie } = require("../../models");
const { Op } = require("sequelize");
const { NotFoundError, success, failure } = require("../../utils/response");

// 安全转换数字（防止 NaN/负数）
const toNumber = (val, defaultValue = 0) => {
  const num = Number(val);
  return isNaN(num) ? defaultValue : Math.max(0, num);
};

// 构建动态查询条件
const buildWhereCondition = (query = {}) => {
  const { name = "", minRank, maxRank } = query;
  const where = {};

  if (name?.trim()) {
    where.name = { [Op.like]: `%${name.trim()}%` };
  }

  if (minRank !== undefined) {
    where.rank = { ...where.rank, [Op.gte]: toNumber(minRank) };
  }

  if (maxRank !== undefined) {
    where.rank = { ...where.rank, [Op.lte]: toNumber(maxRank) };
  }

  return Object.keys(where).length ? where : null;
};

/* GET /categories - 查询所有分类 */
router.get("/", async (req, res, next) => {
  try {
    const where = buildWhereCondition(req.query);
    const categories = await Categorie.findAll({
      where,
      order: [["rank", "DESC"]],
      attributes: { exclude: ["deletedAt"] }
    });
    success(res, "查询成功", { data: categories });
  } catch (error) {
    failure(res, error);
  }
});

/* GET /categories/page - 分页查询 */
router.get("/page", async (req, res, next) => {
  try {
    const { 
      page = 1, 
      limit = 10, 
      name = "",
      minRank,
      maxRank
    } = req.query;

    const pageNum = Math.max(1, toNumber(page));
    const pageSize = Math.min(100, Math.max(1, toNumber(limit))); // 限制1-100条

    const where = buildWhereCondition({ name, minRank, maxRank });
    
    const { count, rows } = await Categorie.findAndCountAll({
      where,
      limit: pageSize,
      offset: (pageNum - 1) * pageSize,
      order: [["rank", "DESC"]],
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

/* GET /categories/:id - 查询详情 */
router.get("/:id", async (req, res, next) => {
  try {
    const { id } = req.params;
    const categoryId = toNumber(id);
    
    if (!categoryId) {
      throw new NotFoundError("无效的分类ID");
    }

    const category = await Categorie.findByPk(categoryId, {
      attributes: { exclude: ["deletedAt"] }
    });
    
    if (!category) {
      throw new NotFoundError("分类不存在");
    }

    success(res, "查询成功", { data: category });
  } catch (error) {
    failure(res, error);
  }
});

/* POST /categories - 创建分类 */
router.post("/", async (req, res, next) => {
  try {
    const { name, rank } = req.body;

    if (!name?.trim()) {
      return failure(res, "分类名称不能为空");
    }

    const category = await Categorie.create({
      name: name.trim(),
      rank: toNumber(rank) // 默认为0（如果未提供）
    });

    success(res, "创建成功", { data: category }, 201);
  } catch (error) {
    failure(res, error);
  }
});

/* PUT /categories/:id - 更新分类 */
router.put("/:id", async (req, res, next) => {
  try {
    const { id } = req.params;
    const categoryId = toNumber(id);
    
    if (!categoryId) {
      throw new NotFoundError("无效的分类ID");
    }

    const { name, rank } = req.body;
    const updateFields = {};

    if (name !== undefined) {
      if (!name?.trim()) {
        return failure(res, "分类名称不能为空");
      }
      updateFields.name = name.trim();
    }

    if (rank !== undefined) {
      updateFields.rank = toNumber(rank);
    }

    if (Object.keys(updateFields).length === 0) {
      return failure(res, "至少需要提供一个更新字段");
    }

    const [updatedRows] = await Categorie.update(updateFields, {
      where: { id: categoryId }
    });

    if (updatedRows === 0) {
      throw new NotFoundError("分类不存在或未修改");
    }

    const updatedCategory = await Categorie.findByPk(categoryId, {
      attributes: { exclude: ["deletedAt"] }
    });

    success(res, "更新成功", { data: updatedCategory });
  } catch (error) {
    failure(res, error);
  }
});

/* DELETE /categories/:id - 删除分类 */
router.delete("/:id", async (req, res, next) => {
  try {
    const { id } = req.params;
    const categoryId = toNumber(id);
    
    if (!categoryId) {
      throw new NotFoundError("无效的分类ID");
    }

    const deletedRows = await Categorie.destroy({
      where: { id: categoryId }
    });

    if (deletedRows === 0) {
      throw new NotFoundError("分类不存在");
    }

    success(res, "删除成功", null, 204);
  } catch (error) {
    failure(res, error);
  }
});

module.exports = router;
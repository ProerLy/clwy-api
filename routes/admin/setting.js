const express = require("express");
const router = express.Router();

const { Setting } = require("../../models");
const { Op } = require("sequelize");
const { NotFoundError, success, failure } = require("../../utils/response");

// 辅助函数：安全转换数字
const toNumber = (val, defaultValue = 0) => {
  const num = Number(val);
  return isNaN(num) ? defaultValue : Math.max(0, num);
};

// 辅助函数：构建动态查询条件
const buildWhereCondition = (query) => {
  const { name = "", icp = "", copyright = "" } = query;
  const where = {};

  if (name.trim()) {
    where.name = { [Op.like]: `%${name.trim()}%` };
  }

  if (icp.trim()) {
    where.icp = { [Op.like]: `%${icp.trim()}%` };
  }

  if (copyright.trim()) {
    where.copyright = { [Op.like]: `%${copyright.trim()}%` };
  }

  return Object.keys(where).length ? where : null;
};

/* GET /setting - 查询所有系统设置 */
router.get("/", async (req, res, next) => {
  try {
    const where = buildWhereCondition(req.query);
    const setting = await Setting.findAll({
      where,
      order: [["id", "DESC"]],
      attributes: { exclude: ["deletedAt"] }, // 如果使用软删除
    });
    success(res, "查询成功", { data: setting });
  } catch (error) {
    failure(res, error);
  }
});

/* GET /setting/page - 分页查询 */
router.get("/page", async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 10,
      name = "",
      icp = "",
      copyright = "",
    } = req.query;

    // 安全分页参数
    const pageNum = Math.max(1, toNumber(page));
    const pageSize = Math.min(100, Math.max(1, toNumber(limit))); // 限制1-100条

    const where = buildWhereCondition({ name, icp, copyright });

    const { count, rows } = await Setting.findAndCountAll({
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

/* GET /setting/:id - 查询详情 */
router.get("/:id", async (req, res, next) => {
  try {
    const { id } = req.params;
    const settingId = toNumber(id);

    if (!settingId) {
      throw new NotFoundError("无效的系统设置ID");
    }

    const setting = await Setting.findByPk(settingId, {
      attributes: { exclude: ["deletedAt"] },
    });

    if (!setting) {
      throw new NotFoundError("系统设置不存在");
    }

    success(res, "查询成功", { data: setting });
  } catch (error) {
    failure(res, error);
  }
});

/* POST /setting - 创建系统设置 */
router.post("/", async (req, res, next) => {
  try {
    const { name, icp, copyright } = req.body;

    // 必填字段校验
    if (!name?.trim()) {
      return failure(res, "名称不能为空");
    }
    if (!icp?.trim()) {
      return failure(res, "ICP不能为空");
    }
    if (!copyright?.trim()) {
      return failure(res, "版权信息不能为空");
    }

    const setting = await Setting.create({
      name: name.trim(),
      icp: icp.trim(),
      copyright: copyright.trim(),
    });

    success(res, "创建成功", { data: setting }, 201);
  } catch (error) {
    failure(res, error);
  }
});

/* PUT /setting/:id - 更新系统设置 */
router.put("/:id", async (req, res, next) => {
  try {
    const { id } = req.params;
    const settingId = toNumber(id);

    if (!settingId) {
      throw new NotFoundError("无效的系统设置ID");
    }

    const { name, icp, copyright } = req.body;
    const updateFields = {};

    // 只更新传入的非空字段
    if (name !== undefined) {
      if (!name?.trim()) {
        return failure(res, "名称不能为空");
      }
      updateFields.name = name.trim();
    }

    if (icp !== undefined) {
      if (!icp?.trim()) {
        return failure(res, "ICP不能为空");
      }
      updateFields.icp = icp.trim();
    }

    if (copyright !== undefined) {
      if (!copyright?.trim()) {
        return failure(res, "版权信息不能为空");
      }
      updateFields.copyright = copyright.trim();
    }

    if (Object.keys(updateFields).length === 0) {
      return failure(res, "至少需要提供一个更新字段");
    }

    const [updatedRows] = await Setting.update(updateFields, {
      where: { id: settingId },
    });

    if (updatedRows === 0) {
      throw new NotFoundError("系统设置不存在或未修改");
    }

    const updatedArticle = await Setting.findByPk(settingId, {
      attributes: { exclude: ["deletedAt"] },
    });

    success(res, "更新成功", { data: updatedArticle });
  } catch (error) {
    failure(res, error);
  }
});

/* DELETE /setting/:id - 删除系统设置 */
router.delete("/:id", async (req, res, next) => {
  try {
    const { id } = req.params;
    const settingId = toNumber(id);

    if (!settingId) {
      throw new NotFoundError("无效的系统设置ID");
    }

    const deletedRows = await Setting.destroy({
      where: { id: settingId },
    });

    if (deletedRows === 0) {
      throw new NotFoundError("系统设置不存在");
    }

    success(res, "删除成功", null, 204);
  } catch (error) {
    failure(res, error);
  }
});

module.exports = router;

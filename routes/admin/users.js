const express = require("express");
const router = express.Router();

const { User } = require("../../models");
const { Op } = require("sequelize");
const { NotFoundError, success, failure } = require("../../utils/response");

// 安全转换字符串（去空格，防注入）
const safeString = (val) => (typeof val === "string" ? val.trim() : null);

// 构建动态查询条件
const buildWhereCondition = (query = {}) => {
  const { username = "", nickname = "" } = query;
  const where = {};

  const cleanUsername = safeString(username);
  if (cleanUsername) {
    where.username = { [Op.like]: `%${cleanUsername}%` };
  }

  const cleanNickname = safeString(nickname);
  if (cleanNickname) {
    where.nickname = { [Op.like]: `%${cleanNickname}%` };
  }

  return Object.keys(where).length ? where : null;
};

// 默认排除敏感字段
const publicAttributes = {
  exclude: ["password", "deletedAt"],
};

/* GET /users - 查询所有用户 */
router.get("/", async (req, res, next) => {
  try {
    const where = buildWhereCondition(req.query);
    const users = await User.findAll({
      where,
      order: [["id", "DESC"]],
      attributes: publicAttributes,
    });
    success(res, "查询成功", { data: users });
  } catch (error) {
    failure(res, error);
  }
});

/* GET /users/page - 分页查询 */
router.get("/page", async (req, res, next) => {
  try {
    const { page = 1, limit = 10, username = "", nickname = "" } = req.query;

    const pageNum = Math.max(1, Number(page));
    const pageSize = Math.min(100, Math.max(1, Number(limit)));

    const where = buildWhereCondition({ username, nickname });

    const { count, rows } = await User.findAndCountAll({
      where,
      limit: pageSize,
      offset: (pageNum - 1) * pageSize,
      order: [["id", "DESC"]],
      attributes: publicAttributes,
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

/* GET /users/:id - 查询用户详情 */
router.get("/:id", async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = Number(id);

    if (isNaN(userId) || userId <= 0) {
      throw new NotFoundError("无效的用户ID");
    }

    const user = await User.findByPk(userId, { attributes: publicAttributes });
    if (!user) {
      throw new NotFoundError("用户不存在");
    }

    success(res, "查询成功", { data: user });
  } catch (error) {
    failure(res, error);
  }
});

/* POST /users - 创建用户 */
router.post("/", async (req, res, next) => {
  try {
    const {
      email,
      username,
      nickname,
      password,
      avatar = "",
      sex = null,
      company = "",
      introduce = "",
      role = "user",
    } = req.body;

    // 必填字段校验
    if (!email || !username || !password) {
      return failure(res, "邮箱、用户名和密码为必填项", 400);
    }

    // 基础格式校验（可扩展为正则）
    if (typeof email !== "string" || !email.includes("@")) {
      return failure(res, "邮箱格式无效", 400);
    }

    // 检查唯一性（可选，Sequelize 会抛错，但可提前提示）
    const existing = await User.findOne({
      where: { [Op.or]: [{ email }, { username }] },
    });
    if (existing) {
      return failure(res, "邮箱或用户名已存在", 409);
    }

    const user = await User.create({
      email: email.trim(),
      username: username.trim(),
      nickname: nickname?.trim() || username.trim(),
      password, // ⚠️ 实际应加密！见下方说明
      avatar: avatar || "",
      sex: ["0", "1", "9"].includes(sex) ? sex : null,
      company: company || "",
      introduce: introduce || "",
      role: ["0", "10"].includes(role) ? role : "user",
    });

    // 返回时隐藏密码
    const { password: _, ...safeUser } = user.toJSON();
    success(res, "创建成功", { data: safeUser }, 201);
  } catch (error) {
    failure(res, error);
  }
});

/* PUT /users/:id - 更新用户 */
router.put("/:id", async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = Number(id);

    if (isNaN(userId) || userId < 0) {
      throw new NotFoundError("无效的用户ID");
    }

    const user = await User.findByPk(userId);
    if (!user) {
      throw new NotFoundError("用户不存在");
    }

    const {
      email,
      username,
      nickname,
      password,
      avatar,
      sex,
      company,
      introduce,
      role,
    } = req.body;
    console.log("req.body :", req.body);

    const updateData = {};

    // 只更新显式传入的字段
    if (email !== undefined) {
      if (!email?.trim().includes("@")) {
        return failure(res, "邮箱格式无效", 400);
      }
      updateData.email = email.trim();
    }

    if (username !== undefined) updateData.username = username?.trim() || "";
    if (nickname !== undefined) updateData.nickname = nickname?.trim() || "";
    if (password !== undefined) updateData.password = password; // ⚠️ 应加密
    if (avatar !== undefined) updateData.avatar = avatar || "";

    if (sex !== undefined) {
      updateData.sex = ["0", "1", "9"].includes(sex) ? sex : 9;
    }

    if (company !== undefined) updateData.company = company || "";
    if (introduce !== undefined) updateData.introduce = introduce || "";

    if (role !== undefined) {
      updateData.role = ["0", "10"].includes(role) ? role : 0;
    }
    console.log("updateData :", updateData);

    if (Object.keys(updateData).length === 0) {
      return failure(res, "至少需要提供一个更新字段", 400);
    }

    await User.update(updateData, { where: { id: userId } });
    const updatedUser = await User.findByPk(userId, {
      attributes: publicAttributes,
    });

    success(res, "更新成功", { data: updatedUser });
  } catch (error) {
    failure(res, error);
  }
});

/* DELETE /users/:id - 删除用户 */
router.delete("/:id", async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = Number(id);

    if (isNaN(userId) || userId <= 0) {
      throw new NotFoundError("无效的用户ID");
    }

    const deletedRows = await User.destroy({ where: { id: userId } });
    if (deletedRows === 0) {
      throw new NotFoundError("用户不存在");
    }

    success(res, "删除成功", null, 204);
  } catch (error) {
    failure(res, error);
  }
});

module.exports = router;

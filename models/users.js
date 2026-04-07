"use strict";
const { Model } = require("sequelize");
const bcrypt = require("bcrypt");

module.exports = (sequelize, DataTypes) => {
  class User extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
    }
  }

  User.init(
    {
      email: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
          notNull: {
            msg: "邮箱必须存在",
          },
          notEmpty: {
            msg: "邮箱不能为空",
          },
          isEmail: {
            msg: "邮箱格式不正确",
          },
          async isUnique(value) {
            const user = await User.findOne({ where: { email: value } });
            if (user) {
              throw new Error("该邮箱已被注册");
            }
          },
        },
      },
      username: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
          notNull: {
            msg: "用户名必须存在",
          },
          notEmpty: {
            msg: "用户名不能为空",
          },
          len: {
            args: [2, 30],
            msg: "用户名长度必须在2-30个字符之间",
          },
          async isUnique(value) {
            const user = await User.findOne({ where: { username: value } });
            if (user) {
              throw new Error("该用户名已被使用");
            }
          },
        },
      },
      nickname: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
          notNull: {
            msg: "昵称必须存在",
          },
          notEmpty: {
            msg: "昵称不能为空",
          },
          len: {
            args: [1, 50],
            msg: "昵称长度必须在1-50个字符之间",
          },
          async isUnique(value) {
            const user = await User.findOne({ where: { nickname: value } });
            if (user) {
              throw new Error("该昵称已被使用");
            }
          },
        },
      },
      password: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
          notNull: {
            msg: "密码必须存在",
          },
          notEmpty: {
            msg: "密码不能为空",
          },
          len: {
            args: [6, 128],
            msg: "密码长度必须在6-128个字符之间",
          },
        },
        set(value) {
          if (value.length >= 6 && value.length <= 128) {
            const hashedPassword = bcrypt.hashSync(value, 10);
            this.setDataValue("password", hashedPassword);
          } else {
            throw new Error("密码长度必须在6-128个字符之间");
          }
        },
      },
      avatar: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      sex: {
        type: DataTypes.TINYINT.UNSIGNED,
        allowNull: false,
        defaultValue: 9,
        validate: {
          isIn: {
            args: [["0", "1", "9"]],
            msg: "性别值只能为 0（男）、1（女）或 9（未选择）",
          },
        },
      },
      company: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      introduce: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      role: {
        type: DataTypes.TINYINT.UNSIGNED,
        allowNull: false,
        defaultValue: 0,
        validate: {
          isIn: {
            args: [["0", "10"]],
            msg: "角色值只能为 0（普通用户）或 10（管理员）",
          },
        },
      },
    },
    {
      sequelize,
      modelName: "Users",
      tableName: "Users", // 显式指定表名为复数形式
      timestamps: true, // 自动生成 createdAt 和 updatedAt
      indexes: [
        {
          unique: true,
          fields: ["email"],
        },
        {
          unique: true,
          fields: ["username"],
        },
      ],
    },
  );

  return User;
};

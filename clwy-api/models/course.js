"use strict";
const { Model } = require("sequelize");
module.exports = (sequelize, DataTypes) => {
  class Course extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
    }
  }
  Course.init(
    {
      categoryId: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: false,
        validate: {
          notNull: {
            msg: "课程分类ID不能为空",
          },
        },
      },
      userId: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: false,
        validate: {
          notNull: {
            msg: "用户ID不能为空",
          },
        },
      },
      name: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
          notNull: {
            msg: "课程名称必须存在",
          },
          notEmpty: {
            msg: "课程名称不能为空",
          },
          len: {
            args: [2, 100],
            msg: "课程名称长度必须在2-100个字符之间",
          },
        },
      },
      image: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      recommended: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
      introductory: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
      content: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      likesCount: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: false,
        defaultValue: 0,
        validate: {
          min: {
            args: [0],
            msg: "点赞数不能为负数",
          },
        },
      },
      chaptersCount: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: false,
        defaultValue: 0,
        validate: {
          min: {
            args: [0],
            msg: "章节数不能为负数",
          },
        },
      },
    },
    {
      sequelize,
      modelName: "Course",
      tableName: "Courses", // 显式指定表名为复数形式（与你的设计一致）
      timestamps: true, // 自动生成 createdAt 和 updatedAt
      indexes: [
        {
          fields: ["categoryId"],
        },
        {
          fields: ["userId"],
        },
        {
          fields: ["recommended"],
        },
        {
          fields: ["introductory"],
        },
      ],
    },
  );
  return Course;
};

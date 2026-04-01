"use strict";
const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class Chapter extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
    }
  }

  Chapter.init(
    {
      courseId: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: false,
        validate: {
          notNull: {
            msg: "章节ID不能为空",
          },
        },
      },
      title: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
          notNull: {
            msg: "章节标题必须存在",
          },
          notEmpty: {
            msg: "章节标题不能为空",
          },
          len: {
            args: [1, 100],
            msg: "章节标题长度必须在1-100个字符之间",
          },
        },
      },
      content: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      video: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      rank: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: false,
        defaultValue: 1,
        validate: {
          min: {
            args: [1],
            msg: "排序值不能小于1",
          },
        },
      },
    },
    {
      sequelize,
      modelName: "Chapter",
      tableName: "Chapters", // 显式指定表名（复数形式）
      timestamps: true, // 自动生成 createdAt 和 updatedAt
      indexes: [
        {
          fields: ["courseId"],
        },
      ],
    },
  );

  return Chapter;
};

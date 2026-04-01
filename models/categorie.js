"use strict";
const { Model } = require("sequelize");
module.exports = (sequelize, DataTypes) => {
  class Categorie extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
    }
  }
  Categorie.init(
    {
      name: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
          notNull: {
            msg: "名称必须存在",
          },
          notEmpty: {
            msg: "名称不能为空",
          },
          len: {
            args: [2, 45],
            msg: "名称长度必须在2-45个字符之间",
          },
        },
      },
      rank: DataTypes.NUMBER,
    },
    {
      sequelize,
      modelName: "Categorie",
      tableName: "Categories", // 显式指定表名（复数形式）
      timestamps: true, // 自动生成 createdAt 和 updatedAt
    },
  );
  return Categorie;
};

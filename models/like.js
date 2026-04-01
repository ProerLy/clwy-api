"use strict";
const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class Like extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      // Like.belongsTo(models.Course, { foreignKey: 'courseId', as: 'course' });
      // Like.belongsTo(models.User, { foreignKey: 'userId', as: 'user' });
    }
  }

  Like.init(
    {
      courseId: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: false,
        validate: {
          notNull: {
            msg: "课程ID不能为空",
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
    },
    {
      sequelize,
      modelName: "Like",
      tableName: "Likes", // 显式指定表名为复数形式
      timestamps: true, // 自动生成 createdAt 和 updatedAt
      indexes: [
        {
          fields: ["courseId"],
        },
        {
          fields: ["userId"],
        },
        {
          unique: true,
          fields: ["courseId", "userId"],
          name: "unique_course_user_like",
        },
      ],
    },
  );

  return Like;
};

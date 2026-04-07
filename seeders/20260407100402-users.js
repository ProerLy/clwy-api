"use strict";
const bcrypt = require("bcrypt");
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    /**
     * Add seed commands here.
     *
     * Example:
     * await queryInterface.bulkInsert('People', [{
     *   name: 'John Doe',
     *   isBetaMember: false
     * }], {});
     */
    const users = [
      {
        email: "admin@example.com",
        username: "admin",
        nickname: "管理员",
        password: bcrypt.hashSync("123456", 10),
        avatar:
          "https://q8.itc.cn/q_70/images03/20250114/d9d8d1106f454c2b83ea395927bfc020.jpeg",
        sex: 0,
        role: 10,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        email: "user@example.com",
        username: "user",
        nickname: "普通用户",
        password: bcrypt.hashSync("123456", 10),
        avatar:
          "https://q1.itc.cn/q_70/images03/20250701/afddfb3d5fcf459594cfa880445c9b2c.jpeg",
        sex: 0,
        role: 0,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ];
    await queryInterface.bulkInsert("Users", users);
  },

  async down(queryInterface, Sequelize) {
    /**
     * Add commands to revert seed here.
     *
     * Example:
     * await queryInterface.bulkDelete('People', null, {});
     */
  },
};

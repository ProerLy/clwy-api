"use strict";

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
    const courses = [
      {
        categoryId: 3,
        userId: 1,
        name: "MySQL",
        image:
          "https://img2.baidu.com/it/u=4092126221,1911312782&fm=253&fmt=auto?w=800&h=500",
        recommended: false,
        introductory: false,
        content: "数据库MySQL",
        likesCount: 0,
        chaptersCount: 0,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        categoryId: 3,
        userId: 1,
        name: "PostgreSQL",
        image:
          "https://pic.rmb.bdstatic.com/bjh/240123/62f7efd686a0c5b0556e463484ac5484130.png@h_1280",
        recommended: false,
        introductory: false,
        content: "数据库PostgreSQL",
        likesCount: 0,
        chaptersCount: 0,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        categoryId: 3,
        userId: 1,
        name: "Oracle",
        image: "https://src.fanruan.com/cms/images/Oracle.png",
        recommended: false,
        introductory: false,
        content: "数据库Oracle",
        likesCount: 0,
        chaptersCount: 0,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ];
    await queryInterface.bulkInsert("Courses", courses);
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

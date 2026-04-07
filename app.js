const express = require("express");
const path = require("path");
const cookieParser = require("cookie-parser");
const logger = require("morgan");
const cors = require("cors");

const indexRouter = require("./routes/index");
const usersRouter = require("./routes/users");
// 后台路由文件
const adminArticlesRouter = require("./routes/admin/articles"); //  文章
const adminCategoriesRouter = require("./routes/admin/categories"); // 分类
const adminCoursesRouter = require("./routes/admin/courses"); // 课程
const adminChapterRouter = require("./routes/admin/chapters"); // 章节
const adminUsersRouter = require("./routes/admin/users"); // 用户
const adminLikesRouter = require("./routes/admin/likes"); // 点赞
const adminSettingRouter = require("./routes/admin/setting"); // 系统设置

const app = express();

app.use(logger("dev"));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, "public")));
app.use(cors());

app.use("/", indexRouter);
app.use("/users", usersRouter);
// 后台路由配置
app.use("/admin/articles", adminArticlesRouter); // 文章
app.use("/admin/categories", adminCategoriesRouter); // 分类
app.use("/admin/courses", adminCoursesRouter); // 课程
app.use("/admin/chapters", adminChapterRouter); // 章节
app.use("/admin/user", adminUsersRouter); // 用户
app.use("/admin/likes", adminLikesRouter); // 点赞
app.use("/admin/setting", adminSettingRouter); // 系统设置

module.exports = app;

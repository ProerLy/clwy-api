/* 自定义 404 错误类 */
class NotFoundError extends Error {
  constructor(message) {
    super(message);
    this.name = "NotFoundError";
  }
}

/* 自定义查询成功函数
 * @param res Objext
 * @param message String
 * @param data Object
 * @param code Number
 */
function success(res, message, data, code = 200) {
  res.status(code).json({
    status: true,
    data,
    message,
  });
}

/* 自定义失败函数
 * @param res Objext
 * @param error Object
 */
function failure(res, error) {
  if (error.name === "SequelizeValidationError") {
    const errors = error.errors.map((message) => message.message);
    return res.status(400).json({
      status: false,
      message: "请求参数错误",
      errors,
    });
  }

  if (error.name === "NotFoundError") {
    return res.status(404).json({
      status: false,
      message: "资源不存在",
      errors: [error.message],
    });
  }
  return res.status(500).json({
    status: false,
    message: "服务器错误",
    errors: [error.message],
  });
}

module.exports = {
  NotFoundError,
  success,
  failure,
};

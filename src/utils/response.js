
// mongodb+srv://ahmed:123456Ahmed@test.0zokfyo.mongodb.net/sarahahApp
export const asyncHandler = (fn) => {
  return async (req, res, next) => {
    await fn(req, res, next).catch((error) => {
      return next(error, { cause: 500 })
    })
  }
}

export const globalErrorHandling = (error, req, res, next) => {
  return res.status(error.cause || 400).json({ message: error.message || "server error", error, stack: error.stack })
}


export const successResponse = async ({ res , data = {}, status = 200, message = "done" } = {}) => {
  return res.status(status).json({ message, data })
}
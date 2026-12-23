import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import userRouter from "./routes/user.routes.js";
import pollRouter from "./routes/polls.routes.js";

const app = express();

app.use(cors({ origin: process.env.CORS_ORIGIN, credentials: true }));
app.use(express.json({ limit: "16kb" }));
app.use(express.urlencoded({ extended: true, limit: "16kb" }));
app.use(cookieParser());

app.use("/api/v1/users", userRouter);
app.use("/api/v1/polls", pollRouter);

// error handler: sends errors as JSON
app.use((err, req, res, next) => {
  const isBadInput = err.name === "ValidationError" || err.name === "CastError";
  const statusCode = err.statusCode || (isBadInput ? 400 : 500);

  res.status(statusCode).json({
    statusCode,
    data: null,
    message: err.message,
    success: false,
    errors: err.errors || [],
  });
});

export { app };

import "dotenv/config";
import connectDB from "./db/index.js";
import { app } from "./app.js";

const PORT = process.env.PORT || 8000;

connectDB()
  .then(() => {
    const server = app.listen(PORT, () => {
      console.log(`Server is running on ${PORT}`);
    });

    server.on("error", (err) => {
      console.log("Server error:", err);
      process.exit(1);
    });
  })
  .catch((err) => {
    console.log("MongoDB connection failed:", err);
  });

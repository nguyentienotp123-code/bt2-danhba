import express from "express";
import dotenv from "dotenv";
import connectDB from "./config/db.js";   // ← sửa lại đường dẫn nếu file db.js của bạn ở chỗ khác

// Import routes
import authRoutes from "./routes/auth.js";
import contactRoutes from "./routes/contact.js";
import groupRoutes from "./routes/group.js";
import userRoutes from "./routes/user.js";

// Swagger
import swaggerUi from "swagger-ui-express";
import swaggerSpec from "./config/swagger.js";

dotenv.config();

const app = express();

// Middleware
app.use(express.json());

// Swagger UI
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/contacts", contactRoutes);
app.use("/api/groups", groupRoutes);
app.use("/api/users", userRoutes);

const PORT = process.env.PORT || 3000;

const startServer = async () => {
  try {
    await connectDB();
    app.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
      console.log(`📚 Swagger docs: http://localhost:${PORT}/api-docs`);
    });
  } catch (error) {
    console.error("❌ Server error:", error.message);
    process.exit(1);
  }
};

startServer();
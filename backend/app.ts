import express from "express";
import cors from "cors";
import helmet from "helmet";
import authRoutes from "./routes/auth.routes.js";
import { limiter } from "./middleware/rateLimit.middleware.ts";
import chatRoutes from "./routes/chat.routes.js";
import messageRoutes from "./routes/message.routes.js";

const app = express();
app.use(limiter);
app.use(helmet());
app.use(cors({ 
  origin: "http://localhost:3000",
  credentials: true 
}));
app.use(express.json());

app.use("/auth", authRoutes);
app.use("/chats", chatRoutes);
app.use("/chats", messageRoutes);
const PORT = process.env.PORT || 8080;

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
export default app;
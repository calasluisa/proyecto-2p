import express from "express";
import cors from "cors";
import path from "path";
import fs from "fs";
import usersRoutes from "./routes/users.routes.js";
import authRoutes from "./routes/auth.routes.js";
import universidadesRoutes from "./routes/universidades.routes.js";
import mediaRoutes from "./routes/media.routes.js";
import dotenv from "dotenv";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());
// Serve uploaded files
const uploadsDir = path.join(process.cwd(), 'backend', 'uploads');
if (!fs.existsSync(uploadsDir)) { fs.mkdirSync(uploadsDir, { recursive: true }); }
app.use('/uploads', express.static(uploadsDir));
app.use("/auth", authRoutes);
app.use(mediaRoutes);
app.use(universidadesRoutes);
app.use(usersRoutes);

export default app;

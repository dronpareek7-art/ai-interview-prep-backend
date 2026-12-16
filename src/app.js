import express from "express";
import authRouter from "./routes/auth.routes.js";
import cookieParser from "cookie-parser";
import swaggerUi from "swagger-ui-express";
import swaggerSpec from "./swagger.js";
import cors from "cors";
import interviewRouter from "./routes/interview.routes.js";

const app = express();          //initate the server 

app.use(cors({
    origin: [
        "http://localhost:5173",
        "https://peakprep-frontend.onrender.com"
    ],
    credentials: true
}));

app.use(express.json());
app.use(cookieParser());

if (process.env.NODE_ENV !== "production") {
  app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));
}

app.use("/api/auth", authRouter);
app.use("/api/interview", interviewRouter);


export default app;
import app from "./src/app.js";
import dotenv from "dotenv";
dotenv.config();
import { ConnectDb } from "./src/config/db.js";

const PORT = process.env.PORT;
ConnectDb()

app.listen(PORT, () => {
    console.log("Server is running on port 4000")
})
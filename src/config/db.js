import mongoose from "mongoose";

export async function ConnectDb() {
    try {
        const MONGO_URI = process.env.MONGO_URI;

        if (!MONGO_URI) {
            throw new Error("MONGO_URI is not defined in .env file");
        }

        await mongoose.connect(MONGO_URI);
        console.log("Database connected Successfully")

    } catch (error) {
        console.error("Database connection error:", error.message);
        process.exit(1);
    }

}
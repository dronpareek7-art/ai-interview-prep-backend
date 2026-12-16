import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
    username: {
        type: String,
        required: true,
        unique: [true, "Username Already exists"],
        trim: true
    },
    email: {
        type: String,
        unique: [true, "Account already exists with this email address"],
        required: true,
        trim: true,
        lowercase: true
    },
    password: {
        type: String,
        required: function () {
            return this.authProvider === "local";
        },
        select: false
    },
    authProvider: {
        type: String,
        enum: ["local", "firebase"],
        default: "local"
    },
    firebaseUid: {
        type: String,
        default: null
    }
}, { timestamps: true });

const userModel = mongoose.model("users", userSchema);

export default userModel;
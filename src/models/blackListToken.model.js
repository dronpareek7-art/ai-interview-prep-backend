import mongoose from "mongoose";

const blackListTokenSchema = new mongoose.Schema({
    token: {
        type: String,
        required: [true, "Token is required to be added in blackList"],
        unique: true
    },
    createdAt: {
        type: Date,
        default: Date.now,
        expires: 60 * 60 * 24
    }
}, { timestamps: true });

const blackListTokenModel = mongoose.model("BlackListToken", blackListTokenSchema);

export default blackListTokenModel;
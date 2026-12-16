import userModel from "../models/user.model.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import blackListTokenModel from "../models/blackListToken.model.js";
import { auth } from "../config/firebase.js";
import { success } from "zod";

export async function userRegisterController(req, res) {
    try {
        const { username, email, password } = req.body;

        if (!username?.trim() || !email?.trim() || !password) {
            return res.status(400).json({
                success: false,
                message: "please provide username, email and password"
            })
        };
        if (password.length < 8) {
            return res.status(400).json({
                success: false,
                message: "password must be at least 8 characters"
            })
        };
        const normalizedUsername = username.trim();
        const normalizedEmail = email.trim().toLowerCase();

        const isUserAlreadyExists = await userModel.findOne({
            $or: [
                { username: normalizedUsername },
                { email: normalizedEmail }
            ]
        });

        if (isUserAlreadyExists) {
            return res.status(409).json({
                success: false,
                message: "Account already exists with this email address and username"
            })
        };

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await userModel.create({
            username: normalizedUsername,
            email: normalizedEmail,
            password: hashedPassword
        });

        const token = jwt.sign({ id: user._id, username: user.username },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        );

        res.cookie("token", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "strict",
            maxAge: 24 * 60 * 60 * 1000
        });

        return res.status(201).json({
            success: true,
            message: "User registered successfully",
            user: {
                id: user._id,
                username: user.username,
                email: user.email
            }
        })


    }
    catch (error) {
        console.error("Error in register API:", error);

        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "Username or email already exists"
            });
        }

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
}

export async function userLoginController(req, res) {
    try {
        const { email, password } = req.body;

        if (!email?.trim() || !password) {
            return res.status(400).json({
                success: false,
                message: "Please provide email and password"
            })
        }
        const normalizedEmail = email.trim().toLowerCase();
        const user = await userModel.findOne({ email: normalizedEmail }).select("+password");

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Invalid email address and password"
            })
        };

        if (!user.password) {
            return res.status(409).json({
                success: false,
                message: "Use Google or an email sign-in link for this account."
            })
        };

        const isPasswordValid = await bcrypt.compare(password, user.password);

        if (!isPasswordValid) {
            return res.status(401).json({
                success: false,
                message: "Invalid email address and password"
            })
        };
        const token = jwt.sign(
            { id: user._id, username: user.username },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        );
        res.cookie("token", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "strict",
            maxAge: 24 * 60 * 60 * 1000
        });

        return res.status(200).json({
            success: true,
            message: "User logged in successfully",
            user: {
                id: user._id,
                username: user.username,
                email: user.email
            }
        })
    }
    catch (error) {
        console.error("Error in Login Api:", error.message);
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        })
    }

}

export async function userLogOutController(req, res) {
    try {
        const token = req.cookies.token;

        if (token) {
            await blackListTokenModel.findOneAndUpdate(
                { token },
                { token },
                { upsert: true, new: true }
            );
        };

        res.clearCookie("token", {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "strict"
        });
        return res.status(200).json({
            success: true,
            message: "User Logged Out successfully"
        })

    } catch (error) {
        console.error("Logout Api Error:", error.message)
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        })
    }

}

export async function getMeController(req, res) {
    const user = await userModel.findById(req.user.id);

    res.status(200).json({
        message: "User detailes fetched successfully",
        user: {
            id: user._id,
            username: user.username,
            email: user.email
        },
    })
}

export async function firebaseLoginController(req, res) {
    try {
        const { idToken } = req.body;

        if (!idToken) {
            return res.status(400).json({
                success: false,
                message: "Firebase ID Token is required"
            });
        }

        // 1. Firebase se ID Token verify karein
        const decodedToken = await auth.verifyIdToken(idToken);
        const { email, name, uid } = decodedToken;
        if (!email?.trim() || decodedToken.email_verified !== true) {
            return res.status(401).json({
                success: false,
                message: "A verified email address is required"
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        // 2. Check karein ki user pehle se database mein hai ya nahi
        let user = await userModel.findOne({ email: normalizedEmail });

        if (!user) {
            // Unique username generate karein
            const baseUsername = (name || normalizedEmail.split("@")[0])
                .replace(/\s+/g, "")
                .toLowerCase();
            const uniqueUsername = `${baseUsername}${Math.floor(1000 + Math.random() * 9000)}`;

            user = await userModel.create({
                username: uniqueUsername,
                email: normalizedEmail,
                authProvider: "firebase",
                firebaseUid: uid
            });
        }

        // 3. Aapke existing controllers jaisa exact same JWT payload aur expiry
        const token = jwt.sign(
            { id: user._id, username: user.username },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        );

        // 4. Exact same cookie settings
        res.cookie("token", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "strict",
            maxAge: 24 * 60 * 60 * 1000
        });

        return res.status(200).json({
            success: true,
            message: "Firebase sign-in successful",
            user: {
                id: user._id,
                username: user.username,
                email: user.email
            }
        });

    } catch (error) {
        console.error("Error in Firebase Login API:", error.message);
        return res.status(401).json({
            success: false,
            message: "Invalid or expired Firebase token"
        });
    }
}

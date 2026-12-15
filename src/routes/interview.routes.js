
import express from "express";
import { generateInterviewReportController } from "../controllers/interview.controller.js";
import { authUserMiddleware } from "../middlewares/auth.middleware.js";
import { upload } from "../middlewares/file.middleware.js";

const interviewRouter = express.Router();

/**
 * @swagger
 * tags:
 *   name: Interview
 *   description: AI Interview Preparation APIs
 */

/**
 * @swagger
 * /api/interview:
 *   post:
 *     summary: Generate AI Interview Preparation Report
 *     description: Analyzes candidate resume and job description to generate an AI-powered interview preparation report.
 *     tags: [Interview]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - resume
 *               - selfDescription
 *               - jobDescription
 *             properties:
 *               resume:
 *                 type: string
 *                 example: "Full Stack Developer with React, Node.js and MongoDB experience."
 *               selfDescription:
 *                 type: string
 *                 example: "I am a BCA graduate interested in Full Stack Development."
 *               jobDescription:
 *                 type: string
 *                 example: "We are looking for a Junior Full Stack Developer with React and Node.js skills."
 *     responses:
 *       201:
 *         description: Interview report generated successfully
 *       400:
 *         description: Invalid or missing request data
 *       401:
 *         description: Unauthorized - Invalid or missing token
 *       500:
 *         description: Internal server error
 */

interviewRouter.post("/", authUserMiddleware, upload.single("resume"), generateInterviewReportController);

export default interviewRouter;

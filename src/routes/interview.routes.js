
import express from "express";
import {
    downloadResumeController,
    generateInterviewReportController,
    getAllInterviewReportController,
    getInterviewReportByIdController
} from "../controllers/interview.controller.js";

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
 *     description: Uploads a candidate's resume and analyzes it with their self-description and job description to generate an AI-powered interview preparation report.
 *     tags: [Interview]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - resume
 *               - selfDescription
 *               - jobDescription
 *             properties:
 *               resume:
 *                 type: string
 *                 format: binary
 *                 description: Candidate resume file.
 *               selfDescription:
 *                 type: string
 *                 example: "I am a BCA student interested in Full Stack Development."
 *               jobDescription:
 *                 type: string
 *                 example: "We are looking for a Junior Full Stack Developer with React, Node.js and MongoDB skills."
 *     responses:
 *       201:
 *         description: Interview report generated successfully.
 *       400:
 *         description: Invalid or missing request data.
 *       401:
 *         description: Unauthorized - Invalid or missing token.
 *       500:
 *         description: Internal server error.
 */
interviewRouter.post(
    "/",
    authUserMiddleware,
    upload.single("resume"),
    generateInterviewReportController
);

/**
 * @swagger
 * /api/interview:
 *   get:
 *     summary: Get All Interview Reports
 *     description: Retrieves all interview preparation reports associated with the authenticated user.
 *     tags: [Interview]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Interview reports retrieved successfully.
 *       401:
 *         description: Unauthorized - Invalid or missing token.
 *       404:
 *         description: No interview reports found.
 *       500:
 *         description: Internal server error.
 */
interviewRouter.get(
    "/",
    authUserMiddleware,
    getAllInterviewReportController
);

/**
 * @swagger
 * /api/interview/report/{interviewId}:
 *   get:
 *     summary: Get Interview Report By ID
 *     description: Retrieves a specific interview preparation report using its MongoDB ObjectId.
 *     tags: [Interview]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: interviewId
 *         required: true
 *         description: MongoDB ObjectId of the interview report.
 *         schema:
 *           type: string
 *           example: "675a12bc34de56f789012345"
 *     responses:
 *       200:
 *         description: Interview report retrieved successfully.
 *       400:
 *         description: Invalid interview report ID.
 *       401:
 *         description: Unauthorized - Invalid or missing token.
 *       404:
 *         description: Interview report not found.
 *       500:
 *         description: Internal server error.
 */
interviewRouter.get(
    "/report/:interviewId",
    authUserMiddleware,
    getInterviewReportByIdController
);

/**
 * @swagger
 * /api/interview/report/{interviewId}/resume:
 *   post:
 *     summary: Generate a tailored resume PDF from your interview report
 *     tags: [Interview]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: interviewId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Download the generated resume
 *         content:
 *           application/pdf:
 *             schema:
 *               type: string
 *               format: binary
 *       400:
 *         description: Invalid report ID
 *       401:
 *         description: Authentication required
 *       404:
 *         description: Report not found
 *       422:
 *         description: Missing resume text or job description
 *       500:
 *         description: Resume generation failed
 */
interviewRouter.post("/report/:interviewId/resume", authUserMiddleware, downloadResumeController);

export default interviewRouter;

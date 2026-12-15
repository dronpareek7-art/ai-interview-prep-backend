import generateInterviewReport from "../services/ai.service.js";
import interviewReportModel from "../models/interviewReport.model.js";
import { PDFParse } from "pdf-parse";

export async function generateInterviewReportController(req, res) {
    try {
        const parser = new PDFParse({ data: req.file.buffer });
        const pdfData = await parser.getText();
        const resumeContent = pdfData.text;

        if (!req.file) {
            return res.status(400).json({
                message: "Resume PDF is required"
            });
        }
        const { selfDescription, jobDescription } = req.body;

        if (!jobDescription) {
            return res.status(400).json({ message: "Job description is required" });
        }

        const interViewReportByAi = await generateInterviewReport({
            resume: resumeContent,
            selfDescription,
            jobDescription
        })

        const interViewReport = await interviewReportModel.create({
            user: req.user.id,
            resume: resumeContent,
            selfDescription,
            jobDescription,
            ...interViewReportByAi
        });

        res.status(201).json({
            success: true,
            message: "Interview report generated Successfully",
            interViewReport
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Failed to generate report" });
    }
}
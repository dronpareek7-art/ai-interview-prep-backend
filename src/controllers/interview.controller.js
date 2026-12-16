import generateInterviewReport, { generateResumeHtml } from "../services/ai.service.js";
import { renderResumePdf } from "../services/resumePdf.service.js";
import interviewReportModel from "../models/interviewReport.model.js";
import { PDFParse } from "pdf-parse";
import mongoose from "mongoose";

export async function generateInterviewReportController(req, res) {
    try {
        if (!req.file) {
            return res.status(400).json({
                message: "Resume PDF is required"
            });
        }
        const parser = new PDFParse({ data: req.file.buffer });
        const pdfData = await parser.getText();
        const resumeContent = pdfData.text;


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
        console.error("Resume PDF generation failed", error.name, error.status, error.message);
        res.status(500).json({ message: "Failed to generate report" });
    }
}

export async function getInterviewReportByIdController(req, res) {

    try {
        const { interviewId } = req.params;
        if (!mongoose.Types.ObjectId.isValid(interviewId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid interview ReportId format"
            })
        }

        const interViewReport = await interviewReportModel.findOne({ _id: interviewId, user: req.user.id });

        if (!interViewReport) {
            return res.status(404).json({
                success: false,
                message: "Interview Report Not found"
            })
        }
        res.status(200).json({
            success: true,
            message: "Interview Report Fetched Successfully",
            interViewReport
        })
    }
    catch (error) {
        console.error("Error in InterviewReport By id :", error.message);
        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        })
    }
}

export async function getAllInterviewReportController(req, res) {
    try {
        const interviewReports = await interviewReportModel.find({
            user: req.user.id
        }).sort({ createdAt: -1 }).select("-resume -selfDescription -jobDescription -__v -technicalQuestions -behavioralQuestions -skillGaps");

        return res.status(200).json({
            success: true,
            message: "Interview report fetched Successfully",
            interviewReports
        })
    }
    catch (error) {
        console.log("Error in getAllInterviewReportController :", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        })
    }

}
export async function generateResumePdf({ resume, selfDescription, jobDescription }) {
    const { html } = await generateResumeHtml({ resume, selfDescription, jobDescription });
    return renderResumePdf(html);
}

export async function downloadResumeController(req, res) {
    const { interviewId } = req.params;
    if (!mongoose.isObjectIdOrHexString(interviewId)) {
        return res.status(400).json({ message: "Invalid interview report ID" });
    }
    try {
        const report = await interviewReportModel.findOne({
            _id: interviewId, user: req.user.id
        }).select("resume selfDescription jobDescription").lean();
        if (!report) {
            return res.status(404).json({ message: "Interview report not found" });
        }
        if (!report.resume?.trim() || !report.jobDescription?.trim()) {
            return res.status(422).json({ message: "Resume text and job description are required" });
        }
        const pdf = await generateResumePdf(report);
        return res.set("Cache-Control", "no-store").attachment("resume.pdf").send(pdf);
    } catch (error) {
        console.error("Resume PDF generation failed", error.name, error.status);
        return res.status(500).json({ message: "Failed to generate resume PDF" });
    }
}

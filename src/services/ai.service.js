import dotenv from "dotenv";
dotenv.config();
import { GoogleGenAI } from "@google/genai";
import * as z from "zod";

const MODEL = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";

const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
});

const interviewReportJsonSchema = {
    type: "object",
    properties: {
        matchScore: {
            type: "integer",
            description: "A score between 0 and 100 indicating how well the candidate's profile matches the job description."
        },
        technicalQuestions: {
            type: "array",
            description: "Technical questions that can be asked in the interview along with their intention and how to answer them.",
            items: {
                type: "object",
                properties: {
                    question: { type: "string", description: "The technical question that can be asked in the interview." },
                    intention: { type: "string", description: "The intention of the interviewer behind asking this question." },
                    answer: { type: "string", description: "How to answer this question, what points to cover, what approach to take, etc." }
                },
                required: ["question", "intention", "answer"]
            }
        },
        behavioralQuestions: {
            type: "array",
            description: "Behavioral questions that can be asked in the interview along with their intention and how to answer them.",
            items: {
                type: "object",
                properties: {
                    question: { type: "string", description: "The behavioral question that can be asked in the interview." },
                    intention: { type: "string", description: "The intention of the interviewer behind asking this question." },
                    answer: { type: "string", description: "How to answer this question, what points to cover, what approach to take, etc." }
                },
                required: ["question", "intention", "answer"]
            }
        },
        skillGaps: {
            type: "array",
            description: "List of skill gaps in the candidate's profile along with their severity.",
            items: {
                type: "object",
                properties: {
                    skill: { type: "string", description: "The skill which the candidate is lacking." },
                    severity: {
                        type: "string",
                        enum: ["low", "medium", "high"],
                        description: "The severity of this skill gap."
                    }
                },
                required: ["skill", "severity"]
            }
        },
        preparationPlan: {
            type: "array",
            description: "A day-wise preparation plan for the candidate to prepare for the interview.",
            items: {
                type: "object",
                properties: {
                    day: { type: "integer", description: "The day number in the preparation plan, starting from 1." },
                    focus: { type: "string", description: "The main focus of this day in the preparation plan." },
                    tasks: {
                        type: "array",
                        items: { type: "string" },
                        description: "List of tasks to be done on this day."
                    }
                },
                required: ["day", "focus", "tasks"]
            }
        }
    },
    required: [
        "matchScore",
        "technicalQuestions",
        "behavioralQuestions",
        "skillGaps",
        "preparationPlan"
    ]
};

// Zod schema JSON schema se bana liya (validation ke liye)
const interviewReportSchema = z.fromJSONSchema(interviewReportJsonSchema);

async function generateInterviewReport({ resume, jobDescription, selfDescription }) {
    const prompt = `
You are an expert technical interviewer and career coach.
Generate an interview report for the candidate below.

RESUME:
${resume}

SELF DESCRIPTION:
${selfDescription}

JOB DESCRIPTION:
${jobDescription}

Instructions:
- matchScore must be an integer between 0 and 100.
- Give at least 5 technical questions and 4 behavioral questions, each with intention and answer.
- List the skill gaps with severity (low, medium, high).
- Give a day-wise preparation plan (for 7 days) with tasks for each day.
`;

    const interaction = await ai.interactions.create({
        model: MODEL,
        input: prompt,
        response_format: {
            type: "text",
            mime_type: "application/json",
            schema: interviewReportJsonSchema
        }
    });

    const report = interviewReportSchema.parse(JSON.parse(interaction.output_text));
    return report;
}

export default generateInterviewReport;

// For Testing purpose only:
// const report = await generateInterviewReport({ resume, selfDescription, jobDescription });
// console.log(JSON.stringify(report, null, 2));
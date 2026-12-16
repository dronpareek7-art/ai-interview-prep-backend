import test from "node:test";
import assert from "node:assert/strict";
import { PDFParse } from "pdf-parse";

process.env.GEMINI_API_KEY = "test-only";
const { generateResumePdf } = await import("../src/controllers/interview.controller.js");
const candidate = {
    resume: "Sam Lee",
    selfDescription: "Node.js developer",
    jobDescription: "Backend engineer"
};

function mockGemini(t, output) {
    t.mock.method(globalThis, "fetch", async request => {
        const body = await request.json();
        for (const value of Object.values(candidate)) assert.ok(body.input.includes(value));
        assert.deepEqual(body.response_format.schema.required, ["html"]);
        return Response.json({
            id: "mock",
            status: "completed",
            steps: [{ type: "model_output", content: [{ type: "text", text: JSON.stringify(output) }] }]
        });
    });
}

test("renders a searchable resume PDF without script content", async t => {
    mockGemini(t, { html: "<h1>Sam Lee</h1><script>unwanted()</script><p>Node.js developer</p>" });
    const pdf = await generateResumePdf(candidate);
    assert.equal(pdf.subarray(0, 5).toString(), "%PDF-");
    const parser = new PDFParse({ data: pdf });
    t.after(() => parser.destroy());
    const { text } = await parser.getText();
    assert.match(text, /Sam Lee/);
    assert.match(text, /Node\.js developer/);
    assert.doesNotMatch(text, /unwanted/);
});

test("rejects additional AI response fields", async t => {
    mockGemini(t, { html: "<p>Sam Lee</p>", extra: true });
    await assert.rejects(generateResumePdf(candidate), { name: "ZodError" });
});

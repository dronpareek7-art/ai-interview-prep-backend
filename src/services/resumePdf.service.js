import puppeteer from "puppeteer";
import sanitizeHtml from "sanitize-html";

export async function renderResumePdf(html) {
    const content = sanitizeHtml(html, {
        allowedTags: ["h1", "h2", "h3", "p", "strong", "em", "ul", "li", "br"],
        allowedAttributes: {}
    });
    if (!sanitizeHtml(content, { allowedTags: [] }).trim()) {
        throw new Error("Generated resume contains no text");
    }

 const browser = await puppeteer.launch({
  args: ["--no-sandbox", "--disable-setuid-sandbox"],
});
    try {
        const page = await browser.newPage();
        await page.setJavaScriptEnabled(false);
        await page.setContent(`<!doctype html><html lang="en"><head>
            <meta charset="utf-8">
            <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'">
            <title>Resume</title>
            <style>
                body { margin: 0; color: #172437; font: 10.5pt/1.4 Arial, sans-serif; overflow-wrap: anywhere; }
                h1, h2, h3 { break-after: avoid; margin: 10pt 0 3pt; }
                h1 { font-size: 22pt; margin-top: 0; }
                h2 { color: #15516b; font-size: 13pt; border-bottom: 1px solid #b6cbd5; }
                h3 { font-size: 11pt; }
                p, ul { margin: 3pt 0; }
                ul { padding-left: 16pt; }
                li { break-inside: avoid; }
            </style>
        </head><body>${content}</body></html>`);
        const pdf = await page.pdf({
            format: "A4",
            margin: { top: "15mm", bottom: "15mm", left: "17mm", right: "17mm" }
        });
        return Buffer.from(pdf);
    } finally {
        await browser.close();
    }
}

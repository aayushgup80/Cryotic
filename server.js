
import "dotenv/config";
import express from "express";
import OpenAI from "openai";
import PDFDocument from "pdfkit";
import { WebSocketServer, WebSocket } from "ws";
import { createServer } from "http";

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static("public"));

// ─────────────────────────────────────────────
// NVIDIA NIM CONFIGURATION
// ─────────────────────────────────────────────

if (!process.env.NVIDIA_API_KEY) {
  console.error("WARNING: NVIDIA_API_KEY is missing from .env");
}

const nvidia = new OpenAI({
  apiKey: process.env.NVIDIA_API_KEY || "missing-api-key",
  baseURL: "https://integrate.api.nvidia.com/v1"
});

const NVIDIA_MODEL =
  process.env.NVIDIA_MODEL ||
  "nvidia/nemotron-3.5-super-vl-120b-a12b";

const SYSTEM_PROMPT = `
You are IdeaForgr AI, an expert startup and innovation assistant.

Help users develop, evaluate, compare, and communicate ideas.

Be practical, structured, honest, and specific.
Do not invent facts, sources, market statistics, or research findings.
Clearly distinguish assumptions from verified information.
`;

// Shared NVIDIA completion function
async function generateAIResponse(prompt, systemPrompt = SYSTEM_PROMPT) {
  if (!process.env.NVIDIA_API_KEY) {
    throw new Error("NVIDIA_API_KEY is not configured.");
  }

  const completion = await nvidia.chat.completions.create({
    model: NVIDIA_MODEL,
    messages: [
      {
        role: "system",
        content: systemPrompt
      },
      {
        role: "user",
        content: prompt
      }
    ],
    temperature: 0.7,
    top_p: 0.95,
    max_tokens: 4096,
    stream: false
  });

  const reply = completion.choices?.[0]?.message?.content;

  if (!reply) {
    throw new Error("NVIDIA returned an empty response.");
  }

  return reply;
}

// ─────────────────────────────────────────────
// /ask — Standard NVIDIA chat
// ─────────────────────────────────────────────

app.post("/ask", async (req, res) => {
  try {
    const { prompt } = req.body;

    if (!prompt) {
      return res.status(400).json({
        reply: "Ask me something!"
      });
    }

    const reply = await generateAIResponse(prompt);

    res.json({ reply });

  } catch (err) {
    console.error("[NVIDIA /ask]", err.message);

    const status = err.status || err.statusCode;

    const message =
      status === 429
        ? "NVIDIA rate limit reached. Please try again shortly."
        : status === 401 || status === 403
          ? "NVIDIA authentication failed. Check your API key and model access."
          : "Error talking to NVIDIA AI. Please try again.";

    res.status(500).json({ reply: message });
  }
});

// ─────────────────────────────────────────────
// /ask-grounded — NVIDIA research assistant
// TEMPORARY: Firecrawl will provide live research
// in the next integration phase.
// ─────────────────────────────────────────────

app.post("/ask-grounded", async (req, res) => {
  try {
    const { prompt } = req.body;

    if (!prompt) {
      return res.status(400).json({
        reply: "No prompt provided."
      });
    }

    const researchPrompt = `
You are the research assistant inside IdeaForgr AI.

IMPORTANT:
You do not currently have live web-search access.
Do not pretend that you searched the internet.
Do not invent sources, URLs, statistics, or current market data.

If information requires current verification, clearly say so.

User's research request:
${prompt}
`;

    const reply = await generateAIResponse(researchPrompt);

    res.json({ reply });

  } catch (err) {
    console.error("[NVIDIA /ask-grounded]", err.message);

    res.status(500).json({
      reply: "Research request failed. Please try again."
    });
  }
});

// ─────────────────────────────────────────────
// /export-pdf — PDF generation
// ─────────────────────────────────────────────

app.post("/export-pdf", async (req, res) => {
  try {
    const { ideaName, tabs, saved } = req.body;

    const safeIdeaName = String(ideaName || "idea")
      .replace(/[\\/:*?"<>|]/g, "-")
      .replace(/\s+/g, "-");

    res.setHeader("Content-Type", "application/pdf");

    res.setHeader(
      "Content-Disposition",
      `attachment; filename="${safeIdeaName}-IdeaForgr.pdf"`
    );

    const doc = new PDFDocument({
      margin: 50,
      size: "A4",
      info: {
        Title: `${ideaName || "Untitled Idea"} — IdeaForgr AI`,
        Author: "IdeaForgr AI"
      },
      bufferPages: true
    });

    doc.pipe(res);

    const divider = () => {
      doc.moveDown(0.4)
        .moveTo(50, doc.y)
        .lineTo(doc.page.width - 50, doc.y)
        .strokeColor("#2a2a4a")
        .lineWidth(0.5)
        .stroke()
        .moveDown(0.4);
    };

    // Cover page
    doc.rect(0, 0, doc.page.width, doc.page.height)
      .fill("#04040c");

    doc.rect(0, 0, doc.page.width, 3)
      .fill("#6366f1");

    doc.rect(0, 0, doc.page.width, 200)
      .fill("#0a0a22");

    doc.fillColor("#6366f1")
      .fontSize(9)
      .font("Helvetica-Bold")
      .text("IDEAFORGR AI", 50, 60, {
        characterSpacing: 4
      });

    doc.fillColor("#eef0ff")
      .fontSize(30)
      .font("Helvetica-Bold")
      .text(ideaName || "Untitled Idea", 50, 80, {
        width: doc.page.width - 100
      });

    doc.fillColor("#4e536b")
      .fontSize(9)
      .font("Helvetica")
      .text(
        new Date().toLocaleDateString("en-US", {
          year: "numeric",
          month: "long",
          day: "numeric"
        }),
        50,
        150
      );

    // Workspace tabs
    for (const [tabName, messages] of Object.entries(tabs || {})) {
      if (!messages?.length) continue;

      doc.addPage();

      doc.rect(0, 0, doc.page.width, doc.page.height)
        .fill("#04040c");

      doc.rect(0, 0, doc.page.width, 3)
        .fill("#6366f1");

      doc.fillColor("#818cf8")
        .fontSize(8)
        .font("Helvetica-Bold")
        .text(tabName.toUpperCase(), 50, 28, {
          characterSpacing: 2.5
        });

      doc.fillColor("#eef0ff")
        .fontSize(18)
        .font("Helvetica-Bold")
        .text(tabName, 50, 42);

      divider();

      for (const msg of messages) {
        if (!msg.text?.trim()) continue;

        if (msg.role === "user") {
          doc.fillColor("#4e536b")
            .fontSize(7.5)
            .font("Helvetica-Bold")
            .text("YOU", { align: "right" });

          doc.fillColor("#9399b2")
            .fontSize(10)
            .font("Helvetica")
            .text(msg.text, {
              align: "right",
              width: doc.page.width - 100
            });

        } else {
          doc.fillColor("#818cf8")
            .fontSize(7.5)
            .font("Helvetica-Bold")
            .text("IDEAFORGR AI");

          doc.fillColor("#eef0ff")
            .fontSize(10)
            .font("Helvetica")
            .text(msg.text, {
              width: doc.page.width - 100
            });
        }

        doc.moveDown(0.5);
      }
    }

    // Saved results appendix
    if (saved?.length) {
      doc.addPage();

      doc.rect(0, 0, doc.page.width, doc.page.height)
        .fill("#04040c");

      doc.rect(0, 0, doc.page.width, 3)
        .fill("#ff7a1a");

      doc.fillColor("#ff7a1a")
        .fontSize(8)
        .font("Helvetica-Bold")
        .text("APPENDIX", 50, 28, {
          characterSpacing: 2.5
        });

      doc.fillColor("#eef0ff")
        .fontSize(18)
        .font("Helvetica-Bold")
        .text("Saved Results", 50, 42);

      divider();

      for (const item of saved) {
        doc.fillColor("#818cf8")
          .fontSize(9)
          .font("Helvetica-Bold")
          .text(`${item.title} · ${item.time}`);

        doc.fillColor("#9399b2")
          .fontSize(9)
          .font("Helvetica")
          .text(item.text || "", {
            width: doc.page.width - 100
          });

        doc.moveDown(0.8);
        divider();
      }
    }

    // Page numbers
    const range = doc.bufferedPageRange();

    for (let i = 0; i < range.count; i++) {
      doc.switchToPage(i);

      doc.fillColor("#2a2a4a")
        .fontSize(7.5)
        .font("Helvetica")
        .text(
          `IdeaForgr AI · Page ${i + 1} of ${range.count}`,
          50,
          doc.page.height - 28,
          {
            align: "center",
            width: doc.page.width - 100
          }
        );
    }

    doc.end();

  } catch (err) {
    console.error("[PDF ERROR]", err.message);

    if (!res.headersSent) {
      res.status(500).json({
        error: "PDF generation failed."
      });
    }
  }
});

// ─────────────────────────────────────────────
// LIVE VOICE — Temporarily disabled
// No Gemini dependency.
// ─────────────────────────────────────────────

const httpServer = createServer(app);

const wss = new WebSocketServer({
  server: httpServer,
  path: "/live"
});

wss.on("connection", (browserWs) => {
  console.log("[live] Connection received. Voice is temporarily disabled.");

  const send = (data) => {
    if (browserWs.readyState === WebSocket.OPEN) {
      browserWs.send(JSON.stringify(data));
    }
  };

  browserWs.on("message", (raw) => {
    let msg;

    try {
      msg = JSON.parse(raw);
    } catch {
      return;
    }

    if (msg.type === "start") {
      send({
        type: "error",
        message: "Live voice is temporarily unavailable. NVIDIA text chat is active."
      });
    }

    if (msg.type === "stop") {
      send({ type: "closed" });
    }
  });
});

// ─────────────────────────────────────────────
// START SERVER
// ─────────────────────────────────────────────

httpServer.listen(PORT, () => {
  console.log(`\nIdeaForgr AI → http://localhost:${PORT}`);
  console.log(`NVIDIA model: ${NVIDIA_MODEL}`);
  console.log("  /ask              NVIDIA chat");
  console.log("  /ask-grounded     NVIDIA research assistant (no live search yet)");
  console.log("  /export-pdf       PDF export");
  console.log("  /live             Voice temporarily disabled\n");
});

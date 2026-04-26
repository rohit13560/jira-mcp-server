import "dotenv/config";
import express from "express";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { JiraClient } from "./jira-client.js";
import { registerTools } from "./tools.js";

const PORT = process.env.PORT || 3000;

const app = express();
app.use(express.json());

// Health check endpoint
app.get("/health", (_req, res) => {
  res.json({ status: "ok", server: "jira-mcp-server", version: "1.0.0" });
});

// Stateless Streamable HTTP — new server instance per request (MCP spec 2025-03-26)
app.all("/mcp", async (req, res) => {
  let server;
  let transport;

  try {
    const jira = new JiraClient();

    server = new McpServer({
      name: "jira-mcp-server",
      version: "1.0.0",
    });

    registerTools(server, jira);

    transport = new StreamableHTTPServerTransport({
      sessionIdGenerator: undefined, // stateless mode
    });

    await server.connect(transport);
    await transport.handleRequest(req, res, req.body);
  } catch (err) {
    if (!res.headersSent) {
      res.status(500).json({
        jsonrpc: "2.0",
        error: { code: -32603, message: err.message },
        id: null,
      });
    }
  } finally {
    res.on("finish", () => {
      if (server) server.close().catch(() => {});
    });
  }
});

app.listen(PORT, () => {
  console.log(`Jira MCP Server running on port ${PORT}`);
  console.log(`MCP endpoint: http://localhost:${PORT}/mcp`);
  console.log(`Health check: http://localhost:${PORT}/health`);
});

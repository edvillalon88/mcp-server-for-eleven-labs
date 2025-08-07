// server-sse.ts
import * as path from "path";
import * as dotenv from "dotenv";

import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, "../.env"), quiet: true });

import express, { Request, Response } from "express";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { SSEServerTransport } from "@modelcontextprotocol/sdk/server/sse.js";
import { z } from "zod";
import  { explicarFunciones } from "./tools/index.js";
import { CallToolResult } from "@modelcontextprotocol/sdk/types";
// Crear un servidor MCP
const server = new McpServer({
  name: "example-server",
  version: "1.0.0",
});

const app = express();

const transports: { [sessionId: string]: SSEServerTransport } = {};

app.get("/sse", async (_: Request, res: Response) => {
  const transport = new SSEServerTransport("/messages", res);
  transports[transport.sessionId] = transport;
  res.on("close", () => {
    delete transports[transport.sessionId];
  });
  await server.connect(transport);
});

app.post("/messages", async (req: Request, res: Response) => {
  const sessionId = req.query.sessionId as string;
  const transport = transports[sessionId];
  if (transport) {
    await transport.handlePostMessage(req, res);
  } else {
    res.status(400).send("No se encontró transporte para sessionId");
  }
});

server.tool(
    "explicarFuncion",
    {
        title: "Explicar función",
        description: "Devuelve una explicación de la función proporcionada",
        inputSchema: { functionCode: z.string() }
    },
    ({ functionCode }) => explicarFunciones({ functionCode }) as Promise<CallToolResult>
);



app.listen(3001);
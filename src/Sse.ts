import * as dotenv from "dotenv";
dotenv.config({ quiet: true });
import * as path from "path";
import { fileURLToPath } from 'url';
import express, { Request, Response } from "express";
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
// Siempre carga el .env desde la raíz, incluso si ejecutas desde dist/


import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { SSEServerTransport } from "@modelcontextprotocol/sdk/server/sse.js";

import  { datosTools } from "./tools/index.js";
import { McpTool } from "./tools/types.js";




const server = new McpServer({
    name: "mcp-elevenlabs",
    version: "1.0.2",
})

const registerTool = server.registerTool.bind(server) as (
  name: string,
  meta: {
    title: string
    description: string
    inputSchema: any
  },
  handler: (args: any) => Promise<any>
) => void;

datosTools.forEach((item:McpTool)=>{
    registerTool(
      item.name,
      {
        title: item.title,
        description: item.description,
        inputSchema: item.inputSchema
      },
      item.function
    );

})

export default server;
import * as dotenv from "dotenv";
dotenv.config({ quiet: true });
import * as path from "path";


import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
// Siempre carga el .env desde la raíz, incluso si ejecutas desde dist/


import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";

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


async function main() {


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
  
  const transport = new StdioServerTransport();
  await server.connect(transport);

}

main().catch(console.error);
import * as path from "path";
import * as dotenv from "dotenv";

import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
// Siempre carga el .env desde la raíz, incluso si ejecutas desde dist/
dotenv.config({ path: path.resolve(__dirname, "../.env"), quiet: true });

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import  { extraerFunciones, explicarFunciones, leerArchivos, listarArchivos } from "./tools/index.js";
import { CallToolResult } from "@modelcontextprotocol/sdk/types";


async function main() {

  const server = new McpServer({
    name: "mi-mcp-ejemplo",
    version: "1.0.2",
  });

  server.registerTool(
    "listarArchivo",
    {
      title: "Listar archivos",
      description: "Lista archivos con extensión .js, .ts o .jsx en un proyecto",
      inputSchema: { basePath: z.string() }
    },
    ({ basePath }) => listarArchivos({ basePath }) as Promise<CallToolResult>
  );

  server.registerTool(
    "leerArchivo",
    {
      title: "Leer archivo",
      description: "Lee el contenido de un archivo de texto",
      inputSchema: { path: z.string() }
    },
    ({ path }) => leerArchivos({ path }) as Promise<CallToolResult>
  );

  server.registerTool(
    "extraerFunciones",
    {
      title: "Extraer funciones",
      description: "Extrae funciones del código fuente",
      inputSchema: { code: z.string() }
    },
    ({ code }) => extraerFunciones({ functionCode: code }) as Promise<CallToolResult>
  );

  server.registerTool(
    "explicarFuncion",
    {
      title: "Explicar función",
      description: "Devuelve una explicación de la función proporcionada",
      inputSchema: { functionCode: z.string() }
    },
    ({ functionCode }) => explicarFunciones({ functionCode }) as Promise<CallToolResult>
  );


  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch(console.error);
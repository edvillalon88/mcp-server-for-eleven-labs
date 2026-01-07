
import obtenerProductos from "./obtenerProductos.js";
import { CallToolResult } from "@modelcontextprotocol/sdk/types";
import { z, ZodTypeAny } from "zod";
import { McpTool } from "./types.js";
export { obtenerProductos };
const ObtenerProductosSchema = z.object({
  query: z.string()
})
export const datosTools:McpTool[] = [
    {
        name: "obtenerProductos",
        title: "Obtener productos",
        description: "Herramientas para obtener los productos a analizar",
        inputSchema: ObtenerProductosSchema as ZodTypeAny,
        function: ({ query }: z.infer<typeof ObtenerProductosSchema>) => obtenerProductos({ query }) as Promise<CallToolResult>
    }
]
import { ZodTypeAny } from "zod"

export type McpTool = {
  name: string
  title: string
  description: string
  inputSchema: ZodTypeAny
  function: (args: any) => Promise<any>
}
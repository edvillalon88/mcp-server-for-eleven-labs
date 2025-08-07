import fs from 'fs/promises';
export default async function leerArchivos({ path  }:{ path:string }): Promise<iToolResponse> {
    const contenido = await fs.readFile(path, "utf-8");
    return {
      content: [{ type: "text", text: contenido }]
    };
}
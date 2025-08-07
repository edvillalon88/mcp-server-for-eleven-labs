
import fs from 'fs/promises';

export default async function listarArchivos({ basePath }:{ basePath:string }): Promise<iToolResponse> {
    const entries = await fs.readdir(basePath, { withFileTypes: true });
    const files = entries
      .filter(e => e.isFile() && /\.(ts|js|jsx)$/.test(e.name))
      .map(e => e.name);

    return {
      content: [{ type: "text", text: files.join("\n") }]
    };
}
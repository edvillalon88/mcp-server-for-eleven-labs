export default async function extraerFunciones({ code  }:{ code:string }): Promise<iToolResponse> {
    const funciones = [...code.matchAll(/function\s+(\w+)\s*\(/g)].map(
      (m) => m[1]
    );
    return {
      content: [{ type: "text", text: funciones.join("\n") }]
    };
}
import { pipeline } from "@xenova/transformers";
import { es } from "./elastic.js";
import axios from "axios";
let extractor: any;
const LLM_URL = "http://localhost:1234/v1/chat/completions"
export async function embed(text: string): Promise<number[]> {
  if (!extractor) {
    extractor = await pipeline(
      "feature-extraction",
      "Xenova/all-MiniLM-L6-v2"
    );
  }

  const output = await extractor(text, {
    pooling: "mean",
    normalize: true,
  });

  return Array.from(output.data);
}

const retriveContext = async (query:string, k:number = 5):Promise<any[]>=>{
    try {
        const vector = await embed(query);

        const response = await es.search({
            index: "",
            query: {
                knn: {
                    field: "embedding",
                    query_vector: vector,
                    k,
                    num_candidates: 50,
                },
            },
        });

        return response.hits.hits.map(
            (hit: any) =>({
                idProducto: hit._source.idProducto,
                Precio: hit._source.precioConIVA,
                descripcion: hit._source.descripcion,
                descripcionLarga: hit._source.descripcionLarga,
                ingredientes: hit._source.ingredientes,
                marca: hit._source.marca,
                especificaciones: hit._source.especificaciones
            })
        );
    } catch (error) {
        throw "Error al obtener contexto desde ElasticSearch";
    }
    
}

const llmRequest = async (query:string, context: string[]):Promise<string>=>{
    try {
        const systmPrompt = `
    Reglas importantes:
    - Responde preguntas usando SOLO el contexto.
    - Si la respuesta no está en el contexto, responde exactamente: "No lo sé".
    - Genera respuesta en lenguaje natural comprensibles para un niño
    Contexto:
    ${context.map((c, i) => `[${i + 1}] ${c}`).join("\n")}
    `
        const response = await axios.post(
            LLM_URL,
            {
                model: "qwen2.5-3b-instruct",
                messages: [
                    {
                        role: "system",
                        content: systmPrompt
                    },
                    {
                        role: "user",
                        content: query
                    }
                ],
                temperature: 0.2
            },
            {
                headers: {
                    "Content-Type": "application/json"
                }
            }
        )
        return response.data.choices[0].message.content;

    } catch (error) {
        throw "Error al comunicarse con el LLM";
    }
}

export default async function obtenerProductos({ query }:{ query:string }): Promise<iToolResponse> {
    try{
        //hacer retrieve para obtener contexto de productos
        const contexts:any[] = await retriveContext(query);
        const responseFromLLM = await llmRequest(query, contexts.map((p:any) => `
Producto:
- idProducto: ${p.idProducto}
- Precio: ${p.Precio}
- Nombre: ${p.descripcion}
- Marca: ${p.marca ?? "N/A"}
- Clasificación: ${p.clasificacion ?? "N/A"}
- Descripción: ${p.descripcionLarga ?? p.descripcion}
- Especificaciones: ${p.especificaciones}
`.trim()));
        
        return {
            content: [{
                type: "text",
                text: responseFromLLM
            }]
        };
    
    }catch(err){
        return {
            content: [{
                type: "text",
                text: `Error: ${err}`
            }]
        };
    }
}
   
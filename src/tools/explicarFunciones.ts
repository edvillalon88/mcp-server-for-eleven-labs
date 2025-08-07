import { OpenAI } from "openai";

export default async function explicarFunciones({ functionCode }:{ functionCode:string }): Promise<iToolResponse> {

    const openai = new OpenAI({
        apiKey: process.env.OPENAI_API_KEY
    });

    const respuesta = await openai.chat.completions.create({
        model: "gpt-4",
        messages: [
            { role: "system", content: "Eres un experto en JavaScript." },
            { role: "user", content: `Explica qué hace esta función:\n\n${functionCode}` }
        ],
        temperature: 0.2
    });

    const explicacion = respuesta?.choices?.[0]?.message?.content ?? "No se pudo generar una explicación.";

    return {
        content: [{
            type: "text",
            text: explicacion
        }]
    };
}
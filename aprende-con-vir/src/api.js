import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function getTopics(grade, subject) {
  const prompt = `
    Como experto en educación primaria en España, genera una lista MUY DETALLADA de temas y subtemas para la asignatura de ${subject} de ${grade}º de primaria.
    
    Por ejemplo, si es Matemáticas, no pongas solo "Suma", pon subtemas específicos como:
    - Sumas sin llevadas
    - Sumas con llevadas
    - Restas sin llevadas
    - Restas con llevadas
    - Multiplicación por una cifra
    - Divisiones exactas
    - etc.
    
    Devuelve un JSON con un array de objetos con id, title y description corta (máximo 15 temas).
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              title: { type: Type.STRING },
              description: { type: Type.STRING }
            },
            required: ["id", "title", "description"]
          }
        }
      }
    });

    return JSON.parse(response.text);
  } catch (error) {
    console.error("Error fetching topics:", error);
    throw error;
  }
}

export async function getTopicContent(grade, subject, topicTitle) {
  const prompt = `
    Genera contenido educativo EXTREMADAMENTE COMPLETO para el tema "${topicTitle}" de la asignatura ${subject} para ${grade}º de primaria.
    
    Necesito EXACTAMENTE:
    1. Una introducción breve y clara (Markdown).
    2. Una URL de video de YouTube educativa real sobre este tema (ej. de canales como Happy Learning, Eduteca, etc.).
    3. 20 preguntas tipo test (4 opciones, 1 correcta).
    4. 5 preguntas de unir (3-4 parejas cada una).
    5. 5 preguntas de rellenar huecos.
    6. 40 preguntas para un examen final (mezcla de tipos).
    
    Asegúrate de que el lenguaje sea adecuado para un niño de ${grade}º de primaria.
    Devuelve un JSON con: introduction, videoUrl, practiceQuestions (array de 30), examQuestions (array de 40).
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            introduction: { type: Type.STRING },
            videoUrl: { type: Type.STRING },
            practiceQuestions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  type: { type: Type.STRING, enum: ["test", "match", "fill"] },
                  question: { type: Type.STRING },
                  options: { type: Type.ARRAY, items: { type: Type.STRING } },
                  correctAnswer: { type: Type.STRING },
                  pairs: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        left: { type: Type.STRING },
                        right: { type: Type.STRING }
                      }
                    }
                  },
                  textBefore: { type: Type.STRING },
                  textAfter: { type: Type.STRING }
                },
                required: ["id", "type", "question"]
              }
            },
            examQuestions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  type: { type: Type.STRING, enum: ["test", "match", "fill"] },
                  question: { type: Type.STRING },
                  options: { type: Type.ARRAY, items: { type: Type.STRING } },
                  correctAnswer: { type: Type.STRING },
                  pairs: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        left: { type: Type.STRING },
                        right: { type: Type.STRING }
                      }
                    }
                  },
                  textBefore: { type: Type.STRING },
                  textAfter: { type: Type.STRING }
                },
                required: ["id", "type", "question"]
              }
            }
          },
          required: ["introduction", "videoUrl", "practiceQuestions", "examQuestions"]
        }
      }
    });

    const data = JSON.parse(response.text);
    return data;
  } catch (error) {
    console.error("Error fetching topic content:", error);
    throw error;
  }
}

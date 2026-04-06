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

export async function getTopicIntroAndVideo(grade, subject, topicTitle) {
  const prompt = `
    Genera una introducción educativa y busca un video de YouTube para el tema "${topicTitle}" de ${subject} para ${grade}º de primaria.
    
    1. Una introducción breve y clara (Markdown).
    2. Una URL de video de YouTube educativa real sobre este tema.
    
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
             videoUrl: { type: Type.STRING }
          },
          required: ["introduction", "videoUrl"]
        }
      }
    });
    return JSON.parse(response.text);
  } catch (error) {
    console.error("Error fetching intro/video:", error);
    throw error;
  }
}
export async function getPracticeQuestions(grade, subject, topicTitle) {
  const prompt = `
    Genera 30 preguntas de práctica para el tema "${topicTitle}" de ${subject} para ${grade}º de primaria.
    
    Necesito EXACTAMENTE:
    - 20 preguntas tipo test (4 opciones, 1 correcta).
    - 5 preguntas de unir (3-4 parejas cada una).
    - 5 preguntas de rellenar huecos.
    
    Devuelve un JSON con un array "practiceQuestions" de 30 objetos con id, type (test, match, fill), question, options, correctAnswer, pairs, textBefore, textAfter.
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
export async function getPracticeQuestions(grade, subject, topicTitle) {
  const prompt = `
    Genera 30 preguntas de práctica para el tema "${topicTitle}" de ${subject} para ${grade}º de primaria.
    
    Necesito EXACTAMENTE:
    - 20 preguntas tipo test (4 opciones, 1 correcta).
    - 5 preguntas de unir (3-4 parejas cada una).
    - 5 preguntas de rellenar huecos.
    
    Devuelve un JSON con un array "practiceQuestions" de 30 objetos con id, type (test, match, fill), question, options, correctAnswer, pairs, textBefore, textAfter.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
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
              }
            },
                                                     required: ["practiceQuestions"]
        }
      }
    });
    return JSON.parse(response.text).practiceQuestions;
  } catch (error) {
    console.error("Error fetching practice questions:", error);
    throw error;
  }
}

export async function getExamQuestions(grade, subject, topicTitle) {
  const prompt = `
    Genera 40 preguntas de examen final para el tema "${topicTitle}" de ${subject} para ${grade}º de primaria.
    
    Mezcla tipos: test, unir y rellenar.
    
    Devuelve un JSON con un array "examQuestions" de 40 objetos con id, type, question, options, correctAnswer, pairs, textBefore, textAfter.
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
          required: ["examQuestions"]
        }
      }
    });
  return JSON.parse(response.text).examQuestions;
  } catch (error) {
    console.error("Error fetching exam questions:", error);
    throw error;
  }
}

export async function getTopicContent(grade, subject, topicTitle) {
  // This function now orchestrates the smaller calls to avoid truncation
  try {
    const [introData, practiceQuestions, examQuestions] = await Promise.all([
      getTopicIntroAndVideo(grade, subject, topicTitle),
      getPracticeQuestions(grade, subject, topicTitle),
      getExamQuestions(grade, subject, topicTitle)
    ]);

    return {
      ...introData,
      practiceQuestions,
      examQuestions
    };
  } catch (error) {
    console.error("Error fetching full topic content:", error);
    throw error;
  }
}

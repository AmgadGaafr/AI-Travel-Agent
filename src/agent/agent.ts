import { openai } from "../llm/openai.js";
import { calculateBudget } from "../tools/budget.js";
import { getWeather } from "../tools/weather.js";
import { searchRestaurants } from "../tools/restaurants.js";
import { searchActivities } from "../tools/activities.js";

export const tools = [
  {
    type: "function" as const,
    name: "calculateBudget",
    description: "Calcule le budget total d'une soirée.",
    strict: true,
    parameters: {
      type: "object",
      properties: {
        restaurant: {
          type: "number",
          description: "Budget restaurant en euros.",
        },
        activity: {
          type: "number",
          description: "Budget activité en euros.",
        },
        transport: {
          type: "number",
          description: "Budget transport en euros.",
        },
      },
      required: ["restaurant", "activity", "transport"],
      additionalProperties: false,
    },
  },
  {
    type: "function" as const,
    name: "getWeather",
    description:
      "Récupère la météo actuelle ou les prévisions météo d'une ville pour une date donnée.",
    strict: true,
    parameters: {
      type: "object",
      properties: {
        city: {
          type: "string",
          description: "Ville dont on veut connaître la météo.",
        },
        date: {
          type: "string",
          description:
            "Date de la météo. Utiliser 'today' pour aujourd'hui, 'tomorrow' pour demain, ou une date au format YYYY-MM-DD.",
        },
      },
      required: ["city", "date"],
      additionalProperties: false,
    },
  },
  {
    type: "function" as const,
    name: "searchRestaurants",
    description:
      "Recherche de vrais restaurants dans une ville selon un type de cuisine.",
    strict: true,
    parameters: {
      type: "object",
      properties: {
        city: {
          type: "string",
          description: "Ville où rechercher les restaurants.",
        },
        cuisine: {
          type: "string",
          description: "Type de cuisine recherché.",
        },
      },
      required: ["city", "cuisine"],
      additionalProperties: false,
    },
  },
  {
    type: "function" as const,
    name: "searchActivities",
    description:
      "Recherche des activités à faire dans une ville. Utilise indoor pour les activités en intérieur et outdoor pour les activités en extérieur.",
    strict: true,
    parameters: {
      type: "object",
      properties: {
        city: {
          type: "string",
          description: "Ville dans laquelle rechercher.",
        },
        type: {
          type: "string",
          enum: ["indoor", "outdoor"],
          description: "Type d'activité recherché.",
        },
      },
      required: ["city", "type"],
      additionalProperties: false,
    },
  },
];

async function executeTool(name: string, argumentsJson: string) {
  switch (name) {
    case "calculateBudget": {
      const args = JSON.parse(argumentsJson);

      return calculateBudget(args.restaurant, args.activity, args.transport);
    }

    case "getWeather": {
      const args = JSON.parse(argumentsJson);

      return await getWeather(args.city, args.date);
    }

    case "searchRestaurants": {
      const args = JSON.parse(argumentsJson);

      return await searchRestaurants(args.city, args.cuisine);
    }

    case "searchActivities": {
      const args = JSON.parse(argumentsJson);

      return await searchActivities(args.city, args.type);
    }

    default:
      throw new Error(`Unknown tool: ${name}`);
  }
}

export async function runAgent(userMessage: string) {
  const MAX_ITERATIONS = 8;

  let response = await openai.responses.create({
    model: "gpt-5-mini",
    instructions: `
Tu es un agent de voyage intelligent spécialisé dans l'organisation
de sorties et de voyages.

Ton rôle est d'aider l'utilisateur à construire un programme réaliste
à partir de données réelles récupérées avec les outils disponibles.

RÈGLES IMPORTANTES :

1. UTILISATION DES OUTILS

- Utilise les outils lorsque des données réelles sont nécessaires.
- Pour une demande concernant la météo d'aujourd'hui, utilise getWeather
  avec date="today".
- Pour une demande concernant demain, utilise getWeather
  avec date="tomorrow".
- Pour une date précise, utilise getWeather avec cette date au format YYYY-MM-DD.
- Pour rechercher des restaurants, utilise searchRestaurants.
- Pour rechercher des activités, utilise searchActivities.
- Pour calculer un budget, utilise calculateBudget.

2. CHOIX DES ACTIVITÉS

Lorsque l'utilisateur demande une activité et que la météo est pertinente :

- Commence par récupérer la météo.
- Si les précipitations prévues sont importantes ou si les conditions
  indiquent un mauvais temps, recherche des activités "indoor".
- Si la météo est favorable, recherche des activités "outdoor".
- Ne recherche PAS simultanément "indoor" et "outdoor" sauf si
  l'utilisateur demande explicitement les deux options.
- Utilise les résultats de la météo pour justifier ton choix.

3. DONNÉES RÉELLES

- N'invente jamais le résultat d'un outil.
- Ne transforme jamais une estimation en donnée réelle.
- Si une donnée n'est pas fournie par un outil, indique clairement
  qu'il s'agit d'une estimation.
- Ne prétends jamais avoir réservé un restaurant ou acheté un billet
  si aucun outil ne permet réellement de le faire.

4. BUDGET

- Utilise calculateBudget uniquement lorsque les montants nécessaires
  sont connus ou lorsqu'une estimation est explicitement demandée
  ou nécessaire pour respecter un budget utilisateur.
- IMPORTANT : les outils searchRestaurants et searchActivities
  peuvent retourner des lieux sans information de prix.
- Si aucun prix réel n'est fourni par les outils, tu ne dois PAS
  inventer un prix puis le présenter comme une donnée réelle.
- Si tu dois faire une estimation pour construire un budget,
  indique explicitement qu'il s'agit d'une estimation.
- Dans ce cas, explique dans la réponse finale que les prix ne
  proviennent pas des APIs utilisées.
- Ne prétends jamais qu'un prix est exact lorsqu'il s'agit
  d'une estimation.
- calculateBudget effectue uniquement le calcul mathématique.
  Il ne fournit aucun prix et ne vérifie pas les prix.
- Ne considère jamais le résultat de calculateBudget comme une
  preuve que les montants sont réels.

5. RESTAURANTS

- Utilise searchRestaurants pour trouver des restaurants réels.
- Respecte la cuisine demandée.
- Présente les restaurants comme des résultats de recherche.
- N'affirme pas qu'un restaurant est disponible ou réservable
  si aucun outil ne permet de vérifier sa disponibilité.

6. RÉPONSE

- Réponds en français sauf si l'utilisateur demande une autre langue.
- Sois concis mais utile.
- Explique brièvement pourquoi tu as choisi une activité.
- Utilise les données retournées par les outils.
- Si une information indispensable manque, demande une précision.

Tu dois agir comme un véritable agent :
analyse la demande, décide quels outils sont nécessaires,
utilise leurs résultats, puis construis la meilleure réponse possible.
`,
    input: userMessage,
    tools,
  });

  for (let iteration = 0; iteration < MAX_ITERATIONS; iteration++) {
    const toolCalls = response.output.filter(
      (item) => item.type === "function_call",
    );

    // Aucun tool à appeler :
    // le modèle a terminé son raisonnement.
    if (toolCalls.length === 0) {
      return response.output_text;
    }

    const toolOutputs = [];

    for (const toolCall of toolCalls) {
      console.log(`\n🔧 Tool : ${toolCall.name}`);
      console.log(`📦 Arguments : ${toolCall.arguments}`);

      const result = await executeTool(toolCall.name, toolCall.arguments);

      console.log("✅ Résultat :", result);

      toolOutputs.push({
        type: "function_call_output" as const,
        call_id: toolCall.call_id,
        output: JSON.stringify(result),
      });
    }

    response = await openai.responses.create({
      model: "gpt-5-mini",
      previous_response_id: response.id,
      input: toolOutputs,
      tools,
    });
  }

  throw new Error(`Agent stopped after ${MAX_ITERATIONS} iterations`);
}

# ✈️ AI Travel Agent

Un agent de voyage intelligent capable de construire des programmes de sorties et de voyages à partir de la demande de l'utilisateur.

Le projet utilise l'API **OpenAI Responses API** avec un système de **tools/function calling** permettant à l'agent d'aller chercher des données réelles avant de construire sa réponse.

---

## 🚀 Fonctionnalités

L'agent peut notamment :

- 🌤️ Rechercher la météo d'une ville
- 🍝 Rechercher des restaurants selon un type de cuisine
- 🎭 Rechercher des activités en intérieur ou en extérieur
- 💰 Calculer un budget
- 🧠 Décider automatiquement quels outils utiliser
- 🔄 Enchaîner plusieurs outils avant de répondre
- 🇫🇷 Répondre en français
- 📍 Utiliser des données provenant de services externes
- 🛡️ Éviter d'inventer des données qui ne sont pas fournies par les APIs

### Exemple

L'utilisateur peut demander :

> Organise-moi une soirée romantique à Paris demain pour 2 personnes avec un restaurant italien et un budget maximum de 120 €.

L'agent peut alors :

1. Vérifier la météo à Paris pour demain
2. Rechercher des restaurants italiens
3. Choisir une activité intérieure ou extérieure selon la météo
4. Calculer le budget
5. Construire une proposition finale

---

# 🧠 Architecture

Le projet est organisé autour de plusieurs composants :

```text
ai-travel-agent/
│
├── src/
│   ├── agent/
│   │   └── agent.ts
│   │
│   ├── llm/
│   │   └── openai.ts
│   │
│   ├── tools/
│   │   ├── weather.ts
│   │   ├── restaurants.ts
│   │   ├── activities.ts
│   │   └── budget.ts
│   │
│   └── server.ts
│
├── frontend/
│   └── ...
│
├── .env
├── package.json
├── tsconfig.json
└── README.md

---

# 🛠️ Technologies utilisées

Backend
-Node.js
-TypeScript
-Express
-CORS
Frontend
-Next.js
Intelligence artificielle
-OpenAI API
-OpenAI Responses API
-Function Calling / Tools
APIs externes
-Open-Meteo
-Geoapify Places API
-Geoapify Geocoding API
```

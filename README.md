# ✈️ AI Travel Agent

> Un agent de voyage intelligent capable de transformer une demande en programme de sortie ou de voyage en s'appuyant sur des données réelles et des outils spécialisés.

![AI Travel Agent](docs/screenshot.png)

## 📌 Présentation

**AI Travel Agent** est une application full-stack composée d'un frontend Next.js et d'une API Node.js/TypeScript. L'utilisateur échange avec un agent conversationnel qui analyse sa demande et décide quels outils appeler avant de construire une réponse.

L'agent utilise l'**OpenAI Responses API** et le **function calling / tools** pour orchestrer plusieurs sources de données : météo, restaurants, activités et calcul de budget.

### Exemple de demande

```text
Organise-moi une soirée romantique à Paris demain pour 2 personnes
avec un restaurant italien et un budget maximum de 120 €.
```

Selon la demande, l'agent peut :

1. récupérer la météo de la ville et de la date demandée ;
2. rechercher de vrais restaurants correspondant à la cuisine demandée ;
3. choisir une activité indoor ou outdoor en fonction de la météo ;
4. calculer le budget à partir des montants disponibles ;
5. présenter une proposition finale en français.

> **Important :** le projet ne prétend pas réserver un restaurant ni acheter un billet. Les résultats sont des recherches et les prix peuvent être des estimations lorsque les APIs utilisées ne fournissent pas de tarif.

---

## ✨ Fonctionnalités

- 🤖 Agent conversationnel basé sur `gpt-5-mini`
- 🧠 Orchestration automatique des outils avec OpenAI Responses API
- 🌤️ Météo actuelle et prévisions avec Open-Meteo
- 🍝 Recherche de restaurants par type de cuisine avec Geoapify
- 🎭 Recherche d'activités indoor / outdoor avec Geoapify
- 💰 Calcul simple du budget en euros
- 🇫🇷 Réponses en français par défaut
- 🛡️ Instructions agent conçues pour limiter l'invention de données
- 🔄 Boucle d'exécution des tools jusqu'à obtention d'une réponse finale
- 🐳 Exécution complète avec Docker Compose

---

## 🏗️ Architecture

```text
┌──────────────────────────┐
│        Frontend          │
│       Next.js :3000      │
│                          │
│  Interface conversation │
└────────────┬─────────────┘
             │ POST /api/agent
             ▼
┌──────────────────────────┐
│         Backend          │
│    Node.js + Express     │
│        :3001             │
│                          │
│      AI Travel Agent     │
└───────┬──────┬───────────┘
        │      │
        │      ├──────────────► OpenAI Responses API
        │
        ├─────────────────────► Open-Meteo
        │
        └─────────────────────► Geoapify
```

### Structure du projet

```text
AI-Travel-Agent-main/
├── src/
│   ├── agent/
│   │   └── agent.ts          # Agent + définition/exécution des tools
│   ├── llm/
│   │   └── openai.ts         # Client OpenAI
│   ├── tools/
│   │   ├── activities.ts      # Recherche d'activités
│   │   ├── budget.ts          # Calcul du budget
│   │   ├── restaurants.ts     # Recherche de restaurants
│   │   └── weather.ts         # Météo / prévisions
│   ├── index.ts
│   └── server.ts              # API Express
│
├── frontend/
│   ├── app/
│   │   ├── page.tsx           # Interface chat
│   │   ├── layout.tsx
│   │   └── globals.css
│   └── package.json
│
├── docs/
│   └── screenshot.png         # Aperçu de l'application
│
├── Dockerfile                 # Image backend
├── docker-compose.yml         # Backend + frontend
├── package.json
├── tsconfig.json
└── README.md
```

---

## 🛠️ Stack technique

| Couche                     | Technologie                                          |
| -------------------------- | ---------------------------------------------------- |
| Frontend                   | Next.js 16, React 19, TypeScript                     |
| Backend                    | Node.js 22, Express 5, TypeScript                    |
| IA                         | OpenAI Responses API, `gpt-5-mini`, Function Calling |
| Météo                      | Open-Meteo + Geocoding API                           |
| Lieux                      | Geoapify Geocoding + Places API                      |
| Conteneurisation           | Docker, Docker Compose                               |
| Validation / configuration | Zod, dotenv                                          |

---

## 🔐 Variables d'environnement

Le backend nécessite un fichier `.env` à la racine du projet.

```env
OPENAI_API_KEY=your_openai_api_key
GEOAPIFY_API_KEY=your_geoapify_api_key
```

### Obtenir les clés

- **OpenAI** : une clé API permettant d'utiliser l'API OpenAI.
- **Geoapify** : une clé API permettant d'utiliser le géocodage et la recherche de lieux.
- **Open-Meteo** ne nécessite pas de clé API pour les endpoints utilisés par ce projet.

⚠️ **Ne committez jamais votre fichier `.env`.** Il est déjà exclu par `.gitignore`.

---

## 🐳 Lancer le projet avec Docker

Docker est la méthode recommandée pour lancer le backend et le frontend ensemble.

### Prérequis

- Docker
- Docker Compose
- Les clés API nécessaires dans `.env`

### 1. Configurer l'environnement

Depuis la racine du projet :

```bash
cp .env.example .env
```

> Si aucun `.env.example` n'est présent dans votre copie, créez simplement un fichier `.env` avec les variables indiquées dans la section précédente.

### 2. Construire et démarrer les conteneurs

```bash
docker compose up --build
```

Les services sont alors disponibles sur :

- **Frontend** : http://localhost:3000
- **Backend** : http://localhost:3001
- **Endpoint agent** : `POST http://localhost:3001/api/agent`

### 3. Arrêter les services

```bash
docker compose down
```

### 4. Rebuild complet

Après une modification importante du code ou des dépendances :

```bash
docker compose down
docker compose build --no-cache
docker compose up
```

---

## 💻 Installation locale sans Docker

### Backend

```bash
npm ci
npm run dev
```

Le backend démarre sur :

```text
http://localhost:3001
```

Pour produire puis lancer la version compilée :

```bash
npm run build
npm start
```

### Frontend

Dans un second terminal :

```bash
cd frontend
npm ci
npm run dev
```

Le frontend démarre sur :

```text
http://localhost:3000
```

---

## 🔌 API

### `POST /api/agent`

Envoie une demande à l'agent.

#### Requête

```json
{
  "message": "Organise-moi une soirée romantique à Paris demain."
}
```

#### Réponse

```json
{
  "response": "..."
}
```

Si `message` est absent ou n'est pas une chaîne de caractères, l'API renvoie une erreur `400`.

---

## 🔧 Tools de l'agent

L'agent dispose actuellement de quatre tools :

### `getWeather`

Récupère la météo actuelle ou une prévision pour une ville et une date.

```text
city: Paris
 date: tomorrow
```

### `searchRestaurants`

Recherche jusqu'à cinq restaurants dans un rayon de 5 km autour de la ville recherchée.

Cuisines explicitement mappées dans le projet :

- italienne
- française
- japonaise
- chinoise
- indienne

Pour les autres cuisines, la recherche utilise une catégorie générique de restaurant.

### `searchActivities`

Recherche des activités selon deux modes :

- `indoor` : musées / cinémas
- `outdoor` : parcs / loisirs

L'agent est configuré pour utiliser la météo afin de choisir le type d'activité lorsque cela est pertinent.

### `calculateBudget`

Additionne les montants du restaurant, de l'activité et du transport :

```text
restaurant + activity + transport = total
```

Le tool ne récupère pas les prix : il effectue uniquement le calcul mathématique.

---

## 🧠 Logique de décision de l'agent

L'agent suit plusieurs règles pour construire une réponse cohérente :

```text
Demande utilisateur
        │
        ▼
Analyse du besoin
        │
        ├── Météo nécessaire ? ──► getWeather
        │
        ├── Restaurant demandé ? ─► searchRestaurants
        │
        ├── Activité demandée ? ──► searchActivities
        │                              │
        │                    météo favorable ?
        │                       ├── oui → outdoor
        │                       └── non → indoor
        │
        └── Budget nécessaire ? ─► calculateBudget
        │
        ▼
Réponse finale en français
```

Une limite de **8 itérations** est utilisée pour éviter qu'une boucle d'appels aux tools ne s'exécute indéfiniment.

---

## 🐳 Docker : organisation

Le projet utilise deux images :

### Backend — `Dockerfile`

- Image de base : `node:22-alpine`
- Installation des dépendances avec `npm ci`
- Compilation TypeScript avec `npm run build`
- Port exposé : `3001`
- Démarrage : `npm run start`

### Frontend — `frontend/Dockerfile`

- Image de base : `node:22-alpine`
- Installation des dépendances
- Build Next.js avec `npm run build`
- Port exposé : `3000`
- Démarrage : `npm run start`

### Docker Compose

Les deux conteneurs sont lancés ensemble :

```text
ai-travel-frontend  →  localhost:3000
          │
          │ HTTP
          ▼
ai-travel-backend   →  localhost:3001
```

Le `depends_on` du service frontend garantit que le conteneur backend est démarré avant le frontend.

> **Note développement :** le frontend appelle actuellement `http://localhost:3001/api/agent`. Cela fonctionne lorsque l'interface est ouverte depuis la machine hôte. Pour un déploiement où frontend et backend sont servis derrière un domaine ou un reverse proxy, il est préférable de rendre l'URL de l'API configurable via une variable d'environnement publique côté Next.js.

---

## 🧪 Exemple de tests manuels

Une fois les deux services démarrés, essayer par exemple :

```text
Quelle est la météo à Paris demain ?
```

```text
Trouve-moi un restaurant italien à Paris.
```

```text
Organise-moi une sortie à Paris demain avec une activité et un restaurant français.
```

```text
Organise-moi une soirée romantique à Paris pour 2 personnes avec un budget maximum de 120 €.
```

---

## 👤 Auteur

**AI Travel Agent** — projet personnel/full-stack autour de l'orchestration d'agents IA et d'APIs externes.

import "dotenv/config";

import { runAgent } from "./agent/agent.js";

const response = await runAgent(
  "Organise-moi une soirée romantique à Paris demain pour 2 personnes avec un budget maximum de 120 €. Je veux manger italien et faire une activité. S'il pleut, privilégie une activité intérieure.", 
);

console.log("\n🤖 Réponse finale :");
console.log(response);

//Quel temps fera-t-il demain à Paris ?
//Quels restaurants italiens peux-tu trouver à Lyon ?
//Je veux faire une activité demain à Paris. Regarde la météo et choisis une activité adaptée.
//Organise-moi une soirée romantique à Paris pour deux avec maximum 80 €.


//sudo usermod -aG docker $USER
//newgrp docker
//docker ps
//docker-compose up --build
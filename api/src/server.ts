import { criarApp } from "./app";
import { lerConfig } from "./config";
import { montarContainer } from "./container";
import { criarPrisma } from "./prisma";

const config = lerConfig();
const prisma = criarPrisma(config.databaseUrl);
const app = criarApp(montarContainer(prisma, config), config.webUrl);

app.listen(config.porta, () => {
  console.log(`API no ar na porta ${config.porta}`);
});

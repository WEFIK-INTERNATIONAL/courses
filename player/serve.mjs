// Usage: npm run player    then open the address it prints
import { serve } from '../engine/server.mjs';
const { url } = await serve(Number(process.env.PORT ?? 4173));
console.log(`${url}/player/index.html`);

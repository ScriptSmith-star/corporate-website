import { seedDatabase } from "../src/lib/seed";
seedDatabase(true).then(()=>process.exit(0)).catch(e=>{console.error(e);process.exit(1)});

import { seedDatabase } from "../src/lib/seed";
seedDatabase(false).then(()=>process.exit(0)).catch(e=>{console.error(e);process.exit(1)});

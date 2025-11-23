
// Basic integration test for local scoring and persistence (Node)
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const modulePath = path.resolve(process.cwd(), "src", "lib", "localScore.js");

async function run(){
  const scorer = await import(modulePath);
  const transcript = "Hello, my name is Ravi. I am in class 10. I love science and math. My father is a teacher.";
  const result = await scorer.scoreTranscript(transcript, { save: true });
  console.log("Score result:", result.overall_score);
  // verify persistence in ./data/db.json
  const dbp = path.resolve(process.cwd(),"data","db.json");
  if(fs.existsSync(dbp)){
    const db = JSON.parse(fs.readFileSync(dbp,"utf8"));
    if(Array.isArray(db.transcript_scores) && db.transcript_scores.length>0){
      console.log("Persistence OK, stored scores:", db.transcript_scores.length);
      process.exit(0);
    }else{
      console.error("Persistence failed: no transcript_scores");
      process.exit(2);
    }
  }else{
    console.error("Persistence failed: db.json not found");
    process.exit(2);
  }
}
run()

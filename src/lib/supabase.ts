
// Replaced Supabase caller with local scorer.
// This file used to call Supabase Function; now it calls localScore module.
import { scoreTranscript as localScore } from "./localScore";

export async function scoreTranscript(transcript: string) {
  return await localScore(transcript);
}

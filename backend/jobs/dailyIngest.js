import cron from "node-cron";
import User from "../models/User.js";
import { fetchRecords } from "../utils/fetchPubmed.js";
import { processAbstract } from "../utils/DocChunkUtils.js";

// Normalize a user's specialty field into an array of search terms
function getSpecialties(user) {
  if (!user.specialty) return [];
  return Array.isArray(user.specialty) ? user.specialty : [user.specialty];
}

async function ingestSpecialty(specialty, seen) {
  const key = specialty.trim().toLowerCase();
  if (seen.has(key)) return; // already fetched this run
  seen.add(key);

  try {
    const records = await fetchRecords(specialty); // defaults to last 24h
    if (!records.length) {
      console.log(`[${specialty}] no new records`);
      return;
    }

    for (const record of records) {
      try {
        await processAbstract(record);
      } catch (err) {
        console.error(`[${specialty}] failed to ingest pmid=${record.pmid}:`, err);
      }
    }

    console.log(`[${specialty}] ingested ${records.length} record(s)`);
  } catch (err) {
    console.error(`[${specialty}] fetch failed:`, err);
  }
}

async function runDailyIngest() {
  console.log(`Starting daily ingest run at ${new Date().toISOString()}`);

  const users = await User.find({ specialty: { $exists: true, $ne: null } })
    .select("specialty")
    .lean();

  // Collect unique specialties across all users so we don't double-fetch/embed
  const specialtiesSet = new Set();
  for (const user of users) {
    for (const specialty of getSpecialties(user)) {
      if (specialty && specialty.trim()) {
        specialtiesSet.add(specialty.trim());
      }
    }
  }

  console.log(`Found ${specialtiesSet.size} unique specialties across ${users.length} users`);

  const seen = new Set();
  // Run sequentially to avoid hammering NCBI / Nomic rate limits
  for (const specialty of specialtiesSet) {
    await ingestSpecialty(specialty, seen);
  }

  console.log(`Finished daily ingest run at ${new Date().toISOString()}`);
}

// Runs once a day at 2:00 AM server time
cron.schedule("0 2 * * *", () => {
  runDailyIngest().catch(err => console.error("Daily ingest run failed:", err));
});

// Optional: export for manual triggering / testing
export { runDailyIngest };
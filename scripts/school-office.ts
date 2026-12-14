// After verifying a dedicated staff account outside Cloudbreak, run this from the server.
import { MongoClient } from "mongodb";

async function main() {
  const [, , username, label] = process.argv;
  const office = label?.trim();
  if (!process.env.MONGODB_URI || !username || !office || office.length > 80) {
    throw new Error('Usage: npm run school-office -- username "School name" (or --remove)');
  }
  const client = await new MongoClient(process.env.MONGODB_URI).connect();
  try {
    const db = client.db(process.env.MONGODB_DB ?? "cloudbreak");
    const users = db.collection("users");
    const user = await users.findOne({ usernameLower: username.toLowerCase(), ageBracket: "18+", isDemo: { $ne: true } });
    if (!user) throw new Error("A dedicated adult account is required.");
    const issuer = user._id;
    if (office === "--remove") {
      await users.updateOne({ _id: issuer }, { $unset: { schoolOffice: "" } });
      await db.collection("schoolInvites").deleteMany({ issuer });
      console.log("Removed school access and issued codes.");
      return;
    }
    if (user.schoolOffice || await db.collection("schoolInvites").findOne({ student: issuer })) {
      throw new Error("Account is already linked. Remove the existing connection first.");
    }
    await users.updateOne({ _id: issuer }, { $set: { schoolOffice: office } });
    console.log("School access enabled for", username, office);
  } finally {
    await client.close();
  }
}

main().catch(e => { console.error(e.message); process.exitCode = 1; });

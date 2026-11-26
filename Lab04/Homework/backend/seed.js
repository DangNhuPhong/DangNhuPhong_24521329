import { Profile, Dossier } from "./models.js";

export async function seed() {
  const profiles = [
    { id: "p1", name: "An", bio: "Enjoys books and cooking.", order: 1 },
    { id: "p2", name: "Binh", bio: "Enjoys music and hiking.", order: 2 },
    { id: "p3", name: "Chi", bio: "Enjoys design and photography.", order: 3 },
    { id: "p4", name: "Dung", bio: "Enjoys games and software projects.", order: 4 },
  ];
  for (const profile of profiles) {
    await Profile.updateOne({ id: profile.id }, { $setOnInsert: profile }, { upsert: true });
  }
  for (const [playerID, name, penaltyDays] of [["himass", "Himass", 30], ["tanvuu", "TanVuu", 20]]) {
    await Dossier.updateOne({ playerID }, { $setOnInsert: {
      playerID, name, penaltyDays, referenceDays: 10,
      summary: "Fictional classroom scenario for demonstrating an appeal workflow.",
      deadlineAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
    } }, { upsert: true });
  }
}

import 'dotenv/config';
import { connectDB } from '../config/db.js';
import Session from '../models/Session.js';
import User from '../models/User.js';
import Admin from '../models/Admin.js';

async function run() {
  await connectDB();

  const [users, admins] = await Promise.all([
    User.find({}, 'fullName email role').lean(),
    Admin.find({}, 'fullName email role').lean(),
  ]);

  const map = new Map([...users, ...admins].map((a) => [String(a._id), a]));
  const sessions = await Session.find().lean();

  let updated = 0;
  for (const s of sessions) {
    const acc = map.get(String(s.userId));
    if (acc) {
      await Session.updateOne(
        { _id: s._id },
        {
          $set: {
            fullName: acc.fullName,
            email: acc.email,
            role: acc.role,
          },
        }
      );
      updated += 1;
    }
  }

  console.log(JSON.stringify({ totalSessions: sessions.length, updated }));
  await Session.db.close();
}

run().catch(async (err) => {
  console.error(err);
  await Session.db.close().catch(() => {});
  process.exit(1);
});

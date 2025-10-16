/*
 Node helper: sync local JSON snapshot to Google Drive AppData folder.
 Requires an environment variable GTP_ACCESS_TOKEN
 with scope: https://www.googleapis.com/auth/drive.appdata
 Usage:
   GTP_ACCESS_TOKEN=ya29_xxx node scripts/sync-to-drive.js ./public/sample.db.json
*/
import fs from "fs";
import path from "path";
import fetch from "node-fetch";

async function main() {
  const token = process.env.GTP_ACCESS_TOKEN;
  if (!token) {
    console.error("❌ Set GTP_ACCESS_TOKEN env var");
    process.exit(1);
  }

  const filePath = process.argv[2] || "./public/sample.db.json";
  if (!fs.existsSync(filePath)) {
    console.error("❌ file not found:", filePath);
    process.exit(1);
  }

  const content = fs.readFileSync(filePath);
  const metadata = { name: "graphtracker_data.json", parents: ["appDataFolder"] };
  const boundary = "-------GTP_BOUNDARY";

  const body = Buffer.concat([
    Buffer.from(
      `--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(
        metadata
      )}\r\n--${boundary}\r\nContent-Type: application/json\r\n\r\n`
    ),
    Buffer.from(content),
    Buffer.from(`\r\n--${boundary}--`),
  ]);

  const res = await fetch("https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": `multipart/related; boundary=${boundary}`,
    },
    body,
  });

  if (!res.ok) {
    console.error("❌ Upload failed:", await res.text());
    process.exit(1);
  }

  console.log("✅ Synced to Google Drive AppData successfully!");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

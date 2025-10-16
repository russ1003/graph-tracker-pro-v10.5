// DriveSync.js - lightweight Google Drive file save/load helper (uses Identity Services tokenClient)
// IMPORTANT: requires your Google Cloud OAuth client id (browser app).
// Usage: import { initDrive, saveFileToDrive, loadFileFromDrive } from './DriveSync';
// You must call initDrive({ clientId }) early (e.g., in Settings) to initialize token client.

let tokenClient = null;
let accessToken = null;

/**
 * initDrive - returns initialized token client factory
 * clientId: string from Google Cloud Console
 */
export function initDrive({ clientId, scope = "https://www.googleapis.com/auth/drive.file" }) {
  if (!window.google || !window.google.accounts || !window.google.accounts.oauth2) {
    throw new Error("Google Identity Services not loaded. Add <script src='https://accounts.google.com/gsi/client' async defer></script> to index.html");
  }
  tokenClient = window.google.accounts.oauth2.initTokenClient({
    client_id: clientId,
    scope,
    callback: (resp) => {
      if (resp && resp.access_token) {
        accessToken = resp.access_token;
      }
    },
  });
  return tokenClient;
}

/**
 * requestAccess - opens consent and gets token
 */
export function requestAccess() {
  if (!tokenClient) throw new Error("Token client not initialized. Call initDrive first.");
  tokenClient.requestAccessToken();
}

/**
 * saveFileToDrive - uploads a JSON file (simple)
 * filename: string
 * content: object
 */
export async function saveFileToDrive(filename, content) {
  if (!accessToken) throw new Error("No access token. Call requestAccess and authorize.");
  const metadata = {
    name: filename,
    mimeType: "application/json",
  };
  const boundary = "-------314159265358979323846";
  const delimiter = `\r\n--${boundary}\r\n`;
  const close = `\r\n--${boundary}--`;
  const multipartRequestBody =
    delimiter +
    'Content-Type: application/json; charset=UTF-8\r\n\r\n' +
    JSON.stringify(metadata) +
    delimiter +
    "Content-Type: application/json\r\n\r\n" +
    JSON.stringify(content) +
    close;

  const res = await fetch("https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart", {
    method: "POST",
    headers: {
      Authorization: "Bearer " + accessToken,
      "Content-Type": `multipart/related; boundary=${boundary}`,
    },
    body: multipartRequestBody,
  });
  return res.json();
}

/**
 * loadFileFromDrive - placeholder (requires fileId)
 */
export async function loadFileFromDrive(fileId) {
  if (!accessToken) throw new Error("No access token.");
  const res = await fetch(`https://www.googleapis.com/drive/v3/files/${fileId}?alt=media`, {
    method: "GET",
    headers: { Authorization: "Bearer " + accessToken },
  });
  return res.json();
}

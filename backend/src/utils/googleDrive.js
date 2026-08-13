// Only ever proxy requests to Google's own hosts — the file_url values are
// admin-entered, so this allowlist keeps the proxy from being repurposed
// to fetch arbitrary third-party URLs (SSRF) if a bad URL ever ends up
// stored.
const ALLOWED_HOSTS = new Set(["drive.google.com", "docs.google.com"]);

/**
 * Pulls the Drive file id out of any of the common shareable-link formats:
 *   https://drive.google.com/file/d/FILE_ID/view?usp=sharing
 *   https://drive.google.com/open?id=FILE_ID
 *   https://drive.google.com/uc?id=FILE_ID&export=download
 */
function extractDriveFileId(url) {
  let parsed;
  try {
    parsed = new URL(url);
  } catch {
    return null;
  }
  if (!ALLOWED_HOSTS.has(parsed.hostname)) return null;

  const pathMatch = parsed.pathname.match(/\/file\/d\/([^/]+)/);
  if (pathMatch) return pathMatch[1];

  const idParam = parsed.searchParams.get("id");
  if (idParam) return idParam;

  return null;
}

/**
 * Fetches a publicly-shared Google Drive file server-side and returns the
 * raw fetch Response (so the caller can stream response.body straight to
 * the client without buffering the whole file in memory).
 *
 * Google Drive shows an HTML "can't scan this file for viruses" interstitial
 * for larger files instead of the file itself — this transparently follows
 * that by extracting the confirm token and re-requesting.
 */
async function fetchDriveFile(fileUrl) {
  const fileId = extractDriveFileId(fileUrl);
  if (!fileId) {
    const err = new Error("Unsupported or invalid Google Drive URL.");
    err.status = 400;
    throw err;
  }

  const directUrl = `https://drive.google.com/uc?export=download&id=${fileId}`;
  let response = await fetch(directUrl, { redirect: "follow" });

  const contentType = response.headers.get("content-type") || "";
  if (contentType.includes("text/html")) {
    const html = await response.text();
    const match = html.match(/confirm=([0-9A-Za-z_-]+)/);
    if (!match) {
      const err = new Error("Could not retrieve file from Google Drive.");
      err.status = 502;
      throw err;
    }
    const confirmUrl = `https://drive.google.com/uc?export=download&confirm=${match[1]}&id=${fileId}`;
    response = await fetch(confirmUrl, { redirect: "follow" });
  }

  if (!response.ok || !response.body) {
    const err = new Error("Failed to fetch file from Google Drive.");
    err.status = 502;
    throw err;
  }

  return response;
}

module.exports = { extractDriveFileId, fetchDriveFile };
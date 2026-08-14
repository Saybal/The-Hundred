// // Only ever proxy requests to Google's own hosts — the file_url values are
// // admin-entered, so this allowlist keeps the proxy from being repurposed
// // to fetch arbitrary third-party URLs (SSRF) if a bad URL ever ends up
// // stored.
// const ALLOWED_HOSTS = new Set(["drive.google.com", "docs.google.com"]);

// /**
//  * Pulls the Drive file id out of any of the common shareable-link formats:
//  *   https://drive.google.com/file/d/FILE_ID/view?usp=sharing
//  *   https://drive.google.com/open?id=FILE_ID
//  *   https://drive.google.com/uc?id=FILE_ID&export=download
//  */
// function extractDriveFileId(url) {
//   let parsed;
//   try {
//     parsed = new URL(url);
//   } catch {
//     return null;
//   }
//   if (!ALLOWED_HOSTS.has(parsed.hostname)) return null;

//   const pathMatch = parsed.pathname.match(/\/file\/d\/([^/]+)/);
//   if (pathMatch) return pathMatch[1];

//   const idParam = parsed.searchParams.get("id");
//   if (idParam) return idParam;

//   return null;
// }

// /**
//  * Fetches a publicly-shared Google Drive file server-side and returns the
//  * raw fetch Response (so the caller can stream response.body straight to
//  * the client without buffering the whole file in memory).
//  *
//  * Google Drive shows an HTML "can't scan this file for viruses" interstitial
//  * for larger files instead of the file itself — this transparently follows
//  * that by extracting the confirm token and re-requesting.
//  */
// async function fetchDriveFile(fileUrl) {
//   const fileId = extractDriveFileId(fileUrl);
//   if (!fileId) {
//     const err = new Error("Unsupported or invalid Google Drive URL.");
//     err.status = 400;
//     throw err;
//   }

//   const directUrl = `https://drive.google.com/uc?export=download&id=${fileId}`;
//   let response = await fetch(directUrl, { redirect: "follow" });

//   const contentType = response.headers.get("content-type") || "";
//   if (contentType.includes("text/html")) {
//     const html = await response.text();
//     const match = html.match(/confirm=([0-9A-Za-z_-]+)/);
//     if (!match) {
//       const err = new Error("Could not retrieve file from Google Drive.");
//       err.status = 502;
//       throw err;
//     }
//     const confirmUrl = `https://drive.google.com/uc?export=download&confirm=${match[1]}&id=${fileId}`;
//     response = await fetch(confirmUrl, { redirect: "follow" });
//   }

//   if (!response.ok || !response.body) {
//     const err = new Error("Failed to fetch file from Google Drive.");
//     err.status = 502;
//     throw err;
//   }

//   return response;
// }

// module.exports = { extractDriveFileId, fetchDriveFile };

// Only ever proxy requests to Google's own hosts — the file_url values are
// admin-entered, so this allowlist keeps the proxy from being repurposed
// to fetch arbitrary third-party URLs (SSRF) if a bad URL ever ends up
// stored.
const ALLOWED_HOSTS = new Set([
  "drive.google.com",
  "docs.google.com",
  "drive.usercontent.google.com",
]);

function isGoogleHost(url) {
  try {
    const hostname = new URL(url).hostname;
    return ALLOWED_HOSTS.has(hostname) || hostname.endsWith(".googleusercontent.com");
  } catch {
    return false;
  }
}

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

// Extracts name/value pairs from every <input type="hidden" ...> tag in the
// page, regardless of attribute order (Google's markup isn't guaranteed to
// put name= before value=).
function extractHiddenFormFields(html) {
  const fields = {};
  const inputTags = html.match(/<input\b[^>]*>/gi) || [];
  for (const tag of inputTags) {
    if (!/type="hidden"/i.test(tag)) continue;
    const nameMatch = tag.match(/name="([^"]+)"/i);
    const valueMatch = tag.match(/value="([^"]*)"/i);
    if (nameMatch) fields[nameMatch[1]] = valueMatch ? valueMatch[1] : "";
  }
  return fields;
}

function extractFormAction(html) {
  const match = html.match(/<form[^>]*\baction="([^"]+)"/i);
  return match ? match[1] : null;
}

// Google's confirmation step is now tied to a session cookie set on the
// first response, not just a URL parameter — this reads it back off so it
// can be forwarded on the follow-up request.
function getCookieHeader(response) {
  const raw =
    typeof response.headers.getSetCookie === "function"
      ? response.headers.getSetCookie()
      : [response.headers.get("set-cookie")].filter(Boolean);
  return raw.map((c) => c.split(";")[0]).join("; ");
}

/**
 * Fetches a publicly-shared Google Drive file server-side and returns the
 * raw fetch Response (so the caller can stream response.body straight to
 * the client without buffering the whole file in memory).
 *
 * For files that trigger Drive's "can't scan this file for viruses"
 * interstitial, this follows the current confirmation flow: parse the
 * hidden form fields (id/export/confirm/uuid) and the form's action URL
 * out of the interstitial HTML, then resubmit with the session cookie from
 * the first response. Falls back to the older confirm=TOKEN query-param
 * format for accounts/files still served that way.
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
  const cookie = getCookieHeader(response);

  let contentType = response.headers.get("content-type") || "";
  if (contentType.includes("text/html")) {
    const html = await response.text();
    const fields = extractHiddenFormFields(html);
    const action = extractFormAction(html);

    if (action && isGoogleHost(action) && fields.id) {
      // Modern flow: resubmit the interstitial's own form fields to its
      // own action URL, carrying the cookie it just set.
      const confirmUrl = `${action}?${new URLSearchParams(fields).toString()}`;
      response = await fetch(confirmUrl, {
        redirect: "follow",
        headers: cookie ? { Cookie: cookie } : undefined,
      });
    } else {
      // Older flow fallback: a plain confirm=TOKEN link in the page.
      const match = html.match(/confirm=([0-9A-Za-z_-]+)/);
      if (!match) {
        console.error(
          "[googleDrive] Could not find a confirm form or token in Drive's " +
            "response. First 500 chars of the HTML it returned:\n",
          html.slice(0, 500)
        );
        const err = new Error(
          'Google Drive returned a page instead of the file. Double-check the ' +
            'link is shared as "Anyone with the link" and points to a single ' +
            "file, not a folder."
        );
        err.status = 502;
        throw err;
      }
      const confirmUrl = `https://drive.google.com/uc?export=download&confirm=${match[1]}&id=${fileId}`;
      response = await fetch(confirmUrl, {
        redirect: "follow",
        headers: cookie ? { Cookie: cookie } : undefined,
      });
    }
  }

  if (!response.ok || !response.body) {
    const err = new Error("Failed to fetch file from Google Drive.");
    err.status = 502;
    throw err;
  }

  // Safety net: if we somehow still got HTML back (e.g. an unrecognized
  // interstitial variant), fail loudly instead of silently "downloading"
  // an error page as if it were the real file.
  contentType = response.headers.get("content-type") || "";
  if (contentType.includes("text/html")) {
    const html = await response.text();
    console.error(
      "[googleDrive] Final response was still HTML instead of the file. " +
        "First 500 chars:\n",
      html.slice(0, 500)
    );
    const err = new Error(
      "Google Drive did not return the file directly. It may be too large " +
        "for this method, not shared publicly, or in an unsupported link format."
    );
    err.status = 502;
    throw err;
  }

  return response;
}

module.exports = { extractDriveFileId, fetchDriveFile };
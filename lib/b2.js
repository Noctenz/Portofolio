import crypto from "crypto";

const AUTH_TTL_MS = 23 * 60 * 60 * 1000;
const MEDIA_URL_TTL_SECONDS = 3600;

let cachedAuth = null;
let cachedAuthAt = 0;

export const CATEGORIES = ["skins", "assets", "animation"];
const ICON_CATEGORY = "gallery";
const ICON_PREFIX = `${ICON_CATEGORY}/`;
const ALLOWED_MEDIA_CATEGORIES = new Set([...CATEGORIES, ICON_CATEGORY]);

const META_FILE_PATTERN = /^_meta(\.[^/]+)?\.json$/i;
const IGNORED_FILE_PATTERN = /^\.bzempty$/i;

function requireEnv(name) {
  const value = process.env[name];
  if (!value) {
    throw new Error(
      `Missing ${name} environment variable — set it in .env.local (see lib/b2.js for the full list).`
    );
  }
  return value;
}

function getSigningKey() {
  const explicitSecret = process.env.MEDIA_SIGNING_SECRET;
  if (explicitSecret) {
    return Buffer.from(explicitSecret, "utf8");
  }

  // Derive a dedicated HMAC key from existing server-only B2 credentials so
  // deployments without MEDIA_SIGNING_SECRET stay deterministic across workers.
  const appKey = requireEnv("B2_APPLICATION_KEY");
  const bucketId = requireEnv("B2_BUCKET_ID");
  return crypto.createHmac("sha256", appKey).update(`media-proxy-signing:${bucketId}`).digest();
}

export function isAllowedMediaCategory(category) {
  return typeof category === "string" && ALLOWED_MEDIA_CATEGORIES.has(category);
}

export function isSafeRelativePath(relativePath) {
  if (typeof relativePath !== "string" || relativePath.length === 0) return false;
  if (relativePath.includes("\0") || relativePath.includes("\\")) return false;

  const segments = relativePath.split("/");
  if (segments.some((seg) => seg.length === 0 || seg === "." || seg === "..")) {
    return false;
  }

  const baseName = segments[segments.length - 1];
  if (META_FILE_PATTERN.test(relativePath) || META_FILE_PATTERN.test(baseName)) {
    return false;
  }
  if (IGNORED_FILE_PATTERN.test(relativePath) || IGNORED_FILE_PATTERN.test(baseName)) {
    return false;
  }

  return true;
}

function signMediaPayload(fileName, exp) {
  return crypto
    .createHmac("sha256", getSigningKey())
    .update(`${fileName}:${exp}`)
    .digest("hex");
}

function createSignedMediaUrl(category, relativePath, ttlSeconds = MEDIA_URL_TTL_SECONDS) {
  const cleanRel = relativePath.replace(/^\/+/, "");
  const fileName = `${category}/${cleanRel}`;
  const exp = Math.floor(Date.now() / 1000) + ttlSeconds;
  const sig = signMediaPayload(fileName, exp);
  const encodedPath = cleanRel.split("/").map(encodeURIComponent).join("/");
  return `/api/media/${encodeURIComponent(category)}/${encodedPath}?exp=${exp}&sig=${sig}`;
}

export function verifyMediaSignature(fileName, expParam, sigParam) {
  if (typeof fileName !== "string" || typeof expParam !== "string" || typeof sigParam !== "string") {
    return false;
  }
  if (!/^\d+$/.test(expParam) || !/^[a-f0-9]{64}$/i.test(sigParam)) {
    return false;
  }

  const exp = Number(expParam);
  const now = Math.floor(Date.now() / 1000);
  if (!Number.isSafeInteger(exp) || exp < now) {
    return false;
  }

  const expectedHex = signMediaPayload(fileName, exp);
  const providedBuf = Buffer.from(sigParam.toLowerCase(), "hex");
  const expectedBuf = Buffer.from(expectedHex, "hex");
  if (providedBuf.length !== expectedBuf.length) {
    return false;
  }

  return crypto.timingSafeEqual(providedBuf, expectedBuf);
}

function encodeB2Path(fileName) {
  return fileName.split("/").map(encodeURIComponent).join("/");
}

async function authorize({ forceRefresh = false } = {}) {
  if (!forceRefresh && cachedAuth && Date.now() - cachedAuthAt < AUTH_TTL_MS) {
    return cachedAuth;
  }

  const keyId = requireEnv("B2_KEY_ID");
  const applicationKey = requireEnv("B2_APPLICATION_KEY");
  const credentials = Buffer.from(`${keyId}:${applicationKey}`).toString("base64");

  const res = await fetch("https://api.backblazeb2.com/b2api/v3/b2_authorize_account", {
    headers: { Authorization: `Basic ${credentials}` },
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error(`B2 authorize failed (${res.status}): ${await res.text()}`);
  }

  cachedAuth = await res.json();
  cachedAuthAt = Date.now();
  return cachedAuth;
}

export async function fetchB2File(fileName, { rangeHeader } = {}) {
  const bucketName = requireEnv("B2_BUCKET_NAME");
  const encodedPath = encodeB2Path(fileName);
  const encodedBucket = encodeURIComponent(bucketName);

  const requestWithAuth = async (auth) => {
    const headers = { Authorization: auth.authorizationToken };
    if (rangeHeader) {
      headers.Range = rangeHeader;
    }

    const downloadUrl = auth.apiInfo.storageApi.downloadUrl;
    return fetch(`${downloadUrl}/file/${encodedBucket}/${encodedPath}`, {
      headers,
      cache: "no-store",
    });
  };

  let auth = await authorize();
  let res = await requestWithAuth(auth);

  if (res.status === 401) {
    auth = await authorize({ forceRefresh: true });
    res = await requestWithAuth(auth);
  }

  return res;
}

async function listAllFiles(auth, bucketId, prefix) {
  const files = [];
  let startFileName;

  do {
    const res = await fetch(`${auth.apiInfo.storageApi.apiUrl}/b2api/v3/b2_list_file_names`, {
      method: "POST",
      headers: {
        Authorization: auth.authorizationToken,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        bucketId,
        prefix,
        maxFileCount: 1000,
        startFileName,
      }),
      cache: "no-store",
    });

    if (!res.ok) {
      throw new Error(`B2 list files failed (${res.status}): ${await res.text()}`);
    }

    const data = await res.json();
    files.push(...data.files);
    startFileName = data.nextFileName || undefined;
  } while (startFileName);

  return files.filter((f) => f.action === "upload" && f.fileName !== prefix);
}

function cleanText(value) {
  return typeof value === "string" ? value.trim() : "";
}

function resolveMetaImage(image) {
  const value = cleanText(image);
  if (!value) return "";
  if (/^https?:\/\//i.test(value)) return value;

  const rel = value.replace(/^\/+/, "").replace(/^gallery\//i, "");
  if (!isSafeRelativePath(rel)) return "";
  return createSignedMediaUrl(ICON_CATEGORY, rel);
}

async function getCategoryMeta(auth, bucketName, prefix, files) {
  const downloadUrl = auth.apiInfo.storageApi.downloadUrl;

  const metaFile = files.find((f) => META_FILE_PATTERN.test(f.fileName.slice(prefix.length)));
  if (!metaFile) return {};

  try {
    const res = await fetch(
      `${downloadUrl}/file/${encodeURIComponent(bucketName)}/${encodeB2Path(metaFile.fileName)}`,
      {
        headers: { Authorization: auth.authorizationToken },
        cache: "no-store",
      }
    );

    if (!res.ok) return {};
    const data = await res.json();
    return data && typeof data === "object" ? data : {};
  } catch {
    return {};
  }
}

export async function listCategoryAssets(category) {
  if (!CATEGORIES.includes(category)) {
    throw new Error(`Unknown category "${category}" — expected one of: ${CATEGORIES.join(", ")}`);
  }

  const bucketId = requireEnv("B2_BUCKET_ID");
  const bucketName = requireEnv("B2_BUCKET_NAME");
  const prefix = `${category}/`;

  const auth = await authorize();
  const files = await listAllFiles(auth, bucketId, prefix);

  if (files.length === 0) return [];

  const meta = await getCategoryMeta(auth, bucketName, prefix, files);
  const metaOrder = Object.keys(meta);

  return files
    .map((f) => {
      const name = f.fileName.slice(prefix.length);
      const caption = meta[name] || {};

      return {
        name,
        size: f.contentLength,
        contentType: f.contentType,
        uploadedAt: new Date(f.uploadTimestamp).toISOString(),
        url: isSafeRelativePath(name) ? createSignedMediaUrl(category, name) : "",
        title: caption.title || name,
        description: caption.description || "",
        infoImage: resolveMetaImage(caption.image),
        text1: cleanText(caption.text1),
        text2: cleanText(caption.text2),
        metaIndex: metaOrder.indexOf(name),
      };
    })

    .filter(
      (f) =>
        f.name.length > 0 &&
        f.url.length > 0 &&
        !META_FILE_PATTERN.test(f.name) &&
        !IGNORED_FILE_PATTERN.test(f.name)
    )
    .sort((a, b) => {
      const aHasMeta = a.metaIndex !== -1;
      const bHasMeta = b.metaIndex !== -1;

      if (aHasMeta && bHasMeta) {
        return a.metaIndex - b.metaIndex;
      }
      if (aHasMeta) return -1;
      if (bHasMeta) return 1;

      return new Date(b.uploadedAt) - new Date(a.uploadedAt);
    });
}
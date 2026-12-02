const AUTH_TTL_MS = 23 * 60 * 60 * 1000;

let cachedAuth = null;
let cachedAuthAt = 0;

export const CATEGORIES = ["skins", "assets", "animation"];

function requireEnv(name) {
  const value = process.env[name];
  if (!value) {
    throw new Error(
      `Missing ${name} environment variable — set it in .env.local (see lib/b2.js for the full list).`
    );
  }
  return value;
}

async function authorize() {
  if (cachedAuth && Date.now() - cachedAuthAt < AUTH_TTL_MS) {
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

async function getDownloadAuthorization(auth, bucketId, prefix, validDurationInSeconds = 3600) {
  const res = await fetch(
    `${auth.apiInfo.storageApi.apiUrl}/b2api/v3/b2_get_download_authorization`,
    {
      method: "POST",
      headers: {
        Authorization: auth.authorizationToken,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ bucketId, fileNamePrefix: prefix, validDurationInSeconds }),
      cache: "no-store",
    }
  );

  if (!res.ok) {
    throw new Error(`B2 get download authorization failed (${res.status}): ${await res.text()}`);
  }

  const data = await res.json();
  return data.authorizationToken;
}

const META_FILE_PATTERN = /^_meta(\.[^/]+)?\.json$/i;
const IGNORED_FILE_PATTERN = /^\.bzempty$/i;
const ICON_PREFIX = "gallery/";

function cleanText(value) {
  return typeof value === "string" ? value.trim() : "";
}

function resolveMetaImage(image, { downloadUrl, bucketName, token }) {
  const value = cleanText(image);
  if (!value) return "";
  if (/^https?:\/\//i.test(value)) return value;

  const fileName = `${ICON_PREFIX}${value.replace(/^\/+/, "").replace(/^gallery\//i, "")}`;
  return `${downloadUrl}/file/${bucketName}/${encodeURIComponent(fileName)}?Authorization=${token}`;
}

async function getCategoryMeta(auth, bucketName, prefix, downloadAuthToken, files) {
  const downloadUrl = auth.apiInfo.storageApi.downloadUrl;

  const metaFile = files.find((f) => META_FILE_PATTERN.test(f.fileName.slice(prefix.length)));
  if (!metaFile) return {};

  try {
    const res = await fetch(
      `${downloadUrl}/file/${bucketName}/${encodeURIComponent(metaFile.fileName)}?Authorization=${downloadAuthToken}`,
      { cache: "no-store" }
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

  const downloadAuthToken = await getDownloadAuthorization(auth, bucketId, prefix);
  const downloadUrl = auth.apiInfo.storageApi.downloadUrl;
  const meta = await getCategoryMeta(auth, bucketName, prefix, downloadAuthToken, files);

  const metaOrder = Object.keys(meta);
  const needsIcons = Object.values(meta).some((entry) => {
    const value = cleanText(entry?.image);
    return value && !/^https?:\/\//i.test(value);
  });
  const iconToken = needsIcons
    ? await getDownloadAuthorization(auth, bucketId, ICON_PREFIX)
    : "";
  const urlCtx = { downloadUrl, bucketName, token: iconToken };

  return files
    .map((f) => {
      const name = f.fileName.slice(prefix.length);
      const caption = meta[name] || {};

      return {
        name,
        size: f.contentLength,
        contentType: f.contentType,
        uploadedAt: new Date(f.uploadTimestamp).toISOString(),
        url: `${downloadUrl}/file/${bucketName}/${encodeURIComponent(f.fileName)}?Authorization=${downloadAuthToken}`,
        title: caption.title || name,
        description: caption.description || "",
        infoImage: resolveMetaImage(caption.image, urlCtx),
        text1: cleanText(caption.text1),
        text2: cleanText(caption.text2),
        metaIndex: metaOrder.indexOf(name),
      };
    })

    .filter(
      (f) =>
        f.name.length > 0 &&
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
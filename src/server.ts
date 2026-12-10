import { createCipheriv, createDecipheriv, randomBytes, timingSafeEqual } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const port = Number(process.env.PORT ?? 3000);
const clientId = process.env.ML_CLIENT_ID;
const clientSecret = process.env.ML_CLIENT_SECRET;
const redirectUri = process.env.ML_REDIRECT_URI;
const tokenEncryptionKey = process.env.ML_TOKEN_ENCRYPTION_KEY;
const tokenPath = resolve("data", "tokens.enc");
const authorizationUrl = "https://auth.mercadolivre.com.br/authorization";
const apiBaseUrl = "https://api.mercadolibre.com";
const stateLifetimeMs = 10 * 60 * 1000;

type TokenSet = {
  access_token: string;
  refresh_token: string;
  expires_at: number;
};

type OAuthTokenResponse = {
  access_token: string;
  refresh_token: string;
  expires_in: number;
};

let pendingState: { value: string; createdAt: number } | undefined;
let tokenSet: TokenSet | undefined;
let refreshInProgress: Promise<TokenSet> | undefined;

function getEncryptionKey(): Buffer {
  if (!tokenEncryptionKey) {
    throw new Error("ML_TOKEN_ENCRYPTION_KEY is required to store OAuth tokens.");
  }

  const key = Buffer.from(tokenEncryptionKey, "base64");
  if (key.length !== 32) {
    throw new Error("ML_TOKEN_ENCRYPTION_KEY must be a base64-encoded 32-byte key.");
  }
  return key;
}

function encryptTokens(tokens: TokenSet): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", getEncryptionKey(), iv);
  const encrypted = Buffer.concat([cipher.update(JSON.stringify(tokens)), cipher.final()]);
  const authTag = cipher.getAuthTag();
  return [iv, authTag, encrypted].map((part) => part.toString("base64")).join(".");
}

function decryptTokens(value: string): TokenSet {
  const [ivPart, tagPart, encryptedPart] = value.split(".");
  if (!ivPart || !tagPart || !encryptedPart) {
    throw new Error("Stored token data has an invalid format.");
  }

  const decipher = createDecipheriv(
    "aes-256-gcm",
    getEncryptionKey(),
    Buffer.from(ivPart, "base64"),
  );
  decipher.setAuthTag(Buffer.from(tagPart, "base64"));
  const decrypted = Buffer.concat([
    decipher.update(Buffer.from(encryptedPart, "base64")),
    decipher.final(),
  ]);
  return JSON.parse(decrypted.toString("utf8")) as TokenSet;
}

async function saveTokens(tokens: TokenSet): Promise<void> {
  await mkdir(dirname(tokenPath), { recursive: true });
  await writeFile(tokenPath, encryptTokens(tokens), { encoding: "utf8", mode: 0o600 });
  tokenSet = tokens;
}

async function loadTokens(): Promise<TokenSet | undefined> {
  try {
    return decryptTokens(await readFile(tokenPath, "utf8"));
  } catch (error) {
    if (error && typeof error === "object" && "code" in error && error.code === "ENOENT") {
      return undefined;
    }
    throw error;
  }
}

function sendText(response: ServerResponse, status: number, message: string): void {
  response.writeHead(status, { "content-type": "text/plain; charset=utf-8" });
  response.end(message);
}

function readRequestUrl(request: IncomingMessage): URL {
  return new URL(request.url ?? "/", `http://localhost:${port}`);
}

async function sendApiResponse(response: ServerResponse, result: Response): Promise<void> {
  response.writeHead(result.status, {
    "content-type": result.headers.get("content-type") ?? "application/json; charset=utf-8",
  });
  response.end(await result.text());
}

async function exchangeToken(body: URLSearchParams): Promise<TokenSet> {
  const response = await fetch(`${apiBaseUrl}/oauth/token`, {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body,
  });

  if (!response.ok) {
    console.error("Mercado Livre OAuth token exchange failed:", response.status);
    throw new Error(`Mercado Livre OAuth failed with HTTP ${response.status}.`);
  }

  const result = (await response.json()) as OAuthTokenResponse;
  if (!result.access_token || !result.refresh_token || !result.expires_in) {
    throw new Error("Mercado Livre returned an incomplete OAuth token response.");
  }

  return {
    access_token: result.access_token,
    refresh_token: result.refresh_token,
    expires_at: Date.now() + result.expires_in * 1000,
  };
}

async function refreshTokens(): Promise<TokenSet> {
  if (refreshInProgress) {
    return refreshInProgress;
  }

  const current = tokenSet;
  if (!current) {
    throw new Error("No Mercado Livre account is connected. Visit /auth/login first.");
  }

  refreshInProgress = exchangeToken(
    new URLSearchParams({
      grant_type: "refresh_token",
      client_id: clientId!,
      client_secret: clientSecret!,
      refresh_token: current.refresh_token,
    }),
  )
    .then(async (tokens) => {
      await saveTokens(tokens);
      return tokens;
    })
    .finally(() => {
      refreshInProgress = undefined;
    });

  return refreshInProgress;
}

async function apiGet(path: string): Promise<Response> {
  if (!tokenSet) {
    throw new Error("No Mercado Livre account is connected. Visit /auth/login first.");
  }

  let response = await fetch(`${apiBaseUrl}${path}`, {
    headers: { authorization: `Bearer ${tokenSet.access_token}` },
  });

  if (response.status === 401) {
    const refreshed = await refreshTokens();
    response = await fetch(`${apiBaseUrl}${path}`, {
      headers: { authorization: `Bearer ${refreshed.access_token}` },
    });
  }

  return response;
}

async function handleRequest(request: IncomingMessage, response: ServerResponse): Promise<void> {
  const url = readRequestUrl(request);

  if (request.method === "GET" && url.pathname === "/health") {
    sendText(response, 200, "ok");
    return;
  }

  if (request.method === "GET" && url.pathname === "/auth/login") {
    pendingState = { value: randomBytes(24).toString("hex"), createdAt: Date.now() };
    const destination = new URL(authorizationUrl);
    destination.search = new URLSearchParams({
      response_type: "code",
      client_id: clientId!,
      redirect_uri: redirectUri!,
      state: pendingState.value,
    }).toString();
    response.writeHead(302, { location: destination.toString() });
    response.end();
    return;
  }

  if (request.method === "GET" && url.pathname === "/auth/callback") {
    const returnedState = url.searchParams.get("state");
    const code = url.searchParams.get("code");
    const expectedState = pendingState;
    pendingState = undefined;
    const returnedStateBytes = returnedState ? Buffer.from(returnedState) : undefined;
    const expectedStateBytes = expectedState ? Buffer.from(expectedState.value) : undefined;

    if (
      !expectedState ||
      Date.now() - expectedState.createdAt > stateLifetimeMs ||
      !returnedStateBytes ||
      !expectedStateBytes ||
      returnedStateBytes.length !== expectedStateBytes.length ||
      !timingSafeEqual(returnedStateBytes, expectedStateBytes)
    ) {
      sendText(response, 400, "Invalid or expired OAuth state. Start again at /auth/login.");
      return;
    }
    if (!code) {
      sendText(response, 400, "Authorization code was not returned by Mercado Livre.");
      return;
    }

    const tokens = await exchangeToken(
      new URLSearchParams({
        grant_type: "authorization_code",
        client_id: clientId!,
        client_secret: clientSecret!,
        code,
        redirect_uri: redirectUri!,
      }),
    );
    await saveTokens(tokens);
    sendText(response, 200, "Mercado Livre connected. Try /api/me and /api/sites/MLB/categories.");
    return;
  }

  if (request.method === "GET" && url.pathname === "/api/me") {
    await sendApiResponse(response, await apiGet("/users/me"));
    return;
  }

  const siteCategoriesMatch = url.pathname.match(/^\/api\/sites\/([A-Z]{3})\/categories$/);
  if (request.method === "GET" && siteCategoriesMatch) {
    const siteId = siteCategoriesMatch[1];
    await sendApiResponse(response, await apiGet(`/sites/${siteId}/categories`));
    return;
  }

  const categoryMatch = url.pathname.match(/^\/api\/categories\/([^/]+)\/attributes$/);
  if (request.method === "GET" && categoryMatch) {
    const categoryId = encodeURIComponent(categoryMatch[1]);
    await sendApiResponse(response, await apiGet(`/categories/${categoryId}/attributes`));
    return;
  }

  sendText(response, 404, "Not found.");
}

for (const [name, value] of Object.entries({
  ML_CLIENT_ID: clientId,
  ML_CLIENT_SECRET: clientSecret,
  ML_REDIRECT_URI: redirectUri,
  ML_TOKEN_ENCRYPTION_KEY: tokenEncryptionKey,
})) {
  if (!value) {
    throw new Error(`${name} is required. Copy .env.example to .env and configure it.`);
  }
}
getEncryptionKey();

tokenSet = await loadTokens();

const server = createServer((request, response) => {
  void handleRequest(request, response).catch((error: unknown) => {
    console.error("Request failed:", error instanceof Error ? error.message : "Unknown error");
    if (!response.headersSent) {
      sendText(response, 500, "Request failed. Check the local server output.");
    } else {
      response.destroy();
    }
  });
});

server.listen(port, "127.0.0.1", () => {
  console.log(`Mercado Livre integration spike listening on http://localhost:${port}`);
});

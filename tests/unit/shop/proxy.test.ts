import { execFile } from "node:child_process";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import http from "node:http";
import https from "node:https";
import type { AddressInfo, Server } from "node:net";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import type { TLSSocket } from "node:tls";
import { promisify } from "node:util";
import ts from "typescript";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { certificateFor } from "./certificate";

/** Everything here runs on 127.0.0.1. Names ending in .invalid never exist, so only the pinned address can work. */
const servers: Server[] = [];
const proxied: string[] = [];
const names: (string | false | null)[] = [];
const hosts: (string | undefined)[] = [];
let proxyConnections = 0;
let folder = "";
let ports = { http: 0, https: 0 };
let results: Record<"http" | "https" | "otherName" | "controlHttp" | "controlHttps", string>;

async function listen(server: Server): Promise<number> {
  servers.push(server);
  await new Promise<void>((ready) => server.listen(0, "127.0.0.1", ready));
  return (server.address() as AddressInfo).port;
}

/** Plain JavaScript copies of the real files, for a Node process without Vitest. */
async function compile(): Promise<string> {
  for (const name of ["guarded-fetch", "address", "target"]) {
    const source = await readFile(`src/lib/shop/${name}.ts`, "utf8");
    const { outputText } = ts.transpileModule(source, {
      compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true },
    });
    await writeFile(join(folder, `${name}.js`), outputText);
  }
  return join(folder, "guarded-fetch.js");
}

beforeAll(async () => {
  folder = await mkdtemp(join(tmpdir(), "guarded-fetch-"));
  const { key, cert } = certificateFor("shop.invalid");
  const trusted = join(folder, "trusted.crt");
  await writeFile(trusted, cert);

  const proxy = http.createServer((request, reply) => {
    proxied.push(`${request.method} ${request.url}`);
    reply.end("from the proxy");
  });
  proxy.on("connection", () => proxyConnections++);
  proxy.on("connect", (request, socket) => {
    proxied.push(`CONNECT ${request.url}`);
    socket.end("HTTP/1.1 502 Bad Gateway\r\n\r\n");
  });
  const secure = https.createServer({ key, cert }, (request, reply) => {
    names.push((request.socket as TLSSocket & { servername: string | false }).servername);
    hosts.push(request.headers.host);
    reply.end("direct");
  });
  ports = { http: await listen(http.createServer((_request, reply) => reply.end("direct"))), https: await listen(secure) };
  const proxyUrl = `http://127.0.0.1:${await listen(proxy)}`;

  const clean = Object.entries(process.env).filter(([name]) => !/proxy|^NODE_OPTIONS$/i.test(name));
  const { stdout } = await promisify(execFile)(
    process.execPath,
    [resolve("tests/unit/shop/proxy-child.mjs"), await compile(), String(ports.http), String(ports.https)],
    {
      timeout: 20_000,
      env: {
        ...(Object.fromEntries(clean) as NodeJS.ProcessEnv),
        NODE_PATH: resolve("node_modules"),
        NODE_EXTRA_CA_CERTS: trusted,
        NODE_USE_ENV_PROXY: "1",
        HTTP_PROXY: proxyUrl,
        HTTPS_PROXY: proxyUrl,
        NO_PROXY: "",
      },
    },
  );
  results = JSON.parse(stdout);
}, 30_000);

afterAll(async () => {
  for (const server of servers) server.close();
  if (folder) await rm(folder, { recursive: true, force: true });
});

describe("pinned request, with a proxy set in the environment", () => {
  it("never goes through the proxy, while the default agent does", () => {
    expect(results).toMatchObject({ http: "200 direct", https: "200 direct", controlHttp: "200 from the proxy" });
    expect(results.controlHttps).toMatch(/^failed /);
    // Only the two control requests, and not even an unused connection from the others.
    expect(proxied).toEqual([`GET http://control.invalid:${ports.http}/`, `CONNECT control.invalid:${ports.https}`]);
    expect(proxyConnections).toBe(2);
  });

  it("keeps the original name in SNI and in the Host header", () => {
    expect(names).toEqual(["shop.invalid"]);
    expect(hosts).toEqual([`shop.invalid:${ports.https}`]);
  });

  it("refuses a trusted certificate made for another name, before sending anything", () => {
    expect(results.otherName).toBe("ERR_TLS_CERT_ALTNAME_INVALID");
    expect(hosts).not.toContain(`other.invalid:${ports.https}`);
  });
});

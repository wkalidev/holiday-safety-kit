// Started by proxy.test.ts, because Node reads the proxy and certificate settings only when it starts.
import http from "node:http";
import https from "node:https";
import { pathToFileURL } from "node:url";

const [compiled, httpPort, httpsPort] = process.argv.slice(2);
const { pinnedRequest } = (await import(pathToFileURL(compiled).href)).default;
const local = { address: "127.0.0.1", family: 4 };

const pinned = async (url) => {
  try {
    const { status, body } = await pinnedRequest(new URL(url), local, {}, AbortSignal.timeout(5000));
    let text = "";
    for await (const chunk of body) text += chunk;
    return `${status} ${text}`;
  } catch (error) {
    return error.code;
  }
};

/** The same pinned lookup, but with the default agent. */
const control = (url) =>
  new Promise((done) => {
    const lookup = (_host, options, callback) => (options.all ? callback(null, [local]) : callback(null, local.address, local.family));
    (url.startsWith("https:") ? https : http)
      .get(url, { lookup, signal: AbortSignal.timeout(5000) }, async (reply) => {
        let text = "";
        for await (const chunk of reply) text += chunk;
        done(`${reply.statusCode} ${text}`);
      })
      .on("error", (error) => done(`failed ${error.code}`));
  });

const results = {
  http: await pinned(`http://shop.invalid:${httpPort}/`),
  https: await pinned(`https://shop.invalid:${httpsPort}/`),
  otherName: await pinned(`https://other.invalid:${httpsPort}/`),
  controlHttp: await control(`http://control.invalid:${httpPort}/`),
  controlHttps: await control(`https://control.invalid:${httpsPort}/`),
};
console.log(JSON.stringify(results));

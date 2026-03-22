/**
 * Starts `next dev` on the first free port in range [start, end] (default 3000–3019).
 * Fixes EADDRINUSE when another app (or a stuck Node process) already uses 3000.
 */
const net = require("net");
const path = require("path");
const { spawn } = require("child_process");

const HOST = "127.0.0.1";
const START = 3000;
const END = 3019;

const root = path.join(__dirname, "..");
process.chdir(root);

function portFree(port) {
  return new Promise((resolve) => {
    const srv = net.createServer();
    srv.once("error", () => resolve(false));
    srv.once("listening", () => {
      srv.close(() => resolve(true));
    });
    srv.listen(port, HOST);
  });
}

async function pickPort() {
  for (let p = START; p <= END; p++) {
    if (await portFree(p)) return p;
  }
  console.error(
    `[web] No free port between ${START} and ${END}. Close other apps using those ports, then try again.`
  );
  process.exit(1);
}

(async () => {
  const port = await pickPort();
  const url = `http://${HOST}:${port}`;
  const line = "=".repeat(62);
  console.log(`
${line}
  YOUR FULL STYLED SITE (Next.js + Tailwind) — open this exact link:
  ${url}
  (Do not use another port; if this is not :3000, something else stole 3000.)
${line}
`);

  let nextCli;
  try {
    nextCli = require.resolve("next/dist/bin/next");
  } catch {
    console.error("[web] Could not find Next.js. Run npm install in the frontend folder.");
    process.exit(1);
  }

  const child = spawn(process.execPath, [nextCli, "dev", "--hostname", HOST, "--port", String(port)], {
    stdio: "inherit",
    cwd: root,
    env: { ...process.env },
  });

  child.on("exit", (code) => process.exit(code ?? 0));
})();

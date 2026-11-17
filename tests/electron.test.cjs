const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { test } = require("node:test");

test("opens the local dashboard with an isolated renderer and quits on close", async () => {
  let options;
  let loaded;
  let quit = false;
  const handlers = {};
  const electron = {
    app: {
      whenReady: () => Promise.resolve(),
      on: (event, handler) => { handlers[event] = handler; },
      quit: () => { quit = true; },
    },
    BrowserWindow: class {
      constructor(value) { options = value; }
      loadFile(file) { loaded = file; }
    },
  };
  // Electron's native window API cannot run inside Node's test runner.
  const root = path.join(__dirname, "..");
  vm.runInNewContext(fs.readFileSync(path.join(root, "electron-main.cjs"), "utf8"), {
    require: (name) => name === "electron" ? electron : require(name),
    __dirname: root,
  });
  await Promise.resolve();
  assert.equal(loaded, path.join(root, "index.html"));
  assert.equal(options.webPreferences.nodeIntegration, false);
  assert.equal(options.webPreferences.contextIsolation, true);
  assert.equal(options.webPreferences.sandbox, true);
  handlers["window-all-closed"]();
  assert.equal(quit, true);
});

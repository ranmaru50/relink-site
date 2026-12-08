const panel = document.querySelector("[data-projector-demo]");
const load = panel.querySelector("[data-load]");
const read = panel.querySelector("[data-read]");
const summary = panel.querySelector("[data-summary]");
const output = panel.querySelector("[data-output]");
const message = panel.querySelector("[data-message]");
const ja = document.documentElement.lang === "ja";
const text = (j, e) => ja ? j : e;
const description = new URL("../examples/meeting-room.arxml", import.meta.url);
const responseFile = new URL("../examples/projector-status.json", import.meta.url);
const contract = {
  identifier: "https://example.org/contracts/projector/read-status/1",
  invocation: {
    result: {
      outputs: [{ name: "state", type: "string" }],
      representations: [{ mediaType: "application/json" }]
    }
  }
};
const readOnly = url => fetch(url, { method: "GET", credentials: "omit", redirect: "error" });
let capability;
load.addEventListener("click", async () => {
  load.disabled = read.disabled = true;
  capability = undefined;
  summary.hidden = output.hidden = true;
  message.textContent = text("記述を読み込み中…", "Loading the description…");
  try {
    const { ARRuntime, InMemorySemanticRegistry } =
      await import("./vendor/relink-web-runtime.js");
    const runtime = new ARRuntime({
      semanticRegistry: new InMemorySemanticRegistry([contract]),
      resourceFetcher: { async fetchText(url) {
        if (url !== description.href) throw new Error("Unexpected description URL");
        const result = await readOnly(url);
        if (!result.ok) throw new Error("Description unavailable");
        return result.text();
      }},
      httpInvoker: { async invoke(url, request) {
        if (url.href !== responseFile.href || request.method !== "GET") {
          throw new Error("Only the included mock read is allowed");
        }
        return readOnly(url);
      }}
    });
    const doc = await runtime.load(description.href);
    const found = doc.getCapability("projector-status");
    if (found?.evaluation.availability !== "READY") throw new Error("Example route not ready");
    capability = found;
    summary.hidden = false;
    message.textContent = text(
      "プロジェクターの状態を読む機能が見つかりました。状態はまだ取得していません。",
      "Found the projector status capability. No status has been requested yet."
    );
  } catch {
    message.textContent = text("サンプルの読み込みに失敗しました。再試行してください。", "The example could not load. Try again.");
  } finally {
    load.disabled = false;
    read.disabled = !capability;
  }
});
read.addEventListener("click", async () => {
  if (!capability) return;
  read.disabled = load.disabled = true;
  output.hidden = true;
  message.textContent = text("模擬応答を取得中…", "Reading the simulated response…");
  try {
    const result = await capability.invoke({}, { accept: "application/json" });
    output.textContent = JSON.stringify(result.values, null, 2);
    output.hidden = false;
    message.textContent = text("模擬データを取得しました。standby は待機中です。", "Received simulated data. standby means the mock projector is idle.");
  } catch {
    message.textContent = text("模擬データを取得できませんでした。", "The simulated response could not be read.");
  } finally {
    read.disabled = load.disabled = false;
  }
});

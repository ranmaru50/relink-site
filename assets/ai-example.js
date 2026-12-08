const form = document.querySelector("[data-ai-example]");
const scenario = form.querySelector("select");
const answer = form.querySelector("output");
const ja = document.documentElement.lang === "ja";
const scenarios = {
  ok: ["搬入口07は利用可能（模擬観測：14:00、照会：14:01）。", "Dock 07 is available (simulated observation 14:00; query 14:01)."],
  missing: ["どの搬入口ですか？ 対象がわかるまで取得しません。", "Which dock? No read is attempted until the target is known."],
  stale: ["現在の状態は確認できません。最終観測は13:50、照会時刻は14:01です。", "Current status is unknown. The last observation was at 13:50; it is now 14:01 in this example."],
  denied: ["この搬入口の状態を読む権限がありません。状態は推測しません。", "This read is not authorized. No status is inferred."]
};
form.addEventListener("submit", event => {
  event.preventDefault();
  answer.textContent = scenarios[scenario.value]?.[ja ? 0 : 1] ?? "";
});

#!/usr/bin/env node
/* 暖陽單字 BusStop 7000 推播：GitHub Actions 每天 06:00、16:30（台灣時間）執行
   讀 Supabase 的訂閱清單（busstop_push_targets，需要密鑰）→ 用 web-push 送出；失效的訂閱刪掉。
   下午那一次會略過「已登入且今天三站都完成」的學生。 */
import webpush from "web-push";
const SB_URL = "https://ygmtpcrnoqxziiyrnmmq.supabase.co";
const SB_ANON = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InlnbXRwY3Jub3F4emlpeXJubW1xIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODk5MzIzMjYsImV4cCI6MjEwNTUwODMyNn0.a_o8Hgbbf2pawUc_eSN0y7lF4MXcpg6iOe-akigjcOM";
const { VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, BUSSTOP_PUSH_SECRET } = process.env;
if (!VAPID_PRIVATE_KEY || !BUSSTOP_PUSH_SECRET) { console.error("缺少 VAPID_PRIVATE_KEY 或 BUSSTOP_PUSH_SECRET"); process.exit(1); }
webpush.setVapidDetails("https://arink393-ai.github.io/grammarpath/busstop/", VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY);

// 判斷是早上還是下午那一班，並等到整點（台灣 = UTC+8）
const twNow = () => new Date(Date.now() + 8 * 3600e3);
let slot = process.env.SLOT || (twNow().getUTCHours() < 12 ? "morning" : "afternoon");
if (!process.env.NOW) {
  const t = twNow(), target = new Date(t); target.setUTCHours(slot === "morning" ? 6 : 16, slot === "morning" ? 0 : 30, 0, 0);
  const wait = target - t;
  if (wait > 0 && wait < 40 * 60e3) { console.log(`等 ${Math.round(wait / 1000)} 秒到 ${slot === "morning" ? "06:00" : "16:30"}`); await new Promise(r => setTimeout(r, wait)); }
}
const rpc = (fn, body) => fetch(`${SB_URL}/rest/v1/rpc/${fn}`, { method: "POST", headers: { apikey: SB_ANON, Authorization: `Bearer ${SB_ANON}`, "Content-Type": "application/json" }, body: JSON.stringify(body) });
const res = await rpc("busstop_push_targets", { p_secret: BUSSTOP_PUSH_SECRET });
if (!res.ok) { console.error("讀取訂閱失敗", res.status, await res.text()); process.exit(1); }
const targets = await res.json();
const MSG = {
  morning: { title: "☀️ 早安！暖陽公車進站了", body: "上學路上 12 分鐘：暖身喚醒 → 耳機新知 → 實戰驗收，今天也一起搭車吧！" },
  afternoon: { title: "🚌 放學公車進站", body: "今天的單字路線還沒跑完，回家路上補一下，保住連續打卡！" }
};
let sent = 0, skipped = 0, pruned = 0, failed = 0;
for (const t of targets) {
  if (slot === "afternoon" && t.done_today) { skipped++; continue; }
  const payload = JSON.stringify({ ...MSG[slot], tag: "busstop-" + slot, url: "busstop/" });
  try { await webpush.sendNotification({ endpoint: t.endpoint, keys: { p256dh: t.p256dh, auth: t.auth } }, payload, { TTL: 3 * 3600, urgency: "high" }); sent++; }
  catch (e) {
    if (e.statusCode === 404 || e.statusCode === 410) { await rpc("busstop_push_prune", { p_secret: BUSSTOP_PUSH_SECRET, p_endpoint: t.endpoint }); pruned++; }
    else { failed++; console.warn("send fail", e.statusCode, String(e.body || e.message).slice(0, 120)); }
  }
}
console.log(`${slot}: 訂閱 ${targets.length}、送出 ${sent}、已完成略過 ${skipped}、失效刪除 ${pruned}、失敗 ${failed}`);

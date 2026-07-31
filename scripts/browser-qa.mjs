import { chromium } from "playwright-core";
import { fileURLToPath } from "node:url";

const baseUrl = process.env.SEEK_BASE_URL ?? "http://127.0.0.1:5173/";
const outputDir = new URL("../qa/", import.meta.url);
const browser = await chromium.launch({ channel: "chrome", headless: true });
const context = await browser.newContext({
  viewport: { width: 1600, height: 1000 },
  colorScheme: "light",
  locale: "zh-CN",
});
const page = await context.newPage();
const issues = [];

page.on("console", (message) => {
  if (message.type() === "error") issues.push(`console: ${message.text()}`);
});
page.on("pageerror", (error) => issues.push(`pageerror: ${error.message}`));

async function screenshot(name, fullPage = true) {
  await page.screenshot({
    path: fileURLToPath(new URL(name, outputDir)),
    fullPage,
  });
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

await page.goto(baseUrl, { waitUntil: "networkidle" });
assert(await page.getByText("进入曦客 SEEK").isVisible(), "登录页未显示");
await screenshot("01-login.png");

await page.getByRole("button", { name: "开始演示" }).click();
await page.getByRole("button", { name: "我已了解，进入系统" }).click();
await page.waitForLoadState("networkidle");
assert(await page.getByText("财税商机驾驶舱").first().isVisible(), "驾驶舱未显示");
assert((await page.getByText("10,000").count()) > 0, "企业总量未显示");
assert(await page.getByText("含 100 家官方名单主体").isVisible(), "100 家真实主体统计未显示");
await screenshot("02-dashboard.png");

await page.getByRole("button", { name: /代理记账新开/ }).first().click();
await page.waitForTimeout(300);
assert(await page.getByText("代理记账新开 · 智能筛选").isVisible(), "代理记账筛选页未显示");
await screenshot("03-bookkeeping-filter.png");

await page.getByRole("button", { name: "立即筛选" }).click();
await page.waitForTimeout(250);
assert(await page.getByText(/找到企业/).isVisible(), "筛选结果计数未显示");

const firstDetailButton = page.getByRole("button", { name: /查看详情/ }).first();
assert(await firstDetailButton.isVisible(), "企业详情入口未显示");
await firstDetailButton.click();
await page.waitForTimeout(250);
assert(await page.getByRole("button", { name: /财税信息/ }).isVisible(), "企业详情页签未显示");
await screenshot("04-enterprise-detail.png");

await page.getByRole("button", { name: /财税信息/ }).click();
await page.waitForTimeout(150);
assert(await page.getByRole("heading", { name: "经营异常记录" }).isVisible(), "财税详情未显示");
await screenshot("05-finance-detail.png");

await page.getByRole("button", { name: /联系方式/ }).click();
await page.waitForTimeout(150);
assert(await page.getByText("公开演示版已脱敏").isVisible(), "联系方式脱敏提示未显示");
await screenshot("06-contacts.png");

const businessNavigation = page.getByRole("navigation", { name: "业务导航" });
for (const [label, heading] of [
  ["经营异常解除", "经营异常解除 · 智能筛选"],
  ["税务异常解除", "税务异常解除 · 智能筛选"],
  ["年报客群", "年报客群 · 智能筛选"],
]) {
  await businessNavigation.getByRole("button", { name: label, exact: true }).click();
  await page.waitForTimeout(150);
  assert(await page.getByText(heading).isVisible(), `${label}筛选页未显示`);
}

for (const [label, heading] of [
  ["我的收藏", "我的收藏"],
  ["企业名单", "企业名单"],
  ["导出记录", "导出记录"],
]) {
  await businessNavigation.getByRole("button", { name: label, exact: true }).click();
  await page.waitForTimeout(100);
  assert(await page.getByRole("heading", { name: heading, exact: true }).isVisible(), `${label}页面未显示`);
}

await page.getByRole("button", { name: "项目说明", exact: true }).click();
await page.waitForTimeout(100);
assert(await page.getByRole("heading", { name: "曦客 SEEK", exact: true }).isVisible(), "独立项目说明页未显示");
await screenshot("07-project-about.png");

await browser.close();

if (issues.length) {
  throw new Error(`浏览器控制台发现问题：\n${issues.join("\n")}`);
}

console.log(JSON.stringify({
  status: "passed",
  checked: [
    "登录",
    "驾驶舱",
    "四个财税客群",
    "企业详情",
    "财税信息",
    "联系方式脱敏",
    "收藏/名单/导出",
    "独立项目说明",
  ],
  screenshots: 7,
}, null, 2));

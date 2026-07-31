# 曦客 SEEK · 财税拓客系统

曦客 SEEK 是邓雨鑫（尘曦）的秋招作品集项目。它聚焦广州财税行业的企业拓客场景，用可交互的桌面端产品演示企业筛选、商机证据、详情查看、收藏、名单与脱敏导出流程。

## 现在如何在电脑上打开

最简单的方法：

1. 打开 `E:\曦客财税拓客平台`
2. 双击 `启动曦客.bat`
3. 等待浏览器自动打开 `http://127.0.0.1:5173`
4. 点击“开始演示”

演示账号已经填写：

- 账号：`demo@seek.local`
- 密码：`seek2026`

关闭运行脚本的黑色窗口即可停止本地服务。

## 已完成范围

- 正式的深林绿与香槟金视觉系统
- 演示登录与财税商机驾驶舱
- 代理记账新开
- 经营异常解除
- 税务异常解除
- 年报客群
- 高级条件组合：满足全部 / 满足任一、保存、复制、粘贴
- 企业卡片与表格结果、分页、排序、批量选择
- 企业信息、财税信息、公开联系方式、知识产权、招投标、数据来源
- 股东、主要人员、对外投资与分支机构普通表格
- 收藏、企业名单、CSV 脱敏导出与导出记录
- 独立项目说明页

本版本不包含 CRM、AI 机器人、企业图谱、股权穿透、员工人脉和跟进记录。

## 数据真实性说明

项目固定生成 10,000 家企业样本：

- 100 家为广州市政府网站公开名单中可核验的真实企业主体
- 9,900 家为明确标记的虚构演示企业

真实主体只展示来源明确证明的字段。真实企业不会被附加未经核验的经营异常、税务异常、年报状态或个人手机号；来源未证明的经营状态与风险等级统一显示为“待核验”。

当前真实主体来源：

- [广州市统计局 2025 年度“综合查一次”抽查企业名单公示](https://tjj.gz.gov.cn/new_tjfz/xzzf/content/post_10192354.html)
- [广州市统计局 2025 年度双随机抽查企业名单公示](https://tjj.gz.gov.cn/new_tjfz/xzzf/content/post_10192380.html)
- [广州市国资委市属企业信息公开情况](https://gzw.gz.gov.cn/gk/gzssqyxxgkzl/ssqyxxgkqk/content/post_7904206.html)

政府抽查名单只用于核验企业名称和统一社会信用代码，不代表企业存在任何异常。

## 双数据集设计

公开数据集只允许保存脱敏值，完整电话只能放在本机私有文件：

- 公开结构示例：`data\PRIVATE_CONTACTS.example.json`
- 本机私有文件：`public\data\private\contacts.private.json`

本机私有目录已被 `.gitignore` 排除，不会进入公开仓库。默认使用公开演示数据；只有本机显式开启私有数据开关后，应用才会读取该文件。页面和 CSV 导出始终只使用 `maskedValue`，不会显示或导出 `privateValue`。

如需在本机启用私有联系方式文件，复制 `.env.example` 为 `.env.local`，并将其改为：

```text
VITE_ENABLE_PRIVATE_DATASET=true
```

公开部署不设置该变量，因此不会请求或加载本机私有数据。

录入号码时必须同时保存来源页面、采集日期与证据说明，只接受页面明确公开为企业业务联系，或与负责人身份明确关联的号码。无法证明来源的私人手机号不录入。

## 开发校验

```powershell
npm run test
npm run check:privacy
npm run build
npm run qa:browser
```

这些命令分别验证数据与筛选逻辑、公开数据隐私、正式构建和 Chrome 页面巡检。

## 部署到 GitHub Pages

仓库已经包含 `.github/workflows/deploy-pages.yml`。发布到 GitHub 后：

1. 打开仓库的 `Settings`
2. 左侧选择 `Pages`
3. 在 `Build and deployment` 的 `Source` 中选择 `GitHub Actions`
4. 打开 `Actions`，等待 `Deploy SEEK to GitHub Pages` 变成绿色
5. 回到 `Settings → Pages` 查看公开网址

以后每次向 `main` 分支推送更新，网站都会自动重新构建和部署。

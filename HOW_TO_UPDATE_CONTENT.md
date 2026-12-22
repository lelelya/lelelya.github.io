# How to update my website content

本站是纯静态前端（HTML/CSS/JavaScript），构建脚本只把 Markdown 变成文章页和数据文件。部署由 GitHub Actions 自动完成，不再需要手动发布。

## 目录速查

- `dist/client/`：站点本体，直接提交部署。
- `dist/client/data/`：个人资料、项目、音乐、友链、Giscus 配置。
- `content/diary/`、`content/notes/`：Diary 与 Study Note 的 Markdown 源文件。
- `scripts/build-content.mjs`：构建脚本。
- `.github/workflows/pages.yml`：push 到 `master` 后自动构建并发布 GitHub Pages。

## 写一篇 Diary 或 Study Note

1. 在 `content/diary/` 或 `content/notes/` 新建 `.md` 文件。文件名会成为链接地址，只能使用小写英文字母、数字和连字符，例如 `my-topic.md`。
2. 在文件开头写 YAML front matter。`type` 必须与所在目录一致；`title`、`date` 必填，`tags` 可留空。

   ```yaml
   ---
   title: 你的文章标题
   date: "2026-09-22"
   type: diary
   tags:
     - AI
     - life
   ---
   ```

3. 在第二个 `---` 之后写正文。支持标题、列表、粗体、斜体、链接、图片、引用、行内代码、围栏代码块和表格。代码块可标 `cpp`、`python`、`ascend-c`；Ascend C 暂按 C++ 语法着色。图片文件放在 `dist/client/assets/`，正文使用 `/assets/文件名.webp` 这样的站内路径。
4. 本地预览：首次运行 `npm install`，之后每次新增或修改文章运行 `npm run build`，再用任意静态服务器（例如 `npx serve dist/client`）打开查看。检查无误后提交，构建产物可以一起提交，也可以只提交 Markdown。

构建会自动生成独立页面、首页及 Diary/Notes 列表数据，并按日期倒序排列。若目录里没有 Markdown，页面继续显示空状态。删除文章后再次构建，会移除对应的生成页。构建报错时先检查提示中的文件名和 front matter，不要直接修改生成文件。

## 构建与部署

- push 到 `master` 会自动执行 `npm ci` → `npm run build:pages` → `npm run check:site` → 发布 `dist/pages`，所以只改 `content/` 不本地构建也会上线。
- `dist/client/diary/<slug>/`、`dist/client/notes/<slug>/`、`data/diary.json`、`data/notes.json`、`data/search-index.json`、`sitemap.xml`、`feed.xml` 是生成文件，部署时会被重新生成；本地改过也没关系，不要手工编辑它们。
- `npm run check:site` 会检查站内死链、CSS 图片引用，以及 sitemap/RSS 是否漏掉文章；CI 里失败会阻止部署。
- `robots.txt`、`404.html`、`assets/giscus-theme.css` 和 `assets/og-cover.png`（社交分享封面）是手写文件，改动较少；`og-cover.png` 是链接预览图，改站点名或域名时记得同步。
- 只改 `dist/client/` 里的静态页面、样式、图片或 JSON 时，直接提交即可，构建不会覆盖这些文件。

## 修改其他内容

- `dist/client/data/profile.json`：昵称、头像、问候、兴趣、自我介绍和 Profile 链接。`introduction.text` 是一整段自我介绍，居中显示、按卡片宽度自动折行，写在一行即可；`introduction.quote` 是下面的诗句，`text` 写正文、`author` 生成小字署名，删除整个 `quote` 字段就不显示诗句；`introduction.signature` 可选，填了会在简介下方显示落款。`Blogroll↗` 使用 `"action": "blogroll"` 打开友链弹窗；普通链接使用 `label` 和 `url`。
- `dist/client/data/projects.json`：只添加真实项目；可填 `icon`、`name`、`description`、`tags` 和实际存在的 `url`。
- `dist/client/data/music.json`：填写歌曲、歌手、封面和音频路径。音频文件放入 `dist/client/assets/audio/`，并确保你拥有公开播放权。
- `dist/client/data/blogroll.json`：添加友链名称、网址、简介和头像路径。友链头像放入 `dist/client/assets/friends/`；页面会自动生成可点击的友链卡片。
- `dist/client/data/guestbook.json`：Giscus 配置（`repo`、`repoId`、`category`、`categoryId`、`theme`）。留言保存在该仓库 GitHub Discussions 的对应分类里，不需要数据库；如果仓库改名或换了分类，这几个值要同步更新。`theme` 指向 `assets/giscus-theme.css`，那是按站点配色写的自定义主题（本质是覆盖 Giscus 的 CSS 变量），想调颜色直接改里面的变量即可。

## 图片

`dist/client/assets/` 里的插画、边框和头像都是 WebP，按显示尺寸的 2 倍导出即可，不要再放入几 MB 的 PNG/GIF。聊天头像这类小图 256px 足够，整页宽度的大背景 1740px 左右足够。新增图片后记得同步修改 `site.css` 或对应 JSON 里的路径。

## 旧文件说明

`worker/`、`drizzle/`、`.openai/` 是早期基于 Cloudflare D1 的留言接口实现，现在的留言走 Giscus，前端不再调用它。构建脚本仍会把它们复制到 `dist/server/`，但 GitHub Pages 不会发布这部分。确认不再使用后可以整体删除，并去掉 `scripts/build-content.mjs` 末尾拷贝 `dist/server`、`dist/.openai` 的几行。

## 注意

- JSON 字符串须使用英文双引号；最后一项后面不要加逗号。
- 页面结构在 `dist/client/index.html`，样式在 `dist/client/assets/site.css`，浏览器端交互在 `dist/client/assets/site.js`。
- 每个 `dist/client/diary/`、`dist/client/notes/` 下的文章页顶部都有一行“Generated from content/*.md”注释，带这行的是生成文件，不要手改。

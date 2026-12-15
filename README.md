# Leego Design Director

v1.6.0 支持双尺寸封面与 9:16 中文关键帧。见 [封面定稿](references/cover-v4.png) 和 [成片拆解](references/cover-and-cut.md)。现有导出脚本用于正片关键帧，封面按指南另排。含思源宋体、纸张模板、图表和 36 个业务插图变体。案例数据仅供演示。

![六帧参考](references/six-fusion.jpg)

## 同事安装

[下载最新 ZIP](https://github.com/jiamo-coder/leego-design-director/archive/refs/heads/main.zip)。解压后将含 SKILL.md 的目录改名为 leego-design-director，放入 ~/.codex/skills/。已有安装先备份，保留本机改动。重开 Codex 会话。

也可把下句交给 Codex

> 请审核并安装 https://github.com/jiamo-coder/leego-design-director 的最新稳定版本到个人 Skills 目录，使用普通文件副本，保留旧版本。验证 scripts/sync.py --verify 后，用 $leego-design-director 将我的口播做成竖屏关键帧。

## 更新

每次调用查 [版本清单](latest.json)。需要 Python 3.9+、curl、Git。检查通过后可在安装目录运行 python3 scripts/sync.py --apply。更新取同版本 Git 标签，检查 SHA-256、保留本地额外文件并备份。不会将你的口播、图像或本地修改自动上传。

## 导出

将 assets 复制到项目工作目录并编辑 index.html。在项目安装 Node.js 20+、playwright、sharp 和 Chromium。运行 node /path/to/leego-design-director/scripts/render.mjs ./assets ./output-01。详见 [设计指南](references/design.md)。思源宋体附 [OFL](assets/OFL.txt)，MiSans 读取本机字体。品牌原件仅用于相应品牌，产品与助手图标见 [Leego UI](https://github.com/jiamo-coder/leego-design-ui)。业务插图离线快照见 [目录](references/illustrations/illustrations.json)。

# 经营实物与图标复用 · 1.5.0

以 [六帧合成参考](six-fusion.jpg) 为准。保留 [实物稿](six-food.jpg) 的主体和 [图标稿](six-approved.jpg) 的业务插图，沿用原镜号、构图和字幕。摄影是场景说明，不充当用户实际货品或采购凭据。

- 08 用一个成品占便签右侧约三分之一，左侧保留重磅名称。原料分支从纸底伸出。
- 11 保持三路消息汇聚到一个人。突出角色变化，不塞食材。
- 19 同一列放等光学大小的实物，右侧价格区间共用数轴，名称、单位和范围始终可读。
- 21 用模型、工作台、业务系统三层说明接入。品牌原标留白，不能用近似符号。
- 22 保留口语问题、对应的实物与三步动作。可从同一组报价按分计算极差，不能写成节省金额。
- 24 同一任务，上方弱化逐项处理，下方并列三个等高窗口。实物、价格区间和表格分别代表三种输出。个人示例不外推为普遍性能。
- 一组实物沿用左上柔光、自然颜色、干净透明边缘，避开折角、标签、数字和连线。实物沿任务复现，勿把食品当品牌图标。

## 先查库，再取用，缺项再贡献

1. 读取同级 leego-design-ui 的 references/icon-service.md 和 assets/icon-library.json，查稳定 ID、中文名、别名、变体及权利。核对 stable 和目录哈希，远端不可用时用校验过的本地快照。用 scripts/icon.mjs 按语义查找，指定精确 ID、变体、目标目录时才导出。可用 LEEGO_UI 指定 UI Skill 根目录。
2. 小葫芦业务系统用 product.xiaohulu 的 original，小葫芦采购助手用 bot.gourd 的 webp，勿混用产品标和助手头像，Geetimer 白色 G 用 brand.geetimer.g 的 white。禁止生成、描摹、变色或给品牌加外壳。视频大图标用 Leego UI 的 illustration.* 系列。找货用 package:blue，评论用 message:amber，报价用 tag:mint，三步流程比价用 tag:amber，汇总用 table:mint，客服用 headset:amber。完整 ID 需带 illustration. 前缀。沿用同一语义的层次、光源与细线，禁止以普通按钮图标替换。缺项按 UI 的 references/illustrations.md 批量生成候选。只带使用的原件，记录 ID、变体、目录版本和 SHA-256。导出前复核，匹配失败不得用手绘代替。已有历史定稿保持原样。
3. 缺项先排除同义项，按 UI 家族建立独立候选。小尺寸通用控件图标用 24 网格、1.75 圆角线与同槽位实心版。验深浅底和缩略图，附名称、用途、来源、权利、变体、哈希。获授权的本地贡献放在 UI 的 assets/icons/local/<稳定ID>/index.json 旁，使用相对文件名。正式目录优先，已收录后停用同名本地扩展。未获库维护授权时随交付附候选包。不得改写签名快照、冒充正式发布或上传未授权素材。

示例命令

    node scripts/icon.mjs 小葫芦
    node scripts/icon.mjs illustration.package blue ./art
    node scripts/icon.mjs product.xiaohulu original ./art

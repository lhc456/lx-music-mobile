<p align="center"><a href="https://github.com/lyswhut/lx-music-mobile"><img width="200" src="./doc/images/icon.png" alt="lx-music logo"></a></p>

<h1 align="center">LX Music 移动版</h1>

<p align="center">
  <a href="https://github.com/lyswhut/lx-music-mobile/releases"><img src="https://img.shields.io/github/release/lyswhut/lx-music-mobile" alt="Release version"></a>
  <a href="https://github.com/lyswhut/lx-music-mobile/actions/workflows/release.yml"><img src="https://github.com/lyswhut/lx-music-mobile/workflows/Build/badge.svg" alt="Build status"></a>
  <a href="https://github.com/lyswhut/lx-music-mobile/actions/workflows/beta-pack.yml"><img src="https://github.com/lyswhut/lx-music-mobile/workflows/Build%20Beta/badge.svg" alt="Build status"></a>
  <a href="https://github.com/facebook/react-native"><img src="https://img.shields.io/github/package-json/dependency-version/lyswhut/lx-music-mobile/react-native/master" alt="React native version"></a>
  <!-- <a href="https://github.com/lyswhut/lx-music-mobile/releases"><img src="https://img.shields.io/github/downloads/lyswhut/lx-music-mobile/latest/total" alt="Downloads"></a> -->
  <a href="https://github.com/lyswhut/lx-music-mobile/tree/dev"><img src="https://img.shields.io/github/package-json/v/lyswhut/lx-music-mobile/dev" alt="Dev branch version"></a>
  <!-- <a href="https://github.com/lyswhut/lx-music-mobile/blob/master/LICENSE"><img src="https://img.shields.io/github/license/lyswhut/lx-music-mobile" alt="License"></a> -->
</p>

<p align="center">基于 LX Music v1.9.4 的 Android 改版，支持每日推荐和个性化歌单</p>

## 本分支功能

- 默认启动后直接进入发现页（侧栏中的「首页」），不再恢复上次打开的「我的」页。首次启动不再弹出防骗提示或许可协议，仍可在「设置 → 关于 LX Music」查看[许可协议](#项目协议)。
- 发现页提供每日推荐、推荐歌单、搜索、最近播放、本地音乐、音源管理、排行榜和浏览歌单入口。界面布局参考 [MusicFree](https://github.com/maotoumao/MusicFree)。
- 底部迷你播放器支持播放、暂停和查看队列。全屏播放器可切换封面与歌词。
- 歌单、榜单详情、本地音乐和最近播放的曲目列表上方显示「全部播放」及曲目数。搜索结果可点按单首歌曲播放。
- 最近播放记录保存在当前设备，最多保留 100 首，可重播或清空。
- 首页、列表、播放按钮和播放器沿用洛雪的主题设置，支持切换原有主题并显示主题壁纸。

### 发现页推荐

| 功能 | 用法 |
| --- | --- |
| 每日推荐 | 点卡片查看当天最多 30 首歌曲，可点播单曲或全部播放。点列表右上角的「刷新推荐」可按最新偏好重新计算。 |
| 推荐歌单 | 每次推荐最多 12 个歌单，每组最多 3 个。点封面查看详情，有多组时可点「换一批」切换。 |

首次使用时，推荐从网易云音乐和酷我的热门歌单开始。随着收藏和播放记录增加，应用会优先推荐常听歌手的作品，以及与「我的收藏」有共同曲目的歌单。完整播放会提高对应歌手的权重，播放不到 10 秒就手动切到下一首会降低权重。

每日推荐会合并不同平台的同名同歌手曲目，过滤已收藏、标记为不喜欢和最近 7 天听过的歌曲。推荐歌单会跳过已保存的同源歌单。

推荐排序在设备上完成。应用会用最多两位偏好歌手的名字在网易云音乐搜索歌单，推荐请求不会上传完整收藏或播放记录。推荐结果按设备本地日期缓存，跨天自动更新。网络异常时会优先展示已有缓存，恢复联网后点「重试」。

### 安装 Android 测试包

本次自用测试包为 `build/android/LX-Music-v1.9.4-DailyMix-Universal.apk`，仅保存在本地，未随源码提交。通用包支持 arm64-v8a、armeabi-v7a、x86 和 x86_64，安装后无需连接电脑。加载新推荐和在线播放需要联网。

已验证可直接覆盖同一签名的上一版 `LX-Music-v1.9.4-PlayAll-Themes-Universal.apk`。如果手机装的是签名不同的版本，请先备份歌单和设置，再卸载旧版并安装测试包。

### 启用内置聚合音源

打开 **首页 → 音源管理 → 启用内置聚合音源**。Android 安装包包含来自 [pdone/lx-music-source 的快照](https://github.com/pdone/lx-music-source/tree/2792bff97ef92fbc8239e1a46d782f71a646ed2e) 的 17 个社区音源。聚合脚本按歌曲平台和音质尝试匹配线路，在线播放取决于上游服务当时的可用性。

也可在「音源管理 → 自定义源管理 → 导入」中手动添加自定义源。

### 本地构建与测试

本分支使用 Node.js 18、JDK 17、Android SDK Platform 36、Build Tools 35.0.0 和 NDK 26.1.10909125。在 `android/local.properties` 中设置 `sdk.dir` 指向本机 SDK 目录，然后从仓库根目录执行以下命令。

```sh
npm ci
node --test tests/recommendations.test.cjs
npm run pack:android:debug
```

调试包位于 `android/app/build/outputs/apk/debug/`，无需配置发布签名，运行时需用 `npm start` 启动 Metro。要生成可独立运行的 APK，请先参照 [签名配置](./android/app/build.gradle) 在本地设置自己的签名密钥，再在 macOS 或 Linux 上执行 `cd android && ./gradlew :app:assembleRelease`。产物位于 `android/app/build/outputs/apk/release/`，文件名以 `-universal.apk` 结尾的是通用包。

## 说明

所用技术栈：

- React Native
- Redux

已支持的平台：

- Android 5 及以上

***注：目前没有计划支持 iOS 和 HarmonyOS NEXT**。*<br>
*桌面版项目地址：<https://github.com/lyswhut/lx-music-desktop>*<br>
*LX Music 项目发展调整与新项目计划：https://github.com/lyswhut/lx-music-desktop/issues/1912*

上游版本变化请查看[更新日志](./CHANGELOG.md)。洛雪官方安装包见[上游 GitHub Releases](https://github.com/lyswhut/lx-music-mobile/releases)。

使用常见问题请参阅[移动版常见问题](https://lyswhut.github.io/lx-music-doc/mobile/faq)。

歌曲如何加入播放队列，以及各类列表的区别，见上游文档中的[音乐播放列表机制](https://lyswhut.github.io/lx-music-doc/mobile/faq/playlist)。

### 数据同步服务

从 v1.0.0 起，我们发布了一个独立的[数据同步服务](https://github.com/lyswhut/lx-music-sync-server#readme)。如果你有服务器，可以将其部署到服务器上作为私人多端同步服务使用，详情看该项目说明。

## 贡献代码

向洛雪上游提交 PR 时，请遵循以下要求。

- 对于添加新功能的 PR，建议在提交 PR 前先创建 Issue 进行说明，以确认该功能是否确实需要；
- 对于修复 bug 的 PR，请提供修复前后的说明及重现方式；
- 对于其他类型的 PR，则适当附上说明。

贡献代码步骤：

1. 参照[源码使用方法](https://lyswhut.github.io/lx-music-doc/mobile/use-source-code)设置开发环境；
2. 克隆本仓库代码并切换至 `dev` 分支进行开发；
3. 提交 PR 至 `dev` 分支。

<!--
## 用户界面

<p><img width="100%" src="https://github.com/lyswhut/lx-music-mobile/blob/master/doc/images/app.png" alt="lx-music mobile UI"></p> -->

## 项目协议

本项目基于 [Apache License 2.0](https://github.com/lyswhut/lx-music-mobile/blob/master/LICENSE) 许可证发行，以下协议是对于 Apache License 2.0 的补充，如有冲突，以以下协议为准。

---

*词语约定：本协议中的“本项目”指 LX Music（洛雪音乐）移动版项目；“使用者”指签署本协议的使用者；“官方音乐平台”指对本项目内置的包括酷我、酷狗、咪咕等音乐源的官方平台统称；“版权数据”指包括但不限于图像、音频、名字等在内的他人拥有所属版权的数据。*

### 一、数据来源

1.1 本项目的各官方平台在线数据来源原理是从其公开服务器中拉取数据（与未登录状态在官方平台 APP 获取的数据相同），经过对数据简单地筛选与合并后进行展示，因此本项目不对数据的合法性、准确性负责。

1.2 本项目本身没有获取某个音频数据的能力，本项目使用的在线音频数据来源来自软件设置内“自定义源”设置所选择的“源”返回的在线链接。例如播放某首歌，本项目所做的只是将希望播放的歌曲名、艺术家等信息传递给“源”，若“源”返回了一个链接，则本项目将认为这就是该歌曲的音频数据而进行使用，至于这是不是正确的音频数据本项目无法校验其准确性，所以使用本项目的过程中可能会出现希望播放的音频与实际播放的音频不对应或者无法播放的问题。

1.3 本项目的非官方平台数据（例如“我的列表”内列表）来自使用者本地系统或者使用者连接的同步服务，本项目不对这些数据的合法性、准确性负责。

### 二、版权数据

2.1 使用本项目的过程中可能会产生版权数据。对于这些版权数据，本项目不拥有它们的所有权。为了避免侵权，使用者务必在 **24 小时内** 清除使用本项目的过程中所产生的版权数据。

### 三、音乐平台别名

3.1 本项目内的官方音乐平台别名为本项目内对官方音乐平台的一个称呼，不包含恶意。如果官方音乐平台觉得不妥，可联系本项目更改或移除。

### 四、资源使用

4.1 本项目内使用的部分包括但不限于字体、图片等资源来源于互联网。如果出现侵权可联系本项目移除。

### 五、免责声明

5.1 由于使用本项目产生的包括由于本协议或由于使用或无法使用本项目而引起的任何性质的任何直接、间接、特殊、偶然或结果性损害（包括但不限于因商誉损失、停工、计算机故障或故障引起的损害赔偿，或任何及所有其他商业损害或损失）由使用者负责。

### 六、使用限制

6.1 本项目完全免费，且开源发布于 GitHub 面向全世界人用作对技术的学习交流。本项目不对项目内的技术可能存在违反当地法律法规的行为作保证。

6.2 **禁止在违反当地法律法规的情况下使用本项目。** 对于使用者在明知或不知当地法律法规不允许的情况下使用本项目所造成的任何违法违规行为由使用者承担，本项目不承担由此造成的任何直接、间接、特殊、偶然或结果性责任。

### 七、版权保护

7.1 音乐平台不易，请尊重版权，支持正版。

### 八、非商业性质

8.1 本项目仅用于对技术可行性的探索及研究，不接受任何商业（包括但不限于广告等）合作及捐赠。

### 九、接受协议

9.1 若你使用了本项目，即代表你接受本协议。

---

若对此有疑问请 mail to: lyswhut+qq.com (请将 `+` 替换成 `@`)

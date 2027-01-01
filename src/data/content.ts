import groupLogo from "../assets/group-logo.jpg";
import linkNas from "../assets/link-nas.svg";
import linkMusic from "../assets/link-music.svg";

export const site = {
  name: "闲云阁",
  tagline: "悠闲自在 尽在闲云阁",
  sub: "柚茶的小型服务器 · 不定时更新",
  kicker: "Est. 2025 · 清闲自在",
  address: "nyj.cc.cd",
  version: "1.12 - 26.2",
  recommendedVersion: "26.2",
  qq: "940937735",
  downloadUrl: "https://share.fnnas.net/s/3a0af61b28204908b0",
  footer: "© 2025-2027 闲云阁 · 柚茶的小型服务器 · 愿你此间 清闲自在 ^_^",
};

export const specs = [
  { icon: "cpu", label: "CPU", value: "i5-3570" },
  { icon: "ram", label: "运行内存", value: "16G" },
  { icon: "disk", label: "存储盘", value: "2TB" },
  { icon: "calendar", label: "开服时间", value: "2025年8月7号" },
] as const;

export const nameEvolution = ["无争之境", "清欢渡", "闲云阁"] as const;

export const navLinks = [
  { to: "/", label: "首页" },
  { to: "/status", label: "状态" },
  { to: "/announcements", label: "公告" },
  { to: "/faq", label: "问题解答" },
  { to: "/history", label: "历史记录" },
] as const;

export const moreLinks = [
  { to: "/rankings", label: "排行榜" },
  { to: "/about", label: "关于我们" },
  { to: "/more", label: "更多功能" },
] as const;

export interface Announcement {
  date: string;
  tag: string;
  title: string;
  body: string;
  image?: string;
  imageCaption?: string;
}

export const announcements: Announcement[] = [
  {
    date: "2026 年 8 月 30 日 14:26:47",
    tag: "开服公告",
    title: "我的世界开服",
    body: "闲云阁正式开服啦，欢迎各位前来游玩，服务器地址见「状态」页。",
  },
  {
    date: "2026 年 8 月 7 日 14:20:27",
    tag: "榜单公告",
    title: "感谢蒙山霍金 - 肥波",
    body: "感谢蒙山霍金 - 肥波，恭喜榜上有名！",
    image: "https://q1.qlogo.cn/g?b=qq&nk=3670984946&s=640",
    imageCaption: "蒙山霍金 - 肥波",
  },
];

export const links = [
  {
    title: "闲云阁 NAS",
    desc: "闲云阁的 NAS 服务器",
    href: "https://javatnt.fnos.net/",
    icon: linkNas,
  },
  {
    title: "栗雪音乐",
    desc: "在线音乐 · 免费聆听",
    href: "https://youcha.dpdns.org/",
    icon: linkMusic,
  },
] as const;

export const people = [
  {
    name: "javatnt",
    desc: "联系开发者",
    contact: "a3677284101@outlook.com",
    avatar: "https://q1.qlogo.cn/g?b=qq&nk=3669190549&s=640",
    mail: true,
  },
  {
    name: "闲云阁",
    desc: "闲云阁交流群 · 点击加入",
    contact: "940937735",
    avatar: groupLogo,
    href: "https://link.wtturl.cn/?target=https%3A%2F%2Fqm.qq.com%2Fq%2F43nJ8BzpVe&scene=im&aid=497858&lang=zh",
  },
  {
    name: "Ren Minxing",
    desc: "看啥，啥也没有。",
    contact: "javatnt 朋友",
    avatar: "https://q1.qlogo.cn/g?b=qq&nk=3643901556&s=640",
  },
] as const;

export interface FaqItem {
  strong?: string;
  text?: string;
  code?: string;
  strong2?: string;
  sub?: string[];
}

export interface FaqSection {
  title: string;
  kind: "info" | "steps" | "errors" | "questions" | "commands";
  items: FaqItem[];
  note?: { kind: "danger" | "amber" | "info"; text: string };
}

export const faq: FaqSection[] = [
  {
    title: "一 · 进服须知",
    kind: "info",
    items: [
      { strong: "服务器地址：", code: "nyj.cc.cd" },
      { strong: "支持版本：", text: "1.12 - 26.2，", strong2: "强烈推荐使用 26.2 版本" },
      { text: "电脑：PCL2 启动器" },
      { text: "手机安卓：FCL（Fold Craft Launcher，运行 Java 版）" },
    ],
    note: { kind: "danger", text: "⚠️ 手机不是网易 / 基岩版。FCL 运行的是 Java 版 MC，和电脑是同一个客户端协议。" },
  },
  {
    title: "二 · 电脑端进服教程（PCL2）",
    kind: "steps",
    items: [
      { text: "下载 PCL2（可在首页下载文件下载），解压到非中文路径，运行 Plain Craft Launcher 2.exe" },
      { text: "顶部点【下载】→【原版游戏】正式版，找到 26.2（Paper26.2），点击开始下载，等待资源全部补全下载完成" },
      { text: "账号设置：正版填入微软账号登录；离线切换离线模式，填写游戏 ID（名字不能中文特殊符号）" },
      { text: "版本选择选好刚刚下载的 26.2，点击【启动】进入游戏" },
      { text: "主界面点【多人游戏】→【添加服务器】：名称 闲云阁（随便填），地址 nyj.cc.cd，端口保持默认，不需要填端口号" },
      { text: "点完成，双击服务器进入。若提示注册，执行 /register 密码 确认密码，后续登录用 /login 密码" },
    ],
  },
  {
    title: "三 · 电脑常见报错",
    kind: "errors",
    items: [
      { strong: "连接超时：", text: "检查网络、关闭防火墙，确认版本是 26.2" },
      { strong: "版本不匹配：", text: "客户端版本必须落在 1.12 - 26.2 区间，优先 26.2" },
      { strong: "无法验证：", text: "离线账号名字不要带中文、emoji" },
    ],
  },
  {
    title: "四 · 手机安卓教程（FCL）",
    kind: "steps",
    items: [
      { text: "获取 FCL 启动器安装包，安装后打开，允许存储权限" },
      { text: "左侧菜单点【下载】，找到版本 26.2，下载原版 / Paper 客户端，等待全部资源下载完毕" },
      { text: "账号管理：新建离线账号，填写英文 / 数字游戏 ID（和电脑一样最好，不要中文）" },
      { text: "在版本列表选中 26.2，点击【启动游戏】" },
      { text: "进入 MC 主界面，点【多人游戏】→【添加服务器】：名称 闲云阁，地址 nyj.cc.cd，端口不需要填写" },
      { text: "点击完成，选中服务器加入。进服提示注册执行 /register 密码 确认密码，登录用 /login 密码" },
    ],
  },
  {
    title: "五 · FCL 手机常见问题",
    kind: "questions",
    items: [
      { strong: "点输入框打不出字：", text: "务必点 [input] 按钮唤起输入法，不要直接点击屏幕输入框" },
      { strong: "游戏闪退：", text: "分配内存调低至 2 - 3G；渲染器切换 Zink / VirGL；关闭光影；不要开太多后台软件" },
      { strong: "连接失败：", text: "确认下载的是 Java 版 26.2，不是基岩版；网络切换流量 / Wi-Fi 重试" },
      { strong: "资源包弹窗：", text: "如果弹出服务器资源包询问，选「否」——部分手机开启会直接卡死闪退" },
    ],
  },
  {
    title: "六 · 通用注意事项",
    kind: "questions",
    items: [
      { strong: "版本规则：", text: "客户端版本必须在 1.12 - 26.2，最优 26.2，版本不对直接连不上" },
      { strong: "账号名规则：", text: "离线账号名字禁止中文、特殊符号、emoji，否则服务器拒绝登录" },
      { strong: "注册须知：", text: "第一次进服要注册账号，记住你的密码，丢密码需要找服主重置" },
      { strong: "反作弊：", text: "不要使用作弊客户端，服务器有反作弊检测会直接封禁" },
      { strong: "进不去排查顺序：", text: "网络 → 版本 → 账号名字 → 防火墙 → 是否开启代理 / VPN" },
    ],
  },
  {
    title: "七 · 进服命令速查",
    kind: "commands",
    items: [],
  },
];
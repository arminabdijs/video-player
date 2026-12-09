const translations = {
  en: {
    skip: "Skip to content", topLine: "A desktop media player for Windows and Linux", topCta: "Get Aura Player",
    menu: "Open menu", navFeatures: "Features", navDownloads: "Downloads", navSetup: "Setup", navFaq: "FAQ", sourceCode: "Source code",
    pageTitle: "Aura Player Download | Windows & Linux Video Player", pageDescription: "Download Aura Player for Windows 10/11 and Linux. Native libmpv video playback, playlists, subtitles and picture-in-picture. Get the latest release.", ogTitle: "Aura Player Download | Windows & Linux Video Player", ogDescription: "Get Aura Player for Windows and Linux. Native libmpv playback, local media library, subtitle controls and picture-in-picture.",
    heroEyebrow: "YOUR MEDIA. YOUR FLOW.", heroTitleOne: "A desktop video player", heroTitleTwo: "made for every frame.",
    heroLead: "Download Aura Player for Windows 10/11 and Linux. Enjoy native libmpv video playback, local playlists, subtitle controls and picture-in-picture in a focused desktop app.",
    heroDownload: "Download Aura Player", exploreFeatures: "Explore features", heroFootnote: "Windows x64 · Debian 13 · Linux x64",
    heroBottom: "MADE FOR THE MOMENT YOU PRESS PLAY",
    downloadEyebrow: "READY WHEN YOU ARE", downloadTitle: "Get the right build.",
    downloadIntro: "Choose your platform. The buttons below point straight to the published installer — not to a release listing.",
    checkingRelease: "Checking published releases…", loadingOption: "Loading releases…", versionLabel: "Version", publishedLabel: "PUBLISHED",
    noReleaseState: "No published release yet", noVersions: "No published versions", releaseReady: "Latest stable release: {version}", releaseReadyFallback: "Published release available",
    loadError: "Release information could not be loaded", refreshing: "Refreshing release data…",
    windowsBadge: "WINDOWS 10 / 11", windowsTitle: "Windows installer",
    windowsDescription: "A guided setup for 64-bit Windows. Choose where Aura Player is installed and launch it from the Start menu.",
    windowsPackage: "NSIS installer · x64", downloadWindows: "Download for Windows", windowsNote: "The installer is currently not code-signed. Windows SmartScreen may show an unknown-publisher warning.",
    debianBadge: "DEBIAN 13", debianTitle: "Debian package",
    debianDescription: "A native amd64 package for Debian 13 (Trixie). Install it with APT and let the package manager resolve dependencies.",
    debianPackage: "DEB package · amd64", downloadDebian: "Download DEB package", debianNote: "The tested native package target is Debian 13 Trixie on x86-64.",
    linuxBadge: "LINUX x86-64", linuxTitle: "Portable AppImage",
    linuxDescription: "A portable build for compatible x86-64 Linux distributions. Make it executable, then run it.",
    linuxPackage: "AppImage · x86-64", downloadLinux: "Download AppImage", linuxNote: "On Debian 13, the native DEB package is the preferred integrated installation.",
    noFile: "Not included in this release", fileNotPublished: "No published package",
    checksumTitle: "Verify your download", checksumDescription: "Each published release includes SHA-256 checksums.", getChecksums: "Get SHA256SUMS.txt",
    releaseNotes: "Release notes", fullNotes: "Full release page ↗",
    noReleaseTitle: "No public installer is available yet.",
    noReleaseText: "This page only lists packages attached to a published GitHub Release. It never turns a source-code version or a CI artifact into a fake download.",
    releaseArchive: "Release archive ↗", historyEyebrow: "THE ARCHIVE", historyTitle: "Previous releases",
    featuresEyebrow: "THE DETAILS MATTER", featuresTitle: "Built around the way you watch.",
    featuresIntro: "The essentials are close at hand. The interface stays focused on your media.",
    featureNativeTitle: "Native playback engine", featureNativeText: "Playback is powered by a bundled native libmpv engine, rather than a browser video element.",
    featureLibraryTitle: "A useful media library", featureLibraryText: "Scan local folders, filter your collection and move through folder playlists.",
    featureSubtitleTitle: "Subtitle control", featureSubtitleText: "Switch embedded tracks or load external subtitles, then tune size, position and delay.",
    featurePipTitle: "Picture-in-Picture", featurePipText: "Keep a compact playback window visible while you work in other apps.",
    featureControlsTitle: "Playback controls", featureControlsText: "Adjust speed, volume, seeking, aspect ratio and fullscreen playback.",
    featureKeyboardTitle: "Keyboard friendly", featureKeyboardText: "Navigate playback with a practical shortcut set and a searchable reference.",
    setupEyebrow: "FROM DOWNLOAD TO PLAY", setupTitleOne: "Up and running.", setupTitleTwo: "No toolchain required.",
    setupIntro: "The release installers include the prepared playback runtime. You do not need to install Node.js, npm, CMake or the libmpv SDK to use the app.",
    stepOneTitle: "Choose your package", stepOneText: "Download the installer that matches your operating system and architecture.",
    stepTwoTitle: "Install or launch", stepTwoText: "Run the Windows setup, install the Debian package, or launch the AppImage.",
    stepThreeTitle: "Open your media", stepThreeText: "Choose a file or scan a local folder and start playback.",
    debianCommandTitle: "DEBIAN 13 / APT", debianCommandText: "After downloading the DEB package:",
    appImageCommandTitle: "LINUX / APPIMAGE", appImageCommandText: "Make the downloaded file executable and run it:",
    copy: "Copy", copied: "Copied to clipboard", copyFailed: "Could not copy. Select and copy the command manually.",
    commandNote: "Use the real downloaded filename in place of the wildcard when needed.",
    faqEyebrow: "GOOD TO KNOW", faqTitle: "A few useful answers.", faqIntro: "The important details before you install.",
    faqOneQuestion: "Do I need to install MPV separately?", faqOneAnswer: "No. The published desktop installers include the prepared native playback runtime. Development tools and the libmpv SDK are not required for end users.",
    faqTwoQuestion: "Which Linux package should I choose?", faqTwoAnswer: "Use the DEB package on Debian 13 (Trixie) x86-64. Choose the AppImage for compatible x86-64 Linux distributions. The DEB package is not claimed to support every Debian or Ubuntu release.",
    faqThreeQuestion: "Why does Windows show a SmartScreen warning?", faqThreeAnswer: "The current Windows installer is not code-signed. Windows may show an unknown-publisher warning. Download only from the official Aura Player download page and verify the checksum.",
    faqFourQuestion: "Does Aura Player support every codec?", faqFourAnswer: "Playback depends on the codecs present in the bundled libmpv/FFmpeg runtime. Optional decoders such as DCA/DTS may not be present in every build; check the release notes and bundled codec inventory.",
    faqFiveQuestion: "How can I verify an installer?", faqFiveAnswer: "Download SHA256SUMS.txt from the same release and compare the checksum of your installer with the matching entry. Never use a checksum from a different version.",
    closingKicker: "YOUR NEXT WATCH STARTS HERE", closingTitleOne: "Press play.", closingTitleTwo: "Stay in the moment.",
    closingButton: "Choose your download", footerLine: "A focused desktop media player for Windows and Linux.",
    footerSource: "Source code", footerIssues: "Report an issue", footerDownloads: "Downloads", footerBuilt: "Built for focused playback.",
    releaseSelected: "Selected", preview: "PREVIEW", downloaded: "downloads", unknownSize: "Size unavailable", downloadStarting: "Starting your download… Aura Player stays open."
  },
  fa: {
    skip: "رفتن به محتوای اصلی", topLine: "پخش‌کننده دسکتاپ برای ویندوز و لینوکس", topCta: "دریافت Aura Player",
    menu: "باز کردن منو", navFeatures: "امکانات", navDownloads: "دریافت", navSetup: "نصب", navFaq: "پرسش‌ها", sourceCode: "کد منبع",
    pageTitle: "دانلود Aura Player | پخش‌کننده ویدئو برای ویندوز و لینوکس", pageDescription: "دانلود Aura Player برای ویندوز ۱۰ و ۱۱ و لینوکس؛ پخش بومی libmpv، فهرست پخش، زیرنویس و تصویر در تصویر.", ogTitle: "دانلود Aura Player برای ویندوز و لینوکس", ogDescription: "دریافت Aura Player با موتور پخش بومی libmpv، کتابخانه رسانه، کنترل زیرنویس و تصویر در تصویر.",
    heroEyebrow: "رسانهٔ تو، جریان کار تو", heroTitleOne: "پخش‌کننده ویدئوی دسکتاپ", heroTitleTwo: "برای هر فریم.",
    heroLead: "Aura Player را برای ویندوز ۱۰ و ۱۱ و لینوکس دریافت کن؛ با پخش بومی libmpv، فهرست پخش محلی، کنترل زیرنویس و قابلیت تصویر در تصویر.",
    heroDownload: "دریافت Aura Player", exploreFeatures: "مشاهده امکانات", heroFootnote: "ویندوز ۶۴ بیت · دبیان ۱۳ · لینوکس ۶۴ بیت",
    heroBottom: "برای لحظه‌ای که دکمهٔ پخش را می‌زنی",
    downloadEyebrow: "هر وقت آماده‌ای", downloadTitle: "نسخهٔ درست را دریافت کن.",
    downloadIntro: "سیستم‌عاملت را انتخاب کن. دکمه‌ها مستقیماً فایل نصب منتشرشده را دریافت می‌کنند، نه صفحهٔ انتشار گیت‌هاب را.",
    checkingRelease: "در حال بررسی نسخه‌های منتشرشده…", loadingOption: "در حال دریافت فهرست نسخه‌ها…", versionLabel: "نسخه", publishedLabel: "تاریخ انتشار",
    noReleaseState: "هنوز نسخهٔ عمومی منتشر نشده", noVersions: "نسخهٔ منتشرشده‌ای وجود ندارد", releaseReady: "آخرین نسخهٔ پایدار: {version}", releaseReadyFallback: "نسخهٔ منتشرشده در دسترس است",
    loadError: "اطلاعات نسخه بارگذاری نشد", refreshing: "در حال تازه‌سازی اطلاعات نسخه…",
    windowsBadge: "ویندوز ۱۰ / ۱۱", windowsTitle: "نصب‌کننده ویندوز",
    windowsDescription: "نصب‌کنندهٔ مرحله‌ای برای ویندوز ۶۴ بیتی. مسیر نصب را انتخاب کن و برنامه را از منوی Start اجرا کن.",
    windowsPackage: "نصب‌کننده NSIS · x64", downloadWindows: "دریافت برای ویندوز", windowsNote: "نصب‌کننده در حال حاضر امضای دیجیتال ندارد؛ ممکن است Windows SmartScreen هشدار ناشر ناشناس نشان دهد.",
    debianBadge: "دبیان ۱۳", debianTitle: "بستهٔ دبیان",
    debianDescription: "بستهٔ بومی amd64 برای Debian 13 (Trixie). آن را با APT نصب کن تا وابستگی‌ها توسط مدیر بسته حل شوند.",
    debianPackage: "بسته DEB · amd64", downloadDebian: "دریافت بسته DEB", debianNote: "هدف ساخت و آزمون بستهٔ بومی، Debian 13 Trixie با معماری x86-64 است.",
    linuxBadge: "لینوکس x86-64", linuxTitle: "نسخهٔ قابل‌حمل AppImage",
    linuxDescription: "نسخه‌ای قابل‌حمل برای توزیع‌های سازگار لینوکس ۶۴ بیتی. ابتدا اجازهٔ اجرا بده و سپس آن را اجرا کن.",
    linuxPackage: "AppImage · x86-64", downloadLinux: "دریافت AppImage", linuxNote: "در Debian 13، نصب بستهٔ DEB یکپارچگی بهتری با سیستم دارد.",
    noFile: "در این انتشار وجود ندارد", fileNotPublished: "بسته‌ای منتشر نشده است",
    checksumTitle: "سلامت فایل را بررسی کن", checksumDescription: "هر نسخهٔ منتشرشده شامل هش SHA-256 است.", getChecksums: "دریافت SHA256SUMS.txt",
    releaseNotes: "توضیحات انتشار", fullNotes: "صفحهٔ کامل انتشار ↗",
    noReleaseTitle: "هنوز فایل نصب عمومی در دسترس نیست.",
    noReleaseText: "این صفحه فقط بسته‌هایی را نمایش می‌دهد که به یک GitHub Release منتشرشده پیوست شده‌اند. نسخهٔ سورس یا خروجی آزمایشی CI به‌عنوان دانلود واقعی نمایش داده نمی‌شود.",
    releaseArchive: "بایگانی انتشارها ↗", historyEyebrow: "بایگانی", historyTitle: "نسخه‌های قبلی",
    featuresEyebrow: "جزئیات مهم‌اند", featuresTitle: "برای شیوهٔ تماشای تو ساخته شده.",
    featuresIntro: "امکانات ضروری دم دست‌اند و رابط کاربری روی رسانهٔ تو متمرکز می‌ماند.",
    featureNativeTitle: "موتور پخش بومی", featureNativeText: "پخش ویدئو با موتور بومی libmpv بسته‌بندی‌شده انجام می‌شود، نه عنصر ویدئوی مرورگر.",
    featureLibraryTitle: "کتابخانهٔ رسانه", featureLibraryText: "پوشه‌های محلی را اسکن کن، مجموعه را فیلتر کن و میان فهرست پخش پوشه حرکت کن.",
    featureSubtitleTitle: "کنترل زیرنویس", featureSubtitleText: "زیرنویس داخلی را انتخاب یا زیرنویس خارجی بارگذاری کن؛ اندازه، موقعیت و تأخیر را هم تنظیم کن.",
    featurePipTitle: "تصویر در تصویر", featurePipText: "پنجرهٔ کوچک پخش را هنگام کار با برنامه‌های دیگر روی صفحه نگه دار.",
    featureControlsTitle: "کنترل‌های پخش", featureControlsText: "سرعت، صدا، جلو و عقب‌بردن، نسبت تصویر و حالت تمام‌صفحه را تنظیم کن.",
    featureKeyboardTitle: "مناسب صفحه‌کلید", featureKeyboardText: "با میان‌برهای کاربردی پخش را کنترل کن و مرجع جست‌وجوپذیر کلیدها را ببین.",
    setupEyebrow: "از دریافت تا پخش", setupTitleOne: "آمادهٔ اجرا.", setupTitleTwo: "بدون ابزار توسعه.",
    setupIntro: "نصب‌کننده‌های انتشارشده، موتور پخش آماده را همراه دارند. برای استفاده از برنامه نیازی به نصب Node.js، npm، CMake یا SDK کتابخانهٔ libmpv نیست.",
    stepOneTitle: "بستهٔ مناسب را انتخاب کن", stepOneText: "نصب‌کنندهٔ سازگار با سیستم‌عامل و معماری دستگاهت را دریافت کن.",
    stepTwoTitle: "نصب یا اجرا کن", stepTwoText: "نصب‌کنندهٔ ویندوز را اجرا کن، بستهٔ دبیان را نصب کن یا AppImage را اجرا کن.",
    stepThreeTitle: "رسانه را باز کن", stepThreeText: "یک فایل انتخاب کن یا پوشهٔ محلی را اسکن کن و پخش را شروع کن.",
    debianCommandTitle: "DEBIAN 13 / APT", debianCommandText: "پس از دریافت بستهٔ DEB:",
    appImageCommandTitle: "LINUX / APPIMAGE", appImageCommandText: "به فایل دریافت‌شده اجازهٔ اجرا بده و سپس آن را اجرا کن:",
    copy: "کپی", copied: "در کلیپ‌بورد کپی شد", copyFailed: "کپی انجام نشد؛ دستور را دستی انتخاب و کپی کن.",
    commandNote: "در صورت نیاز، نام واقعی فایل دانلودشده را جایگزین علامت wildcard کن.",
    faqEyebrow: "پیش از نصب بدان", faqTitle: "چند پاسخ کاربردی.", faqIntro: "نکته‌های مهم پیش از نصب.",
    faqOneQuestion: "آیا باید MPV را جداگانه نصب کنم؟", faqOneAnswer: "خیر. نصب‌کننده‌های دسکتاپ منتشرشده، موتور پخش بومی آماده را در خود دارند. کاربران نهایی به ابزارهای توسعه یا SDK کتابخانهٔ libmpv نیاز ندارند.",
    faqTwoQuestion: "کدام بستهٔ لینوکس را انتخاب کنم؟", faqTwoAnswer: "برای Debian 13 (Trixie) با معماری x86-64 از بستهٔ DEB استفاده کن. برای توزیع‌های سازگار لینوکس ۶۴ بیتی AppImage را انتخاب کن. سازگاری بستهٔ DEB با تمام نسخه‌های Debian یا Ubuntu تضمین نشده است.",
    faqThreeQuestion: "چرا ویندوز هشدار SmartScreen نشان می‌دهد؟", faqThreeAnswer: "نصب‌کنندهٔ فعلی ویندوز امضای دیجیتال ندارد. ممکن است ویندوز هشدار ناشر ناشناس نشان دهد. فقط از صفحهٔ رسمی Aura Player دریافت کن و هش فایل را بررسی کن.",
    faqFourQuestion: "آیا Aura Player از همهٔ کدک‌ها پشتیبانی می‌کند؟", faqFourAnswer: "پخش به کدک‌های موجود در موتور libmpv/FFmpeg بسته‌بندی‌شده بستگی دارد. رمزگشاهای اختیاری مانند DCA/DTS ممکن است در همهٔ نسخه‌ها موجود نباشند؛ توضیحات انتشار و فهرست کدک‌های همراه را بررسی کن.",
    faqFiveQuestion: "چگونه فایل نصب را اعتبارسنجی کنم؟", faqFiveAnswer: "فایل SHA256SUMS.txt همان نسخه را دریافت کن و هش فایل نصب را با ورودی متناظر مقایسه کن. از هش نسخه‌ای دیگر استفاده نکن.",
    closingKicker: "تماشای بعدی از اینجا شروع می‌شود", closingTitleOne: "پخش را بزن.", closingTitleTwo: "در لحظه بمان.",
    closingButton: "انتخاب فایل دانلود", footerLine: "پخش‌کننده‌ای متمرکز برای ویندوز و لینوکس.",
    footerSource: "کد منبع", footerIssues: "گزارش مشکل", footerDownloads: "دریافت", footerBuilt: "برای پخش متمرکز ساخته شده.",
    releaseSelected: "انتخاب‌شده", preview: "آزمایشی", downloaded: "بار دریافت", unknownSize: "اندازه نامشخص", downloadStarting: "دانلود مستقیم در حال شروع است؛ صفحهٔ Aura Player باز می‌ماند."
  }
};

const $ = selector => document.querySelector(selector);
const state = { language: "en", releases: { stableReleases: [], preReleases: [] }, selectedTag: null, platform: detectPlatform(), toastTimeout: null, loadError: false };

function detectPlatform() {
  const ua = navigator.userAgent || "";
  if (/Android|iPhone|iPad|Macintosh|Mac OS X/i.test(ua)) return null;
  if (/Windows/i.test(ua)) return "windows";
  if (/Linux|X11/i.test(ua)) return "linux";
  return null;
}

function setLanguage(language) {
  state.language = language === "fa" ? "fa" : "en";
  const rtl = state.language === "fa";
  document.documentElement.lang = state.language;
  document.documentElement.dir = rtl ? "rtl" : "ltr";
  document.body.classList.toggle("is-rtl", rtl);

  const localized = translations[state.language];
  document.title = localized.pageTitle;
  const description = document.querySelector('meta[name="description"]');
  const ogTitle = document.querySelector('meta[property="og:title"]');
  const ogDescription = document.querySelector('meta[property="og:description"]');
  const twitterTitle = document.querySelector('meta[name="twitter:title"]');
  const twitterDescription = document.querySelector('meta[name="twitter:description"]');
  if (description) description.content = localized.pageDescription;
  if (ogTitle) ogTitle.content = localized.ogTitle;
  if (ogDescription) ogDescription.content = localized.ogDescription;
  if (twitterTitle) twitterTitle.content = localized.ogTitle;
  if (twitterDescription) twitterDescription.content = localized.ogDescription;

  for (const element of document.querySelectorAll("[data-i18n]")) {
    const key = element.dataset.i18n;
    const value = translations[state.language][key];
    if (typeof value === "string") element.textContent = value;
  }

  $("#languageSwitch").textContent = rtl ? "EN" : "فا";
  $("#languageSwitch").setAttribute("aria-label", rtl ? "Switch language to English" : "تغییر زبان به فارسی");
  renderReleaseState();
  renderSelectedRelease();
  renderHistory();
}

function formatSize(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) return translations[state.language].unknownSize;
  const units = ["B", "KB", "MB", "GB"];
  let value = bytes;
  let unit = 0;
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024;
    unit += 1;
  }
  return `${value.toFixed(unit > 0 ? 1 : 0)} ${units[unit]}`;
}

function formatDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat(state.language === "fa" ? "fa-IR" : "en-GB", {
    year: "numeric", month: "short", day: "numeric", timeZone: "UTC"
  }).format(date);
}

function allReleases() {
  return [...state.releases.stableReleases, ...state.releases.preReleases]
    .sort((a, b) => Date.parse(b.publishedAt || 0) - Date.parse(a.publishedAt || 0));
}

function selectedRelease() {
  return allReleases().find(release => release.tagName === state.selectedTag) || null;
}

function assetFor(release, type) {
  return release?.assets?.find(asset => asset.type === type) || null;
}

function bindDownload(linkId, fileId, sizeId, asset) {
  const link = document.getElementById(linkId);
  const file = document.getElementById(fileId);
  const size = document.getElementById(sizeId);

  if (asset && typeof asset.downloadUrl === "string" && asset.downloadUrl.startsWith("https://github.com/arminabdijs/video-player/releases/download/")) {
    // Navigate directly to GitHub's release asset URL. GitHub responds with
    // an attachment redirect, allowing the browser to start the file download
    // without an intermediate release page or a hidden-iframe download.
    link.href = asset.downloadUrl;
    link.referrerPolicy = "no-referrer";
    link.removeAttribute("target");
    link.removeAttribute("aria-disabled");
    link.removeAttribute("download");
    link.title = asset.name;
    link.dataset.fileName = asset.name;
    file.textContent = asset.name;
    size.textContent = `${formatSize(asset.size)} · ${asset.downloadCount.toLocaleString()} ${translations[state.language].downloaded}`;
  } else {
    link.href = "#downloads";
    link.removeAttribute("target");
    link.removeAttribute("referrerpolicy");
    link.removeAttribute("data-file-name");
    link.setAttribute("aria-disabled", "true");
    link.removeAttribute("download");
    link.removeAttribute("title");
    file.textContent = translations[state.language].fileNotPublished;
    size.textContent = translations[state.language].noFile;
  }
}

function renderReleaseState() {
  const stateElement = $("#releaseState");
  const label = $("#releaseStateText");
  stateElement.classList.remove("is-ready", "is-error");
  if (state.loadError) {
    stateElement.classList.add("is-error");
    label.textContent = translations[state.language].loadError;
    return;
  }
  const latest = state.releases?.stableReleases?.[0];
  if (!latest) {
    label.textContent = translations[state.language].noReleaseState;
    return;
  }
  stateElement.classList.add("is-ready");
  label.textContent = translations[state.language].releaseReady.replace("{version}", latest.tagName);
}

function renderSelectedRelease() {
  const release = selectedRelease();
  const select = $("#releaseSelect");
  const releaseList = allReleases();
  const empty = $("#emptyRelease");

  if (!release) {
    select.disabled = true;
    select.replaceChildren(new Option(translations[state.language].loadingOption, ""));
    $("#releaseDate").textContent = "—";
    $("#releaseTag").textContent = "—";
    bindDownload("windowsDownload", "windowsFile", "windowsSize", null);
    bindDownload("debianDownload", "debianFile", "debianSize", null);
    bindDownload("linuxDownload", "linuxFile", "linuxSize", null);
    const checksum = $("#checksumDownload");
    checksum.href = "#downloads";
    checksum.setAttribute("aria-disabled", "true");
    $("#releaseNotesWrap").hidden = true;
    $("#historySection").hidden = true;
    empty.hidden = !state.releases || state.loadError;
    return;
  }

  empty.hidden = true;
  select.disabled = false;
  select.value = release.tagName;
  $("#releaseDate").textContent = formatDate(release.publishedAt);
  $("#releaseTag").textContent = release.tagName + (release.prerelease ? " · " + translations[state.language].preview : "");
  bindDownload("windowsDownload", "windowsFile", "windowsSize", assetFor(release, "windows"));
  bindDownload("debianDownload", "debianFile", "debianSize", assetFor(release, "debian"));
  bindDownload("linuxDownload", "linuxFile", "linuxSize", assetFor(release, "appImage"));

  const checksumAsset = assetFor(release, "checksums");
  const checksumLink = $("#checksumDownload");
  if (checksumAsset) {
    checksumLink.href = checksumAsset.downloadUrl;
    checksumLink.referrerPolicy = "no-referrer";
    checksumLink.removeAttribute("aria-disabled");
    checksumLink.removeAttribute("download");
  } else {
    checksumLink.href = "#downloads";
    checksumLink.removeAttribute("target");
    checksumLink.removeAttribute("referrerpolicy");
    checksumLink.setAttribute("aria-disabled", "true");
    checksumLink.removeAttribute("download");
  }

  const notes = typeof release.body === "string" ? release.body.trim() : "";
  $("#releaseNotesWrap").hidden = !notes;
  $("#releaseNotesText").textContent = notes;
  $("#releasePageLink").href = release.htmlUrl;
  for (const card of document.querySelectorAll("[data-card]")) {
    card.classList.toggle("is-recommended", card.dataset.card === state.platform);
  }
  renderReleaseState();
  renderHistory();
}

function renderHistory() {
  const releases = allReleases();
  const older = releases.filter(release => release.tagName !== state.selectedTag);
  const section = $("#historySection");
  section.hidden = older.length === 0;
  $("#historyCount").textContent = `${releases.length} ${state.language === "fa" ? "نسخه" : "releases"}`;
  const list = $("#historyList");
  list.replaceChildren();

  for (const release of older) {
    const button = document.createElement("button");
    button.className = "history-item";
    button.type = "button";
    button.setAttribute("aria-label", `Select release ${release.tagName}`);
    const version = document.createElement("strong");
    version.textContent = release.tagName;
    const date = document.createElement("span");
    date.textContent = formatDate(release.publishedAt) + (release.prerelease ? ` · ${translations[state.language].preview}` : "");
    button.append(version, date);
    button.addEventListener("click", () => selectRelease(release.tagName));
    list.append(button);
  }
}

function selectRelease(tagName) {
  state.selectedTag = tagName;
  const select = $("#releaseSelect");
  select.value = tagName;
  renderSelectedRelease();
  $("#downloads").scrollIntoView({ behavior: "smooth", block: "start" });
}

function populateReleaseSelect() {
  const releases = allReleases();
  const select = $("#releaseSelect");
  select.replaceChildren();
  for (const release of releases) {
    const option = new Option(release.name, release.tagName);
    if (release.prerelease) option.textContent += ` · ${translations[state.language].preview}`;
    select.add(option);
  }
  select.disabled = releases.length === 0;
  if (releases.length > 0) {
    if (!releases.some(release => release.tagName === state.selectedTag)) {
      state.selectedTag = (state.releases.stableReleases[0] || releases[0]).tagName;
    }
    select.value = state.selectedTag;
  } else {
    select.add(new Option(translations[state.language].noVersions, ""));
  }
}

async function loadReleaseIndex() {
  const refresh = $("#refreshButton");
  refresh.disabled = true;
  try {
    const response = await fetch(new URL("./data/releases.json", import.meta.url), { cache: "no-store", headers: { Accept: "application/json" } });
    if (!response.ok) throw new Error(`Release index returned HTTP ${response.status}`);
    const data = await response.json();
    if (data.schemaVersion !== 1 || !Array.isArray(data.stableReleases) || !Array.isArray(data.preReleases)) {
      throw new Error("Release index has an unsupported schema");
    }
    state.releases = data;
    state.loadError = false;
    state.selectedTag = data.stableReleases[0]?.tagName || data.preReleases[0]?.tagName || null;
    populateReleaseSelect();
    renderSelectedRelease();
    renderReleaseState();
  } catch (error) {
    console.error("Aura Player release index:", error);
    state.loadError = true;
    state.releases = { stableReleases: [], preReleases: [] };
    state.selectedTag = null;
    populateReleaseSelect();
    renderSelectedRelease();
    renderReleaseState();
  } finally {
    refresh.disabled = false;
  }
}

function showToast(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.add("is-visible");
  clearTimeout(state.toastTimeout);
  state.toastTimeout = setTimeout(() => toast.classList.remove("is-visible"), 2200);
}

async function copyText(value) {
  try {
    await navigator.clipboard.writeText(value);
    showToast(translations[state.language].copied);
  } catch {
    showToast(translations[state.language].copyFailed);
  }
}

function setupNavigation() {
  const toggle = $("#menuToggle");
  const menu = $("#navMenu");
  toggle.addEventListener("click", () => {
    const open = toggle.getAttribute("aria-expanded") !== "true";
    toggle.setAttribute("aria-expanded", String(open));
    menu.classList.toggle("is-open", open);
  });
  menu.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
    toggle.setAttribute("aria-expanded", "false");
    menu.classList.remove("is-open");
  }));
  document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
      toggle.setAttribute("aria-expanded", "false");
      menu.classList.remove("is-open");
    }
  });
}

function setupControls() {
  $("#languageSwitch").addEventListener("click", () => {
    const localePath = state.language === "en" ? "/video-player/fa/" : "/video-player/";
    window.location.assign(localePath);
  });
  $("#releaseSelect").addEventListener("change", event => selectRelease(event.target.value));
  $("#refreshButton").addEventListener("click", loadReleaseIndex);

  for (const card of document.querySelectorAll("[data-card]")) {
    card.addEventListener("click", event => {
      if (event.target.closest("a, button")) return;
      state.platform = card.dataset.card;
      for (const candidate of document.querySelectorAll("[data-card]")) {
        candidate.classList.toggle("is-recommended", candidate.dataset.card === state.platform);
      }
    });
  }

  for (const button of document.querySelectorAll("[data-copy]")) {
    button.addEventListener("click", () => copyText(button.dataset.copy));
  }

  document.querySelectorAll(".button--download, #checksumDownload").forEach(link => {
    link.addEventListener("click", event => {
      if (link.getAttribute("aria-disabled") === "true") {
        event.preventDefault();
        return;
      }
      showToast(translations[state.language].downloadStarting);
    });
  });
}

function initialize() {
  $("#year").textContent = new Date().getFullYear();
  setupNavigation();
  setupControls();
  for (const card of document.querySelectorAll("[data-card]")) {
    card.classList.toggle("is-recommended", card.dataset.card === state.platform);
  }
  setLanguage(document.documentElement.dataset.defaultLanguage || "en");
  loadReleaseIndex();
}

initialize();

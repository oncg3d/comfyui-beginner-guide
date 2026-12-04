/* ==========================================================================
   ComfyUI 零基礎完全入門講義 - Interactive Scripts (V2 Complete Edition)
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  initTheme();
  initProgressAndTOC();
  initWorkflowStudio();
  initUseCaseFilter();
  initBilingualGlossary();
  initQuiz();
});

/* 1. Theme Toggle, Print & Mobile TOC */
function initTheme() {
  const btn = document.getElementById("themeToggleBtn");
  const printBtn = document.getElementById("printBtn");
  const tocBtn = document.getElementById("tocToggleBtn");
  const tocSidebar = document.getElementById("tocSidebar");

  const saved = localStorage.getItem("comfyui-guide-theme");
  if (saved === "dark") {
    document.documentElement.setAttribute("data-theme", "dark");
    btn.textContent = "☀️ 淺色";
  }

  btn.addEventListener("click", () => {
    const isDark = document.documentElement.getAttribute("data-theme") === "dark";
    if (isDark) {
      document.documentElement.removeAttribute("data-theme");
      localStorage.setItem("comfyui-guide-theme", "light");
      btn.textContent = "🌙 深色";
    } else {
      document.documentElement.setAttribute("data-theme", "dark");
      localStorage.setItem("comfyui-guide-theme", "dark");
      btn.textContent = "☀️ 淺色";
    }
  });

  printBtn.addEventListener("click", () => window.print());

  if (tocBtn && tocSidebar) {
    tocBtn.addEventListener("click", () => tocSidebar.classList.toggle("open"));
    tocSidebar.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        if (window.innerWidth <= 1080) {
          tocSidebar.classList.remove("open");
        }
      });
    });
  }
}

/* 2. Reading Progress Bar & Active TOC Highlight */
function initProgressAndTOC() {
  const progressBar = document.getElementById("progressBar");
  const sections = Array.from(document.querySelectorAll(".chapter-section[id]"));
  const tocLinks = Array.from(document.querySelectorAll(".toc-link"));

  function onScroll() {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;
    progressBar.style.width = `${pct}%`;

    let currentId = sections[0]?.id || "";
    for (const sec of sections) {
      if (sec.getBoundingClientRect().top <= 165) {
        currentId = sec.id;
      }
    }

    tocLinks.forEach((link) => {
      const target = link.getAttribute("href")?.slice(1);
      link.classList.toggle("active", target === currentId);
    });
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
}

/* 3. Multi-Workflow Interactive ComfyUI Studio (3 Switchable Examples) */
function initWorkflowStudio() {
  const PORT_COLORS = {
    MODEL: "#a78bfa",
    CLIP: "#facc15",
    CONDITIONING: "#fb923c",
    LATENT: "#f472b6",
    VAE: "#f87171",
    IMAGE: "#38bdf8",
    CONTROL_NET: "#34d399",
  };

  const WORKFLOWS = {
    txt2img: {
      header: "範例 A｜基礎文生圖工作流 (Text-to-Image・7 核心節點)",
      summary: "<strong>學習重點：</strong>認識 ComfyUI 最標準的 7 節點架構——文字如何經過 CLIP 與 KSampler 變成精美圖片。",
      defaultNode: "checkpoint",
      nodes: [
        {
          id: "checkpoint", x: 18, y: 46, w: 172, h: 112, headColor: "#312e81",
          title: "1. Load Checkpoint", sub: ["載入 AI 主模型（大腦）"],
          inPorts: [],
          outPorts: [
            { y: 90, label: "MODEL", type: "MODEL" },
            { y: 112, label: "CLIP", type: "CLIP" },
            { y: 134, label: "VAE", type: "VAE" },
          ],
          info: {
            badge: "範例 A｜節點 1 / 7",
            title: "Load Checkpoint（載入大模型）",
            analogy: "🧠 <strong>生活比喻：</strong>挑選一位「受過專業訓練的畫家」——決定他擅長寫實攝影、日系動漫還是油畫水彩。",
            desc: "一切的起點！它負責將硬碟裡的 AI 主模型（Checkpoint 檔）載入記憶體，並分拆出繪圖大腦（MODEL）、文字理解器（CLIP）與顯影解碼器（VAE）。",
            inputs: [], outputs: ["MODEL", "CLIP", "VAE"],
            tip: "💡 <strong>新手小叮嚀：</strong>模型檔放在 <code>models/checkpoints/</code>，剛開始先裝 1 個 SDXL 或 Flux 熱門模型即可！",
          },
        },
        {
          id: "positive", x: 236, y: 118, w: 166, h: 80, headColor: "#14532d",
          title: "2. CLIP 正向提示詞", sub: ["描述「想要」的畫面"],
          inPorts: [{ y: 158, label: "clip", type: "CLIP" }],
          outPorts: [{ y: 158, label: "COND", type: "CONDITIONING" }],
          info: {
            badge: "範例 A｜節點 2 / 7",
            title: "CLIP Text Encode（正向提示詞）",
            analogy: "📝 <strong>生活比喻：</strong>遞給畫家的「需求委託單」，寫明主角、服裝、場景、光線與氛圍。",
            desc: "將你輸入的文字透過黃色的 CLIP 理解器翻譯成橘色的條件指令（CONDITIONING），明確告訴採樣器要畫出什麼內容。",
            inputs: ["CLIP"], outputs: ["CONDITIONING"],
            tip: "💡 <strong>新手小叮嚀：</strong>照「主體 + 動作場景 + 光影構圖 + 畫風品質」撰寫，越重要的詞放越前面。",
          },
        },
        {
          id: "negative", x: 236, y: 216, w: 166, h: 80, headColor: "#7f1d1d",
          title: "3. CLIP 負向提示詞", sub: ["排除「不要」的元素"],
          inPorts: [{ y: 256, label: "clip", type: "CLIP" }],
          outPorts: [{ y: 256, label: "COND", type: "CONDITIONING" }],
          info: {
            badge: "範例 A｜節點 3 / 7",
            title: "CLIP Text Encode（負向提示詞）",
            analogy: "🚫 <strong>生活比喻：</strong>告訴畫家「絕對不要出現的地雷」，例如模糊、多餘手指或浮水印。",
            desc: "列出你想排除的畫面瑕疵（如 blurry, low quality, watermark），讓採樣器在每一步去噪時主動避開這些特徵。",
            inputs: ["CLIP"], outputs: ["CONDITIONING"],
            tip: "💡 <strong>新手小叮嚀：</strong>精準寫 3~8 個避雷詞即可（新一代 Flux 模型甚至可留空）。",
          },
        },
        {
          id: "latent", x: 236, y: 312, w: 166, h: 70, headColor: "#831843",
          title: "4. Empty Latent", sub: ["設定畫布寬高與張數"],
          inPorts: [],
          outPorts: [{ y: 340, label: "LATENT", type: "LATENT" }],
          info: {
            badge: "範例 A｜節點 4 / 7",
            title: "Empty Latent Image（空白潛在畫布）",
            analogy: "🖼️ <strong>生活比喻：</strong>決定今天要拿「多大的畫布（寬×高）」以及「一次畫幾張（Batch Size）」。",
            desc: "產生充滿數學隨機雜訊的壓縮畫布（Latent）。在潛空間運算比直接算像素快數十倍，既神速又省顯存！",
            inputs: [], outputs: ["LATENT"],
            tip: "💡 <strong>新手小叮嚀：</strong>SDXL / Flux 建議設 <code>1024×1024</code> 或 <code>832×1216</code>，別一開始就設超大尺寸。",
          },
        },
        {
          id: "ksampler", x: 446, y: 82, w: 164, h: 164, headColor: "#1d4ed8",
          title: "5. KSampler 採樣器", sub: ["denoise = 1.0", "核心去噪繪圖引擎"],
          inPorts: [
            { y: 118, label: "model", type: "MODEL" },
            { y: 144, label: "positive", type: "CONDITIONING" },
            { y: 170, label: "negative", type: "CONDITIONING" },
            { y: 196, label: "latent", type: "LATENT" },
          ],
          outPorts: [{ y: 144, label: "LATENT", type: "LATENT" }],
          info: {
            badge: "範例 A｜節點 5 / 7",
            title: "KSampler（核心採樣器）",
            analogy: "🎨 <strong>生活比喻：</strong>真正拿起畫筆作畫的「畫室現場」——大腦、需求單、避雷單與畫布全部匯聚於此！",
            desc: "整個工作流的心臟！依照 Seed（種子碼）、Steps（20~30 步）與 CFG，把雜訊畫布一步步雕塑成符合提示詞的潛空間草稿。",
            inputs: ["MODEL", "CONDITIONING", "LATENT"], outputs: ["LATENT"],
            tip: "💡 <strong>新手小叮嚀：</strong>文生圖時 <code>denoise</code> 請保持 <code>1.0</code>（從 100% 純雜訊開始創作）。",
          },
        },
        {
          id: "vaedecode", x: 646, y: 166, w: 160, h: 86, headColor: "#991b1b",
          title: "6. VAE Decode", sub: ["潛空間解碼為影像"],
          inPorts: [
            { y: 200, label: "samples", type: "LATENT" },
            { y: 224, label: "vae", type: "VAE" },
          ],
          outPorts: [{ y: 200, label: "IMAGE", type: "IMAGE" }],
          info: {
            badge: "範例 A｜節點 6 / 7",
            title: "VAE Decode（影像解碼器）",
            analogy: "🎞️ <strong>生活比喻：</strong>傳統相機的「暗房洗照片」——把數學壓縮底片顯影成色彩豐富的實體照片。",
            desc: "搭配主模型送來的紅色 VAE，將粉色 Latent 壓縮資料還原成肉眼可見的藍色像素影像（IMAGE）。",
            inputs: ["LATENT", "VAE"], outputs: ["IMAGE"],
            tip: "💡 <strong>新手小叮嚀：</strong>如果圖片色彩灰灰濛濛的，通常是 VAE 沒配對好！",
          },
        },
        {
          id: "save", x: 646, y: 282, w: 160, h: 86, headColor: "#0369a1",
          title: "7. Save Image", sub: ["儲存 PNG（內嵌工作流）"],
          inPorts: [{ y: 316, label: "images", type: "IMAGE" }],
          outPorts: [],
          info: {
            badge: "範例 A｜節點 7 / 7",
            title: "Save Image（儲存與預覽成品）",
            analogy: "💾 <strong>生活比喻：</strong>把成品裝框展示、存進 <code>output/</code> 相簿，還貼心在背面附上完整食譜！",
            desc: "接收解碼完成的影像並存成 PNG 檔，這張圖片會自動內嵌整張節點工作流，之後拖回視窗就能完整重現。",
            inputs: ["IMAGE"], outputs: [],
            tip: "💡 <strong>新手小叮嚀：</strong>測試草圖不想佔硬碟時，可換成 <code>Preview Image</code> 僅預覽不存檔。",
          },
        },
      ],
      wires: [
        { from: "checkpoint", to: "ksampler", type: "MODEL", d: "M 190 90 C 296 90, 342 118, 446 118" },
        { from: "checkpoint", to: "positive", type: "CLIP", d: "M 190 112 C 218 112, 210 158, 236 158" },
        { from: "checkpoint", to: "negative", type: "CLIP", d: "M 190 112 C 216 112, 210 256, 236 256" },
        { from: "checkpoint", to: "vaedecode", type: "VAE", d: "M 190 134 C 214 134, 204 406, 252 406 L 592 406 C 626 406, 618 224, 646 224" },
        { from: "positive", to: "ksampler", type: "CONDITIONING", d: "M 402 158 C 424 158, 424 144, 446 144" },
        { from: "negative", to: "ksampler", type: "CONDITIONING", d: "M 402 256 C 428 256, 422 170, 446 170" },
        { from: "latent", to: "ksampler", type: "LATENT", d: "M 402 340 C 430 340, 422 196, 446 196" },
        { from: "ksampler", to: "vaedecode", type: "LATENT", d: "M 610 144 C 628 144, 626 200, 646 200" },
        { from: "vaedecode", to: "save", type: "IMAGE", d: "M 806 200 C 830 200, 830 266, 788 266 L 664 266 C 622 266, 622 316, 646 316" },
      ],
      stages: [
        { nodes: ["checkpoint"], wiresFrom: ["checkpoint"], focus: "checkpoint", label: "執行中 (1/5)：載入主模型 Checkpoint...", delay: 0 },
        { nodes: ["positive", "negative", "latent"], wiresFrom: ["positive", "negative", "latent"], focus: "positive", label: "執行中 (2/5)：編碼提示詞並建立空白畫布...", delay: 1400 },
        { nodes: ["ksampler"], wiresFrom: ["ksampler"], focus: "ksampler", label: "執行中 (3/5)：KSampler 執行 25 步去噪繪圖...", delay: 2900 },
        { nodes: ["vaedecode"], wiresFrom: ["vaedecode"], focus: "vaedecode", label: "執行中 (4/5)：VAE Decode 顯影成高清影像...", delay: 4600 },
        { nodes: ["save"], wiresFrom: [], focus: "save", label: "✅ 完成 (5/5)：文生圖成品已存檔並內嵌工作流！", delay: 6000 },
      ],
    },

    img2img: {
      header: "範例 B｜圖生圖＋風格 LoRA 工作流 (Img2Img + LoRA)",
      summary: "<strong>學習重點：</strong>把「空白畫布」換成「Load Image + VAE Encode」，並串入 <code>Load LoRA</code> 注入指定畫風，調降 <code>Denoise = 0.55</code> 保留原圖構圖！",
      defaultNode: "lora",
      nodes: [
        {
          id: "checkpoint", x: 18, y: 32, w: 168, h: 106, headColor: "#312e81",
          title: "1. Load Checkpoint", sub: ["載入基礎主模型"],
          inPorts: [],
          outPorts: [
            { y: 74, label: "MODEL", type: "MODEL" },
            { y: 96, label: "CLIP", type: "CLIP" },
            { y: 118, label: "VAE", type: "VAE" },
          ],
          info: {
            badge: "範例 B｜節點 1 / 8",
            title: "Load Checkpoint（基礎主模型）",
            analogy: "🧠 <strong>生活比喻：</strong>同樣先請出一位基本功紮實的畫家，接著我們會替他戴上「風格眼鏡（LoRA）」。",
            desc: "輸出 MODEL 與 CLIP 給下一個 LoRA 節點進行風格強化；同時把紅色 VAE 同時送給編碼器（壓縮原圖）與解碼器（還原成品）。",
            inputs: [], outputs: ["MODEL", "CLIP", "VAE"],
            tip: "💡 <strong>新手小叮嚀：</strong>注意！同一個 VAE 圓點可以拉出「兩條線」分別接給 VAE Encode 和 VAE Decode。",
          },
        },
        {
          id: "lora", x: 228, y: 32, w: 172, h: 100, headColor: "#6d28d9",
          title: "2. Load LoRA ⭐", sub: ["注入水彩/動漫風格外掛"],
          inPorts: [
            { y: 74, label: "model", type: "MODEL" },
            { y: 96, label: "clip", type: "CLIP" },
          ],
          outPorts: [
            { y: 74, label: "MODEL", type: "MODEL" },
            { y: 96, label: "CLIP", type: "CLIP" },
          ],
          info: {
            badge: "範例 B｜核心亮點 2 / 8",
            title: "Load LoRA（風格 / 角色外掛節點）",
            analogy: "🕶️ <strong>生活比喻：</strong>替畫家戴上一副「吉卜力水彩濾鏡眼鏡」，立刻讓他畫出指定畫風或固定角色！",
            desc: "串接在主模型與 KSampler 之間！它會微調 MODEL 和 CLIP 的權重（可調 strength = 0.7~0.9），甚至可以連續串接多個 LoRA 混搭風格。",
            inputs: ["MODEL", "CLIP"], outputs: ["MODEL", "CLIP"],
            tip: "💡 <strong>新手小叮嚀：</strong>LoRA 檔案須放在 <code>models/loras/</code>，且版本必須跟主模型一致（如 SDXL 配 SDXL LoRA）。",
          },
        },
        {
          id: "prompt", x: 228, y: 156, w: 172, h: 82, headColor: "#14532d",
          title: "3. CLIP 提示詞編碼", sub: ["描述目標畫風與光影"],
          inPorts: [{ y: 196, label: "clip", type: "CLIP" }],
          outPorts: [{ y: 196, label: "COND", type: "CONDITIONING" }],
          info: {
            badge: "範例 B｜節點 3 / 8",
            title: "CLIP Text Encode（提示詞與觸發詞）",
            analogy: "📝 <strong>生活比喻：</strong>除了描述想要的溫暖夕陽氛圍，還要寫上 LoRA 專屬的「通關密語（Trigger Word）」。",
            desc: "接收經過 LoRA 加持後的黃色 CLIP 線，將文字轉為條件送進採樣器（實務上一樣會分正／負向兩個方塊，這裡精簡示意）。",
            inputs: ["CLIP"], outputs: ["CONDITIONING"],
            tip: "💡 <strong>新手小叮嚀：</strong>下載 LoRA 時記得看一下作者頁面有沒有指定「Trigger Words（觸發詞）」，寫進正向提示詞效果最明顯！",
          },
        },
        {
          id: "loadimg", x: 18, y: 250, w: 168, h: 86, headColor: "#0f766e",
          title: "4. Load Image ⭐", sub: ["匯入手繪草圖或原照片"],
          inPorts: [],
          outPorts: [{ y: 294, label: "IMAGE", type: "IMAGE" }],
          info: {
            badge: "範例 B｜節點 4 / 8",
            title: "Load Image（載入參考原圖）",
            analogy: "📷 <strong>生活比喻：</strong>把你的手繪草圖、手機隨手拍或 3D 白模匯進工作台當作「底稿」。",
            desc: "圖生圖（Img2Img）的關鍵起點！點擊節點內的「choose file to upload」上傳圖片，也可按右鍵開啟 Mask Editor 塗抹局部遮罩。",
            inputs: [], outputs: ["IMAGE"],
            tip: "💡 <strong>新手小叮嚀：</strong>這張圖片現在是藍色的像素圖（IMAGE），還不能直接插進粉色的 KSampler，必須先經過 VAE Encode！",
          },
        },
        {
          id: "vaeencode", x: 228, y: 262, w: 172, h: 86, headColor: "#be185d",
          title: "5. VAE Encode ⭐", sub: ["將原圖壓縮進潛空間"],
          inPorts: [
            { y: 294, label: "pixels", type: "IMAGE" },
            { y: 318, label: "vae", type: "VAE" },
          ],
          outPorts: [{ y: 304, label: "LATENT", type: "LATENT" }],
          info: {
            badge: "範例 B｜關鍵轉換 5 / 8",
            title: "VAE Encode（影像編碼器）",
            analogy: "🗜️ <strong>生活比喻：</strong>把實體草圖掃描壓縮成 AI 畫室專用的「潛空間底稿（LATENT）」。",
            desc: "它取代了文生圖中的 <code>Empty Latent</code>！將藍色原圖轉成粉色 Latent 後送入 KSampler，讓 AI 有底稿可以參考。",
            inputs: ["IMAGE", "VAE"], outputs: ["LATENT"],
            tip: "💡 <strong>新手小叮嚀：</strong>記住這對雙胞胎：<code>Encode</code> 是把圖片變草稿（入口），<code>Decode</code> 是把草稿變圖片（出口）！",
          },
        },
        {
          id: "ksampler_i2i", x: 444, y: 94, w: 166, h: 162, headColor: "#1d4ed8",
          title: "6. KSampler 重繪", sub: ["denoise = 0.55 ⭐", "保留輪廓並換畫風"],
          inPorts: [
            { y: 132, label: "model", type: "MODEL" },
            { y: 162, label: "cond", type: "CONDITIONING" },
            { y: 196, label: "latent", type: "LATENT" },
          ],
          outPorts: [{ y: 162, label: "LATENT", type: "LATENT" }],
          info: {
            badge: "範例 B｜最關鍵參數 6 / 8",
            title: "KSampler（圖生圖模式：Denoise = 0.55）",
            analogy: "🎚️ <strong>生活比喻：</strong><code>Denoise</code> 就像「重畫程度旋鈕」——轉小一點只微調光影，轉大一點整個大改造！",
            desc: "因為輸入的已經是原圖底稿，把 <code>denoise</code> 調成 <code>0.45 ~ 0.65</code>，AI 就會在保留建築與構圖的前提下，用新 LoRA 畫風重新繪製細節！",
            inputs: ["MODEL", "CONDITIONING", "LATENT"], outputs: ["LATENT"],
            tip: "💡 <strong>新手小叮嚀：</strong>如果忘記調低 <code>denoise</code>（留在 1.0），原圖就會被完全洗掉，變成純文生圖喔！",
          },
        },
        {
          id: "vaedecode", x: 646, y: 144, w: 160, h: 86, headColor: "#991b1b",
          title: "7. VAE Decode", sub: ["還原風格化新影像"],
          inPorts: [
            { y: 178, label: "samples", type: "LATENT" },
            { y: 204, label: "vae", type: "VAE" },
          ],
          outPorts: [{ y: 178, label: "IMAGE", type: "IMAGE" }],
          info: {
            badge: "範例 B｜節點 7 / 8",
            title: "VAE Decode（顯影輸出）",
            analogy: "🎞️ <strong>生活比喻：</strong>把重新上色完成的底稿送進暗房洗出色彩鮮明的水彩成品！",
            desc: "把重繪後的粉色潛空間資料轉回肉眼可見的藍色像素影像。",
            inputs: ["LATENT", "VAE"], outputs: ["IMAGE"],
            tip: "💡 <strong>新手小叮嚀：</strong>從這裡就能看出 ComfyUI 積木複用的魅力——後半段跟範例 A 完全一模一樣！",
          },
        },
        {
          id: "save", x: 646, y: 268, w: 160, h: 86, headColor: "#0369a1",
          title: "8. Save Image", sub: ["儲存風格轉繪成品"],
          inPorts: [{ y: 304, label: "images", type: "IMAGE" }],
          outPorts: [],
          info: {
            badge: "範例 B｜節點 8 / 8",
            title: "Save Image（輸出對比成品）",
            analogy: "🖼️ <strong>生活比喻：</strong>將華麗變身後的插畫作品存檔留念，隨時可以和左邊的鉛筆草圖對比！",
            desc: "自動儲存 PNG 成品與這套「圖生圖 + LoRA」的完整工作流配方。",
            inputs: ["IMAGE"], outputs: [],
            tip: "💡 <strong>進階玩法：</strong>學會這套後，只要對草圖畫上遮罩，就能無縫升級成「局部重繪（換裝／換背景）」！",
          },
        },
      ],
      wires: [
        { from: "checkpoint", to: "lora", type: "MODEL", d: "M 186 74 C 207 74, 207 74, 228 74" },
        { from: "checkpoint", to: "lora", type: "CLIP", d: "M 186 96 C 207 96, 207 96, 228 96" },
        { from: "checkpoint", to: "vaeencode", type: "VAE", d: "M 186 118 C 210 118, 202 318, 228 318" },
        { from: "checkpoint", to: "vaedecode", type: "VAE", d: "M 186 118 C 208 118, 198 398, 250 398 L 594 398 C 626 398, 618 204, 646 204" },
        { from: "lora", to: "ksampler_i2i", type: "MODEL", d: "M 400 74 C 424 74, 422 132, 444 132" },
        { from: "lora", to: "prompt", type: "CLIP", d: "M 400 96 C 422 96, 422 144, 384 144 L 246 144 C 206 144, 206 196, 228 196" },
        { from: "prompt", to: "ksampler_i2i", type: "CONDITIONING", d: "M 400 196 C 424 196, 422 162, 444 162" },
        { from: "loadimg", to: "vaeencode", type: "IMAGE", d: "M 186 294 C 207 294, 207 294, 228 294" },
        { from: "vaeencode", to: "ksampler_i2i", type: "LATENT", d: "M 400 304 C 426 304, 420 196, 444 196" },
        { from: "ksampler_i2i", to: "vaedecode", type: "LATENT", d: "M 610 162 C 628 162, 628 178, 646 178" },
        { from: "vaedecode", to: "save", type: "IMAGE", d: "M 806 178 C 830 178, 830 248, 788 248 L 664 248 C 622 248, 622 304, 646 304" },
      ],
      stages: [
        { nodes: ["checkpoint", "loadimg"], wiresFrom: ["checkpoint", "loadimg"], focus: "loadimg", label: "執行中 (1/5)：載入主模型與原始手繪草圖...", delay: 0 },
        { nodes: ["lora", "vaeencode"], wiresFrom: ["lora", "vaeencode"], focus: "lora", label: "執行中 (2/5)：套用風格 LoRA，並將原圖編碼為 Latent...", delay: 1450 },
        { nodes: ["prompt"], wiresFrom: ["prompt"], focus: "prompt", label: "執行中 (3/5)：編碼目標畫風與光影提示詞...", delay: 2800 },
        { nodes: ["ksampler_i2i"], wiresFrom: ["ksampler_i2i"], focus: "ksampler_i2i", label: "執行中 (4/5)：KSampler 以 denoise=0.55 保留輪廓重繪...", delay: 4200 },
        { nodes: ["vaedecode", "save"], wiresFrom: ["vaedecode"], focus: "save", label: "✅ 完成 (5/5)：風格化圖生圖成品輸出完成！", delay: 5800 },
      ],
    },

    controlnet: {
      header: "範例 C｜ControlNet 結構控圖＋4K 放大工作流 (商業實戰)",
      summary: "<strong>學習重點：</strong>透過 <code>Apply ControlNet</code> 把線稿／深度約束疊加到提示詞條件上，最後再串接 <code>Upscale Image</code> 一鍵輸出 4K 高清商業圖！",
      defaultNode: "apply_cn",
      nodes: [
        {
          id: "checkpoint", x: 16, y: 24, w: 166, h: 104, headColor: "#312e81",
          title: "1. Load Checkpoint", sub: ["載入主模型"],
          inPorts: [],
          outPorts: [
            { y: 66, label: "MODEL", type: "MODEL" },
            { y: 88, label: "CLIP", type: "CLIP" },
            { y: 110, label: "VAE", type: "VAE" },
          ],
          info: {
            badge: "範例 C｜節點 1 / 10",
            title: "Load Checkpoint（主模型起點）",
            analogy: "🧠 <strong>生活比喻：</strong>同樣先準備好 AI 畫家大腦，這次我們會在旁邊加裝「建築尺規」與「高清顯微鏡」！",
            desc: "輸出 MODEL 給採樣器、CLIP 給提示詞、VAE 給解碼器。",
            inputs: [], outputs: ["MODEL", "CLIP", "VAE"],
            tip: "💡 <strong>新手小叮嚀：</strong>商業室內設計與電商常選寫實向 SDXL 或 Flux 主模型搭配對應版本的 ControlNet。",
          },
        },
        {
          id: "cn_model", x: 16, y: 156, w: 166, h: 74, headColor: "#065f46",
          title: "2. Load ControlNet", sub: ["載入 Canny / Depth 模型"],
          inPorts: [],
          outPorts: [{ y: 196, label: "CN", type: "CONTROL_NET" }],
          info: {
            badge: "範例 C｜控制核心 2 / 10",
            title: "Load ControlNet Model（載入控制網）",
            analogy: "📐 <strong>生活比喻：</strong>挑選尺規工具：要照著線條描（Canny）、照空間景深畫（Depth），還是照人物骨架畫（OpenPose）？",
            desc: "讀取 <code>models/controlnet/</code> 裡的專用控制模型（青綠色接頭），交給下一個 Apply ControlNet 節點使用。",
            inputs: [], outputs: ["CONTROL_NET"],
            tip: "💡 <strong>新手小叮嚀：</strong>不同主模型要用對應的 ControlNet（例如 SDXL 專用的 ControlNet Union）。",
          },
        },
        {
          id: "cn_img", x: 16, y: 256, w: 166, h: 80, headColor: "#0f766e",
          title: "3. Load Image (線稿)", sub: ["匯入線稿/骨架參考圖"],
          inPorts: [],
          outPorts: [{ y: 298, label: "IMAGE", type: "IMAGE" }],
          info: {
            badge: "範例 C｜結構藍圖 3 / 10",
            title: "Load Image（結構控制參考圖）",
            analogy: "🗺️ <strong>生活比喻：</strong>提供建築線框圖、SketchUp 截圖或人物動作照片，作為 AI 不能越界的「設計藍圖」。",
            desc: "將參考圖送入 Apply ControlNet（若原圖是一般照片，中間可多串一個 Preprocessor 預處理節點先自動抽出白線稿或深度圖）。",
            inputs: [], outputs: ["IMAGE"],
            tip: "💡 <strong>新手小叮嚀：</strong>線稿圖越乾淨、對比越清楚，ControlNet 鎖定構圖的精準度越高！",
          },
        },
        {
          id: "prompt", x: 222, y: 68, w: 168, h: 78, headColor: "#14532d",
          title: "4. CLIP 提示詞", sub: ["描述材質、燈光與氛圍"],
          inPorts: [{ y: 106, label: "clip", type: "CLIP" }],
          outPorts: [{ y: 106, label: "COND", type: "CONDITIONING" }],
          info: {
            badge: "範例 C｜節點 4 / 10",
            title: "CLIP Text Encode（提示詞）",
            analogy: "📝 <strong>生活比喻：</strong>形狀交給 ControlNet 顧好，提示詞就可以專心描述「溫暖橡木地板、落地窗自然光」等材質與氛圍！",
            desc: "產出的橘色條件指令不直接接給 KSampler，而是先經過 <code>Apply ControlNet</code> 注入空間結構約束！",
            inputs: ["CLIP"], outputs: ["CONDITIONING"],
            tip: "💡 <strong>新手小叮嚀：</strong>這是初學者最容易恍然大悟的地方——ControlNet 是「加掛在橘色提示詞條件上」的！",
          },
        },
        {
          id: "apply_cn", x: 222, y: 172, w: 168, h: 116, headColor: "#047857",
          title: "5. Apply ControlNet ⭐", sub: ["strength = 0.85", "將結構約束注入條件"],
          inPorts: [
            { y: 206, label: "cond", type: "CONDITIONING" },
            { y: 232, label: "control", type: "CONTROL_NET" },
            { y: 258, label: "image", type: "IMAGE" },
          ],
          outPorts: [{ y: 224, label: "COND", type: "CONDITIONING" }],
          info: {
            badge: "範例 C｜核心精髓 5 / 10",
            title: "Apply ControlNet（套用結構控制）",
            analogy: "🧲 <strong>生活比喻：</strong>把「文字需求」與「線稿藍圖」磁吸結合，產生一份「既懂美感、又嚴格守規矩」的超級指令！",
            desc: "同時吃進橘色提示詞、青綠色控制網與藍色參考圖，輸出一條強化版的橘色 CONDITIONING 給採樣器。調整 <code>strength</code>（0.6~0.9）可微調約束鬆緊。",
            inputs: ["CONDITIONING", "CONTROL_NET", "IMAGE"], outputs: ["CONDITIONING"],
            tip: "💡 <strong>商業技巧：</strong>可以把多個 Apply ControlNet 像串珠子一樣串在一起，同時鎖定「建築深度 + 人物骨架」！",
          },
        },
        {
          id: "latent", x: 222, y: 310, w: 168, h: 68, headColor: "#831843",
          title: "6. Empty Latent", sub: ["對應參考圖比例之畫布"],
          inPorts: [],
          outPorts: [{ y: 342, label: "LATENT", type: "LATENT" }],
          info: {
            badge: "範例 C｜節點 6 / 10",
            title: "Empty Latent Image（空白畫布）",
            analogy: "🖼️ <strong>生活比喻：</strong>拿一張跟線稿「長寬比例相同」的全新畫紙，讓 AI 從零精準上色渲染。",
            desc: "與圖生圖不同，這裡可以從純空白畫布（<code>denoise = 1.0</code>）生成，完全不會殘留原線稿的髒污雜點。",
            inputs: [], outputs: ["LATENT"],
            tip: "💡 <strong>新手小叮嚀：</strong>記得把畫布寬高比例設得和參考圖一致，畫面才不會被拉扁變形喔！",
          },
        },
        {
          id: "ksampler_cn", x: 430, y: 54, w: 162, h: 148, headColor: "#1d4ed8",
          title: "7. KSampler 採樣器", sub: ["嚴格照藍圖去噪繪製"],
          inPorts: [
            { y: 90, label: "model", type: "MODEL" },
            { y: 122, label: "cond", type: "CONDITIONING" },
            { y: 154, label: "latent", type: "LATENT" },
          ],
          outPorts: [{ y: 122, label: "LATENT", type: "LATENT" }],
          info: {
            badge: "範例 C｜節點 7 / 10",
            title: "KSampler（受控採樣生成）",
            analogy: "🎨 <strong>生活比喻：</strong>畫家看著磁吸合併後的超級藍圖下筆，每一道牆面、每一個姿勢都分毫不差！",
            desc: "依據帶有 ControlNet 約束的條件進行去噪繪圖，先產出構圖精準的基礎解析度草稿（如 1024px）。",
            inputs: ["MODEL", "CONDITIONING", "LATENT"], outputs: ["LATENT"],
            tip: "💡 <strong>新手小叮嚀：</strong>先在 1K 解析度把構圖算準，再交給後面的 Upscale 放大，速度最快也最省顯卡記憶體！",
          },
        },
        {
          id: "vaedecode", x: 430, y: 236, w: 162, h: 86, headColor: "#991b1b",
          title: "8. VAE Decode", sub: ["顯影成 1K 基礎影像"],
          inPorts: [
            { y: 270, label: "samples", type: "LATENT" },
            { y: 296, label: "vae", type: "VAE" },
          ],
          outPorts: [{ y: 270, label: "IMAGE", type: "IMAGE" }],
          info: {
            badge: "範例 C｜節點 8 / 10",
            title: "VAE Decode（解碼基礎圖）",
            analogy: "🎞️ <strong>生活比喻：</strong>先把 1K 原圖顯影出來，準備送進下一個「4K 細節放大鏡」！",
            desc: "將潛空間資料解碼成藍色像素圖，送往後端的超解析度放大節點。",
            inputs: ["LATENT", "VAE"], outputs: ["IMAGE"],
            tip: "💡 <strong>進階觀察：</strong>解碼成藍色 IMAGE 之後，你可以串接各種後製節點（去背、修臉、調色、放大）。",
          },
        },
        {
          id: "upscale", x: 632, y: 104, w: 178, h: 96, headColor: "#b45309",
          title: "9. Upscale Image ⭐", sub: ["4x-UltraSharp 高清放大", "一鍵輸出 4K 印刷質感"],
          inPorts: [{ y: 154, label: "image", type: "IMAGE" }],
          outPorts: [{ y: 154, label: "IMAGE", type: "IMAGE" }],
          info: {
            badge: "範例 C｜畫質封神 9 / 10",
            title: "Upscale Image (Using Model) 超解析放大",
            analogy: "🔬 <strong>生活比喻：</strong>不是普通的模糊拉大，而是用 AI 智慧「重新補畫花瓣、木紋與光斑」的 4K 魔法放大鏡！",
            desc: "讀取 <code>models/upscale_models/</code> 裡的放大模型（如 4x-UltraSharp），將 1K 成品無損銳化升級至 2K / 4K 商用解析度。",
            inputs: ["IMAGE"], outputs: ["IMAGE"],
            tip: "💡 <strong>效率紅利：</strong>感謝 ComfyUI 的智慧快取，如果你只換不同放大模型比較畫質，前面的 KSampler 完全不用重算！",
          },
        },
        {
          id: "save", x: 632, y: 242, w: 178, h: 88, headColor: "#0369a1",
          title: "10. Save Image (4K)", sub: ["輸出商業級高清成品"],
          inPorts: [{ y: 286, label: "images", type: "IMAGE" }],
          outPorts: [],
          info: {
            badge: "範例 C｜節點 10 / 10",
            title: "Save Image（4K 商用完稿輸出）",
            analogy: "🏆 <strong>生活比喻：</strong>交付客戶的高解析度印刷級完稿！連整條 10 節點商業產線都一併備份在檔案中。",
            desc: "將放大後的 4K 高清圖存進 <code>output/</code> 資料夾，以後接到同類型客戶案子，只要換一張線稿圖就能秒出圖！",
            inputs: ["IMAGE"], outputs: [],
            tip: "💡 <strong>恭喜掌握核心：</strong>看懂這三套範例（A、B、C），網路上 90% 的進階 ComfyUI 工作流你都已經能看透原理了！",
          },
        },
      ],
      wires: [
        { from: "checkpoint", to: "ksampler_cn", type: "MODEL", d: "M 182 66 C 272 28, 355 28, 430 90" },
        { from: "checkpoint", to: "prompt", type: "CLIP", d: "M 182 88 C 202 88, 202 106, 222 106" },
        { from: "checkpoint", to: "vaedecode", type: "VAE", d: "M 182 110 C 204 110, 198 402, 240 402 L 382 402 C 414 402, 404 296, 430 296" },
        { from: "prompt", to: "apply_cn", type: "CONDITIONING", d: "M 390 106 C 412 106, 412 158, 372 158 L 242 158 C 204 158, 204 206, 222 206" },
        { from: "cn_model", to: "apply_cn", type: "CONTROL_NET", d: "M 182 196 C 202 196, 202 232, 222 232" },
        { from: "cn_img", to: "apply_cn", type: "IMAGE", d: "M 182 298 C 202 298, 202 258, 222 258" },
        { from: "apply_cn", to: "ksampler_cn", type: "CONDITIONING", d: "M 390 224 C 412 224, 408 122, 430 122" },
        { from: "latent", to: "ksampler_cn", type: "LATENT", d: "M 390 342 C 418 342, 408 154, 430 154" },
        { from: "ksampler_cn", to: "vaedecode", type: "LATENT", d: "M 592 122 C 614 122, 614 218, 574 218 L 450 218 C 412 218, 412 270, 430 270" },
        { from: "vaedecode", to: "upscale", type: "IMAGE", d: "M 592 270 C 614 270, 610 154, 632 154" },
        { from: "upscale", to: "save", type: "IMAGE", d: "M 810 154 C 832 154, 832 220, 792 220 L 652 220 C 612 220, 612 286, 632 286" },
      ],
      stages: [
        { nodes: ["checkpoint", "cn_model", "cn_img"], wiresFrom: ["checkpoint", "cn_model", "cn_img"], focus: "cn_model", label: "執行中 (1/6)：載入主模型、ControlNet 與參考線稿...", delay: 0 },
        { nodes: ["prompt", "apply_cn", "latent"], wiresFrom: ["prompt", "apply_cn", "latent"], focus: "apply_cn", label: "執行中 (2/6)：Apply ControlNet 將線稿結構注入條件...", delay: 1450 },
        { nodes: ["ksampler_cn"], wiresFrom: ["ksampler_cn"], focus: "ksampler_cn", label: "執行中 (3/6)：KSampler 嚴格依藍圖去噪繪圖...", delay: 3000 },
        { nodes: ["vaedecode"], wiresFrom: ["vaedecode"], focus: "vaedecode", label: "執行中 (4/6)：VAE Decode 顯影 1K 基礎畫面...", delay: 4550 },
        { nodes: ["upscale"], wiresFrom: ["upscale"], focus: "upscale", label: "執行中 (5/6)：4x-UltraSharp AI 進行 4K 細節放大...", delay: 5900 },
        { nodes: ["save"], wiresFrom: [], focus: "save", label: "✅ 完成 (6/6)：4K 商業級精準控圖作品輸出完成！", delay: 7300 },
      ],
    },
  };

  const canvasPane = document.getElementById("workflowCanvasPane");
  const studioHeaderTitle = document.getElementById("studioHeaderTitle");
  const wfSummaryText = document.getElementById("wfSummaryText");
  const tabBtns = Array.from(document.querySelectorAll("#workflowTabs .wf-tab-btn"));

  const insBadge = document.getElementById("insBadge");
  const insTitle = document.getElementById("insTitle");
  const insAnalogy = document.getElementById("insAnalogy");
  const insDesc = document.getElementById("insDesc");
  const insInputs = document.getElementById("insInputs");
  const insOutputs = document.getElementById("insOutputs");
  const insTip = document.getElementById("insTip");
  const runSimBtn = document.getElementById("runSimBtn");
  const simStatus = document.getElementById("simStatus");

  let activeWfKey = "txt2img";
  let simTimers = [];
  let isSimulating = false;
  let currentNodes = [];
  let currentWires = [];

  function svgEl(tag, attrs = {}) {
    const el = document.createElementNS("http://www.w3.org/2000/svg", tag);
    Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v));
    return el;
  }

  function renderPills(container, list) {
    container.innerHTML = "";
    if (!list.length) {
      container.innerHTML = '<span style="font-size:0.78rem;color:#64748b;">無（起點 / 終點）</span>';
      return;
    }
    list.forEach((port) => {
      const span = document.createElement("span");
      span.className = "port-pill";
      span.textContent = port;
      span.style.background = PORT_COLORS[port] || "#94a3b8";
      container.appendChild(span);
    });
  }

  function stopSimulation() {
    simTimers.forEach((t) => clearTimeout(t));
    simTimers = [];
    isSimulating = false;
    currentNodes.forEach((n) => n.classList.remove("executing"));
    currentWires.forEach((w) => w.classList.remove("flowing", "highlighted", "dimmed"));
    runSimBtn.textContent = "▶ 模擬生成流程 (Queue)";
    simStatus.textContent = "點選任意節點查看詳解";
    simStatus.classList.remove("running");
  }

  function selectNode(nodeId, fromSim = false) {
    const wf = WORKFLOWS[activeWfKey];
    const nodeCfg = wf.nodes.find((n) => n.id === nodeId);
    if (!nodeCfg) return;

    if (!fromSim && isSimulating) {
      stopSimulation();
    }

    currentNodes.forEach((el) => {
      el.classList.toggle("active", el.dataset.node === nodeId);
    });

    if (!fromSim) {
      currentWires.forEach((w) => {
        const connected = w.dataset.from === nodeId || w.dataset.to === nodeId;
        w.classList.toggle("highlighted", connected);
        w.classList.toggle("dimmed", !connected);
        w.classList.remove("flowing");
      });
    }

    const d = nodeCfg.info;
    insBadge.textContent = d.badge;
    insTitle.textContent = d.title;
    insAnalogy.innerHTML = d.analogy;
    insDesc.innerHTML = d.desc;
    renderPills(insInputs, d.inputs);
    renderPills(insOutputs, d.outputs);
    insTip.innerHTML = d.tip;
  }

  function renderWorkflow(wfKey) {
    stopSimulation();
    activeWfKey = wfKey;
    const wf = WORKFLOWS[wfKey];

    studioHeaderTitle.textContent = wf.header;
    wfSummaryText.innerHTML = wf.summary;

    tabBtns.forEach((btn) => {
      const active = btn.dataset.wf === wfKey;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-selected", String(active));
    });

    canvasPane.innerHTML = "";
    const svg = svgEl("svg", {
      class: "workflow-svg",
      viewBox: "0 0 842 426",
      role: "img",
      "aria-label": wf.header,
    });

    // Draw Wires first
    wf.wires.forEach((wire) => {
      const path = svgEl("path", {
        class: "wf-wire",
        "data-from": wire.from,
        "data-to": wire.to,
        stroke: PORT_COLORS[wire.type] || "#94a3b8",
        d: wire.d,
      });
      svg.appendChild(path);
    });

    // Draw Nodes
    wf.nodes.forEach((n) => {
      const g = svgEl("g", { class: "wf-node", "data-node": n.id, tabindex: "0" });

      g.appendChild(svgEl("rect", { class: "node-bg", x: n.x, y: n.y, width: n.w, height: n.h }));
      g.appendChild(svgEl("rect", { x: n.x, y: n.y, width: n.w, height: 25, rx: 10, fill: n.headColor }));

      const titleText = svgEl("text", { class: "node-title", x: n.x + 11, y: n.y + 17 });
      titleText.textContent = n.title;
      g.appendChild(titleText);

      // Subtitle lines at bottom of node
      const subBaseY = n.y + n.h - 9 - (n.sub.length - 1) * 13;
      n.sub.forEach((line, idx) => {
        const subText = svgEl("text", { class: "node-sub", x: n.x + 11, y: subBaseY + idx * 13 });
        subText.textContent = line;
        g.appendChild(subText);
      });

      // Input ports
      n.inPorts.forEach((p) => {
        g.appendChild(svgEl("circle", { cx: n.x, cy: p.y, r: 5, fill: PORT_COLORS[p.type] || "#94a3b8" }));
        const lbl = svgEl("text", { class: "port-label", x: n.x + 9, y: p.y + 3 });
        lbl.textContent = p.label;
        g.appendChild(lbl);
      });

      // Output ports
      n.outPorts.forEach((p) => {
        g.appendChild(svgEl("circle", { cx: n.x + n.w, cy: p.y, r: 5, fill: PORT_COLORS[p.type] || "#94a3b8" }));
        const lbl = svgEl("text", {
          class: "port-label",
          x: n.x + n.w - 9,
          y: p.y + 3,
          "text-anchor": "end",
        });
        lbl.textContent = p.label;
        g.appendChild(lbl);
      });

      g.addEventListener("click", () => selectNode(n.id));
      g.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          selectNode(n.id);
        }
      });

      svg.appendChild(g);
    });

    canvasPane.appendChild(svg);
    currentNodes = Array.from(svg.querySelectorAll(".wf-node"));
    currentWires = Array.from(svg.querySelectorAll(".wf-wire"));
    selectNode(wf.defaultNode);
  }

  function runSimulation() {
    if (isSimulating) {
      stopSimulation();
      return;
    }

    const wf = WORKFLOWS[activeWfKey];
    isSimulating = true;
    runSimBtn.textContent = "⏹ 停止模擬";
    simStatus.classList.add("running");

    wf.stages.forEach((stage) => {
      const timer = setTimeout(() => {
        currentNodes.forEach((n) => {
          n.classList.toggle("executing", stage.nodes.includes(n.dataset.node));
        });
        currentWires.forEach((w) => {
          const isActiveWire = stage.wiresFrom.includes(w.dataset.from);
          w.classList.toggle("flowing", isActiveWire);
          w.classList.toggle("dimmed", !isActiveWire && stage.wiresFrom.length > 0);
        });
        simStatus.textContent = stage.label;
        selectNode(stage.focus, true);
      }, stage.delay);
      simTimers.push(timer);
    });

    const lastDelay = wf.stages[wf.stages.length - 1].delay;
    const endTimer = setTimeout(() => {
      isSimulating = false;
      runSimBtn.textContent = "🔄 再看一次生成流程";
      currentNodes.forEach((n) => n.classList.remove("executing"));
      currentWires.forEach((w) => w.classList.remove("flowing", "dimmed"));
      selectNode(wf.stages[wf.stages.length - 1].focus, false);
    }, lastDelay + 1700);
    simTimers.push(endTimer);
  }

  tabBtns.forEach((btn) => {
    btn.addEventListener("click", () => renderWorkflow(btn.dataset.wf));
  });

  runSimBtn.addEventListener("click", runSimulation);

  // Initial render
  renderWorkflow("txt2img");
}

/* 4. Use Cases Filter */
function initUseCaseFilter() {
  const buttons = Array.from(document.querySelectorAll("#usecaseFilters .filter-btn"));
  const cards = Array.from(document.querySelectorAll("#usecaseGrid .usecase-card"));

  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.dataset.filter;
      buttons.forEach((b) => b.classList.toggle("active", b === btn));
      cards.forEach((card) => {
        const match = filter === "all" || card.dataset.category === filter;
        card.classList.toggle("hidden", !match);
      });
    });
  });
}

/* 5. Bilingual Searchable Terminology Table */
function initBilingualGlossary() {
  const searchInput = document.getElementById("bilingualSearch");
  const filterBtns = Array.from(document.querySelectorAll("#bilingualFilters .filter-btn"));
  const rows = Array.from(document.querySelectorAll("#bilingualTableBody tr"));
  const countEl = document.getElementById("bilingualCount");
  const emptyMsg = document.getElementById("emptySearchMsg");

  if (!searchInput || !rows.length) return;

  let activeCat = "all";

  function applyFilter() {
    const query = searchInput.value.trim().toLowerCase();
    let visible = 0;

    rows.forEach((row) => {
      const catMatch = activeCat === "all" || row.dataset.bcat === activeCat;
      const textMatch = !query || row.textContent.toLowerCase().includes(query);
      const show = catMatch && textMatch;
      row.classList.toggle("hidden", !show);
      if (show) visible++;
    });

    countEl.textContent = `顯示 ${visible} / ${rows.length} 筆術語`;
    emptyMsg.classList.toggle("show", visible === 0);
  }

  searchInput.addEventListener("input", applyFilter);

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      activeCat = btn.dataset.bcat;
      filterBtns.forEach((b) => b.classList.toggle("active", b === btn));
      applyFilter();
    });
  });

  applyFilter();
}

/* 6. Interactive Mini Quiz */
function initQuiz() {
  const questions = Array.from(document.querySelectorAll(".quiz-question"));

  questions.forEach((q) => {
    const answer = q.dataset.answer;
    const options = Array.from(q.querySelectorAll(".quiz-opt"));
    const feedback = q.querySelector(".quiz-feedback");

    options.forEach((opt) => {
      opt.addEventListener("click", () => {
        const choice = opt.dataset.choice;
        options.forEach((btn) => {
          btn.classList.remove("correct", "wrong");
          if (btn.dataset.choice === answer) {
            btn.classList.add("correct");
          }
        });

        if (choice === answer) {
          feedback.textContent = feedback.dataset.ok;
          feedback.className = "quiz-feedback show ok";
        } else {
          opt.classList.add("wrong");
          feedback.textContent = feedback.dataset.err;
          feedback.className = "quiz-feedback show err";
        }
      });
    });
  });
}

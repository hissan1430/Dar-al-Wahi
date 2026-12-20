import express from "express";
import http from "http";
import fs from "fs";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";
import { findItemByPathname } from "./src/utils/slugs";

dotenv.config();

function escapeHtmlAttr(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function injectPublicationMeta(html: string, pathname: string): string {
  const item = findItemByPathname(pathname);
  if (!item) return html;

  const rawTitle = (item.structuredArticle?.title || item.title || "").replace(/\*+/g, "").trim();
  const pageTitle = rawTitle ? `${rawTitle} — Dār al-Waḥī` : "Dār al-Waḥī";
  const rawDesc = (
    item.summary ||
    item.englishText ||
    "Translations and Athār from Dār al-Waḥī."
  )
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 220);

  const safeTitle = escapeHtmlAttr(pageTitle);
  const safeDesc = escapeHtmlAttr(rawDesc);

  let updated = html
    .replace(/<title>[^<]*<\/title>/i, `<title>${safeTitle}</title>`)
    .replace(
      /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="description" content="${safeDesc}" />`
    )
    .replace(
      /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:title" content="${safeTitle}" />`
    )
    .replace(
      /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:description" content="${safeDesc}" />`
    );

  if (item.imageUrl) {
    const safeImg = escapeHtmlAttr(item.imageUrl);
    updated = updated
      .replace(
        /<meta\s+property="og:image"\s+content="[^"]*"\s*\/?>/i,
        `<meta property="og:image" content="${safeImg}" />`
      )
      .replace(
        /<meta\s+name="twitter:image"\s+content="[^"]*"\s*\/?>/i,
        `<meta name="twitter:image" content="${safeImg}" />`
      );
  }

  return updated;
}

let aiClient: GoogleGenAI | null = null;
function getGenAI(): GoogleGenAI {
  if (!aiClient) {
    aiClient = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY || "",
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

const MOCK_DATA = [
  {
    id: "6",
    title: "The Explicit Sunnah (Ṣarīḥ as-Sunnah)",
    category: "ʿAqīdah",
    author: "Imām Abū Jaʿfar aṭ-Ṭabarī",
    summary: "A magnificent and precise treatise authored by the great Imām and Mufassir Abū Jaʿfar Muḥammad bin Jarīr aṭ-Ṭabarī. It lays down the definitive, explicit stance of Ahl us-Sunnah regarding foundational matters of creed, such as the Qurʾān being the uncreated Speech of Allāh, the reality of the Divine Pre-decree (al-Qadar), the believers seeing Allāh in the Hereafter, and the excellence of the Companions."
  },
  {
    id: "7",
    title: "Those Who Lived After Death (Man ʿĀsha Baʿda al-Mawt)",
    category: "Heart-Softeners",
    author: "Ibn Abī ad-Dunyā",
    summary: "A profound compilation by the Imām, Ḥāfiẓ, and ascetic Ibn Abī ad-Dunyā. This book gathers narrations with a mixture of authentic and weak chains of transmission detailing extraordinary events: people who spoke after their souls were taken, individuals who witnessed the realities of the Barzakh (the realm of the grave), and terrifying or beautiful visions seen by those at the very edge of departure, serving to awaken dead hearts."
  },
  {
    id: "8",
    title: "The Book of Paradise (Kitāb al-Jannah)",
    category: "Heart-Softeners",
    author: "Ibn Abī Shaybah",
    summary: "A classical compilation from the monumental Muṣannaf of the great Imām and Ḥāfiẓ Abū Bakr Ibn Abī Shaybah (d. 235H). It brings together a collection of authentic and weak narrations elucidating the sublime reality of Paradise, what Allāh has prepared for the righteous, its dwellings, rivers, eternal delights, and the descriptions of its inhabitants."
  },
  {
    id: "9",
    title: "Jahm ibn al-Ṣafwān's Hatred For The Qurʾān",
    category: "ʿAqīdah",
    author: "Imām al-Bukhārī (Khalq Af'āl al-'Ibād)",
    summary: "A narration about a man from Marw who shunned Jahm due to his mockery and hatred of the verses of the Qur'an and his rejection of Allāh being above the Throne."
  },
  {
    id: "10",
    title: "An Arrow on the Day of Jumuʿah",
    category: "ʿAqīdah",
    author: "Ibn Baṭṭah (al-Ibānah al-Kubrā)",
    summary: "A narration from Ḥudhayfah ibn al-Yamān regarding the spread of hypocrisy and disbelief in the latter times."
  },
  {
    id: "11",
    title: "Al-Bukẖārī on the Uncreated Qurʾān",
    category: "ʿAqīdah",
    author: "Imām al-Bukhārī",
    summary: "Imām al-Bukẖārī affirms that the Qurʾān is the Speech of Allāh and uncreated, distinguishing between the Creator's Command and His creation."
  },
  {
    id: "16",
    title: "The Names & Attributes of Allāh",
    category: "ʿAqīdah",
    speaker: "Abū Ṭalḥah Dāwūd Burbank",
    summary: "A beneficial discourse elucidating the foundational principles regarding the Names and Attributes of Allāh according to the creed of the Salaf."
  },
  {
    id: "17",
    title: "Glad Tidings to the One Who Controls His Tongue",
    category: "Heart-Softeners",
    author: "Thawbān (Kitāb az-Zuhd — Imām Aḥmad)",
    summary: "A narration from Thawbān, the freed slave of the Messenger of Allāh ﷺ, on the virtues of guarding the tongue, being content with one's home, and weeping over sins."
  },
  {
    id: "18",
    title: "Al-Bukẖārī on the Victorious Group & Consensus on the Qurʾān",
    category: "ʿAqīdah",
    author: "Imām al-Bukhārī (Khalq Af'āl al-'Ibād)",
    summary: "Imām al-Bukẖārī identifies the Victorious Group (aṭ-Ṭāʾifah aẓ-Ẓāhirah), cites the unbroken consensus (Ijmāʿ) across Islamic lands that the Qurʾān is the uncreated Speech of Allāh, and clarifies the true stance of Imām Aḥmad while rejecting speculative theology."
  },
  {
    id: "19",
    title: "Sharḥ as-Sunnah — Imām al-Barbahārī (Full Series)",
    category: "ʿAqīdah",
    speaker: "Abū Khadeejah ʿAbdul-Wāḥid",
    author: "Imām Abū Muḥammad al-Ḥasan ibn ʿAlī ibn Khalaf al-Barbahārī",
    summary: "A comprehensive video lecture series explaining the classical creed Sharḥ as-Sunnah by Imām al-Barbahārī, delivered by Abū Khadeejah ʿAbdul-Wāḥid across 7 lessons curated by Abū Ṭalḥah al-ʾAfġhānī from @FawaidAbuKhadeejah."
  },
  {
    id: "20",
    title: "Having Good Thoughts About Allāh (Ḥusn aẓ-Ẓann)",
    category: "Heart-Softeners",
    speaker: "Abū Ṭalḥah Dāwūd Burbank",
    summary: "A heartfelt reminder expounding upon having good expectations of Allāh (Ḥusn aẓ-Ẓann billāh), relying upon His infinite mercy, and combining hope with righteous actions. Curated by Abū Mundhir from @FawaidAbuTalhaBurbank."
  },
  {
    id: "21",
    title: "Benefits of Giving Zakāt",
    category: "Heart-Softeners",
    speaker: "Abū Ṭalḥah Dāwūd Burbank",
    summary: "A beneficial discourse elucidating the profound spiritual, personal, and societal benefits of establishing the pillar of Zakāt and purifying one's wealth. Curated by Abū Mundhir from @FawaidAbuTalhaBurbank."
  },
  {
    id: "22",
    title: "Blameworthy 'Taqlīd' (Blind Following)",
    category: "Uṣool",
    speaker: "Abū Ṭalḥah Dāwūd Burbank",
    summary: "A vital clarification on the distinction between permissible following of scholars and blameworthy fanatical blind following (Taqlīd) that opposes authentic proofs. Curated by Abū Mundhir from @FawaidAbuTalhaBurbank."
  },
  {
    id: "23",
    title: "Who Are \"The Image Makers\"?",
    category: "Miscellaneous",
    speaker: "Abū Ṭalḥah Dāwūd Burbank",
    author: "Shaykh ʿAbdullāh al-Ghudayyān",
    summary: "An essential translation and explanation of the verdict of Shaykh ʿAbdullāh al-Ghudayyān clarifying the prophetic warnings regarding picture-makers (al-Muṣawwirūn). Curated by Abū Mundhir from @FawaidAbuTalhaBurbank."
  },
  {
    id: "45",
    title: "Six Penalties to Reach the Rank of the Righteous",
    category: "Heart-Softeners",
    speaker: "Ibrāhīm ibn ʾAdham",
    author: "al-Aṣbahānī (Siyar al-Salaf al-Ṣālihīn)",
    summary: "Ibrāhīm ibn ʾAdham advises a man during Ṭawāf that one does not reach the rank of the righteous until passing six penalties: closing the doors of blessings, honour, rest, sleep, wealth, and distant-hope, and opening hardship, humiliation, struggle, sleeplessness, poverty, and preparation for death."
  },
  {
    id: "48",
    title: "Tafsīr of Sūrah al-Fātiḥah — Imām Ibn Abī Ḥātim",
    category: "Tafsīr",
    author: "Imām ʿAbd ar-Raḥmān ibn Abī Ḥātim ar-Rāzī (d. 327H)",
    summary: "An annotated translation by Abū Ṭalḥah al-ʾAfġhānī of the commentary on Sūrah al-Fātiḥah from Tafsīr Imām Ibn Abī Ḥātim, gathering 42 chained narrations from Ibn ʿAbbās, ʿAlī ibn Abī Ṭālib, Abū al-ʿĀliyah, Mujāhid, Qatādah, and al-Ḥasan with grading notes from Ibn Kathīr, al-Ḥākim, and al-Tirmidhī."
  }
];

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  app.post("/api/search", async (req, res) => {
    try {
      const { query } = req.body;
      if (!query) {
        return res.json({ ids: [] });
      }

      if (!process.env.GEMINI_API_KEY) {
        throw new Error("GEMINI_API_KEY is missing");
      }

      const prompt = `You are a semantic search engine.
The user is searching for something matching this query: "${query}"

Here are the available documents:
${JSON.stringify(MOCK_DATA, null, 2)}

Return a list of document IDs that are semantically relevant to the user's query.
CRITICAL: Be extremely robust to different English transliterations of Arabic words. For example, "sarih", "sareeh", "saree", "sari" are the same. "sunnah", "sunna", "soonna" are the same. "aqidah", "aqeeda", "aqeedah" are the same. Map the user's query phonetic meaning to the Arabic words in the titles and summaries. If the user mentions concepts, authors, topics, or keywords related to a document, include its ID.`;

      const ai = getGenAI();
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              ids: {
                type: Type.ARRAY,
                items: {
                  type: Type.STRING
                },
                description: "Array of matching document IDs"
              }
            }
          }
        }
      });

      let jsonStr = response.text?.trim() || '{"ids": []}';
      const parsed = JSON.parse(jsonStr);
      res.json({ ids: parsed.ids || [] });
    } catch (error: any) {
      // Silently fallback to simple text matching if the AI model is unavailable or errors out
      try {
        const { query } = req.body;
        
        // Normalize Arabic transliteration variations for better fallback matching
        const normalizeText = (str: string) => {
          return (str || "").toLowerCase()
            .normalize("NFD").replace(/[\u0300-\u036f]/g, "") // strip diacritics (ṣ -> s)
            .replace(/[^a-z0-9\s]/g, ' ') // replace punctuation/special chars with space (e.g. as-sunnah -> as sunnah)
            .replace(/ee/g, 'i')
            .replace(/oo/g, 'u')
            .replace(/ah\b/g, 'a') // 'ah' at the end of word to 'a'
            .replace(/\s+/g, ' ') // collapse multiple spaces
            .trim();
        };

        const q = normalizeText(query);
        const fallbackIds = MOCK_DATA.filter(doc => 
          normalizeText(doc.title).includes(q) || 
          normalizeText(doc.summary).includes(q) ||
          normalizeText(doc.category).includes(q)
        ).map(doc => doc.id);
        
        res.json({ ids: fallbackIds });
      } catch (fallbackError) {
        res.status(500).json({ error: error.message });
      }
    }
  });

  // Serve static files directly from public directory
  const rootDir = process.cwd();
  app.use(express.static(path.join(rootDir, 'public'), {
    setHeaders: (res, filePath) => {
      // Do not cache service workers, manifests, or HTML files in the browser
      if (filePath.endsWith('.html') || filePath.endsWith('sw.js') || filePath.endsWith('manifest.webmanifest')) {
        res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
        res.setHeader('Pragma', 'no-cache');
        res.setHeader('Expires', '0');
      }
    }
  }));

  const distPath = path.join(rootDir, 'dist');
  const distIndexPath = path.join(distPath, 'index.html');
  const isDevTsx = Boolean(process.argv[1]?.endsWith('.ts'));
  const isProduction =
    process.env.NODE_ENV === "production" || (!isDevTsx && fs.existsSync(distIndexPath));

  // Reject unmatched API routes cleanly before SPA fallback
  app.all('/api/*', (_req, res) => {
    res.status(404).json({ error: 'API route not found' });
  });

  const httpServer = http.createServer(app);
  let viteServer: Awaited<ReturnType<typeof createViteServer>> | null = null;

  // Vite middleware for development vs static + SPA fallback for production
  if (!isProduction) {
    viteServer = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR === "true" ? false : { server: httpServer },
      },
      appType: "spa",
    });

    // When file watching is disabled (DISABLE_HMR=true), invalidate Vite's in-memory
    // transform cache whenever a requested /src/ file has a newer mtime on disk.
    const seenMtimes = new Map<string, number>();
    app.use((req, _res, next) => {
      if (viteServer && req.url && req.url.startsWith("/src/")) {
        const cleanUrl = req.url.split("?")[0];
        const absPath = path.join(rootDir, cleanUrl);
        try {
          const mtime = fs.statSync(absPath).mtimeMs;
          const prev = seenMtimes.get(absPath);
          if (prev !== undefined && prev !== mtime) {
            const mods = viteServer.moduleGraph.getModulesByFile(absPath);
            if (mods) {
              mods.forEach((m) => viteServer!.moduleGraph.invalidateModule(m));
            }
          }
          seenMtimes.set(absPath, mtime);
        } catch {
          // ignore non-file virtual URLs
        }
      }
      next();
    });

    app.use(viteServer.middlewares);
  } else {
    // For hashed assets in /assets, cache for 1 year. For other files, no-cache.
    app.use(express.static(distPath, {
      setHeaders: (res, filePath) => {
        if (filePath.includes('/assets/') || filePath.includes('\\assets\\')) {
          res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
        } else if (filePath.endsWith('.html') || filePath.endsWith('sw.js') || filePath.endsWith('manifest.webmanifest')) {
          res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
          res.setHeader('Pragma', 'no-cache');
          res.setHeader('Expires', '0');
        }
      }
    }));

    const cachedDistIndexHtml = fs.existsSync(distIndexPath)
      ? fs.readFileSync(distIndexPath, 'utf-8')
      : null;

    app.get('*', (req, res) => {
      res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
      res.setHeader('Pragma', 'no-cache');
      res.setHeader('Expires', '0');

      if (cachedDistIndexHtml) {
        const html = injectPublicationMeta(cachedDistIndexHtml, req.path);
        res.status(200).type('html').send(html);
        return;
      }

      res.sendFile(distIndexPath);
    });
  }

  const shutdown = async () => {
    httpServer.close();
    if (viteServer) {
      await viteServer.close();
    }
    process.exit(0);
  };

  process.once("SIGTERM", shutdown);
  process.once("SIGINT", shutdown);

  httpServer.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();

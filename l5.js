const { Client, LocalAuth, MessageMedia } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');
const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

// ==================== CAMPAIGN CONFIGURATION ====================
const MONGO_URI = 'mongodb://127.0.0.1:27017/map_contact_data';
const SOURCE_COLLECTION = 'Bahraich';
const AUTH_CLIENT_ID = 'campaign-sender';

const CAMPAIGN_CONFIG = {
    campaignName: 'Bahraich_Promo_Nov17_2026',

    // 1 message ya multiple messages (ek-ek karke bheje jayenge)
    // Placeholders: {name}, {address}, {district}, {category}
    messageTemplates: [
`🛠️ *नमस्ते {name} जी!* 🙏

{district} में आपके {category} बिज़नेस ({address}) को नए ठेकेदारों और ग्राहकों से जोड़ने का स्मार्ट तरीका।

━━━━━━━━━━━━━━━━━━
🏗️ *बिज़नेस को बनाएं हाई-टेक:*
━━━━━━━━━━━━━━━━━━
🛒 *ऑनलाइन खरीदें और बेचें:* हार्डवेयर, बिल्डिंग मटेरियल और टूल्स लिस्ट करें 👉 https://uprcart.com
💻 *सॉफ्टवेयर और ऐप:* स्टॉक, GST बिलिंग, वेबसाइट, मोबाइल ऐप, डेस्कटॉप ऐप और *AI बॉट* बनवाएं 👉 https://upkart.cloud
📣 *ब्रांड विज्ञापन:* पूरे जिले में अपने स्टोर और रेट्स का प्रचार करें 👉 mail.uprcart.com

> ✅ _हिसाब-किताब आसान करें और नए ऑर्डर्स पाएं।_

📩 *जानकारी के लिए* 'YES' *रिप्लाई करें।* 🙏`,

`📦 *नमस्ते {name} जी!*

क्या आप {district} में अपने {category} स्टोर की बिक्री और लोकल पहचान बढ़ाना चाहते हैं?

🔹 *खरीद-बिक्री:* सीधे ऑनलाइन ऑर्डर और सप्लाई के लिए 👉 https://uprcart.com
🔹 *डिजिटल सिस्टम:* बिलिंग, इन्वेंट्री, वेबसाइट, ऐप और *AI एजेंट* के लिए 👉 https://upkart.cloud
🔹 *प्रचार:* लोकल से नेशनल लेवल तक ब्रांड प्रमोशन के लिए 👉 mail.uprcart.com

📍 *एरिया:* {address}, {district}
📲 *डेमो या रेट्स के लिए 'DEMO' लिखकर भेजें।*`,

`⚡ *नमस्ते {name} जी!* 🙏

अब {district} के {category} बिज़नेस के लिए एक ही जगह पूरा डिजिटल समाधान:

1️⃣ *ऑनलाइन मार्केटप्लेस:* अपने प्रोडक्ट्स ऑनलाइन बेचें और खरीदें 👉 https://uprcart.com
2️⃣ *कस्टम सॉफ्टवेयर व AI:* GST बिलिंग, वेबसाइट, मोबाइल/डेस्कटॉप ऐप और *AI बॉट* 👉 https://upkart.cloud
3️⃣ *विज्ञापन प्लेटफॉर्म:* कम खर्च में ज़्यादा ग्राहकों तक पहुंचें 👉 mail.uprcart.com

> 💡 _समय बचाएं, मैनुअल गलतियां घटाएं और ग्रोथ तेज करें।_

💬 *बात करने के लिए 'YES' रिप्लाई करें।*`,

`🚀 *नमस्ते {name} जी!*

{district} ({address}) में अपने {category} बिज़नेस को आगे बढ़ाने के लिए तैयार हैं?

🛒 *व्यापार और सप्लाई:* https://uprcart.com
💻 *वेबसाइट, ऐप, बिलिंग और AI:* https://upkart.cloud
📣 *विज्ञापन और लीड्स:* mail.uprcart.com

✅ तेज बिलिंग व स्टॉक कंट्रोल
✅ स्मार्ट *AI बॉट* व ग्राहक जुड़ाव
✅ जिले और बाहर तक ब्रांड पहुंच

📩 *पूरी डिटेल के लिए 'INFO' रिप्लाई करें।* 🙏`,

`🤝 *नमस्ते {name} जी!* 🙏

{district} में आपके {category} प्रतिष्ठान के लिए खास बिज़नेस अपडेट:

- *खरीदें व बेचें:* https://uprcart.com
- *सॉफ्टवेयर, ऐप, वेबसाइट व AI बॉट:* https://upkart.cloud
- *ब्रांड विज्ञापन:* mail.uprcart.com

> 🎯 _लोकल ग्राहकों से लेकर बड़े ऑर्डर्स तक—हर कदम पर डिजिटल सपोर्ट।_

📲 *संपर्क के लिए 'YES' लिखें।*`
    ],

    // 0 files ([]), 1 file (['./a.pdf']), ya multiple files (['./a.pdf', './b.mp4'])
    filePaths: [
        'C:\\Users\\rahul\\Downloads\\gemini_generated_video_02755082.mp4',
        'C:\\Users\\rahul\\Downloads\\Gemini_Generated_Image_laidf0laidf0laid.png',
        'C:\\Users\\rahul\\Downloads\\gemini_generated_video_02755082.mp4',
        'C:\\Users\\rahul\\Downloads\\gemini_generated_video_02755082.mp4',
        'C:\\Users\\rahul\\Downloads\\gemini_generated_video_02755082.mp4'
    ],

    // 'separate_after_text' -> pehle messages ek-ek karke, phir files ek-ek karke
    // 'with_first_message'  -> pehle message ke saath pehli file caption me, baaki items sequential
    mediaSendMode: 'separate_after_text',

    // Single WhatsApp tab enforcement
    singleWhatsAppTabOnly: true,

    // Force-stop recovery settings
    cleanupStaleLocksOnStart: true,
    killOrphanSessionBrowserOnStart: true,
    maxInitRetries: 5,

    // Headless activation & QR settings
    headlessMode: false,            // Headless mode me QR scan karke active karega
    printSmallQr: true,            // Terminal fit ke liye small QR

    // End-of-campaign failed retry & cleanup settings
    endRetryAttempts: 2,           // Sab numbers ke baad failed items ko max 2 baar retry karega
    clearSentChatsOnFinish: true,  // Sirf apni side se ("Delete for me") messages aur chat remove karega
    logoutOnFinish: true,          // Session logout karega
    logoutOnlyWhenCompleted: false,// true karne par sirf jab sabhi data complete ho tab logout karega
    forceKillBrowserProcess: true, // Browser aur child processes ko forcefully cleanly band karega

    // Extra campaign options
    shuffleTemplates: false,
    mediaSendTimeoutMs: 90000,
    categoryFilter: '',

    // Memory-safe chunking for large collections (lakho records ke liye)
    chunkSize: 200,

    // Anti-Ban & Rate Limits
    dailyLimit: 50,
    minDelayMs: 1000,
    maxDelayMs: 2000,
    stepDelayMs: 1500,
    mediaStepDelayMs: 2500,
    batchSize: 15,
    batchBreakMs: 3000,
    initialSendAttemptsPerItem: 1,

    // Network / Disconnection recovery settings
    reconnectCheckIntervalMs: 5000,
    maxReconnectWaitMs: 0,

    // Custom shutdown wait time (seconds): null -> default 5s, 0 -> immediate close
    shutdownWaitSec: null
};

// ==================== MONGOOSE SCHEMAS ====================
const contactSchema = new mongoose.Schema({
    Name: String,
    Phone: String,
    Address: String,
    District: String,
    Category: String
}, { strict: false });

const campaignSchema = new mongoose.Schema({
    campaignName: { type: String, required: true, unique: true },
    sourceCollection: String,
    mode: { type: String, enum: ['text', 'file', 'both'] },
    messageTemplates: [String],
    fileNames: [String],
    categoryFilter: String,
    lastProcessedContactId: { type: mongoose.Schema.Types.ObjectId, default: null },
    status: { type: String, enum: ['running', 'completed', 'stopped'], default: 'running' },
    stats: {
        contactsSent: { type: Number, default: 0 },
        itemsSent: { type: Number, default: 0 },
        notOnWhatsApp: { type: Number, default: 0 },
        failed: { type: Number, default: 0 },
        lastUpdatedAt: { type: Date, default: Date.now }
    },
    startedAt: { type: Date, default: Date.now },
    completedAt: Date
});

const messageLogSchema = new mongoose.Schema({
    campaignId: { type: mongoose.Schema.Types.ObjectId, ref: 'Campaign', index: true },
    campaignName: { type: String, index: true },
    contactId: { type: mongoose.Schema.Types.ObjectId, index: true },
    name: String,
    phone: { type: String, index: true },
    chatId: { type: String, index: true },
    address: String,
    category: String,

    itemType: { type: String, enum: ['text', 'file'], default: 'text' },
    itemIndex: { type: Number, default: 0 },
    mode: { type: String, enum: ['text', 'file', 'both'] },
    messageSent: { type: String, default: '' },
    fileSent: { type: String, default: '' },

    whatsappMessageId: { type: String, index: true, sparse: true },
    status: {
        type: String,
        enum: ['pending', 'sent', 'delivered', 'read', 'not_on_whatsapp', 'failed'],
        default: 'pending',
        index: true
    },
    ackCode: { type: Number, default: 0 },
    attempts: { type: Number, default: 0 },
    endRetryCount: { type: Number, default: 0 },
    error: { type: String, default: '' },
    sentAt: Date,
    updatedAt: { type: Date, default: Date.now }
});

// Ek campaign me ek phone + itemType + itemIndex ka unique record (duplicate send prevention)
messageLogSchema.index(
    { campaignId: 1, phone: 1, itemType: 1, itemIndex: 1 },
    { unique: true }
);

const ContactModel = mongoose.model('Contact', contactSchema, SOURCE_COLLECTION);
const CampaignModel = mongoose.model('Campaign', campaignSchema, 'whatsapp_campaigns');
const MessageLogModel = mongoose.model('MessageLog', messageLogSchema, 'whatsapp_message_logs');

// ==================== HELPERS & NETWORK RESILIENCE ====================
let isShuttingDown = false;
let isClientReady = false;
let clientInitializing = false;
let indexesMigrated = false;
let qrCount = 0;
let tabGuardAttached = false;
let tabGuardInterval = null;

function sleep(ms) {
    return new Promise((res) => {
        if (isShuttingDown || ms <= 0) return res();
        const step = 250;
        let elapsed = 0;
        const timer = setInterval(() => {
            elapsed += step;
            if (isShuttingDown || elapsed >= ms) {
                clearInterval(timer);
                res();
            }
        }, step);
    });
}

const randomDelay = (min, max) => sleep(Math.floor(Math.random() * (max - min + 1)) + min);

function getTodayStart() {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
}

function shuffleArray(arr) {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
}

function withTimeout(promise, ms, label = 'Operation') {
    if (!ms || ms <= 0) return promise;
    return new Promise((resolve, reject) => {
        const timer = setTimeout(() => {
            reject(new Error(`${label} timed out after ${ms}ms`));
        }, ms);
        promise.then(
            (val) => {
                clearTimeout(timer);
                resolve(val);
            },
            (err) => {
                clearTimeout(timer);
                reject(err);
            }
        );
    });
}

function isNetworkOrTransientError(err) {
    const msg = (err && err.message ? err.message : String(err)).toLowerCase();
    const transientPatterns = [
        'net::err_',
        'network',
        'offline',
        'timeout',
        'timed out',
        'execution context was destroyed',
        'target closed',
        'session closed',
        'protocol error',
        'detached frame',
        'enotfound',
        'econnreset',
        'econnrefused',
        'ehostunreach',
        'socket hang up',
        'client is not ready',
        'not connected'
    ];
    return transientPatterns.some((p) => msg.includes(p));
}

function isSessionLockOrProfileError(err) {
    const msg = (err && err.message ? err.message : String(err)).toLowerCase();
    const lockPatterns = [
        'already running',
        'profile appears to be in use',
        'singletonlock',
        'process singleton',
        'user data directory',
        'failed to launch',
        'browser is already running'
    ];
    return lockPatterns.some((p) => msg.includes(p));
}

function isNotOnWhatsAppError(err) {
    const msg = (err && err.message ? err.message : String(err)).toLowerCase();
    return (
        msg.includes('not registered') ||
        msg.includes('no lid') ||
        msg.includes('invalid wid') ||
        msg.includes('not a whatsapp user') ||
        msg.includes('phone number is not registered')
    );
}

function formatIndianNumber(rawPhone) {
    if (!rawPhone) return null;
    let digits = String(rawPhone).replace(/\D/g, '');
    if (digits.length === 10) digits = '91' + digits;
    else if (digits.length === 11 && digits.startsWith('0')) digits = '91' + digits.slice(1);
    return (digits.length === 12 && digits.startsWith('91')) ? `${digits}@c.us` : null;
}

function renderTemplate(template, contact) {
    if (!template) return '';
    return template
        .replace(/\{name\}/gi, (contact.Name && contact.Name !== 'N/A') ? contact.Name : 'Sir/Madam')
        .replace(/\{address\}/gi, (contact.Address && contact.Address !== 'N/A') ? contact.Address : '')
        .replace(/\{district\}/gi, contact.District || '')
        .replace(/\{category\}/gi, contact.Category || 'Business');
}

// ==================== FORCE-STOP RECOVERY: ORPHAN BROWSER & LOCK CLEANUP ====================
function removeStaleLockFiles(dirPath) {
    if (!dirPath || !fs.existsSync(dirPath)) return;
    const lockNames = new Set(['SingletonLock', 'SingletonCookie', 'SingletonSocket', 'DevToolsActivePort']);
    const stack = [dirPath];

    while (stack.length > 0) {
        const current = stack.pop();
        let entries = [];
        try {
            entries = fs.readdirSync(current, { withFileTypes: true });
        } catch (_) {
            continue;
        }

        for (const entry of entries) {
            const fullPath = path.join(current, entry.name);
            if (lockNames.has(entry.name)) {
                try {
                    fs.unlinkSync(fullPath);
                    console.log(`🔓 Stale lock removed: ${fullPath}`);
                } catch (_) {}
            } else if (entry.isDirectory()) {
                stack.push(fullPath);
            }
        }
    }
}

function killOrphanSessionProcesses(sessionMarker) {
    if (!sessionMarker) return;
    try {
        if (process.platform === 'win32') {
            const cmd = `powershell -NoProfile -Command "Get-CimInstance Win32_Process | Where-Object { ($_.Name -match 'chrome|chromium|msedge') -and ($_.CommandLine -like '*${sessionMarker}*') } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }"`;
            execSync(cmd, { stdio: 'ignore' });
        } else {
            execSync(`pkill -9 -f "${sessionMarker}" || true`, { stdio: 'ignore' });
        }
    } catch (_) {}
}

async function prepareCleanSessionBeforeInit() {
    const sessionMarker = `session-${AUTH_CLIENT_ID}`;
    const authRoot = path.join(process.cwd(), '.wwebjs_auth', sessionMarker);

    if (CAMPAIGN_CONFIG.killOrphanSessionBrowserOnStart) {
        killOrphanSessionProcesses(sessionMarker);
        await sleep(500);
    }

    if (CAMPAIGN_CONFIG.cleanupStaleLocksOnStart) {
        removeStaleLockFiles(authRoot);
        removeStaleLockFiles(path.join(process.cwd(), '.wwebjs_cache'));
    }
}

// ==================== SINGLE WHATSAPP TAB ENFORCER ====================
async function closeExtraTabsExceptWhatsApp() {
    if (!CAMPAIGN_CONFIG.singleWhatsAppTabOnly || isShuttingDown) return;
    try {
        const browser = client.pupBrowser;
        if (!browser || !browser.isConnected()) return;

        const pages = await browser.pages();
        const mainPage = client.pupPage || pages.find((p) => {
            try {
                return (p.url() || '').includes('web.whatsapp.com');
            } catch (_) {
                return false;
            }
        }) || pages[0];

        for (const pg of pages) {
            if (!pg || pg === mainPage || pg.isClosed()) continue;
            let url = '';
            try {
                url = pg.url() || '';
            } catch (_) {}
            if (url.includes('web.whatsapp.com') && mainPage && mainPage.isClosed()) {
                continue;
            }
            try {
                await pg.close({ runBeforeUnload: false });
                console.log(`🚫 Extra tab forcefully closed: ${url || 'new/blank tab'}`);
            } catch (_) {}
        }
    } catch (_) {}
}

function attachSingleTabGuard() {
    if (!CAMPAIGN_CONFIG.singleWhatsAppTabOnly || tabGuardAttached) return;
    const browser = client.pupBrowser;
    if (!browser) return;

    tabGuardAttached = true;

    browser.on('targetcreated', async (target) => {
        if (isShuttingDown) return;
        try {
            if (target.type() === 'page') {
                const newPage = await target.page();
                if (!newPage || newPage.isClosed()) return;
                if (client.pupPage && newPage === client.pupPage) return;

                await sleep(150);
                if (client.pupPage && newPage === client.pupPage) return;

                let url = '';
                try {
                    url = newPage.url() || '';
                } catch (_) {}

                if (!url.includes('web.whatsapp.com') || (client.pupPage && !client.pupPage.isClosed())) {
                    await newPage.close({ runBeforeUnload: false }).catch(() => {});
                    console.log(`🚫 New extra tab blocked & closed: ${url || 'about:blank'}`);
                }
            }
        } catch (_) {}
    });

    if (!tabGuardInterval) {
        tabGuardInterval = setInterval(() => {
            if (!isShuttingDown) {
                closeExtraTabsExceptWhatsApp().catch(() => {});
            }
        }, 2000);
    }

    closeExtraTabsExceptWhatsApp().catch(() => {});
}

async function ensureMessageLogIndexes() {
    if (indexesMigrated || mongoose.connection.readyState !== 1) return;
    try {
        const indexes = await MessageLogModel.collection.indexes();
        const staleIndex = indexes.find((idx) => idx.name === 'campaignId_1_phone_1');
        if (staleIndex) {
            await MessageLogModel.collection.dropIndex('campaignId_1_phone_1');
            console.log('🧹 Purana unique index "campaignId_1_phone_1" drop kar diya gaya.');
        }
        await MessageLogModel.syncIndexes();
        indexesMigrated = true;
    } catch (idxErr) {
        console.warn('⚠️ Index sync warning:', idxErr.message);
    }
}

async function ensureMongoConnection() {
    if (mongoose.connection.readyState === 1) {
        await ensureMessageLogIndexes();
        return;
    }
    while (!isShuttingDown) {
        try {
            await mongoose.connect(MONGO_URI, { serverSelectionTimeoutMS: 5000 });
            console.log('✅ MongoDB connected / reconnected.');
            await ensureMessageLogIndexes();
            return;
        } catch (err) {
            console.log(`🌐 MongoDB unreachable (${err.message}). ${CAMPAIGN_CONFIG.reconnectCheckIntervalMs / 1000}s me dobara try karenge...`);
            await sleep(CAMPAIGN_CONFIG.reconnectCheckIntervalMs);
        }
    }
}

async function syncCampaignStats(campaignId) {
    if (!campaignId || mongoose.connection.readyState !== 1) return;
    try {
        const [sentPhones, notOnWaPhones, failedPhones, sentItemsCount] = await Promise.all([
            MessageLogModel.distinct('phone', {
                campaignId,
                status: { $in: ['sent', 'delivered', 'read'] }
            }),
            MessageLogModel.distinct('phone', {
                campaignId,
                status: 'not_on_whatsapp'
            }),
            MessageLogModel.distinct('phone', {
                campaignId,
                status: 'failed'
            }),
            MessageLogModel.countDocuments({
                campaignId,
                status: { $in: ['sent', 'delivered', 'read'] }
            })
        ]);

        await CampaignModel.updateOne(
            { _id: campaignId },
            {
                $set: {
                    'stats.contactsSent': sentPhones.length,
                    'stats.itemsSent': sentItemsCount,
                    'stats.notOnWhatsApp': notOnWaPhones.length,
                    'stats.failed': failedPhones.length,
                    'stats.lastUpdatedAt': new Date()
                }
            }
        );
    } catch (_) {}
}

async function waitForWhatsAppReady() {
    const startTime = Date.now();
    let lastNotice = 0;

    while (!isShuttingDown) {
        if (isClientReady && client.pupPage && !client.pupPage.isClosed()) {
            try {
                const state = await client.getState();
                if (state === 'CONNECTED') return true;
            } catch (_) {}
        }

        const now = Date.now();
        if (now - lastNotice >= 10000) {
            console.log('📡 Internet / WhatsApp Web connection ka intezar hai... script rukegi nahi.');
            lastNotice = now;
        }

        if (!clientInitializing && !isClientReady) {
            startClient().catch(() => {});
        }

        if (
            CAMPAIGN_CONFIG.maxReconnectWaitMs > 0 &&
            Date.now() - startTime > CAMPAIGN_CONFIG.maxReconnectWaitMs
        ) {
            throw new Error('Max reconnect wait time exceeded');
        }

        await sleep(CAMPAIGN_CONFIG.reconnectCheckIntervalMs);
    }
    return false;
}

// ==================== WHATSAPP CLIENT (HEADLESS QR ACTIVATION) ====================
const client = new Client({
    authStrategy: new LocalAuth({ clientId: AUTH_CLIENT_ID }),
    authTimeoutMs: 60000,
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
    puppeteer: {
        headless: Boolean(CAMPAIGN_CONFIG.headlessMode),
        timeout: 60000,
        args: [
            '--no-sandbox',
            '--disable-setuid-sandbox',
            '--disable-dev-shm-usage',
            '--disable-gpu',
            '--disable-extensions',
            '--disable-popup-blocking',
            '--no-first-run'
        ]
    }
});

client.on('qr', (qr) => {
    qrCount++;
    attachSingleTabGuard();
    console.log(`\n📱 [Headless=${CAMPAIGN_CONFIG.headlessMode}] Latest WhatsApp QR Code #${qrCount} — Phone se scan karein (purana QR expire ho jata hai):\n`);
    qrcode.generate(qr, { small: Boolean(CAMPAIGN_CONFIG.printSmallQr) });
    console.log('\n');
});

client.on('authenticated', () => {
    attachSingleTabGuard();
    console.log('🔐 WhatsApp Authenticated!');
});

client.on('auth_failure', (msg) => {
    isClientReady = false;
    console.error('❌ WhatsApp Auth Failed:', msg);
});

client.on('disconnected', (reason) => {
    isClientReady = false;
    console.log(`⚠️ WhatsApp Disconnected (${reason}). Reconnect hone par aage badhenge...`);
});

client.on('message_ack', async (msg, ack) => {
    try {
        const msgId = msg.id._serialized;
        let newStatus = null;
        if (ack === 1) newStatus = 'sent';
        else if (ack === 2) newStatus = 'delivered';
        else if (ack === 3) newStatus = 'read';

        if (newStatus && mongoose.connection.readyState === 1) {
            const res = await MessageLogModel.updateOne(
                { whatsappMessageId: msgId },
                { $set: { status: newStatus, ackCode: ack, updatedAt: new Date() } }
            );
            if (res.modifiedCount > 0) {
                console.log(`🔔 [STATUS UPDATE] Msg ${msgId.slice(-8)} -> ${newStatus.toUpperCase()}`);
            }
        }
    } catch (err) {
        console.error('⚠️ ACK update error:', err.message);
    }
});

let campaignStarted = false;
client.on('ready', async () => {
    isClientReady = true;
    attachSingleTabGuard();
    console.log('✅ WhatsApp Client Ready!');
    if (!campaignStarted) {
        campaignStarted = true;
        await runCampaign();
    }
});

// ==================== PAYLOAD & MEDIA PREPARATION ====================
function loadMediaList(filePaths) {
    const list = Array.isArray(filePaths) ? filePaths.filter((p) => p && String(p).trim()) : [];
    const loaded = [];
    for (const filePath of list) {
        if (!fs.existsSync(filePath)) {
            console.log(`⚠️ File nahi mili (${filePath}) — skip kar rahe hain.`);
            continue;
        }
        const stat = fs.statSync(filePath);
        if (!stat.isFile() || stat.size === 0) {
            console.log(`⚠️ Invalid ya empty file (${filePath}) — skip kar rahe hain.`);
            continue;
        }
        loaded.push({
            filePath,
            fileName: path.basename(filePath),
            media: MessageMedia.fromFilePath(filePath)
        });
    }
    return loaded;
}

function buildDeliveryPlan(contact, templates, loadedMedia, hasText, hasFiles) {
    const plan = [];
    const orderedTemplates = CAMPAIGN_CONFIG.shuffleTemplates ? shuffleArray(templates) : templates;

    if (hasText && hasFiles && CAMPAIGN_CONFIG.mediaSendMode === 'with_first_message') {
        orderedTemplates.forEach((tpl, idx) => {
            const rendered = renderTemplate(tpl, contact);
            if (idx === 0) {
                const firstMedia = loadedMedia[0];
                plan.push({
                    itemType: 'file',
                    itemIndex: 0,
                    mediaItem: firstMedia,
                    caption: rendered,
                    messageSent: rendered,
                    fileSent: firstMedia.fileName
                });
            } else {
                plan.push({
                    itemType: 'text',
                    itemIndex: idx,
                    text: rendered,
                    messageSent: rendered,
                    fileSent: ''
                });
            }
        });
        for (let i = 1; i < loadedMedia.length; i++) {
            plan.push({
                itemType: 'file',
                itemIndex: i,
                mediaItem: loadedMedia[i],
                caption: '',
                messageSent: '',
                fileSent: loadedMedia[i].fileName
            });
        }
        return plan;
    }

    if (hasText) {
        orderedTemplates.forEach((tpl, idx) => {
            const rendered = renderTemplate(tpl, contact);
            plan.push({
                itemType: 'text',
                itemIndex: idx,
                text: rendered,
                messageSent: rendered,
                fileSent: ''
            });
        });
    }

    if (hasFiles) {
        loadedMedia.forEach((mItem, idx) => {
            plan.push({
                itemType: 'file',
                itemIndex: idx,
                mediaItem: mItem,
                caption: '',
                messageSent: '',
                fileSent: mItem.fileName
            });
        });
    }

    return plan;
}

async function sendSinglePlanItem(chatId, item) {
    await waitForWhatsAppReady();
    if (item.itemType === 'text') {
        return await withTimeout(
            client.sendMessage(chatId, item.text),
            30000,
            'Text send'
        );
    }
    if (item.caption) {
        return await withTimeout(
            client.sendMessage(chatId, item.mediaItem.media, { caption: item.caption }),
            CAMPAIGN_CONFIG.mediaSendTimeoutMs,
            `Media (${item.fileSent}) send`
        );
    }
    return await withTimeout(
        client.sendMessage(chatId, item.mediaItem.media),
        CAMPAIGN_CONFIG.mediaSendTimeoutMs,
        `Media (${item.fileSent}) send`
    );
}

// ==================== END-OF-CAMPAIGN RETRY FAILED ITEMS (MAX 2 TIMES) ====================
async function retryFailedItemsAtEnd(campaign, loadedMedia, touchedChatIds) {
    const maxRetries = Math.max(0, Number(CAMPAIGN_CONFIG.endRetryAttempts) || 0);
    if (maxRetries <= 0 || isShuttingDown) return { recoveredItems: 0 };

    const mediaByName = new Map(loadedMedia.map((m) => [m.fileName, m]));
    let recoveredItems = 0;

    for (let round = 1; round <= maxRetries; round++) {
        if (isShuttingDown) break;
        await ensureMongoConnection();

        const failedLogs = await MessageLogModel.find({
            campaignId: campaign._id,
            status: 'failed',
            error: { $ne: 'Invalid Indian phone format' },
            endRetryCount: { $lt: maxRetries }
        }).lean();

        if (!failedLogs.length) {
            console.log(`🔁 End Retry Round ${round}/${maxRetries}: Koi retryable failed SMS nahi mila.`);
            break;
        }

        console.log(`\n🔁 End Retry Round ${round}/${maxRetries}: ${failedLogs.length} failed items retry kar rahe hain...`);

        for (const logItem of failedLogs) {
            if (isShuttingDown) break;
            const chatId = logItem.chatId || formatIndianNumber(logItem.phone);
            if (!chatId) continue;

            const nextRetryCount = (logItem.endRetryCount || 0) + 1;

            try {
                let itemPayload = null;
                if (logItem.itemType === 'text') {
                    if (!logItem.messageSent) continue;
                    itemPayload = {
                        itemType: 'text',
                        text: logItem.messageSent,
                        fileSent: ''
                    };
                } else {
                    const mItem = mediaByName.get(logItem.fileSent);
                    if (!mItem) continue;
                    itemPayload = {
                        itemType: 'file',
                        mediaItem: mItem,
                        caption: logItem.messageSent || '',
                        fileSent: mItem.fileName
                    };
                }

                const sentMsg = await sendSinglePlanItem(chatId, itemPayload);
                await MessageLogModel.updateOne(
                    { _id: logItem._id },
                    {
                        $set: {
                            chatId,
                            whatsappMessageId: sentMsg && sentMsg.id ? sentMsg.id._serialized : '',
                            status: 'sent',
                            ackCode: 1,
                            endRetryCount: nextRetryCount,
                            error: '',
                            sentAt: new Date(),
                            updatedAt: new Date()
                        }
                    }
                );
                recoveredItems++;
                touchedChatIds.add(chatId);
                console.log(`✅ [END RETRY #${round}] Sent -> ${logItem.name || 'N/A'} (${logItem.phone})`);
                await randomDelay(CAMPAIGN_CONFIG.minDelayMs, CAMPAIGN_CONFIG.maxDelayMs);
            } catch (retryErr) {
                const isFinalSkip = nextRetryCount >= maxRetries;
                await MessageLogModel.updateOne(
                    { _id: logItem._id },
                    {
                        $set: {
                            status: 'failed',
                            endRetryCount: nextRetryCount,
                            error: retryErr.message,
                            updatedAt: new Date()
                        }
                    }
                );
                if (isFinalSkip) {
                    console.log(`⏭️ [SKIPPED AFTER ${maxRetries} RETRIES] ${logItem.phone} (${logItem.itemType} #${logItem.itemIndex + 1}) -> ${retryErr.message}`);
                } else {
                    console.log(`⚠️ [RETRY ${round}/${maxRetries} FAILED] ${logItem.phone} -> ${retryErr.message}`);
                }
            }
        }
    }

    return { recoveredItems };
}

// ==================== CLEAR CHATS ("DELETE FOR ME" ONLY) & LOGOUT CLEANUP ====================
async function clearSentChats(touchedChatIds) {
    if (!CAMPAIGN_CONFIG.clearSentChatsOnFinish || !touchedChatIds.size) return;

    console.log(`\n🧹 ${touchedChatIds.size} chats par sirf apni side ("Delete for me") se messages aur chat remove kar rahe hain...`);
    for (const chatId of touchedChatIds) {
        if (isShuttingDown) break;
        try {
            await waitForWhatsAppReady();
            const chat = await withTimeout(client.getChatById(chatId), 15000, `Get chat ${chatId}`);
            let removed = false;

            if (chat) {
                if (typeof chat.clearMessages === 'function') {
                    await withTimeout(chat.clearMessages(), 15000, `Clear messages ${chatId}`).catch(() => {});
                }
                if (typeof chat.delete === 'function') {
                    removed = Boolean(await withTimeout(chat.delete(), 15000, `Delete chat for me ${chatId}`).catch(() => false));
                }
            }

            if (!removed && client.pupPage && !client.pupPage.isClosed()) {
                removed = await withTimeout(
                    client.pupPage.evaluate(async (wid) => {
                        const chatObj = window.Store && window.Store.Chat ? window.Store.Chat.get(wid) : null;
                        if (!chatObj) return false;
                        if (window.Store.Cmd && typeof window.Store.Cmd.sendDeleteChat === 'function') {
                            await window.Store.Cmd.sendDeleteChat(chatObj, true);
                            return true;
                        }
                        if (window.Store.Chat && typeof window.Store.Chat.remove === 'function') {
                            window.Store.Chat.remove(chatObj);
                            return true;
                        }
                        return false;
                    }, chatId),
                    15000,
                    `Store delete chat ${chatId}`
                ).catch(() => false);
            }

            if (!removed && chat && typeof chat.archive === 'function') {
                await withTimeout(chat.archive(), 15000, `Archive chat ${chatId}`).catch(() => {});
            }

            console.log(`🗑️ Chat & messages removed from your account (Delete for me): ${chatId}`);
        } catch (err) {
            console.log(`⚠️ Chat cleanup skip (${chatId}): ${err.message}`);
        }
        await sleep(600);
    }
}

async function logoutWhatsAppSession(exhaustedAllChunks) {
    if (!CAMPAIGN_CONFIG.logoutOnFinish) return;
    if (CAMPAIGN_CONFIG.logoutOnlyWhenCompleted && !exhaustedAllChunks) {
        console.log('ℹ️ Campaign abhi baki contacts ke liye resume ho sakta hai, isliye session logout skip kiya gaya.');
        return;
    }

    try {
        console.log('\n🚪 Safety ke liye WhatsApp session logout kar rahe hain...');
        if (client.pupPage && !client.pupPage.isClosed()) {
            await withTimeout(client.logout(), 15000, 'WhatsApp logout');
            console.log('✅ WhatsApp session logged out safely.');
        }
    } catch (err) {
        console.log(`⚠️ Session logout warning: ${err.message}`);
    } finally {
        isClientReady = false;
    }
}

// ==================== MAIN CAMPAIGN ENGINE ====================
async function runCampaign() {
    let sentContactsCount = 0;
    let totalSentItemsCount = 0;
    let totalNotOnWaCount = 0;
    let totalFailedCount = 0;
    let campaign = null;
    const touchedChatIds = new Set();
    let exhaustedAllChunks = false;

    try {
        await ensureMongoConnection();

        const templates = Array.isArray(CAMPAIGN_CONFIG.messageTemplates)
            ? CAMPAIGN_CONFIG.messageTemplates.map((t) => String(t || '').trim()).filter(Boolean)
            : [];
        const hasText = templates.length > 0;
        const loadedMedia = loadMediaList(CAMPAIGN_CONFIG.filePaths);
        const hasFiles = loadedMedia.length > 0;

        if (!hasText && !hasFiles) {
            throw new Error('Kam se kam ek valid messageTemplate ya ek valid filePath zaroori hai.');
        }

        let effectiveMode = 'text';
        if (hasText && hasFiles) effectiveMode = 'both';
        else if (hasFiles) effectiveMode = 'file';

        console.log(
            `🎯 Active Mode: ${effectiveMode.toUpperCase()} | Messages: ${templates.length} | Files: ${loadedMedia.length}`
        );

        campaign = await CampaignModel.findOne({ campaignName: CAMPAIGN_CONFIG.campaignName });
        if (!campaign) {
            campaign = await CampaignModel.create({
                campaignName: CAMPAIGN_CONFIG.campaignName,
                sourceCollection: SOURCE_COLLECTION,
                mode: effectiveMode,
                messageTemplates: templates,
                fileNames: loadedMedia.map((m) => m.fileName),
                categoryFilter: CAMPAIGN_CONFIG.categoryFilter,
                status: 'running'
            });
            console.log(`🚀 Naya Campaign create hua: "${campaign.campaignName}"`);
        } else {
            await CampaignModel.updateOne(
                { _id: campaign._id },
                { $set: { status: 'running', completedAt: null } }
            );
            console.log(
                `🔄 Purana Campaign resume ho raha hai: "${campaign.campaignName}" (Last ID: ${campaign.lastProcessedContactId || 'Start'})`
            );
        }

        const previouslySentLogs = await MessageLogModel.find({
            campaignId: campaign._id,
            status: { $in: ['sent', 'delivered', 'read'] },
            chatId: { $exists: true, $ne: '' }
        }).select('chatId').lean();
        previouslySentLogs.forEach((l) => touchedChatIds.add(l.chatId));

        const completedPhones = await MessageLogModel.distinct('phone', {
            campaignId: campaign._id,
            status: { $in: ['sent', 'delivered', 'read', 'not_on_whatsapp'] }
        });
        const completedPhoneSet = new Set(completedPhones.map((p) => String(p)));

        const completedChatIds = await MessageLogModel.distinct('chatId', {
            campaignId: campaign._id,
            status: { $in: ['sent', 'delivered', 'read', 'not_on_whatsapp'] },
            chatId: { $exists: true, $ne: '' }
        });
        const completedChatIdSet = new Set(completedChatIds.map((c) => String(c)));

        const sentTodayPhones = await MessageLogModel.distinct('phone', {
            campaignId: campaign._id,
            status: { $in: ['sent', 'delivered', 'read'] },
            sentAt: { $gte: getTodayStart() }
        });
        let todaySentContacts = sentTodayPhones.length;

        const baseQuery = {
            Phone: { $exists: true, $ne: '' }
        };
        if (CAMPAIGN_CONFIG.categoryFilter) {
            baseQuery.Category = { $regex: CAMPAIGN_CONFIG.categoryFilter, $options: 'i' };
        }

        const totalMatchingContacts = await ContactModel.countDocuments(baseQuery);
        const chunkSize = Math.max(10, Number(CAMPAIGN_CONFIG.chunkSize) || 200);
        const dailyLimit = Number(CAMPAIGN_CONFIG.dailyLimit) || 0;
        let cursorId = campaign.lastProcessedContactId || null;

        console.log(
            `📊 Total Matching Contacts: ${totalMatchingContacts} | Already Completed: ${completedPhoneSet.size} | Sent Today: ${todaySentContacts}${dailyLimit > 0 ? '/' + dailyLimit : ''}`
        );

        while (!isShuttingDown) {
            if (dailyLimit > 0 && todaySentContacts >= dailyLimit) {
                console.log(`🛑 Daily limit (${dailyLimit} contacts/day) reach ho gayi.`);
                break;
            }

            await ensureMongoConnection();

            const chunkQuery = { ...baseQuery };
            if (cursorId) {
                chunkQuery._id = { $gt: cursorId };
            }

            const chunk = await ContactModel.find(chunkQuery)
                .sort({ _id: 1 })
                .limit(chunkSize)
                .lean();

            if (!chunk.length) {
                exhaustedAllChunks = true;
                break;
            }

            console.log(`📦 Chunk loaded: ${chunk.length} contacts (After ID: ${cursorId || 'Beginning'})`);

            for (let i = 0; i < chunk.length; i++) {
                if (isShuttingDown) break;
                if (dailyLimit > 0 && todaySentContacts >= dailyLimit) break;

                const contact = chunk[i];
                const phoneStr = String(contact.Phone || '').trim();
                const chatId = formatIndianNumber(phoneStr);

                if (completedPhoneSet.has(phoneStr) || (chatId && completedChatIdSet.has(chatId))) {
                    cursorId = contact._id;
                    await CampaignModel.updateOne(
                        { _id: campaign._id },
                        { $set: { lastProcessedContactId: cursorId } }
                    ).catch(() => {});
                    continue;
                }

                if (!chatId) {
                    console.log(`⏩ [${phoneStr}] Invalid Indian number format — skip.`);
                    await MessageLogModel.updateOne(
                        { campaignId: campaign._id, phone: phoneStr, itemType: 'text', itemIndex: 0 },
                        {
                            $set: {
                                contactId: contact._id,
                                name: contact.Name || 'N/A',
                                address: contact.Address || 'N/A',
                                category: contact.Category || 'N/A',
                                mode: effectiveMode,
                                status: 'failed',
                                error: 'Invalid Indian phone format',
                                updatedAt: new Date()
                            }
                        },
                        { upsert: true }
                    ).catch(() => {});
                    totalFailedCount++;
                    cursorId = contact._id;
                    await CampaignModel.updateOne(
                        { _id: campaign._id },
                        { $set: { lastProcessedContactId: cursorId } }
                    ).catch(() => {});
                    continue;
                }

                let isRegistered = false;
                let waCheckFailedNotUser = false;

                while (!isShuttingDown) {
                    try {
                        await waitForWhatsAppReady();
                        isRegistered = await withTimeout(
                            client.isRegisteredUser(chatId),
                            25000,
                            'WhatsApp number check'
                        );
                        break;
                    } catch (regErr) {
                        if (isNotOnWhatsAppError(regErr)) {
                            waCheckFailedNotUser = true;
                            break;
                        }
                        if (isNetworkOrTransientError(regErr)) {
                            console.log(`🌐 Network/client glitch on ${phoneStr} check (${regErr.message}). Reconnecting...`);
                            isClientReady = false;
                            await sleep(CAMPAIGN_CONFIG.reconnectCheckIntervalMs);
                            continue;
                        }
                        console.log(`⚠️ Number check warning (${phoneStr}): ${regErr.message}`);
                        break;
                    }
                }

                if (isShuttingDown) break;

                if (!isRegistered || waCheckFailedNotUser) {
                    console.log(`❌ WhatsApp par nahi hai: ${phoneStr} (${contact.Name || 'N/A'}) — skip & log.`);
                    await MessageLogModel.updateOne(
                        { campaignId: campaign._id, phone: phoneStr, itemType: 'text', itemIndex: 0 },
                        {
                            $set: {
                                contactId: contact._id,
                                name: contact.Name || 'N/A',
                                chatId,
                                address: contact.Address || 'N/A',
                                category: contact.Category || 'N/A',
                                mode: effectiveMode,
                                status: 'not_on_whatsapp',
                                error: 'Account not registered on WhatsApp',
                                updatedAt: new Date()
                            }
                        },
                        { upsert: true }
                    ).catch(() => {});
                    completedPhoneSet.add(phoneStr);
                    completedChatIdSet.add(chatId);
                    totalNotOnWaCount++;
                    cursorId = contact._id;
                    await CampaignModel.updateOne(
                        { _id: campaign._id },
                        { $set: { lastProcessedContactId: cursorId } }
                    ).catch(() => {});
                    await randomDelay(1500, 3000);
                    continue;
                }

                const plan = buildDeliveryPlan(contact, templates, loadedMedia, hasText, hasFiles);
                let contactHadAnySend = false;
                let contactMarkedNotOnWa = false;

                for (let pIdx = 0; pIdx < plan.length; pIdx++) {
                    if (isShuttingDown) break;
                    const item = plan[pIdx];

                    const existingLog = await MessageLogModel.findOne({
                        campaignId: campaign._id,
                        phone: phoneStr,
                        itemType: item.itemType,
                        itemIndex: item.itemIndex
                    }).lean();

                    if (existingLog && ['sent', 'delivered', 'read'].includes(existingLog.status)) {
                        contactHadAnySend = true;
                        touchedChatIds.add(chatId);
                        continue;
                    }

                    let attempt = existingLog ? existingLog.attempts || 0 : 0;
                    let itemDelivered = false;
                    const maxInitialAttempts = Math.max(1, Number(CAMPAIGN_CONFIG.initialSendAttemptsPerItem) || 1);

                    while (!isShuttingDown && !itemDelivered) {
                        attempt++;
                        try {
                            const sentMsg = await sendSinglePlanItem(chatId, item);
                            await MessageLogModel.updateOne(
                                {
                                    campaignId: campaign._id,
                                    phone: phoneStr,
                                    itemType: item.itemType,
                                    itemIndex: item.itemIndex
                                },
                                {
                                    $set: {
                                        contactId: contact._id,
                                        name: contact.Name || 'N/A',
                                        chatId,
                                        address: contact.Address || 'N/A',
                                        category: contact.Category || 'N/A',
                                        mode: effectiveMode,
                                        messageSent: item.messageSent,
                                        fileSent: item.fileSent,
                                        whatsappMessageId: sentMsg && sentMsg.id ? sentMsg.id._serialized : '',
                                        status: 'sent',
                                        ackCode: 1,
                                        attempts: attempt,
                                        error: '',
                                        sentAt: new Date(),
                                        updatedAt: new Date()
                                    }
                                },
                                { upsert: true }
                            );
                            itemDelivered = true;
                            contactHadAnySend = true;
                            totalSentItemsCount++;
                            touchedChatIds.add(chatId);
                            console.log(
                                `✅ [${item.itemType.toUpperCase()} #${item.itemIndex + 1}/${plan.length}] Sent -> ${contact.Name || 'N/A'} (${phoneStr})`
                            );
                        } catch (sendErr) {
                            if (isNotOnWhatsAppError(sendErr)) {
                                console.log(`❌ ${phoneStr} WhatsApp par nahi mila send ke dauran — skip.`);
                                await MessageLogModel.updateOne(
                                    {
                                        campaignId: campaign._id,
                                        phone: phoneStr,
                                        itemType: item.itemType,
                                        itemIndex: item.itemIndex
                                    },
                                    {
                                        $set: {
                                            contactId: contact._id,
                                            name: contact.Name || 'N/A',
                                            chatId,
                                            mode: effectiveMode,
                                            status: 'not_on_whatsapp',
                                            attempts: attempt,
                                            error: sendErr.message,
                                            updatedAt: new Date()
                                        }
                                    },
                                    { upsert: true }
                                );
                                contactMarkedNotOnWa = true;
                                totalNotOnWaCount++;
                                break;
                            }

                            if (isNetworkOrTransientError(sendErr)) {
                                console.log(
                                    `🌐 Connection/context interrupted while sending to ${phoneStr} (${sendErr.message}). Reconnect ke baad yahin se retry hoga...`
                                );
                                isClientReady = false;
                                await sleep(CAMPAIGN_CONFIG.reconnectCheckIntervalMs);
                                continue;
                            }

                            console.error(`⚠️ Send error on ${phoneStr} (attempt ${attempt}): ${sendErr.message}`);
                            await MessageLogModel.updateOne(
                                {
                                    campaignId: campaign._id,
                                    phone: phoneStr,
                                    itemType: item.itemType,
                                    itemIndex: item.itemIndex
                                },
                                {
                                    $set: {
                                        contactId: contact._id,
                                        name: contact.Name || 'N/A',
                                        chatId,
                                        mode: effectiveMode,
                                        messageSent: item.messageSent,
                                        fileSent: item.fileSent,
                                        status: 'failed',
                                        attempts: attempt,
                                        error: sendErr.message,
                                        updatedAt: new Date()
                                    }
                                },
                                { upsert: true }
                            );

                            if (attempt >= maxInitialAttempts) {
                                totalFailedCount++;
                                break;
                            }
                            await sleep(2000);
                        }
                    }

                    if (contactMarkedNotOnWa || isShuttingDown) break;
                    if (itemDelivered && pIdx < plan.length - 1) {
                        const gap = item.itemType === 'file'
                            ? CAMPAIGN_CONFIG.mediaStepDelayMs
                            : CAMPAIGN_CONFIG.stepDelayMs;
                        await sleep(gap);
                    }
                }

                if (!isShuttingDown) {
                    cursorId = contact._id;
                    await CampaignModel.updateOne(
                        { _id: campaign._id },
                        { $set: { lastProcessedContactId: cursorId } }
                    ).catch(() => {});
                }

                if (contactHadAnySend && !contactMarkedNotOnWa) {
                    sentContactsCount++;
                    todaySentContacts++;
                    completedPhoneSet.add(phoneStr);
                    completedChatIdSet.add(chatId);

                    if (
                        sentContactsCount > 0 &&
                        sentContactsCount % CAMPAIGN_CONFIG.batchSize === 0 &&
                        (dailyLimit === 0 || todaySentContacts < dailyLimit) &&
                        !isShuttingDown
                    ) {
                        console.log(
                            `☕ Batch (${CAMPAIGN_CONFIG.batchSize} contacts) complete. ${CAMPAIGN_CONFIG.batchBreakMs / 1000}s ka break...`
                        );
                        await sleep(CAMPAIGN_CONFIG.batchBreakMs);
                    } else if ((dailyLimit === 0 || todaySentContacts < dailyLimit) && !isShuttingDown) {
                        await randomDelay(CAMPAIGN_CONFIG.minDelayMs, CAMPAIGN_CONFIG.maxDelayMs);
                    }
                }
            }

            await syncCampaignStats(campaign._id);
        }

        // Last me sab numbers ke baad failed items ko 2 times retry karein, baaki skip honge
        if (!isShuttingDown && campaign) {
            const { recoveredItems } = await retryFailedItemsAtEnd(campaign, loadedMedia, touchedChatIds);
            totalSentItemsCount += recoveredItems;
            await clearSentChats(touchedChatIds);
            await logoutWhatsAppSession(exhaustedAllChunks);
        }

        const finalStatus = isShuttingDown
            ? 'stopped'
            : (exhaustedAllChunks ? 'completed' : 'running');

        await syncCampaignStats(campaign._id);
        const remainingFailedCount = await MessageLogModel.countDocuments({
            campaignId: campaign._id,
            status: 'failed'
        });

        await CampaignModel.updateOne(
            { _id: campaign._id },
            {
                $set: {
                    status: finalStatus,
                    lastProcessedContactId: cursorId,
                    completedAt: finalStatus === 'completed' ? new Date() : null
                }
            }
        );

        console.log(
            `\n🏁 Campaign "${campaign.campaignName}" [${finalStatus.toUpperCase()}] | Run Contacts Sent: ${sentContactsCount} | Today Sent: ${todaySentContacts} | Items Sent: ${totalSentItemsCount} | Not on WA: ${totalNotOnWaCount} | Remaining Failed: ${remainingFailedCount}`
        );

        const waitSec = (typeof CAMPAIGN_CONFIG.shutdownWaitSec === 'number' && CAMPAIGN_CONFIG.shutdownWaitSec >= 0)
            ? CAMPAIGN_CONFIG.shutdownWaitSec
            : 5;

        if (waitSec > 0 && !isShuttingDown) {
            console.log(`⏳ Browser close hone se pehle ${waitSec} second wait kar rahe hain...`);
            await sleep(waitSec * 1000);
        }
    } catch (err) {
        console.error('❌ Campaign Engine Error:', err.message);
    } finally {
        await shutdown();
    }
}

async function shutdown() {
    if (isShuttingDown) return;
    isShuttingDown = true;
    isClientReady = false;
    console.log('\n🛑 Safely shutting down browser & DB...');

    if (tabGuardInterval) {
        clearInterval(tabGuardInterval);
        tabGuardInterval = null;
    }

    try {
        await withTimeout(client.destroy(), 8000, 'Client destroy').catch(() => {});
        if (client.pupBrowser) {
            const proc = typeof client.pupBrowser.process === 'function' ? client.pupBrowser.process() : null;
            if (client.pupBrowser.isConnected()) {
                await withTimeout(client.pupBrowser.close(), 8000, 'Browser close').catch(() => {});
            }
            if (CAMPAIGN_CONFIG.forceKillBrowserProcess && proc && !proc.killed) {
                try {
                    proc.kill('SIGKILL');
                } catch (_) {}
            }
        }
    } catch (_) {}

    if (CAMPAIGN_CONFIG.killOrphanSessionBrowserOnStart) {
        killOrphanSessionProcesses(`session-${AUTH_CLIENT_ID}`);
    }

    if (mongoose.connection.readyState === 1) {
        await mongoose.connection.close().catch(() => {});
    }

    console.log('✅ Browser & MongoDB properly closed. Exiting...');
    process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

process.on('unhandledRejection', (reason) => {
    const msg = reason && reason.message ? reason.message : String(reason);
    if (isNetworkOrTransientError({ message: msg }) || isShuttingDown) {
        isClientReady = false;
        return;
    }
    console.error('⚠️ Unhandled Rejection:', msg);
});

process.on('uncaughtException', (err) => {
    if (isNetworkOrTransientError(err) || isShuttingDown) {
        isClientReady = false;
        return;
    }
    console.error('❌ Uncaught Exception:', err.message);
    shutdown();
});

async function startClient(retry = 1) {
    if (clientInitializing || isShuttingDown) return;
    clientInitializing = true;

    try {
        await prepareCleanSessionBeforeInit();
        await client.initialize();
        attachSingleTabGuard();
    } catch (err) {
        isClientReady = false;
        const maxRetries = Math.max(1, Number(CAMPAIGN_CONFIG.maxInitRetries) || 5);

        if ((isNetworkOrTransientError(err) || isSessionLockOrProfileError(err)) && retry <= maxRetries) {
            console.log(
                `🔄 Force-stop / connection recovery (${err.message}). Lock cleanup & retry (${retry}/${maxRetries})...`
            );
            try {
                await withTimeout(client.destroy(), 5000, 'Reset client').catch(() => {});
            } catch (_) {}
            await prepareCleanSessionBeforeInit();
            await sleep(CAMPAIGN_CONFIG.reconnectCheckIntervalMs);
            clientInitializing = false;
            return startClient(retry + 1);
        }

        console.error('❌ Client Init Error:', err.message);
    } finally {
        clientInitializing = false;
    }
}

startClient();
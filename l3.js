const { Client, LocalAuth, MessageMedia } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');
const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');

// ==================== CAMPAIGN CONFIGURATION ====================
const MONGO_URI = 'mongodb://127.0.0.1:27017/map_contact_data';
const SOURCE_COLLECTION = 'Bahraich';

const CAMPAIGN_CONFIG = {
    campaignName: 'Bahraich_Promo_Nov11_2026',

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

    // New extra controls
    shuffleTemplates: false,        // true karne par har contact ke liye templates shuffle honge
    retryFailedItems: true,         // Purane 'failed' items ko resume run me dobara try karna
    mediaSendTimeoutMs: 90000,      // Video/heavy media send timeout (ms)

    // Optional category filter
    categoryFilter: '',

    // Memory-safe chunking for large collections (lakho records ke liye)
    chunkSize: 200,

    // Anti-Ban & Rate Limits
    dailyLimit: 50,                 // Ek din me max kitne naye contacts process karne hain (0 = unlimited)
    minDelayMs: 3000,
    maxDelayMs: 5000,
    stepDelayMs: 1500,              // Ek hi contact ke multiple messages/files ke beech gap
    batchSize: 15,
    batchBreakMs: 5000,
    maxRetriesPerContact: 2,

    // Network / Disconnection recovery settings
    reconnectCheckIntervalMs: 5000,
    maxReconnectWaitMs: 0,          // 0 = internet aane tak crash na ho, patiently wait kare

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
    chatId: String,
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
            } catch (_) {
                // State check transient failure -> keep waiting
            }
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

// ==================== WHATSAPP CLIENT ====================
const client = new Client({
    authStrategy: new LocalAuth({ clientId: 'campaign-sender' }),
    authTimeoutMs: 60000,
    puppeteer: {
        headless: false,
        timeout: 60000,
        args: [
            '--no-sandbox',
            '--disable-setuid-sandbox',
            '--disable-dev-shm-usage',
            '--disable-gpu'
        ]
    }
});

client.on('qr', (qr) => {
    console.log('\n📱 WhatsApp se QR Code scan karein:\n');
    qrcode.generate(qr, { small: true });
});

client.on('authenticated', () => {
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

// ==================== MAIN CAMPAIGN ENGINE ====================
async function runCampaign() {
    let sentContactsCount = 0;
    let totalSentItemsCount = 0;
    let totalNotOnWaCount = 0;
    let totalFailedCount = 0;
    let campaign = null;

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

        const completedPhones = await MessageLogModel.distinct('phone', {
            campaignId: campaign._id,
            status: { $in: ['sent', 'delivered', 'read', 'not_on_whatsapp'] }
        });
        const completedPhoneSet = new Set(completedPhones.map((p) => String(p)));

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
        let exhaustedAllChunks = false;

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
                cursorId = contact._id;

                const phoneStr = String(contact.Phone || '').trim();
                const chatId = formatIndianNumber(phoneStr);

                if (completedPhoneSet.has(phoneStr)) {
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
                    totalNotOnWaCount++;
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
                        continue;
                    }

                    if (
                        existingLog &&
                        existingLog.status === 'failed' &&
                        !CAMPAIGN_CONFIG.retryFailedItems
                    ) {
                        continue;
                    }

                    let attempt = existingLog ? existingLog.attempts || 0 : 0;
                    let itemDelivered = false;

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

                            if (attempt >= CAMPAIGN_CONFIG.maxRetriesPerContact) {
                                totalFailedCount++;
                                break;
                            }
                            await sleep(2000);
                        }
                    }

                    if (contactMarkedNotOnWa || isShuttingDown) break;
                    if (itemDelivered && pIdx < plan.length - 1) {
                        await sleep(CAMPAIGN_CONFIG.stepDelayMs);
                    }
                }

                if (contactHadAnySend && !contactMarkedNotOnWa) {
                    sentContactsCount++;
                    todaySentContacts++;
                    completedPhoneSet.add(phoneStr);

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

                await CampaignModel.updateOne(
                    { _id: campaign._id },
                    { $set: { lastProcessedContactId: cursorId } }
                ).catch(() => {});
            }

            await syncCampaignStats(campaign._id);
        }

        const finalStatus = isShuttingDown
            ? 'stopped'
            : (exhaustedAllChunks ? 'completed' : 'running');

        await syncCampaignStats(campaign._id);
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
            `\n🏁 Campaign "${campaign.campaignName}" [${finalStatus.toUpperCase()}] | Run Contacts Sent: ${sentContactsCount} | Today Sent: ${todaySentContacts} | Items Sent: ${totalSentItemsCount} | Not on WA: ${totalNotOnWaCount} | Failed: ${totalFailedCount}`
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

    try {
        await withTimeout(client.destroy(), 8000, 'Client destroy').catch(() => {});
        if (client.pupBrowser && client.pupBrowser.isConnected()) {
            await withTimeout(client.pupBrowser.close(), 8000, 'Browser close').catch(() => {});
        }
    } catch (_) {}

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
        await client.initialize();
    } catch (err) {
        isClientReady = false;
        if (isNetworkOrTransientError(err)) {
            console.log(`🔄 WhatsApp / Network temporarily unavailable (${err.message}), ${CAMPAIGN_CONFIG.reconnectCheckIntervalMs / 1000}s baad retry...`);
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
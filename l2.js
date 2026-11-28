const { Client, LocalAuth, MessageMedia } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');
const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');

// ==================== CAMPAIGN CONFIGURATION ====================
const MONGO_URI = 'mongodb://127.0.0.1:27017/map_contact_data';
const SOURCE_COLLECTION = 'Bahraich'; // Aapka scraped contacts collection

const CAMPAIGN_CONFIG = {
    campaignName: 'Bahraich_Promo_Nov8_2026', // Naye campaign ke liye naam badal dein

    // Placeholders: {name}, {address}, {district}, {category}
    // messageTemplate: `Namaste {name},\n\nHumne aapka business ({category}) dekha. Hum aapke liye affordable online website aur billing software provide karte hain.\n\nDetails ke liye reply karein.`,

    messageTemplate: `🛠️ *नमस्ते {name} जी!* 🙏

{district} में आपके हार्डवेयर और बिल्डिंग मटेरियल बिज़नेस को नए ठेकेदारों और ग्राहकों से जोड़ने का स्मार्ट तरीका।

━━━━━━━━━━━━━━━━━━
🏗️ *बिज़नेस को बनाएं हाई-टेक:*
━━━━━━━━━━━━━━━━━━
🛒 *ऑनलाइन खरीदें और बेचें:* अपने हार्डवेयर और टूल्स ऑनलाइन लिस्ट करें 👉 https://uprcart.com
💻 *सॉफ्टवेयर और मोबाइल ऐप:* स्टॉक, GST बिलिंग, डेस्कटॉप ऐप, वेबसाइट और *AI बॉट* बनवाएं 👉 https://upkart.cloud
📣 *ब्रांड विज्ञापन:* अपने स्टोर और रेट्स का प्रचार पूरे जिले में करें 👉 mail.uprcart.com

> ✅ _हिसाब-किताब आसान करें और नए ऑर्डर्स पाएं।_

📩 *जानकारी के लिए* 'YES' *रिप्लाई करें।* 🙏`,

    // OPTIONAL: File bhejni ho toh path dein (e.g. './brochure.pdf'), warna '' khaali chhod dein
    filePath: 'C:\\Users\\rahul\\Downloads\\gemini_generated_video_02755082.mp4',

    // Optional: Sirf kisi khas category ko bhejne ke liye (khaali chhodein sabko bhejne ke liye)
    categoryFilter: '', // Example: 'Hardware' ya 'School'

    // Anti-Ban Settings
    dailyLimit: 50,
    minDelayMs: 3000,       // Minimum delay (ms)
    maxDelayMs: 5000,       // Maximum delay (ms)
    batchSize: 15,          // Har 15 message ke baad break
    batchBreakMs: 5000,     // Batch break time (ms)

    // Custom shutdown wait time (seconds me).
    // null ya undefined chhodne par default 5 sec chalega; 0 dene par turant close hoga.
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
    messageTemplate: String,
    fileName: String,
    categoryFilter: String,
    status: { type: String, enum: ['running', 'completed', 'stopped'], default: 'running' },
    startedAt: { type: Date, default: Date.now },
    completedAt: Date
});

const messageLogSchema = new mongoose.Schema({
    campaignId: { type: mongoose.Schema.Types.ObjectId, ref: 'Campaign', index: true },
    campaignName: { type: String, index: true },
    contactId: mongoose.Schema.Types.ObjectId,
    name: String,
    phone: { type: String, index: true },
    address: String,
    category: String,

    // Kya bheja gaya
    mode: { type: String, enum: ['text', 'file', 'both'] },
    messageSent: { type: String, default: '' },
    fileSent: { type: String, default: '' },

    // WhatsApp Tracking
    whatsappMessageId: { type: String, index: true, sparse: true },
    status: {
        type: String,
        enum: ['pending', 'sent', 'delivered', 'read', 'not_on_whatsapp', 'failed'],
        default: 'pending',
        index: true
    },
    ackCode: { type: Number, default: 0 }, // 1=Sent, 2=Delivered, 3=Read
    error: { type: String, default: '' },
    sentAt: Date,
    updatedAt: { type: Date, default: Date.now }
});

// Duplicate guard: Ek campaign me ek number par dobara message nahi jayega
messageLogSchema.index({ campaignId: 1, phone: 1 }, { unique: true });

const ContactModel = mongoose.model('Contact', contactSchema, SOURCE_COLLECTION);
const CampaignModel = mongoose.model('Campaign', campaignSchema, 'whatsapp_campaigns');
const MessageLogModel = mongoose.model('MessageLog', messageLogSchema, 'whatsapp_message_logs');

// ==================== HELPERS ====================
const sleep = (ms) => new Promise(res => setTimeout(res, ms));
const randomDelay = (min, max) => sleep(Math.floor(Math.random() * (max - min + 1)) + min);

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

// ==================== WHATSAPP CLIENT ====================
const client = new Client({
    authStrategy: new LocalAuth({ clientId: 'campaign-sender' }),
    authTimeoutMs: 60000,
    puppeteer: {
        headless: false, // Testing ke baad true kar sakte hain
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
    console.error('❌ WhatsApp Auth Failed:', msg);
});

client.on('disconnected', (reason) => {
    console.log('⚠️ WhatsApp Disconnected:', reason);
});

// Live Delivery & Read Status Tracker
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

client.on('ready', async () => {
    console.log('✅ WhatsApp Client Ready!');
    await runCampaign();
});

// ==================== MAIN CAMPAIGN ENGINE ====================
let isShuttingDown = false;

async function runCampaign() {
    try {
        await mongoose.connect(MONGO_URI);
        console.log(`✅ MongoDB Connected: ${MONGO_URI}`);

        // Auto-detect Mode (File Optional)
        const hasText = Boolean(CAMPAIGN_CONFIG.messageTemplate && CAMPAIGN_CONFIG.messageTemplate.trim());
        let media = null;
        let resolvedFileName = '';

        if (CAMPAIGN_CONFIG.filePath && CAMPAIGN_CONFIG.filePath.trim()) {
            if (fs.existsSync(CAMPAIGN_CONFIG.filePath)) {
                media = MessageMedia.fromFilePath(CAMPAIGN_CONFIG.filePath);
                resolvedFileName = path.basename(CAMPAIGN_CONFIG.filePath);
                console.log(`📎 File loaded: ${resolvedFileName}`);
            } else {
                console.log(`⚠️ File nahi mili (${CAMPAIGN_CONFIG.filePath}) — sirf text message bheja jayega.`);
            }
        }

        let effectiveMode = null;
        if (media && hasText) effectiveMode = 'both';
        else if (media) effectiveMode = 'file';
        else if (hasText) effectiveMode = 'text';
        else throw new Error('Na text message diya gaya hai aur na hi valid file. Kam se kam ek cheez zaroori hai.');

        console.log(`🎯 Active Mode: ${effectiveMode.toUpperCase()}`);

        // Create or Resume Campaign in DB
        let campaign = await CampaignModel.findOne({ campaignName: CAMPAIGN_CONFIG.campaignName });
        if (!campaign) {
            campaign = await CampaignModel.create({
                campaignName: CAMPAIGN_CONFIG.campaignName,
                sourceCollection: SOURCE_COLLECTION,
                mode: effectiveMode,
                messageTemplate: hasText ? CAMPAIGN_CONFIG.messageTemplate : '',
                fileName: resolvedFileName,
                categoryFilter: CAMPAIGN_CONFIG.categoryFilter,
                status: 'running'
            });
            console.log(`🚀 Naya Campaign create hua: "${campaign.campaignName}"`);
        } else {
            console.log(`🔄 Purana Campaign resume ho raha hai: "${campaign.campaignName}"`);
        }

        // Crash Recovery: Already processed phones skip honge
        const alreadyProcessedPhones = await MessageLogModel.distinct('phone', { campaignId: campaign._id });

        const contactFilter = {
            Phone: { $exists: true, $ne: '', $nin: alreadyProcessedPhones }
        };
        if (CAMPAIGN_CONFIG.categoryFilter) {
            contactFilter.Category = { $regex: CAMPAIGN_CONFIG.categoryFilter, $options: 'i' };
        }

        const contacts = await ContactModel.find(contactFilter).limit(CAMPAIGN_CONFIG.dailyLimit).lean();
        console.log(`📋 ${contacts.length} naye contacts mile (Skip kiye gaye: ${alreadyProcessedPhones.length})`);

        let sentCount = 0;

        for (let i = 0; i < contacts.length; i++) {
            if (isShuttingDown) break;
            const contact = contacts[i];
            const chatId = formatIndianNumber(contact.Phone);

            const finalMessage = hasText ? renderTemplate(CAMPAIGN_CONFIG.messageTemplate, contact) : '';

            const logBase = {
                campaignId: campaign._id,
                campaignName: campaign.campaignName,
                contactId: contact._id,
                name: contact.Name || 'N/A',
                phone: contact.Phone,
                address: contact.Address || 'N/A',
                category: contact.Category || 'N/A',
                mode: effectiveMode,
                messageSent: finalMessage,
                fileSent: resolvedFileName
            };

            if (!chatId) {
                console.log(`⏩ [${i + 1}/${contacts.length}] Invalid Number: ${contact.Phone}`);
                await MessageLogModel.create({ ...logBase, status: 'failed', error: 'Invalid Indian phone format' }).catch(() => { });
                continue;
            }

            try {
                // 1. Check WhatsApp registration
                const isRegistered = await client.isRegisteredUser(chatId);
                if (!isRegistered) {
                    console.log(`❌ [${i + 1}/${contacts.length}] WhatsApp par nahi hai: ${contact.Phone} (${contact.Name})`);
                    await MessageLogModel.create({ ...logBase, status: 'not_on_whatsapp' }).catch(() => { });
                    await randomDelay(2000, 4000);
                    continue;
                }

                // 2. Send Message / File / Both
                let sentMsg;
                if (effectiveMode === 'text') {
                    sentMsg = await client.sendMessage(chatId, finalMessage);
                } else if (effectiveMode === 'file') {
                    sentMsg = await client.sendMessage(chatId, media);
                } else if (effectiveMode === 'both') {
                    sentMsg = await client.sendMessage(chatId, media, { caption: finalMessage });
                }

                // 3. Save Log in DB
                await MessageLogModel.create({
                    ...logBase,
                    whatsappMessageId: sentMsg.id._serialized,
                    status: 'sent',
                    ackCode: 1,
                    sentAt: new Date()
                });

                sentCount++;
                console.log(`✅ [${i + 1}/${contacts.length}] Sent (${effectiveMode}) -> ${contact.Name} (${contact.Phone})`);

                // Anti-ban delay & batch break
                if (sentCount > 0 && sentCount % CAMPAIGN_CONFIG.batchSize === 0 && i < contacts.length - 1) {
                    console.log(`☕ Batch limit (${CAMPAIGN_CONFIG.batchSize}) complete. ${CAMPAIGN_CONFIG.batchBreakMs / 1000}s ka break...`);
                    await sleep(CAMPAIGN_CONFIG.batchBreakMs);
                } else if (i < contacts.length - 1) {
                    await randomDelay(CAMPAIGN_CONFIG.minDelayMs, CAMPAIGN_CONFIG.maxDelayMs);
                }

            } catch (sendErr) {
                console.error(`⚠️ Failed on ${contact.Phone}:`, sendErr.message);
                await MessageLogModel.create({
                    ...logBase,
                    status: 'failed',
                    error: sendErr.message
                }).catch(() => { });
            }
        }

        await CampaignModel.updateOne(
            { _id: campaign._id },
            { $set: { status: isShuttingDown ? 'stopped' : 'completed', completedAt: new Date() } }
        );

        console.log(`\n🏁 Campaign "${campaign.campaignName}" complete! Total Sent: ${sentCount}`);

        // Custom shutdown wait time (default: 5 seconds)
        const waitSec = (typeof CAMPAIGN_CONFIG.shutdownWaitSec === 'number' && CAMPAIGN_CONFIG.shutdownWaitSec >= 0)
            ? CAMPAIGN_CONFIG.shutdownWaitSec
            : 5;

        if (waitSec > 0 && !isShuttingDown) {
            console.log(`⏳ Browser close hone se pehle ${waitSec} second wait kar rahe hain...`);
            await sleep(waitSec * 1000);
        }

    } catch (err) {
        console.error('❌ Campaign Error:', err.message);
    } finally {
        await shutdown();
    }
}

async function shutdown() {
    if (isShuttingDown) return;
    isShuttingDown = true;
    console.log('\n🛑 Safely shutting down browser & DB...');

    try {
        await client.destroy().catch(() => { });
        if (client.pupBrowser && client.pupBrowser.isConnected()) {
            await client.pupBrowser.close().catch(() => { });
        }
    } catch (e) { }

    if (mongoose.connection.readyState === 1) {
        await mongoose.connection.close().catch(() => { });
    }

    console.log('✅ Browser & MongoDB properly closed. Exiting...');
    process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

// Background reload / shutdown ke time Puppeteer navigation noise ignore karne ke liye
process.on('unhandledRejection', (reason) => {
    const msg = reason && reason.message ? reason.message : String(reason);
    if (msg.includes('Execution context was destroyed') || isShuttingDown) {
        return;
    }
    console.error('⚠️ Unhandled Rejection:', msg);
});

process.on('uncaughtException', (err) => {
    if (err.message.includes('Execution context was destroyed') || isShuttingDown) {
        return;
    }
    console.error('❌ Uncaught Exception:', err.message);
    shutdown();
});

// Navigation reload error par crash hone se bachane ke liye auto-retry
async function startClient(retry = 1) {
    try {
        await client.initialize();
    } catch (err) {
        if (err.message.includes('Execution context was destroyed') && retry <= 3) {
            console.log(`🔄 WhatsApp Web reload hua, 5 second me retry (${retry}/3)...`);
            await sleep(5000);
            return startClient(retry + 1);
        }
        console.error('❌ Client Init Error:', err.message);
        process.exit(1);
    }
}

startClient();
const {
  default: makeWASocket,
  useMultiFileAuthState,
  DisconnectReason,
  fetchLatestBaileysVersion,
  getContentType
} = require('@whiskeysockets/baileys');
const qrcode = require('qrcode-terminal');
const fs = require('fs');
const pino = require('pino');
const readline = require('readline');

const config = JSON.parse(fs.readFileSync('./config.json', 'utf-8'));

// Store for messages and participants
const messageStore = {}; // Store recent messages by JID
const store = {
  chats: [],
  bind: function(ev) {
    ev.on('chapters.upsert', async (chapters) => {
      for (const c of chapters) {
        const idx = this.chats.findIndex(chat => chat.id === c.id);
        idx !== -1 ? (this.chats[idx] = c) : this.chats.push(c);
      }
    });
  },
  loadMessage: async () => null
};

let sock;
let phoneNumber = '';
let botName = config.botName;
let emojiIndex = 0;
let isRunning = false;
let stopLoop = false; // Control flag for stopping loop

if (!fs.existsSync('./auth')) fs.mkdirSync('./auth', { recursive: true });

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
  terminal: true,
  crlfDelay: Infinity
});
process.stdin.resume();
process.stdin.setEncoding('utf8');

const ask = (question) => new Promise(resolve => rl.question(question, ans => resolve(ans.trim())));

const getEmoji = () => {  const e = config.settings.emojiList[emojiIndex % config.settings.emojiList.length];
  emojiIndex++;
  return e;
};

const delay = (ms) => new Promise(res => setTimeout(res, ms));

const formatNumber = (num) => {
  num = num.replace(/[^0-9]/g, '');
  return (num.startsWith('91') ? num : '91' + num) + '@s.whatsapp.net';
};

const formatGroupJid = (gid) => gid.endsWith('@g.us') ? gid : gid + '@g.us';

// ✅ Check if participant exists in group
async function isParticipantInGroup(groupJid, participantJid) {
  try {
    const groupData = await sock.groupMetadata(groupJid);
    const participants = groupData.participants.map(p => p.id);
    return participants.includes(participantJid);
  } catch (err) {
    console.error('❌ Error checking participant:', err.message);
    return false;
  }
}

// ✅ Get target's recent message from store
function getTargetRecentMessage(groupJid, targetJid) {
  const key = `${groupJid}_${targetJid}`;
  return messageStore[key] || null;
}

// ✅ Store incoming messages
function storeMessage(groupJid, senderJid, message) {
  const key = `${groupJid}_${senderJid}`;
  messageStore[key] = message;
}

// ✅ FIXED: Smart message sender with @mention and reply
async function sendSmartMessage(groupJid, targetNumber, targetName, text, loopMode = false) {
  const emoji = getEmoji();
  const targetJid = formatNumber(targetNumber);
  
  // Check if target is in group
  const isInGroup = await isParticipantInGroup(groupJid, targetJid);
  
  // Get target's recent message for reply
  const targetRecentMsg = getTargetRecentMessage(groupJid, targetJid);
  
  let finalText = '';  let mentions = [];
  let quotedMsg = null;
  
  if (isInGroup) {
    // ✅ Target IS in group - use @mention AND reply to their message
    finalText = `@${targetNumber} ${targetName} ${text} ${emoji}`;
    mentions = [targetJid];
    
    // Reply to target's recent message if exists
    if (targetRecentMsg) {
      quotedMsg = targetRecentMsg;
    }
  } else {
    // Target NOT in group - NO @mention, just name + msg + emoji
    finalText = `${targetName} ${text} ${emoji}`;
    mentions = [];
  }
  
  try {
    await sock.sendMessage(groupJid, {
      text: finalText,
      mentions: mentions,
      ...(quotedMsg ? { quoted: quotedMsg } : {})
    });
    console.log(`✅ Sent: ${finalText}`);
    if (quotedMsg) console.log(`   📎 Replied to target's message`);
    if (mentions.length > 0) console.log(`   ️ Mentioned: @${targetNumber}`);
    return true;
  } catch (err) {
    console.error('❌ Send error:', err.message);
    return false;
  }
}

// ✅ FIXED: Continuous loop without asking
async function handleDM(loopMode = false) {
  if (!loopMode) {
    // Single run mode
    try {
      const count = parseInt(await ask('📊 How many targets: ')) || 1;
      for (let i = 0; i < count; i++) {
        const number = await ask(`📞 Target Number ${i+1}: `);
        const name = await ask(`👤 Target Name: `);
        const path = await ask(`📁 File Path: `) || 'file.txt';
        const sec = parseInt(await ask(`⏱️ Delay (seconds): `)) || 3;
        
        const jid = formatNumber(number);
        const lines = fs.readFileSync(path, 'utf-8').split('\n').filter(l => l.trim() !== '');
        
        console.log(`\n🎯 Sending to ${name}...`);        for (const msg of lines) {
          const emoji = getEmoji();
          const finalText = `${name} ${msg.trim()} ${emoji}`;
          await sock.sendMessage(jid, { text: finalText });
          console.log(`✅ Sent: ${finalText}`);
          if (sec > 0) await delay(sec * 1000);
        }
        console.log(`✅ Done for ${name}`);
      }
    } catch (err) {
      console.error('❌ DM Error:', err.message);
    }
  } else {
    // ✅ CONTINUOUS LOOP MODE
    console.log('\n🔁 Starting CONTINUOUS LOOP mode...');
    console.log('Press Ctrl+C or type "stop" to stop the loop\n');
    
    stopLoop = false;
    
    // Get all inputs once
    const count = parseInt(await ask('📊 How many targets: ')) || 1;
    const targets = [];
    
    for (let i = 0; i < count; i++) {
      const number = await ask(`📞 Target Number ${i+1}: `);
      const name = await ask(`👤 Target Name: `);
      const path = await ask(`📁 File Path: `) || 'file.txt';
      const sec = parseInt(await ask(`⏱️ Delay (seconds): `)) || 3;
      
      const jid = formatNumber(number);
      const lines = fs.readFileSync(path, 'utf-8').split('\n').filter(l => l.trim() !== '');
      
      targets.push({ number, name, jid, lines, delay: sec });
    }
    
    console.log('\n🚀 Loop started! Messages will send continuously...\n');
    
    // ✅ Continuous loop
    let cycleCount = 0;
    while (!stopLoop && isRunning) {
      cycleCount++;
      console.log(`\n🔄 Cycle #${cycleCount}`);
      
      for (const target of targets) {
        console.log(`\n📩 Sending to ${target.name} (${target.number})...`);
        
        for (const msg of target.lines) {
          const emoji = getEmoji();
          const finalText = `${target.name} ${msg.trim()} ${emoji}`;
                    try {
            await sock.sendMessage(target.jid, { text: finalText });
            console.log(`✅ Sent: ${finalText}`);
          } catch (err) {
            console.error('❌ Error:', err.message);
          }
          
          if (target.delay > 0) await delay(target.delay * 1000);
          
          // Check if user wants to stop
          if (stopLoop) break;
        }
        
        if (stopLoop) break;
      }
      
      console.log(`\n✅ Cycle #${cycleCount} completed. Starting next cycle...`);
      
      // Small delay between cycles
      if (!stopLoop) await delay(2000);
    }
    
    console.log('\n⏹️ Loop stopped.');
  }
}

// ✅ FIXED: Continuous loop with @mention and reply
async function handleGroup(loopMode = false) {
  if (!loopMode) {
    // Single run mode
    try {
      const groups = await sock.groupFetchAllParticipating();
      const list = Object.entries(groups).map(([jid, data]) => ({ jid, name: data.subject }));
      
      if (list.length === 0) {
        console.log('❌ No groups found.');
        return;
      }
      
      console.log('\n📋 Your Groups:');
      list.forEach((g, i) => console.log(`[${i+1}] ${g.name} | ${g.jid}`));
      
      const count = parseInt(await ask('📊 How many group targets: ')) || 1;
      for (let i = 0; i < count; i++) {
        const gid = await ask(`👥 Group JID: `);
        const targetNum = await ask(`📞 Target Number: `);
        const name = await ask(`👤 Target Name: `);
        const path = await ask(`📁 File Path: `) || 'file.txt';
        const sec = parseInt(await ask(`⏱️ Delay (seconds): `)) || 3;
                const groupJid = formatGroupJid(gid);
        const lines = fs.readFileSync(path, 'utf-8').split('\n').filter(l => l.trim() !== '');
        
        console.log(`\n🎯 Sending to ${name} in group...`);
        for (const msg of lines) {
          await sendSmartMessage(groupJid, targetNum, name, msg.trim(), false);
          if (sec > 0) await delay(sec * 1000);
        }
        console.log(`✅ Done for ${name}`);
      }
    } catch (err) {
      console.error('❌ Group Error:', err.message);
    }
  } else {
    // ✅ CONTINUOUS LOOP MODE FOR GROUPS
    console.log('\n🔁 Starting CONTINUOUS GROUP LOOP mode...');
    console.log('Press Ctrl+C or type "stop" to stop the loop\n');
    
    stopLoop = false;
    
    const groups = await sock.groupFetchAllParticipating();
    const list = Object.entries(groups).map(([jid, data]) => ({ jid, name: data.subject }));
    
    if (list.length === 0) {
      console.log('❌ No groups found.');
      return;
    }
    
    console.log('\n📋 Your Groups:');
    list.forEach((g, i) => console.log(`[${i+1}] ${g.name} | ${g.jid}`));
    
    // Get all inputs once
    const count = parseInt(await ask('📊 How many group targets: ')) || 1;
    const targets = [];
    
    for (let i = 0; i < count; i++) {
      const gid = await ask(`👥 Group JID: `);
      const targetNum = await ask(`📞 Target Number: `);
      const name = await ask(`👤 Target Name: `);
      const path = await ask(`📁 File Path: `) || 'file.txt';
      const sec = parseInt(await ask(`⏱️ Delay (seconds): `)) || 3;
      
      const groupJid = formatGroupJid(gid);
      const lines = fs.readFileSync(path, 'utf-8').split('\n').filter(l => l.trim() !== '');
      
      targets.push({ groupJid, groupName: list.find(g => g.jid === groupJid)?.name || gid, targetNum, name, lines, delay: sec });
    }
    
    console.log('\n🚀 Group loop started! Messages will send continuously with @mention & reply...\n');
        // ✅ Continuous loop
    let cycleCount = 0;
    while (!stopLoop && isRunning) {
      cycleCount++;
      console.log(`\n🔄 Cycle #${cycleCount}`);
      
      for (const target of targets) {
        console.log(`\n📩 Sending to ${target.name} in ${target.groupName}...`);
        
        for (const msg of target.lines) {
          // ✅ This will automatically @mention and reply if target is in group
          await sendSmartMessage(target.groupJid, target.targetNum, target.name, msg.trim(), true);
          
          if (target.delay > 0) await delay(target.delay * 1000);
          
          if (stopLoop) break;
        }
        
        if (stopLoop) break;
      }
      
      console.log(`\n✅ Cycle #${cycleCount} completed. Starting next cycle...`);
      
      if (!stopLoop) await delay(2000);
    }
    
    console.log('\n⏹️ Group loop stopped.');
  }
}

async function runMenu() {
  while (isRunning) {
    console.log('\n📱 Bot Menu:');
    console.log('[1] Send Personal Message (DM)');
    console.log('[2] Send Message to Group');
    console.log('[3] View Groups');
    console.log('[4] Stop Bot');
    console.log('─────────────────────');
    
    const choice = await ask('Select option: ');
    try {
      switch (choice) {
        case '1': 
          const loopDM = config.settings.enableLoop;
          await handleDM(loopDM); 
          break;
        case '2': 
          const loopGrp = config.settings.enableLoop;
          await handleGroup(loopGrp); 
          break;        case '3':
          const grps = await sock.groupFetchAllParticipating();
          console.log('\n📋 Connected Groups:');
          Object.entries(grps).forEach(([j, d]) => console.log(`• ${d.subject} | ${j}`));
          break;
        case '4':
          console.log('🛑 Stopping bot...');
          stopLoop = true;
          rl.close();
          await sock.logout();
          process.exit(0);
          return;
        default:
          console.log('❌ Invalid option. Please enter 1-4.');
      }
    } catch (err) {
      console.error('❌ Action failed:', err.message);
    }
  }
}

async function startBot() {
  console.log(`🚀 Starting ${botName}...`);
  
  const { state, saveCreds } = await useMultiFileAuthState('./auth');
  const { version } = await fetchLatestBaileysVersion();
  
  sock = makeWASocket({
    version,
    logger: pino({ level: 'silent' }),
    printQRInTerminal: true,
    auth: state,
    browser: ['Ubuntu', 'Chrome', '20.0.04'],
    defaultQueryTimeoutMs: 60000
  });
  
  store.bind(sock.ev);
  
  sock.ev.on('connection.update', async (update) => {
    const { connection, lastDisconnect, qr } = update;
    
    if (qr) {
      qrcode.generate(qr, { small: true });
      console.log('📱 Scan QR to connect...');
    }
    
    if (connection === 'close') {
      const reconnect = lastDisconnect.error?.output?.statusCode !== DisconnectReason.loggedOut;
      if (reconnect) startBot();
    }    
    if (connection === 'open') {
      const user = sock.user;
      phoneNumber = user?.id?.split(':')[0];
      console.log(`\n✅ ${botName} Connected!`);
      console.log(`👤 Logged in as: ${user?.name || phoneNumber}`);
      console.log(`🤖 ${botName} READY!\n`);
      
      fs.writeFileSync('./author.json', JSON.stringify({
        phoneNumber, botName, connectedAt: new Date().toISOString()
      }, null, 2));
      
      isRunning = true;
      runMenu();
    }
  });
  
  sock.ev.on('creds.update', saveCreds);
  
  // ✅ Store incoming messages for reply functionality
  sock.ev.on('messages.upsert', async ({ messages }) => {
    const m = messages[0];
    if (!m.message || m.key.fromMe) return;
    
    const type = getContentType(m.message);
    const content = m.message[type]?.text || m.message[type]?.caption || '';
    
    // Store message for reply
    if (m.key.remoteJid && m.key.participant) {
      storeMessage(m.key.remoteJid, m.key.participant, m);
    } else if (m.key.remoteJid) {
      storeMessage(m.key.remoteJid, m.key.remoteJid, m);
    }
    
    console.log(`📨 From ${m.key.remoteJid}: ${content.substring(0, 40)}...`);
  });
}

// Stop loop command
rl.on('line', (input) => {
  if (input.toLowerCase() === 'stop') {
    console.log('\n⏹️ Stopping loop...');
    stopLoop = true;
  }
});

process.on('uncaughtException', err => console.error('⚠️ Exception caught:', err.message));
process.on('unhandledRejection', (reason) => console.error('⚠️ Rejection caught:', reason));

startBot().catch(console.error);
process.on('SIGINT', async () => {
  console.log('\n🛑 Shutting down...');
  stopLoop = true;
  if (sock) await sock.logout();
  rl.close();
  process.exit(0);
});

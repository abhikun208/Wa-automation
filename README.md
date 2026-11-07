# Wa-automation
aap ek WhatsApp ke लिए एक GODLIKE MD Bot बना do and bot ka naam wa-fighter bot जो bot-hosting.net पर चलेगा। यह 4 फाइलों का setup होगा: and author wali file automatic create ho jab device link ho tab 

📁 Files Created:
File	Purpose
package.json	Dependencies (@whiskeysockets/baileys, qrcode-terminal, etc.)
index.js	Main bot code - सारा logic इसमें है
config.json	Bot configuration
file.txt	यहाँ पर वो messages लिखें जो send करने हैं
README.md	Setup instructions
🚀 bot-hosting.net पर Setup कैसे करें:
1. Files Upload करें:
package.json
index.js
config.json
file.txt

2. Terminal में Commands:
termux me jaa karke START BOTTOM par click kar do automatic run ho jayega NOT NEED TO TYPE NPM INSTALL AND NPM START O SAB INDEX FILE ME HOGA THAN

3. whatsapl link device Code करें:
Terminal में number dalne ke baad ek  Code दिखेगा
WhatsApp > Settings > Linked Devices > Link a Device and link with phone number instead and code ko enter करें mobile number dal karke pair karne ka hoga isme 
GODLIKE MD BOT WhatsApp Connected ✅
WA-FIGHTER BOT AVAILABLE 

and connect hone ke baad usme Mera naam.bhi dikhega terminal par and fir uske niche show hoga 
📱 Bot Menu:
[1] Send Personal Message (DM)
[2] Send Message to WhatsApp Group

Option 1 (DM) के लिए पूछेगा: Option 1 dabne ke baad show upwr ho show karega 
📊 How many targets: (ex: 1)
📞 Target Number:  (ex: 91-9876543210)
Target Name: (ex: haters name ) 
📁 File Path: (ex: file.txt)
⏱️ Delay (seconds): (delay in second )

Option 2 (Group) के लिए पूछेगा: opention 2 dabne ke baad sab uper hi show marega GRP uid kr group jid 
Option 2 group kenkiye choose krta hy to bot automatic hi jitne number par group rahega un sabka hi group uidl shkw kr dega fir TARGER puchhega) [ hume bs group ka uid copy ksrke dalna yai bs ) than next process 
📊 How many group targets: (ex: 1) 
👥Group UID: (ex: 123456789012345@g.us)
Target Number: (ex: 91-9876543210 ) 
TARGET Name: (ex : haters name or number for.mantion ) 
📁 File Path: (ex: file.txt)
⏱️ Delay (seconds): (ex: delay in second)

📝 file.txt  jo msg hoga o serial ( line wise jayega ) first target ke naam than msg and than emoji
Target name + file. Txt se ek msg + emoji bilkul same hona chahiye and msg loops me chale jab msh khatam jo jaye tab and again start hone ke baad word 2 time repit ho jaye jab ye khayam to 3 timr and same 4 time and same 5 tkme ans match bhi include ho and ye bhi khayam to sab apas me. Mil karke new word bann jaye but file ke msg me. Hi mike and. Msg chang na. Ho bs

For personal : ager koi msg nahi hai to normal. Jayega msh ager target ne msg send kr diya to msg.Reply () hoha send tak msg send ho automatic hi msg.reply hota rahw 
(Msg formate: targer name + file. Txt se. Msg + emojii )

For group : uper ko follow krte kake hi jab targer msg kare tab uska recent msg msg.reply ()and jab tak msg send ho automatic hi msg.reply hota rahw 
(Targer name + file.txt msg + emojie)
GRP me sirf targer ka hi msg.reply ho koi rendom ko nahi jo targer hai sief use @idmantion.reply ans msg.reply both jo work kar jaye

⚠️ Important:
Number के साथ Country Code जरूर लगाएं (91 for India)
Delay accuret delay
Session auth_info/ folder में save होगी
Bot run 24/7 non stop work
Bot not stop automatic ager bothosting hata bhi diya run krke tab bhi chalna chahiye and automatic msg send nahi rukna. Chahiye
24/7 Uptime

| FIXED - Exact seconds (0=spam, 5=5sec, 60=1min) |
| 😀 Emoji at start | - Now at END of message
Massage reply`{ quoted: msg }` proper format |
| | FIXED - 24/7 keep-alive
| ADDED - `/stop`, `/add`, `/addgc`, `/list`
Click ▶️ START in Terminal
- ✅ `prestart` script auto-runs `npm install`
- ✅ Then auto-runs `node index.js`
- ❌ No commands to type!

Message Format (Emoji at END + Reply)


### For DM:
```
Terminal:
👤 Target Name: RivalKing
📞 Number: 919876543210
📁 File: file.txt
⏱️ Delay: 5


file.txt:
Hello, this is automated!
You are targeted now!


✅ Sent (Line-by-line, with reply + emoji at END):
(reply:Hi) RivalKing Hello, this is automated! 🔥
(reply:Ok) RivalKing You are targeted now! ⚡
```


### For Group:
```
Terminal:
👥 Group: 120363XXX@g.us
📞 Target: 919876543210
👤 Name: RivalKing


✅ Sent:
(reply:Hi) @919876543210 RivalKing Hello, this is automated! 🔥
(reply:Ok) @919876543210 RivalKing You are targeted now! ⚡
```
Auto Features


| Feature | Description |
|---------|-------------|
| 🔁 Infinite Loop | file.txt खत्म → auto-restart (कभी नहीं रुकेगा) |
| 🔤 Text Effects | Normal → Double → Triple → Quad → Math → Repeat |
| 😀 Emoji at END | हर मैसेज के बाद नया इमोजी: `message 🔥` |
| 💬 Auto Reply | Target का recent message हो तो `{ quoted: msg }` से reply |
| 👤 Auto Name Prefix | file.txt में `{name}` की जरूरत नहीं - नाम ऑटो जुड़ता है |
| @ Mention (Group) | Group में टारगेट को @mention + reply |
| 📄 Line-by-Line | file.txt की हर लाइन एक-एक करके सीरियल में |
| ⚡ Exact Delay | 0=spam, 1=1sec, 5=5sec, 60=1min - जैसा डालो वैसा गैप |
| 🔄 24/7 Uptime | टर्मिनल बंद/मोबाइल ऑफ - बॉट चलता रहेगा |
अब सभी टारगेट्स को जाएगा | all target



const {
    default: makeWASocket,
    useMultiFileAuthState,
    DisconnectReason,
    downloadContentFromMessage
} = require("@whiskeysockets/baileys")

const fs = require("fs")
const sharp = require("sharp")
const axios = require("axios")

const prefix = "."

async function startBot() {

    const { state, saveCreds } =
        await useMultiFileAuthState("session")

    const sock = makeWASocket({
        auth: state,
        printQRInTerminal: true,
        syncFullHistory: false,
        markOnlineOnConnect: true,
        browser: ['Ubuntu', 'Chrome', '20.0.04']
    })

    // =========================
    // PAIRING CODE
    // =========================

    if (!sock.authState.creds.registered) {

        setTimeout(async () => {

            const code =
                await sock.requestPairingCode(
                    "6285141686849"
                )

            console.log(
                `PAIRING CODE: ${code}`
            )

        }, 3000)
    }

   
   
    // =========================
    // REACT
    // =========================



    async function react(jid, key, emoji) {

        try {

            await sock.sendMessage(jid, {
                react: {
                    text: emoji,
                    key
                }
            })

        } catch (e) {

            console.log("React error:", e)
        }
    }

    // =========================
    // TYPING
    // =========================

    async function kirimTyping(jid) {

        try {

            await sock.sendPresenceUpdate(
                "composing",
                jid
            )

            await new Promise(resolve =>
                setTimeout(resolve, 2000)
            )

        } catch (e) {

            console.log("Typing error:", e)
        }
    }

    // =========================
    // SAVE SESSION
    // =========================

    sock.ev.on("creds.update", saveCreds)

    // =========================
    // CONNECTION
    // =========================

    sock.ev.on(
        "connection.update",
        async (update) => {

            const {
                connection,
                lastDisconnect,
                qr
            } = update





            // CONNECT
            if (connection === "open") {

                console.log(
                    "Bot berhasil connect ✅"
                )
            }

            // DISCONNECT
            if (connection === "close") {

                console.log(
                    "Koneksi putus ❌"
                )

                const shouldReconnect =
                    lastDisconnect?.error
                        ?.output?.statusCode !==
                    DisconnectReason.loggedOut

                if (shouldReconnect) {

                    startBot()
                }
            }
        })

    // =========================
    // MESSAGE
    // =========================

    sock.ev.on(
        "messages.upsert",
        async ({ messages, type }) => {

            try {

                if (type !== "notify") return

                const msg = messages[0]

                if (!msg.message) return

                if (msg.key.fromMe) return

                const from =
                    msg.key.remoteJid

                const text =
                    msg.message?.conversation ||
                    msg.message
                        ?.extendedTextMessage
                        ?.text ||
                    msg.message
                        ?.imageMessage
                        ?.caption ||
                    ""

                console.log(
                    "Pesan masuk:",
                    text
                )

                if (!text.startsWith(prefix))
                    return

                const command =
                    text
                        .slice(1)
                        .split(" ")[0]
                        .toLowerCase()

                const args =
                    text
                        .trim()
                        .split(/ +/)
                        .slice(1)

                // =========================
                // COMMAND
                // =========================

                switch (command) {

                    // =========================
                    // PING
                    // =========================

                    case "ping": {

                        await react(
                            from,
                            msg.key,
                            "📡"
                        )

                        await kirimTyping(from)

                        await sock.sendMessage(
                            from,
                            {
                                text:
                                    "pong 🗿"
                            }
                        )

                        await react(
                            from,
                            msg.key,
                            "✅"
                        )
                    }
                        break

                    // =========================
                    // HI
                    // =========================

                    case "hi": {

                        await react(
                            from,
                            msg.key,
                            "👋"
                        )

                        await kirimTyping(from)

                        await sock.sendMessage(
                            from,
                            {
                                text:
                                    "halo bang 😹"
                            }
                        )

                        await react(
                            from,
                            msg.key,
                            "😎"
                        )
                    }
                        break

                    // =========================
                    // PAGI
                    // =========================

                    case "pagi": {

                        await react(
                            from,
                            msg.key,
                            "🌞"
                        )

                        await kirimTyping(from)

                        await sock.sendMessage(
                            from,
                            {
                                text:
                                    "selamat pagi 🌞 jangan lupa ngoding biar error 😭"
                            }
                        )

                        await react(
                            from,
                            msg.key,
                            "☕"
                        )
                    }
                        break

                    // =========================
                    // MALAM
                    // =========================

                    case "malam": {

                        await react(
                            from,
                            msg.key,
                            "🌙"
                        )

                        await kirimTyping(from)

                        await sock.sendMessage(
                            from,
                            {
                                text:
                                    "selamat malam 🌙 semoga syntax lu gak merah"
                            }
                        )

                        await react(
                            from,
                            msg.key,
                            "💤"
                        )
                    }
                        break

                    // =========================
                    // OWNER
                    // =========================

                    case "owner": {

                        await react(
                            from,
                            msg.key,
                            "👑"
                        )

                        await kirimTyping(from)

                        await sock.sendMessage(
                            from,
                            {
                                text:
                                    `👑 OWNER BOT

Nama: Darren
Status: Sigma Developer 😎`
                            }
                        )

                        await react(
                            from,
                            msg.key,
                            "🔥"
                        )
                    }
                        break

                    // =========================
                    // RULES
                    // =========================

                    case "rules": {

                        await react(
                            from,
                            msg.key,
                            "📜"
                        )

                        await kirimTyping(from)

                        await sock.sendMessage(
                            from,
                            {
                                text:
                                    `📜 RULES BOT

• jangan spam
• jangan bug bot
• jangan toxic
• jangan call bot 😭

langgar = mampus 😹`
                            }
                        )

                        await react(
                            from,
                            msg.key,
                            "✅"
                        )
                    }
                        break

                    // =========================
                    // SCRIPT
                    // =========================

                    case "script": {

                        await react(
                            from,
                            msg.key,
                            "💻"
                        )

                        await kirimTyping(from)

                        await sock.sendMessage(
                            from,
                            {
                                text:
                                    `💻 SCRIPT BOT

Base:
Baileys Multi Device

Developer:
Darren 😎`
                            }
                        )

                        await react(
                            from,
                            msg.key,
                            "🔥"
                        )
                    }
                        break

                    // =========================
                    // SAY
                    // =========================

                    case "say": {

                        const kata =
                            args.join(" ")

                        if (!kata)
                            return sock.sendMessage(
                                from,
                                {
                                    text:
                                        "contoh:\n.say halo"
                                }
                            )

                        await react(
                            from,
                            msg.key,
                            "🗣️"
                        )

                        await kirimTyping(from)

                        await sock.sendMessage(
                            from,
                            {
                                text: kata
                            }
                        )

                        await react(
                            from,
                            msg.key,
                            "✅"
                        )
                    }
                        break

                    // =========================
                    // AI
                    // =========================

                    case "ai": {

                        const pertanyaan =
                            args.join(" ")

                        if (!pertanyaan)
                            return sock.sendMessage(
                                from,
                                {
                                    text:
                                        `Contoh:
    .ai halo`
                                }
                            )

                        await react(
                            from,
                            msg.key,
                            "⏳"
                        )

                        await kirimTyping(from)

                        try {

                            const res =
                                await axios.get(
                                    "https://api.simsimi.vn/v2/simtalk",
                                    {
                                        params: {
                                            text: pertanyaan,
                                            lc: "id"
                                        }
                                    }
                                )

                            const hasil =
                                res.data.message

                            await sock.sendMessage(
                                from,
                                {
                                    text:
                                        `🤖 AI RESPONSE

${hasil}`
                                }
                            )

                            await react(
                                from,
                                msg.key,
                                "✅"
                            )

                        } catch (e) {

                            console.log(e)

                            await sock.sendMessage(
                                from,
                                {
                                    text:
                                        "AI lagi error 😭"
                                }
                            )
                        }
                    }
                        break




                    // =========================
                    // JAM
                    // =========================

                    case "jam": {

                        await react(
                            from,
                            msg.key,
                            "⏳"
                        )

                        await kirimTyping(from)

                        const waktu =
                            new Date()
                                .toLocaleString(
                                    "id-ID",
                                    {
                                        timeZone:
                                            "Asia/Jakarta"
                                    }
                                )

                        await sock.sendMessage(
                            from,
                            {
                                text:
                                    `⏰ WIB: ${waktu}`
                            }
                        )

                        await react(
                            from,
                            msg.key,
                            "🕒"
                        )
                    }
                        break

                    // =========================
                    // RUNTIME
                    // =========================

                    case "runtime": {

                        await react(
                            from,
                            msg.key,
                            "⚡"
                        )

                        await kirimTyping(from)

                        const runtime =
                            process.uptime()

                        await sock.sendMessage(
                            from,
                            {
                                text:
                                    `🤖 Bot aktif selama ${runtime.toFixed(0)} detik`
                            }
                        )

                        await react(
                            from,
                            msg.key,
                            "🔥"
                        )
                    }
                        break

                    // =========================
                    // STICKER
                    // =========================

                    case "sticker": {

                        if (
                            !msg.message
                                ?.imageMessage
                        )
                            return sock.sendMessage(
                                from,
                                {
                                    text:
                                        "Kirim gambar sambil ketik .sticker"
                                }
                            )

                        await react(
                            from,
                            msg.key,
                            "🖼️"
                        )

                        await kirimTyping(from)

                        const stream =
                            await downloadContentFromMessage(
                                msg.message
                                    .imageMessage,
                                "image"
                            )

                        let buffer =
                            Buffer.from([])

                        for await (
                            const chunk
                            of stream
                        ) {

                            buffer =
                                Buffer.concat([
                                    buffer,
                                    chunk
                                ])
                        }

                        const sticker =
                            await sharp(buffer)
                                .webp()
                                .toBuffer()

                        await sock.sendMessage(
                            from,
                            {
                                sticker:
                                    sticker
                            }
                        )

                        await react(
                            from,
                            msg.key,
                            "✨"
                        )
                    }
                        break

                    // =========================
                    // Brat 
                    // =========================


                    case "brat": {

                        const teks =
                            args.join(" ")

                        if (!teks)
                            return sock.sendMessage(
                                from,
                                {
                                    text:
                                        "contoh:\n.brat halo"
                                }
                            )

                        await react(
                            from,
                            msg.key,
                            "🎨"
                        )

                        await kirimTyping(from)

                        try {

                            const url =
                                `https://brat.caliphdev.com/api/brat?text=${encodeURIComponent(teks)}`

                            const res =
                                await axios.get(
                                    url,
                                    {
                                        responseType:
                                            "arraybuffer"
                                    }
                                )

                            await sock.sendMessage(
                                from,
                                {
                                    sticker:
                                        Buffer.from(
                                            res.data
                                        )
                                }
                            )

                            await react(
                                from,
                                msg.key,
                                "🔥"
                            )

                        } catch (e) {

                            console.log(e)

                            await sock.sendMessage(
                                from,
                                {
                                    text:
                                        "brat error 😭"
                                }
                            )
                        }
                    }
                        break

                    // =========================
                    // MENU
                    // =========================


                    case "menu": {

                        await react(
                            from,
                            msg.key,
                            "📖"
                        )

                        await kirimTyping(from)

                        await sock.sendMessage(
                            from,
                            {

                                image:
                                    fs.readFileSync(
                                        "./asset/menu.png"
                                    ),

                                caption:
                                    `
╭━━━〔 RENZZ BOT 〕━━━⬣

👑 OWNER : Darren
🤖 BOT : ACTIVE
⚡ SPEED : FAST
🔥 MODE : PUBLIC

╭─❍ MENU
│ ➜ .ping
│ ➜ .hi
│ ➜ .pagi
│ ➜ .malam
│ ➜ .owner
│ ➜ .rules
│ ➜ .script
│ ➜ .say
│ ➜ .ai
│ ➜ .jam
│ ➜ .runtime
│ ➜ .sticker
│ ➜ .menu
│ ➜ .brat
╰──────────⬣

> Powered By Darren 😹
`,

                                mentions: [
                                    msg.key
                                        .participant
                                    || from
                                ]

                            })

                        await react(
                            from,
                            msg.key,
                            "✅"
                        )
                    }
                        break
                }

            } catch (err) {

                console.log(
                    "Error:",
                    err
                )
            }
        })
}

startBot()
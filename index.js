const {
    default: makeWASocket,
    useMultiFileAuthState,
    DisconnectReason,
    downloadContentFromMessage
} = require("@whiskeysockets/baileys")

const qrcode = require("qrcode-terminal")
const fs = require("fs")
const sharp = require("sharp")

const prefix = "."

async function startBot() {

    const { state, saveCreds } =
        await useMultiFileAuthState("session")

    const sock = makeWASocket({
        auth: state,
        printQRInTerminal: false
    })

    // FUNCTION REACT
    async function react(jid, key, emoji) {

        await sock.sendMessage(jid, {
            react: {
                text: emoji,
                key
            }
        })
    }

    // FUNCTION TYPING
    async function kirimTyping(jid) {

        await sock.sendPresenceUpdate(
            "composing",
            jid
        )

        await new Promise(resolve =>
            setTimeout(resolve, 2000)
        )
    }

    // SAVE SESSION
    sock.ev.on("creds.update", saveCreds)

    // CONNECTION
    sock.ev.on("connection.update", async (update) => {

        const {
            connection,
            lastDisconnect,
            qr
        } = update

        // QR
        if (qr) {

            console.log("Scan QR ini:\n")

            qrcode.generate(qr, {
                small: true
            })
        }

        // CONNECT
        if (connection === "open") {

            console.log("Bot berhasil connect ✅")
        }

        // DISCONNECT
        if (connection === "close") {

            console.log("Koneksi putus ❌")

            const shouldReconnect =
                lastDisconnect?.error?.output?.statusCode !==
                DisconnectReason.loggedOut

            if (shouldReconnect) {
                startBot()
            }
        }
    })

    // MESSAGE
    sock.ev.on("messages.upsert", async ({ messages }) => {

        try {

            const msg = messages[0]

            if (!msg.message) return

            const from = msg.key.remoteJid

            const text =
                msg.message?.conversation ||
                msg.message?.extendedTextMessage?.text ||
                msg.message?.imageMessage?.caption ||
                ""

            const isCmd =
                text.startsWith(prefix)

            const command =
                isCmd
                ? text.slice(1).split(" ")[0].toLowerCase()
                : ""

            const args =
                text.trim().split(/ +/).slice(1)

            console.log("Pesan:", text)

            switch(command) {

                // PING
                case "ping": {

                    await react(
                        from,
                        msg.key,
                        "📡"
                    )

                    await kirimTyping(from)

                    await sock.sendMessage(from, {
                        text: "pong 🗿"
                    })

                    await react(
                        from,
                        msg.key,
                        "✅"
                    )
                }
                break

                // HI
                case "hi": {

                    await react(
                        from,
                        msg.key,
                        "👋"
                    )

                    await kirimTyping(from)

                    await sock.sendMessage(from, {
                        text: "halo bang 😹"
                    })

                    await react(
                        from,
                        msg.key,
                        "😎"
                    )
                }
                break

                // PAGI
                case "pagi": {

                    await react(
                        from,
                        msg.key,
                        "🌞"
                    )

                    await kirimTyping(from)

                    await sock.sendMessage(from, {
                        text:
"selamat pagi 🌞 jangan lupa ngoding biar error 😭"
                    })

                    await react(
                        from,
                        msg.key,
                        "☕"
                    )
                }
                break

                // MALAM
                case "malam": {

                    await react(
                        from,
                        msg.key,
                        "🌙"
                    )

                    await kirimTyping(from)

                    await sock.sendMessage(from, {
                        text:
"selamat malam 🌙 semoga syntax lu gak merah"
                    })

                    await react(
                        from,
                        msg.key,
                        "💤"
                    )
                }
                break

                // OWNER
                case "owner": {

                    await react(
                        from,
                        msg.key,
                        "👑"
                    )

                    await kirimTyping(from)

                    await sock.sendMessage(from, {
                        text:
`👑 OWNER BOT

Nama: Darren
Status: Sigma Developer 😎`
                    })

                    await react(
                        from,
                        msg.key,
                        "🔥"
                    )
                }
                break

                // SAY
                case "say": {

                    const kata =
                        args.join(" ")

                    if (!kata)
                        return sock.sendMessage(from, {
                            text:
"contoh:\n.say halo"
                        })

                    await react(
                        from,
                        msg.key,
                        "🗣️"
                    )

                    await kirimTyping(from)

                    await sock.sendMessage(from, {
                        text: kata
                    })

                    await react(
                        from,
                        msg.key,
                        "✅"
                    )
                }
                break

                // AI
                case "ai": {

                    const pertanyaan =
                        args.join(" ")

                    if (!pertanyaan)
                        return sock.sendMessage(from, {
                            text:
`Contoh:
.ai halo
.ai siapa owner
.ai ngoding susah gak`
                        })

                    await react(
                        from,
                        msg.key,
                        "⏳"
                    )

                    await kirimTyping(from)

                    await new Promise(resolve =>
                        setTimeout(resolve, 2500)
                    )

                    let hasil = ""

                    const lower =
                        pertanyaan.toLowerCase()

                    if (
                        lower.includes("halo")
                    ) {

                        hasil =
"halo juga bang 😹"

                    } else if (
                        lower.includes("owner")
                    ) {

                        hasil =
"owner gw Darren 😎"

                    } else if (
                        lower.includes("ngoding")
                    ) {

                        hasil =
"ngoding itu 10% bikin fitur 90% nyari error 😭"

                    } else if (
                        lower.includes("robot")
                    ) {

                        hasil =
"robot bakal kuasai dunia setelah npm install selesai 😹"

                    } else {

                        const jawaban = [

                            "menarik juga 🗿",

                            "gw setuju sih 😹",

                            "itu rumit bang",

                            "coba tanya google 😭",

                            "manusia memang aneh",

                            "bot juga bingung",

                            "otak bot gw panas 🔥"
                        ]

                        hasil =
                            jawaban[
                                Math.floor(
                                    Math.random() *
                                    jawaban.length
                                )
                            ]
                    }

                    await sock.sendMessage(from, {
                        text:
`🤖 AI RESPONSE

${hasil}`
                    })

                    await react(
                        from,
                        msg.key,
                        "🤖"
                    )
                }
                break

                // JAM
                case "jam": {

                    await react(
                        from,
                        msg.key,
                        "⏳"
                    )

                    await kirimTyping(from)

                    const waktu =
                        new Date()
                        .toLocaleTimeString(
                            "id-ID",
                            {
                                timeZone:
                                "Asia/Jakarta"
                            }
                        )

                    await sock.sendMessage(from, {
                        text:
`⏰ Sekarang jam ${waktu}`
                    })

                    await react(
                        from,
                        msg.key,
                        "🕒"
                    )
                }
                break

                // RUNTIME
                case "runtime": {

                    await react(
                        from,
                        msg.key,
                        "⚡"
                    )

                    await kirimTyping(from)

                    const runtime =
                        process.uptime()

                    await sock.sendMessage(from, {
                        text:
`🤖 Bot aktif selama ${runtime.toFixed(0)} detik`
                    })

                    await react(
                        from,
                        msg.key,
                        "🔥"
                    )
                }
                break

                // STICKER
                case "sticker": {

                    if (!msg.message?.imageMessage)
                        return sock.sendMessage(from, {
                            text:
"Kirim gambar sambil ketik .sticker"
                        })

                    await react(
                        from,
                        msg.key,
                        "🖼️"
                    )

                    await kirimTyping(from)

                    const stream =
                        await downloadContentFromMessage(
                            msg.message.imageMessage,
                            "image"
                        )

                    let buffer =
                        Buffer.from([])

                    for await (const chunk of stream) {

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

                    await sock.sendMessage(from, {
                        sticker: sticker
                    })

                    await react(
                        from,
                        msg.key,
                        "✨"
                    )
                }
                break

                // MENU
                case "menu": {

                    await react(
                        from,
                        msg.key,
                        "📖"
                    )

                    await kirimTyping(from)

                    await sock.sendMessage(from, {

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
│ ➜ .say
│ ➜ .ai
│ ➜ .jam
│ ➜ .runtime
│ ➜ .sticker
│ ➜ .menu
╰──────────⬣

> Powered By Darren 😹
`,

                        mentions: [
                            msg.key.participant || from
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

            console.log("Error:", err)
        }
    })
}

startBot()
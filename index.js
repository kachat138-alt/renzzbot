const {
    default: makeWASocket,
    useMultiFileAuthState,
    DisconnectReason,
    downloadContentFromMessage
} = require("@whiskeysockets/baileys")

const qrcode = require("qrcode-terminal")
const fs = require("fs")
const sharp = require("sharp")

async function startBot() {

    const { state, saveCreds } =
        await useMultiFileAuthState("session")

    const sock = makeWASocket({
        auth: state,
        printQRInTerminal: false
    })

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

        // QR CODE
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

            console.log("Koneksi putus")

            const shouldReconnect =
                lastDisconnect?.error?.output?.statusCode !==
                DisconnectReason.loggedOut

            if (shouldReconnect) {
                startBot()
            }
        }
    })

    // MESSAGE EVENT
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

            console.log("Pesan masuk:", text)

            // AUTO REACT RANDOM
            const reactions = [
                "🔥",
                "😹",
                "🗿",
                "⚡",
                "💀",
                "🚀",
                "🤖"
            ]

            const randomReact =
                reactions[
                    Math.floor(
                        Math.random() * reactions.length
                    )
                ]

            await sock.sendMessage(from, {
                react: {
                    text: randomReact,
                    key: msg.key
                }
            })

            // PING
            if (text.toLowerCase() === "ping") {

                await kirimTyping(from)

                await sock.sendMessage(from, {
                    text: "pong 🗿"
                })
            }

            // HI
            if (text.toLowerCase() === "hi") {

                await kirimTyping(from)

                await sock.sendMessage(from, {
                    text: "halo bang 😹"
                })
            }

            // PAGI
            if (text.toLowerCase() === "pagi") {

                await kirimTyping(from)

                await sock.sendMessage(from, {
                    text: "selamat pagi 🌞 jangan lupa ngoding biar error 😹"
                })
            }

            // MALAM
            if (text.toLowerCase() === "malam") {

                await kirimTyping(from)

                await sock.sendMessage(from, {
                    text: "selamat malam 🌙 semoga syntax lu gak merah"
                })
            }

            // GANTENG
            if (text.toLowerCase() === "ganteng gak gw") {

                await kirimTyping(from)

                await sock.sendMessage(from, {
                    text: "lumayan lah 😹"
                })
            }

            // OWNER
            if (text.toLowerCase() === ".owner") {

                await kirimTyping(from)

                await sock.sendMessage(from, {
                    text: `
OWNER BOT 👑

Nama: Darren
Status: Sigma Developer
`
                })
            }

            // SAY
            if (text.startsWith(".say ")) {

                await kirimTyping(from)

                const kata = text.slice(5)

                await sock.sendMessage(from, {
                    text: kata
                })
            }

            // AI RANDOM
            if (text.toLowerCase() === ".ai") {

                await kirimTyping(from)

                const jawaban = [
                    "gw setuju 😹",
                    "gak tau bang 🗿",
                    "coba tanya google 😭",
                    "menarik juga",
                    "syntax lu aman gak?",
                    "anjir lucu 😹",
                    "bot juga capek bang 😭"
                ]

                const random =
                    jawaban[
                        Math.floor(
                            Math.random() * jawaban.length
                        )
                    ]

                await sock.sendMessage(from, {
                    text: random
                })
            }

            // JAM
            if (text.toLowerCase() === ".jam") {

                await kirimTyping(from)

                const waktu =
                    new Date().toLocaleTimeString("id-ID")

                await sock.sendMessage(from, {
                    text: `⏰ Sekarang jam ${waktu}`
                })
            }

            // RUNTIME
            if (text.toLowerCase() === ".runtime") {

                await kirimTyping(from)

                const runtime =
                    process.uptime()

                await sock.sendMessage(from, {
                    text:
`Bot aktif selama ${runtime.toFixed(0)} detik`
                })
            }

            // STICKER
            if (
                text.toLowerCase() === ".sticker" &&
                msg.message?.imageMessage
            ) {

                await kirimTyping(from)

                const stream =
                    await downloadContentFromMessage(
                        msg.message.imageMessage,
                        "image"
                    )

                let buffer = Buffer.from([])

                for await (const chunk of stream) {

                    buffer = Buffer.concat([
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
            }

            // MENU IMAGE
            if (text.toLowerCase() === ".menu") {

                await kirimTyping(from)

                await sock.sendMessage(from, {

                    image: fs.readFileSync("./asset/menu.png"),

                    caption: `
╭━━━〔 RENZZ BOT 〕━━━⬣

👑 OWNER : Darren
🤖 BOT : ACTIVE
⚡ SPEED : FAST
🔥 MODE : PUBLIC

╭─❍ MENU
│ ➜ ping
│ ➜ hi
│ ➜ pagi
│ ➜ malam
│ ➜ ganteng gak gw
│ ➜ .ai
│ ➜ .jam
│ ➜ .menu
│ ➜ .owner
│ ➜ .runtime
│ ➜ .say
│ ➜ .sticker
╰──────────⬣

> Powered By Darren 😹
`,

                    mentions: [
                        msg.key.participant || from
                    ]

                })
            }

        } catch (err) {

            console.log("Error:", err)
        }
    })
}

startBot()
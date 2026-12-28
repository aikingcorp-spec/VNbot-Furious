# VNBot Furious

**VNBot Furious** is a very small VNBot client written in [Blood](https://blood-lang.org/). **Experimental:** Blood is still very new. Sign in with a test account and do not rely on it for real work.

[Tiếng Việt](README.md)

This is only the interface. Bots, data and AI stay on the [VNBot](https://github.com/aikingcorp-spec/VNBot) server you sign in to.

## What works

- Choose a VNBot server and sign in with a password or email code when available.
- Choose a bot, read and send messages, follow live replies and stop a reply.
- Switch between light and dark. The app uses English on English systems and Vietnamese elsewhere.
- Builds and runs on Linux x86-64.

## Next

1. Vietnamese, the VNBot logo and mascots, and every icon.
2. Trim it to sign-in, the bot list and the chat.
3. **A gate written in [Rattle](https://github.com/anthropics/rattle)** (Linux x86-64 only): a small program between the app and the server that checks what arrives before the app reads it. The aim is a proof that damaged data cannot crash it.
4. Windows and macOS.

## Build on Linux

You need Debian 13 or similar, `clang-19`, [Blood 0.0.25](https://github.com/anomalyco/blood/releases/tag/v0.0.25) and [wgpu-native v29](https://github.com/gfx-rs/wgpu-native/releases/tag/v29.0.1.1). See [scripts/build-linux.sh](scripts/build-linux.sh).

## License

[Apache 2.0](LICENSE). It started from Rakazo's client; see [NOTICE](NOTICE).

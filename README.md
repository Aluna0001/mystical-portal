# ✨ Mystical Portal

A small web app for tarot and astrology. Ask a question, draw a card from the full deck of 78,
and get a reading written by AI.

**Try it: [mysticalportal.dk](https://mysticalportal.dk)**

![A tarot reading for the card Page of Wands](docs/images/tarot.webp)

## What it does

- **Tarot:** draws a random card and asks Mistral AI to interpret it for your question.
- **Zodiac:** describes the twelve signs.
- **Cosmic Fortune:** writes one new fortune per sign each day.

Questions and readings are never stored. When you draw a new card or leave the page, the
reading is gone.

| Zodiac | Cosmic Fortune |
| --- | --- |
| ![The twelve zodiac signs](docs/images/zodiac.webp) | ![A daily fortune for Pisces](docs/images/fortune.webp) |

## Built with

- **Client:** Svelte 5 and Vite
- **Server:** Node.js 24 and Express 5
- **AI:** Mistral
- **Delivery:** Docker and GitHub Actions

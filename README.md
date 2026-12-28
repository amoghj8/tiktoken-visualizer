# Tiktoken Visualizer

A web-based tool to visualize how OpenAI's tokenizers encode and decode text. See exactly how your text gets broken down into tokens.

**Live Demo:** [tiktoken-visualizer.vercel.app](https://tiktoken-visualizer.vercel.app)

## Features

- **Encode Mode** - Enter text and see how it gets tokenized
  - Visual token display with color coding
  - Token count and character statistics
  - Detailed token ID mapping

- **Decode Mode** - Enter token IDs and convert back to text
  - Supports comma or space-separated IDs
  - Shows decoded output with token breakdown

- **Multiple Encodings**
  - `cl100k_base` - GPT-4, GPT-3.5-turbo
  - `p50k_base` - Codex
  - `r50k_base` - GPT-3
  - `o200k_base` - GPT-4o

## Tech Stack

- **Vite** - Build tool
- **js-tiktoken** - Pure JavaScript tiktoken implementation
- **Vercel** - Hosting & Analytics

## Local Development

```bash
# Install dependencies
npm install

# Start dev server
npm run dev

# Build for production
npm run build
```

## Deployment

This project is configured for Vercel. Push to `main` and it auto-deploys.

```bash
# Manual deploy
vercel --prod
```

## License

MIT

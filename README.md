# Migrating from Dockerfile to CNB-based app - Chromium Preview Renderer

This is an example of a Node.js application migrated from a Dockerfile to a CNB-based app. It uses Puppeteer with Chromium for basic rendering tasks like taking screenshots, generating PDFs, and converting HTML to images.

## Disclaimer

The author of this article makes any warranties about the completeness, reliability and accuracy of this information. **Any action you take upon the information of this website is strictly at your own risk**, and the author will not be liable for any losses and damages in connection with the use of the website and the information provided. **None of the items included in this repository form a part of the Heroku Services.**


## Features

- **Screenshot Service**: Take screenshots of web pages
- **PDF Generation**: Convert web pages to PDF documents
- **HTML to Image**: Convert HTML content to images
- **Health Check**: Monitor service status
- **Docker Ready**: Configured for containerized deployment

## API Endpoints

### Health Check
```
GET /health
```
Returns service status and configuration information.

### Screenshot
```
POST /screenshot
```
Body:
```json
{
  "url": "https://www.example.com",
  "width": 1920,
  "height": 1080,
  "fullPage": false,
  "quality": 80
}
```

### PDF Generation
```
POST /pdf
```
Body:
```json
{
  "url": "https://www.example.com",
  "width": 1920,
  "height": 1080,
  "format": "A4",
  "margin": {
    "top": "1cm",
    "right": "1cm",
    "bottom": "1cm",
    "left": "1cm"
  }
}
```

### HTML to Image
```
POST /html-to-image
```
Body:
```json
{
  "html": "<html><body><h1>Hello World</h1></body></html>",
  "width": 1920,
  "height": 1080,
  "quality": 80
}
```

## Development

### Prerequisites
- Node.js 18+
- Yarn package manager

### Installation
```bash
yarn install
```

### Development Mode
```bash
yarn dev
```

### Build
```bash
yarn build
```

### Production Start
```bash
yarn start
```

## Docker (locally)

The application is configured to build an OCI image and run locally as a Docker container:

### Build and Run
```bash
# create an OCI image for amd64/arm64
pack build my-preview-renderer-cnb-chromium --builder heroku/builder:24 --platform linux/amd64
  OR
pack build my-preview-renderer-cnb-chromium --builder heroku/builder:24 --platform linux/arm64

# run it locally for test
docker run -p 3000:3000 my-preview-renderer-cnb-chromium

# test
curl -X POST http://localhost:3000/pdf \
  -H "Content-Type: application/json" \
  -d '{
"url": "https://www.example.com",
"width": 1920,
"height": 1080,
"format": "A4",
"margin": {
"top": "1cm",
"right": "1cm",
"bottom": "1cm",
"left": "1cm"
}
}' --output doc.pdf
```

## Environment Variables

- `PORT`: Server port (default: 3000)
- `CHROME_BIN`: Path to Chrome executable (default: /usr/bin/google-chrome-stable)
- `TASK_TYPE`: Task type identifier (default: preview-image)
- `SOURCE_VERSION`: Source version identifier

## Configuration

The application uses several configuration files:

- `puppeteer.config.cjs`: Puppeteer browser configuration
- `tsconfig.json`: TypeScript compilation settings
- `package.json`: Node.js dependencies and scripts


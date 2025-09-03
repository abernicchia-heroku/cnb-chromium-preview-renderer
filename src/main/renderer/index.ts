import puppeteer, { Browser } from 'puppeteer';
import express, { Request, Response } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';


// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Puppeteer browser instance
let browser: Browser | null = null;

// Initialize Puppeteer browser
async function initializeBrowser(): Promise<void> {
  try {
    
    console.log('Initializing Puppeteer browser (renderer) ...');
    const puppeteerConfig = require('../../../puppeteer.config.cjs');
    browser = await puppeteer.launch(puppeteerConfig);

    console.log('Puppeteer browser initialized successfully');
  } catch (error) {
    console.error('Failed to initialize Puppeteer browser:', error);
    process.exit(1);
  }
}

// Health check endpoint
app.get('/health', (_req: Request, res: Response) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    taskType: process.env.TASK_TYPE || 'preview-image',
    sourceVersion: process.env.SOURCE_VERSION || 'unknown'
  });
});

// Screenshot endpoint
app.post('/screenshot', async (req: Request, res: Response) => {
  try {
    const { url, width = 1920, height = 1080, fullPage = false, quality = 80 } = req.body;

    if (!url) {
      return res.status(400).json({ error: 'URL is required' });
    }

    if (!browser) {
      return res.status(500).json({ error: 'Browser not initialized' });
    }

    const page = await browser.newPage();
    
    // Set viewport
    await page.setViewport({ width, height, deviceScaleFactor: 1 });
    
    // Navigate to URL
    await page.goto(url, { 
      waitUntil: 'networkidle2',
      timeout: 30000 
    });

    // Take screenshot
    const screenshot = await page.screenshot({
      type: 'jpeg',
      quality: quality,
      fullPage: fullPage
    });

    await page.close();

    res.setHeader('Content-Type', 'image/jpeg');
    res.setHeader('Content-Length', screenshot.length);
    res.send(screenshot);

  } catch (error) {
    console.error('Screenshot error:', error);
    return res.status(500).json({ 
      error: 'Failed to take screenshot',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// PDF generation endpoint
app.post('/pdf', async (req: Request, res: Response) => {
  try {
    const { 
      url, 
      width = 1920, 
      height = 1080, 
      format = 'A4',
      margin = { top: '1cm', right: '1cm', bottom: '1cm', left: '1cm' }
    } = req.body;

    if (!url) {
      return res.status(400).json({ error: 'URL is required' });
    }

    if (!browser) {
      return res.status(500).json({ error: 'Browser not initialized' });
    }

    const page = await browser.newPage();
    
    // Set viewport
    await page.setViewport({ width, height, deviceScaleFactor: 1 });
    
    // Navigate to URL
    await page.goto(url, { 
      waitUntil: 'networkidle2',
      timeout: 30000 
    });

    // Generate PDF
    const pdf = await page.pdf({
      format: format,
      margin: margin,
      printBackground: true,
      preferCSSPageSize: true
    });

    await page.close();

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Length', pdf.length);
    res.send(pdf);

  } catch (error) {
    console.error('PDF generation error:', error);
    return res.status(500).json({ 
      error: 'Failed to generate PDF',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// HTML to image endpoint
app.post('/html-to-image', async (req: Request, res: Response) => {
  try {
    const { html, width = 1920, height = 1080, quality = 80 } = req.body;

    if (!html) {
      return res.status(400).json({ error: 'HTML content is required' });
    }

    if (!browser) {
      return res.status(500).json({ error: 'Browser not initialized' });
    }

    const page = await browser.newPage();
    
    // Set viewport
    await page.setViewport({ width, height, deviceScaleFactor: 1 });
    
    // Set HTML content
    await page.setContent(html, { waitUntil: 'networkidle0' });

    // Take screenshot
    const screenshot = await page.screenshot({
      type: 'jpeg',
      quality: quality,
      fullPage: false
    });

    await page.close();

    res.setHeader('Content-Type', 'image/jpeg');
    res.setHeader('Content-Length', screenshot.length);
    res.send(screenshot);

  } catch (error) {
    console.error('HTML to image error:', error);
    return res.status(500).json({ 
      error: 'Failed to convert HTML to image',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// Graceful shutdown
process.on('SIGTERM', async () => {
  console.log('Received SIGTERM, shutting down gracefully...');
  if (browser) {
    await browser.close();
  }
  process.exit(0);
});

process.on('SIGINT', async () => {
  console.log('Received SIGINT, shutting down gracefully...');
  if (browser) {
    await browser.close();
  }
  process.exit(0);
});

// Start server
async function startServer(): Promise<void> {
  try {
    await initializeBrowser();
    
    app.listen(PORT, () => {
      console.log(`Preview renderer service started on port ${PORT}`);
      console.log(`Task type: ${process.env.TASK_TYPE || 'preview-image'}`);
      console.log(`Source version: ${process.env.SOURCE_VERSION || 'unknown'}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

// Start the application
startServer(); 
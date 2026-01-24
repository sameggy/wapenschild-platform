import { NextRequest, NextResponse } from 'next/server';
import puppeteer from 'puppeteer';
import { getColorById, getElementById, getValueById } from '@/lib/heraldry';
import type { Etymology } from '@/types/design';
import type { CoatOfArmsConfig, Blazon } from '@/types/heraldry';

interface GeneratePDFRequest {
  familyName: string;
  etymology: Etymology;
  config: CoatOfArmsConfig;
  blazon: Blazon;
  imageUrl: string;
  values: string[];
}

function generateHTML(data: {
  familyName: string;
  etymology: Etymology;
  config: CoatOfArmsConfig;
  blazon: Blazon;
  imageUrl: string;
  fieldColor: { name: { nl: string }; hex: string; heraldic: string; meaning: { nl: string } } | null;
  mainCharge: { name: { nl: string }; description?: { nl: string }; symbolism?: { nl: string } } | null;
  chiefElements: Array<{ id: string; name: { nl: string }; description?: { nl: string }; symbolism?: { nl: string } } | null>;
  valueNames: string[];
}): string {
  const { familyName, etymology, config, blazon, imageUrl, fieldColor, mainCharge, chiefElements, valueNames } = data;

  // Build elements list for slide 3
  const allElements = [];
  if (fieldColor) {
    allElements.push({
      name: 'Veld',
      description: `${fieldColor.name.nl} (${fieldColor.heraldic.toLowerCase()}) - ${fieldColor.meaning.nl.toLowerCase()}`
    });
  }
  if (mainCharge) {
    allElements.push({
      name: mainCharge.name.nl,
      description: mainCharge.description?.nl || mainCharge.symbolism?.nl || ''
    });
  }
  chiefElements.forEach(el => {
    if (el) {
      allElements.push({
        name: el.name.nl,
        description: el.description?.nl || el.symbolism?.nl || ''
      });
    }
  });

  // Get unique colors used
  const usedColors = [];
  if (fieldColor) {
    usedColors.push({
      name: fieldColor.name.nl,
      heraldic: fieldColor.heraldic,
      hex: fieldColor.hex,
      meaning: fieldColor.meaning.nl,
      isLight: fieldColor.hex === '#FFFFFF' || fieldColor.hex === '#FFD700'
    });
  }
  // Add Zilver and Goud as they're commonly used for charges
  usedColors.push({
    name: 'Zilver',
    heraldic: 'Argent',
    hex: '#E8E8E8',
    meaning: 'Zuiverheid, onschuld, wijsheid en vrede',
    isLight: true
  });
  usedColors.push({
    name: 'Goud',
    heraldic: 'Or',
    hex: '#B8860B',
    meaning: 'Wijsheid, edelmoedigheid, standvastigheid en rijkdom',
    isLight: false
  });

  return `
<!DOCTYPE html>
<html lang="nl">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Familiewapen ${familyName}</title>
  <link href="https://fonts.googleapis.com/css2?family=Source+Sans+Pro:wght@300;400;600;700&family=Source+Serif+Pro:wght@400;600;700&display=swap" rel="stylesheet">
  <style>
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }

    body {
      font-family: 'Source Sans Pro', -apple-system, BlinkMacSystemFont, sans-serif;
      color: #1a1a2e;
      line-height: 1.5;
      background: white;
    }

    /* 16:9 Slide format */
    .slide {
      width: 1920px;
      height: 1080px;
      padding: 80px 100px;
      page-break-after: always;
      position: relative;
      background: white;
      overflow: hidden;
    }

    .slide:last-child {
      page-break-after: auto;
    }

    /* Watermark in corner */
    .watermark {
      position: absolute;
      bottom: 40px;
      right: 50px;
      width: 50px;
      height: auto;
      opacity: 0.7;
    }

    /* Badge styles */
    .badge {
      display: inline-block;
      background: #e8eef7;
      color: #2c4a7c;
      font-size: 14px;
      font-weight: 600;
      padding: 8px 16px;
      border-radius: 4px;
      letter-spacing: 1px;
      margin-bottom: 20px;
    }

    /* Title styles */
    .title {
      font-family: 'Source Serif Pro', Georgia, serif;
      font-size: 64px;
      font-weight: 600;
      color: #2c4a7c;
      margin-bottom: 20px;
      line-height: 1.2;
    }

    .subtitle {
      font-family: 'Source Serif Pro', Georgia, serif;
      font-size: 42px;
      font-weight: 400;
      color: #2c4a7c;
      margin-bottom: 15px;
      text-decoration: underline;
      text-decoration-color: #2c4a7c;
      text-underline-offset: 8px;
    }

    /* ==================== SLIDE 1: Title ==================== */
    .slide-title {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 80px;
    }

    .slide-title .crest-container {
      flex: 0 0 500px;
      display: flex;
      justify-content: center;
      align-items: center;
    }

    .slide-title .crest-image {
      max-width: 450px;
      max-height: 700px;
      object-fit: contain;
    }

    .slide-title .content {
      flex: 1;
      padding-right: 50px;
    }

    .slide-title .family-title {
      font-family: 'Source Serif Pro', Georgia, serif;
      font-size: 72px;
      font-weight: 600;
      color: #2c4a7c;
      margin-bottom: 40px;
    }

    .slide-title .motto-latin {
      font-family: 'Source Serif Pro', Georgia, serif;
      font-style: italic;
      font-size: 32px;
      color: #333;
      margin-bottom: 15px;
    }

    .slide-title .motto-dutch {
      font-size: 26px;
      color: #555;
    }

    /* ==================== SLIDE 2: Etymology ==================== */
    .slide-etymology .content-area {
      max-width: 1400px;
    }

    .etymology-intro {
      font-size: 22px;
      color: #333;
      margin-bottom: 30px;
      line-height: 1.7;
    }

    .etymology-intro strong {
      color: #1a1a2e;
    }

    .etymology-components {
      margin: 30px 0;
    }

    .etymology-components ul {
      list-style: disc;
      margin-left: 30px;
    }

    .etymology-components li {
      font-size: 22px;
      margin-bottom: 15px;
      color: #333;
    }

    .etymology-components li strong {
      color: #1a1a2e;
    }

    .etymology-note {
      font-size: 20px;
      color: #555;
      margin-top: 30px;
    }

    /* ==================== SLIDE 3: Elements ==================== */
    .elements-intro {
      font-size: 20px;
      color: #555;
      margin-bottom: 40px;
      max-width: 1400px;
    }

    .elements-list {
      display: flex;
      flex-direction: column;
      gap: 0;
    }

    .element-item {
      display: flex;
      align-items: flex-start;
      padding: 25px 30px;
      border-bottom: 1px solid #e5e5e5;
      background: #fafbfc;
    }

    .element-item:nth-child(odd) {
      background: white;
    }

    .element-number {
      font-size: 28px;
      font-weight: 300;
      color: #2c4a7c;
      width: 60px;
      flex-shrink: 0;
    }

    .element-content h4 {
      font-size: 22px;
      font-weight: 600;
      color: #1a1a2e;
      margin-bottom: 5px;
    }

    .element-content p {
      font-size: 18px;
      color: #555;
    }

    .element-content p strong {
      color: #2c4a7c;
    }

    /* ==================== SLIDE 4: Colors ==================== */
    .slide-colors {
      display: flex;
      gap: 80px;
      align-items: flex-start;
    }

    .slide-colors .shield-container {
      flex: 0 0 400px;
      display: flex;
      justify-content: center;
      padding-top: 100px;
    }

    .slide-colors .shield-image {
      max-width: 350px;
      max-height: 500px;
      object-fit: contain;
    }

    .slide-colors .content {
      flex: 1;
    }

    .colors-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 20px;
      margin-top: 30px;
    }

    .color-card {
      padding: 30px;
      border-radius: 8px;
    }

    .color-card.full-width {
      grid-column: span 2;
    }

    .color-card h4 {
      font-size: 26px;
      font-weight: 600;
      margin-bottom: 15px;
    }

    .color-card p {
      font-size: 18px;
      line-height: 1.6;
      margin-bottom: 15px;
    }

    .color-card ul {
      list-style: disc;
      margin-left: 25px;
    }

    .color-card li {
      font-size: 17px;
      margin-bottom: 8px;
    }

    /* ==================== SLIDE 5: Symbols ==================== */
    .symbols-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 50px;
      margin-top: 40px;
    }

    .symbol-item {
      text-align: left;
    }

    .symbol-icon {
      width: 200px;
      height: 200px;
      border-radius: 50%;
      background: #e8eef7;
      display: flex;
      align-items: center;
      justify-content: center;
      margin-bottom: 25px;
      overflow: hidden;
    }

    .symbol-icon img {
      width: 70%;
      height: 70%;
      object-fit: contain;
    }

    .symbol-item h4 {
      font-family: 'Source Serif Pro', Georgia, serif;
      font-size: 28px;
      font-weight: 600;
      color: #1a1a2e;
      margin-bottom: 15px;
    }

    .symbol-item p {
      font-size: 17px;
      color: #444;
      line-height: 1.6;
    }

    .symbol-item p strong {
      color: #2c4a7c;
    }

    /* ==================== SLIDE 6: Motto ==================== */
    .slide-motto {
      display: flex;
      gap: 80px;
      align-items: flex-start;
    }

    .slide-motto .crest-container {
      flex: 0 0 420px;
      display: flex;
      justify-content: center;
      align-items: flex-start;
      padding-top: 0;
    }

    .slide-motto .crest-image {
      max-width: 400px;
      max-height: 650px;
      object-fit: contain;
    }

    .slide-motto .content {
      flex: 1;
    }

    .motto-header {
      font-family: 'Source Serif Pro', Georgia, serif;
      font-size: 42px;
      font-weight: 600;
      color: #2c4a7c;
      margin-bottom: 30px;
    }

    .motto-main {
      border-left: 4px solid #2c4a7c;
      padding-left: 30px;
      margin-bottom: 40px;
    }

    .motto-main .latin {
      font-family: 'Source Serif Pro', Georgia, serif;
      font-size: 48px;
      font-weight: 600;
      color: #2c4a7c;
      line-height: 1.3;
      margin-bottom: 15px;
    }

    .motto-main .translation {
      font-style: italic;
      font-size: 24px;
      color: #555;
    }

    .motto-sections {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 30px;
    }

    .motto-section {
      border-top: 3px solid #2c4a7c;
      padding-top: 20px;
    }

    .motto-section.full-width {
      grid-column: span 2;
      border-top-color: #2c4a7c;
    }

    .motto-section h4 {
      font-size: 22px;
      font-weight: 600;
      color: #1a1a2e;
      margin-bottom: 12px;
    }

    .motto-section p {
      font-size: 17px;
      color: #444;
      line-height: 1.6;
    }

    /* ==================== SLIDE 7: Blazon ==================== */
    .blazon-intro {
      font-size: 22px;
      color: #333;
      margin-bottom: 50px;
      max-width: 900px;
      line-height: 1.7;
    }

    .blazon-intro strong {
      color: #1a1a2e;
    }

    .blazon-box {
      border-left: 4px solid #2c4a7c;
      padding: 40px 50px;
      background: #fafbfc;
      max-width: 1000px;
    }

    .blazon-box h4 {
      font-family: 'Source Serif Pro', Georgia, serif;
      font-size: 32px;
      font-weight: 600;
      color: #2c4a7c;
      margin-bottom: 25px;
    }

    .blazon-box .blazon-text {
      font-family: 'Source Serif Pro', Georgia, serif;
      font-style: italic;
      font-size: 24px;
      color: #333;
      line-height: 1.6;
      margin-bottom: 30px;
    }

    .blazon-box .motto-line {
      font-size: 20px;
      color: #555;
    }

    .blazon-box .motto-line strong {
      color: #1a1a2e;
    }

    .blazon-box .motto-line em {
      font-style: italic;
    }

    .blazon-footer {
      position: absolute;
      bottom: 80px;
      left: 100px;
      right: 100px;
      display: flex;
      justify-content: center;
    }

    .blazon-footer img {
      width: 60px;
      height: auto;
      opacity: 0.6;
    }
  </style>
</head>
<body>

  <!-- SLIDE 1: Title -->
  <div class="slide slide-title">
    <div class="crest-container">
      ${imageUrl ? `<img src="${imageUrl}" alt="Wapenschild" class="crest-image">` : ''}
    </div>
    <div class="content">
      <h1 class="family-title">Familiewapen ${familyName}</h1>
      ${config.motto ? `
        <p class="motto-latin">${config.motto}</p>
        ${config.mottoTranslation ? `<p class="motto-dutch">${config.mottoTranslation}</p>` : ''}
      ` : ''}
    </div>
    ${imageUrl ? `<img src="${imageUrl}" alt="" class="watermark">` : ''}
  </div>

  <!-- SLIDE 2: Etymology -->
  <div class="slide slide-etymology">
    <div class="badge">ETYMOLOGIE</div>
    <h2 class="title">Oorsprong van de Naam ${familyName}</h2>
    <h3 class="subtitle">Betekenis</h3>

    <div class="content-area">
      <p class="etymology-intro">
        ${etymology?.meaning || `De naam ${familyName} heeft een rijke geschiedenis en betekenis.`}
      </p>

      ${etymology?.components && etymology.components.length > 0 ? `
        <div class="etymology-components">
          <ul>
            ${etymology.components.map(comp => `
              <li><strong>${comp.part}</strong>: ${comp.meaning}</li>
            `).join('')}
          </ul>
        </div>
      ` : ''}

      ${etymology?.language ? `
        <p class="etymology-note">Taal van oorsprong: ${etymology.language}</p>
      ` : ''}
    </div>
    ${imageUrl ? `<img src="${imageUrl}" alt="" class="watermark">` : ''}
  </div>

  <!-- SLIDE 3: Elements -->
  <div class="slide">
    <div class="badge">HERALDIEK</div>
    <h2 class="title">De Elementen van het Wapen</h2>

    <p class="elements-intro">
      Het familiewapen van ${familyName} is opgebouwd volgens de klassieke heraldische tradities,
      waarbij elk element zorgvuldig is gekozen om de familiegeschiedenis en waarden uit te dragen.
    </p>

    <div class="elements-list">
      ${allElements.map((el, i) => `
        <div class="element-item">
          <div class="element-number">${i + 1}</div>
          <div class="element-content">
            <h4>${el.name}</h4>
            <p>${el.description}</p>
          </div>
        </div>
      `).join('')}
    </div>
    ${imageUrl ? `<img src="${imageUrl}" alt="" class="watermark">` : ''}
  </div>

  <!-- SLIDE 4: Colors -->
  <div class="slide slide-colors">
    <div class="shield-container">
      ${imageUrl ? `<img src="${imageUrl}" alt="Wapenschild" class="shield-image">` : ''}
    </div>
    <div class="content">
      <div class="badge">SYMBOLIEK</div>
      <h2 class="title">De Kleuren en Hun Betekenis</h2>

      <div class="colors-grid">
        ${usedColors.map((color, i) => `
          <div class="color-card ${i === usedColors.length - 1 && usedColors.length % 2 === 1 ? 'full-width' : ''}"
               style="background-color: ${color.hex}; color: ${color.isLight ? '#1a1a2e' : 'white'};">
            <h4>${color.name}</h4>
            <p>${color.meaning}</p>
          </div>
        `).join('')}
      </div>
    </div>
    ${imageUrl ? `<img src="${imageUrl}" alt="" class="watermark">` : ''}
  </div>

  <!-- SLIDE 5: Symbols -->
  <div class="slide">
    <div class="badge">BETEKENIS</div>
    <h2 class="title">De Symbolen en Hun Diepere Betekenis</h2>

    <div class="symbols-grid">
      ${mainCharge ? `
        <div class="symbol-item">
          <div class="symbol-icon" style="background: ${fieldColor?.hex || '#e8eef7'};">
            <!-- Symbol placeholder -->
          </div>
          <h4>${mainCharge.name.nl}</h4>
          <p>${mainCharge.description?.nl || ''} ${mainCharge.symbolism?.nl ? `<br><br>Symbolisch staat dit voor <strong>${mainCharge.symbolism.nl.toLowerCase()}</strong>.` : ''}</p>
        </div>
      ` : ''}
      ${chiefElements.slice(0, 2).map(el => el ? `
        <div class="symbol-item">
          <div class="symbol-icon" style="background: ${fieldColor?.hex || '#e8eef7'};">
            <!-- Symbol placeholder -->
          </div>
          <h4>${el.name.nl}</h4>
          <p>${el.description?.nl || ''} ${el.symbolism?.nl ? `<br><br><strong>${el.symbolism.nl}</strong>` : ''}</p>
        </div>
      ` : '').join('')}
    </div>
    ${imageUrl ? `<img src="${imageUrl}" alt="" class="watermark">` : ''}
  </div>

  <!-- SLIDE 6: Motto -->
  <div class="slide slide-motto">
    <div class="crest-container">
      ${imageUrl ? `<img src="${imageUrl}" alt="Wapenschild" class="crest-image">` : ''}
    </div>
    <div class="content">
      <h2 class="motto-header">Het Motto: Kern van de Familiefilosofie</h2>

      ${config.motto ? `
        <div class="motto-main">
          <p class="latin">${config.motto.toUpperCase()}</p>
          ${config.mottoTranslation ? `<p class="translation">${config.mottoTranslation}</p>` : ''}
        </div>

        <div class="motto-sections">
          <div class="motto-section">
            <h4>Betekenis</h4>
            <p>Het motto drukt de kernwaarden van de familie ${familyName} uit en herinnert elke generatie aan de principes waarop de familie is gebouwd.</p>
          </div>
          <div class="motto-section">
            <h4>Erfgoed</h4>
            <p>Dit motto wordt doorgegeven van generatie op generatie als een leidraad voor het familieleven en de omgang met anderen.</p>
          </div>
          <div class="motto-section full-width">
            <h4>Verbondenheid</h4>
            <p>Het motto onderstreept de verbondenheid binnen de familie en met de gemeenschap.
            Samen staan we sterker, en door elkaar te ondersteunen bereiken we meer dan alleen.</p>
          </div>
        </div>
      ` : `
        <p style="font-size: 22px; color: #555;">Geen motto geselecteerd voor dit familiewapen.</p>
      `}
    </div>
    ${imageUrl ? `<img src="${imageUrl}" alt="" class="watermark">` : ''}
  </div>

  <!-- SLIDE 7: Blazon -->
  <div class="slide">
    <div class="badge">BLAZOEN</div>
    <h2 class="title">Heraldische Beschrijving</h2>

    <p class="blazon-intro">
      In de klassieke heraldische traditie wordt een wapen beschreven in een formele taal,
      het <strong>blazoen</strong>. Deze beschrijving vormt de officiële definitie van het familiewapen:
    </p>

    <div class="blazon-box">
      <h4>Blazoen in het Nederlands</h4>
      <p class="blazon-text">"${blazon.nl}"</p>
      ${config.motto ? `
        <p class="motto-line"><strong>Wapenspreuk:</strong> <em>${config.motto}</em></p>
      ` : ''}
    </div>

    <div class="blazon-footer">
      ${imageUrl ? `<img src="${imageUrl}" alt="">` : ''}
    </div>
  </div>

</body>
</html>
`;
}

export async function POST(request: NextRequest) {
  try {
    const body: GeneratePDFRequest = await request.json();
    const { familyName, etymology, config, blazon, imageUrl, values } = body;

    if (!familyName || !config || !blazon) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Get heraldic data
    const fieldColor = getColorById(config.fieldColor);
    const mainCharge = getElementById(config.mainCharge);
    const chiefElements = config.chiefElements
      .map(id => getElementById(id))
      .filter(Boolean);
    const valueNames = values
      .map(id => getValueById(id)?.name.nl)
      .filter(Boolean) as string[];

    // Generate HTML
    const html = generateHTML({
      familyName,
      etymology,
      config,
      blazon,
      imageUrl,
      fieldColor: fieldColor as any,
      mainCharge: mainCharge as any,
      chiefElements: chiefElements as any[],
      valueNames,
    });

    // Launch Puppeteer and generate PDF
    const browser = await puppeteer.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox'],
    });

    const page = await browser.newPage();

    // Set viewport to 16:9 dimensions
    await page.setViewport({ width: 1920, height: 1080 });

    // Set content and wait for fonts/images to load
    await page.setContent(html, { waitUntil: 'networkidle0' });

    // Generate PDF in landscape 16:9
    const pdfBuffer = await page.pdf({
      width: '1920px',
      height: '1080px',
      printBackground: true,
      margin: { top: 0, right: 0, bottom: 0, left: 0 },
      landscape: true,
    });

    await browser.close();

    // Convert to base64
    const pdfBase64 = Buffer.from(pdfBuffer).toString('base64');

    return NextResponse.json({
      success: true,
      pdfData: `data:application/pdf;base64,${pdfBase64}`,
      filename: `familiewapen-${familyName.toLowerCase()}.pdf`,
    });
  } catch (error) {
    console.error('PDF generation error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to generate PDF' },
      { status: 500 }
    );
  }
}

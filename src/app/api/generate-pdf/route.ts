import { NextRequest, NextResponse } from 'next/server';
import PDFDocument from 'pdfkit';
import { getColorById, getElementById, getValueById } from '@/lib/heraldry';
import type { Etymology } from '@/types/design';
import type { CoatOfArmsConfig, Blazon } from '@/types/heraldry';

interface GeneratePDFRequest {
  familyName: string;
  etymology: Etymology;
  config: CoatOfArmsConfig;
  blazon: Blazon;
  imageUrl: string; // base64 data URL
  values: string[];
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

    // Create PDF document
    const doc = new PDFDocument({
      size: 'A4',
      margins: { top: 50, bottom: 50, left: 50, right: 50 },
      info: {
        Title: `Familiewapen ${familyName}`,
        Author: 'Wapenschild Platform',
        Subject: 'Familie heraldiek presentatie',
      },
    });

    // Collect PDF data as buffer
    const chunks: Buffer[] = [];
    doc.on('data', (chunk) => chunks.push(chunk));

    // TITLE PAGE
    doc.fontSize(32)
      .font('Helvetica-Bold')
      .fillColor('#1a365d')
      .text('Familiewapen', { align: 'center' })
      .moveDown(0.5);

    doc.fontSize(48)
      .text(familyName, { align: 'center' })
      .moveDown(0.5);

    doc.fontSize(16)
      .font('Helvetica')
      .fillColor('#4a5568')
      .text('Een symbool van erfgoed en waarden', { align: 'center' })
      .moveDown(2);

    // Add coat of arms image if available
    if (imageUrl && imageUrl.startsWith('data:image')) {
      try {
        // Extract base64 data from data URL
        const base64Data = imageUrl.split(',')[1];
        const imageBuffer = Buffer.from(base64Data, 'base64');

        // Center the image
        const imageWidth = 250;
        const pageWidth = doc.page.width - doc.page.margins.left - doc.page.margins.right;
        const imageX = doc.page.margins.left + (pageWidth - imageWidth) / 2;

        doc.image(imageBuffer, imageX, doc.y, {
          width: imageWidth,
        });
        doc.moveDown(1);
      } catch (imgError) {
        console.error('Failed to add image to PDF:', imgError);
      }
    }

    // Motto below image
    if (config.motto) {
      doc.moveDown(2);
      doc.fontSize(18)
        .font('Helvetica-Oblique')
        .fillColor('#2d3748')
        .text(`"${config.motto}"`, { align: 'center' });

      if (config.mottoTranslation) {
        doc.fontSize(14)
          .font('Helvetica')
          .fillColor('#718096')
          .text(config.mottoTranslation, { align: 'center' });
      }
    }

    // NEW PAGE - Etymology
    doc.addPage();

    doc.fontSize(28)
      .font('Helvetica-Bold')
      .fillColor('#1a365d')
      .text('De Familienaam', { align: 'left' })
      .moveDown(1);

    doc.fontSize(14)
      .font('Helvetica')
      .fillColor('#2d3748')
      .text(`Familienaam: ${familyName}`, { align: 'left' })
      .moveDown(0.5);

    if (etymology) {
      doc.fontSize(20)
        .font('Helvetica-Bold')
        .text('Etymologie')
        .moveDown(0.5);

      doc.fontSize(14)
        .font('Helvetica')
        .text(etymology.meaning || 'Betekenis onbekend')
        .moveDown(1);

      if (etymology.components && etymology.components.length > 0) {
        doc.fontSize(16)
          .font('Helvetica-Bold')
          .text('Naamcomponenten:')
          .moveDown(0.3);

        etymology.components.forEach((comp) => {
          doc.fontSize(12)
            .font('Helvetica-Bold')
            .text(`${comp.part}: `, { continued: true })
            .font('Helvetica')
            .text(comp.meaning);
        });
        doc.moveDown(1);
      }

      if (etymology.language) {
        doc.fontSize(12)
          .font('Helvetica')
          .fillColor('#718096')
          .text(`Taal van oorsprong: ${etymology.language}`);
      }
    }

    // NEW PAGE - Values
    doc.addPage();

    doc.fontSize(28)
      .font('Helvetica-Bold')
      .fillColor('#1a365d')
      .text('Kernwaarden', { align: 'left' })
      .moveDown(1);

    doc.fontSize(14)
      .font('Helvetica')
      .fillColor('#4a5568')
      .text(`De familie ${familyName} staat voor:`)
      .moveDown(1);

    if (valueNames.length > 0) {
      valueNames.forEach((value) => {
        doc.fontSize(16)
          .font('Helvetica')
          .fillColor('#2d3748')
          .text(`• ${value}`)
          .moveDown(0.3);
      });
    } else {
      doc.text('Geen specifieke waarden geselecteerd.');
    }

    // NEW PAGE - Shield Details
    doc.addPage();

    doc.fontSize(28)
      .font('Helvetica-Bold')
      .fillColor('#1a365d')
      .text('Het Schild', { align: 'left' })
      .moveDown(1);

    // Field color
    doc.fontSize(18)
      .font('Helvetica-Bold')
      .fillColor('#2d3748')
      .text('Veldkleur')
      .moveDown(0.3);

    if (fieldColor) {
      doc.fontSize(14)
        .font('Helvetica')
        .text(`${fieldColor.name.nl} (${fieldColor.heraldic})`)
        .moveDown(0.2);

      doc.fontSize(12)
        .fillColor('#718096')
        .text(fieldColor.meaning.nl)
        .moveDown(1);
    }

    // Main charge
    doc.fontSize(18)
      .font('Helvetica-Bold')
      .fillColor('#2d3748')
      .text('Hoofdelement')
      .moveDown(0.3);

    if (mainCharge) {
      doc.fontSize(14)
        .font('Helvetica')
        .text(mainCharge.name.nl)
        .moveDown(0.2);

      doc.fontSize(12)
        .fillColor('#718096')
        .text(mainCharge.description?.nl || '')
        .moveDown(0.2);

      if (mainCharge.symbolism?.nl) {
        doc.fontSize(12)
          .font('Helvetica-Oblique')
          .text(`Symboliek: ${mainCharge.symbolism.nl}`)
          .moveDown(1);
      }
    }

    // Chief elements
    if (chiefElements.length > 0) {
      doc.fontSize(18)
        .font('Helvetica-Bold')
        .fillColor('#2d3748')
        .text('Schildhoofd Elementen')
        .moveDown(0.3);

      chiefElements.forEach((el) => {
        if (el) {
          doc.fontSize(14)
            .font('Helvetica')
            .fillColor('#2d3748')
            .text(`• ${el.name.nl}`);

          if (el.symbolism?.nl) {
            doc.fontSize(11)
              .font('Helvetica')
              .fillColor('#718096')
              .text(`  ${el.symbolism.nl}`);
          }
          doc.moveDown(0.3);
        }
      });
    }

    // NEW PAGE - Blazon
    doc.addPage();

    doc.fontSize(28)
      .font('Helvetica-Bold')
      .fillColor('#1a365d')
      .text('Heraldische Beschrijving', { align: 'left' })
      .moveDown(0.5);

    doc.fontSize(12)
      .font('Helvetica')
      .fillColor('#718096')
      .text('Het blazoen is de officiële heraldische beschrijving van een wapenschild.')
      .moveDown(1);

    // Dutch blazon
    doc.fontSize(16)
      .font('Helvetica-Bold')
      .fillColor('#2d3748')
      .text('Nederlands')
      .moveDown(0.3);

    doc.fontSize(14)
      .font('Helvetica-Oblique')
      .text(blazon.nl)
      .moveDown(1);

    // English blazon
    doc.fontSize(16)
      .font('Helvetica-Bold')
      .fillColor('#2d3748')
      .text('English')
      .moveDown(0.3);

    doc.fontSize(14)
      .font('Helvetica-Oblique')
      .fillColor('#4a5568')
      .text(blazon.en)
      .moveDown(1);

    // French blazon
    doc.fontSize(16)
      .font('Helvetica-Bold')
      .fillColor('#2d3748')
      .text('Français')
      .moveDown(0.3);

    doc.fontSize(14)
      .font('Helvetica-Oblique')
      .fillColor('#4a5568')
      .text(blazon.fr)
      .moveDown(2);

    // Footer with motto
    if (config.motto) {
      doc.fontSize(18)
        .font('Helvetica-Bold')
        .fillColor('#1a365d')
        .text('Motto', { align: 'center' })
        .moveDown(0.3);

      doc.fontSize(20)
        .font('Helvetica-Oblique')
        .fillColor('#2d3748')
        .text(`"${config.motto}"`, { align: 'center' });

      if (config.mottoTranslation) {
        doc.fontSize(14)
          .font('Helvetica')
          .fillColor('#718096')
          .text(config.mottoTranslation, { align: 'center' });
      }
    }

    // Final page - Full coat of arms again with credit
    doc.addPage();

    // Add coat of arms image centered
    if (imageUrl && imageUrl.startsWith('data:image')) {
      try {
        const base64Data = imageUrl.split(',')[1];
        const imageBuffer = Buffer.from(base64Data, 'base64');

        const imageWidth = 300;
        const pageWidth = doc.page.width - doc.page.margins.left - doc.page.margins.right;
        const imageX = doc.page.margins.left + (pageWidth - imageWidth) / 2;

        doc.image(imageBuffer, imageX, 100, {
          width: imageWidth,
        });
      } catch (imgError) {
        console.error('Failed to add image to PDF:', imgError);
      }
    }

    // Footer
    doc.fontSize(10)
      .font('Helvetica')
      .fillColor('#a0aec0')
      .text(
        'Gegenereerd door Wapenschild Platform',
        50,
        doc.page.height - 50,
        { align: 'center', width: doc.page.width - 100 }
      );

    // Finalize PDF
    doc.end();

    // Wait for PDF to be fully generated
    const pdfBuffer = await new Promise<Buffer>((resolve) => {
      doc.on('end', () => {
        resolve(Buffer.concat(chunks));
      });
    });

    // Convert to base64
    const pdfBase64 = pdfBuffer.toString('base64');

    return NextResponse.json({
      success: true,
      pdfData: `data:application/pdf;base64,${pdfBase64}`,
      filename: `wapenschild-${familyName.toLowerCase()}.pdf`,
    });
  } catch (error) {
    console.error('PDF generation error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to generate PDF' },
      { status: 500 }
    );
  }
}

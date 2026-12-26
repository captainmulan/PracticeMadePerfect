import { expect, test } from "@playwright/test";
import { PDFDocument, StandardFonts } from "pdf-lib";

test("PDF viewer restores the correct cached page after repeated back and forward navigation", async ({ page }) => {
  const document = await PDFDocument.create();
  const font = await document.embedFont(StandardFonts.Helvetica);
  for (let pageNumber = 1; pageNumber <= 5; pageNumber += 1) {
    const pdfPage = document.addPage([595, 842]);
    pdfPage.drawText(`PDF_PAGE_${pageNumber}`, { x: 80, y: 400, size: 40, font });
  }
  const pdfBytes = await document.save();
  await page.route("**/pdf-navigation-fixture.pdf", (route) =>
    route.fulfill({ contentType: "application/pdf", body: Buffer.from(pdfBytes) }),
  );

  await page.goto("/pdf-viewer.html?file=%2Fpdf-navigation-fixture.pdf&page=1&zoom=100&view=Normal");
  const textLayer = page.locator(".pdf-text-layer");
  await expect(textLayer).toContainText("PDF_PAGE_1");

  for (const pageNumber of [2, 3, 4, 5, 4, 5, 4, 3, 2]) {
    await page.evaluate((targetPage) => {
      window.postMessage({ target: "pdf-viewer", type: "goto-page", page: targetPage }, "*");
    }, pageNumber);
    await expect(textLayer).toContainText(`PDF_PAGE_${pageNumber}`);
    await expect(textLayer).not.toContainText(`PDF_PAGE_${pageNumber === 5 ? 4 : 5}`);
  }
});
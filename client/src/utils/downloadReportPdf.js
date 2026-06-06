import html2canvas from "html2canvas";
import jsPDF from "jspdf";

async function renderElement(element) {
  return html2canvas(element, {
    scale: 2,
    useCORS: true,
    backgroundColor: "#ffffff"
  });
}

function addCanvasToPdf({ pdf, canvas, page, marginX, marginY, contentWidth, contentHeight, cursorY }) {
  const imgData = canvas.toDataURL("image/png");
  const imgHeight = (canvas.height * contentWidth) / canvas.width;

  if (imgHeight <= contentHeight) {
    const nextY = cursorY + imgHeight > page.height - marginY ? marginY : cursorY;

    if (nextY === marginY && cursorY !== marginY) {
      pdf.addPage();
    }

    pdf.addImage(imgData, "PNG", marginX, nextY, contentWidth, imgHeight);
    return nextY + imgHeight;
  }

  let sourceY = 0;
  let remainingHeight = canvas.height;
  let currentY = cursorY;
  const pageSliceHeight = Math.floor((contentHeight * canvas.width) / contentWidth);

  while (remainingHeight > 0) {
    if (currentY !== marginY) {
      pdf.addPage();
      currentY = marginY;
    }

    const sliceHeight = Math.min(pageSliceHeight, remainingHeight);
    const sliceCanvas = document.createElement("canvas");
    sliceCanvas.width = canvas.width;
    sliceCanvas.height = sliceHeight;
    const context = sliceCanvas.getContext("2d");
    context.drawImage(canvas, 0, sourceY, canvas.width, sliceHeight, 0, 0, canvas.width, sliceHeight);

    const sliceImgData = sliceCanvas.toDataURL("image/png");
    const sliceImgHeight = (sliceHeight * contentWidth) / canvas.width;
    pdf.addImage(sliceImgData, "PNG", marginX, currentY, contentWidth, sliceImgHeight);
    currentY += sliceImgHeight;

    remainingHeight -= sliceHeight;
    sourceY += sliceHeight;

    if (remainingHeight > 0) {
      pdf.addPage();
      currentY = marginY;
    }
  }

  return currentY;
}

export async function downloadReportPdf(element, filename = "medikrom-report.pdf") {
  if (!element) {
    return;
  }

  const pdf = new jsPDF("p", "mm", "a4");
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const marginX = 10;
  const marginY = 12;
  const contentWidth = pageWidth - marginX * 2;
  const contentHeight = pageHeight - marginY * 2;
  const blocks = Array.from(element.querySelectorAll("[data-pdf-block]"));
  const targets = blocks.length ? blocks : [element];
  let cursorY = marginY;

  for (const target of targets) {
    const canvas = await renderElement(target);
    cursorY = addCanvasToPdf({
      pdf,
      canvas,
      page: { width: pageWidth, height: pageHeight },
      marginX,
      marginY,
      contentWidth,
      contentHeight,
      cursorY
    });

    cursorY += 3;
  }

  pdf.save(filename);
}

export function createReportFileName() {
  return `medikrom-report-${new Date().toISOString().slice(0, 10)}.pdf`;
}

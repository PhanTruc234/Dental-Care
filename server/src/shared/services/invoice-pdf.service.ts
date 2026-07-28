import PDFDocument from "pdfkit";
import QRCode from "qrcode";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const PAGE_WIDTH = 595.28;
const PAGE_HEIGHT = 841.89;
const MARGIN = 42;
const CONTENT_WIDTH = PAGE_WIDTH - MARGIN * 2;
const COLORS = {
    ink: "#172B32",
    muted: "#60747B",
    line: "#DCE6E8",
    soft: "#F3F8F8",
    primary: "#168C94",
    primaryDark: "#0E6068",
    paid: "#168A5B",
    warning: "#B7791F",
};

const moduleDir = path.dirname(fileURLToPath(import.meta.url));
const bundledFontDir = path.resolve(moduleDir, "../../../assets/fonts");

const firstExisting = (candidates: string[]) =>
    candidates.find((candidate) => existsSync(candidate));

// Prefer bundled fonts in production, then common Unicode fonts on Windows/Linux.
const regularFontPath = firstExisting([
    path.join(bundledFontDir, "Roboto-Regular.ttf"),
    "C:\\Windows\\Fonts\\arial.ttf",
    "C:\\Windows\\Fonts\\segoeui.ttf",
    "/usr/share/fonts/truetype/noto/NotoSans-Regular.ttf",
    "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
]);
const boldFontPath = firstExisting([
    path.join(bundledFontDir, "Roboto-Bold.ttf"),
    "C:\\Windows\\Fonts\\arialbd.ttf",
    "C:\\Windows\\Fonts\\segoeuib.ttf",
    "/usr/share/fonts/truetype/noto/NotoSans-Bold.ttf",
    "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
]);

const vnd = (value: number) =>
    `${new Intl.NumberFormat("vi-VN", { maximumFractionDigits: 0 }).format(value)} đ`;
const dateTime = (value: Date) =>
    new Intl.DateTimeFormat("vi-VN", {
        dateStyle: "short",
        timeStyle: "short",
        timeZone: "Asia/Ho_Chi_Minh",
    }).format(value);

export type InvoicePdfItem = {
    name: string;
    code: string | null;
    quantity: number;
    unitPrice: number;
    subtotal: number;
};

export type InvoicePdfData = {
    invoiceNo: string;
    issuedAt: Date;
    status: string;
    clinicName: string;
    clinicAddress: string;
    clinicPhone: string;
    patientName: string;
    patientCode: string;
    patientPhone: string | null;
    items: InvoicePdfItem[];
    totalAmount: number;
    discount: number;
    finalAmount: number;
    paid: number;
    remaining: number;
    qrText: string | null;
};

type InvoiceDocument = InstanceType<typeof PDFDocument>;

const registerFonts = (doc: InvoiceDocument) => {
    if (regularFontPath) doc.registerFont("invoice-regular", regularFontPath);
    if (boldFontPath) doc.registerFont("invoice-bold", boldFontPath);
    return {
        regular: regularFontPath ? "invoice-regular" : "Helvetica",
        bold: boldFontPath ? "invoice-bold" : "Helvetica-Bold",
    };
};

export const buildInvoicePdf = (data: InvoicePdfData): Promise<Buffer> =>
    new Promise((resolve, reject) => {
        void (async () => {
            try {
                const doc = new PDFDocument({
                    size: "A4",
                    margins: { top: MARGIN, right: MARGIN, bottom: 52, left: MARGIN },
                    bufferPages: true,
                    info: {
                        Title: `Hóa đơn ${data.invoiceNo}`,
                        Author: data.clinicName,
                        Subject: "Hóa đơn thanh toán",
                    },
                });
                const chunks: Buffer[] = [];
                doc.on("data", (chunk) => chunks.push(chunk as Buffer));
                doc.on("end", () => resolve(Buffer.concat(chunks)));
                doc.on("error", reject);

                const fonts = registerFonts(doc);
                const regular = () => doc.font(fonts.regular);
                const bold = () => doc.font(fonts.bold);

                const drawBrandHeader = (continued = false) => {
                    doc.rect(0, 0, PAGE_WIDTH, 8).fill(COLORS.primary);
                    bold().fillColor(COLORS.primaryDark).fontSize(16)
                        .text(data.clinicName, MARGIN, MARGIN, { width: 300 });
                    regular().fillColor(COLORS.muted).fontSize(8.5)
                        .text(data.clinicAddress, MARGIN, doc.y + 4, { width: 320 });
                    doc.text(`Điện thoại: ${data.clinicPhone}`, MARGIN, doc.y + 2, { width: 320 });

                    bold().fillColor(COLORS.ink).fontSize(continued ? 14 : 20)
                        .text(continued ? "HÓA ĐƠN THANH TOÁN (tiếp)" : "HÓA ĐƠN THANH TOÁN", 350, MARGIN, {
                            width: CONTENT_WIDTH - 308,
                            align: "right",
                        });
                    regular().fillColor(COLORS.muted).fontSize(9)
                        .text(`Số: ${data.invoiceNo}`, 350, doc.y + 5, {
                            width: CONTENT_WIDTH - 308,
                            align: "right",
                        });
                    if (!continued) {
                        doc.text(`Ngày lập: ${dateTime(data.issuedAt)}`, 350, doc.y + 3, {
                            width: CONTENT_WIDTH - 308,
                            align: "right",
                        });
                    }
                    doc.moveTo(MARGIN, 112).lineTo(PAGE_WIDTH - MARGIN, 112)
                        .lineWidth(1).strokeColor(COLORS.line).stroke();
                };

                const drawPatient = () => {
                    const y = 126;
                    doc.roundedRect(MARGIN, y, CONTENT_WIDTH, 70, 4).fill(COLORS.soft);
                    bold().fillColor(COLORS.primaryDark).fontSize(9)
                        .text("THÔNG TIN BỆNH NHÂN", MARGIN + 14, y + 12);
                    regular().fillColor(COLORS.ink).fontSize(10)
                        .text(data.patientName, MARGIN + 14, y + 31, { width: 250 });
                    regular().fillColor(COLORS.muted).fontSize(8.5)
                        .text(`Mã bệnh nhân: ${data.patientCode}`, MARGIN + 285, y + 31, { width: 200 });
                    doc.text(`Điện thoại: ${data.patientPhone ?? "—"}`, MARGIN + 285, y + 47, { width: 200 });
                };

                const tableColumns = {
                    index: MARGIN,
                    content: MARGIN + 28,
                    quantity: 326,
                    unitPrice: 374,
                    subtotal: 470,
                };

                const drawTableHeader = (y: number) => {
                    doc.rect(MARGIN, y, CONTENT_WIDTH, 28).fill(COLORS.primaryDark);
                    bold().fillColor("#FFFFFF").fontSize(8.5);
                    doc.text("STT", tableColumns.index + 7, y + 9, { width: 24 });
                    doc.text("NỘI DUNG", tableColumns.content, y + 9, { width: 250 });
                    doc.text("SL", tableColumns.quantity, y + 9, { width: 36, align: "center" });
                    doc.text("ĐƠN GIÁ", tableColumns.unitPrice, y + 9, { width: 82, align: "right" });
                    doc.text("THÀNH TIỀN", tableColumns.subtotal, y + 9, { width: 83, align: "right" });
                    return y + 28;
                };

                const newItemPage = () => {
                    doc.addPage();
                    drawBrandHeader(true);
                    return drawTableHeader(132);
                };

                drawBrandHeader();
                drawPatient();
                let y = drawTableHeader(212);

                for (const [index, item] of data.items.entries()) {
                    regular().fontSize(9);
                    const nameHeight = doc.heightOfString(item.name, { width: 260 });
                    const rowHeight = Math.max(34, nameHeight + (item.code ? 18 : 10));
                    if (y + rowHeight > PAGE_HEIGHT - 92) y = newItemPage();

                    if (index % 2 === 1) doc.rect(MARGIN, y, CONTENT_WIDTH, rowHeight).fill("#FAFCFC");
                    regular().fillColor(COLORS.muted).fontSize(8.5)
                        .text(String(index + 1), tableColumns.index + 8, y + 10, { width: 20 });
                    regular().fillColor(COLORS.ink).fontSize(9)
                        .text(item.name, tableColumns.content, y + 8, { width: 260 });
                    if (item.code) {
                        regular().fillColor(COLORS.muted).fontSize(7.5)
                            .text(item.code, tableColumns.content, doc.y + 2, { width: 260 });
                    }
                    regular().fillColor(COLORS.ink).fontSize(9)
                        .text(String(item.quantity), tableColumns.quantity, y + 10, { width: 36, align: "center" });
                    doc.text(vnd(item.unitPrice), tableColumns.unitPrice, y + 10, { width: 82, align: "right" });
                    bold().text(vnd(item.subtotal), tableColumns.subtotal, y + 10, { width: 83, align: "right" });
                    doc.moveTo(MARGIN, y + rowHeight).lineTo(PAGE_WIDTH - MARGIN, y + rowHeight)
                        .lineWidth(0.5).strokeColor(COLORS.line).stroke();
                    y += rowHeight;
                }

                const summaryHeight = data.status === "PAID" ? 190 : data.qrText ? 245 : 190;
                if (y + summaryHeight > PAGE_HEIGHT - 60) {
                    doc.addPage();
                    drawBrandHeader(true);
                    y = 132;
                } else {
                    y += 18;
                }

                const summaryX = 330;
                const valueX = 456;
                const summaryLine = (label: string, value: string, options?: { bold?: boolean; color?: string; top?: number }) => {
                    y += options?.top ?? 0;
                    (options?.bold ? bold() : regular()).fillColor(options?.color ?? COLORS.ink).fontSize(options?.bold ? 10.5 : 9.5);
                    doc.text(label, summaryX, y, { width: 120 });
                    doc.text(value, valueX, y, { width: 99, align: "right" });
                    y += 20;
                };

                summaryLine("Tạm tính", vnd(data.totalAmount));
                summaryLine("Giảm giá", data.discount ? `-${vnd(data.discount)}` : vnd(0));
                doc.moveTo(summaryX, y).lineTo(PAGE_WIDTH - MARGIN, y).lineWidth(0.75).strokeColor(COLORS.line).stroke();
                summaryLine("PHẢI THU", vnd(data.finalAmount), { bold: true, color: COLORS.primaryDark, top: 9 });
                summaryLine("Đã thanh toán", vnd(data.paid), { color: COLORS.paid });
                summaryLine("CÒN LẠI", vnd(data.remaining), {
                    bold: true,
                    color: data.remaining > 0 ? COLORS.warning : COLORS.paid,
                });

                const statusY = y + 12;
                if (data.status === "PAID") {
                    doc.roundedRect(MARGIN, statusY, CONTENT_WIDTH, 46, 4)
                        .fill("#EAF7F1");
                    bold().fillColor(COLORS.paid).fontSize(15)
                        .text("ĐÃ THANH TOÁN", MARGIN, statusY + 9, { width: CONTENT_WIDTH, align: "center" });
                    regular().fillColor(COLORS.muted).fontSize(8)
                        .text("Cảm ơn Quý khách đã sử dụng dịch vụ.", MARGIN, statusY + 29, {
                            width: CONTENT_WIDTH,
                            align: "center",
                        });
                } else if (data.qrText) {
                    const qr = await QRCode.toBuffer(data.qrText, {
                        width: 152,
                        margin: 1,
                        errorCorrectionLevel: "M",
                        color: { dark: COLORS.primaryDark, light: "#FFFFFF" },
                    });
                    const qrY = Math.max(360, statusY - 95);
                    doc.roundedRect(MARGIN, qrY, 188, 188, 4).lineWidth(0.75).strokeColor(COLORS.line).stroke();
                    doc.image(qr, MARGIN + 18, qrY + 18, { width: 152 });
                    bold().fillColor(COLORS.primaryDark).fontSize(9)
                        .text("QUÉT MÃ ĐỂ THANH TOÁN", MARGIN, qrY + 166, { width: 188, align: "center" });
                }

                const pageRange = doc.bufferedPageRange();
                for (let pageIndex = pageRange.start; pageIndex < pageRange.start + pageRange.count; pageIndex += 1) {
                    doc.switchToPage(pageIndex);
                    const footerY = PAGE_HEIGHT - 38;
                    doc.moveTo(MARGIN, footerY - 8).lineTo(PAGE_WIDTH - MARGIN, footerY - 8)
                        .lineWidth(0.5).strokeColor(COLORS.line).stroke();
                    regular().fillColor(COLORS.muted).fontSize(7.5)
                        .text("Chứng từ được tạo từ hệ thống DentalCare.", MARGIN, footerY, { width: 300 });
                    doc.text(`Trang ${pageIndex + 1}/${pageRange.count}`, PAGE_WIDTH - 130, footerY, {
                        width: 88,
                        align: "right",
                    });
                }

                doc.end();
            } catch (error) {
                reject(error);
            }
        })();
    });

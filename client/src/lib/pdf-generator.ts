import jsPDF from 'jspdf';
import type { Contribution, ChamaMemberWithProfile, Chama } from '@/lib/types';

/**
 * PDF Receipt Generator
 * Generates professional PDF receipts for contributions
 */

export interface ReceiptData {
    contribution: Contribution;
    member: ChamaMemberWithProfile;
    chama: Chama;
    receiptNumber: string;
}

export class PDFReceiptGenerator {
    /**
     * Generate a contribution receipt PDF
     */
    static generateReceipt(data: ReceiptData): jsPDF {
        const doc = new jsPDF();
        const { contribution, member, chama, receiptNumber } = data;

        // Page dimensions
        const pageWidth = doc.internal.pageSize.getWidth();
        const margin = 20;

        // Colors
        const primaryColor: [number, number, number] = [16, 185, 129]; // Emerald-500
        const textColor: [number, number, number] = [51, 51, 51];
        const lightGray: [number, number, number] = [229, 229, 229];

        // Header
        doc.setFillColor(...primaryColor);
        doc.rect(0, 0, pageWidth, 40, 'F');

        doc.setTextColor(255, 255, 255);
        doc.setFontSize(24);
        doc.setFont('helvetica', 'bold');
        doc.text('TURNLY', margin, 25);

        doc.setFontSize(12);
        doc.setFont('helvetica', 'normal');
        doc.text('Digital Chama Platform', margin, 32);

        // Receipt Title
        doc.setTextColor(...textColor);
        doc.setFontSize(18);
        doc.setFont('helvetica', 'bold');
        doc.text('CONTRIBUTION RECEIPT', pageWidth / 2, 55, { align: 'center' });

        // Receipt Number
        doc.setFontSize(10);
        doc.setFont('helvetica', 'normal');
        doc.text(`Receipt #: ${receiptNumber}`, pageWidth - margin, 55, { align: 'right' });

        // Date
        const receiptDate = contribution.paid_date || contribution.created_at;
        const formattedDate = new Date(receiptDate).toLocaleDateString('en-KE', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
        });
        doc.text(`Date: ${formattedDate}`, pageWidth - margin, 62, { align: 'right' });

        // Divider
        doc.setDrawColor(...lightGray);
        doc.setLineWidth(0.5);
        doc.line(margin, 70, pageWidth - margin, 70);

        // Member Details Section
        let yPos = 85;
        doc.setFontSize(12);
        doc.setFont('helvetica', 'bold');
        doc.text('MEMBER DETAILS', margin, yPos);

        yPos += 8;
        doc.setFontSize(10);
        doc.setFont('helvetica', 'normal');
        doc.text(`Name: ${member.profile.full_name || 'N/A'}`, margin, yPos);

        yPos += 6;
        doc.text(`Phone: ${member.profile.phone_number || 'N/A'}`, margin, yPos);

        yPos += 6;
        doc.text(`Member ID: ${member.id}`, margin, yPos);

        // Chama Details Section
        yPos += 15;
        doc.setFont('helvetica', 'bold');
        doc.text('CHAMA DETAILS', margin, yPos);

        yPos += 8;
        doc.setFont('helvetica', 'normal');
        doc.text(`Chama Name: ${chama.name}`, margin, yPos);

        yPos += 6;
        doc.text(`Chama ID: ${chama.id}`, margin, yPos);

        // Contribution Details Section
        yPos += 15;
        doc.setFont('helvetica', 'bold');
        doc.text('CONTRIBUTION DETAILS', margin, yPos);

        yPos += 8;
        doc.setFont('helvetica', 'normal');
        doc.text(`Cycle Number: ${contribution.cycle_number}`, margin, yPos);

        yPos += 6;
        doc.text(`Due Date: ${new Date(contribution.due_date).toLocaleDateString('en-KE')}`, margin, yPos);

        yPos += 6;
        doc.text(`Payment Date: ${new Date(receiptDate).toLocaleDateString('en-KE')}`, margin, yPos);

        yPos += 6;
        doc.text(`Status: ${contribution.status.toUpperCase()}`, margin, yPos);

        // Amount Box
        yPos += 20;
        doc.setFillColor(...primaryColor);
        doc.roundedRect(margin, yPos, pageWidth - 2 * margin, 25, 3, 3, 'F');

        doc.setTextColor(255, 255, 255);
        doc.setFontSize(14);
        doc.setFont('helvetica', 'bold');
        doc.text('AMOUNT PAID', margin + 10, yPos + 10);

        doc.setFontSize(20);
        const amountText = `KES ${contribution.amount.toLocaleString('en-KE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
        doc.text(amountText, pageWidth - margin - 10, yPos + 17, { align: 'right' });

        // Footer
        yPos = doc.internal.pageSize.getHeight() - 40;
        doc.setDrawColor(...lightGray);
        doc.line(margin, yPos, pageWidth - margin, yPos);

        yPos += 10;
        doc.setTextColor(...textColor);
        doc.setFontSize(9);
        doc.setFont('helvetica', 'italic');
        doc.text('This is a computer-generated receipt and does not require a signature.', pageWidth / 2, yPos, { align: 'center' });

        yPos += 6;
        doc.text('For inquiries, contact support@turnly.co.ke', pageWidth / 2, yPos, { align: 'center' });

        yPos += 6;
        doc.setFont('helvetica', 'normal');
        doc.text('Turnly - Empowering Communities Through Digital Chamas', pageWidth / 2, yPos, { align: 'center' });

        // Watermark
        doc.setTextColor(240, 240, 240);
        doc.setFontSize(60);
        doc.setFont('helvetica', 'bold');
        doc.text('PAID', pageWidth / 2, doc.internal.pageSize.getHeight() / 2, {
            align: 'center',
            angle: 45,
        });

        return doc;
    }

    /**
     * Download receipt as PDF
     */
    static downloadReceipt(data: ReceiptData, filename?: string): void {
        const doc = this.generateReceipt(data);
        const defaultFilename = `Turnly_Receipt_${data.receiptNumber}.pdf`;
        doc.save(filename || defaultFilename);
    }

    /**
     * Get receipt as blob (for upload to storage)
     */
    static getReceiptBlob(data: ReceiptData): Blob {
        const doc = this.generateReceipt(data);
        return doc.output('blob');
    }

    /**
     * Generate receipt number
     */
    static generateReceiptNumber(contributionId: number, chamaId: number): string {
        const timestamp = Date.now().toString().slice(-6);
        return `TR-${chamaId}-${contributionId}-${timestamp}`;
    }
}

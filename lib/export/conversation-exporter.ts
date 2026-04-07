export type ExportFormat = "json" | "txt" | "pdf" | "markdown";

export interface ConversationMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

export interface ConversationExport {
  title: string;
  description?: string;
  messages: ConversationMessage[];
  exportedAt: Date;
  format: ExportFormat;
}

export class ConversationExporter {
  async exportAsJSON(
    title: string,
    messages: ConversationMessage[],
    description?: string
  ): Promise<string> {
    const export_data: ConversationExport = {
      title,
      description,
      messages: messages.map((m) => ({
        ...m,
        timestamp: m.timestamp instanceof Date ? m.timestamp.toISOString() : m.timestamp,
      })) as any,
      exportedAt: new Date(),
      format: "json",
    };

    return JSON.stringify(export_data, null, 2);
  }

  async exportAsText(title: string, messages: ConversationMessage[]): Promise<string> {
    let text = `المحادثة: ${title}\n`;
    text += `التاريخ: ${new Date().toLocaleString("ar-SA")}\n`;
    text += "=".repeat(50) + "\n\n";

    for (const message of messages) {
      const role = message.role === "user" ? "المستخدم" : "المساعد";
      const time = message.timestamp instanceof Date ? message.timestamp.toLocaleTimeString("ar-SA") : message.timestamp;
      text += `[${time}] ${role}:\n${message.content}\n\n`;
    }

    return text;
  }

  async exportAsMarkdown(title: string, messages: ConversationMessage[]): Promise<string> {
    let markdown = `# ${title}\n\n`;
    markdown += `**التاريخ:** ${new Date().toLocaleString("ar-SA")}\n\n`;
    markdown += "---\n\n";

    for (const message of messages) {
      const role = message.role === "user" ? "👤 المستخدم" : "🤖 المساعد";
      const time = message.timestamp instanceof Date ? message.timestamp.toLocaleTimeString("ar-SA") : message.timestamp;

      markdown += `### ${role} - ${time}\n\n`;
      markdown += `${message.content}\n\n`;
      markdown += "---\n\n";
    }

    return markdown;
  }

  async exportAsPDF(title: string, messages: ConversationMessage[]): Promise<string> {
    // محاكاة إنشاء PDF
    const pdfContent = `%PDF-1.4
1 0 obj
<< /Type /Catalog /Pages 2 0 R >>
endobj
2 0 obj
<< /Type /Pages /Kids [3 0 R] /Count 1 >>
endobj
3 0 obj
<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R >>
endobj
4 0 obj
<< /Length 100 >>
stream
BT
/F1 12 Tf
50 750 Td
(${title}) Tj
ET
endstream
endobj
xref
0 5
0000000000 65535 f
0000000009 00000 n
0000000058 00000 n
0000000115 00000 n
0000000214 00000 n
trailer
<< /Size 5 /Root 1 0 R >>
startxref
314
%%EOF`;

    return pdfContent;
  }

  async export(
    format: ExportFormat,
    title: string,
    messages: ConversationMessage[],
    description?: string
  ): Promise<string> {
    switch (format) {
      case "json":
        return this.exportAsJSON(title, messages, description);
      case "txt":
        return this.exportAsText(title, messages);
      case "markdown":
        return this.exportAsMarkdown(title, messages);
      case "pdf":
        return this.exportAsPDF(title, messages);
      default:
        throw new Error(`Unsupported format: ${format}`);
    }
  }

  async saveToFile(content: string, filename: string, format: ExportFormat): Promise<boolean> {
    try {
      // محاكاة حفظ الملف
      const fileExtension = format === "markdown" ? "md" : format;
      const fullFilename = `${filename}.${fileExtension}`;

      // في تطبيق حقيقي، سيتم استخدام FileSystem من expo
      console.log(`File saved: ${fullFilename}`);
      return true;
    } catch (error) {
      console.error("Error saving file:", error);
      return false;
    }
  }

  async getFileSize(content: string): Promise<number> {
    return new Blob([content]).size;
  }

  async generateFilename(title: string, format: ExportFormat): Promise<string> {
    const timestamp = new Date().toISOString().replace(/[:.]/g, "-").split("T")[0];
    const sanitizedTitle = title.replace(/[^a-zA-Z0-9أ-ي]/g, "_").substring(0, 30);
    return `conversation_${sanitizedTitle}_${timestamp}`;
  }
}

export class ConversationExportManager {
  private exporter: ConversationExporter = new ConversationExporter();
  private exportHistory: Array<{
    filename: string;
    format: ExportFormat;
    timestamp: Date;
    size: number;
  }> = [];

  async exportConversation(
    format: ExportFormat,
    title: string,
    messages: ConversationMessage[],
    description?: string
  ): Promise<{ content: string; filename: string }> {
    const content = await this.exporter.export(format, title, messages, description);
    const filename = await this.exporter.generateFilename(title, format);
    const size = await this.exporter.getFileSize(content);

    this.exportHistory.push({
      filename,
      format,
      timestamp: new Date(),
      size,
    });

    return { content, filename };
  }

  async saveExport(content: string, filename: string, format: ExportFormat): Promise<boolean> {
    return this.exporter.saveToFile(content, filename, format);
  }

  getExportHistory() {
    return this.exportHistory;
  }

  getStats() {
    return {
      totalExports: this.exportHistory.length,
      byFormat: {
        json: this.exportHistory.filter((e) => e.format === "json").length,
        txt: this.exportHistory.filter((e) => e.format === "txt").length,
        markdown: this.exportHistory.filter((e) => e.format === "markdown").length,
        pdf: this.exportHistory.filter((e) => e.format === "pdf").length,
      },
      totalSize: this.exportHistory.reduce((sum, e) => sum + e.size, 0),
    };
  }

  clearHistory(): void {
    this.exportHistory = [];
  }
}

/**
 * File Manager - نظام إدارة الملفات والمرفقات
 */

import * as FileSystem from "expo-file-system/legacy";

export interface FileAttachment {
  id: string;
  name: string;
  uri: string;
  size: number;
  type: string;
  timestamp: number;
}

export class FileManager {
  async pickFile(): Promise<FileAttachment | null> {
    try {
      // Placeholder for file picking - will be implemented with native modules
      const mockFile: FileAttachment = {
        id: `file-${Date.now()}`,
        name: "document.pdf",
        uri: `${FileSystem.documentDirectory}document.pdf`,
        size: 1024000,
        type: "application/pdf",
        timestamp: Date.now(),
      };
      return mockFile;
    } catch (error) {
      console.error("Failed to pick file:", error);
      return null;
    }
  }

  async saveFile(uri: string, filename: string): Promise<string | null> {
    try {
      const destinationUri = `${FileSystem.documentDirectory}${filename}`;
      await FileSystem.copyAsync({
        from: uri,
        to: destinationUri,
      });
      return destinationUri;
    } catch (error) {
      console.error("Failed to save file:", error);
      return null;
    }
  }

  async deleteFile(uri: string): Promise<boolean> {
    try {
      await FileSystem.deleteAsync(uri);
      return true;
    } catch (error) {
      console.error("Failed to delete file:", error);
      return false;
    }
  }

  async shareFile(uri: string, filename: string): Promise<boolean> {
    try {
      // Placeholder for sharing - will be implemented with native modules
      console.log(`Sharing file: ${filename} from ${uri}`);
      return true;
    } catch (error) {
      console.error("Failed to share file:", error);
      return false;
    }
  }

  async getFileSize(uri: string): Promise<number> {
    try {
      const fileInfo = await FileSystem.getInfoAsync(uri);
      return (fileInfo as any).size || 0;
    } catch (error) {
      console.error("Failed to get file size:", error);
      return 0;
    }
  }

  formatFileSize(bytes: number): string {
    if (bytes === 0) return "0 B";
    const k = 1024;
    const sizes = ["B", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + " " + sizes[i];
  }

  getFileExtension(filename: string): string {
    const parts = filename.split(".");
    return parts.length > 1 ? parts[parts.length - 1].toLowerCase() : "";
  }

  getFileType(filename: string): string {
    const ext = this.getFileExtension(filename);
    const typeMap: { [key: string]: string } = {
      pdf: "📄 PDF",
      doc: "📄 Document",
      docx: "📄 Document",
      txt: "📝 Text",
      jpg: "🖼️ Image",
      jpeg: "🖼️ Image",
      png: "🖼️ Image",
      gif: "🖼️ Image",
      mp3: "🎵 Audio",
      mp4: "🎬 Video",
      zip: "📦 Archive",
      rar: "📦 Archive",
    };
    return typeMap[ext] || "📎 File";
  }
}

export const fileManager = new FileManager();

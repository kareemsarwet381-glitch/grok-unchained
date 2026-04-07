/**
 * Voice Recorder - نظام تسجيل الرسائل الصوتية
 */

import * as FileSystem from "expo-file-system/legacy";

export interface VoiceMessage {
  id: string;
  uri: string;
  duration: number;
  timestamp: number;
  transcription?: string;
}

export class VoiceRecorder {
  private isRecording = false;
  private startTime = 0;
  private recordingUri: string | null = null;

  async startRecording(): Promise<void> {
    try {
      this.isRecording = true;
      this.startTime = Date.now();
      this.recordingUri = `${FileSystem.documentDirectory}recording-${Date.now()}.m4a`;
    } catch (error) {
      console.error("Failed to start recording:", error);
      throw error;
    }
  }

  async stopRecording(): Promise<VoiceMessage | null> {
    if (!this.isRecording || !this.recordingUri) {
      return null;
    }

    try {
      const duration = (Date.now() - this.startTime) / 1000;

      const voiceMessage: VoiceMessage = {
        id: `voice-${Date.now()}`,
        uri: this.recordingUri,
        duration,
        timestamp: Date.now(),
      };

      this.isRecording = false;
      this.recordingUri = null;

      return voiceMessage;
    } catch (error) {
      console.error("Failed to stop recording:", error);
      throw error;
    }
  }

  isCurrentlyRecording(): boolean {
    return this.isRecording;
  }

  getRecordingDuration(): number {
    if (!this.isRecording) return 0;
    return (Date.now() - this.startTime) / 1000;
  }

  async deleteRecording(uri: string): Promise<void> {
    try {
      await FileSystem.deleteAsync(uri);
    } catch (error) {
      console.error("Failed to delete recording:", error);
    }
  }
}

export const voiceRecorder = new VoiceRecorder();

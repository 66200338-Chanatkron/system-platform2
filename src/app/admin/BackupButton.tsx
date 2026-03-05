"use client";

import { Database } from "lucide-react";
import { Alerts } from "@/lib/alerts";

export default function BackupButton() {
  const handleBackup = async () => {
    try {
      const result = await Alerts.fire({
        title: 'Generate Backup?',
        text: 'This will compile all database data into CSV files wrapped in a ZIP for download.',
        icon: 'question',
        showCancelButton: true,
        confirmButtonText: 'Yes, Backup Now',
        cancelButtonText: 'Cancel'
      });

      if (result.isConfirmed) {
        Alerts.fire({
          title: 'Processing...',
          text: 'Wait a moment while we prepare your file.',
          allowOutsideClick: false,
          didOpen: () => {
            Alerts.showLoading();
            window.location.href = '/api/admin/backup';
          }
        });

        // Close the loading alert after a short delay (the browser will handle the download)
        setTimeout(() => {
          Alerts.close();
        }, 3000);
      }
    } catch (error) {
      console.error('Backup failed:', error);
      Alerts.fire({
        title: 'Backup Failed',
        text: 'An error occurred while generating the backup.',
        icon: 'error'
      });
    }
  };

  return (
    <button 
      onClick={handleBackup}
      className="px-6 py-3 bg-slate-800 text-white font-bold rounded-xl hover:bg-slate-900 transition-colors inline-flex items-center gap-2 border-b-4 border-slate-950 active:border-b-0 active:translate-y-1"
    >
      <Database className="w-5 h-5" />
      Backup Database
    </button>
  );
}

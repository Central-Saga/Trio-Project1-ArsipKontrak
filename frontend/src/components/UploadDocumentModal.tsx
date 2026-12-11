"use client";

import React, { useState, useEffect } from "react";
import axios from "axios";
import { X, UploadCloud, FileText, Lock } from "lucide-react";
import api from "@/lib/api";
import { uploadDocumentSchema } from "@/lib/formSchemas";

export interface UploadDocumentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  secureMode?: boolean;
}

export default function UploadDocumentModal({
  isOpen,
  onClose,
  onSuccess,
  secureMode = true,
}: UploadDocumentModalProps) {
  const [projectId, setProjectId] = useState<number>(1);
  const [title, setTitle] = useState("");
  const [documentNumber, setDocumentNumber] = useState("");
  const [documentType, setDocumentType] = useState("contract");
  const [counterpartName, setCounterpartName] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [description, setDescription] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // State untuk popup sukses
  const [successPopup, setSuccessPopup] = useState(false);

  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect */
    if (isOpen) {
      const now = new Date();
      const romanMonths = [
        "I", "II", "III", "IV", "V", "VI",
        "VII", "VIII", "IX", "X", "XI", "XII",
      ];
      const randomCode = Math.floor(1000 + Math.random() * 9000);

      setDocumentNumber(
        `CTR/${now.getFullYear()}/${romanMonths[now.getMonth()]}/${randomCode}`,
      );
    } else {
      setProjectId(1);
      setTitle("");
      setDocumentNumber("");
      setDocumentType("contract");
      setCounterpartName("");
      setStartDate("");
      setEndDate("");
      setDescription("");
      setFile(null);
      setError(null);
      setSuccessPopup(false);
    }
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const parsed = uploadDocumentSchema.safeParse({
      projectId,
      title,
      documentNumber,
      documentType,
      counterpartName,
      startDate,
      endDate,
      description,
      file,
    });

    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Data dokumen tidak valid.");
      return;
    }

    const data = parsed.data;

    try {
      setLoading(true);
      setError(null);

      const formData = new FormData();
      formData.append("project_id", data.projectId.toString());
      formData.append("title", data.title);
      formData.append("document_name", data.title);
      formData.append("name", data.title);

      formData.append("document_number", data.documentNumber);
      formData.append("document_no", data.documentNumber);
      formData.append("number", data.documentNumber);

      formData.append("document_type", data.documentType);
      formData.append("type", data.documentType);

      formData.append("partner", data.counterpartName);
      formData.append("counterpart_name", data.counterpartName);
      formData.append("counterpart", data.counterpartName);
      formData.append("partner_name", data.counterpartName);

      formData.append("document_date", data.startDate);
      formData.append("date", data.startDate);
      formData.append("tanggal", data.startDate);
      formData.append("start_date", data.startDate);
      formData.append("effective_date", data.startDate);

      formData.append("expiry_date", data.endDate);
      formData.append("end_date", data.endDate);
      formData.append("expired_date", data.endDate);

      formData.append("description", data.description ?? "");
      formData.append("desc", data.description ?? "");

      formData.append("file", data.file);
      formData.append("document_file", data.file);

      await api.post("/documents", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      // Tampilkan popup sukses yang compact
      setSuccessPopup(true);
      setTimeout(() => {
        setSuccessPopup(false);
        onSuccess();
        onClose();
      }, 1500);
    } catch (err: unknown) {
      console.error("Error details:", err);
      const errorData = axios.isAxiosError<{
        errors?: Record<string, string[]>;
        message?: string;
      }>(err)
        ? err.response?.data
        : undefined;

      if (errorData?.errors) {
        const firstKey = Object.keys(errorData.errors)[0];
        setError(errorData.errors[firstKey][0]);
      } else if (errorData?.message) {
        setError(errorData.message);
      } else {
        setError(
          err instanceof Error
            ? err.message
            : "Gagal terhubung ke server.",
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4 overflow-y-auto">
      <div role="dialog" aria-modal="true" aria-labelledby="modal-title" aria-describedby="modal-description" className="relative w-full max-w-2xl rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl transition-all my-8">
        {/* Popup Sukses Compact Card */}
        {successPopup && (
          <div className="absolute inset-0 z-50 flex items-center justify-center bg-slate-900/20 backdrop-blur-xs rounded-2xl">
            <div className="w-72 rounded-2xl bg-white p-5 text-center shadow-2xl border border-slate-100 animate-in fade-in zoom-in duration-200">
              <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 shadow-inner">
                <svg
                  className="h-6 w-6"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth="2.5"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M4.5 12.75l6 6 9-13.5"
                  />
                </svg>
              </div>
              <h3 className="text-base font-bold text-slate-900">
                Berhasil Diunggah!
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                Dokumen telah diamankan dengan AES-256.
              </p>
            </div>
          </div>
        )}

        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div>
            <h2 id="modal-title" className="text-lg font-bold text-slate-900 flex items-center gap-2">
              Unggah Dokumen Baru
              {secureMode && (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700 border border-emerald-200">
                  <Lock className="h-3 w-3" /> AES-256
                </span>
              )}
            </h2>
            <p id="modal-description" className="text-xs text-slate-500 mt-0.5">
              Lengkapi data arsip kontrak/MoU beserta berkas PDF terenkripsi.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup dialog unggah dokumen"
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {error && (
          <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-600">
            {error}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="project-select" className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                Pilih Project
              </label>
              <select
                id="project-select"
                value={projectId}
                onChange={(e) => setProjectId(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 focus:bg-white focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              >
                <option value={1}>
                  [PRJ-MOU-001] Kerja Sama Digital Transformasi
                </option>
                <option value={2}>
                  [PRJ-MOU-002] Penyediaan Infrastruktur Jaringan
                </option>
              </select>
            </div>

            <div>
              <label htmlFor="doc-type-select" className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                Tipe Dokumen
              </label>
              <select
                id="doc-type-select"
                value={documentType}
                onChange={(e) => setDocumentType(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 focus:bg-white focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              >
                <option value="contract">Contract</option>
                <option value="mou">MoU</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="doc-title" className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                Judul Dokumen
              </label>
              <input
                id="doc-title"
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Nama atau perihal dokumen"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 placeholder-slate-400 focus:bg-white focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              />
            </div>

            <div>
              <label htmlFor="partner-name" className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                Pihak Rekanan (Partner)
              </label>
              <input
                id="partner-name"
                type="text"
                required
                value={counterpartName}
                onChange={(e) => setCounterpartName(e.target.value)}
                placeholder="Nama instansi / perusahaan rekanan"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 placeholder-slate-400 focus:bg-white focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="start-date" className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                Tanggal Mulai (Start Date)
              </label>
              <input
                id="start-date"
                type="date"
                required
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 focus:bg-white focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              />
            </div>

            <div>
              <label htmlFor="end-date" className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                Tanggal Berakhir (End Date)
              </label>
              <input
                id="end-date"
                type="date"
                required
                min={startDate || undefined}
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 focus:bg-white focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              />
            </div>
          </div>

          {/* File Upload Area */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
              Berkas PDF Dokumen (Max 20MB)
            </label>
            <label className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 p-6 text-center hover:bg-emerald-50/20 hover:border-emerald-500 transition cursor-pointer">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 mb-2">
                <UploadCloud className="h-5 w-5" />
              </div>
              {file ? (
                <div className="flex items-center gap-2 text-sm font-medium text-emerald-700">
                  <FileText className="h-4 w-4" />
                  <span>{file.name}</span>
                </div>
              ) : (
                <>
                  <p className="text-sm font-medium text-slate-700">
                    Klik untuk memilih berkas atau seret ke sini
                  </p>
                  <p className="text-xs text-slate-400 mt-1">
                    PDF hingga 20MB {secureMode && "(Terenkripsi Aman)"}
                  </p>
                </>
              )}
              <input
                type="file"
                accept="application/pdf"
                required
                onChange={(e) => e.target.files && setFile(e.target.files[0])}
                className="hidden"
              />
            </label>
          </div>

          {/* Nomor Dokumen otomatis & terkunci */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5 flex items-center justify-between">
              <span>Nomor Dokumen (Otomatis &amp; Terkunci)</span>
              <span className="text-[10px] text-emerald-600 font-bold bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                System Generated
              </span>
            </label>
            <input
              type="text"
              disabled
              value={documentNumber}
              className="w-full rounded-xl border border-slate-200 bg-slate-100 px-3.5 py-2 text-sm text-slate-500 cursor-not-allowed select-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
              Deskripsi / Ringkasan (Opsional)
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Catatan ruang lingkup atau klausul penting..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 placeholder-slate-400 focus:bg-white focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 resize-none"
            />
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2 text-sm font-semibold text-white shadow-md shadow-emerald-600/20 hover:bg-emerald-500 transition disabled:opacity-50"
            >
              {loading ? "Menyimpan..." : "Unggah & Simpan"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

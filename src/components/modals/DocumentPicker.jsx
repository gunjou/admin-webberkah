import React from "react";
import { MdAttachFile, MdClose, MdDescription } from "react-icons/md";

// Pemilih banyak file untuk form buat data; file dikirim saat form disimpan.
const DocumentPicker = ({ files, onChange, accept, disabled }) => {
  const handleAdd = (event) => {
    const added = Array.from(event.target.files || []);

    // Memungkinkan memilih file yang sama lagi
    event.target.value = "";
    onChange([...files, ...added]);
  };

  return (
    <div className="space-y-2">
      {files.map((file, index) => (
        <div
          key={`${file.name}-${index}`}
          className="flex items-center justify-between gap-3 rounded-xl border border-gray-200 bg-gray-50 px-3 py-2.5 dark:border-gray-700 dark:bg-white/5"
        >
          <div className="flex min-w-0 items-center gap-2">
            <MdDescription
              size={18}
              className="shrink-0 text-custom-merah-terang"
            />

            <div className="min-w-0">
              <p
                className="truncate text-[10px] font-black text-custom-gelap dark:text-white"
                title={file.name}
              >
                {file.name}
              </p>

              <p className="mt-0.5 text-[9px] font-bold text-gray-400">
                {(file.size / 1024 / 1024).toFixed(2)} MB
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onChange(files.filter((_, i) => i !== index))}
            disabled={disabled}
            aria-label={`Batalkan ${file.name}`}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-gray-500 transition hover:bg-red-50 hover:text-red-500 disabled:opacity-50 dark:text-gray-300 dark:hover:bg-red-500/10"
          >
            <MdClose size={16} />
          </button>
        </div>
      ))}

      <label
        className={`flex items-center justify-center gap-2 rounded-xl border border-dashed border-gray-300 bg-gray-50 px-4 py-3 text-[9px] font-black uppercase tracking-widest text-gray-500 transition focus-within:border-custom-merah-terang hover:border-custom-merah-terang dark:border-gray-600 dark:bg-white/5 dark:text-gray-300 ${
          disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer"
        }`}
      >
        <MdAttachFile size={16} />
        {files.length > 0 ? "Tambah Dokumen" : "Pilih Dokumen"}
        <input
          type="file"
          multiple
          accept={accept}
          onChange={handleAdd}
          disabled={disabled}
          className="sr-only"
        />
      </label>

      <p className="text-[9px] font-bold text-gray-400">
        Bisa lebih dari satu. Format:{" "}
        {accept.replaceAll(".", "").replaceAll(",", ", ").toUpperCase()}.
      </p>
    </div>
  );
};

export default DocumentPicker;

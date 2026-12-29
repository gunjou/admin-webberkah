import React, { useState } from "react";
import { MdAttachFile, MdDescription } from "react-icons/md";
import Api from "../../utils/Api";
import SwalHelper from "../../utils/Swal";

const MULTIPART_CONFIG = {
  transformRequest: [
    (data, headers) => {
      if (data instanceof FormData) {
        delete headers["Content-Type"];
      }

      return data;
    },
  ],
};

const ACTION_CLASS =
  "rounded-lg px-3 py-2 text-[9px] font-black uppercase tracking-wider transition focus-within:ring-2 focus-within:ring-custom-merah-terang";

// Daftar lampiran BA, invoice, dan pembayaran. Setiap aksi langsung tersimpan.
// url: alamat data induk, misalnya /work-item/invoice/12
const AttachmentManager = ({
  url,
  attachments = [],
  closed = false,
  accept,
  onChange,
  onPreview,
}) => {
  const [saving, setSaving] = useState(false);

  const run = async (action, fallbackMessage) => {
    try {
      setSaving(true);

      const response = await action();

      // Ambil ulang hanya lampirannya agar isian form lain tidak hilang
      const detail = await Api.get(url);
      onChange(detail.data?.data?.attachments || []);

      await SwalHelper.success(response.data?.message);
    } catch (error) {
      SwalHelper.error(error.response?.data?.message || fallbackMessage);
    } finally {
      setSaving(false);
    }
  };

  const handleAdd = (event) => {
    const formData = new FormData();

    Array.from(event.target.files || []).forEach((file) =>
      formData.append("document", file),
    );

    // Memungkinkan memilih file yang sama lagi
    event.target.value = "";

    if (formData.has("document")) {
      run(
        () => Api.post(`${url}/attachments`, formData, MULTIPART_CONFIG),
        "Gagal menambahkan lampiran.",
      );
    }
  };

  const handleReplace = async (event, attachment) => {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (!file) return;

    const confirmed = await SwalHelper.confirm({
      title: "Ganti Lampiran?",
      message: `"${attachment.file_name}" akan diganti dengan "${file.name}".`,
      confirmText: "Ya, Ganti",
      cancelText: "Batal",
    });

    if (!confirmed) return;

    const formData = new FormData();
    formData.append("document", file);

    run(
      () =>
        Api.put(
          `${url}/attachments/${attachment.id_attachment}`,
          formData,
          MULTIPART_CONFIG,
        ),
      "Gagal mengganti lampiran.",
    );
  };

  const handleDelete = async (attachment) => {
    const confirmed = await SwalHelper.confirm({
      title: "Hapus Lampiran?",
      message: `Lampiran "${attachment.file_name}" akan dihapus.`,
      confirmText: "Ya, Hapus",
      cancelText: "Batal",
    });

    if (!confirmed) return;

    run(
      () => Api.delete(`${url}/attachments/${attachment.id_attachment}`),
      "Gagal menghapus lampiran.",
    );
  };

  return (
    <div className="space-y-2">
      {attachments.map((attachment) => (
        <div
          key={attachment.id_attachment}
          className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-gray-200 bg-gray-50 px-3 py-2.5 dark:border-gray-700 dark:bg-gray-800"
        >
          <div className="flex min-w-0 flex-1 items-center gap-2">
            <MdDescription
              size={20}
              className="shrink-0 text-custom-merah-terang"
            />

            <p
              className="truncate text-xs font-semibold text-gray-700 dark:text-gray-200"
              title={attachment.file_name}
            >
              {attachment.file_name}
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-1">
            <button
              type="button"
              onClick={() => onPreview(attachment)}
              className={`${ACTION_CLASS} bg-custom-merah-terang text-white hover:opacity-90`}
            >
              Preview
            </button>

            <label
              className={`${ACTION_CLASS} bg-gray-200 text-gray-700 hover:bg-gray-300 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600 ${
                saving ? "cursor-not-allowed opacity-50" : "cursor-pointer"
              }`}
            >
              Ganti
              <input
                type="file"
                accept={accept}
                aria-label={`Ganti ${attachment.file_name}`}
                onChange={(event) => handleReplace(event, attachment)}
                disabled={saving}
                className="sr-only"
              />
            </label>

            {!closed && (
              <button
                type="button"
                onClick={() => handleDelete(attachment)}
                disabled={saving}
                className={`${ACTION_CLASS} text-red-500 hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50 dark:hover:bg-red-500/10`}
              >
                Hapus
              </button>
            )}
          </div>
        </div>
      ))}

      {attachments.length === 0 && (
        <p className="text-xs font-medium text-gray-400">Belum ada lampiran.</p>
      )}

      <label
        className={`flex h-12 items-center justify-center gap-2 rounded-lg border border-dashed border-gray-300 bg-gray-50 text-[9px] font-black uppercase tracking-wider text-gray-500 transition focus-within:border-custom-merah-terang hover:border-custom-merah-terang hover:text-custom-merah-terang dark:border-gray-600 dark:bg-gray-800 dark:text-gray-300 ${
          saving ? "cursor-not-allowed opacity-50" : "cursor-pointer"
        }`}
      >
        <MdAttachFile size={17} />
        {saving ? "Menyimpan..." : "Tambah Lampiran"}
        <input
          type="file"
          multiple
          accept={accept}
          onChange={handleAdd}
          disabled={saving}
          className="sr-only"
        />
      </label>

      <p className="text-xs text-gray-500 dark:text-gray-400">
        Langsung tersimpan setelah file dipilih, bisa lebih dari satu. Format:{" "}
        {accept.replaceAll(".", "").replaceAll(",", ", ").toUpperCase()}.
      </p>
    </div>
  );
};

export default AttachmentManager;

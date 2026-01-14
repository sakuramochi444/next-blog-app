"use client";
import { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { supabase } from "@/utils/supabase";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCloudUploadAlt,
  faSpinner,
  faCheckCircle,
  faExclamationCircle,
} from "@fortawesome/free-solid-svg-icons";

type Props = {
  onUpload: (url: string) => void;
  defaultUrl?: string;
};

const ImageUpload: React.FC<Props> = ({ onUpload, defaultUrl }) => {
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState(defaultUrl || "");
  const [error, setError] = useState("");

  const onDrop = useCallback(
    async (acceptedFiles: File[]) => {
      const file = acceptedFiles[0];
      if (!file) return;

      try {
        setUploading(true);
        setError("");

        // ファイル名の生成 (重複回避のためランダム文字列を付与)
        const fileExt = file.name.split(".").pop();
        const fileName = `${Math.random().toString(36).slice(2)}.${fileExt}`;
        const filePath = `covers/${fileName}`;

        // Supabase Storage へアップロード
        const { error: uploadError } = await supabase.storage
          .from("posters")
          .upload(filePath, file);

        if (uploadError) throw uploadError;

        // 公開URLを取得
        const { data } = supabase.storage
          .from("posters")
          .getPublicUrl(filePath);

        setPreview(data.publicUrl);
        onUpload(data.publicUrl); // 親コンポーネントにURLを通知
      } catch (e) {
        setError("アップロードに失敗しました。");
        console.error(e);
      } finally {
        setUploading(false);
      }
    },
    [onUpload],
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "image/*": [] },
    multiple: false,
  });

  return (
    <div className="space-y-2">
      <div
        {...getRootProps()}
        className={`relative flex min-h-[200px] cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed transition-all ${
          isDragActive
            ? "border-blue-500 bg-blue-50"
            : "border-slate-200 bg-slate-50 hover:border-slate-300"
        }`}
      >
        <input {...getInputProps()} />
        {preview ? (
          <div className="w-full p-2">
            <img
              src={preview}
              alt="Preview"
              className="h-[180px] w-full rounded-xl object-cover"
            />
            <div className="absolute top-4 right-4 rounded-full bg-emerald-500 p-2 text-white shadow-lg">
              <FontAwesomeIcon icon={faCheckCircle} />
            </div>
            <div className="mt-2 text-center text-xs font-bold text-slate-400 uppercase">
              画像をドロップして入れ替え
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center text-slate-400">
            <FontAwesomeIcon
              icon={uploading ? faSpinner : faCloudUploadAlt}
              className={`mb-3 text-4xl ${uploading && "animate-spin"}`}
            />
            <p className="text-sm font-bold tracking-widest uppercase">
              {uploading ? "Uploading..." : "Drag & Drop Image"}
            </p>
          </div>
        )}
      </div>
      {error && (
        <div className="flex items-center gap-1 text-xs font-bold text-rose-500">
          <FontAwesomeIcon icon={faExclamationCircle} /> {error}
        </div>
      )}
    </div>
  );
};

export default ImageUpload;

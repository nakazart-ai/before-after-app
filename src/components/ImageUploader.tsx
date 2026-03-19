"use client";

import { useRef, useState } from "react";

interface ImageUploaderProps {
  label: string;
  imageUrl: string | null;
  onImageSelected: (file: File) => void;
}

export default function ImageUploader({
  label,
  imageUrl,
  onImageSelected,
}: ImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(imageUrl);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPreview(URL.createObjectURL(file));
    onImageSelected(file);
  };

  return (
    <div className="flex flex-col items-center gap-2">
      <span className="text-sm font-semibold text-foreground/70">{label}</span>
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className="w-full aspect-[4/3] rounded-xl border-2 border-dashed border-border bg-card-bg
                   flex items-center justify-center overflow-hidden cursor-pointer
                   hover:border-primary transition-colors"
      >
        {preview ? (
          <img
            src={preview}
            alt={label}
            className="w-full h-full object-cover rounded-lg"
          />
        ) : (
          <div className="text-center text-foreground/40 px-4">
            <svg
              className="w-10 h-10 mx-auto mb-2"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"
              />
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"
              />
            </svg>
            <p className="text-sm">タップして撮影</p>
          </div>
        )}
      </button>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handleChange}
        className="hidden"
      />
      {preview && (
        <button
          type="button"
          onClick={() => {
            setPreview(null);
            if (inputRef.current) inputRef.current.value = "";
          }}
          className="text-xs text-red-500 hover:text-red-700"
        >
          写真を削除
        </button>
      )}
    </div>
  );
}

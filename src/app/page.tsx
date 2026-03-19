"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import type { Staff } from "@/lib/types";
import ImageUploader from "@/components/ImageUploader";

export default function NewReport() {
  const router = useRouter();
  const [staffList, setStaffList] = useState<Staff[]>([]);
  const [siteName, setSiteName] = useState("");
  const [staffId, setStaffId] = useState("");
  const [workDate, setWorkDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [beforeComment, setBeforeComment] = useState("");
  const [afterComment, setAfterComment] = useState("");
  const [notes, setNotes] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [beforeFile, setBeforeFile] = useState<File | null>(null);
  const [afterFile, setAfterFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      const { data } = await supabase
        .from("staff")
        .select("*")
        .order("name");
      if (data) setStaffList(data);
    };
    load();
  }, []);

  const uploadImage = async (file: File, prefix: string): Promise<string> => {
    const ext = file.name.split(".").pop();
    const path = `${prefix}/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
    const { error } = await supabase.storage
      .from("report-images")
      .upload(path, file);
    if (error) throw error;
    const {
      data: { publicUrl },
    } = supabase.storage.from("report-images").getPublicUrl(path);
    return publicUrl;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!siteName.trim() || !staffId) {
      setError("現場名と担当者名は必須です");
      return;
    }
    if (!beforeFile && !afterFile) {
      setError("少なくとも1枚の写真をアップロードしてください");
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const selectedStaff = staffList.find((s) => s.id === staffId);

      const beforeUrl = beforeFile
        ? await uploadImage(beforeFile, "before")
        : null;
      const afterUrl = afterFile
        ? await uploadImage(afterFile, "after")
        : null;

      const { error: insertError } = await supabase.from("reports").insert({
        site_name: siteName.trim(),
        work_date: workDate,
        staff_id: staffId,
        staff_name: selectedStaff?.name || "",
        before_image_url: beforeUrl,
        after_image_url: afterUrl,
        before_comment: beforeComment || null,
        after_comment: afterComment || null,
        notes: notes || null,
        customer_email: customerEmail || null,
      });

      if (insertError) throw insertError;

      router.push("/admin");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "送信中にエラーが発生しました"
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">新規報告を作成</h1>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* 基本情報 */}
        <div className="bg-card-bg rounded-2xl shadow-sm border border-border p-5 space-y-4">
          <div>
            <label className="block text-sm font-semibold mb-1">
              現場名 <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={siteName}
              onChange={(e) => setSiteName(e.target.value)}
              placeholder="例：○○ビル 3階"
              className="w-full px-4 py-3 rounded-xl border border-border bg-background
                         text-base focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold mb-1">
                作業日 <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                value={workDate}
                onChange={(e) => setWorkDate(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-border bg-background
                           text-base focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-1">
                担当者名 <span className="text-red-500">*</span>
              </label>
              <select
                value={staffId}
                onChange={(e) => setStaffId(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-border bg-background
                           text-base focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
              >
                <option value="">-- 担当者を選択 --</option>
                {staffList.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold mb-1">
              顧客メールアドレス（任意）
            </label>
            <input
              type="email"
              value={customerEmail}
              onChange={(e) => setCustomerEmail(e.target.value)}
              placeholder="例：customer@example.com"
              className="w-full px-4 py-3 rounded-xl border border-border bg-background
                         text-base focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold mb-1">
              備考（任意）
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="作業内容や特記事項など"
              rows={2}
              className="w-full px-4 py-3 rounded-xl border border-border bg-background
                         text-base focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary resize-none"
            />
          </div>
        </div>

        {/* 写真アップロード */}
        <div className="bg-card-bg rounded-2xl shadow-sm border border-border p-5 space-y-4">
          <h2 className="text-sm font-semibold text-foreground/70">
            写真を撮影・選択
          </h2>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <ImageUploader
                label="ビフォー（作業前）"
                imageUrl={null}
                onImageSelected={setBeforeFile}
              />
              <textarea
                value={beforeComment}
                onChange={(e) => setBeforeComment(e.target.value)}
                placeholder="作業前のコメント"
                rows={2}
                className="w-full px-3 py-2 rounded-lg border border-border bg-background
                           text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary resize-none"
              />
            </div>
            <div className="space-y-2">
              <ImageUploader
                label="アフター（作業後）"
                imageUrl={null}
                onImageSelected={setAfterFile}
              />
              <textarea
                value={afterComment}
                onChange={(e) => setAfterComment(e.target.value)}
                placeholder="作業後のコメント"
                rows={2}
                className="w-full px-3 py-2 rounded-lg border border-border bg-background
                           text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary resize-none"
              />
            </div>
          </div>
        </div>

        {error && (
          <div className="bg-red-50 text-red-600 px-4 py-3 rounded-xl text-sm border border-red-200">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="w-full py-4 rounded-2xl bg-primary text-white font-bold text-lg
                     hover:bg-primary-hover active:scale-[0.98] transition-all
                     disabled:opacity-50 disabled:cursor-not-allowed shadow-md"
        >
          {submitting ? "送信中..." : "報告を送信"}
        </button>
      </form>
    </div>
  );
}

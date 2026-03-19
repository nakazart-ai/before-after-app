"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { supabase } from "@/lib/supabase";
import type { Report } from "@/lib/types";

export default function PublicReport() {
  const params = useParams();
  const [report, setReport] = useState<Report | null>(null);
  const [loading, setLoading] = useState(true);
  const [confirming, setConfirming] = useState(false);

  useEffect(() => {
    const fetchReport = async () => {
      const { data, error } = await supabase
        .from("reports")
        .select("*")
        .eq("public_token", params.token)
        .single();

      if (!error && data) {
        setReport(data);
      }
      setLoading(false);
    };
    fetchReport();
  }, [params.token]);

  const handleConfirm = async () => {
    if (!report || report.customer_confirmed) return;
    setConfirming(true);
    const { error } = await supabase
      .from("reports")
      .update({
        customer_confirmed: true,
        customer_confirmed_at: new Date().toISOString(),
      })
      .eq("id", report.id);

    if (!error) {
      setReport({
        ...report,
        customer_confirmed: true,
        customer_confirmed_at: new Date().toISOString(),
      });
    }
    setConfirming(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-foreground/50">読み込み中...</div>
      </div>
    );
  }

  if (!report) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <p className="text-foreground/50 text-lg">
            報告が見つかりません
          </p>
          <p className="text-foreground/30 text-sm mt-2">
            URLが正しいかご確認ください
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      {/* ヘッダー */}
      <div className="bg-primary text-white rounded-2xl p-5 mb-6 text-center">
        <p className="text-sm opacity-80 mb-1">清掃完了報告</p>
        <h1 className="text-xl font-bold">{report.site_name}</h1>
      </div>

      {/* 基本情報 */}
      <div className="bg-card-bg rounded-2xl border border-border shadow-sm p-5 mb-6">
        <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
          <div>
            <span className="text-foreground/50">作業日：</span>
            <span className="font-medium">{report.work_date}</span>
          </div>
          <div>
            <span className="text-foreground/50">担当者：</span>
            <span className="font-medium">{report.staff_name}</span>
          </div>
        </div>
        {report.notes && (
          <p className="mt-3 text-sm text-foreground/70 bg-background rounded-xl p-3">
            {report.notes}
          </p>
        )}
      </div>

      {/* ビフォーアフター */}
      <div className="bg-card-bg rounded-2xl border border-border shadow-sm p-5 mb-6">
        <h2 className="text-sm font-semibold mb-4 text-foreground/70">
          ビフォー・アフター比較
        </h2>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-xs font-semibold text-center mb-2 text-foreground/50">
              作業前
            </p>
            {report.before_image_url ? (
              <img
                src={report.before_image_url}
                alt="作業前"
                className="w-full rounded-xl border border-border object-cover aspect-[4/3]"
              />
            ) : (
              <div className="w-full aspect-[4/3] bg-background rounded-xl border border-border flex items-center justify-center text-foreground/30 text-sm">
                写真なし
              </div>
            )}
            {report.before_comment && (
              <p className="mt-2 text-sm text-foreground/70 bg-background rounded-lg p-3">
                {report.before_comment}
              </p>
            )}
          </div>
          <div>
            <p className="text-xs font-semibold text-center mb-2 text-foreground/50">
              作業後
            </p>
            {report.after_image_url ? (
              <img
                src={report.after_image_url}
                alt="作業後"
                className="w-full rounded-xl border border-border object-cover aspect-[4/3]"
              />
            ) : (
              <div className="w-full aspect-[4/3] bg-background rounded-xl border border-border flex items-center justify-center text-foreground/30 text-sm">
                写真なし
              </div>
            )}
            {report.after_comment && (
              <p className="mt-2 text-sm text-foreground/70 bg-background rounded-lg p-3">
                {report.after_comment}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* 確認ボタン */}
      <div className="bg-card-bg rounded-2xl border border-border shadow-sm p-5 text-center">
        {report.customer_confirmed ? (
          <div className="flex flex-col items-center gap-2">
            <svg
              className="w-12 h-12 text-green-500"
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path
                fillRule="evenodd"
                d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                clipRule="evenodd"
              />
            </svg>
            <p className="text-green-700 font-bold">確認済みです</p>
            <p className="text-xs text-foreground/40">
              {new Date(report.customer_confirmed_at!).toLocaleString("ja-JP")}
              に確認
            </p>
          </div>
        ) : (
          <>
            <p className="text-sm text-foreground/60 mb-4">
              内容をご確認の上、下のボタンを押してください
            </p>
            <button
              onClick={handleConfirm}
              disabled={confirming}
              className="w-full max-w-xs py-4 rounded-2xl bg-success text-white font-bold text-lg
                         hover:opacity-90 active:scale-[0.98] transition-all
                         disabled:opacity-50 shadow-md"
            >
              {confirming ? "処理中..." : "確認しました"}
            </button>
          </>
        )}
      </div>
    </div>
  );
}

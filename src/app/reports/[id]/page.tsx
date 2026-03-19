"use client";

import { useEffect, useState, useRef } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import type { Report } from "@/lib/types";

export default function ReportDetail() {
  const params = useParams();
  const [report, setReport] = useState<Report | null>(null);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [sendResult, setSendResult] = useState<string | null>(null);
  const printRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchReport = async () => {
      const { data, error } = await supabase
        .from("reports")
        .select("*")
        .eq("id", params.id)
        .single();

      if (!error && data) {
        setReport(data);
      }
      setLoading(false);
    };
    fetchReport();
  }, [params.id]);

  const handleExportPdf = () => {
    window.print();
  };

  const handleSendEmail = async () => {
    if (!report?.customer_email) {
      setSendResult("顧客メールアドレスが設定されていません");
      return;
    }
    setSending(true);
    setSendResult(null);
    try {
      const res = await fetch("/api/send-report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reportId: report.id }),
      });
      const data = await res.json();
      if (res.ok) {
        setSendResult("メールを送信しました");
      } else {
        setSendResult(data.error || "送信に失敗しました");
      }
    } catch {
      setSendResult("送信中にエラーが発生しました");
    } finally {
      setSending(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="text-foreground/50">読み込み中...</div>
      </div>
    );
  }

  if (!report) {
    return (
      <div className="text-center py-20">
        <p className="text-foreground/50 mb-4">報告が見つかりません</p>
        <Link
          href="/admin"
          className="text-primary hover:underline font-semibold"
        >
          一覧に戻る
        </Link>
      </div>
    );
  }

  const publicUrl = `${typeof window !== "undefined" ? window.location.origin : ""}/public/${report.public_token}`;

  return (
    <div>
      <Link
        href="/admin"
        className="no-print inline-flex items-center gap-1 text-sm text-primary hover:underline mb-4"
      >
        <svg
          className="w-4 h-4"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M15 19l-7-7 7-7"
          />
        </svg>
        一覧に戻る
      </Link>

      {/* アクションボタン */}
      <div className="no-print flex flex-wrap gap-3 mb-6">
        <button
          onClick={handleExportPdf}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-foreground text-background
                     text-sm font-semibold hover:opacity-90 transition-opacity"
        >
          <svg
            className="w-4 h-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
            />
          </svg>
          PDF出力
        </button>
        <button
          onClick={handleSendEmail}
          disabled={sending}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-white
                     text-sm font-semibold hover:bg-primary-hover transition-colors disabled:opacity-50"
        >
          <svg
            className="w-4 h-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
            />
          </svg>
          {sending ? "送信中..." : "メールで送信"}
        </button>
      </div>

      {sendResult && (
        <div
          className={`no-print mb-4 px-4 py-3 rounded-xl text-sm border ${
            sendResult.includes("失敗") || sendResult.includes("エラー") || sendResult.includes("設定されていません")
              ? "bg-red-50 text-red-600 border-red-200"
              : "bg-green-50 text-green-700 border-green-200"
          }`}
        >
          {sendResult}
        </div>
      )}

      {/* 顧客確認ステータス */}
      <div className="no-print mb-6 flex flex-wrap items-center gap-3">
        <div
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium border ${
            report.customer_confirmed
              ? "bg-green-50 text-green-700 border-green-200"
              : "bg-yellow-50 text-yellow-700 border-yellow-200"
          }`}
        >
          {report.customer_confirmed ? (
            <>
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path
                  fillRule="evenodd"
                  d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                  clipRule="evenodd"
                />
              </svg>
              顧客確認済（{new Date(report.customer_confirmed_at!).toLocaleString("ja-JP")}）
            </>
          ) : (
            "顧客未確認"
          )}
        </div>
        <button
          onClick={() => {
            navigator.clipboard.writeText(publicUrl);
            alert("顧客確認用URLをコピーしました");
          }}
          className="text-xs text-primary hover:underline font-medium"
        >
          確認用URLをコピー
        </button>
      </div>

      {/* 印刷用エリア */}
      <div ref={printRef} className="bg-white">
        {/* 基本情報 */}
        <div className="bg-card-bg rounded-2xl border border-border shadow-sm p-5 mb-6">
          <h1 className="text-xl font-bold mb-3">{report.site_name}</h1>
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

        {/* ビフォーアフター比較 */}
        <div className="bg-card-bg rounded-2xl border border-border shadow-sm p-5">
          <h2 className="text-sm font-semibold mb-4 text-foreground/70">
            ビフォー・アフター比較
          </h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-xs font-semibold text-center mb-2 text-foreground/50">
                ビフォー（作業前）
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
                アフター（作業後）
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
      </div>
    </div>
  );
}

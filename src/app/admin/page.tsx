"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import type { Report } from "@/lib/types";

export default function AdminPage() {
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchReports = async () => {
      const { data, error } = await supabase
        .from("reports")
        .select("*")
        .order("created_at", { ascending: false });

      if (!error && data) {
        setReports(data);
      }
      setLoading(false);
    };
    fetchReports();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="text-foreground/50">読み込み中...</div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">報告一覧</h1>
        <span className="text-sm text-foreground/50">
          全{reports.length}件
        </span>
      </div>

      {reports.length === 0 ? (
        <div className="bg-card-bg rounded-2xl border border-border p-10 text-center">
          <p className="text-foreground/50 mb-4">まだ報告がありません</p>
          <Link
            href="/"
            className="inline-block px-6 py-3 bg-primary text-white rounded-xl font-semibold hover:bg-primary-hover transition-colors"
          >
            報告を作成する
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {reports.map((report) => (
            <Link
              key={report.id}
              href={`/reports/${report.id}`}
              className="block bg-card-bg rounded-2xl border border-border shadow-sm
                         hover:shadow-md hover:border-primary/30 transition-all p-4"
            >
              <div className="flex gap-4">
                {/* サムネイル */}
                <div className="flex gap-1 shrink-0">
                  {report.before_image_url ? (
                    <img
                      src={report.before_image_url}
                      alt="before"
                      className="w-16 h-16 object-cover rounded-lg"
                    />
                  ) : (
                    <div className="w-16 h-16 bg-background rounded-lg flex items-center justify-center text-xs text-foreground/30">
                      なし
                    </div>
                  )}
                  {report.after_image_url ? (
                    <img
                      src={report.after_image_url}
                      alt="after"
                      className="w-16 h-16 object-cover rounded-lg"
                    />
                  ) : (
                    <div className="w-16 h-16 bg-background rounded-lg flex items-center justify-center text-xs text-foreground/30">
                      なし
                    </div>
                  )}
                </div>

                {/* 情報 */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-base truncate">
                      {report.site_name}
                    </h3>
                    {report.customer_confirmed && (
                      <span className="shrink-0 text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-medium">
                        確認済
                      </span>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-x-3 gap-y-1 mt-1 text-sm text-foreground/60">
                    <span>{report.work_date}</span>
                    <span>{report.staff_name}</span>
                  </div>
                  {report.notes && (
                    <p className="text-xs text-foreground/40 mt-1 truncate">
                      {report.notes}
                    </p>
                  )}
                </div>

                {/* 矢印 */}
                <div className="flex items-center text-foreground/30">
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 5l7 7-7 7"
                    />
                  </svg>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

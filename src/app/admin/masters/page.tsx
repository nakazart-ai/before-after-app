"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import type { Staff } from "@/lib/types";

export default function MastersPage() {
  const [staffList, setStaffList] = useState<Staff[]>([]);
  const [loading, setLoading] = useState(true);
  const [newName, setNewName] = useState("");
  const [adding, setAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState("");

  const loadData = async () => {
    const { data } = await supabase
      .from("staff")
      .select("*")
      .order("name");
    if (data) setStaffList(data);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleAdd = async () => {
    if (!newName.trim()) return;
    setAdding(true);
    await supabase.from("staff").insert({ name: newName.trim() });
    setNewName("");
    setAdding(false);
    await loadData();
  };

  const handleUpdate = async (id: string) => {
    if (!editingName.trim()) return;
    await supabase.from("staff").update({ name: editingName.trim() }).eq("id", id);
    setEditingId(null);
    await loadData();
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`「${name}」を削除しますか？`)) return;
    await supabase.from("staff").delete().eq("id", id);
    await loadData();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="text-foreground/50">読み込み中...</div>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">マスタ管理</h1>

      <div className="bg-card-bg rounded-2xl border border-border shadow-sm p-5">
        <h2 className="text-lg font-bold mb-4">担当者マスタ</h2>

        {/* 追加フォーム */}
        <div className="flex gap-2 mb-4">
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleAdd()}
            placeholder="新しい担当者名を入力"
            className="flex-1 px-4 py-2 rounded-xl border border-border bg-background
                       text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
          />
          <button
            onClick={handleAdd}
            disabled={adding || !newName.trim()}
            className="px-5 py-2 rounded-xl bg-primary text-white text-sm font-semibold
                       hover:bg-primary-hover transition-colors disabled:opacity-50"
          >
            追加
          </button>
        </div>

        {/* リスト */}
        {staffList.length === 0 ? (
          <p className="text-sm text-foreground/40 text-center py-4">
            担当者が登録されていません
          </p>
        ) : (
          <ul className="space-y-2">
            {staffList.map((item) => (
              <li
                key={item.id}
                className="flex items-center gap-2 px-4 py-2 bg-background rounded-xl"
              >
                {editingId === item.id ? (
                  <>
                    <input
                      type="text"
                      value={editingName}
                      onChange={(e) => setEditingName(e.target.value)}
                      onKeyDown={(e) =>
                        e.key === "Enter" && handleUpdate(item.id)
                      }
                      className="flex-1 px-3 py-1 rounded-lg border border-border bg-card-bg
                                 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                      autoFocus
                    />
                    <button
                      onClick={() => handleUpdate(item.id)}
                      className="text-xs text-primary font-semibold hover:underline"
                    >
                      保存
                    </button>
                    <button
                      onClick={() => setEditingId(null)}
                      className="text-xs text-foreground/50 hover:underline"
                    >
                      取消
                    </button>
                  </>
                ) : (
                  <>
                    <span className="flex-1 text-sm">{item.name}</span>
                    <button
                      onClick={() => {
                        setEditingId(item.id);
                        setEditingName(item.name);
                      }}
                      className="text-xs text-primary font-semibold hover:underline"
                    >
                      編集
                    </button>
                    <button
                      onClick={() => handleDelete(item.id, item.name)}
                      className="text-xs text-red-500 font-semibold hover:underline"
                    >
                      削除
                    </button>
                  </>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

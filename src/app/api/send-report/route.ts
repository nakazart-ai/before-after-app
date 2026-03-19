import { NextRequest, NextResponse } from "next/server";
import { Resend } from "resend";
import { createClient } from "@supabase/supabase-js";

const supabaseUrl =
  process.env.NEXT_PUBLIC_SUPABASE_URL || "https://placeholder.supabase.co";
const supabaseAnonKey =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "placeholder";
const supabase = createClient(supabaseUrl, supabaseAnonKey);

export async function POST(request: NextRequest) {
  try {
    const { reportId } = await request.json();

    if (!process.env.RESEND_API_KEY) {
      return NextResponse.json(
        { error: "メール送信が設定されていません（RESEND_API_KEY未設定）" },
        { status: 500 }
      );
    }

    const { data: report, error } = await supabase
      .from("reports")
      .select("*")
      .eq("id", reportId)
      .single();

    if (error || !report) {
      return NextResponse.json(
        { error: "報告が見つかりません" },
        { status: 404 }
      );
    }

    if (!report.customer_email) {
      return NextResponse.json(
        { error: "顧客メールアドレスが設定されていません" },
        { status: 400 }
      );
    }

    const baseUrl =
      process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";
    const publicUrl = `${baseUrl}/public/${report.public_token}`;

    const resend = new Resend(process.env.RESEND_API_KEY);
    const emailFrom = process.env.EMAIL_FROM || "noreply@example.com";

    await resend.emails.send({
      from: emailFrom,
      to: report.customer_email,
      subject: `【清掃完了報告】${report.site_name} ${report.work_date}`,
      html: `
        <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <h2 style="color: #2563eb; border-bottom: 2px solid #2563eb; padding-bottom: 10px;">
            清掃完了報告
          </h2>
          <table style="width: 100%; border-collapse: collapse; margin: 20px 0;">
            <tr>
              <td style="padding: 8px; border-bottom: 1px solid #e2e8f0; color: #64748b; width: 100px;">現場名</td>
              <td style="padding: 8px; border-bottom: 1px solid #e2e8f0; font-weight: bold;">${report.site_name}</td>
            </tr>
            <tr>
              <td style="padding: 8px; border-bottom: 1px solid #e2e8f0; color: #64748b;">作業日</td>
              <td style="padding: 8px; border-bottom: 1px solid #e2e8f0;">${report.work_date}</td>
            </tr>
            <tr>
              <td style="padding: 8px; border-bottom: 1px solid #e2e8f0; color: #64748b;">担当者</td>
              <td style="padding: 8px; border-bottom: 1px solid #e2e8f0;">${report.staff_name}</td>
            </tr>
          </table>
          ${report.notes ? `<p style="color: #475569; background: #f8fafc; padding: 12px; border-radius: 8px;">${report.notes}</p>` : ""}
          <div style="margin: 30px 0; text-align: center;">
            <a href="${publicUrl}"
               style="display: inline-block; background: #2563eb; color: white; padding: 14px 32px;
                      border-radius: 12px; text-decoration: none; font-weight: bold; font-size: 16px;">
              報告を確認する
            </a>
          </div>
          <p style="color: #94a3b8; font-size: 12px; text-align: center; margin-top: 30px;">
            このメールは清掃報告アプリから自動送信されています
          </p>
        </div>
      `,
    });

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Email send error:", err);
    return NextResponse.json(
      { error: "メール送信に失敗しました" },
      { status: 500 }
    );
  }
}

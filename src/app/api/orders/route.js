import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase";

function generateOrderCode() {
  const randomNumber = Math.floor(1000 + Math.random() * 9000);
  return `orderan${randomNumber}`;
}

function escapeHtml(text) {
  return String(text || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function formatRupiahServer(amount) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0
  }).format(amount);
}

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const email = (searchParams.get("email") || "").trim().toLowerCase();
    const orderCode = (searchParams.get("orderCode") || "").trim().toLowerCase();

    if (!email && !orderCode) {
      return NextResponse.json(
        {
          error:
            "Silakan masukkan Gmail atau Nomor Order untuk melihat riwayat transaksi."
        },
        { status: 400 }
      );
    }

    const supabase = getSupabaseAdmin();
    let query = supabase
      .from("orders")
      .select(
        "order_code, customer_email, payment_method, items, total_amount, status, proof_image_url, admin_note, created_at, updated_at"
      )
      .order("created_at", { ascending: false });

    if (orderCode) {
      query = query.ilike("order_code", `%${orderCode}%`);
    }
    if (email) {
      query = query.ilike("customer_email", email);
    }

    const { data, error } = await query;

    if (error) {
      console.error("Supabase GET orders error:", error);
      return NextResponse.json(
        { error: "Gagal mengambil data riwayat pesanan dari database." },
        { status: 500 }
      );
    }

    return NextResponse.json({ orders: data || [] });
  } catch (error) {
    console.error("GET /api/orders error:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan pada server." },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const formData = await request.formData();
    const customerEmail = String(formData.get("customerEmail") || "")
      .trim()
      .toLowerCase();
    const paymentMethod = String(formData.get("paymentMethod") || "").trim();
    const itemsRaw = String(formData.get("items") || "[]");
    const proofFile = formData.get("proofImage");

    if (!customerEmail || !customerEmail.includes("@")) {
      return NextResponse.json(
        { error: "Alamat Gmail wajib diisi dengan format yang valid." },
        { status: 400 }
      );
    }

    if (!paymentMethod) {
      return NextResponse.json(
        { error: "Metode pembayaran wajib dipilih." },
        { status: 400 }
      );
    }

    if (!proofFile || typeof proofFile === "string" || proofFile.size === 0) {
      return NextResponse.json(
        { error: "Foto bukti transfer wajib diunggah sebelum konfirmasi." },
        { status: 400 }
      );
    }

    if (proofFile.size > 5 * 1024 * 1024) {
      return NextResponse.json(
        { error: "Ukuran foto bukti transfer maksimal 5 MB." },
        { status: 400 }
      );
    }

    let items = [];
    try {
      items = JSON.parse(itemsRaw);
    } catch {
      return NextResponse.json(
        { error: "Format data item pesanan tidak valid." },
        { status: 400 }
      );
    }

    if (!Array.isArray(items) || items.length === 0) {
      return NextResponse.json(
        { error: "Keranjang pesanan tidak boleh kosong." },
        { status: 400 }
      );
    }

    const totalAmount = items.reduce(
      (sum, item) => sum + Number(item.price || 0) * Number(item.quantity || 1),
      0
    );

    const supabase = getSupabaseAdmin();

    // Pastikan nomor order unik (format: orderanXXXX)
    let orderCode = generateOrderCode();
    for (let attempt = 0; attempt < 5; attempt++) {
      const { data: existing } = await supabase
        .from("orders")
        .select("order_code")
        .eq("order_code", orderCode)
        .maybeSingle();

      if (!existing) break;
      orderCode = generateOrderCode();
    }

    // Upload foto bukti transfer ke Supabase Storage
    const originalName = proofFile.name || "bukti.jpg";
    const extension = originalName.split(".").pop()?.toLowerCase() || "jpg";
    const safeExtension = ["jpg", "jpeg", "png", "webp"].includes(extension)
      ? extension
      : "jpg";
    const filePath = `${orderCode}-${Date.now()}.${safeExtension}`;
    const arrayBuffer = await proofFile.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const { error: uploadError } = await supabase.storage
      .from("payment-proofs")
      .upload(filePath, buffer, {
        contentType: proofFile.type || "image/jpeg",
        upsert: false
      });

    if (uploadError) {
      console.error("Supabase storage upload error:", uploadError);
      return NextResponse.json(
        { error: "Gagal mengunggah foto bukti transfer ke server cloud." },
        { status: 500 }
      );
    }

    const { data: publicUrlData } = supabase.storage
      .from("payment-proofs")
      .getPublicUrl(filePath);
    const proofImageUrl = publicUrlData.publicUrl;

    // Simpan pesanan ke tabel PostgreSQL
    const { data: createdOrder, error: insertError } = await supabase
      .from("orders")
      .insert({
        order_code: orderCode,
        customer_email: customerEmail,
        payment_method: paymentMethod,
        items,
        total_amount: totalAmount,
        status: "Menunggu Verifikasi",
        proof_image_url: proofImageUrl
      })
      .select()
      .single();

    if (insertError) {
      console.error("Supabase insert order error:", insertError);
      return NextResponse.json(
        { error: "Gagal menyimpan pesanan ke database." },
        { status: 500 }
      );
    }

    // Kirim notifikasi ke Telegram Bot Admin (menggunakan token di backend)
    const botToken = process.env.TELEGRAM_BOT_TOKEN;
    const adminChatId = process.env.TELEGRAM_ADMIN_CHAT_ID;

    if (botToken && adminChatId) {
      const itemsText = items
        .map((item, idx) => {
          const lines = [
            `${idx + 1}. <b>${escapeHtml(item.productName)}</b>`,
            `   Varian: ${escapeHtml(item.variantLabel)}`,
            `   Jumlah: ${Number(item.quantity || 1)}x (${formatRupiahServer(
              Number(item.price || 0) * Number(item.quantity || 1)
            )})`
          ];
          if (item.target) {
            lines.push(`   Target/ID: <code>${escapeHtml(item.target)}</code>`);
          }
          if (item.serverId) {
            lines.push(`   Server ID: <code>${escapeHtml(item.serverId)}</code>`);
          }
          return lines.join("\n");
        })
        .join("\n\n");

      const caption = [
        `🛒 <b>PESANAN BARU - REMSDIGI</b>`,
        `━━━━━━━━━━━━━━━━━━`,
        `📦 <b>No. Order:</b> <code>${escapeHtml(orderCode)}</code>`,
        `📧 <b>Gmail Pembeli:</b> <code>${escapeHtml(customerEmail)}</code>`,
        `💳 <b>Metode Bayar:</b> ${escapeHtml(paymentMethod)}`,
        `💰 <b>Total Harga:</b> <b>${formatRupiahServer(totalAmount)}</b>`,
        `📌 <b>Status:</b> Menunggu Verifikasi`,
        `━━━━━━━━━━━━━━━━━━`,
        `<b>Detail Produk:</b>`,
        itemsText,
        `━━━━━━━━━━━━━━━━━━`,
        `<i>Balas perintah untuk update status:</i>`,
        `<code>/${orderCode} #proses</code>`,
        `<code>/${orderCode} #selesai</code>`,
        `<code>/${orderCode} #tolak</code>`
      ].join("\n");

      const telegramForm = new FormData();
      telegramForm.append("chat_id", adminChatId);
      telegramForm.append("caption", caption);
      telegramForm.append("parse_mode", "HTML");
      telegramForm.append(
        "photo",
        new Blob([buffer], { type: proofFile.type || "image/jpeg" }),
        filePath
      );

      try {
        const tgRes = await fetch(
          `https://api.telegram.org/bot${botToken}/sendPhoto`,
          {
            method: "POST",
            body: telegramForm
          }
        );

        if (!tgRes.ok) {
          const tgErrText = await tgRes.text();
          console.error("Telegram sendPhoto error:", tgErrText);
        }
      } catch (tgError) {
        console.error("Failed to send Telegram notification:", tgError);
      }
    }

    return NextResponse.json(
      {
        message: "Pesanan berhasil dibuat dan sedang menunggu verifikasi admin.",
        order: createdOrder
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/orders error:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan saat memproses pesanan." },
      { status: 500 }
    );
  }
}

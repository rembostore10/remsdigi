import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase";

async function sendTelegramReply(chatId, text, replyToMessageId) {
  const botToken = process.env.TELEGRAM_BOT_TOKEN;
  if (!botToken || !chatId) return;

  await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: chatId,
      text,
      parse_mode: "HTML",
      reply_to_message_id: replyToMessageId
    })
  });
}

export async function POST(request) {
  try {
    // Verifikasi secret header webhook agar tidak bisa dipanggil sembarang orang
    const expectedSecret = process.env.TELEGRAM_WEBHOOK_SECRET;
    if (expectedSecret) {
      const receivedSecret = request.headers.get(
        "x-telegram-bot-api-secret-token"
      );
      if (receivedSecret !== expectedSecret) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }
    }

    const update = await request.json();
    const message = update?.message;
    if (!message || !message.text) {
      return NextResponse.json({ ok: true });
    }

    const chatId = String(message.chat.id);
    const adminChatId = String(process.env.TELEGRAM_ADMIN_CHAT_ID || "");

    // Hanya izinkan admin yang terdaftar untuk mengubah status pesanan
    if (adminChatId && chatId !== adminChatId) {
      await sendTelegramReply(
        chatId,
        "Maaf, Anda tidak memiliki izin untuk mengubah status pesanan.",
        message.message_id
      );
      return NextResponse.json({ ok: true });
    }

    const text = message.text.trim();
    // Mendukung format: /orderan9825 #selesai atau /orderan9825 #proses atau /orderan9825 #tolak
    const commandMatch = text.match(
      /^\/(orderan\d+)\s+#(selesai|proses|tolak|menunggu)(?:\s+(.+))?$/i
    );

    if (!commandMatch) {
      return NextResponse.json({ ok: true });
    }

    const orderCode = commandMatch[1].toLowerCase();
    const action = commandMatch[2].toLowerCase();
    const optionalNote = (commandMatch[3] || "").trim();

    let newStatus = "Menunggu Verifikasi";
    if (action === "selesai") newStatus = "Selesai";
    if (action === "proses") newStatus = "Diproses";
    if (action === "tolak") newStatus = "Ditolak";

    const supabase = getSupabaseAdmin();
    const updatePayload = { status: newStatus };
    if (optionalNote) {
      updatePayload.admin_note = optionalNote;
    } else if (newStatus === "Selesai") {
      updatePayload.admin_note =
        "Pesanan telah selesai! Silakan cek kotak masuk atau folder spam Gmail yang Anda cantumkan saat checkout.";
    }

    const { data: updatedOrder, error } = await supabase
      .from("orders")
      .update(updatePayload)
      .eq("order_code", orderCode)
      .select("order_code, customer_email, status")
      .maybeSingle();

    if (error) {
      console.error("Webhook update order error:", error);
      await sendTelegramReply(
        chatId,
        `Gagal memperbarui pesanan <code>${orderCode}</code> karena kesalahan database.`,
        message.message_id
      );
      return NextResponse.json({ ok: true });
    }

    if (!updatedOrder) {
      await sendTelegramReply(
        chatId,
        `Nomor order <code>${orderCode}</code> tidak ditemukan di database.`,
        message.message_id
      );
      return NextResponse.json({ ok: true });
    }

    await sendTelegramReply(
      chatId,
      `✅ Status pesanan <b>${updatedOrder.order_code}</b> berhasil diubah menjadi <b>${updatedOrder.status}</b>.\nPembeli (<code>${updatedOrder.customer_email}</code>) kini dapat melihat pembaruan di halaman Riwayat website.`,
      message.message_id
    );

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("POST /api/telegram/webhook error:", error);
    return NextResponse.json({ ok: true });
  }
}

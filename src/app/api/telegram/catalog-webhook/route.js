import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase";

const BOT_TOKEN = process.env.TELEGRAM_CATALOG_BOT_TOKEN;
const ADMIN_CHAT_ID = String(process.env.TELEGRAM_ADMIN_CHAT_ID || "");

async function tgCall(method, payload) {
  await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/${method}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
}

async function sendMenu(chatId, messageId = null) {
  const payload = {
    chat_id: chatId,
    text: "🛠 <b>Panel Katalog remsdigi</b>\nSilakan pilih menu di bawah ini:",
    parse_mode: "HTML",
    reply_markup: {
      inline_keyboard: [
        [
          { text: "➕ Tambah Produk", callback_data: "menu:add" },
          { text: "✏️ Ganti Produk", callback_data: "menu:edit_name" }
        ],
        [
          { text: "💰 Ganti Harga", callback_data: "menu:edit_price" },
          { text: "📝 Tambah/Ganti Deskripsi", callback_data: "menu:edit_desc" }
        ],
        [
          { text: "🖼 Tambah/Ganti Foto", callback_data: "menu:edit_photo" },
          { text: "🗑 Hapus Produk", callback_data: "menu:delete" }
        ]
      ]
    }
  };
  if (messageId) {
    payload.message_id = messageId;
    return tgCall("editMessageText", payload);
  }
  return tgCall("sendMessage", payload);
}

function categoryKeyboard(mode) {
  return {
    inline_keyboard: [
      [{ text: "📱 Aplikasi Premium", callback_data: `cat:${mode}:aplikasi-premium:umum` }],
      [{ text: "📣 Suntik Sosmed", callback_data: `cat:${mode}:kebsos:umum` }],
      [{ text: "🎮 Topup", callback_data: `cat:${mode}:topup:pick_sub` }],
      [{ text: "⬅️ Kembali ke Menu", callback_data: "menu:home" }]
    ]
  };
}

function topupSubKeyboard(mode) {
  return {
    inline_keyboard: [
      [{ text: "🕹 Game", callback_data: `cat:${mode}:topup:game` }],
      [{ text: "💳 E-Wallet", callback_data: `cat:${mode}:topup:ewallet` }],
      [{ text: "⬅️ Kembali", callback_data: `menu:${mode}` }]
    ]
  };
}

function slugify(text) {
  return (
    String(text || "produk")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") +
    "-" +
    Math.floor(100 + Math.random() * 900)
  );
}

async function getSession(supabase, chatId) {
  const { data } = await supabase
    .from("catalog_bot_sessions")
    .select("*")
    .eq("chat_id", chatId)
    .maybeSingle();
  return data || { chat_id: chatId, flow: "", step: "", draft: {} };
}

async function setSession(supabase, chatId, flow, step, draft = {}) {
  await supabase.from("catalog_bot_sessions").upsert({
    chat_id: chatId,
    flow,
    step,
    draft,
    updated_at: new Date().toISOString()
  });
}

async function uploadPhotoToSupabase(supabase, fileId, prefix) {
  const fileRes = await fetch(
    `https://api.telegram.org/bot${BOT_TOKEN}/getFile?file_id=${fileId}`
  );
  const fileJson = await fileRes.json();
  const filePath = fileJson?.result?.file_path;
  if (!filePath) throw new Error("Gagal mengambil file_path Telegram");

  const imgRes = await fetch(
    `https://api.telegram.org/file/bot${BOT_TOKEN}/${filePath}`
  );
  const buffer = Buffer.from(await imgRes.arrayBuffer());
  const storagePath = `${prefix}-${Date.now()}.jpg`;

  const { error } = await supabase.storage
    .from("product-images")
    .upload(storagePath, buffer, { contentType: "image/jpeg", upsert: false });

  if (error) throw error;
  const { data } = supabase.storage
    .from("product-images")
    .getPublicUrl(storagePath);
  return data.publicUrl;
}

export async function POST(request) {
  try {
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
    const supabase = getSupabaseAdmin();

    // 1. Handle tombol (callback_query)
    if (update.callback_query) {
      const cq = update.callback_query;
      const chatId = String(cq.message.chat.id);
      const messageId = cq.message.message_id;
      const data = cq.data || "";

      await tgCall("answerCallbackQuery", { callback_query_id: cq.id });
      if (ADMIN_CHAT_ID && chatId !== ADMIN_CHAT_ID) {
        return NextResponse.json({ ok: true });
      }

      if (data === "menu:home") {
        await setSession(supabase, Number(chatId), "", "", {});
        await sendMenu(chatId, messageId);
        return NextResponse.json({ ok: true });
      }

      if (data.startsWith("menu:")) {
        const mode = data.split(":")[1];
        await tgCall("editMessageText", {
          chat_id: chatId,
          message_id: messageId,
          text: "Pilih kategori produk:",
          reply_markup: categoryKeyboard(mode)
        });
        return NextResponse.json({ ok: true });
      }

      if (data.startsWith("cat:")) {
        const [, mode, category, subcategory] = data.split(":");
        if (category === "topup" && subcategory === "pick_sub") {
          await tgCall("editMessageText", {
            chat_id: chatId,
            message_id: messageId,
            text: "Pilih jenis Topup:",
            reply_markup: topupSubKeyboard(mode)
          });
          return NextResponse.json({ ok: true });
        }

        if (mode === "add") {
          await setSession(supabase, Number(chatId), "add", "waiting_name", {
            category,
            subcategory
          });
          await tgCall("sendMessage", {
            chat_id: chatId,
            text: `Kategori: <b>${category}</b> (${subcategory})\nKetik <b>Nama Produk</b> yang ingin ditambahkan:`,
            parse_mode: "HTML"
          });
          return NextResponse.json({ ok: true });
        }

        const { data: products } = await supabase
          .from("catalog_products")
          .select("id, name, badge")
          .eq("category", category)
          .eq("subcategory", subcategory)
          .eq("is_active", true)
          .order("created_at", { ascending: false });

        if (!products || products.length === 0) {
          await tgCall("sendMessage", {
            chat_id: chatId,
            text: "Belum ada produk di kategori ini.",
            reply_markup: {
              inline_keyboard: [
                [{ text: "➕ Tambah Produk Baru", callback_data: "menu:add" }],
                [{ text: "⬅️ Menu Utama", callback_data: "menu:home" }]
              ]
            }
          });
          return NextResponse.json({ ok: true });
        }

        const rows = products.map((p) => [
          {
            text: `${p.name} (${p.badge})`,
            callback_data: `pick:${mode}:${p.id}`
          }
        ]);
        rows.push([{ text: "⬅️ Menu Utama", callback_data: "menu:home" }]);

        await tgCall("sendMessage", {
          chat_id: chatId,
          text: "Pilih produk:",
          reply_markup: { inline_keyboard: rows }
        });
        return NextResponse.json({ ok: true });
      }

      if (data.startsWith("pick:")) {
        const [, mode, productId] = data.split(":");
        const { data: product } = await supabase
          .from("catalog_products")
          .select("id, name, description")
          .eq("id", productId)
          .maybeSingle();

        if (!product) {
          await tgCall("sendMessage", {
            chat_id: chatId,
            text: "Produk tidak ditemukan."
          });
          return NextResponse.json({ ok: true });
        }

        if (mode === "delete") {
          await tgCall("sendMessage", {
            chat_id: chatId,
            text: `Yakin ingin menghapus produk <b>${product.name}</b>?`,
            parse_mode: "HTML",
            reply_markup: {
              inline_keyboard: [
                [{ text: "🗑 Hapus", callback_data: `del_yes:${product.id}` }],
                [{ text: "❌ Batal", callback_data: "menu:home" }]
              ]
            }
          });
        } else if (mode === "edit_name") {
          await setSession(supabase, Number(chatId), "edit_name", "waiting_value", {
            productId
          });
          await tgCall("sendMessage", {
            chat_id: chatId,
            text: `Masukkan <b>nama baru</b> untuk <b>${product.name}</b>:`,
            parse_mode: "HTML"
          });
        } else if (mode === "edit_desc") {
          await setSession(supabase, Number(chatId), "edit_desc", "waiting_value", {
            productId
          });
          await tgCall("sendMessage", {
            chat_id: chatId,
            text: `Deskripsi saat ini:\n<i>${product.description || "(kosong)"}</i>\n\nKetik <b>deskripsi baru / tambahan</b>:`,
            parse_mode: "HTML"
          });
        } else if (mode === "edit_photo") {
          await setSession(supabase, Number(chatId), "edit_photo", "waiting_photo", {
            productId
          });
          await tgCall("sendMessage", {
            chat_id: chatId,
            text: `Kirim <b>foto baru</b> untuk <b>${product.name}</b>:`,
            parse_mode: "HTML"
          });
        } else if (mode === "edit_price") {
          const { data: variants } = await supabase
            .from("catalog_variants")
            .select("id, label, price")
            .eq("product_id", productId);

          if (!variants || variants.length === 0) {
            await tgCall("sendMessage", {
              chat_id: chatId,
              text: "Produk ini belum punya varian harga."
            });
          } else {
            const buttons = variants.map((v) => [
              {
                text: `${v.label} — Rp${v.price}`,
                callback_data: `pick_var:${v.id}`
              }
            ]);
            buttons.push([{ text: "⬅️ Menu Utama", callback_data: "menu:home" }]);
            await tgCall("sendMessage", {
              chat_id: chatId,
              text: `Pilih varian <b>${product.name}</b> yang mau diganti harganya:`,
              parse_mode: "HTML",
              reply_markup: { inline_keyboard: buttons }
            });
          }
        }
        return NextResponse.json({ ok: true });
      }

      if (data.startsWith("pick_var:")) {
        const variantId = data.split(":")[1];
        await setSession(supabase, Number(chatId), "edit_price", "waiting_price", {
          variantId
        });
        await tgCall("sendMessage", {
          chat_id: chatId,
          text: "Ketik <b>harga baru</b> (angka saja, contoh: 25000):",
          parse_mode: "HTML"
        });
        return NextResponse.json({ ok: true });
      }

      if (data.startsWith("del_yes:")) {
        const productId = data.split(":")[1];
        await supabase.from("catalog_products").delete().eq("id", productId);
        await setSession(supabase, Number(chatId), "", "", {});
        await tgCall("sendMessage", {
          chat_id: chatId,
          text: "Produk sudah dihapus. Klik <b>Selesai</b> untuk kembali ke menu:",
          parse_mode: "HTML",
          reply_markup: {
            inline_keyboard: [
              [{ text: "✅ Selesai", callback_data: "menu:home" }]
            ]
          }
        });
        return NextResponse.json({ ok: true });
      }

      if (data === "add_finish") {
        const session = await getSession(supabase, Number(chatId));
        const d = session.draft || {};
        const { data: created, error } = await supabase
          .from("catalog_products")
          .insert({
            slug: slugify(d.name),
            category: d.category || "aplikasi-premium",
            subcategory: d.subcategory || "umum",
            name: d.name || "Produk Baru",
            subtitle: (d.description || "").slice(0, 120),
            description: d.description || "",
            image_url: d.image_url || "",
            requires_server:
              d.category === "topup" && d.subcategory === "game",
            target_label:
              d.category === "topup"
                ? "User ID / Nomor Tujuan"
                : "Username / Link",
            is_active: true
          })
          .select("id")
          .single();

        if (!error && created) {
          await supabase.from("catalog_variants").insert({
            product_id: created.id,
            label: d.variantLabel || "1 Bulan",
            price: Number(d.price || 10000)
          });
        }

        await setSession(supabase, Number(chatId), "", "", {});
        await sendMenu(chatId, messageId);
        return NextResponse.json({ ok: true });
      }

      return NextResponse.json({ ok: true });
    }

    // 2. Handle pesan teks / foto
    const message = update.message;
    if (!message) return NextResponse.json({ ok: true });

    const chatId = String(message.chat.id);
    if (ADMIN_CHAT_ID && chatId !== ADMIN_CHAT_ID) {
      return NextResponse.json({ ok: true });
    }

    const session = await getSession(supabase, Number(chatId));
    const draft = session.draft || {};

    if (message.text === "/start") {
      await setSession(supabase, Number(chatId), "", "", {});
      await sendMenu(chatId);
      return NextResponse.json({ ok: true });
    }

    if (message.photo && message.photo.length > 0) {
      const bestPhoto = message.photo[message.photo.length - 1];
      if (session.flow === "add" && session.step === "waiting_photo") {
        const url = await uploadPhotoToSupabase(
          supabase,
          bestPhoto.file_id,
          "prod"
        );
        await setSession(supabase, Number(chatId), "add", "ready_finish", {
          ...draft,
          image_url: url
        });
        await tgCall("sendMessage", {
          chat_id: chatId,
          text: `Foto tersimpan! Klik <b>Selesai</b> untuk menayangkan <b>${draft.name}</b>:`,
          parse_mode: "HTML",
          reply_markup: {
            inline_keyboard: [
              [{ text: "✅ Selesai", callback_data: "add_finish" }]
            ]
          }
        });
      } else if (
        session.flow === "edit_photo" &&
        session.step === "waiting_photo"
      ) {
        const url = await uploadPhotoToSupabase(
          supabase,
          bestPhoto.file_id,
          "edit"
        );
        await supabase
          .from("catalog_products")
          .update({ image_url: url, updated_at: new Date().toISOString() })
          .eq("id", draft.productId);
        await setSession(supabase, Number(chatId), "", "", {});
        await tgCall("sendMessage", {
          chat_id: chatId,
          text: "✅ Foto produk berhasil diganti!"
        });
        await sendMenu(chatId);
      }
      return NextResponse.json({ ok: true });
    }

    const text = (message.text || "").trim();
    if (!text) return NextResponse.json({ ok: true });

    if (session.flow === "add") {
      if (session.step === "waiting_name") {
        await setSession(supabase, Number(chatId), "add", "waiting_variant", {
          ...draft,
          name: text
        });
        await tgCall("sendMessage", {
          chat_id: chatId,
          text: "Ketik <b>nama varian/durasi/paket</b> (contoh: 1 Bulan atau 100 Followers):",
          parse_mode: "HTML"
        });
      } else if (session.step === "waiting_variant") {
        await setSession(supabase, Number(chatId), "add", "waiting_price", {
          ...draft,
          variantLabel: text
        });
        await tgCall("sendMessage", {
          chat_id: chatId,
          text: "Ketik <b>harga</b> (angka saja, contoh: 15000):",
          parse_mode: "HTML"
        });
      } else if (session.step === "waiting_price") {
        const price = Number(text.replace(/[^0-9]/g, ""));
        if (!price) {
          await tgCall("sendMessage", {
            chat_id: chatId,
            text: "Harga harus berupa angka."
          });
        } else {
          await setSession(supabase, Number(chatId), "add", "waiting_desc", {
            ...draft,
            price
          });
          await tgCall("sendMessage", {
            chat_id: chatId,
            text: "Ketik <b>deskripsi & syarat singkat</b> produk:",
            parse_mode: "HTML"
          });
        }
      } else if (session.step === "waiting_desc") {
        await setSession(supabase, Number(chatId), "add", "waiting_photo", {
          ...draft,
          description: text
        });
        await tgCall("sendMessage", {
          chat_id: chatId,
          text: "Terakhir, <b>kirim foto produk</b> (atau ketik <code>skip</code>):",
          parse_mode: "HTML"
        });
      } else if (
        session.step === "waiting_photo" &&
        text.toLowerCase() === "skip"
      ) {
        await setSession(supabase, Number(chatId), "add", "ready_finish", {
          ...draft,
          image_url: ""
        });
        await tgCall("sendMessage", {
          chat_id: chatId,
          text: "Klik <b>Selesai</b> untuk menyimpan produk:",
          parse_mode: "HTML",
          reply_markup: {
            inline_keyboard: [
              [{ text: "✅ Selesai", callback_data: "add_finish" }]
            ]
          }
        });
      }
    } else if (
      session.flow === "edit_name" &&
      session.step === "waiting_value"
    ) {
      await supabase
        .from("catalog_products")
        .update({ name: text, updated_at: new Date().toISOString() })
        .eq("id", draft.productId);
      await setSession(supabase, Number(chatId), "", "", {});
      await tgCall("sendMessage", {
        chat_id: chatId,
        text: "✅ Nama produk berhasil diganti!"
      });
      await sendMenu(chatId);
    } else if (
      session.flow === "edit_desc" &&
      session.step === "waiting_value"
    ) {
      await supabase
        .from("catalog_products")
        .update({
          description: text,
          subtitle: text.slice(0, 120),
          updated_at: new Date().toISOString()
        })
        .eq("id", draft.productId);
      await setSession(supabase, Number(chatId), "", "", {});
      await tgCall("sendMessage", {
        chat_id: chatId,
        text: "✅ Deskripsi produk berhasil diperbarui!"
      });
      await sendMenu(chatId);
    } else if (
      session.flow === "edit_price" &&
      session.step === "waiting_price"
    ) {
      const price = Number(text.replace(/[^0-9]/g, ""));
      if (!price) {
        await tgCall("sendMessage", {
          chat_id: chatId,
          text: "Masukkan angka harga yang valid."
        });
      } else {
        await supabase
          .from("catalog_variants")
          .update({ price })
          .eq("id", draft.variantId);
        await setSession(supabase, Number(chatId), "", "", {});
        await tgCall("sendMessage", {
          chat_id: chatId,
          text: `✅ Harga berhasil diubah menjadi Rp${price.toLocaleString("id-ID")}!`
        });
        await sendMenu(chatId);
      }
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("catalog-webhook error:", error);
    return NextResponse.json({ ok: true });
  }
}

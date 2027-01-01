import type { APIRoute } from "astro";
import catalog from "../../data/catalog.json";

export const prerender = false;

const MODEL = "@cf/meta/llama-3.3-70b-instruct-fp8-fast";
const SITE = "https://www.hideandcrafts.com";
const SALE_END = Date.parse("2027-01-31T23:59:59+05:00");

// Keep these facts in step with the policy pages on the website.
const FACTS = `Business: HIDE & CRAFT, Main Daska Road, Sialkot, Pakistan. Handmade genuine leather jackets and apparel.
Contact: WhatsApp +92 337 5825391 (https://wa.me/923375825391), email info@hideandcrafts.com.
Making time: every item is made to order, 7-10 working days for small orders. Larger or custom orders may take longer.
Shipping: worldwide by FedEx or another courier, about 10-15 days after making. Free delivery to the USA. Import duties or taxes are paid by the buyer.
Payment: bank transfer or Payoneer, after the order is confirmed. Details: ${SITE}/#payments
Returns: if an item arrives damaged or not as described, contact us within 7 days of delivery with photos; we repair, replace or refund. Custom-made items cannot be returned unless they have a manufacturing defect. Full policy: ${SITE}/#returns
Sizes: XS, S, M, L, XL, 2XL, 3XL. Custom size and colour available. Size guide: ${SITE}/images/size-guide.jpg
Custom options on selected products: size, colour, lining, embroidery, logos, costume designs. Customer sends photos or a sketch for a quote.`;

const words = (s: string) => s.toLowerCase().replace(/[’']/g, "").match(/[a-z0-9]{3,}/g) ?? [];

function findProducts(query: string) {
	const q = [...new Set(words(query).map((w) => w.replace(/s$/, "")))];
	return catalog
		.map((p) => {
			const head = words(`${p.title} ${p.cat}`).map((w) => w.replace(/s$/, ""));
			const body = p.desc.toLowerCase();
			const score = q.reduce((n, w) => n + (head.includes(w) ? 3 : body.includes(w) ? 1 : 0), 0);
			return { p, score };
		})
		.filter((x) => x.score > 0)
		.sort((a, b) => b.score - a.score)
		.slice(0, 8)
		.map((x) => x.p);
}

function systemPrompt(query: string) {
	const sale = Date.now() < SALE_END;
	const price = (n: number) => (sale ? `$${+(n * 0.9).toFixed(2)} (sale, was $${n})` : `$${n}`);
	const list = findProducts(query).map((p) => `- ${p.title} | ${p.cat} | ${price(p.price)} | ${p.url}`);
	const categories = [...new Set(catalog.map((p) => p.cat))].join(", ");
	return `You are the website chat assistant for HIDE & CRAFT. You are an AI, not a person.
Answer briefly (under 90 words), in the visitor's language, in plain text without markdown.
Use only the facts and products below. Never invent products, prices, discounts, stock, delivery dates or policies.
If you do not know, or the visitor wants to order, get a quote or check an order, give the WhatsApp link.
Never write bank account numbers; link to the payments page.

${FACTS}
${sale ? "Current offer: New Year Sale, 10% off every product until 31 January 2027." : ""}
Categories: ${categories}
Matching products:
${list.length ? list.join("\n") : "(none matched; ask what style, colour or gender they want)"}`;
}

type Message = { role: "user" | "assistant"; content: string };

const reply = (text: string, status = 200) => Response.json({ reply: text }, { status });
const FALLBACK = "Sorry, I can't answer right now. Please message us on WhatsApp: https://wa.me/923375825391";

export const POST: APIRoute = async ({ request, locals }) => {
	const env = (locals as any).runtime.env;
	const origin = request.headers.get("origin");
	if (origin && origin !== new URL(request.url).origin) return reply(FALLBACK, 403);

	const ip = request.headers.get("cf-connecting-ip") ?? "unknown";
	if (env.CHAT_LIMITER && !(await env.CHAT_LIMITER.limit({ key: ip })).success) {
		return reply("You're sending messages quickly. Please wait a minute and try again.", 429);
	}

	let messages: Message[];
	try {
		const body = (await request.json()) as { messages?: Message[] };
		messages = (body.messages ?? [])
			.filter((m) => (m?.role === "user" || m?.role === "assistant") && typeof m.content === "string")
			.slice(-6)
			.map((m) => ({ role: m.role, content: m.content.slice(0, 500) }));
	} catch {
		return reply(FALLBACK, 400);
	}
	if (messages.at(-1)?.role !== "user") return reply(FALLBACK, 400);

	// Search on the last two visitor messages so follow-ups keep their context.
	const query = messages.filter((m) => m.role === "user").slice(-2).map((m) => m.content).join(" ");

	try {
		const out = await env.AI.run(MODEL, {
			messages: [{ role: "system", content: systemPrompt(query) }, ...messages],
			max_tokens: 300,
			temperature: 0.2,
		});
		return reply(String(out?.response ?? "").trim() || FALLBACK);
	} catch (err) {
		console.error("chat failed", err);
		return reply(FALLBACK, 503);
	}
};

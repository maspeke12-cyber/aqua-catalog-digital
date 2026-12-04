import { NextResponse } from "next/server";

const REPO = "maspeke12-cyber/aqua-catalog-digital";
const CMS_PATH = "aqua-digital-showroom/src/data/showroom-cms.json";

export async function GET() {
  try {
    const token = process.env.GITHUB_TOKEN || "";
    const url = `https://api.github.com/repos/${REPO}/contents/${CMS_PATH}?ref=main`;
    const headers: Record<string, string> = {
      Accept: "application/vnd.github+json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };

    const res = await fetch(url, { headers, cache: "no-store" });
    if (!res.ok) {
      return NextResponse.json(
        { ok: false, error: `GitHub API error: ${res.status}` },
        { status: res.status }
      );
    }

    const file = await res.json();
    const raw = Buffer.from(String(file.content || "").replace(/\n/g, ""), "base64").toString("utf8");
    const payload = JSON.parse(raw);

    return NextResponse.json(
      { ok: true, data: payload },
      { headers: { "Cache-Control": "no-store, no-cache, must-revalidate" } }
    );
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Gagal memuat CMS" },
      { status: 500 }
    );
  }
}

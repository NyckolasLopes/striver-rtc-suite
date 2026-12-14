import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const targetUrl = req.headers.get("x-target-url");
    const contentType = req.headers.get("x-target-content-type") || "application/json";

    if (!targetUrl || (!targetUrl.startsWith("http://") && !targetUrl.startsWith("https://"))) {
      return NextResponse.json(
        { error: "URL de destino inválida ou não informada no header x-target-url." },
        { status: 400 }
      );
    }

    const body = await req.text();

    const upstream = await fetch(targetUrl, {
      method: "POST",
      headers: {
        "Content-Type": contentType,
      },
      body,
    });

    const upstreamType = upstream.headers.get("content-type") || "application/json";

    if (upstreamType.includes("application/pdf")) {
      const buffer = await upstream.arrayBuffer();
      return new NextResponse(buffer, {
        status: upstream.status,
        headers: {
          "Content-Type": "application/pdf",
          "Content-Disposition": 'attachment; filename="danfse-striver.pdf"',
        },
      });
    }

    const text = await upstream.text();
    return new NextResponse(text, {
      status: upstream.status,
      headers: {
        "Content-Type": upstreamType,
      },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Erro ao conectar ao serviço da Receita Federal.";
    return NextResponse.json(
      {
        error: "Falha na comunicação com a API configurada.",
        details: message,
      },
      { status: 502 }
    );
  }
}

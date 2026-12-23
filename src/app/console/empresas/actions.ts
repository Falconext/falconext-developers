"use server";

import { revalidatePath } from "next/cache";
import { mypeApi } from "@/lib/mype-api";

export type Empresa = {
  id: string;
  ruc: string;
  legal_name: string;
  trade_name?: string;
  address?: string;
  environment: "test" | "live";
  status: "pending_setup" | "in_review" | "rejected" | "pending" | "active" | "not_authorized";
  status_detail?: string;
  available_at?: string;
  created_at?: string;
};

export async function agregarEmpresa(ruc: string): Promise<{ ok: true; empresa: Empresa } | { ok: false; error: string }> {
  try {
    const empresa = await mypeApi<Empresa>("/facturacion/consola/empresas", {
      method: "POST",
      body: JSON.stringify({ ruc: ruc.replace(/\s/g, "") }),
    });
    revalidatePath("/console/empresas");
    return { ok: true, empresa };
  } catch (e: any) {
    return { ok: false, error: e?.message ?? "No se pudo agregar la empresa." };
  }
}

/** Pide el pase a producción: lo aprueba el equipo de Krezka. No se puede deshacer: va con `confirm`. */
export async function pasarAProduccion(id: string): Promise<{ ok: true; empresa: Empresa } | { ok: false; error: string }> {
  try {
    const empresa = await mypeApi<Empresa>(`/facturacion/consola/empresas/${encodeURIComponent(id)}/produccion`, {
      method: "POST",
      body: JSON.stringify({ confirm: true }),
    });
    revalidatePath("/console/empresas");
    revalidatePath(`/console/empresas/${id}`);
    return { ok: true, empresa };
  } catch (e: any) {
    return { ok: false, error: e?.message ?? "No se pudo enviar la solicitud." };
  }
}

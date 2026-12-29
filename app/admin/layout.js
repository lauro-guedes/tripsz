import { AdminApp } from "@/components/admin/AdminApp";

export const metadata = { title: "Painel · Vou de Arquibancada", robots: { index: false, follow: false } };

/** O painel inteiro vive no layout: trocar de tela não refaz a conferência de acesso. */
export default function AdminLayout({ children }) {
  return <><AdminApp />{children}</>;
}

import type { Metadata } from "next";

import { Logo } from "@/components/brand/logo";
import { Container } from "@/components/ui/container";

import { LoginForm } from "./login-form";

export const metadata: Metadata = {
  title: "Acceso administración",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminLoginPage() {
  return (
    <section className="border-b border-line">
      <Container className="grid min-h-[calc(100svh-7rem)] items-center gap-14 py-16 lg:grid-cols-12 lg:py-24">
        <div className="lg:col-span-6">
          <p className="eyebrow">Administración</p>
          <h1 className="mt-8 font-display text-[clamp(2.8rem,6vw,5.5rem)] leading-[0.92] font-light tracking-[-0.04em] text-ivory">
            Acceso
            <br />
            <span className="text-gold italic">reservado.</span>
          </h1>
          <p className="mt-8 max-w-md text-base leading-relaxed text-muted">
            Este espacio es solo para el equipo de SESGO PERFUM. Desde aquí se gestionan
            productos, precios, stock e imágenes del catálogo.
          </p>
          <div className="mt-12">
            <Logo size="md" />
          </div>
        </div>

        <div className="lg:col-span-5 lg:col-start-8">
          <div className="border border-line bg-surface p-6 sm:p-8">
            <h2 className="font-display text-2xl font-light text-ivory">
              Iniciar sesión
            </h2>
            <p className="mt-2 text-sm text-muted">
              Usa el email y la contraseña asignados a tu cuenta.
            </p>
            <div className="mt-8">
              <LoginForm />
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}

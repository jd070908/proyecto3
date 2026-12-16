import type { Metadata } from "next";

import { Logo } from "@/components/brand/logo";
import { HeroTopography } from "@/components/home/hero-topography";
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
    <section className="relative overflow-hidden border-b border-line">
      <div
        aria-hidden
        className="pointer-events-none absolute top-1/2 right-[-12rem] hidden h-[42rem] w-[42rem] -translate-y-1/2 opacity-25 lg:block"
      >
        <HeroTopography className="hero-topography-animate h-full w-full" />
      </div>

      <Container className="relative grid min-h-[calc(100svh-7rem)] items-center gap-14 py-16 lg:grid-cols-12 lg:py-24">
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
          <div className="editorial-rule mt-10 max-w-sm" aria-hidden />
          <div className="mt-8">
            <Logo size="md" />
          </div>
        </div>

        <div className="lg:col-span-5 lg:col-start-8">
          <div className="relative border border-line bg-surface/80 p-6 sm:p-8">
            <span aria-hidden className="absolute inset-x-0 top-0 h-px bg-gold/60" />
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

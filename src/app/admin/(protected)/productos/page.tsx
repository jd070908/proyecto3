import type { Metadata } from "next";
import Link from "next/link";

import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { db } from "@/db/client";
import { formatAdminDate } from "@/lib/admin/format";
import { listAdminProducts } from "@/lib/admin/queries";
import { productStatusLabels } from "@/lib/admin/status";

export const instant = false;

export const metadata: Metadata = {
  title: "Productos",
};

export default async function AdminProductsPage() {
  const products = await listAdminProducts(db);

  return (
    <section>
      <Container className="py-12 lg:py-16">
        <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <div>
            <p className="eyebrow">Catálogo</p>
            <h1 className="mt-5 font-display text-[clamp(2.2rem,4.5vw,3.6rem)] leading-[0.95] font-light tracking-[-0.03em] text-ivory">
              Productos
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted">
              Creá perfumes con su primera variante, completá imágenes y precios, y
              publicalos cuando cumplan las reglas del catálogo.
            </p>
          </div>
          <ButtonLink href="/admin/productos/nuevo">Nuevo producto</ButtonLink>
        </div>

        <div className="mt-10 overflow-x-auto border border-line">
          <table className="w-full min-w-[820px] border-collapse text-left text-sm">
            <caption className="sr-only">Listado de productos</caption>
            <thead>
              <tr className="border-b border-line text-[0.55rem] tracking-[0.24em] text-gold uppercase">
                <th scope="col" className="px-5 py-4 font-semibold">
                  Producto
                </th>
                <th scope="col" className="px-5 py-4 font-semibold">
                  Marca
                </th>
                <th scope="col" className="px-5 py-4 font-semibold">
                  Familia
                </th>
                <th scope="col" className="px-5 py-4 font-semibold">
                  Tipo
                </th>
                <th scope="col" className="px-5 py-4 font-semibold">
                  Estado
                </th>
                <th scope="col" className="px-5 py-4 font-semibold">
                  Actualizado
                </th>
                <th scope="col" className="px-5 py-4 font-semibold">
                  <span className="sr-only">Acciones</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {products.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-10 text-sm text-muted">
                    Todavía no hay productos.{" "}
                    <Link
                      href="/admin/productos/nuevo"
                      className="text-gold underline-offset-4 hover:underline"
                    >
                      Creá el primero
                    </Link>
                    .
                  </td>
                </tr>
              ) : (
                products.map((product) => (
                  <tr key={product.id} className="border-b border-line/60 last:border-0">
                    <th scope="row" className="px-5 py-4 font-medium text-ivory">
                      <Link
                        href={`/admin/productos/${product.id}`}
                        className="transition-colors hover:text-gold"
                      >
                        {product.name}
                      </Link>
                      {product.featured ? (
                        <span className="ml-3 text-[0.5rem] tracking-[0.2em] text-gold uppercase">
                          Destacado
                        </span>
                      ) : null}
                      <span className="mt-1 block font-mono text-[0.65rem] font-normal text-muted">
                        {product.slug}
                      </span>
                    </th>
                    <td className="px-5 py-4 text-muted">{product.brandName}</td>
                    <td className="px-5 py-4 text-muted">{product.familyName}</td>
                    <td className="px-5 py-4 text-muted">
                      {product.type === "arabe" ? "Árabe" : "Diseñador"}
                    </td>
                    <td className="px-5 py-4">
                      <span
                        className={
                          product.status === "published"
                            ? "text-[0.55rem] font-semibold tracking-[0.2em] text-gold uppercase"
                            : product.status === "archived"
                              ? "text-[0.55rem] font-semibold tracking-[0.2em] text-muted uppercase"
                              : "text-[0.55rem] font-semibold tracking-[0.2em] text-ivory/70 uppercase"
                        }
                      >
                        {productStatusLabels[product.status]}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-xs text-muted">
                      {formatAdminDate(product.updatedAt)}
                    </td>
                    <td className="px-5 py-4 text-right">
                      <Link
                        href={`/admin/productos/${product.id}`}
                        className="text-[0.6rem] font-semibold tracking-[0.2em] text-gold uppercase hover:text-gold-soft"
                      >
                        Editar
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Container>
    </section>
  );
}

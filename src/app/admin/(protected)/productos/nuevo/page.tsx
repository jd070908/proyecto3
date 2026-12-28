import type { Metadata } from "next";
import Link from "next/link";

import { EntityForm } from "@/components/admin/entity-form";
import { Container } from "@/components/ui/container";
import { db } from "@/db/client";
import { listBrandOptions } from "@/lib/admin/brands";
import { listFamilyOptions } from "@/lib/admin/families";
import { productFields, variantFields } from "@/lib/admin/form-fields";

import { createProductAction, researchPerfumeAction } from "../actions";

export const instant = false;

export const metadata: Metadata = {
  title: "Nuevo producto",
};

export default async function NewProductPage() {
  const [brands, families] = await Promise.all([
    listBrandOptions(db),
    listFamilyOptions(db),
  ]);

  const missingTaxonomy = brands.length === 0 || families.length === 0;

  return (
    <section>
      <Container className="py-12 lg:py-16">
        <Link
          href="/admin/productos"
          className="text-[0.6rem] font-semibold tracking-[0.24em] text-muted uppercase transition-colors hover:text-gold"
        >
          ← Volver a productos
        </Link>

        <div className="mt-6">
          <p className="eyebrow">Catálogo</p>
          <h1 className="mt-5 font-display text-[clamp(2.2rem,4.5vw,3.6rem)] leading-[0.95] font-light tracking-[-0.03em] text-ivory">
            Nuevo producto
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted">
            El producto se crea como borrador con una imagen placeholder y la primera
            variante. Después puedes agregar más variantes, cambiar la imagen y
            publicarlo.
          </p>
        </div>

        <div className="mt-10 max-w-4xl border border-line bg-surface p-6 sm:p-8">
          {missingTaxonomy ? (
            <div className="space-y-4 text-sm leading-relaxed text-muted">
              <p className="text-ivory">
                Antes de crear un producto necesitas al menos una marca y una familia
                olfativa.
              </p>
              <p>
                {brands.length === 0 ? (
                  <>
                    No hay marcas cargadas.{" "}
                    <Link
                      href="/admin/marcas"
                      className="text-gold underline-offset-4 hover:underline"
                    >
                      Crear una marca
                    </Link>
                    .
                  </>
                ) : null}
                {families.length === 0 ? (
                  <>
                    No hay familias olfativas cargadas.{" "}
                    <Link
                      href="/admin/familias"
                      className="text-gold underline-offset-4 hover:underline"
                    >
                      Crear una familia
                    </Link>
                    .
                  </>
                ) : null}
              </p>
            </div>
          ) : (
            <EntityForm
              action={createProductAction}
              fields={[...productFields({ brands, families }), ...variantFields()]}
              submitLabel="Crear producto"
              cancelHref="/admin/productos"
              researchAction={researchPerfumeAction}
            />
          )}
        </div>
      </Container>
    </section>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { ActionForm } from "@/components/admin/action-form";
import { DeleteForm } from "@/components/admin/delete-form";
import { EntityForm } from "@/components/admin/entity-form";
import { ImageUploadForm } from "@/components/admin/image-upload-form";
import { ProductImage } from "@/components/catalog/product-image";
import { Container } from "@/components/ui/container";
import { db } from "@/db/client";
import { listBrandOptions } from "@/lib/admin/brands";
import { listFamilyOptions } from "@/lib/admin/families";
import { imageFields, productFields, variantFields } from "@/lib/admin/form-fields";
import { formatAdminDate } from "@/lib/admin/format";
import { getAdminProductDetail } from "@/lib/admin/queries";
import { productStatusLabels } from "@/lib/admin/status";
import { formatSizeMl, formatUsd } from "@/lib/money";

import {
  archiveProductAction,
  createImageAction,
  createVariantAction,
  deleteImageAction,
  deleteProductAction,
  deleteVariantAction,
  moveImageAction,
  publishProductAction,
  researchPerfumeAction,
  setPrimaryImageAction,
  unpublishProductAction,
  updateImageAction,
  updateProductAction,
  updateVariantAction,
  uploadImageAction,
} from "../actions";

export const instant = false;

export const metadata: Metadata = {
  title: "Editar producto",
};

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [detail, brands, families] = await Promise.all([
    getAdminProductDetail(db, id),
    listBrandOptions(db),
    listFamilyOptions(db),
  ]);

  if (!detail) {
    notFound();
  }

  const { product, brandName, familyName, variants, images } = detail;
  const statusLabel = productStatusLabels[product.status];

  return (
    <section>
      <Container className="py-12 lg:py-16">
        <Link
          href="/admin/productos"
          className="text-[0.6rem] font-semibold tracking-[0.24em] text-muted uppercase transition-colors hover:text-gold"
        >
          ← Volver a productos
        </Link>

        <div className="mt-6 flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
          <div>
            <p className="eyebrow">Producto</p>
            <h1 className="mt-5 font-display text-[clamp(2.2rem,4.5vw,3.6rem)] leading-[0.95] font-light tracking-[-0.03em] text-ivory">
              {product.name}
            </h1>
            <p className="mt-3 text-sm text-muted">
              {brandName} · {familyName} ·{" "}
              {product.type === "arabe" ? "Árabe" : "Diseñador"} ·{" "}
              <span className="font-mono text-xs">{product.slug}</span>
            </p>
            <p className="mt-2 text-xs text-muted">
              Versión {product.version} · actualizado el{" "}
              {formatAdminDate(product.updatedAt)}
            </p>
          </div>
          <span
            data-testid="product-status"
            className={
              product.status === "published"
                ? "border border-gold/50 bg-gold/10 px-4 py-2 text-[0.55rem] font-semibold tracking-[0.24em] text-gold uppercase"
                : "border border-line px-4 py-2 text-[0.55rem] font-semibold tracking-[0.24em] text-muted uppercase"
            }
          >
            {statusLabel}
          </span>
        </div>

        <div className="mt-10 space-y-8">
          <div className="border border-line bg-surface p-6 sm:p-8">
            <h2 className="font-display text-2xl font-light text-ivory">
              Datos del producto
            </h2>
            <div className="mt-6">
              <EntityForm
                action={updateProductAction}
                fields={[
                  ...productFields({ brands, families, product }),
                  {
                    name: "id",
                    label: "ID",
                    type: "hidden",
                    defaultValue: product.id,
                  },
                ]}
                submitLabel="Guardar cambios"
                researchAction={researchPerfumeAction}
              />
            </div>
          </div>

          <div className="border border-line bg-surface p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl font-light text-ivory">
                  Publicación
                </h2>
                <p className="mt-2 text-sm text-muted">
                  Estado actual: <span className="text-ivory">{statusLabel}</span>
                </p>
              </div>
            </div>
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted">
              Para publicar, el producto necesita al menos una imagen y una variante
              activa con precio mayor a 0. Archivar lo retira del catálogo sin borrar sus
              datos.
            </p>
            <div className="mt-6 flex flex-wrap items-start gap-3">
              {product.status !== "published" ? (
                <ActionForm
                  action={publishProductAction}
                  hidden={{ id: product.id, version: String(product.version) }}
                  label="Publicar"
                  pendingLabel="Publicando…"
                  variant="primary"
                />
              ) : null}
              {product.status === "published" ? (
                <ActionForm
                  action={unpublishProductAction}
                  hidden={{ id: product.id, version: String(product.version) }}
                  label="Volver a borrador"
                  pendingLabel="Actualizando…"
                />
              ) : null}
              {product.status !== "archived" ? (
                <ActionForm
                  action={archiveProductAction}
                  hidden={{ id: product.id, version: String(product.version) }}
                  label="Archivar"
                  pendingLabel="Archivando…"
                />
              ) : null}
            </div>
          </div>

          <div className="border border-line bg-surface p-6 sm:p-8">
            <h2 className="font-display text-2xl font-light text-ivory">Variantes</h2>
            <p className="mt-2 text-sm text-muted">
              El precio y el stock viven en cada tamaño. Un producto conserva al menos una
              variante.
            </p>

            <div className="mt-6 space-y-3">
              {variants.length === 0 ? (
                <p className="border border-line px-4 py-6 text-sm text-muted">
                  Este producto no tiene variantes. Agrega una antes de publicarlo.
                </p>
              ) : (
                variants.map((variant) => (
                  <div key={variant.id} className="border border-line">
                    <div className="flex flex-wrap items-center justify-between gap-4 p-4">
                      <div className="flex flex-wrap items-baseline gap-x-6 gap-y-2">
                        <span className="font-display text-xl text-ivory">
                          {formatSizeMl(variant.sizeMl)}
                        </span>
                        <span className="text-sm text-gold">
                          {formatUsd(variant.priceCents)}
                        </span>
                        <span className="text-xs text-muted">Stock {variant.stock}</span>
                        <span className="font-mono text-xs text-muted">
                          {variant.sku}
                        </span>
                        <span
                          className={
                            variant.isActive
                              ? "text-[0.5rem] font-semibold tracking-[0.2em] text-gold uppercase"
                              : "text-[0.5rem] font-semibold tracking-[0.2em] text-muted uppercase"
                          }
                        >
                          {variant.isActive ? "Activa" : "Inactiva"}
                        </span>
                      </div>
                    </div>

                    <details className="border-t border-line">
                      <summary className="cursor-pointer list-none px-4 py-3 text-[0.55rem] font-semibold tracking-[0.24em] text-gold uppercase">
                        Editar variante
                      </summary>
                      <div className="space-y-6 border-t border-line p-4">
                        <EntityForm
                          action={updateVariantAction}
                          fields={[
                            ...variantFields(variant),
                            {
                              name: "productId",
                              label: "Producto",
                              type: "hidden",
                              defaultValue: product.id,
                            },
                          ]}
                          submitLabel="Guardar variante"
                        />
                        <DeleteForm
                          action={deleteVariantAction}
                          hidden={{ id: variant.id, productId: product.id }}
                          prompt="Escribe ELIMINAR para confirmar la eliminación de esta variante."
                          placeholder="ELIMINAR"
                          buttonLabel="Eliminar variante"
                        />
                      </div>
                    </details>
                  </div>
                ))
              )}
            </div>

            <details className="mt-6 border border-line bg-ink">
              <summary className="cursor-pointer list-none px-4 py-3 text-[0.55rem] font-semibold tracking-[0.24em] text-gold uppercase">
                Agregar variante
              </summary>
              <div className="border-t border-line p-4">
                <EntityForm
                  action={createVariantAction}
                  fields={[
                    ...variantFields(),
                    {
                      name: "productId",
                      label: "Producto",
                      type: "hidden",
                      defaultValue: product.id,
                    },
                  ]}
                  submitLabel="Agregar variante"
                />
              </div>
            </details>
          </div>

          <div className="border border-line bg-surface p-6 sm:p-8">
            <h2 className="font-display text-2xl font-light text-ivory">Imágenes</h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
              Sube fotos JPG directamente desde tu dispositivo (máx. 5 MB). El servidor
              valida el archivo y, si es necesario, lo redimensiona y comprime
              automáticamente antes de guardarlo.
            </p>

            <div className="mt-6 space-y-3">
              {images.map((image, index) => (
                <div
                  key={image.id}
                  data-testid="image-card"
                  className="border border-line"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4 p-4">
                    <div className="flex min-w-0 items-start gap-4">
                      <div className="relative size-20 shrink-0 overflow-hidden border border-line bg-ink-soft">
                        <ProductImage src={image.url} alt={image.alt} sizes="80px" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[0.5rem] font-semibold tracking-[0.22em] text-muted uppercase">
                          Posición {index + 1}
                          {image.isPrimary ? (
                            <span className="ml-3 text-gold">Principal</span>
                          ) : null}
                          {image.mimeType === "image/jpeg" ? (
                            <span className="ml-3 text-gold">JPG subido</span>
                          ) : null}
                        </p>
                        <p className="mt-2 text-sm break-all text-ivory">{image.url}</p>
                        <p className="mt-1 text-xs text-muted">{image.alt}</p>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-start gap-2">
                      <ActionForm
                        action={moveImageAction}
                        hidden={{
                          id: image.id,
                          productId: product.id,
                          direction: "up",
                        }}
                        label="Subir"
                        pendingLabel="…"
                        className="px-3 py-2"
                      />
                      <ActionForm
                        action={moveImageAction}
                        hidden={{
                          id: image.id,
                          productId: product.id,
                          direction: "down",
                        }}
                        label="Bajar"
                        pendingLabel="…"
                        className="px-3 py-2"
                      />
                      {!image.isPrimary ? (
                        <ActionForm
                          action={setPrimaryImageAction}
                          hidden={{ id: image.id, productId: product.id }}
                          label="Marcar principal"
                          pendingLabel="…"
                          className="px-3 py-2"
                        />
                      ) : null}
                    </div>
                  </div>

                  <details className="border-t border-line">
                    <summary className="cursor-pointer list-none px-4 py-3 text-[0.55rem] font-semibold tracking-[0.24em] text-gold uppercase">
                      Editar imagen
                    </summary>
                    <div className="space-y-6 border-t border-line p-4">
                      <EntityForm
                        action={updateImageAction}
                        fields={[
                          ...imageFields(image),
                          {
                            name: "productId",
                            label: "Producto",
                            type: "hidden",
                            defaultValue: product.id,
                          },
                        ]}
                        submitLabel="Guardar imagen"
                      />
                      <DeleteForm
                        action={deleteImageAction}
                        hidden={{ id: image.id, productId: product.id }}
                        prompt="Escribe ELIMINAR para confirmar la eliminación de esta imagen."
                        placeholder="ELIMINAR"
                        buttonLabel="Eliminar imagen"
                      />
                    </div>
                  </details>
                </div>
              ))}
            </div>

            <details className="mt-6 border border-line bg-ink">
              <summary className="cursor-pointer list-none px-4 py-3 text-[0.55rem] font-semibold tracking-[0.24em] text-gold uppercase">
                Subir foto JPG
              </summary>
              <div className="border-t border-line p-4">
                <ImageUploadForm action={uploadImageAction} productId={product.id} />
              </div>
            </details>

            <details className="mt-4 border border-line bg-ink">
              <summary className="cursor-pointer list-none px-4 py-3 text-[0.55rem] font-semibold tracking-[0.24em] text-gold uppercase">
                Agregar por URL (avanzado)
              </summary>
              <div className="border-t border-line p-4">
                <p className="mb-4 text-xs leading-relaxed text-muted">
                  Para assets locales de demo o URLs https:// existentes. Para fotos
                  nuevas usa la subida JPG.
                </p>
                <EntityForm
                  action={createImageAction}
                  fields={[
                    ...imageFields(),
                    {
                      name: "productId",
                      label: "Producto",
                      type: "hidden",
                      defaultValue: product.id,
                    },
                  ]}
                  submitLabel="Agregar por URL"
                />
              </div>
            </details>
          </div>

          <div className="border border-red-900/40 bg-red-950/20 p-6 sm:p-8">
            <h2 className="font-display text-2xl font-light text-red-100">
              Eliminar producto
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-red-200/80">
              Lo recomendado es archivar para conservar el historial. La eliminación
              definitiva borra el producto, sus variantes y sus imágenes, y no se puede
              deshacer.
            </p>
            <div className="mt-6 max-w-md">
              <DeleteForm
                action={deleteProductAction}
                hidden={{ id: product.id }}
                prompt={`Escribe el slug «${product.slug}» para confirmar la eliminación.`}
                placeholder={product.slug}
                buttonLabel="Eliminar producto"
              />
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}

import { AGENCIA_TEMPLATES } from './agencia';
import { BIENESTAR_TEMPLATES } from './bienestar';
import { BOUTIQUE_TEMPLATES } from './boutique';
import { EDITORIAL_TEMPLATES } from './editorial';
import { ESTUDIO_CREATIVO_TEMPLATES } from './estudio-creativo';
import { EVENTO_TEMPLATES } from './evento';
import { PORTAFOLIO_TEMPLATES } from './portafolio';
import { PRODUCTO_DIGITAL_TEMPLATES } from './producto-digital';
import { RESTAURANTE_TEMPLATES } from './restaurante';
import type { TemplateManifest } from '../template-manifest';

/**
 * Biblioteca de plantillas de REDPOLL.
 *
 * Nueve categorías con cuatro plantillas cada una. El orden del registro es el
 * orden de las categorías, no el de preferencia: la galería ordena por su
 * cuenta, y fijar aquí un ranking obligaría a tocar este archivo cada vez que
 * cambiara el criterio.
 *
 * Cada entrada es un manifiesto con fábrica perezosa: listar la galería no
 * construye ni un solo documento.
 */
export const TEMPLATE_LIBRARY: readonly TemplateManifest[] = [
  ...RESTAURANTE_TEMPLATES,
  ...BOUTIQUE_TEMPLATES,
  ...ESTUDIO_CREATIVO_TEMPLATES,
  ...PRODUCTO_DIGITAL_TEMPLATES,
  ...PORTAFOLIO_TEMPLATES,
  ...AGENCIA_TEMPLATES,
  ...EDITORIAL_TEMPLATES,
  ...BIENESTAR_TEMPLATES,
  ...EVENTO_TEMPLATES,
];

const BY_ID = new Map(TEMPLATE_LIBRARY.map((manifest) => [manifest.id, manifest] as const));

export function templateManifestById(id: string): TemplateManifest | undefined {
  return BY_ID.get(id);
}

export { buildDocument, createContext, createKit, st } from './builders';
export type { Kit, TemplateBuildSpec, TemplatePageSpec, TemplateContext, StyleShape } from './builders';
export { defineTemplate, instantiateTemplate } from './define';
export type { TemplateMeta } from './define';

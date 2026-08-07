import {
  BLOCK_ROLES, BLOCK_TYPES, SECTION_TYPES, SECTION_VARIANTS, TEMPLATE_IDS,
  isDecorIntensity, isDecorKind, isDecorSlot, isSiteDocumentV3, migrateToSiteDocument, validateSiteDocument,
} from '@redpoll/site-model';
import type {
  BlockRole, BlockStyle, BlockType, ContentBlock, GalleryColumns, MigrationWarning,
  SectionDecor, SectionType, SectionVariant, Site, SiteDocumentV3, SitePage, SiteSection, SiteTheme, TemplateId,
} from '@redpoll/site-model';

import { DEFAULT_BLOCK_STYLE, sectionByType, templateById } from './editor-catalog';
import { defaultContent, newId } from './site-factory';

/**
 * Almacenamiento del documento v3 y migración con respaldo desde el modelo
 * anterior.
 *
 * Reglas que este módulo garantiza:
 *
 * - **Clave nueva.** El documento v3 vive en `redpoll.site-documents.v7`. La
 *   clave del modelo anterior nunca se vuelve a escribir: se lee una vez y se
 *   deja intacta, para que un fallo no se lleve por delante el único original.
 * - **Respaldo antes de tocar nada.** El contenido crudo se copia tal cual antes
 *   de migrar, y no se sobrescribe si ya existía: el primer respaldo es el bueno.
 * - **Verificación de vuelta.** Después de guardar se relee y se valida lo
 *   guardado. Una migración que no se puede releer no se da por buena.
 * - **Una sola vez.** Una marca registra que la migración ya ocurrió; a partir de
 *   ahí el almacenamiento v7 manda aunque el anterior siga presente.
 * - **Aislamiento.** Un sitio corrupto se descarta con su motivo y no impide
 *   abrir los demás.
 */

export const LEGACY_STORAGE_KEY = 'redpoll.demo-sites.v1';
export const DOCUMENT_STORAGE_KEY = 'redpoll.site-documents.v7';
export const LEGACY_BACKUP_KEY = 'redpoll.demo-sites.v1.backup';
export const MIGRATION_MARKER_KEY = 'redpoll.site-documents.v7.migrated-at';

/** Imagen del modelo anterior guardada como URL, pendiente de entrar a la biblioteca. */
export interface LegacyMediaImport {
  nodeId: string;
  source: string;
  alt: string;
}

export interface SkippedSite {
  id: string;
  reason: string;
}

export interface MigrationReport {
  source: 'v7' | 'legacy' | 'empty';
  /** Documentos migrados en este arranque. */
  migrated: number;
  loaded: number;
  skipped: SkippedSite[];
  /** `true` cuando lo guardado se releyó y validó correctamente. */
  verified: boolean;
  backupCreated: boolean;
  warnings: MigrationWarning[];
  at?: string;
}

export interface StoreLoadResult {
  documents: SiteDocumentV3[];
  pendingMedia: LegacyMediaImport[];
  report: MigrationReport;
}

const EMPTY_REPORT: MigrationReport = {
  source: 'empty', migrated: 0, loaded: 0, skipped: [], verified: true, backupCreated: false, warnings: [],
};

function storageOrNull(): Storage | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage;
  } catch {
    return null;
  }
}

function parseArray(raw: string | null): unknown[] | null {
  if (raw === null) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

/** Documentos v7 legibles y válidos; los rotos se apartan con su motivo. */
function readDocuments(raw: string | null, skipped: SkippedSite[]): SiteDocumentV3[] | null {
  const entries = parseArray(raw);
  if (!entries) return null;
  const documents: SiteDocumentV3[] = [];
  for (const [index, entry] of entries.entries()) {
    const id = (entry as { id?: unknown })?.id;
    const label = typeof id === 'string' ? id : `#${index}`;
    if (!isSiteDocumentV3(entry)) {
      skipped.push({ id: label, reason: 'El sitio guardado no declara la versión 7 del documento.' });
      continue;
    }
    const result = validateSiteDocument(entry);
    if (!result.valid) {
      skipped.push({ id: label, reason: result.issues.find((issue) => issue.severity === 'error')?.message ?? 'Documento inválido.' });
      continue;
    }
    documents.push(entry);
  }
  return documents;
}

export function saveDocuments(documents: readonly SiteDocumentV3[]): void {
  const storage = storageOrNull();
  if (!storage) return;
  storage.setItem(DOCUMENT_STORAGE_KEY, JSON.stringify(documents));
}

/**
 * Carga el espacio de trabajo. Migra desde el modelo anterior sólo la primera
 * vez y sólo si no hay ya un almacenamiento v7.
 */
export function loadWorkspace(): StoreLoadResult {
  const storage = storageOrNull();
  if (!storage) return { documents: [], pendingMedia: [], report: { ...EMPTY_REPORT } };

  const marker = storage.getItem(MIGRATION_MARKER_KEY);
  const currentRaw = storage.getItem(DOCUMENT_STORAGE_KEY);

  if (marker !== null || currentRaw !== null) {
    const skipped: SkippedSite[] = [];
    const documents = readDocuments(currentRaw, skipped);
    return {
      documents: documents ?? [],
      pendingMedia: [],
      report: {
        source: 'v7',
        migrated: 0,
        loaded: documents?.length ?? 0,
        skipped: documents === null && currentRaw !== null
          ? [{ id: DOCUMENT_STORAGE_KEY, reason: 'El almacenamiento v7 no se pudo leer.' }]
          : skipped,
        verified: documents !== null,
        backupCreated: false,
        warnings: [],
        ...(marker ? { at: marker } : {}),
      },
    };
  }

  return migrateLegacyWorkspace(storage);
}

function migrateLegacyWorkspace(storage: Storage): StoreLoadResult {
  const raw = storage.getItem(LEGACY_STORAGE_KEY);
  const entries = parseArray(raw);
  if (raw === null || entries === null) {
    return {
      documents: [],
      pendingMedia: [],
      report: {
        ...EMPTY_REPORT,
        source: raw === null ? 'empty' : 'legacy',
        ...(raw !== null ? { skipped: [{ id: LEGACY_STORAGE_KEY, reason: 'El almacenamiento anterior no es una lista JSON.' }], verified: false } : {}),
      },
    };
  }

  // 1. Respaldo antes de tocar nada. Si ya existe uno, se respeta: es el original.
  const backupCreated = storage.getItem(LEGACY_BACKUP_KEY) === null;
  if (backupCreated) storage.setItem(LEGACY_BACKUP_KEY, raw);

  // 2. Migrar sitio a sitio; uno corrupto no puede llevarse a los demás.
  const skipped: SkippedSite[] = [];
  const warnings: MigrationWarning[] = [];
  const pendingMedia: LegacyMediaImport[] = [];
  const documents: SiteDocumentV3[] = [];

  for (const [index, entry] of entries.entries()) {
    const id = (entry as { id?: unknown })?.id;
    const label = typeof id === 'string' ? id : `#${index}`;
    try {
      const site = normalizeLegacySite(entry, pendingMedia);
      if (!site) {
        skipped.push({ id: label, reason: 'El sitio guardado no tiene identificador ni nombre legibles.' });
        continue;
      }
      const migration = migrateToSiteDocument(site);
      const validation = validateSiteDocument(migration.document);
      if (!validation.valid) {
        skipped.push({ id: label, reason: validation.issues.find((issue) => issue.severity === 'error')?.message ?? 'Documento inválido.' });
        continue;
      }
      warnings.push(...migration.warnings);
      documents.push(migration.document);
    } catch (error) {
      skipped.push({ id: label, reason: error instanceof Error ? error.message : 'El sitio no se pudo migrar.' });
    }
  }

  // 3. Guardar en la clave nueva y releer para comprobar que quedó escrito.
  const at = new Date().toISOString();
  let verified = false;
  try {
    storage.setItem(DOCUMENT_STORAGE_KEY, JSON.stringify(documents));
    const reread = readDocuments(storage.getItem(DOCUMENT_STORAGE_KEY), []);
    verified = reread !== null && reread.length === documents.length;
    // 4. La marca impide repetir la migración, aunque el almacenamiento anterior
    //    siga ahí: a partir de aquí v7 es lo que manda.
    if (verified) storage.setItem(MIGRATION_MARKER_KEY, at);
  } catch {
    verified = false;
  }

  return {
    documents,
    pendingMedia,
    report: {
      source: 'legacy',
      migrated: documents.length,
      loaded: documents.length,
      skipped,
      verified,
      backupCreated,
      warnings,
      at,
    },
  };
}

// ── Normalización del modelo anterior ───────────────────────────────────────
//
// Sitios guardados por versiones antiguas del editor llegan con campos ausentes
// o con valores que ya no existen. Se normalizan a la última forma del modelo
// anterior **antes** de migrar, para que la migración a v3 reciba siempre la
// misma entrada y siga siendo determinista.

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

const isOneOf = <T extends string>(list: readonly T[]) => (value: unknown): value is T =>
  typeof value === 'string' && (list as readonly string[]).includes(value);

const isBlockType = isOneOf<BlockType>(BLOCK_TYPES);
const isBlockRole = isOneOf<BlockRole>(BLOCK_ROLES);
const isSectionType = isOneOf<SectionType>(SECTION_TYPES);
const isSectionVariant = isOneOf<SectionVariant>(SECTION_VARIANTS);
const isTemplateId = isOneOf<TemplateId>(TEMPLATE_IDS);

function isLegacyPlaceholder(source: string): boolean {
  return source.includes('REDPOLL%20VISUAL') || source.includes('REDPOLL VISUAL');
}

function slugOf(name: string): string {
  const value = name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  return `/${value || 'pagina'}`;
}

function uniquePageSlug(pages: SitePage[], requested: string, ignoredPageId?: string): string {
  const root = requested === '/' ? '/pagina' : requested;
  let candidate = root;
  let suffix = 2;
  while (pages.some((page) => page.id !== ignoredPageId && page.slug === candidate)) {
    candidate = `${root}-${suffix++}`;
  }
  return candidate;
}

export function normalizeLegacySite(raw: unknown, pendingMedia: LegacyMediaImport[]): Site | null {
  if (!isRecord(raw) || typeof raw['id'] !== 'string' || typeof raw['name'] !== 'string') return null;
  const templateId = isTemplateId(raw['templateId']) ? raw['templateId'] : 'glass';
  const fallbackTheme = templateById(templateId).theme;
  const theme = isRecord(raw['theme']) ? { ...fallbackTheme, ...raw['theme'] } as SiteTheme : structuredClone(fallbackTheme);
  const rawPages = Array.isArray(raw['pages']) ? raw['pages'] : [];
  const pages = rawPages.map((page) => normalizePage(page, pendingMedia)).filter((page): page is SitePage => page !== null);
  const ensuredPages = pages.length > 0 ? pages : [{ id: newId(), name: 'Inicio', slug: '/', sections: [] }];
  const requestedHome = typeof raw['homePageId'] === 'string' ? raw['homePageId'] : '';
  const homePage = ensuredPages.find((page) => page.id === requestedHome)
    ?? ensuredPages.find((page) => page.slug === '/')
    ?? ensuredPages[0]!;
  for (const page of ensuredPages) {
    if (page.id === homePage.id) page.slug = '/';
    else if (page.slug === '/') page.slug = uniquePageSlug(ensuredPages, slugOf(page.name), page.id);
  }
  return {
    id: raw['id'], name: raw['name'], schemaVersion: 6, templateId, theme,
    homePageId: homePage.id,
    pages: ensuredPages,
    updatedAt: typeof raw['updatedAt'] === 'string' ? raw['updatedAt'] : new Date().toISOString(),
  };
}

function normalizePage(raw: unknown, pendingMedia: LegacyMediaImport[]): SitePage | null {
  if (!isRecord(raw)) return null;
  const sections = (Array.isArray(raw['sections']) ? raw['sections'] : [])
    .map((section) => normalizeSection(section, pendingMedia))
    .filter((section): section is SiteSection => section !== null);
  return {
    id: typeof raw['id'] === 'string' ? raw['id'] : newId(),
    name: typeof raw['name'] === 'string' ? raw['name'] : 'Inicio',
    slug: typeof raw['slug'] === 'string' ? raw['slug'] : '/',
    sections,
  };
}

function normalizeSection(raw: unknown, pendingMedia: LegacyMediaImport[]): SiteSection | null {
  if (!isRecord(raw)) return null;
  const type = isSectionType(raw['type']) ? raw['type'] : 'hero';
  const blocks = (Array.isArray(raw['blocks']) ? raw['blocks'] : [])
    .map((block) => normalizeBlock(block, pendingMedia))
    .filter((block): block is ContentBlock => block !== null);
  return {
    id: typeof raw['id'] === 'string' ? raw['id'] : newId(),
    name: typeof raw['name'] === 'string' ? raw['name'] : sectionByType(type).name,
    type,
    ...(isSectionVariant(raw['variant']) ? { variant: raw['variant'] } : {}),
    ...normalizeDecor(raw['decor']),
    blocks,
  };
}

/** Los adornos elegidos deben sobrevivir a la migración; los inválidos se descartan. */
function normalizeDecor(raw: unknown): { decor?: SectionDecor[] } {
  if (!Array.isArray(raw)) return {};
  const decor = raw
    .filter((entry): entry is Record<string, unknown> => isRecord(entry))
    .filter((entry) => isDecorSlot(entry['slot']) && isDecorKind(entry['kind']) && isDecorIntensity(entry['intensity']))
    .map((entry) => ({ slot: entry['slot'], kind: entry['kind'], intensity: entry['intensity'] }) as SectionDecor);
  return decor.length ? { decor } : {};
}

function normalizeBlock(raw: unknown, pendingMedia: LegacyMediaImport[]): ContentBlock | null {
  if (!isRecord(raw) || !isBlockType(raw['type'])) return null;
  const rawStyle = isRecord(raw['style']) ? { ...raw['style'] } : {};
  const legacyImageSource = typeof rawStyle['imageSrc'] === 'string' ? rawStyle['imageSrc'] : '';
  delete rawStyle['imageSrc'];
  if (rawStyle['imagePosition'] === 'top') rawStyle['imagePosition'] = 'top-center';
  if (rawStyle['imagePosition'] === 'bottom') rawStyle['imagePosition'] = 'bottom-center';
  const style = { ...DEFAULT_BLOCK_STYLE, ...rawStyle } as BlockStyle;
  const normalizedSlots = Array.isArray(raw['slots'])
    ? raw['slots'].map((slot) => (Array.isArray(slot) ? slot : [])
      .map((child) => normalizeBlock(child, pendingMedia))
      .filter((child): child is ContentBlock => child !== null))
    : undefined;
  const slots = normalizedSlots ?? (raw['type'] === 'container' ? [[]] : raw['type'] === 'columns' ? [[], []] : undefined);
  const base = {
    id: typeof raw['id'] === 'string' ? raw['id'] : newId(),
    type: raw['type'],
    content: typeof raw['content'] === 'string' ? raw['content'] : defaultContent(raw['type']),
    style,
    slots,
    ...(isBlockRole(raw['role']) ? { role: raw['role'] } : {}),
  };

  if (raw['type'] === 'image') {
    const assetId = typeof raw['assetId'] === 'string' ? raw['assetId'] : null;
    if (!assetId && legacyImageSource && !isLegacyPlaceholder(legacyImageSource)) {
      pendingMedia.push({ nodeId: base.id, source: legacyImageSource, alt: style.alt || base.content });
    }
    return {
      ...base,
      type: 'image',
      assetId,
      assetWidth: typeof raw['assetWidth'] === 'number' ? raw['assetWidth'] : 0,
      assetHeight: typeof raw['assetHeight'] === 'number' ? raw['assetHeight'] : 0,
    };
  }
  if (raw['type'] === 'gallery') {
    const columns = [2, 3, 4].includes(Number(raw['columns'])) ? Number(raw['columns']) as GalleryColumns : 3;
    return {
      ...base,
      type: 'gallery',
      assetIds: (Array.isArray(raw['assetIds']) ? raw['assetIds'] : []).filter((id): id is string => typeof id === 'string'),
      columns,
    };
  }
  if (raw['type'] === 'card') {
    // Las tarjetas guardadas antes de tener sus tres textos no traen antetítulo
    // ni cuerpo: se recuperan los que el renderer dibujaba fijos, para que un
    // sitio existente no pierda contenido al abrirse.
    return {
      ...base,
      type: 'card',
      eyebrow: typeof raw['eyebrow'] === 'string' ? raw['eyebrow'] : 'DESTACADO',
      body: typeof raw['body'] === 'string' ? raw['body'] : 'Una explicación breve que puedes personalizar.',
    };
  }
  return { ...base, type: raw['type'] as Exclude<BlockType, 'image' | 'gallery' | 'card'> };
}

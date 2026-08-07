import { Injectable, signal } from '@angular/core';

import type { BlockDropTarget } from '../../core/site-workspace.service';

export type EditorDragKind = 'section' | 'block';

export interface MagneticDropTarget {
  id: string;
  kind: EditorDragKind;
  index: number;
  label: string;
  sectionId?: string;
  parentBlockId?: string;
  slotIndex?: number;
}

interface DragSession {
  kind: EditorDragKind;
  label: string;
  lastX: number;
  lastY: number;
  lastAt: number;
}

@Injectable({ providedIn: 'root' })
export class EditorDragEngineService {
  private session: DragSession | null = null;
  private activeElement: HTMLElement | null = null;
  private readonly storedTarget = signal<MagneticDropTarget | null>(null);
  private readonly storedAnnouncement = signal('');
  private readonly storedVelocity = signal(0);

  readonly target = this.storedTarget.asReadonly();
  readonly announcement = this.storedAnnouncement.asReadonly();
  readonly velocity = this.storedVelocity.asReadonly();

  start(kind: EditorDragKind, label: string): void {
    this.clearActiveElement();
    this.session = { kind, label, lastX: 0, lastY: 0, lastAt: performance.now() };
    this.storedTarget.set(null);
    this.storedVelocity.set(0);
    this.storedAnnouncement.set(`Moviendo ${label}. Desplázalo hacia una zona de inserción.`);
  }

  track(x: number, y: number): MagneticDropTarget | null {
    const session = this.session;
    if (!session) return null;
    const now = performance.now();
    const elapsed = Math.max(8, now - session.lastAt);
    const distance = session.lastX || session.lastY ? Math.hypot(x - session.lastX, y - session.lastY) : 0;
    const velocity = distance / elapsed;
    this.storedVelocity.set(velocity);
    session.lastX = x;
    session.lastY = y;
    session.lastAt = now;

    this.autoScroll(x, y);
    const radius = Math.max(32, Math.min(88, 82 - velocity * 24));
    const target = this.resolveNearest(x, y, session.kind, radius);
    this.activate(target);
    return target;
  }

  blockTarget(fallback?: BlockDropTarget): { target: BlockDropTarget; index: number } | null {
    const magnetic = this.storedTarget();
    if (magnetic?.kind === 'block' && magnetic.sectionId) {
      return {
        target: {
          sectionId: magnetic.sectionId,
          parentBlockId: magnetic.parentBlockId,
          slotIndex: magnetic.slotIndex,
        },
        index: magnetic.index,
      };
    }
    return fallback ? { target: fallback, index: Number.MAX_SAFE_INTEGER } : null;
  }

  sectionIndex(fallback: number): number {
    const magnetic = this.storedTarget();
    return magnetic?.kind === 'section' ? magnetic.index : fallback;
  }

  finish(message = 'Movimiento completado.'): void {
    this.storedAnnouncement.set(message);
    this.resetSession();
  }

  cancel(): void {
    if (!this.session) return;
    this.storedAnnouncement.set('Movimiento cancelado.');
    this.resetSession();
  }

  private resolveNearest(x: number, y: number, kind: EditorDragKind, radius: number): MagneticDropTarget | null {
    let nearest: { element: HTMLElement; distance: number } | null = null;
    for (const element of document.querySelectorAll<HTMLElement>(`[data-rp-drop-kind="${kind}"]`)) {
      const box = element.getBoundingClientRect();
      if (!box.width && !box.height) continue;
      const dx = Math.max(box.left - x, 0, x - box.right);
      const dy = Math.max(box.top - y, 0, y - box.bottom);
      const currentDistance = Math.hypot(dx, dy);
      if (currentDistance <= radius && (!nearest || currentDistance < nearest.distance)) nearest = { element, distance: currentDistance };
    }
    if (!nearest) return null;
    const data = nearest.element.dataset;
    const index = Number(data['rpDropIndex']);
    const slotIndex = Number(data['rpDropSlot']);
    return {
      id: data['rpDropId'] ?? `${kind}-${data['rpDropSection'] ?? ''}-${index}`,
      kind,
      index: Number.isFinite(index) ? index : Number.MAX_SAFE_INTEGER,
      label: data['rpDropLabel'] ?? 'Zona de inserción',
      sectionId: data['rpDropSection'] || undefined,
      parentBlockId: data['rpDropParent'] || undefined,
      slotIndex: Number.isFinite(slotIndex) ? slotIndex : undefined,
    };
  }

  private activate(target: MagneticDropTarget | null): void {
    if (target?.id === this.storedTarget()?.id) return;
    this.clearActiveElement();
    this.storedTarget.set(target);
    if (!target) {
      this.storedAnnouncement.set(`Moviendo ${this.session?.label ?? 'elemento'}. Busca una zona marcada.`);
      return;
    }
    this.activeElement = Array.from(document.querySelectorAll<HTMLElement>('[data-rp-drop-id]'))
      .find((element) => element.dataset['rpDropId'] === target.id) ?? null;
    this.activeElement?.setAttribute('data-rp-magnetic-active', 'true');
    this.storedAnnouncement.set(`${target.label}. Suelta para insertar.`);
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) navigator.vibrate(8);
  }

  private autoScroll(x: number, y: number): void {
    const root = document.querySelector<HTMLElement>('.canvas-area');
    if (!root) return;
    const box = root.getBoundingClientRect();
    const edge = Math.min(96, box.height * .18);
    const topDistance = y - box.top;
    const bottomDistance = box.bottom - y;
    let delta = 0;
    if (topDistance >= 0 && topDistance < edge) delta = -Math.ceil(4 + (1 - topDistance / edge) * 18);
    else if (bottomDistance >= 0 && bottomDistance < edge) delta = Math.ceil(4 + (1 - bottomDistance / edge) * 18);
    if (delta) root.scrollBy({ top: delta, behavior: 'auto' });
  }

  private resetSession(): void {
    this.session = null;
    this.storedTarget.set(null);
    this.storedVelocity.set(0);
    this.clearActiveElement();
  }

  private clearActiveElement(): void {
    this.activeElement?.removeAttribute('data-rp-magnetic-active');
    this.activeElement = null;
  }
}

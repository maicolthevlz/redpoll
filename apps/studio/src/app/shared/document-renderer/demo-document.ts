import { SITE_DOCUMENT_VERSION } from '@redpoll/site-model';
import type { SiteDocumentV3 } from '@redpoll/site-model';

export function demoDocument(): SiteDocumentV3 {
  return {
    schemaVersion: SITE_DOCUMENT_VERSION,
    id: 'demo-doc',
    name: 'Fuego y Sal',
    slug: 'fuego-y-sal',
    templateId: 'maximal',
    createdAt: '2026-08-04T00:00:00.000Z',
    updatedAt: '2026-08-04T00:00:00.000Z',
    theme: {
      primary: '#e52c4f', secondary: '#ffd21f', background: '#fff3df', text: '#2b174f',
      font: 'Georgia', radius: 18, buttonStyle: 'pill', shadow: 'strong', spacing: 'comfortable',
    },
    shell: {
      banner: {
        id: 'banner', type: 'group', name: 'Banner',
        children: [{ id: 'banner-text', type: 'paragraph', name: 'Aviso', text: 'Reservas abiertas para el fin de semana · 600 123 456' }],
      },
      header: {
        id: 'header', type: 'row', name: 'Header',
        children: [
          { id: 'brand', type: 'heading', name: 'Marca', text: 'Fuego y Sal', level: 2, role: 'brand' },
          { id: 'header-cta', type: 'button', name: 'Acción', label: 'Reservar mesa', emphasis: 'primary', link: { kind: 'anchor', anchor: 'reservas' } },
        ],
      },
      footer: {
        id: 'footer', type: 'stack', name: 'Footer',
        children: [
          { id: 'footer-brand', type: 'heading', name: 'Marca', text: 'Fuego y Sal', level: 2 },
          { id: 'footer-note', type: 'paragraph', name: 'Nota', text: 'Cocina de temporada y barrio, sobre brasa de encina.' },
          {
            id: 'footer-social', type: 'socialLinks', name: 'Redes',
            links: [{ network: 'Instagram', href: 'https://instagram.com/fuegoysal' }],
          },
        ],
      },
    },
    pages: [{
      id: 'page-home',
      title: 'Inicio',
      slug: '/',
      home: true,
      order: 0,
      navigation: { visible: true, label: 'Inicio', order: 0 },
      sections: [
        // 1. Hero de dos columnas: texto a la izquierda, fotografía a la derecha.
        {
          id: 'hero', type: 'section', name: 'Hero', role: 'hero', anchor: 'inicio',
          children: [{
            id: 'hero-container', type: 'container', name: 'Contenido', width: 'contained',
            children: [{
              id: 'hero-columns', type: 'columns', name: 'Dos columnas', ratio: '60-40', align: 'center', mobile: 'stack',
              children: [
                {
                  id: 'hero-col-text', type: 'column', name: 'Columna',
                  children: [{
                    id: 'hero-stack', type: 'stack', name: 'Pila', direction: 'vertical',
                    children: [
                      { id: 'hero-eyebrow', type: 'badge', name: 'Antetítulo', text: 'COCINA DE FUEGO', role: 'eyebrow' },
                      { id: 'hero-title', type: 'heading', name: 'Título', text: 'Sabor que se siente', level: 1, role: 'title' },
                      { id: 'hero-body', type: 'paragraph', name: 'Cuerpo', text: 'Platos irresistibles, producto local y una experiencia cálida para compartir.', role: 'body' },
                      { id: 'hero-cta', type: 'button', name: 'Acción', label: 'Ver la carta', emphasis: 'primary', link: { kind: 'anchor', anchor: 'carta' }, role: 'actions' },
                    ],
                  }],
                },
                {
                  id: 'hero-col-media', type: 'column', name: 'Columna',
                  children: [
                    { id: 'hero-media', type: 'image', name: 'Imagen', assetId: 'builtin:fuego-y-sal:hero-food', alt: 'Corte a la parrilla con tomates asados', role: 'media' },
                  ],
                },
              ],
            }],
          }],
        },
        // 3. Sección de texto estrecho: el contenedor `narrow` limita la medida.
        {
          id: 'historia', type: 'section', name: 'Historia', anchor: 'historia',
          children: [{
            id: 'historia-container', type: 'container', name: 'Contenedor', width: 'narrow',
            children: [{
              id: 'historia-stack', type: 'stack', name: 'Pila', direction: 'vertical',
              children: [
                { id: 'historia-title', type: 'heading', name: 'Título', text: 'Cocina de barrio, mirada contemporánea', level: 2 },
                { id: 'historia-body', type: 'paragraph', name: 'Texto', text: 'Trabajamos con productores cercanos y una carta corta que sigue el ritmo de cada estación. La medida de esta columna está limitada a propósito: un párrafo largo se lee mejor estrecho.' },
              ],
            }],
          }],
        },
        // 4. Sección a ancho completo: el contenedor `full` no impone medida.
        {
          id: 'ambiente', type: 'section', name: 'Ambiente', anchor: 'ambiente',
          style: { background: { kind: 'solid', color: { role: 'secondary' } } },
          children: [{
            id: 'ambiente-container', type: 'container', name: 'Contenedor', width: 'full',
            children: [{
              id: 'ambiente-stack', type: 'stack', name: 'Pila', direction: 'vertical', align: 'center',
              children: [
                { id: 'ambiente-title', type: 'heading', name: 'Título', text: 'Toda la sala, toda la brasa', level: 2 },
                { id: 'ambiente-body', type: 'paragraph', name: 'Texto', text: 'Esta sección ocupa el ancho completo disponible.' },
              ],
            }],
          }],
        },
        {
          id: 'carta', type: 'section', name: 'Carta', role: 'products',
          children: [{
            id: 'carta-container', type: 'container', name: 'Contenido',
            children: [
              { id: 'carta-title', type: 'heading', name: 'Título', text: 'Favoritos de la casa', level: 2, role: 'title' },
              { id: 'carta-body', type: 'paragraph', name: 'Cuerpo', text: 'Cambia cada estación. Lo que no cambia es de dónde viene.', role: 'body' },
              {
                id: 'carta-list', type: 'list', name: 'Platos',
                items: ['Brasa de temporada', 'Arroz del mercado', 'Alcachofas al rescoldo'],
              },
            ],
          }],
        },
        {
          id: 'layouts', type: 'section', name: 'Layouts', anchor: 'layouts',
          children: [{
            id: 'layouts-container', type: 'container', name: 'Contenedor', width: 'contained',
            children: [
              { id: 'layouts-title', type: 'heading', name: 'Título', text: 'Motor de layouts', level: 2 },
              {
                id: 'demo-grid', type: 'grid', name: 'Rejilla',
                columns: { mobile: 1, tablet: 2, desktop: 3 },
                children: [
                  { id: 'card-1', type: 'card', name: 'Tarjeta', children: [
                    { id: 'card-1-t', type: 'heading', name: 'Título', text: 'Brasa', level: 3 },
                    { id: 'card-1-b', type: 'paragraph', name: 'Texto', text: 'Encina y paciencia.' },
                  ] },
                  { id: 'card-2', type: 'card', name: 'Tarjeta', children: [
                    { id: 'card-2-t', type: 'heading', name: 'Título', text: 'Mercado', level: 3 },
                    { id: 'card-2-b', type: 'paragraph', name: 'Texto', text: 'Carta corta y viva.' },
                  ] },
                  { id: 'card-3', type: 'card', name: 'Tarjeta', children: [
                    { id: 'card-3-t', type: 'heading', name: 'Título', text: 'Mesa', level: 3 },
                    { id: 'card-3-b', type: 'paragraph', name: 'Texto', text: 'Para compartir sin prisa.' },
                  ] },
                ],
              },
              {
                id: 'demo-columns', type: 'columns', name: 'Columnas', ratio: '60-40', align: 'center', mobile: 'stack',
                children: [
                  { id: 'col-left', type: 'column', name: 'Columna', children: [{
                    id: 'col-left-stack', type: 'stack', name: 'Pila', direction: 'vertical',
                    children: [
                      { id: 'cl-t', type: 'heading', name: 'Título', text: 'Columna ancha', level: 3 },
                      { id: 'cl-b', type: 'paragraph', name: 'Texto', text: 'Sesenta por ciento del ancho disponible.' },
                    ],
                  }] },
                  { id: 'col-right', type: 'column', name: 'Columna', children: [
                    { id: 'cr-b', type: 'paragraph', name: 'Texto', text: 'Cuarenta por ciento. En móvil se apila.' },
                  ] },
                ],
              },
              {
                id: 'demo-row', type: 'row', name: 'Fila', direction: 'horizontal', justify: 'between', align: 'center', mobile: 'stack',
                children: [
                  { id: 'row-t', type: 'paragraph', name: 'Texto', text: 'Una fila que apila en móvil.' },
                  { id: 'row-cta', type: 'button', name: 'Acción', label: 'Reservar', emphasis: 'secondary', link: { kind: 'anchor', anchor: 'layouts' } },
                ],
              },
            ],
          }],
        }
      ],
    }],
    assets: [{ id: 'builtin:fuego-y-sal:hero-food', kind: 'image', alt: 'Corte a la parrilla' }],
    settings: { locale: 'es', navigationFromPages: true },
  };
}

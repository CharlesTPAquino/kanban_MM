import { c as createComponent, d as createAstro, k as renderHead, l as renderSlot, r as renderTemplate, m as maybeRenderHead } from './astro/server_xb3qHfGC.mjs';
import 'kleur/colors';
import 'clsx';
/* empty css                                  */

const $$Astro$1 = createAstro();
const $$Layout = createComponent(($$result, $$props, $$slots) => {
  const Astro2 = $$result.createAstro($$Astro$1, $$props, $$slots);
  Astro2.self = $$Layout;
  return renderTemplate`<html lang="pt-BR" data-astro-cid-sckkx6r4> <head><meta charset="UTF-8"><meta http-equiv="Content-Type" content="text/html; charset=UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"><title>${Astro2.props.title || "Kanban Insumos - Sistema Enterprise"}</title><!-- PWA Meta Tags --><meta name="theme-color" content="#6366f1"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent"><meta name="apple-mobile-web-app-title" content="Kanban Insumos"><meta name="description" content="Sistema de controle de insumos com Kanban - Versão Otimizada"><!-- Manifest --><link rel="manifest" href="/manifest.webmanifest"><!-- Favicon --><link rel="icon" type="image/svg+xml" href="/favicon.svg"><link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png"><link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png"><link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png"><!-- Fonts --><link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">${renderHead()}</head> <body class="bg-gradient-to-br from-slate-50 to-slate-100 min-h-screen" data-astro-cid-sckkx6r4> ${renderSlot($$result, $$slots["default"])} </body></html>`;
}, "C:/Users/charl/OneDrive/\xC1rea de Trabalho/Kanban/src/layouts/Layout.astro", void 0);

const $$Astro = createAstro();
const $$Header = createComponent(($$result, $$props, $$slots) => {
  const Astro2 = $$result.createAstro($$Astro, $$props, $$slots);
  Astro2.self = $$Header;
  const { title, subtitle } = Astro2.props;
  return renderTemplate`${maybeRenderHead()}<header class="header" data-astro-cid-3ef6ksr2> <div class="header-background" data-astro-cid-3ef6ksr2></div> <div class="container" data-astro-cid-3ef6ksr2> <div class="header-content" data-astro-cid-3ef6ksr2> <div class="header-text" data-astro-cid-3ef6ksr2> <h1 class="header-title" data-astro-cid-3ef6ksr2>${title}</h1> <p class="header-subtitle" data-astro-cid-3ef6ksr2>${subtitle}</p> </div> <div class="header-controls" data-astro-cid-3ef6ksr2> <div class="control-group" data-astro-cid-3ef6ksr2> <label class="control-label" data-astro-cid-3ef6ksr2>📅 Data Atual</label> <input type="date" class="control-input" id="currentDate" data-astro-cid-3ef6ksr2> </div> <div class="control-group" data-astro-cid-3ef6ksr2> <label class="control-label" data-astro-cid-3ef6ksr2>🏭 Setor</label> <input type="text" class="control-input" id="setor" placeholder="Mistura e Manipulação" data-astro-cid-3ef6ksr2> </div> </div> </div> </div> </header> `;
}, "C:/Users/charl/OneDrive/\xC1rea de Trabalho/Kanban/src/components/Header.astro", void 0);

export { $$Layout as $, $$Header as a };

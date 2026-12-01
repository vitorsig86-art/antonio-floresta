import type { GeographicBounds, ProjectConfig, ProjectLayerConfig } from "./types";
import { templateProject } from "./template";
import { antonioFlorestaVectorLayers } from "./antonioFlorestaVectors";
import { antonioFlorestaCarLayers } from "./antonioFlorestaCar";

// Valores reais do projeto antonio-floresta. template.ts guarda só exemplos genéricos
// usados por npm run check: não coloque dados da propriedade nele.
// Passo a passo: docs/NOVO-PROJETO.md (exemplo real comentado: projeto Cyro).
const basemap: ProjectLayerConfig = { ...templateProject.layers[0], defaultVisible: false, exclusiveGroup: "mapa-base" };
const googleBasemap: ProjectLayerConfig = {
  ...templateProject.layers[0],
  id: "basemap-google",
  name: "Google Satellite com rótulos",
  description: "Google Maps 2D Satellite com rótulos via Cesium ion",
  defaultVisible: true,
  exclusiveGroup: "mapa-base",
  source: {
    format: "ion-world-imagery",
    assetId: 3830183,
    fallback: {
      url: "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
      credit: '<a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">© OpenStreetMap contributors</a>',
      maximumLevel: 19,
    },
  },
};

const R2 = "https://pub-9630868323ee4961835f32e858d3c638.r2.dev";

// Metadados fornecidos na Fase 1: EPSG:900913/3857, global-mercator,
// PNG 256×256, origem inferior esquerda (TMS). Bounds convertidos para W/S/E/N
// por scripts/raster-from-xml.cjs (deriveLayer), sem alterar os tiles.
// São extensões de tiles, NÃO limites de navegação nem enquadramento Home.
const localRasterBounds: GeographicBounds = [-40.78125, -8.4071682, -39.3749999, -7.0136679];
const macroRasterBounds: GeographicBounds = [-45, -11.1784019, -33.7499999, 0];

// O painel original usa subsection/panelOrder. Reservar faixas contínuas evita
// repetir cabeçalhos ou intercalar os três grupos quando os dados chegarem.
export const macroGroups = [
  { subsection: "Relevo e hidrologia", firstPanelOrder: 1, lastPanelOrder: 99 },
  { subsection: "Caracterização física", firstPanelOrder: 100, lastPanelOrder: 199 },
  { subsection: "Contexto territorial", firstPanelOrder: 200, lastPanelOrder: 299 },
] as const;

// Simbologia original nos tiles; nenhuma escala ou classificação no navegador.
// Os controles TMS existentes mantêm visibilidade/opacidade independentes.
const rasters: ProjectLayerConfig[] = [
  {
    id: "dem", name: "Modelo Digital do Terreno", kind: "dtm", group: "raster", panelOrder: 1,
    description: "MDT em pirâmide TMS, com representação cartográfica original.",
    defaultVisible: false, opacityControl: true, legendMode: "embedded",
    source: {
      format: "tms", url: `${R2}/raster/dem/{z}/{x}/{reverseY}.png`,
      credit: "Antonio Floresta · Cardeal Map", bounds: localRasterBounds,
      minimumLevel: 8, maximumLevel: 17, tileWidth: 256, tileHeight: 256,
    },
  },
  {
    id: "decli", name: "Mapa da Declividade (%)", kind: "slope", group: "raster", panelOrder: 2,
    description: "Declividade com representação IBGE preservada nos tiles publicados em raster/decli.",
    defaultVisible: false, opacityControl: true, legendMode: "external",
    legend: {
      type: "image", title: "Mapa da Declividade (%)",
      imageUrl: "/legends/tabela_declividade.png",
      imageAlt: "Escala de declividade em porcentagem, de 0% a 78%.",
    },
    source: {
      format: "tms", url: `${R2}/raster/decli/{z}/{x}/{reverseY}.png`,
      credit: "Antonio Floresta · Cardeal Map", bounds: localRasterBounds,
      minimumLevel: 8, maximumLevel: 17, tileWidth: 256, tileHeight: 256,
    },
  },
  {
    id: "aspect", name: "Mapa da Orientação das Vertentes", kind: "aspect", group: "raster", panelOrder: 3,
    description: "Orientação das vertentes com representação cartográfica original.",
    defaultVisible: false, opacityControl: true, legendMode: "embedded",
    source: {
      format: "tms", url: `${R2}/raster/aspect/{z}/{x}/{reverseY}.png`,
      credit: "Antonio Floresta · Cardeal Map", bounds: localRasterBounds,
      minimumLevel: 8, maximumLevel: 17, tileWidth: 256, tileHeight: 256,
    },
  },
];

// Os vetores Micro/Macro e CAR usam configurações específicas importadas.
const macroLayers: ProjectLayerConfig[] = [
  {
    id: "dem_macro", name: "Modelo Digital de Elevação — Macro", kind: "raster", group: "macro",
    subsection: macroGroups[0].subsection, panelOrder: macroGroups[0].firstPanelOrder,
    description: "MDE regional em pirâmide TMS, exclusivo de Relevo e hidrologia.",
    defaultVisible: false, opacityControl: true, legendMode: "embedded",
    source: {
      format: "tms", url: `${R2}/raster/dem_macro/{z}/{x}/{reverseY}.png`,
      credit: "Antonio Floresta · Cardeal Map", bounds: macroRasterBounds,
      minimumLevel: 5, maximumLevel: 14, tileWidth: 256, tileHeight: 256,
    },
  },
];

export const project: ProjectConfig = {
  ...templateProject,
  id: "antonio-floresta",
  name: "Antonio Floresta WebGIS",
  location: "Crato — Ceará, Brasil",
  // Área do projeto [W, S, E, N] em graus; define o limite de navegação.
  // Ausente = sem limite. Capture com "Capturar bounds da vista" (npm run dev).
  // bounds: [W, S, E, N],
  // Opcional: navigation: { marginRatio: 0.25, maximumZoomDistance: 5000 },
  // Home definitiva fornecida pelo usuário. Ângulos em graus; altura elipsoidal em metros.
  initialCamera: {
    longitude: -39.5280195,
    latitude: -7.1327102,
    height: 1375.1,
    heading: 9.30,
    pitch: -71.67,
    roll: 0.00,
  },
  // Ordem = empilhamento: o último item fica por cima.
  layers: [basemap, googleBasemap, ...rasters, ...macroLayers, ...antonioFlorestaVectorLayers, ...antonioFlorestaCarLayers],
  panel: {
    sectionOrder: ["basemap", "raster", "vector", "car", "macro", "model"],
    expandedSections: [],
    sectionTitles: { vector: "Vetores Micro" },
  },
  scenes: [],
  diagnostic: { steps: [] },
  developmentTools: { modelAlignment: false, cropAuthoring: false, cameraCapture: false },
};

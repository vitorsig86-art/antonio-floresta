import { macroPopup } from "./macroPopups";
import type { LayerSource, MacroPopupPreset, ProjectLayerConfig } from "./types";

type GeoStyle = NonNullable<Extract<LayerSource, { format: "geojson" }>["style"]>;
const baseUrl = "https://pub-9630868323ee4961835f32e858d3c638.r2.dev/raster/vetores";
const relief = "Relevo e hidrologia";
const physical = "Caracterização física";
const territorial = "Contexto territorial";

// Published STREAM_IDs are unique and contiguous from 1 to 138. Golden-angle
// hues keep each basin's color stable by its source ID, independent of order.
const simulatedBasinClasses = Object.fromEntries(Array.from({ length: 138 }, (_, index) => {
  const streamId = index + 1;
  const color = `hsl(${(streamId * 137.50776405003785) % 360},72%,48%)`;
  return [String(streamId), { fill: color, stroke: color }];
}));

// Configuration only: transport, lifecycle, opacity and popups use the existing
// GeoJSON loader. The remote geometries, Z values and attributes are untouched.
function polygon(color: string, fillOpacity: number, zIndex = 1, strokeWidth = 1.5): GeoStyle {
  return { stroke: color, fill: color, fillOpacity, strokeWidth, clampToGround: true, zIndex };
}

function macro(file: string, name: string, subsection: string, panelOrder: number,
  preset: MacroPopupPreset, style: GeoStyle, credit: string): ProjectLayerConfig {
  return {
    id: `macro-${file}`, name, description: credit,
    kind: "vector", group: "macro", subsection, panelOrder,
    defaultVisible: false, opacityControl: true,
    source: { format: "geojson", url: `${baseUrl}/${file}.geojson`, autoZoom: false, credit, macroPopup: preset, style },
  };
}

function contour(file: string, name: string, panelOrder: number): ProjectLayerConfig {
  return {
    id: file, name, description: "Cota ELEVATION em metros, conforme o arquivo fornecido.",
    kind: "contours", group: "vector", panelOrder, exclusiveGroup: "curvas-micro",
    defaultVisible: false, opacityControl: true,
    source: {
      format: "geojson", url: `${baseUrl}/${file}.geojson`, autoZoom: false,
      credit: "Curvas de nível — arquivo fornecido",
      style: { stroke: "#000000", strokeWidth: 1, clampToGround: true, zIndex: 10 },
      popup: macroPopup("elevation-contours"),
    },
  };
}

const microLayers = [
  contour("curvas_1m", "Curvas de Nível — 1 m", 1),
  contour("curvas_2m", "Curvas de Nível — 2 m", 2),
];

// panelOrder fixes three continuous groups regardless of map stacking order.
// MDE Macro remains in antonio-floresta.ts at order 1; never duplicated here.
const macroLayers: ProjectLayerConfig[] = [
  macro("limite_microbacia_ana", "Microbacias — ANA", relief, 2, "ana-basin",
    polygon("#8053BD", 0.08, 3, 2.2), "ANA — microbacias do arquivo fornecido"),
  { ...macro("curvas_8m", "Curvas de Nível — 8 m", relief, 3, "elevation-contours",
    { stroke: "#111111", strokeWidth: 0.65, clampToGround: true, zIndex: 9 }, "Curvas de nível — arquivo fornecido"), kind: "contours" },
  macro("drenagem_ana", "Drenagem — ANA", relief, 4, "ana-hydrography-mixed", {
    ...polygon("#163C80", 0.28, 13, 2.3),
    classification: { property: "nuordemcda", classes: {
      "3": { strokeWidth: 2.3 }, "4": { strokeWidth: 3 },
    } },
  }, "ANA — rede hidrográfica e massas d’água do arquivo fornecido"),
  {
    ...macro("simu_drenagem", "Drenagem Simulada", relief, 5, "simulated-drainage-model",
      { stroke: "#2457B2", strokeWidth: 1.2, clampToGround: true, zIndex: 20 }, "Simulação — modelo digital, arquivo fornecido"),
    kind: "drainage",
    source: {
      format: "geojson", url: `${baseUrl}/simu_drenagem.geojson`, autoZoom: false,
      credit: "Drenagem potencial derivada de simulação — arquivo fornecido",
      macroPopup: "simulated-drainage-model", symbology: "simulated-drainage-strahler",
    },
  },
  macro("simu_microbacias", "Microbacias Simuladas", relief, 6, "simulated-basins",
    { ...polygon("#C15BDB", 0.25, 3), classification: { property: "STREAM_ID", classes: simulatedBasinClasses } },
    "Simulação — microbacias derivadas de modelagem, arquivo fornecido"),
  macro("bioma_caatinga", "Bioma Caatinga", physical, 100, "biome",
    polygon("#9BBA4E", 0.12), "Bioma — arquivo fornecido"),
  macro("clima_ibge", "Clima — IBGE", physical, 101, "climate", {
    ...polygon("#28A7C9", 0.15),
    classification: { property: "TP_UMIDADE", classes: {
      "semi-úmido": { fill: "#28A7C9", stroke: "#207D99" },
      "semi-árido": { fill: "#D49B36", stroke: "#9C7025" },
    } },
  }, "IBGE — clima"),
  macro("geologia_ibge", "Geologia — IBGE", physical, 102, "geology", {
    ...polygon("#94745E", 0.2),
    classification: { property: "nm_unidade", classes: { Santana: { fill: "#C6936C", stroke: "#80533D" } } },
  }, "IBGE — geologia"),
  macro("geomorfologia_ibge", "Geomorfologia — IBGE", physical, 103, "geomorphology", {
    ...polygon("#BA9D50", 0.18),
    classification: { property: "nm_unidade", classes: { "Chapada do Araripe": { fill: "#BA9D50", stroke: "#806927" } } },
  }, "IBGE — geomorfologia"),
  macro("pedologia_ibge", "Pedologia — IBGE", physical, 104, "soils", {
    ...polygon("#B48357", 0.22),
    classification: { property: "legenda", classes: { "PVe - Argissolo Vermelho Eutrófico": { fill: "#C15D45", stroke: "#863E2D" } } },
  }, "IBGE — pedologia"),
  macro("vegetacao_ibge", "Vegetação — IBGE", physical, 105, "vegetation", {
    ...polygon("#398D57", 0.2),
    classification: { property: "leg_uveg", classes: { STNt: { fill: "#398D57", stroke: "#23643C" } } },
  }, "IBGE — vegetação"),
  macro("areas_urbanizadas", "Áreas Urbanizadas", territorial, 200, "urban-areas", {
    ...polygon("#D49B36", 0.3, 4),
    classification: { property: "Tipo", classes: {
      "Área urbanizada": { fill: "#D49B36" },
      "Outros equipamentos urbanos": { fill: "#8C6F9F" },
      "Loteamento vazio": { fill: "#D6BE8A" },
    } },
  }, "Áreas urbanizadas — arquivo fornecido; município associado conforme os atributos"),
  macro("info_municipio", "Informações Municipais", territorial, 201, "municipality-urban-unit",
    polygon("#6C7E89", 0.03, 2, 2), "Base municipal e unidade urbana associada — arquivo fornecido; data censitária não informada"),
  macro("ucfed", "APA da Chapada do Araripe — Federal", territorial, 202, "conservation-unit",
    polygon("#2F9985", 0.12, 2, 2), "Unidade de conservação federal — atributos do arquivo fornecido"),
  macro("ucfed_2", "Floresta Nacional do Araripe-Apodi — Federal", territorial, 203, "conservation-unit",
    polygon("#176940", 0.2, 2, 2), "Unidade de conservação federal — atributos do arquivo fornecido"),
];

// Ground GeoJSON collections draw in attachment order. Polygons precede lines;
// the panel still follows group/subsection/panelOrder, not this drawing order.
export const antonioFlorestaVectorLayers = [...microLayers, ...macroLayers].sort((a, b) => {
  const priority = (layer: ProjectLayerConfig) => layer.source.format === "geojson"
    ? layer.source.style?.zIndex ?? (layer.kind === "drainage" ? 20 : 0) : 0;
  return priority(a) - priority(b);
});

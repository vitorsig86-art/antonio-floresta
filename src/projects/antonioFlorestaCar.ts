import type { ProjectLayerConfig } from "./types";

const baseUrl = "https://pub-9630868323ee4961835f32e858d3c638.r2.dev/raster/vetores";

// Geographic area estimates were checked against the complete published files
// on 2026-11-30 using the existing measurementUtils.geographicArea (outer ring
// minus holes, /10000). Both features in each file have identical geometry;
// preserve them separately. Recheck these snapshot estimates if the files change.
// No geometry, attributes or popup-engine changes are needed.
export const antonioFlorestaCarLayers: ProjectLayerConfig[] = [
  {
    id: "car-area-imovel", name: "Área do Imóvel — CAR",
    description: "Área declarada no CAR; não constitui perímetro certificado pelo SIGEF.",
    kind: "property-boundary", group: "car", panelOrder: 1,
    defaultVisible: false, opacityControl: true,
    source: {
      format: "geojson", url: `${baseUrl}/area_imovel_car.geojson`, autoZoom: false,
      credit: "Cadastro Ambiental Rural — arquivo fornecido, informação declaratória",
      style: { stroke: "#FF3BA7", strokeWidth: 3, fill: "#FF3BA7", fillOpacity: 0.03, clampToGround: true, zIndex: 25 },
      popup: {
        title: "Área do Imóvel — CAR", presentation: "curated",
        notice: "Informação declaratória do CAR; não constitui perímetro certificado pelo SIGEF. Área geométrica estimada da feição: 1,9123 ha, calculada do arquivo conferido em 30/11/2026.",
        fields: [{ property: "KML_STYLE", label: "Estilo informado na fonte" }],
      },
    },
  },
  {
    id: "car-reserva-legal", name: "Reserva Legal — CAR",
    description: "Reserva Legal declarada; sua exibição não comprova regularidade ambiental.",
    kind: "vector", group: "car", panelOrder: 2,
    defaultVisible: false, opacityControl: true,
    source: {
      format: "geojson", url: `${baseUrl}/reserva_legal_car.geojson`, autoZoom: false,
      credit: "Cadastro Ambiental Rural — arquivo fornecido, informação declaratória",
      style: { stroke: "#0C4828", strokeWidth: 2, fill: "#176940", fillOpacity: 0.3, clampToGround: true, zIndex: 15 },
      popup: {
        title: "Reserva Legal — CAR", presentation: "curated",
        notice: "Reserva Legal declarada no CAR; não comprova regularidade ambiental. Área geométrica estimada da feição: 0,4186 ha, calculada do arquivo conferido em 30/11/2026.",
        fields: [
          { property: "recibo", label: "Recibo CAR" },
          { property: "tema", label: "Tema declarado" },
          { property: "tipo", label: "Tipo informado" },
          { property: "area", label: "Área informada (unidade não explícita na fonte)", decimals: 4 },
        ],
      },
    },
  },
];

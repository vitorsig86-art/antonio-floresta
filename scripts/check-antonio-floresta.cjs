// Project contracts and popup formatting. No network or real credentials.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const ts = require("typescript");
const root = path.resolve(__dirname, "..");
const cache = new Map();
function load(file) {
  file = path.resolve(root, file);
  if (cache.has(file)) return cache.get(file);
  const exports = {};
  cache.set(file, exports);
  const code = ts.transpileModule(fs.readFileSync(file, "utf8").replaceAll("import.meta.env", "({DEV:true})"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX },
  }).outputText;
  vm.runInNewContext(code, { exports, Set, Map, require: name => {
    if (!name.startsWith(".")) return require(name);
    const target = path.resolve(path.dirname(file), name);
    if (target.endsWith(".css")) return {};
    return load(target + (fs.existsSync(target + ".tsx") ? ".tsx" : ".ts"));
  } });
  return exports;
}
const plain = value => JSON.parse(JSON.stringify(value));
const { project } = load("src/projects/antonio-floresta.ts");
const { getWorkspaceSections, LayerPanel } = load("src/components/LayerPanel.tsx");
const { defaultLayerIds, configuredVisibility } = load("src/projects/layerVisibility.ts");
const { resolveMacroPopup, macroPopup } = load("src/projects/macroPopups.ts");
const { readCuratedPopup } = load("src/cesium/curatedPopup.ts");
const sections = getWorkspaceSections(project.layers, project.panel.sectionOrder, project.panel.sectionTitles);
const vectors = project.layers.filter(layer => layer.source.format === "geojson");
assert.equal(vectors.length, 19);
assert.equal(new Set(project.layers.map(layer => layer.id)).size, 25);
assert.equal(new Set(vectors.map(layer => layer.source.url)).size, 19);
for (const mobile of [false, true]) assert.deepEqual(plain(defaultLayerIds(project.layers, mobile)), ["basemap", "car-area-imovel"]);
for (const layer of vectors) {
  assert.equal(layer.defaultVisible, layer.id === "car-area-imovel");
  assert.equal(layer.opacityControl, true);
  assert.equal(layer.source.autoZoom, false);
  assert.match(layer.source.url, /^https:\/\/pub-9630868323ee4961835f32e858d3c638\.r2\.dev\/raster\/vetores\/[^/]+\.geojson$/);
  assert.equal(layer.source.ignoreAltitude, undefined);
  assert.equal(layer.source.uniqueFeatureIds, undefined);
  assert.ok(resolveMacroPopup(layer).source.popup.fields.length);
}
assert.deepEqual(plain(sections.find(section => section.id === "vector").layers.map(layer => layer.id)), ["curvas_1m", "curvas_2m"]);
const carSection = sections.find(section => section.id === "car");
assert.equal(carSection.title, "Cadastro Ambiental Rural (CAR)");
assert.deepEqual(plain(carSection.layers.map(layer => layer.id)), ["car-area-imovel", "car-reserva-legal"]);
assert.ok(sections.filter(section => section.id !== "car").every(section => section.layers.every(layer => !layer.id.startsWith("car-"))));
assert.match(carSection.layers[0].source.popup.notice, /não constitui perímetro certificado/);
assert.match(carSection.layers[1].source.popup.notice, /não comprova regularidade/);
const macro = sections.find(section => section.id === "macro").layers;
assert.deepEqual(plain(macro.map(layer => layer.id)), [
  "dem_macro", "macro-limite_microbacia_ana", "macro-curvas_8m", "macro-drenagem_ana", "macro-simu_drenagem", "macro-simu_microbacias",
  "macro-bioma_caatinga", "macro-clima_ibge", "macro-geologia_ibge", "macro-geomorfologia_ibge", "macro-pedologia_ibge", "macro-vegetacao_ibge",
  "macro-areas_urbanizadas", "macro-info_municipio", "macro-ucfed", "macro-ucfed_2",
]);
const headings = macro.filter((layer, index) => !index || layer.subsection !== macro[index - 1].subsection).map(layer => layer.subsection);
assert.deepEqual(plain(headings), ["Relevo e hidrologia", "Caracterização física", "Contexto territorial"]);
assert.equal(project.layers.filter(layer => layer.id === "dem_macro").length, 1);
assert.deepEqual(plain(project.initialCamera), { longitude: -39.5280195, latitude: -7.1327102, height: 1375.1, heading: 9.30, pitch: -71.67, roll: 0.00 });
assert.equal(project.developmentTools.cameraCapture, false);
const visible = configuredVisibility(project.layers, ["basemap", "curvas_1m", "macro-simu_drenagem", "basemap-google"]);
assert.deepEqual([...visible], ["curvas_1m", "macro-simu_drenagem", "basemap-google"]);
const contour = readCuratedPopup({ ELEVATION: "461 m" }, macroPopup("elevation-contours"));
assert.equal(contour.fields[0].value, "461 m");
assert.equal(readCuratedPopup({ ELEVATION: null }, macroPopup("elevation-contours")).fields.length, 0);
const basin = readCuratedPopup({ STREAM_ID: 3, ENCLOSED_AREA: "60.782 ha", PERIMETER: "4.884 km" }, macroPopup("simulated-basins"));
assert.equal(basin.fields.find(field => field.label === "Área").value, "60,78 ha");
assert.equal(basin.fields.find(field => field.label === "Perímetro").value, "4,884 km");
const simulation = macroPopup("simulated-drainage-model");
assert.match(simulation.notice, /não confirma/);
assert.ok(!simulation.title.includes("ANADEM"));
assert.equal(readCuratedPopup({ DRAIN_AREA: "4.462 ha" }, simulation).fields[0].value, "4,4620 ha");
const municipality = readCuratedPopup({ BaseRurU_2: "Crato", BaseRurU_4: "Juazeiro do Norte/CE", Perc_Urb_U: "85.5500160632" }, macroPopup("municipality-urban-unit"));
assert.equal(municipality.fields.find(field => field.label === "Município").value, "Crato");
assert.equal(municipality.fields.find(field => field.label === "Percentual urbano da unidade").section, "Unidade urbana associada na fonte");
const conservation = readCuratedPopup({ NomeUC: "FLORESTA NACIONAL DO ARARIPE-APODI", EsferaAdm: "Federal", AreaHaAlb: "38920.0618621907", Cnuc: "0000.00.0115" }, macroPopup("conservation-unit"));
assert.equal(conservation.title, "FLORESTA NACIONAL DO ARARIPE-APODI");
assert.equal(conservation.fields.find(field => field.label === "Código CNUC").value, "0000.00.0115");
assert.equal(conservation.fields.find(field => field.label === "Área informada na fonte").value, "38.920,06 ha");
const React = require("react");
const { renderToStaticMarkup } = require("react-dom/server");
const markup = renderToStaticMarkup(React.createElement(LayerPanel, {
  project: { ...project, panel: { ...project.panel, expandedSections: ["basemap", "raster", "vector", "car", "macro"] } },
  statuses: {}, visible: new Set(["basemap"]), rasterOpacities: {},
  onToggle() {}, onOpacityChange() {}, onClose() {},
}));
assert.equal((markup.match(/type="checkbox"/g) ?? []).length, 25);
assert.equal((markup.match(/checked=""/g) ?? []).length, 1);
assert.equal((markup.match(/layer-subsection/g) ?? []).length, 3);
for (const heading of headings) assert.ok(markup.includes(heading));
console.log("Antonio Floresta passed: 19 GeoJSONs, dedicated CAR section, continuous Macro groups, defaults, preserved Home, exclusive basemaps and curated popups.");

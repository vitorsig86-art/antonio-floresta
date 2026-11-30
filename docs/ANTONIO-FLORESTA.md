# Antonio Floresta WebGIS — configuração e validação

Data: 30/11/2026. Projeto: Antonio Floresta. Município: Crato — Ceará, Brasil.
Identificador: `antonio-floresta`. Identidade visual: Cardeal Map.

Origem: `C:\Users\Usuario\Desktop\projetos\motores\cardeal-map-template`.
Destino: `C:\Users\Usuario\Desktop\projetos\webgis\antonio-floresta-webgis`.
Base: HEAD `f28a2b00925a991a94f2c6fbb8c791d4bbab5a79` mais o estado local do template,
incluindo alterações preexistentes. O template original foi preservado.

O `scripts/new-project.ps1` oficial foi executado em memória somente até antes
do bloco Git, pois o pedido proíbe commits. A referência da origem foi lida com
`safe.directory` limitado ao comando, sem configuração Git persistente.
Cópia, exclusão de segredos/artefatos, renomeação do pacote, registro do projeto
e verificação SHA-256 das skills seguem o inicializador. Não há Git próprio,
commit, remoto, push ou deploy nesta etapa. Nenhum `.env.local` foi copiado.

## Configuração ativa

Os mapas base Bing Aerial com rótulos e Google Satellite com rótulos e as quatro
pirâmides TMS e os 19 vetores GeoJSON estão registrados. Somente Bing inicia ligado. Ambos os mapas
base usam `exclusiveGroup: "mapa-base"`, como no Antonio WebGIS: ativar um
desativa o outro sem alterar a câmera nem o estado das demais camadas.
O seletor, as ferramentas, os créditos, as fontes, a navegação e o tema existentes
foram preservados. O hook mantém os providers carregados e troca sua visibilidade.
Sem token ion configurado, aplica-se o fallback existente OpenStreetMap e
elipsoide WGS84. O satélite e o World Terrain exigem token próprio do projeto
em `.env.local`, conforme `.env.example`; não há credencial fictícia.

A Home definitiva fornecida pelo usuário está em `initialCamera`, usada tanto
na abertura (`applyProjectCamera`) quanto no botão Home (`flyToCamera`):

```typescript
initialCamera: {
  longitude: -39.5280195,
  latitude: -7.1327102,
  height: 1375.1,
  heading: 9.30,
  pitch: -71.67,
  roll: 0.00,
},
```

Valores preservados, sem arredondamento; a conversão existente usa graus para
radianos e altura em metros sobre o elipsoide. Não foram definidos bounds nem
modificadas restrições de navegação. Não há cenas adicionais nem modelo 3D.
`cameraCapture`, `modelAlignment` e `cropAuthoring` estão desligados. A flag
existente remove o painel de captura e o listener provisório no dev; os
componentes compartilhados e o sistema permanente de cenas foram preservados.

Google: asset ion `3830183`, verificado pela ferramenta `get_asset` como
`IMAGERY`, nome "Google Maps 2D Satellite with Labels", estado `COMPLETE`.
A implementação foi portada do Antonio WebGIS: `assetId?` no tipo
`ion-world-imagery` e `IonImageryProvider.fromAssetId` no loader existente.
Sem `assetId`, permanece `createWorldImageryAsync` com Bing e rótulos.
Não há Google Maps API direta, endpoint não oficial, loader novo ou token no
código. Usa o `Ion.defaultAccessToken` já configurado pelo viewer a partir do
ambiente do próprio projeto; os créditos retornados pelo provider permanecem
na atribuição nativa do Cesium. O fallback OpenStreetMap existente foi mantido.

## Validação da Home e Google — 30/11/2026

- `npm.cmd run typecheck`, `npm.cmd run check` e `npm.cmd run build`: aprovados.
  O build foi executado fora do sandbox devido à restrição conhecida do esbuild.
- Teste de regressão em `check-projects.cjs`: asset imagery explícito chama o
  provider ion correto sem solicitar Bing; falha de acesso mantém o fallback.
  Dados sintéticos, sem credenciais nem rede nesse teste.
- Conferência específica da configuração real: Home exata, mesma posição e
  orientação na abertura e no retorno Home; captura desativada; Bing como único
  padrão em desktop/mobile; alternância exclusiva preserva overlays ligados.
- As quatro definições raster foram comparadas com o snapshot anterior e estão
  idênticas, incluindo fontes, bounds, zooms, opacidade e estados iniciais.
  Painel, bounds do projeto e infraestrutura de vetores também preservados.
- Leitura do endpoint oficial ion com o token preexistente do próprio projeto:
  HTTP 200, `type: IMAGERY`, `externalType: GOOGLE_2D_MAPS`, atribuições presentes.
  Nenhuma credencial foi exposta, copiada ou alterada.
- Validação visual WebGL de Bing/Google, rótulos/créditos e troca em desktop/mobile
  permanece pendente. O navegador conectado para automação não está disponível;
  o acesso ao endpoint e os checks não comprovam renderização visual.

## Cadastro Ambiental Rural — integração de 30/11/2026

Seção exclusiva `car`, intitulada **Cadastro Ambiental Rural (CAR)**, entre
Vetores Micro e Análise Macro. O registro do novo ID foi acrescentado aos tipos
e à lista/título de seções do `LayerPanel` existente, sem novo componente,
loader ou alteração do motor de popups. O diálogo Sobre os dados também usa
essa mesma lista. A seção vazia continua oculta nos cenários sem CAR.

Configuração em `src/projects/antonioFlorestaCar.ts`, na ordem:

1. Área do Imóvel — CAR: `raster/vetores/area_imovel_car.geojson`.
   Contorno magenta de 3 px, preenchimento de baixa opacidade (3%).
2. Reserva Legal — CAR: `raster/vetores/reserva_legal_car.geojson`.
   Verde-escuro, preenchimento semitransparente (30%), contorno de 2 px.

Ambas desligadas, `autoZoom: false` e `opacityControl: true`. Não aparecem em
Vetores Micro ou Análise Macro. As duas feições de cada arquivo foram preservadas,
inclusive as geometrias coincidentes: a Reserva Legal tem temas distintos
"Reserva Legal Proposta" e "Área de Reserva Legal Total". Não somar as áreas
dessas feições sobrepostas como se fossem porções independentes do imóvel.

Os dois arquivos retornaram HTTP 200 e CORS `*`, declaram CRS84 e contêm
Polygon 2D, sem coordenadas fora dos limites geográficos inspecionados.
A Área do Imóvel tem somente `KML_STYLE: area1`: não há recibo ou área declarada
nesse arquivo. A Reserva Legal tem `recibo`, `area`, `tema` e `tipo`.
O campo `area` contém texto numérico `0.418300...`, sem unidade explícita.
Ele é exibido como informado, sem acrescentar hectares por suposição.

Para exibir hectares sem alterar atributos ou o motor de popups, as notas dos
popups registram a estimativa geométrica do arquivo conferido em 30/11/2026:
1,9123 ha por feição do imóvel e 0,4186 ha por feição da Reserva Legal.
Calculadas com `measurementUtils.geographicArea`, já existente, usando longitude/
latitude WGS84, anel exterior menos furos e divisão de m² por 10.000.
São metadados do snapshot, não cálculo dinâmico no popup; devem ser reconferidos
se os arquivos remotos mudarem. Não são área certificada ou superfície do relevo.
O popup do imóvel avisa que não constitui perímetro certificado pelo SIGEF;
o da Reserva Legal avisa que sua declaração não comprova regularidade ambiental.
Os atributos originais, nomes de tema e recibo são preservados.

Validação: typecheck/check/build e check específico do projeto aprovados.
Renderização estática: 25 switches, somente Bing marcado, duas camadas
exclusivamente em CAR e três grupos Macro intactos. Carregamento com Cesium
GeoJsonDataSource e loader reais confirmou duas feições por arquivo, atributos
intactos, popups, estimativas de área e execução das funções de visibilidade/
opacidade sem erro. Picking e renderização visual em desktop/mobile permanecem
pendentes. As 23 camadas anteriores e a Home foram comparadas ao estado anterior.

Fontes preservadas, sem transformação ou escrita no R2:

- `area_imovel_car.geojson`: 1.503 bytes, SHA-256
  `0ed7e9dfcb88d81550daf89a84c4906ca2a2c1f58b0aa6c4cb0a9ef5da639267`.
- `reserva_legal_car.geojson`: 1.089 bytes, SHA-256
  `62281fee1421ec7191d5741e6ddb58fa5e1f2c33b5e90ac8aa5b280ee22119bb`.

## Vetores Micro e Análise Macro — integração de 30/11/2026

Os 17 arquivos foram lidos em `raster/vetores/` no mesmo endpoint público R2
dos rasters. HTTP 200 e CORS `*` para a origem local em todos. Foram inspecionadas
3.928 feições, 7.604.032 bytes ao todo. Todos declaram CRS84 (longitude/latitude);
nenhuma coordenada inspecionada excede os limites geográficos, e não há IDs de
feição explícitos duplicados. Datas de aquisição e referência vertical das
cotas não foram fornecidas. Nenhum arquivo publicado foi alterado.

Configuração: `src/projects/antonioFlorestaVectors.ts`, importada pelo projeto.
Todos iniciam desligados, com `autoZoom: false` e opacidade individual. Não há
perímetro inventado, CAR, modelo 3D ou alterações nos rasters/Home/mapas base.
As duas curvas Micro compartilham a exclusividade consolidada `curvas-micro`;
continuam duas camadas distintas. Nenhum popup abre automaticamente.

Ordem do painel, com arquivo e número de feições:

**Vetores Micro**

1. Curvas de Nível — 1 m: `curvas_1m.geojson`, 28 linhas.
2. Curvas de Nível — 2 m: `curvas_2m.geojson`, 13 linhas.

**Análise Macro — Relevo e hidrologia**

1. MDE Macro existente, sem duplicação, ordem 1.
2. Microbacias — ANA: `limite_microbacia_ana.geojson`, 3 polígonos.
3. Curvas de Nível — 8 m: `curvas_8m.geojson`, 393 linhas.
4. Drenagem — ANA: `drenagem_ana.geojson`, 18 linhas e 3 massas d’água poligonais.
5. Drenagem Simulada: `simu_drenagem.geojson`, 3.067 linhas.
6. Microbacias Simuladas: `simu_microbacias.geojson`, 138 polígonos.

**Análise Macro — Caracterização física**

1. Bioma Caatinga: `bioma_caatinga.geojson`, 1 polígono.
2. Clima — IBGE: `clima_ibge.geojson`, 2 polígonos.
3. Geologia — IBGE: `geologia_ibge.geojson`, 1 polígono.
4. Geomorfologia — IBGE: `geomorfologia_ibge.geojson`, 1 polígono.
5. Pedologia — IBGE: `pedologia_ibge.geojson`, 1 polígono.
6. Vegetação — IBGE: `vegetacao_ibge.geojson`, 1 polígono.

**Análise Macro — Contexto territorial**

1. Áreas Urbanizadas: `areas_urbanizadas.geojson`, 255 polígonos.
2. Informações Municipais: `info_municipio.geojson`, 1 polígono.
3. APA da Chapada do Araripe — Federal: `ucfed.geojson`, 1 polígono.
4. Floresta Nacional do Araripe-Apodi — Federal: `ucfed_2.geojson`, 1 polígono.

Identificação das UCs sustentada por `NomeUC`, `EsferaAdm: Federal`, `SiglaCateg`
APA/FLONA e CNUC `0000.00.0008` / `0000.00.0115`. Os conjuntos permanecem separados;
as áreas exibidas são os valores de `AreaHaAlb`, não áreas recalculadas ou do imóvel.

Estilos e popups:

- Curvas: traço preto consolidado, 1 px nas Micro e 0,65 px no Macro. O atributo
  real `ELEVATION` contém textos como `461 m`; preset `elevation-contours` usa o
  formatador curado já existente para mostrar metros uma única vez.
- ANA: azul escuro, polígonos de massas d’água semitransparentes. O novo preset
  `ana-hydrography-mixed` mantém nome, tipo, campos hidrográficos e versões reais.
  Microbacias usam o preset consolidado `ana-basin` e limites roxos visíveis.
- Simulação: estilo Strahler existente em tons de ciano/azul, distinto do ANA;
  ordens observadas 1–6 (a ordem 6 recebe o fallback consolidado do estilo).
  Preset `simulated-drainage-model` exibe STREAM_ID, STRAHLER e DRAIN_AREA,
  com aviso de que a rede potencial não confirma cursos d’água observados ou
  oficialmente cadastrados. Não é atribuída ao ANADEM, pois o modelo de origem
  não foi informado. Microbacias simuladas usam `simulated-basins` e uma cor
  distinta por STREAM_ID (138 IDs únicos, de 1 a 138, conferidos no R2).
  A classificação existente aplica a mesma cor ao contorno e preenchimento,
  com opacidade inicial de 25%; as cores são estáveis por ID, sem alterar os dados.
- Clima, geologia, geomorfologia, solos e vegetação reutilizam os presets técnicos
  existentes, sem modificar seus campos, rótulos ou unidades. Classificações de
  estilo usam somente valores observados: umidade semi-úmido/semi-árido, unidade
  Santana, Chapada do Araripe, PVe — Argissolo Vermelho Eutrófico e código STNt.
  Arquivos com uma única classe não receberam classes artificiais.
- Caatinga tem verde oliva, distinto da vegetação verde. `biome` mostra Bioma e
  CD_Bioma. Áreas urbanizadas distinguem os três valores reais de `Tipo` e usam
  `urban-areas`. UCs têm verdes distintos, contornos e preenchimentos transparentes,
  com preset `conservation-unit` e nomes/atos/categoria/área/perímetro da fonte.
- `info_municipio` informa município Crato (`BaseRurU_2`) e unidade urbana
  Juazeiro do Norte/CE (`BaseRurU_4`); as populações e percentuais são agregados
  diferentes. `municipality-urban-unit` os apresenta em seções distintas.
  `areas_urbanizadas` também contém associação municipal a Juazeiro do Norte.
  Esses vínculos são preservados como fornecidos e exigem conferência do produtor
  se a intenção era uma associação exclusiva a Crato. Não foi inventada data censitária.

Os novos presets são adições em `macroPopups.ts` e `MacroPopupPreset`. O motor
universal, componentes, loaders e presets antigos permanecem preservados.
A apresentação é curada, sem listagem automática de campos brutos. Nenhuma
geometria foi simplificada, recortada, reprojetada ou teve Z removido.
O `clampToGround` existente muda apenas a visualização; não transforma datum.

`panelOrder` mantém os grupos contínuos nas faixas 1–99, 100–199 e 200–299.
O título do segundo grupo agora é Caracterização física, pois inclui o bioma.
A ordem de desenho usa a prioridade dos estilos: polígonos antes de linhas;
isso não altera a ordem do painel nem os contadores automáticos.

Validação executada:

- `npm.cmd run typecheck`, `npm.cmd run check` e `npm.cmd run build`: aprovados.
- `node scripts/check-antonio-floresta.cjs`: aprovado, sem rede; verifica os 17
  arquivos, 23 IDs únicos, estados iniciais, Home, mapas base, ordem/grupos,
  unidades e semântica dos popups. Renderização estática: 23 switches, somente
  Bing marcado, exatamente três cabeçalhos Macro.
- Carregamento das cópias completas por `GeoJsonDataSource` real do Cesium 1.147.0
  e pelo `loadLayer` existente: 3.928 feições preservadas, atributos comparados
  integralmente e popups não vazios em todas; visibilidade/opacidade executadas
  sem erro. Conferidos 49.572 vértices de linhas, com posição e Z preservados
  dentro da tolerância numérica da conversão interna para coordenadas cartesianas.
- Os quatro rasters e os dois mapas base, Home, flags de desenvolvimento e
  limites de navegação foram comparados com o snapshot anterior da tarefa.
- A renderização WebGL, picking e interação em navegador desktop/mobile continuam
  pendentes; os checks em Node e HTML estático não comprovam esses comportamentos.
  Não houve alegação de validação visual.

## Pirâmides configuradas

`src/projects/antonio-floresta.ts` registra as quatro fontes reais em
`project.layers`. Bucket: `antoniofloresta`. Endpoint público:
`https://pub-9630868323ee4961835f32e858d3c638.r2.dev` (sem bucket no caminho).
Todas usam `{z}/{x}/{reverseY}.png`, com o loader TMS existente:

- `raster/dem`: Modelo Digital do Terreno, Rasters, ordem 1, níveis 8–17.
- `raster/decli`: Mapa da Declividade — IBGE, Rasters, ordem 2, níveis 8–17.
  O diretório publicado é `decli`, substituindo o planejamento `decli_ibge`.
- `raster/aspect`: Mapa da Orientação das Vertentes, Rasters, ordem 3, níveis 8–17.
- `raster/dem_macro`: Modelo Digital de Elevação — Macro, exclusivamente Análise
  Macro → Relevo e hidrologia, ordem 1, níveis 5–14. Não duplicado em Rasters.

Todas iniciam desligadas, com controles individuais de visibilidade e opacidade.
Não há exclusividade entre elas. As representações gráficas são as dos PNGs;
`legendMode: "embedded"` mantém a representação nos tiles sem gerar escalas,
classes ou cartões de legenda adicionais. Não houve edição de imagem, geração
de tiles, reprojeção de pixels ou alteração do R2.

Origem dos metadados: pedido "FASE 1 — RASTERS E MDE MACRO", de 30/11/2026,
com valores extraídos pelo usuário dos quatro XMLs. Os XMLs originais não foram
solicitados novamente nem inspecionados nesta etapa. CRS EPSG:900913/3857,
perfil global-mercator, origem inferior esquerda TMS, PNG 256×256.
Datas de aquisição, precisão, resolução no terreno e datum vertical não informados.
São mapas de cores drapeados; o MDT/MDE não substitui a superfície de terreno
nem passa a ser fonte das cotas das medições.

Conversão dos bounds: `deriveLayer` de `scripts/raster-from-xml.cjs`, executado
em memória sobre XML reconstituído somente dos metadados fornecidos, com seu
arredondamento externo padrão. Nenhum conversor novo foi adicionado ao projeto.

- Locais, EPSG:3857: `[-4539747.9839131, -939258.2035682, -4383204.9499851, -782715.1696402]`.
- Locais, W/S/E/N em graus: `[-40.78125, -8.4071682, -39.3749999, -7.0136679]`.
- Macro, EPSG:3857: `[-5009377.0856973, -1252344.2714243, -3757032.8142729, 0]`.
- Macro, W/S/E/N em graus: `[-45, -11.1784019, -33.7499999, 0]`.

Conferência inversa com `WebMercatorProjection` do Cesium 1.147.0: diferença
inferior a 2 cm por coordenada, decorrente do arredondamento externo dos bounds,
sem implicar precisão dos dados. As extensões são de tiles completos, não do
contorno da propriedade; não foram usadas em bounds do projeto nem na Home.
Ativar camadas não dispara enquadramento ou voo de câmera.

## Vetores e organização Macro

As curvas Micro e os 15 GeoJSONs Macro foram integrados conforme a seção acima.
As duas camadas CAR estão em seção exclusiva, conforme a integração acima.
Dados mestres devem ser preservados; nenhum preparador foi aplicado nesta fase.

Análise Macro: preencher em três grupos contínuos, usando `group: "macro"`,
`subsection` e `panelOrder` do painel existente. Faixas reservadas em `macroGroups`:

1. Relevo e hidrologia: ordens 1–99, MDE Macro sempre primeiro; hidrografia pendente.
2. Caracterização física: ordens 100–199; bioma, geologia, geomorfologia,
   pedologia, vegetação e clima.
3. Contexto territorial: ordens 200–299; municípios e demais dados territoriais,
   sempre por último.

O painel mostra os três cabeçalhos, cada um uma única vez, pois todos têm camadas
reais. Os 15 vetores Macro usam `macroPopup`; nenhum loader ou componente foi modificado.

## Validação anterior — Fase 1 dos rasters

- `npm.cmd run typecheck`: aprovado.
- `npm.cmd run check`: aprovado; inclui lifecycle/opacidade, câmera/navegação,
  medições e regressões sintéticas da interface desktop/mobile.
- `npm.cmd run build`: aprovado, executado fora do sandbox devido à restrição
  de leitura de diretórios do esbuild conhecida na inicialização.
- `node scripts/sync-skills.cjs --check`: aprovado, 15 skills / 26 arquivos.
- Conferência específica em memória sobre a configuração real: três rasters na
  ordem solicitada, um MDE exclusivamente Macro, cinco IDs únicos com o mapa
  base, todos os overlays desligados, níveis, URLs, dimensões e bounds corretos.
  Câmera, mapa base e captura comparados com os valores anteriores/herdados.
- Renderização estática do `LayerPanel` real: cinco switches, somente o mapa
  base marcado; um cabeçalho Macro e nenhum dos grupos vazios. Com os rasters
  ativados no cenário de teste, quatro sliders com valores independentes.
- Leitura HTTP de amostras centrais sugeridas pelo gerador: `8/99/122.png` em
  dem, decli e aspect; `5/12/15.png` em dem_macro. Todas retornaram HTTP 200,
  `Content-Type: image/png`, PNG 256×256 e `Access-Control-Allow-Origin: *`
  para `Origin: http://127.0.0.1:5173`. O sandbox retornou EACCES; as mesmas
  leituras foram concluídas fora dele. Nenhuma escrita no R2.
- Essas amostras não comprovam cobertura de toda a pirâmide ou alinhamento.
  Validação visual WebGL no navegador desktop/mobile, simbologia, alinhamento,
  níveis superiores e interação real de visibilidade/opacidade permanecem
  pendentes; os checks e a renderização estática não são evidência visual.

## Versão herdada e pendências

O pacote e lockfile herdados usam Cesium 1.147.0 (`package.json`: `^1.147.0`).
O AGENTS.md e parte da documentação ainda descrevem 1.146.0. Essa divergência
já existe na origem; nenhuma dependência ou implementação Cesium foi alterada.
Os checks de lifecycle passaram na versão instalada; a conferência WebGL dos
guards com as fontes reais permanece pendente.

Pendentes: validação visual dos provedores e camadas, conferência dos vínculos
municipais da fonte se necessário, eventual perímetro certificado ainda não fornecido,
datas/precisão/referência vertical dos dados e limite de navegação se vier a ser definido.
A Home está configurada e o token atual acessa o asset Google. Modelo 3D fora do escopo.
Não antecipar outras integrações. Sem commit, push ou deploy.

## Rastreabilidade das fontes desta integração

SHA-256 dos bytes públicos lidos em 30/11/2026, sem transformação.
Base de todos os caminhos: `raster/vetores/` no endpoint R2 informado.

- `areas_urbanizadas.geojson`: 255 feições, 171031 bytes; SHA-256 `133cc293420c7590ba3fb9bd93b9c969bce28fbaa9dbcc2a2e37adae79124444`.
- `bioma_caatinga.geojson`: 1 feição, 2270644 bytes; SHA-256 `3556dfee637f6654fa94957eb9bb27c27e6b5846f73ea62d38ed416f6c1e56f0`.
- `clima_ibge.geojson`: 2 feições, 8073 bytes; SHA-256 `2e5dae6c66e7992e347c2bdcf1a010d3a7cf84418295c9798b1af9c39dee90ad`.
- `curvas_1m.geojson`: 28 feições, 12528 bytes; SHA-256 `17a9f62d6132d5986a886aed26463bceda4ea04317fc370525d23c94a1906662`.
- `curvas_2m.geojson`: 13 feições, 6263 bytes; SHA-256 `5058f2cf5d36bd9e9ab74d633dc47947188b6be86c3b9180f2a7fd0157f797b1`.
- `curvas_8m.geojson`: 393 feições, 1295966 bytes; SHA-256 `d93dfbd3a289b6ebfd808123ca1a670e2f3b995e8f843ba0ac781b38841a3942`.
- `drenagem_ana.geojson`: 21 feições, 42725 bytes; SHA-256 `8fceb14a1e73c245a544cc04c38a9e5148df63ab38960f9823d929d70bbfff5f`.
- `geologia_ibge.geojson`: 1 feição, 24066 bytes; SHA-256 `869ce326b479489fcfa36b1596ca69c17b72a23445a3c7a6ed149523829354cb`.
- `geomorfologia_ibge.geojson`: 1 feição, 132043 bytes; SHA-256 `18f751f9e4677bbdb96e80cda09078c39bb282cea79cdfdea03b8f8c59a80c3d`.
- `info_municipio.geojson`: 1 feição, 9144 bytes; SHA-256 `32503ffd10204a803a21a0131a41bce9efdc9de90b67ccc8c842213f0842ffcd`.
- `limite_microbacia_ana.geojson`: 3 feições, 13200 bytes; SHA-256 `2a8483c024ca216233691f25a3a77c1a1beeba4fd1faa195df18f507f409ba75`.
- `pedologia_ibge.geojson`: 1 feição, 12224 bytes; SHA-256 `f271847bb414aa0f43859a29f3d75cc13399fa5ce3a0cf325a3ee521f7911010`.
- `simu_drenagem.geojson`: 3067 feições, 1748700 bytes; SHA-256 `7a4bf2d4ace5a233466eedb0038e41b59bb08a691fb159cf4689e7c304ac076d`.
- `simu_microbacias.geojson`: 138 feições, 1233433 bytes; SHA-256 `e22f8a6e1fde96d3129c4651d5341107b97244a76560ed8b9fab5c4142a6daf1`.
- `ucfed.geojson`: 1 feição, 563196 bytes; SHA-256 `1ebf9d9d9b3e12957f208883c01cd4baa9ad2639138ce761ccb06b0ff2b4e47f`.
- `ucfed_2.geojson`: 1 feição, 5868 bytes; SHA-256 `1562c94274f290bb90ea27356fbd314eaad60fabc7986b77439263d528287c5b`.
- `vegetacao_ibge.geojson`: 1 feição, 54928 bytes; SHA-256 `c27f03ceede7c49896a1e6be0faafd8bad252264973e4419571f31bc45ac234d`.

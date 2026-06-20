# 📖 Documentação do Desenvolvedor - Weather App

Esta documentação detalha a arquitetura, estrutura de arquivos, fluxo de dados e decisões de design técnico tomadas durante o desenvolvimento e migração deste aplicativo de previsão do tempo.

---

## 📂 Estrutura de Pastas

A estrutura básica do diretório segue o padrão do ecossistema React/Vite:

```text
weatherApp-master/
├── public/                 # Arquivos públicos (ex: imagens, screenshots)
│   └── app.png             # Pré-visualização do app
├── src/
│   ├── assets/             # Ícones SVG e recursos estáticos
│   ├── components/         # Componentes React reutilizáveis
│   │   ├── cards/          # Cards de exibição clima (Atual, Diário, Horário, Detalhes)
│   │   ├── dropdowns/      # Seletores de cidades e tipo de mapa
│   │   ├── skeletons/      # Suspense skeletons (Carregamento visual)
│   │   ├── ui/             # Componentes primitivos (ex: Slider, Select da Radix UI)
│   │   ├── LightDarkToggle.tsx
│   │   ├── Map.tsx         # Componente do mapa interativo Leaflet
│   │   ├── MapLegend.tsx   # Legenda de cores para o mapa climático
│   │   ├── MobileHeader.tsx
│   │   ├── SidePanel.tsx   # Painel lateral para qualidade do ar (AQI)
│   │   └── WeatherIcon.tsx # Tradutor e renderizador de ícones climáticos
│   ├── lib/
│   │   └── utils.ts        # Utilitários de classes CSS (clsx + tailwind-merge)
│   ├── schemas/            # Schemas de validação Zod (Contratos de API)
│   │   ├── airPollutionSchema.ts
│   │   ├── geocodeSchema.ts
│   │   └── weatherSchema.ts
│   ├── App.tsx             # Componente root / Coordenador de estado global
│   ├── api.ts              # Requisições HTTP e tradutor de dados Open-Meteo
│   ├── main.tsx            # Ponto de entrada do React
│   └── types.ts            # Definições globais de tipos do TypeScript
├── .env.example            # Modelo de configuração de variáveis
├── .gitignore              # Proteção de arquivos confidenciais (.env, node_modules)
├── package.json            # Scripts e dependências npm
├── tsconfig.json           # Configurações gerais do TypeScript compiler
└── vite.config.ts          # Configurações do Vite compiler
```

---

## 🔄 Fluxo de Dados e Arquitetura

O aplicativo utiliza uma arquitetura baseada em **Estado Declarativo** e **Cache Gerenciado por Query**:

```mermaid
graph TD
    A[Usuário Interage com Dropdown ou Mapa] -->|Atualiza Coordenadas/Local| B(App.tsx)
    B -->|React State| C{TanStack Query}
    C -->|Aciona QueryFn| D[api.ts]
    D -->|Requisição HTTP| E[APIs Open-Meteo]
    E -->|Resposta JSON bruto| F[Camada de Mapeamento/Tradução em api.ts]
    F -->|Dados Traduzidos| G[Zod Schemas]
    G -->|Dados Validados & Tipados| H[Componentes React]
    H -->|Renderização Visual| I[Tela]
```

1. **Gatilho de Mudança**: O usuário seleciona uma cidade no dropdown ou clica em qualquer coordenada no mapa interativo.
2. **Atualização de Estado**: As novas coordenadas (`Coords: { lat, lon }`) são atualizadas no componente pai [App.tsx](file:///Users/casseb/Develop/dev/projects/weatherApp-master/src/App.tsx).
3. **TanStack Query (React Query)**: Detecta a mudança na chave de consulta (ex: `["weather", coords]`) e aciona a função de busca correspondente definida em [api.ts](file:///Users/casseb/Develop/dev/projects/weatherApp-master/src/api.ts).
4. **Transformação e Zod Parsing**: A API busca os dados das URLs abertas da **Open-Meteo**, converte/ajusta os campos incompatíveis para a assinatura anterior da OpenWeather e valida os dados contra os schemas declarados na pasta `schemas/`.
5. **Renderização de Suspense**: O app renderiza componentes do tipo `Skeleton` enquanto as requisições estão em andamento. Quando as Queries são resolvidas com sucesso, os componentes renderizam os dados finais tipados.

---

## ⚡ Camada de Adaptação de APIs (Open-Meteo ➡️ OpenWeather)

Para evitar reescrever todos os componentes visuais do projeto, implementamos uma camada de tradução robusta em [api.ts](file:///Users/casseb/Develop/dev/projects/weatherApp-master/src/api.ts). Esta camada traduz a estrutura de dados da Open-Meteo para os modelos da OpenWeather exigidos pelos esquemas de validação do Zod.

### 1. Tradução de Condição Climática (WMO Codes)
A Open-Meteo utiliza códigos meteorológicos padrão WMO (World Meteorological Organization), enquanto a OpenWeather possui um conjunto próprio de IDs e ícones (com sufixo `d` para dia e `n` para noite).
A função helper `mapWmoToOpenWeather` traduz estes status:
- Converte os WMOs em IDs equivalentes da OpenWeather (ex: WMO `0` ➡️ ID `800` "Clear").
- Gera a string de ícone adequada anexando `d` ou `n` com base na propriedade `is_day` retornada em tempo real pela API.

### 2. Conversão da Previsão Diária e Horária
- **Horário**: A probabilidade de precipitação (`pop`) retornada pela Open-Meteo vem de `0 a 100`, enquanto o schema esperava uma escala de `0.0 a 1.0`. Dividimos esse campo por 100 durante a listagem.
- **Diário**: O OpenWeather exigia valores como temperaturas médias do dia, tarde e manhã (`day`, `eve`, `morn`), além de fases da lua (`moon_phase`). Como o Open-Meteo não traz esses dados diretamente por padrão, realizamos cálculos matemáticos locais (ex: média de `temp_max` e `temp_min` para obter a temperatura do dia) e mocks seguros para os campos lunares (que não são utilizados nos layouts visuais do front-end).

### 3. Estimativa de Poluentes ausentes (Nitrogênio Monóxido)
A API de Qualidade do Ar do OpenWeather exige o parâmetro `no` (Monóxido de Nitrogênio) no componente `components`. Como a Open-Meteo não reporta este poluente específico (apenas o dióxido de nitrogênio `no2`), calculamos o monóxido de nitrogênio de forma proporcional à concentração de dióxido de nitrogênio:
$$\text{NO} \approx 0.1 \times \text{NO}_2$$
Esta aproximação mantém os valores coerentes, mantém os marcadores do painel lateral funcionais e satisfaz o esquema `AirPollutionSchema`.

---

## 🗺️ Mapa e Map Types

O componente [Map.tsx](file:///Users/casseb/Develop/dev/projects/weatherApp-master/src/components/Map.tsx) foi adaptado para não depender de chaves comerciais e evitar erros visuais:
- **Base Map**: Utiliza o serviço gratuito **CartoDB Dark Matter**, que não requer cadastro, chaves ou cotas de acesso. É carregado diretamente através do componente `TileLayer` nativo do Leaflet.
- **Weather Overlay (Camada Climática)**: Carregada dinamicamente com base no `mapType` selecionado no menu superior. Para carregar o overlay colorido (nuvens, chuva, temperatura), é necessária a chave `VITE_API_KEY` definida no arquivo `.env`. Se a chave for inexistente, o overlay não será injetado no DOM, poupando a aplicação de exibir logs de erro HTTP 401 no navegador.

---

## 📈 Manutenção e Extensões Futuras

### Como adicionar um novo poluente ao painel?
1. Adicione a propriedade desejada no `components` dentro de `schemas/airPollutionSchema.ts`.
2. Inclua o respectivo parâmetro no parâmetro `hourly` da URL de busca em `src/api.ts` (ex: `&hourly=...,novo_poluente`).
3. Mapeie o valor no objeto retornado pelo `getAirPollution`.
4. Defina os limites de faixas de risco em `airQualityRanges` no componente [SidePanel.tsx](file:///Users/casseb/Develop/dev/projects/weatherApp-master/src/components/SidePanel.tsx).

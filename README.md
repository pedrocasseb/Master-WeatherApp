# 🌤️ Weather App - Open-Meteo

Uma aplicação moderna, responsiva e completa de previsão do tempo. Desenvolvida em React 19, Vite, Tailwind CSS v4, TypeScript e Leaflet, agora integrada de forma totalmente gratuita com as APIs da **Open-Meteo** (dados meteorológicos, qualidade do ar e geolocalização).

![Weather App Preview](public/app.png)

---

## ✨ Funcionalidades

* 🗺️ **Mapa Interativo (Leaflet + CartoDB)**: Visualize localizações no mapa com marcadores dinâmicos. Ao clicar em qualquer local do mapa, o app atualiza automaticamente as previsões climáticas correspondentes.
* 🌐 **Camadas Climáticas Opcionais (Map Type)**: Visualize sobreposições climáticas diretamente sobre o mapa, incluindo nuvens, precipitações, vento, pressão e temperatura (requer chave OpenWeather).
* 🕒 **Fuso Horário e Relógio Local em Tempo Real**: Exibe o relógio atualizado dinamicamente de acordo com o fuso horário exato da cidade selecionada (ex: Londres, Tóquio, São Paulo).
* 📊 **Previsão Hora a Hora (48 Horas)**: Linha do tempo horizontal com previsão de temperatura e ícones meteorológicos dinâmicos.
* 📅 **Previsão Diária (7 Dias)**: Resumo da semana com estimativas de temperaturas máximas, mínimas e médias.
* ℹ️ **Dados Climáticos Extras**: Indicadores detalhados de cobertura de nuvens, Índice UV (UVI), direção e velocidade do vento (com indicador de bússola dinâmico), pressão atmosférica, horários de nascer e pôr do sol.
* 🍃 **Painel de Qualidade do Ar (AQI)**: Painel lateral interativo que analisa a concentração de poluentes como PM2.5, PM10, CO, NO₂, O₃, SO₂ e NH₃, classificando o nível de saúde de acordo com a escala padrão.

---

## 🛠️ Tecnologias Utilizadas

O projeto utiliza as melhores e mais modernas ferramentas do ecossistema front-end:

* **React 19 & TypeScript**: Programação tipada de alta performance e componentização moderna.
* **Vite**: Bundler rápido para desenvolvimento e compilação ágil.
* **Tailwind CSS v4**: Estilização moderna baseada em utilitários de alta velocidade.
* **TanStack React Query v5**: Gerenciamento de estado assíncrono avançado com cache automático e invalidação inteligente.
* **Leaflet & React Leaflet**: Renderização de mapas baseada em componentes React.
* **Zod**: Validação estrita de contratos de APIs e mapeamento de tipos de forma robusta.

---

## 🔌 APIs Integradas (Open-Meteo)

O aplicativo foi migrado para utilizar os serviços de dados abertos da **Open-Meteo**, o que dispensa o uso de chaves de API pagas ou limites rígidos de requisição:

1. **Open-Meteo Forecast API**: Fornece os dados do clima atual, previsões de 48 horas e previsão semanal.
2. **Open-Meteo Geocoding API**: Utilizada para pesquisar coordenadas climáticas através de nomes de cidades.
3. **Open-Meteo Air Quality API**: Fornece os níveis detalhados de poluentes e o índice de qualidade do ar (AQI).

---

## 🚀 Como Executar o Projeto Localmente

Siga o passo a passo abaixo para rodar o projeto na sua máquina:

### 1. Clonar o repositório
```bash
git clone https://github.com/seu-usuario/seu-repositorio.git
cd seu-repositorio
```

### 2. Instalar as dependências
```bash
npm install
```

### 3. Configurar variáveis de ambiente (Opcional)
Se você deseja que a funcionalidade **Map Type** (sobreposições climáticas visuais no mapa) funcione, configure sua chave do OpenWeatherMap:
1. Copie o arquivo `.env.example` para `.env`:
   ```bash
   cp .env.example .env
   ```
2. Abra o arquivo `.env` e insira sua chave:
   ```env
   VITE_API_KEY=sua_chave_do_openweather_aqui
   ```
*Nota: Se você não configurar a chave, o mapa base e todas as previsões climáticas continuarão funcionando normalmente, apenas a sobreposição colorida de clima sobre o mapa não será renderizada.*

### 4. Rodar o servidor de desenvolvimento
```bash
npm run dev
```
Acesse o app pelo navegador no endereço indicado (geralmente `http://localhost:5173`).

### 5. Compilar para produção
```bash
npm run build
```

---

## 📄 Licença

Este projeto está sob a licença MIT. Sinta-se livre para usar, clonar e modificar!

# 🚗 Onde Parei — Estacionamento Inteligente

Aplicativo mobile desenvolvido em **React Native** com **(compatível com SDK 56 na web e testado também no Expo Go em SDK 58 no celular)** para auxiliar motoristas a registrarem a localização GPS exata de onde estacionaram seus veículos, acompanharem a distância de retorno em tempo real, visualizarem o ponto no **Google Maps** e programarem alertas locais antes do vencimento do tempo da vaga.

> **Trabalho Prático de Desenvolvimento Mobile**  
> **Aluno:** Heitor Correia Dos Santos — **Matrícula:** 01841124  
> **Professor:** Prof. Dionésio  

---

## 🔗 Links do Projeto

- **Executar no Expo Snack:** [Acesse o projeto no Expo Snack](https://snack.expo.dev/@heitossantosdev/onde-parei-app) 
- **Repositório GitHub:** [https://github.com/Heitorsantoscreate/onde-parei-app](https://github.com/Heitorsantoscreate/onde-parei-app)

---

## ✨ Funcionalidades Principais

- **Registro de Localização via GPS (`expo-location`):** Captura latitude e longitude atuais com tratamento de erros e feedback visual caso a permissão de localização seja negada.
- **Referência Rápida da Vaga:** Campo de descrição com atalhos rápidos (*Subsolo G1*, *Setor Azul*, *Zona Azul*, *Shopping*, *Portaria*) para facilitar a identificação visual.
- **Integração com Google Maps:** Pré-visualização interativa do mapa diretamente na tela e atalhos externos para abrir a localização exata ou traçar a rota a pé até o carro.
- **Alertas e Notificações de Tempo (`expo-notifications` & Web Notification API):**
  - Agendamento de lembretes (10s para teste rápido, 30 min e 1 hora).
  - Cronômetro regressivo ao vivo na tela, alerta sonoro (Web Audio API) e notificações nativas tanto no **Expo Go** (Android/iOS) quanto no navegador.
- **Cálculo de Distância de Retorno:** Utiliza a **Fórmula de Haversine** para calcular a distância em metros/quilômetros entre a posição atual do usuário e a vaga salva.
- **Histórico de Vagas:** Tela dedicada para listar registros anteriores, reativar uma vaga antiga como atual ou excluir itens.

---

## 🛠️ Tecnologias Utilizadas

- **React Native** & **Expo SDK 56**
- **JavaScript (ES6+)**
- **`expo-location`** — Acesso ao GPS do dispositivo em primeiro plano.
- **`expo-notifications`** — Agendamento e disparo de notificações locais.
- **`@expo/vector-icons` (Ionicons)** — Ícones vetoriais da interface.
- **Google Maps & Web Audio API** — Visualização de mapas, rotas e alerta sonoro na prévia Web.

---

## 📂 Estrutura do Projeto

```text
onde-parei-app/
├── App.js                        # Gerenciamento de navegação entre telas, canal de notificações e estado global
├── package.json                  # Dependências do projeto
├── README.md                     # Documentação do aplicativo
└── src/
    ├── components/
    │   ├── MapaPreviewCard.js    # Prévia do Google Maps e botões de abertura/rota a pé
    │   ├── StatusBanner.js       # Banner reutilizável para mensagens de sucesso, alerta e permissão negada
    │   └── VagaCard.js           # Cartão reutilizável com referência, data/hora, coordenadas e ações
    ├── screens/
    │   ├── VagaAtualScreen.js    # Tela 1: Captura de GPS, timer de notificação e cálculo de distância
    │   └── HistoricoScreen.js    # Tela 2: Listagem (FlatList) e gerenciamento das vagas salvas
    └── utils/
        ├── distancia.js          # Função pura de cálculo de distância em metros (Fórmula de Haversine)
        └── somAlerta.js          # Gerador de alerta sonoro via Web Audio API
```

---

## 🚀 Como Executar o Projeto

Você pode testar o aplicativo diretamente na nuvem pelo **Expo Snack** ou rodar localmente na sua máquina.

### Opção 1: Pelo Expo Snack (Recomendado — Sem Instalação)
1. Acesse o link do projeto no **Expo Snack** no navegador.
2. Para testar no computador, utilize a aba **Web** no painel direito.
3. Para testar no celular (recomendado para validar notificações nativas e GPS real), instale o aplicativo **Expo Go** (Android ou iOS), toque em **My Device** no Snack e escaneie o **QR Code**.

### Opção 2: Instalação Local (Computador)

#### Pré-requisitos
- [Node.js](https://nodejs.org/) (versão LTS recomendada)
- Aplicativo **Expo Go** instalado no smartphone (ou emulador Android/iOS configurado)

#### Passo a passo
1. **Clone o repositório:**
   ```bash
   git clone https://github.com/Heitorsantoscreate/onde-parei-app.git
   ```

2. **Acesse a pasta do projeto:**
   ```bash
   cd onde-parei-app
   ```

3. **Instale as dependências:**
   ```bash
   npm install
   ```

4. **Inicie o servidor de desenvolvimento do Expo:**
   ```bash
   npx expo start
   ```

5. **Abra o aplicativo:**
   - Escaneie o **QR Code** exibido no terminal com o app **Expo Go** no seu celular (certifique-se de que o celular e o computador estejam na mesma rede Wi-Fi).
   - Ou pressione **`w`** no terminal para abrir a versão Web no navegador.

---

## 📄 Licença

Projeto desenvolvido para fins acadêmicos na disciplina de Desenvolvimento Mobile.

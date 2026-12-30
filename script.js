// script.js

// ============================================================================
// Configurações e dados base
// ============================================================================

// Lista de tags HTML disponíveis para envolver os parágrafos gerados
const tagOptions = ["p", "h1", "h2", "h3", "h4", "h5", "h6", "span"];

// Sequência clássica inicial do texto Lorem Ipsum
const classicOpening = [
    "Lorem", "ipsum", "dolor", "sit", "amet", "consectetur",
    "adipiscing", "elit", "sed", "do", "eiusmod", "tempor",
    "incididunt", "ut", "labore", "et", "dolore", "magna", "aliqua"
];

// Banco de palavras em latim utilizado para compor os parágrafos
const loremWords = [
    "lorem", "ipsum", "dolor", "sit", "amet", "consectetur", "adipiscing",
    "elit", "sed", "do", "eiusmod", "tempor", "incididunt", "ut", "labore",
    "et", "dolore", "magna", "aliqua", "enim", "ad", "minim", "veniam",
    "quis", "nostrud", "exercitation", "ullamco", "laboris", "nisi",
    "aliquip", "ex", "ea", "commodo", "consequat", "duis", "aute", "irure",
    "in", "reprehenderit", "voluptate", "velit", "esse", "cillum", "fugiat",
    "nulla", "pariatur", "excepteur", "sint", "occaecat", "cupidatat", "non",
    "proident", "sunt", "culpa", "qui", "officia", "deserunt", "mollit",
    "anim", "id", "est", "laborum", "curabitur", "pretium", "tincidunt",
    "lacus", "nulla", "gravida", "orci", "a", "odio", "nullam", "varius",
    "turpis", "et", "commodo", "pharetra", "est", "eros", "bibendum",
    "elit", "nec", "luctus", "magna", "felis", "sollicitudin", "mauris",
    "integer", "in", "mauris", "eu", "nibh", "euismod", "gravida", "duis",
    "ac", "tellus", "et", "risus", "vulputate", "vehicula", "donec",
    "lobortis", "risus", "a", "elit", "etiam", "tempor", "ut", "ullamcorper",
    "ligula", "eu", "tempor", "congue", "eros", "est", "euismod", "turpis",
    "id", "tincidunt", "sapien", "risus", "a", "quam", "maecenas", "fermentum",
    "consequat", "mi", "donec", "fermentum", "pellentesque", "malesuada",
    "nulla", "a", "mi", "duis", "sapien", "sem", "aliquet", "nec", "commodo",
    "eget", "consequat", "aliquam", "neque", "fusce", "tempus", "nunc", "sed"
];

// ============================================================================
// Seleção dos elementos do DOM (definidos em index.html)
// ============================================================================

const optionsContainer = document.querySelector(".options");
const paragraphsSlider = document.getElementById("paragraphs");
const wordsSlider = document.getElementById("words");
const paragraphsValue = document.getElementById("paragraphsValue");
const wordsValue = document.getElementById("wordsValue");
const tagsSelect = document.getElementById("tags");
const includeSelect = document.getElementById("include");
const generateButton = document.getElementById("generate");
const outputContainer = document.querySelector(".output");

// Referências para os botões auxiliares criados dinamicamente
let copyButton = null;
let downloadButton = null;

// Armazena o último texto gerado para facilitar a cópia e o download do arquivo
let lastGeneratedText = "";
let lastIncludedHtml = false;

// ============================================================================
// Inicialização da interface
// ============================================================================

/**
 * Configura os elementos iniciais da interface:
 * - Preenche o seletor de tags HTML;
 * - Cria os botões de copiar e baixar o arquivo gerado;
 * - Associa os eventos aos controles do formulário.
 */
function createOptionsUI() {
    // Popula o <select id="tags"> com as opções definidas em tagOptions
    tagOptions.forEach((tag) => {
        const option = document.createElement("option");
        option.value = tag;
        option.textContent = `<${tag}>`;
        tagsSelect.appendChild(option);
    });

    // Cria dinamicamente o container com botões de copiar e baixar arquivo
    const actionsContainer = document.createElement("div");
    actionsContainer.className = "extra-actions";

    copyButton = document.createElement("button");
    copyButton.type = "button";
    copyButton.id = "copy";
    copyButton.textContent = "Copiar Texto";
    copyButton.disabled = true;

    downloadButton = document.createElement("button");
    downloadButton.type = "button";
    downloadButton.id = "download";
    downloadButton.textContent = "Baixar Arquivo";
    downloadButton.disabled = true;

    actionsContainer.appendChild(copyButton);
    actionsContainer.appendChild(downloadButton);
    optionsContainer.appendChild(actionsContainer);

    // Garante que a área de saída comece vazia (removendo espaços/comentários do HTML)
    outputContainer.textContent = "";

    // Registra os ouvintes de evento para os sliders e botões
    paragraphsSlider.addEventListener("input", updateParagraphsValue);
    wordsSlider.addEventListener("input", updateWordsValue);
    generateButton.addEventListener("click", handleGenerate);
    copyButton.addEventListener("click", copyLoremIpsum);
    downloadButton.addEventListener("click", downloadLoremIpsum);
}

// ============================================================================
// Atualização dos indicadores dos sliders
// ============================================================================

/**
 * Atualiza o texto exibido ao lado do controle de quantidade de parágrafos.
 */
function updateParagraphsValue() {
    paragraphsValue.textContent = paragraphsSlider.value;
}

/**
 * Atualiza o texto exibido ao lado do controle de palavras por parágrafo.
 */
function updateWordsValue() {
    wordsValue.textContent = wordsSlider.value;
}

// ============================================================================
// Lógica de geração do texto Lorem Ipsum
// ============================================================================

/**
 * Capitaliza apenas a primeira letra de uma palavra.
 * @param {string} word - Palavra original.
 * @returns {string} Palavra com a inicial maiúscula.
 */
function capitalize(word) {
    if (!word) return "";
    return word.charAt(0).toUpperCase() + word.slice(1);
}

/**
 * Gera uma sequência de palavras formatadas como frases em latim.
 * @param {number} numWords - Quantidade exata de palavras desejadas.
 * @param {boolean} isFirstParagraph - Indica se é o primeiro parágrafo (usa abertura clássica).
 * @returns {string} Parágrafo formatado com pontuação e capitalização.
 */
function generateWords(numWords, isFirstParagraph) {
    const selectedWords = [];

    // No primeiro parágrafo, inicia com a frase clássica "Lorem ipsum dolor sit amet..."
    if (isFirstParagraph) {
        const openingCount = Math.min(numWords, classicOpening.length);
        for (let i = 0; i < openingCount; i++) {
            selectedWords.push(classicOpening[i]);
        }
    }

    // Completa o restante das palavras sorteando aleatoriamente do banco loremWords
    while (selectedWords.length < numWords) {
        const randomIndex = Math.floor(Math.random() * loremWords.length);
        const word = loremWords[randomIndex];

        // Evita repetir exatamente a mesma palavra duas vezes seguidas
        if (selectedWords.length > 0 && selectedWords[selectedWords.length - 1].toLowerCase() === word) {
            continue;
        }
        selectedWords.push(word);
    }

    // Formata o texto em frases naturais, inserindo vírgulas ocasionais e pontos finais
    const formattedWords = [];
    let wordsSinceSentenceStart = 0;
    let nextSentenceLength = 8 + Math.floor(Math.random() * 8); // Frases entre 8 e 15 palavras

    for (let i = 0; i < selectedWords.length; i++) {
        let word = selectedWords[i];

        // Primeira palavra de cada frase começa com letra maiúscula
        if (wordsSinceSentenceStart === 0) {
            word = capitalize(word);
        }

        const isLastWord = i === selectedWords.length - 1;
        wordsSinceSentenceStart++;

        if (isLastWord) {
            // Garante que o parágrafo sempre termine com ponto final
            word += ".";
        } else if (wordsSinceSentenceStart >= nextSentenceLength && selectedWords.length - 1 - i >= 3) {
            // Encerra uma frase intermediária e reinicia a contagem para a próxima frase
            word += ".";
            wordsSinceSentenceStart = 0;
            nextSentenceLength = 8 + Math.floor(Math.random() * 8);
        } else if (wordsSinceSentenceStart === 5 && selectedWords.length - 1 - i >= 4) {
            // Adiciona uma vírgula para dar ritmo mais natural ao texto
            word += ",";
        }

        formattedWords.push(word);
    }

    return formattedWords.join(" ");
}

/**
 * Gera todos os parágrafos de Lorem Ipsum de acordo com as opções escolhidas.
 * @param {number} paragraphs - Quantidade de parágrafos.
 * @param {string} tag - Nome da tag HTML (ex.: "p", "h1", "span").
 * @param {string} includeHtml - "Sim" para incluir tags HTML ou "Nao" para texto simples.
 * @param {number} wordsPerParagraph - Quantidade de palavras por parágrafo.
 * @returns {string} Texto final pronto para exibição ou exportação.
 */
function generateLoremIpsum(paragraphs, tag, includeHtml, wordsPerParagraph) {
    const loremIpsumArray = [];

    for (let i = 0; i < paragraphs; i++) {
        const paragraphText = generateWords(wordsPerParagraph, i === 0);

        // Se o usuário optou por incluir HTML, envolve o parágrafo na tag escolhida
        if (includeHtml === "Sim") {
            loremIpsumArray.push(`<${tag}>${paragraphText}</${tag}>`);
        } else {
            loremIpsumArray.push(paragraphText);
        }
    }

    // Separa os parágrafos com linha em branco para melhor leitura
    return loremIpsumArray.join("\n\n");
}

// ============================================================================
// Manipuladores de eventos (geração, exibição, cópia e download)
// ============================================================================

/**
 * Lê as opções selecionadas pelo usuário, gera o Lorem Ipsum e atualiza a tela.
 */
function handleGenerate() {
    const paragraphs = parseInt(paragraphsSlider.value, 10);
    const wordsPerParagraph = parseInt(wordsSlider.value, 10);
    const tag = tagsSelect.value;
    const includeHtml = includeSelect.value;

    const generatedText = generateLoremIpsum(
        paragraphs,
        tag,
        includeHtml,
        wordsPerParagraph
    );

    lastGeneratedText = generatedText;
    lastIncludedHtml = includeHtml === "Sim";

    displayLoremIpsum(generatedText);
}

/**
 * Exibe o texto gerado no container de saída e habilita os botões auxiliares.
 * Utiliza textContent para exibir as tags HTML literalmente quando incluídas
 * e evitar a injeção indesejada de código HTML na página.
 * @param {string} text - Texto Lorem Ipsum gerado.
 */
function displayLoremIpsum(text) {
    outputContainer.textContent = text;

    // Habilita os botões de copiar e baixar após gerar conteúdo válido
    const hasContent = text.trim().length > 0;
    if (copyButton) copyButton.disabled = !hasContent;
    if (downloadButton) downloadButton.disabled = !hasContent;
}

/**
 * Copia o texto Lorem Ipsum gerado para a área de transferência do usuário.
 */
async function copyLoremIpsum() {
    if (!lastGeneratedText) return;

    try {
        await navigator.clipboard.writeText(lastGeneratedText);
        showTemporaryButtonFeedback(copyButton, "Copiado!");
    } catch {
        // Fallback para ambientes sem suporte à API Clipboard
        const tempTextarea = document.createElement("textarea");
        tempTextarea.value = lastGeneratedText;
        document.body.appendChild(tempTextarea);
        tempTextarea.select();
        document.execCommand("copy");
        document.body.removeChild(tempTextarea);
        showTemporaryButtonFeedback(copyButton, "Copiado!");
    }
}

/**
 * Gera e dispara o download de um arquivo contendo o texto Lorem Ipsum.
 * Salva como .html quando a opção "Incluir HTML" for "Sim" ou .txt caso contrário.
 */
function downloadLoremIpsum() {
    if (!lastGeneratedText) return;

    const isHtml = lastIncludedHtml;
    const mimeType = isHtml ? "text/html;charset=utf-8" : "text/plain;charset=utf-8";
    const fileName = isHtml ? "lorem-ipsum.html" : "lorem-ipsum.txt";

    // Cria um Blob em memória e um link temporário para iniciar o download
    const blob = new Blob([lastGeneratedText], { type: mimeType });
    const downloadUrl = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = downloadUrl;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();

    // Limpa o elemento temporário e libera a URL da memória
    document.body.removeChild(link);
    URL.revokeObjectURL(downloadUrl);

    showTemporaryButtonFeedback(downloadButton, `Baixado (${fileName})`);
}

/**
 * Exibe uma mensagem temporária no rótulo de um botão como feedback visual.
 * @param {HTMLButtonElement} button - Botão que receberá o feedback.
 * @param {string} feedbackText - Texto temporário a ser exibido.
 */
function showTemporaryButtonFeedback(button, feedbackText) {
    if (!button) return;

    const originalText = button.textContent;
    button.textContent = feedbackText;
    button.disabled = true;

    setTimeout(() => {
        button.textContent = originalText;
        button.disabled = !lastGeneratedText;
    }, 1800);
}

// Inicia a aplicação assim que o script for carregado
createOptionsUI();

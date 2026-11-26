// Captura os elementos do DOM responsáveis por exibir horário, data, período, estação e calendário.
const horasEl = document.getElementById('horas');
const minutosEl = document.getElementById('minutos');
const segundosEl = document.getElementById('segundos');
const dataEl = document.getElementById('data');
const periodoDiaEl = document.getElementById('periodo-dia');
const mensagemApoioEl = document.getElementById('mensagem-apoio');
const btnDetalhesEl = document.getElementById('btn-detalhes');
const painelExtrasEl = document.getElementById('painel-extras');
const estacaoAnoEl = document.getElementById('estacao-ano');
const diasRestantesEl = document.getElementById('dias-restantes');
const barraProgressoEl = document.getElementById('barra-progresso');
const calendarioTituloEl = document.getElementById('calendario-titulo');
const calendarioGradeEl = document.getElementById('calendario-grade');
const btnFormatoEl = document.getElementById('btn-formato');

// Controla se a exibição está em formato 24h (false) ou 12h AM/PM (true).
let usarFormato12h = false;

// Guarda a chave "YYYY-MM-DD" do último calendário renderizado para não recriar o DOM à toa.
let ultimoDiaCalendario = '';

// Formatador reutilizável para exibir a data completa em português brasileiro.
const formatadorData = new Intl.DateTimeFormat('pt-BR', {
    weekday: 'long', // Dia da semana por extenso.
    day: '2-digit', // Dia do mês com 2 dígitos.
    month: 'long', // Mês por extenso.
    year: 'numeric' // Ano com 4 dígitos.
});

// Formatador para o título do mini calendário (ex: "novembro de 2026").
const formatadorMesAno = new Intl.DateTimeFormat('pt-BR', {
    month: 'long',
    year: 'numeric'
});

// Mensagens especiais por data ("MM-DD"), com um emoji pontual por mensagem.
const datasEspeciais = {
    '01-01': '🎉 Feliz Ano Novo! Primeiro dia do ano — foco total nas suas metas.',
    '01-02': '🚀 Ano começando: um passo consistente por dia faz toda a diferença.',
    '01-31': '🎂 Feliz aniversário! Mais um ciclo de evolução e conquistas.',
    '03-08': '🌸 Dia Internacional da Mulher — respeito e admiração.',
    '05-01': '🛠️ Dia do Trabalhador — reconheça sua dedicação e evolução.',
    '06-24': '🎆 Feliz São João! Aproveite o dia e mantenha o seu ritmo.',
    '09-07': '🇧🇷 Independência do Brasil — feriado nacional.',
    '10-15': '📚 Dia do Professor — conhecimento abre caminhos.',
    '12-24': '✨ Véspera de Natal — hora de desacelerar e celebrar.',
    '12-25': '🎄 Feliz Natal! Que seja um dia leve e revigorante.',
    '12-31': '⏳ Último dia do ano! Hora de fechar ciclos e preparar o próximo.'
};

// Mensagens coringa com toque de clima adaptado ao Nordeste / PB (sem repetir o dia da semana).
const mensagensClimaPeriodo = {
    MADRUGADA: '🌙 Madrugada calma na PB — tempo mais fresco, cuide do descanso para não pesar amanhã.',
    MANHÃ: '☀️ Manhã aberta na PB — hidrate-se, aproveite o fôlego inicial e siga firme.',
    TARDE: '🌤️ Tarde quente e sol presente na PB — mantenha a hidratação, faça pausas e não perca o ritmo.',
    NOITE: '🌦️ Noite na PB — brisa mais leve, bom momento para desacelerar ou revisar o que fez hoje.'
};

// Identifica o período atual do dia com base na hora (0 a 23).
function obterPeriodoDoDia(hora24) {
    if (hora24 >= 0 && hora24 < 6) return 'MADRUGADA';
    if (hora24 >= 6 && hora24 < 12) return 'MANHÃ';
    if (hora24 >= 12 && hora24 < 18) return 'TARDE';
    return 'NOITE';
}

// Calcula a estação e característica climática geral no contexto da Paraíba (PB).
function obterEstacaoNordeste(agora) {
    const mes = agora.getMonth() + 1; // 1 a 12
    const dia = agora.getDate(); // 1 a 31

    if ((mes === 12 && dia >= 21) || mes === 1 || mes === 2 || (mes === 3 && dia < 21)) {
        return '☀️ Verão (PB · calor e sol forte)';
    }
    if ((mes === 3 && dia >= 21) || mes === 4 || mes === 5 || (mes === 6 && dia < 21)) {
        return '🍂 Outono (PB · período chuvoso / mais ameno)';
    }
    if ((mes === 6 && dia >= 21) || mes === 7 || mes === 8 || (mes === 9 && dia < 23)) {
        return '❄️ Inverno (PB · clima mais ameno)';
    }
    return '🌱 Primavera (PB · calor e dias secos/quentes)';
}

// Calcula os dias restantes até o fim do ano e o percentual inteiro baseado nos dias.
function obterDadosDoAno(agora) {
    const ano = agora.getFullYear();
    const inicioAno = new Date(ano, 0, 1);
    const inicioProximoAno = new Date(ano + 1, 0, 1);

    const diaDoAno = Math.floor((agora - inicioAno) / (1000 * 60 * 60 * 24)) + 1;
    const totalDiasDoAno = Math.round((inicioProximoAno - inicioAno) / (1000 * 60 * 60 * 24));
    const diasFaltantes = Math.max(0, totalDiasDoAno - diaDoAno);

    // Percentual inteiro baseado nos dias transcorridos (ex: 90%), avançando dia a dia.
    const percentualInteiro = Math.min(100, Math.max(0, Math.round((diaDoAno / totalDiasDoAno) * 100)));

    return {
        diasFaltantes,
        percentualInteiro
    };
}

// Renderiza o mini calendário do mês atual destacando o dia de hoje.
function atualizarCalendarioMensal(agora) {
    if (!calendarioTituloEl || !calendarioGradeEl) return;

    const ano = agora.getFullYear();
    const mes = agora.getMonth(); // 0 a 11
    const diaHoje = agora.getDate();
    const chaveHoje = `${ano}-${String(mes + 1).padStart(2, '0')}-${String(diaHoje).padStart(2, '0')}`;

    // Evita reconstruir os elementos se o calendário já corresponde ao dia atual.
    if (chaveHoje === ultimoDiaCalendario) return;
    ultimoDiaCalendario = chaveHoje;

    calendarioTituloEl.textContent = formatadorMesAno.format(agora);

    // Descobre qual dia da semana (0 = Dom ... 6 = Sáb) começa o mês e quantos dias ele tem.
    const primeiroDiaSemana = new Date(ano, mes, 1).getDay();
    const totalDiasMes = new Date(ano, mes + 1, 0).getDate();

    const fragmento = document.createDocumentFragment();

    // Espaços vazios antes do dia 1 para alinhar corretamente na semana.
    for (let i = 0; i < primeiroDiaSemana; i++) {
        const vazio = document.createElement('span');
        vazio.className = 'dia-cal';
        vazio.setAttribute('aria-hidden', 'true');
        fragmento.appendChild(vazio);
    }

    // Cria cada dia do mês e destaca o dia atual.
    for (let dia = 1; dia <= totalDiasMes; dia++) {
        const celula = document.createElement('span');
        celula.className = dia === diaHoje ? 'dia-cal hoje' : 'dia-cal';
        celula.textContent = String(dia);
        if (dia === diaHoje) {
            celula.setAttribute('aria-current', 'date');
        }
        fragmento.appendChild(celula);
    }

    calendarioGradeEl.replaceChildren(fragmento);
}

// Escolhe a mensagem coringa: data especial > reta final do ano > clima/ritmo do período.
function obterMensagemContextual(agora, diasFaltantes, periodo) {
    const mes = String(agora.getMonth() + 1).padStart(2, '0');
    const dia = String(agora.getDate()).padStart(2, '0');
    const chaveData = `${mes}-${dia}`;

    // 1. Prioridade máxima: datas comemorativas ou marcos cadastrados.
    if (datasEspeciais[chaveData]) {
        return datasEspeciais[chaveData];
    }

    // 2. Prioridade média: reta final dos últimos 30 dias do ano.
    if (diasFaltantes <= 30) {
        return '⏳ Reta final do ano — mantenha a constância na PB, você consegue.';
    }

    // 3. Mensagem coringa alinhada ao período do dia, sem repetir o dia da semana.
    return mensagensClimaPeriodo[periodo];
}

// Atualiza o texto do botão que alterna entre formato 24h e 12h.
function atualizarBotaoFormato(agora) {
    if (!btnFormatoEl) return;

    if (!usarFormato12h) {
        btnFormatoEl.textContent = 'Alternar para formato 12h (AM/PM)';
    } else {
        const sufixo = agora.getHours() >= 12 ? 'PM' : 'AM';
        btnFormatoEl.textContent = `Exibindo 12h (${sufixo}) · Voltar para 24h`;
    }
}

// Atualiza horário, data, período do dia, estação, calendário e painel extra.
function atualizarRelogio() {
    const agora = new Date();
    const hora24 = agora.getHours();
    const periodo = obterPeriodoDoDia(hora24);

    // Converte a hora apenas quando o modo 12h estiver ativado.
    const horaExibida = usarFormato12h ? (hora24 % 12 || 12) : hora24;

    // Atualiza os três cartões com zero à esquerda.
    horasEl.textContent = String(horaExibida).padStart(2, '0');
    minutosEl.textContent = String(agora.getMinutes()).padStart(2, '0');
    segundosEl.textContent = String(agora.getSeconds()).padStart(2, '0');

    // Atualiza o badge de período do dia no cabeçalho.
    if (periodoDiaEl) {
        periodoDiaEl.textContent = periodo;
    }

    // Atualiza a estação do ano atual no contexto da Paraíba (PB).
    if (estacaoAnoEl) {
        estacaoAnoEl.textContent = `Estação: ${obterEstacaoNordeste(agora)}`;
    }

    // Atualiza o botão de formato de hora.
    atualizarBotaoFormato(agora);

    // Formata a data completa em pt-BR com inicial maiúscula.
    const dataFormatada = formatadorData.format(agora);
    dataEl.textContent = dataFormatada.charAt(0).toUpperCase() + dataFormatada.slice(1);

    // Calcula dias restantes e percentual inteiro do ano.
    const { diasFaltantes, percentualInteiro } = obterDadosDoAno(agora);
    const iconeRetaFinal = diasFaltantes > 0 && diasFaltantes <= 10 ? '⏳ ' : '';

    if (diasFaltantes === 0) {
        diasRestantesEl.textContent = `Último dia do ano · ${percentualInteiro}% do ano`;
    } else if (diasFaltantes === 1) {
        diasRestantesEl.textContent = `${iconeRetaFinal}Falta 1 dia para o fim do ano · ${percentualInteiro}% do ano`;
    } else {
        diasRestantesEl.textContent = `${iconeRetaFinal}Faltam ${diasFaltantes} dias para o fim do ano · ${percentualInteiro}% do ano`;
    }

    // Atualiza a largura da barra de progresso com o percentual inteiro.
    if (barraProgressoEl) {
        barraProgressoEl.style.width = `${percentualInteiro}%`;
    }

    // Atualiza o mini calendário mensal.
    atualizarCalendarioMensal(agora);

    // Exibe a mensagem contextual sem repetir o dia da semana.
    mensagemApoioEl.textContent = obterMensagemContextual(agora, diasFaltantes, periodo);
}

// Alterna a visibilidade do painel extra (estação, estado, dias restantes, barra, calendário e formato).
if (btnDetalhesEl && painelExtrasEl) {
    btnDetalhesEl.addEventListener('click', () => {
        const estaAberto = !painelExtrasEl.hidden;
        painelExtrasEl.hidden = estaAberto;
        btnDetalhesEl.setAttribute('aria-expanded', String(!estaAberto));
        btnDetalhesEl.textContent = estaAberto
            ? 'Mostrar detalhes, estação e calendário'
            : 'Ocultar detalhes, estação e calendário';
    });
}

// Alterna entre formato 24h e 12h (AM/PM) ao clicar no botão interno.
if (btnFormatoEl) {
    btnFormatoEl.addEventListener('click', () => {
        usarFormato12h = !usarFormato12h;
        atualizarRelogio();
    });
}

// Executa imediatamente ao abrir a página para não esperar 1 segundo.
atualizarRelogio();

// Atualiza continuamente a cada 1 segundo.
setInterval(atualizarRelogio, 1000);
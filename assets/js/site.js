// ======================================
// BUSCA — filtra cards pelo nome/descrição
// ======================================

document.addEventListener('DOMContentLoaded', function () {

    const header = document.querySelector('.header-fashion');
    if (!header) return;

    // --- Injeta HTML da barra logo após o header ---
    const barraHTML = `
        <div id="barra-busca-wrapper">
            <input type="text" id="input-busca" placeholder="Buscar produto..." autocomplete="off" />
            <button id="btn-fechar-busca" aria-label="Fechar busca">✕</button>
        </div>`;
    header.insertAdjacentHTML('afterend', barraHTML);

    const barraWrapper   = document.getElementById('barra-busca-wrapper');
    const inputBusca     = document.getElementById('input-busca');
    const btnFecharBusca = document.getElementById('btn-fechar-busca');

    // --- Clique na lupa abre/fecha a barra ---
    // Seleciona o <span> pai da lupa (funciona independente do browser)
    document.querySelectorAll('.util-icon').forEach(function (el) {
        if (el.querySelector('img[alt="Buscar"]')) {
            el.style.cursor = 'pointer';
            el.addEventListener('click', function () {
                const estaAberta = barraWrapper.classList.toggle('aberta');
                if (estaAberta) {
                    inputBusca.focus();
                } else {
                    limparBusca();
                }
            });
        }
    });

    // --- Fecha ao clicar no X ---
    btnFecharBusca.addEventListener('click', function () {
        barraWrapper.classList.remove('aberta');
        limparBusca();
    });

    // --- Filtra em tempo real ---
    inputBusca.addEventListener('input', function () {
        const termo = this.value.toLowerCase().trim();
        const cards = document.querySelectorAll('.card-produto');
        let encontrou = false;

        cards.forEach(function (card) {
            const nome = (card.querySelector('.produto-nome') || {}).textContent || '';
            const desc = (card.querySelector('.produto-descricao') || {}).textContent || '';
            const bate = nome.toLowerCase().includes(termo) || desc.toLowerCase().includes(termo);

            card.style.display = (termo === '' || bate) ? '' : 'none';
            if (bate || termo === '') encontrou = true;
        });

        // Mensagem de vazio
        let msgNenhum = document.getElementById('msg-sem-resultado');
        if (!encontrou && termo !== '') {
            if (!msgNenhum) {
                msgNenhum = document.createElement('p');
                msgNenhum.id = 'msg-sem-resultado';
                msgNenhum.textContent = 'Nenhum produto encontrado.';
                const grade = document.querySelector('.grade-produtos');
                if (grade) grade.parentElement.appendChild(msgNenhum);
            }
            msgNenhum.style.display = 'block';
        } else {
            if (msgNenhum) msgNenhum.style.display = 'none';
        }
    });

    // --- Enter: scroll suave até o primeiro resultado com destaque ---
    inputBusca.addEventListener('keydown', function (e) {
        if (e.key !== 'Enter') return;
        const primeiro = document.querySelector('.card-produto[style=""], .card-produto:not([style*="none"])');
        // Pega o primeiro card visível
        const cards = document.querySelectorAll('.card-produto');
        let alvo = null;
        for (let i = 0; i < cards.length; i++) {
            if (cards[i].style.display !== 'none') {
                alvo = cards[i];
                break;
            }
        }
        if (!alvo) return;

        // Scroll suave até o card
        alvo.scrollIntoView({ behavior: 'smooth', block: 'center' });

        // Animação de destaque (pulsa a borda rosa)
        alvo.classList.add('card-destaque');
        setTimeout(function () {
            alvo.classList.remove('card-destaque');
        }, 1800);
    });

    function limparBusca() {
        inputBusca.value = '';
        document.querySelectorAll('.card-produto').forEach(function (c) {
            c.style.display = '';
        });
        const msgNenhum = document.getElementById('msg-sem-resultado');
        if (msgNenhum) msgNenhum.style.display = 'none';
    }
});


// ======================================
// MENU HAMBÚRGUER (mobile)
// ======================================

function toggleMenu() {
    const nav = document.querySelector('.nav-menu');
    const btn = document.getElementById('btn-menu-mobile');
    nav.classList.toggle('aberto');
    btn.classList.toggle('aberto');
}


// ======================================
// VARIÁVEIS GLOBAIS
// ======================================

let total    = 0;
let mensagem = "";
let qtdItens = 0;


// ======================================
// REFERÊNCIAS AOS ELEMENTOS DO HTML
// ======================================

const carrinho   = document.getElementById('carrinho-lateral');
const overlay    = document.getElementById('overlay');
const btnAbrir   = document.getElementById('btn-abrir-carrinho');
const btnFechar  = document.getElementById('btn-fechar-carrinho');
const badge      = document.getElementById('carrinho-badge');
const listaItens = document.getElementById('lista-itens');
const msgVazio   = document.getElementById('msg-vazio');
const valorTotal = document.getElementById('valor-total');
const notificacao = document.getElementById('notificacao');


// ======================================
// ABRIR E FECHAR O CARRINHO
// ======================================

if (btnAbrir) {
    btnAbrir.addEventListener('click', function () {
        carrinho.classList.add('aberto');
        overlay.classList.add('ativo');
    });
}

if (btnFechar) {
    btnFechar.addEventListener('click', fecharCarrinho);
}

function fecharCarrinho() {
    carrinho.classList.remove('aberto');
    overlay.classList.remove('ativo');
}


// SELECIONAR TAMANHOS P / M / G

function selecionarTamanho(botao) {
    // Pega o grupo de tamanhos do card pai
    const grupo = botao.closest('.tamanhos-grupo');

    // Remove seleção de todos os botões do grupo
    grupo.querySelectorAll('.btn-tamanho').forEach(b => b.classList.remove('selecionado'));

    // Marca o clicado como selecionado
    botao.classList.add('selecionado');

    // Habilita o botão "Adicionar" do mesmo card
    const card = botao.closest('.produto-info');
    const btnAdicionar = card.querySelector('.btn-adicionar');
    btnAdicionar.disabled = false;
}


// ADICIONAR PRODUTO AO CARRINHO

function adicionarAoCarrinho(nomeProduto, preco, btnEl) {
    // Descobre o tamanho selecionado no card
    const card = btnEl.closest('.produto-info');
    const tamanhoSelecionado = card.querySelector('.btn-tamanho.selecionado');
    const tamanho = tamanhoSelecionado ? tamanhoSelecionado.textContent.trim() : '';

    const nomeCompleto = tamanho ? `${nomeProduto} (${tamanho})` : nomeProduto;

    msgVazio.style.display = 'none';

    const item = document.createElement('div');
    item.classList.add('carrinho-item');

    item.innerHTML = `
        <div class="item-detalhes">
            <span class="item-nome">${nomeCompleto}</span>
            <span class="item-preco">R$ ${preco.toFixed(2).replace('.', ',')}</span>
        </div>
        <button class="btn-remover-item" onclick="removerItem(this)" title="Remover">🗑</button>
    `;

    listaItens.appendChild(item);

    total    += preco;
    mensagem += `${nomeCompleto} - R$ ${preco.toFixed(2)}\n`;
    qtdItens++;

    // Reseta a seleção de tamanho e desabilita o botão novamente
    if (tamanhoSelecionado) {
        tamanhoSelecionado.classList.remove('selecionado');
    }
    btnEl.disabled = true;

    atualizarTotal();
    atualizarBadge();
    mostrarNotificacao();
}

// REMOVER ITEM DO CARRINHO


function removerItem(botaoClicado) {
    const itemEl = botaoClicado.closest('.carrinho-item');
    if (!itemEl) return;

    const textoPreco = itemEl.querySelector('.item-preco').textContent;
    const valorPreco = parseFloat(
        textoPreco.replace('R$ ', '').replace(',', '.')
    );
    const nomeItem = itemEl.querySelector('.item-nome').textContent;

    total    -= valorPreco;
    mensagem  = mensagem.replace(`${nomeItem} - R$ ${valorPreco.toFixed(2)}\n`, '');
    qtdItens--;

    itemEl.style.opacity = '0';
    setTimeout(function () {
        itemEl.remove();
        if (qtdItens === 0) {
            msgVazio.style.display = 'block';
        }
    }, 200);

    atualizarTotal();
    atualizarBadge();
}

// ATUALIZA O VALOR TOTAL NA TELA

function atualizarTotal() {
    valorTotal.textContent = 'R$ ' + total.toFixed(2).replace('.', ',');
}


// ATUALIZA O BADGE (bolinha com número)

function atualizarBadge() {
    if (qtdItens > 0) {
        badge.style.display = 'flex';
        badge.textContent   = qtdItens;
    } else {
        badge.style.display = 'none';
    }
}


// ======================================
// NOTIFICAÇÃO "ITEM ADICIONADO"
// ======================================

let timeoutNotificacao;

function mostrarNotificacao() {
    notificacao.classList.add('visivel');
    clearTimeout(timeoutNotificacao);
    timeoutNotificacao = setTimeout(function () {
        notificacao.classList.remove('visivel');
    }, 2500);
}


// ======================================
// ENVIAR PEDIDO AO WHATSAPP
// ======================================

function enviarAoWhatsapp() {
    if (qtdItens === 0) {
        alert('Seu carrinho está vazio!');
        return;
    }

    const numero = '5517992679114';
    const texto  = `Olá! Gostaria de finalizar minha compra:\n\n${mensagem}\nTotal: R$ ${total.toFixed(2).replace('.', ',')}`;
    const url    = `https://wa.me/${numero}?text=${encodeURIComponent(texto)}`;

    window.open(url, '_blank');
}


// ======================================
// SCROLL SUAVE ATÉ UMA SEÇÃO
// ======================================

function irPara(idDaSecao) {
    const secao = document.getElementById(idDaSecao);
    if (secao) {
        secao.scrollIntoView({ behavior: 'smooth' });
    }
}


// ======================================
// FILTRO DE CATEGORIAS (roupas.html)
// Filtra os cards pelo atributo data-categoria
// ======================================

function filtrarCategoria(categoria) {
    // Atualiza o botão ativo
    document.querySelectorAll('.btn-filtro').forEach(btn => {
        btn.classList.toggle('ativo', btn.dataset.filtro === categoria);
    });

    const cards = document.querySelectorAll('.card-produto');
    cards.forEach(card => {
        const cat = card.dataset.categoria;
        const visivel = categoria === 'todos' || cat === categoria;

        // Animação suave ao mostrar/ocultar
        if (visivel) {
            card.style.display = 'block';
            setTimeout(() => { card.style.opacity = '1'; }, 10);
        } else {
            card.style.opacity = '0';
            setTimeout(() => { card.style.display = 'none'; }, 300);
        }
    });
}
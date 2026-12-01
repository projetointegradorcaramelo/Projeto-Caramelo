Você é um desenvolvedor front-end e designer de UI/UX. Crie o protótipo navegável completo da aplicação web Projeto Caramelo. Use apenas HTML, CSS e JavaScript puro, sem frameworks, em um único arquivo .html que funcione ao abrir direto no navegador, sem servidor e sem instalar nada.

1. Contexto
Trabalho escolar do curso Técnico em Informática para Internet (Instituto Federal – São Miguel Paulista), com o tema Educação Ambiental / proteção animal. A plataforma conecta pessoas, ONGs e instituições para:

divulgar animais desaparecidos (publicados pelos tutores) e perdidos (encontrados por terceiros);
intermediar adoção e doação com segurança;
publicar notícias: feiras de adoção e campanhas de vacinação e castração.

Tipos de conta: Pessoa física, Instituição/ONG (fica "em análise" até um administrador aprovar os documentos) e Administrador.

Escreva todo o conteúdo em português do Brasil e use apenas dados fictícios.

1. Identidade visual
Paleta definida em variáveis CSS no :root: caramelo #A0561A (principal), caramelo-escuro #7E4313, caramelo-claro #F8E6D3, verde #2F7A57 (sucesso/verificado), azul #1F5F8B (foco/informação), fundo creme #FFF9F2, texto #2B2622, borda #E4D6C6, erro #B3261E, aviso #7A5000, cada uma com sua versão clara para fundos.

Fonte Nunito (Google Fonts), com a fonte do sistema como alternativa.
Cantos arredondados (16px nos cartões, 10px nos campos), botões em formato de pílula e sombras suaves.
Ícone de patinha em SVG, definido uma única vez como <symbol> e reutilizado com <use>, junto com um ícone de "check".
Componentes reutilizáveis: cartão, botões (primário, secundário, perigo e link), campos de formulário, alertas (erro, aviso, info, sucesso), chips coloridos de status, um toast (mensagem flutuante na parte de baixo da tela que some em cerca de 3 segundos) e caixas de diálogo usando <dialog>.
Layout responsivo (celular e desktop) e acessível: labels em todos os campos, contraste adequado, foco visível com contorno azul, aria-invalid nos campos com erro, role="alert" nos avisos e navegação por teclado.

1. Estrutura e navegação
Cabeçalho fixo em todas as telas, com o logo (selo caramelo com patinha + "Projeto Caramelo") e o menu: Entrar, Cadastrar, Meu perfil e Publicar notícia. O item da tela atual fica destacado com aria-current="page".
No celular, o menu vira um botão "Menu" que abre e fecha a lista, usando aria-expanded.

As 4 telas ficam no mesmo arquivo como <section>. A navegação usa o hash da URL (#login, #cadastro, #perfil, #publicar): o JavaScript mostra só a seção correspondente, sobe a página para o topo e usa #login como padrão.

Rodapé: "Projeto Caramelo · Protótipo acadêmico · Instituto Federal – São Miguel Paulista · 2026".

1. Funções compartilhadas (JavaScript)
$ e $$: atalhos para querySelector e querySelectorAll.
toast(msg): mostra a mensagem flutuante.
erroCampo(input, msg): cria ou atualiza a mensagem de erro abaixo do campo, marca o campo em vermelho e define aria-invalid e aria-describedby.
limparErros(escopo): remove os erros de um bloco.
Mostrar/ocultar senha: todo campo de senha tem um botão "Mostrar"/"Ocultar" que alterna o tipo do campo e atualiza aria-pressed e aria-label.
Máscaras automáticas enquanto o usuário digita: CPF 000.000.000-00, CNPJ 00.000.000/0000-00, CEP 00000-000 e telefone, que alterna sozinho entre fixo (00) 0000-0000 e celular (00) 00000-0000.
forcaSenha(s): dá de 0 a 4 pontos (8 ou mais caracteres; maiúsculas e minúsculas; número; símbolo), com os níveis Muito fraca, Fraca, Razoável, Boa e Forte, cada um com uma cor.
Botões com o atributo data-fechar fecham o diálogo em que estão.

1. Tela 1 – LOGIN
Cartão dividido em duas colunas. À esquerda, uma ilustração com gradiente caramelo, patinhas espalhadas ao fundo e a frase "Todo animal merece voltar para casa.", com um texto de apoio. Essa coluna some no celular.

À direita: logo, o título "Que bom ver você de novo!", os campos E-mail, CPF ou CNPJ e Senha (com mostrar/ocultar), o checkbox "Lembrar de mim", o link "Esqueci minha senha", o botão "Entrar" e o link "Não tem conta? Cadastre-se".

Validação: campo vazio mostra "Informe seu e-mail, CPF ou CNPJ." ou "Informe sua senha." e leva o foco ao primeiro erro.

Login simulado: a conta de teste é [demo@caramelo.org](mailto:demo@caramelo.org) / Caramelo@123, que fica visível num aviso azul na própria tela. Com os dados certos, mostra o toast "Bem-vinda de volta, Mariana!" e vai para #perfil. Com dados errados, mostra o alerta "E-mail/documento ou senha incorretos", limpa a senha e leva o foco a ela.

"Esqueci minha senha" mostra um toast simulando o envio do link de recuperação.

1. Tela 2 – CADASTRO (formulário em 5 etapas)
Título "Crie sua conta", com a observação de que os campos com * são obrigatórios.

Barra de etapas (stepper): círculos numerados com o nome de cada etapa. A etapa atual fica em caramelo e as concluídas ficam verdes com "✓". As concluídas são clicáveis e levam de volta direto à etapa. Antes de o usuário escolher o tipo de conta, a barra mostra as 5 etapas de Pessoa física. No celular, aparecem só os números.

As duas contas têm sempre 5 etapas. Cada etapa é um <fieldset> com data-tipo="todos" | "pf" | "ong", e o JavaScript filtra quais delas aparecem:

# Pessoa física | Instituição/ONG
1 Tipo de conta | Tipo de conta
2 Dados pessoais: nome completo, CPF, RG, data de nascimento, gênero (opcional) | Instituição: razão social, nome fantasia, CNPJ, objetivo social
3 Contato: e-mail, telefone | Contato e endereço: e-mail, telefone, site/redes sociais (opcional), CEP, cidade, UF, rua, número, bairro
4 Endereço: CEP, cidade, UF, rua, número, bairro | Documentos: alerta amarelo explicando que o cadastro fica em análise; uploads do Estatuto Social, da ata de eleição da diretoria e do RG/CPF dos responsáveis (este aceita vários arquivos); banco, agência e conta
5 Segurança: senha com medidor de força, confirmação e aceite dos Termos de Uso, da Política de Privacidade e da LGPD | Igual

Etapa 1: dois cartões grandes de escolha (rádio escondido, mas acessível pelo teclado). O cartão selecionado fica com borda e fundo caramelo.

Os campos de endereço ficam em um único bloco #bloco-endereco, que o JavaScript move para a etapa 3 (ONG) ou para a etapa 4 (Pessoa física). Assim, nenhum campo fica duplicado.

Botões: "Voltar", escondido na etapa 1, e "Continuar", que vira "Concluir cadastro" na última etapa.

Validação por etapa: só valida os campos visíveis da etapa atual. Verifica campos obrigatórios vazios, arquivo obrigatório não enviado, máscara incompleta ("Preencha o número completo."), e-mail inválido, senha com menos de 8 caracteres ou força menor que 3, senhas diferentes e termos não aceitos. Se houver erro, mostra um alerta geral no topo ("Preencha os campos destacados em vermelho para continuar.") e leva o foco ao primeiro campo com erro. Na etapa 1, o erro é "Escolha um tipo de conta para continuar."

Ao concluir: esconde o formulário e mostra a tela de sucesso, com um ícone verde e o botão "Ir para o login". Para Pessoa física, o título é "Conta criada!". Para ONG, é "Cadastro enviado para análise", explicando que o perfil será aprovado por e-mail.

Recurso de teste: o link "Preencher esta etapa com dados de exemplo" preenche a etapa atual com dados fictícios. Na etapa 1, escolhe Pessoa física. Para os uploads, cria um arquivo PDF falso com DataTransfer. Também marca os checkboxes e atualiza o medidor de força da senha. Coloque um comentário avisando que esse link deve ser removido na versão final.

1. Tela 3 – PERFIL
No topo, apenas para o protótipo, há um seletor "Visualizar protótipo como: Pessoa física | ONG", que troca o atributo data-perfil do <body>. Elementos com a classe .so-pf ou .so-ong aparecem ou somem conforme esse valor.

Cabeçalho: avatar com as iniciais (MA ou PL), o nome (Mariana Alves Costa ou Instituto Patas do Leste) e chips com o tipo de conta, o selo verde "ONG verificada" (só para ONG) e "Membro desde mar. 2026".

Abas acessíveis (role="tablist", que mudam com clique e também com as setas ← → do teclado): Meus dados, Meus animais, Minhas publicações, Notícias publicadas (só ONG) e Configurações. Se a aba aberta deixar de existir ao trocar de perfil, volta para "Meus dados".

Meus dados: os campos começam somente leitura. O botão "Editar dados" libera apenas os campos editáveis (e-mail, telefone, endereço e site) e passa a se chamar "Salvar alterações". Ao salvar, mostra um toast. O CPF aparece mascarado (***.456.789-**), com o aviso de que não pode ser alterado. A ONG também mostra razão social, CNPJ e o cartão "Sobre a instituição".

Meus animais: grade de cards gerada em JavaScript a partir de um array, com uma faixa colorida, a patinha, o nome e uma lista com espécie, idade, porte, sexo, pelagem, cor dos olhos e RGA. Use 3 animais de exemplo: Caramelo (cão), Mimi (gato) e Pipoca (cão). O botão "+ Cadastrar animal" mostra um toast dizendo que essa tela é de outro integrante do grupo.

Minhas publicações: lista gerada de um array, com o chip do tipo (Desaparecido, Perdido ou Adoção), o título, a data e o chip de status (Encontrado em verde, Ativo em azul, Em análise em amarelo).

Notícias publicadas (ONG): cards das notícias da ONG, com categoria, data e local, e o botão "+ Publicar notícia" levando para #publicar.

Configurações: formulário para alterar a senha (senha atual, nova senha e confirmação, com validação e toast de sucesso); "Sair da conta", que mostra um toast e volta ao login; e a área de perigo "Excluir minha conta", que abre um diálogo de confirmação ("Cancelar" ou "Sim, excluir") e depois volta ao login.

1. Tela 4 – PUBLICAR NOTÍCIA
Alerta verde no topo: "Publicando como Instituto Patas do Leste (ONG verificada)", explicando que a área é exclusiva de ONGs verificadas e administradores.

Layout em duas colunas: o formulário à esquerda e a pré-visualização ao vivo à direita, que fica fixa ao rolar a página. No celular, as colunas ficam uma embaixo da outra.

Campos: título (máximo de 90 caracteres, com contador "0/90"), categoria (Feira de adoção, Campanha de vacinação, Campanha de castração ou Outros, cada uma com uma cor de chip), data do evento, horário (opcional), local, imagem de capa (upload lido com FileReader), resumo (máximo de 200 caracteres, com contador) e texto completo.

Card de pré-visualização: atualiza a cada tecla digitada, com capa 16:9 (mostra a patinha se não houver imagem), chip da categoria, título, 📅 data formatada em pt-BR (por exemplo, "sáb., 12 de dez. de 2026 · 9h"), 📍 local, resumo e o autor com o selo verde. Use textContent, nunca innerHTML, para o texto digitado pelo usuário.

Botões: "Salvar rascunho" mostra um toast. "Pré-visualizar" abre um diálogo com a notícia completa, incluindo o texto inteiro. "Publicar" valida os campos obrigatórios, mostra "Notícia publicada! Ela já aparece na Área Informativa.", limpa o formulário e reinicia a prévia.

1. Organização do código
Um único arquivo, com o CSS no <style> e o JavaScript no <script> no fim do <body>.

Separe CSS e JavaScript em blocos com comentários de título: variáveis de tema, base, cabeçalho, componentes, Login, Cadastro, Perfil e Publicar.

Comente as partes importantes em português, de forma simples, para estudantes entenderem e continuarem o projeto. Marque com comentários onde, no sistema real, os dados seriam enviados ao servidor ou viriam do banco de dados.

Teste o fluxo completo: login certo e errado, cadastro de Pessoa física e de ONG passando pelas 5 etapas, troca de abas e de perfil, e publicação com prévia.
# LONAS Online 3.0

A versão de referência é `0be2bdc`. O ramo `season` contém a atualização e os testes. Não usa serviços novos nem exige dependências adicionais em produção.

## 1. Mesa e animações
- [x] Rebordo com iluminação e sombra, mãos articuladas, moedas com relevo e som na revelação. O feltro, os lugares e os controlos continuam adaptáveis ao ecrã.
- [x] Modelos originais em Three.js pré-renderizados para WebP. As mãos usam 13 poses, com movimento reduzido opcional. A câmara é fixa.
- [x] Mantidos os acabamentos locais e a posição dos jogadores no duelo.

## 2. Continuidade e validação
- [x] Reconexão pela chave guardada neste navegador, incluindo após recarregar e após recuperar a rede. O servidor transfere a função de anfitrião após 20 segundos sem contacto quando há outro jogador ativo.
- [x] Validação de turno, ronda, sessão, inscrições, avatar da conta e ações do espectador. As moedas adversárias ficam ocultas até à revelação.
- [x] Limites de pedidos de entrada e reações. A gravação de resultados conserva uma cópia por partida e tenta novamente após falhas temporárias.
- [ ] As salas continuam em memória num único processo. Reiniciar o servidor interrompe jogos e elimina gravações pendentes. Não há deteção de conluio entre contas. O sistema de XP existente continua a incluir jogos com bots.

## 3. Modos e competição
- [x] Clássico, Relâmpago, Maratona e Taça mantidos. Pesquisa de adversário emparelha dois jogadores disponíveis. Assistir usa o código da sala.
- [x] Equipas de quatro jogadores alternam lugares entre equipas. Cada acerto dá um ponto à equipa. Sobrevivência começa com duas vidas, cada acerto retira uma aos restantes.
- [x] Eliminatórias de 8 ou 16, em duelos sucessivos. Um acerto decide cada duelo. Quem aguarda pode assistir. Salas privadas aceitam bots.
- [x] Eventos do calendário exigem 8 ou 16 inscritos, sem bots. Durante a primeira hora após o início, cada conta inscrita pode entrar. O último ingresso inicia os duelos. Sem substituição automática de faltosos. A árvore de resultados existe na sala. O calendário não é atualizado para terminado pelo servidor.
- [x] Top 50 diário, semanal e mensal em UTC. Ligas por XP acumulado ou do período selecionado. Bronze desde 0, Prata desde 300, Ouro desde 1 000, Diamante desde 3 000 e Lenda desde 10 000.
- [x] Amigos aceites podem consultar as últimas 30 partidas em comum. Desafiar gera um convite de 10 minutos. O amigo abre Ver desafio para preencher o código.

## 4. Conta e loja
- [x] Carteira por conta, saldo e inventário protegidos por permissões SQL. Compras e recompensas são processadas numa transação com bloqueio por jogador. Créditos e artigos locais antigos continuam no navegador e não são convertidos em saldo online.
- [x] A cada dia UTC é possível recolher 5 moedas pela visita, 10 por jogar, 15 por vencer e um baú de 20 após três jogos. O cálculo usa os resultados gravados. Sem dinheiro real.
- [x] Mesa violeta, moeda de gelo, mão cobre e avatar de raposa. Medalhas das conquistas existentes. A loja da conta aparece no painel de perfil.

## 5. Experiência
- [x] Ecrã inteiro, instalação nos navegadores compatíveis, música opcional e cinco reações. A aplicação instalada precisa de internet para jogar.
- [x] Português, inglês, espanhol e francês em Definições. A tradução cobre os fluxos principais. Conteúdos vindos da base de dados e algumas mensagens de erro podem manter a língua de origem.

## Verificações repetíveis
- `node --test` executa 13 testes em Node 24, com pedidos HTTP locais e autenticação simulada nos eventos.
- `python browser_test.py` usa Playwright e Chromium em /usr/bin/chromium, porta 3000 livre. Inclui larguras de 320, 390 e 1280 px, 2 a 10 lugares, interrupção de rede, idiomas, compra simulada e registo do service worker.
- `npm install --prefix db --no-save @electric-sql/pglite@0.6.3` e `node db/verify.mjs` testam a migração num PostgreSQL local em memória com utilizadores fictícios. Cobrem permissões, resgate repetido, saldo, compra, mudança de dia, classificação, convites, acesso a eventos e separação entre contas.
- A arte já está incluída. Para regenerar, usar `npm install --prefix /tmp/lbuild three@0.180.0 esbuild@0.25.12` e `python art/build.py` com Playwright e Chromium.

## Antes da publicação
1. Aplicar `db/season.sql` uma única vez num ambiente Supabase de ensaio com o esquema atual. O ficheiro cria duas tabelas e cinco funções sem reescrever contas, XP ou resultados anteriores.
2. Confirmar com contas de ensaio a gravação através de record_lonas_match, os privilégios, a atualização de saldo, os convites e um evento. Verificar instalação e ecrã inteiro em iOS e Android físicos.
3. Aplicar a migração no projeto de produção antes de integrar o ramo em main. O Render publica automaticamente. Usar o serviço existente e manter SUPABASE_SECRET_KEY apenas no servidor. Escolher uma altura sem jogos ativos.
4. Confirmar no site público um duelo e a abertura da loja. Se necessário, repor o código de 0be2bdc mantendo as tabelas novas para preservar saldos.

## 6. Atualização gráfica
- [x] Emblema de três moedas, tipografia dourada, fundo de feltro, menus de conta recolhíveis e disposição em duas colunas para computador.
- [x] Mãos maiores, realce do turno, estados de seleção e de resultado, iniciais na sala, prévias na loja e pódio nas classificações.
- [x] Com o mesmo ambiente de browser_test.py, executar `python responsive_test.py` para verificar a largura da página e dos botões em seis tamanhos, quatro línguas e três ecrãs.

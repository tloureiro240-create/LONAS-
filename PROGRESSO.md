# LONAS Online · feature/club

## Implementado e verificado localmente
- [x] Mesa oval de póquer e ecrã dedicado à partida. Duelo lado a lado, restantes salas com o jogador local em baixo. Testada a 320, 390 e 1280 px.
- [x] Taça por sala. O primeiro a ganhar três jogos vence. Voltar à sala encerra a série. A classificação dura enquanto o servidor mantiver a sala em memória.
- [x] Modos Relâmpago (1 vitória, 5 s) e Maratona (5 vitórias, 30 s). O clássico mantém 3 vitórias e 15 s.
- [x] Seis missões com 10 moedas cada. A loja permite comprar e equipar três acabamentos. Histórico, saldo e escolhas são locais, partilhados por quem usa o mesmo perfil do navegador e editáveis pelo utilizador. Sem valor monetário.
- [x] Traduções dos modos, taça e loja em português, inglês e espanhol.
- [x] Perspetiva CSS nas mãos SVG e rotação das moedas com suporte para movimento reduzido.
- [x] Inscrições filtradas por conta e calendário de eventos ativos. Classificação por XP com desempate por vitórias e identificador. Falhas nos painéis sociais deixam a sessão intacta.
- [x] Limite de frequência no chat, cabeçalhos de segurança e rejeição de pedidos cross-site identificados pelo navegador.

## Publicação
1. Com Node 24, executar `node --test`. Com Python, Playwright e Chromium em /usr/bin/chromium, executar `python browser_test.py` com a porta 3000 livre.
2. Antes de publicar, testar duas contas de ensaio num ambiente separado. Confirmar inscrição, cancelamento e gravação única por partida na função record_lonas_match. A integração local simula o Supabase. Verificar políticas de acesso na base de dados.
3. Publicar o conjunto completo, incluindo modes.js, com `node server.js`. Manter SUPABASE_SECRET_KEY apenas no servidor. Não há migrações. Programar o reinício fora de jogos ativos, pois as salas residem em memória.
4. Em caso de regressão, repor a versão 62be309.

## Ainda pendente
- [ ] Ligar o calendário a eliminatórias entre salas com resultados persistentes.
- [ ] Sincronizar inventário e recompensas por conta com validação no servidor.
- [ ] Modelos tridimensionais articulados e tradução integral da interface.
- [ ] Validar a integração real e publicar.

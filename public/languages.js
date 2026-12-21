// Source strings stay in Portuguese. Translate text nodes only, never HTML or form values.
const phrases = `
Entrar no torneio|Join tournament|Entrar en el torneo|Rejoindre le tournoi
Aguarda o início do torneio|Wait for the start|Espera al inicio|Attends le début
Inscritos presentes|Players present|Inscritos presentes|Inscrits présents
O evento requer 8 ou 16 inscritos|Event requires 8 or 16 entries|Se necesitan 8 o 16 inscritos|Il faut 8 ou 16 inscrits
Ver desafio|Check invitation|Ver desafío|Voir le défi
Sem convite ativo|No active invitation|Sin invitación activa|Aucune invitation
Convite enviado|Invitation sent|Invitación enviada|Invitation envoyée
Partilhar convite|Share invitation|Compartir invitación|Partager l’invitation
Copiar código|Copy code|Copiar código|Copier le code
Código copiado!|Code copied!|¡Código copiado!|Code copié !
Convite copiado!|Invitation copied!|¡Invitación copiada!|Invitation copiée !
Partilha manualmente o código|Share this code|Comparte este código|Partage ce code
Cria uma sala primeiro|Create a room first|Primero crea una sala|Crée d’abord une salle
Cria uma sala privada|Create a private room|Crea una sala privada|Crée une salle privée
Adicionar|Add|Añadir|Ajouter
Aceitar|Accept|Aceptar|Accepter
Recusar|Decline|Rechazar|Refuser
Amigos|Friends|Amigos|Amis
Pendente|Pending|Pendiente|En attente
Nenhum jogador encontrado|No players found|No se encontró ningún jugador|Aucun joueur trouvé
Planeado|Planned|Previsto|Prévu
Inscrições abertas|Registration open|Inscripción abierta|Inscriptions ouvertes
Em curso|In progress|En curso|En cours
Terminado|Finished|Finalizado|Terminé
Inscrito|Registered|Inscrito|Inscrit
Jogar|Play|Jugar|Jouer
Ganhar|Win|Ganar|Gagner
Usar|Equip|Usar|Équiper
Prata|Silver|Plata|Argent
Ouro|Gold|Oro|Or
Diamante|Diamond|Diamante|Diamant
Lenda|Legend|Leyenda|Légende
Verde|Green|Verde|Vert
Azul|Blue|Azul|Bleu
Bordô|Burgundy|Burdeos|Bordeaux
vitórias|wins|victorias|victoires
derrotas|losses|derrotas|défaites
VITÓRIA|VICTORY|VICTORIA|VICTOIRE
Esconder|Hide|Ocultar|Cacher
Palpite de|Guess|Predecir|Estimer
Mão aberta com|Open hand with|Mano abierta con|Main ouverte avec
Mão fechada|Closed hand|Mano cerrada|Main fermée
A aguardar|Waiting|Esperando|En attente
Aguarda|Wait|Espera|Attends
A observar|Watching|Observando|Observation
Equipa|Team|Equipo|Équipe
acertou|guessed correctly|acertó|a trouvé
Ninguém acertou|No correct guess|Nadie acertó|Personne n’a trouvé
Sem partidas|No games|Sin partidas|Aucune partie
Histórico indisponível|History unavailable|Historial no disponible|Historique indisponible
Classificação indisponível|Leaderboard unavailable|Clasificación no disponible|Classement indisponible
Classificação|Ranking|Clasificación|Classement
Loja|Shop|Tienda|Boutique
Não foi possível atualizar.|Could not refresh.|No se pudo actualizar.|Actualisation impossible.
Saldo insuficiente|Insufficient balance|Saldo insuficiente|Solde insuffisant
Missão incompleta|Mission incomplete|Misión incompleta|Mission incomplète
Objetivo fixo|Fixed goal|Objetivo fijo|Objectif fixe
Não é possível iniciar|Cannot start game|No se puede iniciar|Impossible de commencer
Não é possível adicionar bot|Cannot add a bot|No se puede añadir un bot|Impossible d’ajouter un robot
Não é possível remover bot|Cannot remove a bot|No se puede quitar el bot|Impossible de retirer le robot
Equipas requer 4 jogadores|Teams require 4 players|Se necesitan 4 jugadores|Il faut 4 joueurs
São precisos 8 ou 16 jogadores|Requires 8 or 16 players|Se necesitan 8 o 16 jugadores|Il faut 8 ou 16 joueurs
Aguarda o anfitrião|Wait for host|Espera al anfitrión|Attends l’hôte
Aguarda um momento|Please wait|Espera un momento|Patiente un instant
Ronda terminada|Round over|Ronda terminada|Manche terminée
Conta já está nesta sala|Account already in room|Cuenta ya en la sala|Compte déjà dans la salle
Sessão da conta expirada|Session expired|Sesión caducada|Session expirée
Introduz o e-mail.|Enter your email.|Introduce tu correo.|Saisis ton adresse e-mail.
Usa pelo menos 8 caracteres.|Use at least 8 characters.|Usa al menos 8 caracteres.|Utilise au moins 8 caractères.
Confirma o e-mail para ativar a conta.|Confirm your email to activate the account.|Confirma el correo para activar la cuenta.|Confirme ton adresse pour activer le compte.
Se a conta existir, receberás um e-mail de recuperação.|If the account exists, we’ll email a reset link.|Si existe la cuenta, recibirás un correo de recuperación.|Si le compte existe, tu recevras un e-mail de récupération.
Sessão expirada. Entra novamente.|Session expired. Sign in again.|Sesión caducada. Vuelve a entrar.|Session expirée. Reconnecte-toi.
Ligação à conta interrompida. Recarrega a página para tentar novamente.|Connection lost. Reload to try again.|Conexión perdida. Recarga la página.|Connexion perdue. Recharge la page.
Ligação interrompida. A tentar reconectar…|Connection lost. Reconnecting…|Conexión perdida. Reconectando…|Connexion perdue. Reconnexion…
No menu do navegador, escolhe Adicionar ao ecrã principal.|Choose Add to Home Screen in your browser.|Elige Añadir a pantalla de inicio en el navegador.|Sélectionne Sur l’écran d’accueil dans ton navigateur.
O JOGO DAS TRÊS MOEDAS|THE THREE COIN GAME|EL JUEGO DE LAS TRES MONEDAS|LE JEU DES TROIS PIÈCES
A tua conta LONAS|Your LONAS account|Tu cuenta LONAS|Ton compte LONAS
Joga como convidado ou entra na tua conta.|Play as a guest or sign in.|Juega como invitado o inicia sesión.|Joue en invité ou connecte-toi.
Palavra-passe (mínimo 8 caracteres)|Password (8 characters minimum)|Contraseña (mínimo 8 caracteres)|Mot de passe (8 caractères minimum)
Entrar|Sign in|Iniciar sesión|Connexion
Criar conta|Sign up|Crear cuenta|Créer un compte
Recuperar palavra-passe|Reset password|Recuperar contraseña|Réinitialiser le mot de passe
Terminar sessão|Sign out|Cerrar sesión|Déconnexion
Sessão iniciada|Signed in|Sesión iniciada|Connecté
Conta ligada|Signed in|Conectado|Connecté
Três moedas. Um vencedor.|Three coins. One winner.|Tres monedas. Un ganador.|Trois pièces. Un vainqueur.
Desafia os teus amigos e adivinha o total de moedas.|Challenge friends and guess the coin total.|Desafía a tus amigos y adivina el total de monedas.|Défie tes amis et devine le nombre de pièces.
Criar sala|Create room|Crear sala|Créer une salle
Encontrar sala|Find room|Buscar sala|Trouver une salle
Cria a tua sala|Create your room|Crea tu sala|Crée ta salle
Encontra a sala de um amigo|Find a friend's room|Busca la sala de un amigo|Trouve la salle d’un ami
O teu nome|Your name|Tu nombre|Ton nom
O código será gerado automaticamente.|A code will be generated automatically.|El código se generará automáticamente.|Le code sera généré automatiquement.
Código de 6 números|6-digit code|Código de 6 cifras|Code à 6 chiffres
Entrar na sala|Join room|Entrar en la sala|Rejoindre
Encontrar adversário|Find opponent|Buscar rival|Trouver un adversaire
À procura de adversário…|Looking for an opponent…|Buscando rival…|Recherche en cours…
Assistir|Watch|Observar|Regarder
Treino rápido|Quick practice|Entrenamiento rápido|Entraînement rapide
Joga imediatamente contra um bot.|Play against a bot now.|Juega contra un bot.|Joue contre un robot.
Fácil|Easy|Fácil|Facile
Difícil|Hard|Difícil|Difficile
As tuas estatísticas|Your stats|Tus estadísticas|Tes statistiques
Conquistas|Achievements|Logros|Succès
Primeira partida|First game|Primera partida|Première partie
Primeira vitória|First win|Primera victoria|Première victoire
Taxa de vitórias|Win rate|Tasa de victorias|Taux de victoire
Nível|Level|Nivel|Niveau
Vitórias|Wins|Victorias|Victoires
Derrotas|Losses|Derrotas|Défaites
Partidas|Games|Partidas|Parties
Vitória|Win|Victoria|Victoire
Derrota|Loss|Derrota|Défaite
Histórico de partidas|Game history|Historial de partidas|Historique
Ainda não jogaste nenhuma partida.|No games yet.|Aún no has jugado.|Aucune partie jouée.
Como jogar?|How to play?|¿Cómo jugar?|Comment jouer ?
Escolhe as moedas que vais esconder e tenta adivinhar o total de todos os jogadores. Quem acerta fica a salvo. Os últimos dois disputam um duelo à melhor de cinco: ganha quem conseguir três vitórias.|Hide coins and guess everyone's total. A correct guess makes you safe. The last two play a best-of-five duel. First to three wins.|Esconde monedas y adivina el total de todos. Quien acierta se salva. Los dos últimos juegan al mejor de cinco. Gana quien consiga tres victorias.|Cache des pièces et devine le total. Si tu trouves, tu es sauvé. Les deux derniers jouent en trois manches gagnantes.
SALA DE ESPERA|WAITING ROOM|SALA DE ESPERA|SALLE D’ATTENTE
Sala de espera|Waiting room|Sala de espera|Salle d’attente
Partilha o código com os teus amigos.|Share the code with friends.|Comparte el código con tus amigos.|Partage le code avec tes amis.
Tempo por jogada|Turn timer|Tiempo por turno|Temps par tour
Sem limite|Unlimited|Sin límite|Illimité
Vitórias para ganhar o duelo|Wins needed|Victorias necesarias|Victoires requises
Adicionar bot|Add bot|Añadir bot|Ajouter un robot
Remover|Remove|Quitar|Retirer
Iniciar partida|Start game|Iniciar partida|Commencer
A aguardar o anfitrião|Waiting for host|Esperando al anfitrión|En attente de l’hôte
Sair neste dispositivo|Leave on this device|Salir en este dispositivo|Quitter sur cet appareil
Equipas 2 × 2|Teams 2 × 2|Equipos 2 × 2|Équipes 2 × 2
Sobrevivência|Survival|Supervivencia|Survie
Eliminatórias|Knockout|Eliminatorias|Élimination
8 ou 16 jogadores · Duelos sucessivos até à final. Podes completar com bots.|8 or 16 players · Duels until the final. Bots allowed.|8 o 16 jugadores · Duelos hasta la final. Se permiten bots.|8 ou 16 joueurs · Duels jusqu’à la finale. Robots acceptés.
4 jogadores · Lugares 1 e 3 contra 2 e 4.|4 players · Seats 1 and 3 vs 2 and 4.|4 jugadores · 1 y 3 contra 2 y 4.|4 joueurs · 1 et 3 contre 2 et 4.
2 vidas por jogador. Cada acerto tira uma vida aos outros.|2 lives each. A hit costs everyone else one life.|2 vidas por jugador. Un acierto quita una vida al resto.|2 vies chacun. Une bonne réponse coûte une vie aux autres.
Código|Code|Código|Code
Copiar|Copy|Copiar|Copier
Partilhar|Share|Compartir|Partager
Sala|Room|Sala|Salle
RONDA|ROUND|RONDA|MANCHE
Ronda|Round|Ronda|Manche
DUELO FINAL|FINAL DUEL|DUELO FINAL|DUEL FINAL
GRANDE FINAL|GRAND FINAL|GRAN FINAL|GRANDE FINALE
MELHOR DE|BEST OF|AL MEJOR DE|AU MEILLEUR DE
PRIMEIRO A|FIRST TO|PRIMERO EN LOGRAR|PREMIER À
VITÓRIAS|WINS|VICTORIAS|VICTOIRES
A escolher|Choosing|Eligiendo|Choisit
Pronto|Ready|Listo|Prêt
A salvo|Safe|A salvo|Sauvé
PASSO 1 · ESCOLHE AS TUAS MOEDAS|STEP 1 · PICK YOUR COINS|PASO 1 · ELIGE TUS MONEDAS|ÉTAPE 1 · CHOISIS TES PIÈCES
PASSO 2 · DÁ O TEU PALPITE|STEP 2 · MAKE YOUR GUESS|PASO 2 · ADIVINA EL TOTAL|ÉTAPE 2 · DEVINE LE TOTAL
AGUARDA OS OUTROS JOGADORES|WAITING FOR PLAYERS|ESPERA A LOS DEMÁS|ATTENDS LES AUTRES
AGUARDA A TUA VEZ|WAIT FOR YOUR TURN|ESPERA TU TURNO|ATTENDS TON TOUR
Tempo restante|Time left|Tiempo restante|Temps restant
ESCOLHA|PICK|ELIGE|CHOIX
PALPITE|GUESS|TOTAL|TOTAL
Moedas|Coins|Monedas|Pièces
Palpite|Guess|Total|Total
Quantas moedas vais esconder na mão?|How many coins will you hide?|¿Cuántas monedas esconderás?|Combien de pièces cacher ?
Quantas moedas têm todos os jogadores juntos?|How many coins in total?|¿Cuántas monedas hay en total?|Combien de pièces en tout ?
A tua escolha é secreta|Your choice is secret|Tu elección es secreta|Choix secret
Na primeira ronda: 1 a 3 moedas.|First round: 1 to 3 coins.|Primera ronda: 1 a 3 monedas.|Premier tour : 1 à 3 pièces.
Aguarda a escolha das moedas|Waiting for coins|Espera la elección|En attente des pièces
O teu palpite|Your guess|Tu apuesta|Ton choix
É a tua vez de dar o palpite!|Your turn to guess!|¡Te toca adivinar!|À toi de deviner !
Vez de|Turn of|Turno de|Tour de
Escolheste|You chose|Elegiste|Tu as choisi
moedas|coins|monedas|pièces
A observar a partida|Watching game|Observando partida|Partie en cours
Modo espectador|Spectator|Espectador|Spectateur
Todas as mãos vazias!|All hands empty!|¡Todas las manos vacías!|Toutes les mains sont vides !
Próxima ronda|Next round|Siguiente ronda|Manche suivante
Próximo duelo automático…|Next duel starting…|Siguiente duelo…|Duel suivant…
A aguardar próxima ronda|Waiting for next round|Esperando la siguiente ronda|En attente de la manche suivante
Desforra imediata|Rematch|Revancha|Revanche
Voltar à sala|Back to room|Volver a la sala|Retour à la salle
venceu o jogo|wins the game|ganó la partida|gagne la partie
venceu esta partida|wins this round|ganó la ronda|gagne la manche
Ninguém acertou nesta partida|No correct guess|Nadie acertó|Personne n’a trouvé
Definições|Settings|Ajustes|Réglages
Mesa|Table|Mesa|Table
Tom das mãos|Skin tone|Tono de piel|Teint
Claro|Light|Claro|Clair
Médio|Medium|Medio|Moyen
Escuro|Dark|Oscuro|Foncé
Alto contraste|High contrast|Alto contraste|Contraste élevé
Reduzir animações|Reduce motion|Reducir movimiento|Réduire les animations
Texto maior|Large text|Texto grande|Grand texte
Vibração|Vibration|Vibración|Vibration
Testar som|Test sound|Probar sonido|Tester le son
Música ambiente|Ambient music|Música ambiental|Musique d’ambiance
Ecrã inteiro|Fullscreen|Pantalla completa|Plein écran
Instalar|Install|Instalar|Installer
Fechar|Close|Cerrar|Fermer
Loja da conta|Account shop|Tienda de la cuenta|Boutique du compte
Missões diárias|Daily missions|Misiones diarias|Missions du jour
Visita|Visit|Visita|Visite
Baú|Chest|Cofre|Coffre
Mesa violeta|Violet table|Mesa violeta|Table violette
Moeda de gelo|Ice coin|Moneda de hielo|Pièce de glace
Mão cobre|Copper hand|Mano cobre|Main cuivrée
Retirar|Unequip|Quitar|Retirer
Classificações|Leaderboards|Clasificaciones|Classements
Hoje|Today|Hoy|Aujourd’hui
Semana|Week|Semana|Semaine
Mês|Month|Mes|Mois
Classificação mundial|World ranking|Clasificación mundial|Classement mondial
Progresso online|Online progress|Progreso en línea|Progression en ligne
Amigos|Friends|Amigos|Amis
Procurar|Search|Buscar|Chercher
Nome do jogador|Player name|Nombre del jugador|Nom du joueur
Confrontos|Past games|Enfrentamientos|Rencontres
Desafiar|Challenge|Desafiar|Défier
Torneios|Tournaments|Torneos|Tournois
Ainda não existem torneios agendados.|No tournaments scheduled.|No hay torneos programados.|Aucun tournoi prévu.
Cancelar inscrição|Unregister|Cancelar inscripción|Se désinscrire
Inscrever-me|Register|Inscribirme|S’inscrire
Escreve o teu nome|Enter your name|Escribe tu nombre|Entre ton nom
Sala indisponível|Room unavailable|Sala no disponible|Salle indisponible
Escolha inválida|Invalid choice|Elección no válida|Choix invalide
Palpite inválido|Invalid guess|Total no válido|Total invalide
Sessão inválida|Invalid session|Sesión no válida|Session invalide
`
  .trim()
  .split("\n")
  .map((line) => line.split("|"));
const originals = new WeakMap();
const translations = new Map(phrases.map((row) => [row[0], row]));
const phrasePattern = new RegExp(
  "(?<![\\\\p{L}])(" +
    phrases
      .map((row) => row[0])
      .sort((a, b) => b.length - a.length)
      .map((x) => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
      .join("|") +
    ")(?![\\\\p{L}])",
  "gu",
);
function translateText(value) {
  const index = ["pt", "en", "es", "fr"].indexOf(prefs.clubLang);
  if (index < 1) return value;
  return value.replace(phrasePattern, (key) => translations.get(key)[index]);
}
function localize(root) {
  if (root.nodeType === 3) {
    if (
      !root.parentElement ||
      root.parentElement.closest("script,style,.player b,[translate=no]")
    )
      return;
    const last = originals.get(root);
    const src = last?.output === root.data ? last.src : root.data;
    const output = translateText(src);
    originals.set(root, { src, output });
    if (output !== root.data) root.data = output;
    return;
  }
  if (root.nodeType !== 1) return;
  for (const attr of ["placeholder", "aria-label", "title"]) {
    if (!root.hasAttribute(attr)) continue;
    const key = "data-original-" + attr;
    if (!root.hasAttribute(key))
      root.setAttribute(key, root.getAttribute(attr));
    root.setAttribute(attr, translateText(root.getAttribute(key)));
  }
  for (const child of root.childNodes) localize(child);
}
function language(code) {
  savePref("clubLang", code);
  document.documentElement.lang = code;
  document.getElementById("language").value = code;
  if (s) render();
  else if (document.getElementById("club")) showClub();
  localize(document.body);
}
language(prefs.clubLang || "pt");
new MutationObserver((events) => {
  for (const change of events) {
    if (change.type === "characterData") localize(change.target);
    for (const node of change.addedNodes) localize(node);
  }
}).observe(document.body, {
  childList: true,
  subtree: true,
  characterData: true,
});

// =============================================================
//  QUÊTES DU JOUR & TROPHÉES
//  stat = compteur suivi par le jeu · goal = objectif
// =============================================================
export const DAILY_POOL = [
  { id: 'feed', stat: 'fed', goal: 3, text: 'Nourris {n} habitants', icon: '🍽️', coins: 40, xp: 30 },
  { id: 'talk', stat: 'talked', goal: 4, text: 'Discute {n} fois', icon: '💬', coins: 30, xp: 25 },
  { id: 'gift', stat: 'gifts', goal: 1, text: 'Offre {n} cadeau', icon: '🎁', coins: 40, xp: 30 },
  { id: 'play', stat: 'games', goal: 2, text: 'Joue {n} mini-jeux', icon: '🎮', coins: 50, xp: 35 },
  { id: 'wish', stat: 'wishes', goal: 1, text: 'Exauce {n} envie', icon: '🌟', coins: 50, xp: 40 },
  { id: 'wish2', stat: 'wishes', goal: 2, text: 'Exauce {n} envies', icon: '🌟', coins: 80, xp: 60 },
  { id: 'visit', stat: 'visits', goal: 3, text: 'Visite {n} lieux', icon: '🗺️', coins: 25, xp: 20 },
  { id: 'dress', stat: 'dressed', goal: 1, text: 'Relooke {n} personne', icon: '👗', coins: 35, xp: 25 },
  { id: 'find', stat: 'finds', goal: 4, text: 'Ramasse {n} trouvailles ✨', icon: '✨', coins: 30, xp: 25 },
  { id: 'buy', stat: 'bought', goal: 2, text: 'Achète {n} objets', icon: '🛍️', coins: 30, xp: 20 },
  { id: 'deco', stat: 'decorated', goal: 1, text: 'Décore {n} chambre', icon: '🛋️', coins: 40, xp: 30 },
];

// Trophées (objectifs long terme)
export const ACHIEVEMENTS = [
  { id: 'a-feed10', stat: 'fed', goal: 10, name: 'Cantine de l\'île', icon: '🍕', coins: 100 },
  { id: 'a-feed50', stat: 'fed', goal: 50, name: 'Grand chef', icon: '👩‍🍳', coins: 300 },
  { id: 'a-talk25', stat: 'talked', goal: 25, name: 'Pipelette', icon: '💬', coins: 120 },
  { id: 'a-wish10', stat: 'wishes', goal: 10, name: 'Bonne fée', icon: '🧚', coins: 200 },
  { id: 'a-games10', stat: 'games', goal: 10, name: 'Gamer', icon: '🕹️', coins: 150 },
  { id: 'a-bff', stat: 'bffs', goal: 1, name: 'Amitié éternelle', icon: '🤝', coins: 150 },
  { id: 'a-couple', stat: 'couples', goal: 1, name: 'Cupidon', icon: '💘', coins: 200 },
  { id: 'a-reconcile', stat: 'reconciled', goal: 3, name: 'Casque bleu', icon: '🕊️', coins: 150 },
  { id: 'a-likes', stat: 'likesFound', goal: 10, name: 'Détective du goût', icon: '🔍', coins: 150 },
  { id: 'a-finds30', stat: 'finds', goal: 30, name: 'Chasseur de trésors', icon: '💎', coins: 150 },
  { id: 'a-streak3', stat: 'streakBest', goal: 3, name: '3 jours d\'affilée', icon: '🔥', coins: 150 },
];

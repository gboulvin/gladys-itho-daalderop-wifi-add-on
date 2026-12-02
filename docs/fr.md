# Itho Daalderop (WiFi add-on)

Pilotez votre ventilation Itho Daalderop en local grâce à son module WiFi.

## Installation

Dans Gladys, ouvrez **Intégrations**, puis le store des intégrations externes. Cherchez **Itho Daalderop (WiFi add-on)** et cliquez sur **Installer**. Attendez le démarrage du conteneur.

## Configuration

Ouvrez l'onglet **Configuration** et saisissez l'**adresse** (IP ou nom) du module WiFi sur votre réseau local. Renseignez l'identifiant et le mot de passe seulement si vous avez protégé l'interface web du module. Utilisez le bouton **Tester la connexion**, puis enregistrez. L'intervalle de rafraîchissement est d'une minute au minimum.

## Utilisation

L'intégration crée un appareil, **Itho ventilation**, avec la vitesse du ventilateur (0-100 %), le mode de ventilation (auto, bas, moyen, haut, minuteries, absent, cuisine 30/60 min), ainsi que la température et l'humidité si votre unité les fournit. Tout reste sur votre réseau local : il n'y a pas de cloud. Le module est joint par son API HTTP `api.html` (`currentspeed`, `ithostatus`, `command`, `speed`). Le module ne rapporte pas le préréglage en cours : le mode affiche le dernier envoyé depuis Gladys.

## Scènes et tableaux de bord

**Déclencheurs** : _Niveau de ventilation modifié_ (bas, moyen ou haut, avec la vitesse en variable) et _Connexion modifiée_ (en ligne ou injoignable). **Actions** : _Régler le mode de ventilation_, _Régler la vitesse du ventilateur_ (0-100 %) et _Lire l'unité maintenant_. **Widget** : _Ventilation_ montre la vitesse en direct, l'état de la connexion et des préréglages en un geste (auto, bas, moyen, haut).

## Aide

Une question ou un problème ? Demandez sur le [forum de la communauté Gladys](https://community.gladysassistant.com) ou ouvrez une issue sur le [dépôt GitHub](https://github.com/gboulvin/gladys-itho-daalderop-wifi-add-on/issues).

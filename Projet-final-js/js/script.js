// BabiBNB - Script de gestion des offres avec persistance des données
(function() {
  'use strict';

  // Clé pour le stockage local
  const STORAGE_KEY = 'babibnb_offres';

  // Fonction pour charger les offres depuis le stockage
  function chargerOffres() {
    const offresStockees = localStorage.getItem(STORAGE_KEY);
    if (offresStockees) {
      try {
        return JSON.parse(offresStockees);
      } catch (e) {
        console.error('Erreur lors du chargement des offres:', e);
        return obtenirOffresParDefaut();
      }
    }
    return obtenirOffresParDefaut();
  }

  // Fonction pour obtenir les offres par défaut
  function obtenirOffresParDefaut() {
    return [
      {
        id: 1,
        type: 'Studio',
        titre: 'reiciendis consectetur nulla',
        details: 'Nemo nesciunt rerum magni impedit doloremque ab dolore. Cupiditate dicta iste. Facere eos magnam quo...',
        photo: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=500&h=350&fit=crop',
        prix: 300000,
        commune: 'Cocody',
        emplacement: 'Angré'
      },
      {
        id: 2,
        type: 'Studio',
        titre: 'Studio Mbadon',
        details: 'Bien situé...',
        photo: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=500&h=350&fit=crop',
        prix: 150000,
        commune: 'Yopougon',
        emplacement: 'Mbadon'
      },
      {
        id: 3,
        type: 'Appartement',
        titre: '3 pièces Angré 8e tranche',
        details: 'Bien situé et avec beaucoup d\'avantages...',
        photo: 'https://images.unsplash.com/photo-1493809842364-78817add7ffb?w=500&h=350&fit=crop',
        prix: 800000,
        commune: 'Cocody',
        emplacement: 'Angré 8e tranche'
      }
    ];
  }

  // Fonction pour sauvegarder les offres dans le stockage
  function sauvegarderOffres(offres) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(offres));
    } catch (e) {
      console.error('Erreur lors de la sauvegarde des offres:', e);
    }
  }

  // Charger les offres au démarrage
  let offres = chargerOffres();

  // Fonction pour formater le prix
  function formaterPrix(prix) {
    return new Intl.NumberFormat('fr-FR').format(prix) + ' FCFA';
  }

  // Fonction pour tronquer le texte
  function tronquerTexte(texte, longueur = 50) {
    if (texte.length <= longueur) return texte;
    return texte.substring(0, longueur) + '...';
  }

  // Fonction pour mettre à jour le compteur d'offres
  function mettreAJourCompteur() {
    const compteurs = document.querySelectorAll('.bg-blue-600.text-white.text-xs');
    compteurs.forEach(compteur => {
      compteur.textContent = offres.length;
    });
  }

  // Fonction pour synchroniser toutes les offres sur la page principale
  function synchroniserPagePrincipale() {
    const conteneurPrincipal = document.querySelector('.grid.gap-6.mb-6.md\\:grid-cols-2.lg\\:grid-cols-3');
    if (!conteneurPrincipal) return;

    // Vider le conteneur
    conteneurPrincipal.innerHTML = '';

    // Ajouter toutes les offres
    offres.forEach(offre => {
      const carteOffre = document.createElement('div');
      carteOffre.className = 'bg-white border border-gray-200 rounded-lg shadow card-hover p-5';
      carteOffre.setAttribute('data-offre-id', offre.id);
      carteOffre.innerHTML = `
        <a href="#">
          <h5 class="mb-2 text-2xl font-bold tracking-tight text-gray-900">
            ${offre.titre}
          </h5>
        </a>
        <p class="mb-3 font-normal text-gray-700">
          ${offre.details}
        </p>
        <a href="#">
          <img
            class="w-full h-64 object-cover"
            src="${offre.photo}"
            alt="${offre.titre}"
            onerror="this.src='https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=500&h=350&fit=crop'"
          />
        </a>
        <div class="p-5">
          <p class="text-2xl font-bold text-gray-900">Prix: ${formaterPrix(offre.prix)}</p>
        </div>
      `;
      conteneurPrincipal.appendChild(carteOffre);
    });
  }

  // Fonction pour afficher les offres (panneau de gestion)
  function afficherOffres() {
    const conteneurOffres = document.querySelector('.lg\\:col-span-1 .space-y-4');
    if (!conteneurOffres) return;

    conteneurOffres.innerHTML = '';

    offres.forEach((offre) => {
      const carteOffre = document.createElement('div');
      carteOffre.className = 'bg-white border border-gray-200 rounded-lg shadow p-4';
      carteOffre.innerHTML = `
        <h5 class="mb-2 text-lg font-bold text-gray-900">
          ${offre.titre}
        </h5>
        <p class="mb-2 text-sm text-gray-700">
          ${tronquerTexte(offre.details)}
        </p>
        <p class="mb-3 text-lg font-bold text-gray-900">
          Prix: ${formaterPrix(offre.prix)}
        </p>
        <div class="flex gap-2">
          <button
            type="button"
            class="btn-supprimer text-white bg-red-600 hover:bg-red-700 focus:ring-4 focus:ring-red-300 font-medium rounded-lg text-xs px-3 py-1.5"
            data-id="${offre.id}"
          >
            Supprimer
          </button>
          <button
            type="button"
            class="btn-modifier text-white bg-blue-600 hover:bg-blue-700 focus:ring-4 focus:ring-blue-300 font-medium rounded-lg text-xs px-3 py-1.5"
            data-id="${offre.id}"
          >
            Modifier
          </button>
        </div>
      `;

      conteneurOffres.appendChild(carteOffre);
    });

    // Ajouter les écouteurs d'événements pour les boutons
    ajouterEcouteursSupprimer();
    ajouterEcouteursModifier();
  }

  // Fonction pour ajouter les écouteurs sur les boutons supprimer
  function ajouterEcouteursSupprimer() {
    const boutonsSuppression = document.querySelectorAll('.btn-supprimer');
    boutonsSuppression.forEach(bouton => {
      bouton.addEventListener('click', function() {
        const id = parseInt(this.getAttribute('data-id'));
        supprimerOffre(id);
      });
    });
  }

  // Fonction pour ajouter les écouteurs sur les boutons modifier
  function ajouterEcouteursModifier() {
    const boutonsModifier = document.querySelectorAll('.btn-modifier');
    boutonsModifier.forEach(bouton => {
      bouton.addEventListener('click', function() {
        const id = parseInt(this.getAttribute('data-id'));
        modifierOffre(id);
      });
    });
  }

  // Fonction pour supprimer une offre
  function supprimerOffre(id) {
    if (confirm('Êtes-vous sûr de vouloir supprimer cette offre ?')) {
      offres = offres.filter(offre => offre.id !== id);
      sauvegarderOffres(offres);
      afficherOffres();
      mettreAJourCompteur();
      afficherNotification('Offre supprimée avec succès', 'success');
    }
  }

  // Fonction pour modifier une offre
  function modifierOffre(id) {
    const offre = offres.find(o => o.id === id);
    if (offre) {
      // Remplir le formulaire avec les données de l'offre
      document.getElementById('type').value = offre.type;
      document.getElementById('titre').value = offre.titre;
      document.getElementById('details').value = offre.details;
      document.getElementById('photo').value = offre.photo;
      document.getElementById('prix').value = offre.prix;
      document.getElementById('commune').value = offre.commune;
      document.getElementById('emplacement').value = offre.emplacement;

      // Changer le texte du bouton
      const boutonSubmit = document.querySelector('form button[type="submit"]');
      boutonSubmit.textContent = 'Mettre à jour l\'offre';
      boutonSubmit.setAttribute('data-mode', 'modifier');
      boutonSubmit.setAttribute('data-id', id);

      // Faire défiler vers le formulaire
      document.querySelector('.lg\\:col-span-2').scrollIntoView({ 
        behavior: 'smooth', 
        block: 'start' 
      });
    }
  }

  // Fonction pour réinitialiser le formulaire
  function reinitialiserFormulaire() {
    const formulaire = document.querySelector('form');
    if (formulaire) {
      formulaire.reset();
      
      const boutonSubmit = formulaire.querySelector('button[type="submit"]');
      if (boutonSubmit) {
        boutonSubmit.textContent = 'Publier l\'offre';
        boutonSubmit.removeAttribute('data-mode');
        boutonSubmit.removeAttribute('data-id');
      }
    }
  }

  // Fonction pour afficher une notification
  function afficherNotification(message, type = 'success') {
    const notification = document.createElement('div');
    notification.className = `fixed top-4 right-4 z-50 p-4 rounded-lg shadow-lg ${
      type === 'success' ? 'bg-green-500' : 'bg-red-500'
    } text-white font-medium`;
    notification.textContent = message;

    document.body.appendChild(notification);

    setTimeout(() => {
      notification.remove();
    }, 3000);
  }

  // Fonction pour générer un nouvel ID
  function genererNouvelId() {
    return offres.length > 0 ? Math.max(...offres.map(o => o.id)) + 1 : 1;
  }

  // Gestionnaire de soumission du formulaire
  function gererSoumissionFormulaire(e) {
    e.preventDefault();

    const type = document.getElementById('type').value;
    const titre = document.getElementById('titre').value;
    const details = document.getElementById('details').value;
    const photo = document.getElementById('photo').value;
    const prix = parseInt(document.getElementById('prix').value);
    const commune = document.getElementById('commune').value;
    const emplacement = document.getElementById('emplacement').value;

    // Validation
    if (!type || !titre || !details || !photo || !prix || !commune || !emplacement) {
      afficherNotification('Veuillez remplir tous les champs', 'error');
      return;
    }

    const boutonSubmit = e.target.querySelector('button[type="submit"]');
    const mode = boutonSubmit.getAttribute('data-mode');
    const id = boutonSubmit.getAttribute('data-id');

    if (mode === 'modifier' && id) {
      // Mise à jour d'une offre existante
      const index = offres.findIndex(o => o.id === parseInt(id));
      if (index !== -1) {
        offres[index] = {
          ...offres[index],
          type,
          titre,
          details,
          photo,
          prix,
          commune,
          emplacement
        };
        sauvegarderOffres(offres);
        afficherNotification('Offre mise à jour avec succès', 'success');
      }
    } else {
      // Ajout d'une nouvelle offre
      const nouvelleOffre = {
        id: genererNouvelId(),
        type,
        titre,
        details,
        photo,
        prix,
        commune,
        emplacement
      };

      offres.unshift(nouvelleOffre); // Ajouter au début
      sauvegarderOffres(offres);
      afficherNotification('Offre publiée avec succès ! Consultez la page d\'accueil.', 'success');
    }

    // Réinitialiser le formulaire et mettre à jour l'affichage
    reinitialiserFormulaire();
    afficherOffres();
    mettreAJourCompteur();
  }

  // Initialisation au chargement de la page
  function initialiser() {
    // Si on est sur la page principale, synchroniser les offres
    const conteneurPrincipal = document.querySelector('.grid.gap-6.mb-6.md\\:grid-cols-2.lg\\:grid-cols-3');
    if (conteneurPrincipal) {
      synchroniserPagePrincipale();
      mettreAJourCompteur();
    }

    // Si on est sur la page de publication, afficher les offres dans le panneau
    const conteneurOffres = document.querySelector('.lg\\:col-span-1 .space-y-4');
    if (conteneurOffres) {
      afficherOffres();
      mettreAJourCompteur();
    }

    // Ajouter l'écouteur sur le formulaire
    const formulaire = document.querySelector('form');
    if (formulaire) {
      formulaire.addEventListener('submit', gererSoumissionFormulaire);
    }
  }

  // Attendre que le DOM soit chargé
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initialiser);
  } else {
    initialiser();
  }
})();
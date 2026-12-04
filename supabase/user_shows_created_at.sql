-- Date d'ajout des titres, pour le tri « Derniers ajoutés » de Mes listes.
-- Sans risque à relancer. Les titres déjà présents reçoivent tous la date
-- d'exécution du script (leur vraie date d'ajout n'a jamais été enregistrée) :
-- entre eux, l'ordre alphabétique départage. Les titres ajoutés ensuite
-- auront leur vraie date. Un changement de statut ne la modifie pas.
alter table public.user_shows
  add column if not exists created_at timestamptz not null default now();

-- Ajout des paramètres de design du CV : modèle, couleur d'accent et ordre des sections
ALTER TABLE "Resume" ADD COLUMN "template" TEXT NOT NULL DEFAULT 'modern';
ALTER TABLE "Resume" ADD COLUMN "accentColor" TEXT NOT NULL DEFAULT '#4F46E5';
ALTER TABLE "Resume" ADD COLUMN "sectionOrder" JSONB;

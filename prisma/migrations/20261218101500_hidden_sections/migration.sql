-- Ajout du masquage des sections du PDF (liste de clés de sections cachées)
ALTER TABLE "Resume" ADD COLUMN "hiddenSections" JSONB;

-- Public share link: unique UUID exposing the resume on /share/[shareId]
ALTER TABLE "Resume" ADD COLUMN "shareId" TEXT;
CREATE UNIQUE INDEX "Resume_shareId_key" ON "Resume"("shareId");

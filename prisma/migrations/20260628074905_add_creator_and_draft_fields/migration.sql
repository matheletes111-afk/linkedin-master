-- CreateTable
CREATE TABLE "Creator" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "handle" TEXT NOT NULL,
    "platform" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "DevLog" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "rawNotes" TEXT NOT NULL,
    "category" TEXT NOT NULL
);

-- CreateTable
CREATE TABLE "DraftPost" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "logId" TEXT NOT NULL,
    "platform" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'Pending',
    "scheduledTime" DATETIME,
    "imageUrl" TEXT,
    "telegramMessageId" TEXT,
    "creatorId" TEXT,
    CONSTRAINT "DraftPost_logId_fkey" FOREIGN KEY ("logId") REFERENCES "DevLog" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "DraftPost_creatorId_fkey" FOREIGN KEY ("creatorId") REFERENCES "Creator" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateIndex
CREATE INDEX "DraftPost_status_idx" ON "DraftPost"("status");

-- CreateIndex
CREATE INDEX "DraftPost_logId_idx" ON "DraftPost"("logId");

-- CreateIndex
CREATE INDEX "DraftPost_creatorId_idx" ON "DraftPost"("creatorId");

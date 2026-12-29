-- CreateTable
CREATE TABLE "WhatsAppLinkNumber" (
    "id" TEXT NOT NULL DEFAULT 'singleton',
    "number" TEXT NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "WhatsAppLinkNumber_pkey" PRIMARY KEY ("id")
);


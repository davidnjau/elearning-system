-- CreateEnum
CREATE TYPE "InstructorAffiliationType" AS ENUM ('INDIVIDUAL', 'PARTNER', 'CENTAFRIQUE');

-- CreateEnum
CREATE TYPE "PayoutFrequency" AS ENUM ('DAILY', 'WEEKLY', 'MONTHLY');

-- CreateEnum
CREATE TYPE "CertificateTemplate" AS ENUM ('CENTAFRIQUE_OWNED', 'CENTAFRIQUE_PARTNER', 'PARTNER_ONLY');

-- AlterEnum
BEGIN;
CREATE TYPE "InstructorStatus_new" AS ENUM ('INVITED', 'PENDING_VERIFICATION', 'ACTIVE', 'SUSPENDED', 'OFFBOARDED');
ALTER TABLE "public"."InstructorProfile" ALTER COLUMN "status" DROP DEFAULT;
ALTER TABLE "InstructorProfile" ALTER COLUMN "status" TYPE "InstructorStatus_new" USING ("status"::text::"InstructorStatus_new");
ALTER TYPE "InstructorStatus" RENAME TO "InstructorStatus_old";
ALTER TYPE "InstructorStatus_new" RENAME TO "InstructorStatus";
DROP TYPE "public"."InstructorStatus_old";
ALTER TABLE "InstructorProfile" ALTER COLUMN "status" SET DEFAULT 'ACTIVE';
COMMIT;

-- AlterTable
ALTER TABLE "Course" ADD COLUMN     "certificateTemplateOverride" "CertificateTemplate",
ADD COLUMN     "partnerId" TEXT;

-- AlterTable
ALTER TABLE "InstructorProfile" ADD COLUMN     "affiliationType" "InstructorAffiliationType" NOT NULL DEFAULT 'INDIVIDUAL',
ADD COLUMN     "affiliationUpdatedAt" TIMESTAMP(3),
ADD COLUMN     "partnerId" TEXT;

-- CreateTable
CREATE TABLE "Partner" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "logoUrl" TEXT,
    "brandColor" TEXT,
    "signatoryName" TEXT,
    "signatoryTitle" TEXT,
    "sealUrl" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Partner_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "InstructorInvite" (
    "id" TEXT NOT NULL,
    "email" TEXT,
    "phone" TEXT,
    "invitedById" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "proposedCommissionBps" INTEGER NOT NULL,
    "proposedFrequency" "PayoutFrequency" NOT NULL,
    "proposedAffiliationType" "InstructorAffiliationType" NOT NULL DEFAULT 'INDIVIDUAL',
    "proposedPartnerId" TEXT,
    "message" TEXT,
    "tokenHash" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "acceptedAt" TIMESTAMP(3),
    "revokedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "InstructorInvite_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "InstructorAgreement" (
    "id" TEXT NOT NULL,
    "instructorId" TEXT NOT NULL,
    "commissionBps" INTEGER NOT NULL,
    "payoutFrequency" "PayoutFrequency" NOT NULL,
    "effectiveFrom" TIMESTAMP(3) NOT NULL,
    "effectiveTo" TIMESTAMP(3),
    "createdById" TEXT NOT NULL,
    "note" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "InstructorAgreement_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Partner_slug_key" ON "Partner"("slug");

-- CreateIndex
CREATE INDEX "Partner_isActive_idx" ON "Partner"("isActive");

-- CreateIndex
CREATE UNIQUE INDEX "InstructorInvite_tokenHash_key" ON "InstructorInvite"("tokenHash");

-- CreateIndex
CREATE INDEX "InstructorInvite_email_idx" ON "InstructorInvite"("email");

-- CreateIndex
CREATE INDEX "InstructorAgreement_instructorId_effectiveFrom_idx" ON "InstructorAgreement"("instructorId", "effectiveFrom");

-- CreateIndex
CREATE INDEX "InstructorProfile_partnerId_idx" ON "InstructorProfile"("partnerId");

-- AddForeignKey
ALTER TABLE "InstructorProfile" ADD CONSTRAINT "InstructorProfile_partnerId_fkey" FOREIGN KEY ("partnerId") REFERENCES "Partner"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Course" ADD CONSTRAINT "Course_partnerId_fkey" FOREIGN KEY ("partnerId") REFERENCES "Partner"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "InstructorInvite" ADD CONSTRAINT "InstructorInvite_invitedById_fkey" FOREIGN KEY ("invitedById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "InstructorInvite" ADD CONSTRAINT "InstructorInvite_proposedPartnerId_fkey" FOREIGN KEY ("proposedPartnerId") REFERENCES "Partner"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "InstructorAgreement" ADD CONSTRAINT "InstructorAgreement_instructorId_fkey" FOREIGN KEY ("instructorId") REFERENCES "InstructorProfile"("userId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "InstructorAgreement" ADD CONSTRAINT "InstructorAgreement_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;


-- CreateEnum
CREATE TYPE "OrderStatus" AS ENUM ('PENDING', 'PAID', 'FAILED', 'EXPIRED', 'CANCELLED', 'REFUNDED');

-- CreateEnum
CREATE TYPE "MpesaProvider" AS ENUM ('MPESA_STK', 'MPESA_C2B');

-- CreateEnum
CREATE TYPE "MpesaC2bMatchStatus" AS ENUM ('UNMATCHED', 'MATCHED', 'IGNORED');

-- CreateTable
CREATE TABLE "Order" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "courseId" TEXT NOT NULL,
    "amountMinor" INTEGER NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'KES',
    "status" "OrderStatus" NOT NULL DEFAULT 'PENDING',
    "idempotencyKey" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Order_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Payment" (
    "id" TEXT NOT NULL,
    "orderId" TEXT,
    "paymentClaimId" TEXT,
    "provider" "MpesaProvider" NOT NULL,
    "providerRef" TEXT NOT NULL,
    "amountMinor" INTEGER NOT NULL,
    "phoneHash" TEXT,
    "rawPayload" JSONB NOT NULL,
    "receivedAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Payment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MpesaStkRequest" (
    "id" TEXT NOT NULL,
    "orderId" TEXT NOT NULL,
    "phoneHash" TEXT NOT NULL,
    "amountMinor" INTEGER NOT NULL,
    "merchantRequestId" TEXT,
    "checkoutRequestId" TEXT,
    "requestPayload" JSONB NOT NULL,
    "responsePayload" JSONB,
    "responseCode" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "MpesaStkRequest_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MpesaStkCallback" (
    "id" TEXT NOT NULL,
    "stkRequestId" TEXT,
    "checkoutRequestId" TEXT NOT NULL,
    "merchantRequestId" TEXT,
    "resultCode" INTEGER NOT NULL,
    "resultDesc" TEXT NOT NULL,
    "rawPayload" JSONB NOT NULL,
    "receivedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "processedAt" TIMESTAMP(3),

    CONSTRAINT "MpesaStkCallback_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MpesaC2bTransaction" (
    "id" TEXT NOT NULL,
    "transId" TEXT NOT NULL,
    "shortCode" TEXT NOT NULL,
    "amountMinor" INTEGER NOT NULL,
    "msisdn" TEXT NOT NULL,
    "billRefNumber" TEXT NOT NULL,
    "transactionTime" TIMESTAMP(3) NOT NULL,
    "rawPayload" JSONB NOT NULL,
    "matchStatus" "MpesaC2bMatchStatus" NOT NULL DEFAULT 'UNMATCHED',
    "matchedPaymentClaimId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "MpesaC2bTransaction_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Order_idempotencyKey_key" ON "Order"("idempotencyKey");

-- CreateIndex
CREATE INDEX "Order_userId_courseId_idx" ON "Order"("userId", "courseId");

-- CreateIndex
CREATE INDEX "Order_status_idx" ON "Order"("status");

-- CreateIndex
CREATE UNIQUE INDEX "Payment_orderId_key" ON "Payment"("orderId");

-- CreateIndex
CREATE UNIQUE INDEX "Payment_paymentClaimId_key" ON "Payment"("paymentClaimId");

-- CreateIndex
CREATE UNIQUE INDEX "Payment_providerRef_key" ON "Payment"("providerRef");

-- CreateIndex
CREATE INDEX "Payment_orderId_idx" ON "Payment"("orderId");

-- CreateIndex
CREATE UNIQUE INDEX "MpesaStkRequest_checkoutRequestId_key" ON "MpesaStkRequest"("checkoutRequestId");

-- CreateIndex
CREATE INDEX "MpesaStkRequest_orderId_idx" ON "MpesaStkRequest"("orderId");

-- CreateIndex
CREATE UNIQUE INDEX "MpesaStkCallback_stkRequestId_key" ON "MpesaStkCallback"("stkRequestId");

-- CreateIndex
CREATE UNIQUE INDEX "MpesaStkCallback_checkoutRequestId_key" ON "MpesaStkCallback"("checkoutRequestId");

-- CreateIndex
CREATE UNIQUE INDEX "MpesaC2bTransaction_transId_key" ON "MpesaC2bTransaction"("transId");

-- CreateIndex
CREATE UNIQUE INDEX "MpesaC2bTransaction_matchedPaymentClaimId_key" ON "MpesaC2bTransaction"("matchedPaymentClaimId");

-- CreateIndex
CREATE INDEX "MpesaC2bTransaction_matchStatus_idx" ON "MpesaC2bTransaction"("matchStatus");

-- CreateIndex
CREATE INDEX "MpesaC2bTransaction_billRefNumber_idx" ON "MpesaC2bTransaction"("billRefNumber");

-- AddForeignKey
ALTER TABLE "Order" ADD CONSTRAINT "Order_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Order" ADD CONSTRAINT "Order_courseId_fkey" FOREIGN KEY ("courseId") REFERENCES "Course"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Payment" ADD CONSTRAINT "Payment_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "Order"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Payment" ADD CONSTRAINT "Payment_paymentClaimId_fkey" FOREIGN KEY ("paymentClaimId") REFERENCES "PaymentClaim"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MpesaStkRequest" ADD CONSTRAINT "MpesaStkRequest_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "Order"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MpesaStkCallback" ADD CONSTRAINT "MpesaStkCallback_stkRequestId_fkey" FOREIGN KEY ("stkRequestId") REFERENCES "MpesaStkRequest"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MpesaC2bTransaction" ADD CONSTRAINT "MpesaC2bTransaction_matchedPaymentClaimId_fkey" FOREIGN KEY ("matchedPaymentClaimId") REFERENCES "PaymentClaim"("id") ON DELETE SET NULL ON UPDATE CASCADE;

/*
  Warnings:

  - Added the required column `departmentId` to the `Invitation` table without a default value. This is not possible if the table is not empty.
  - Added the required column `role` to the `Invitation` table without a default value. This is not possible if the table is not empty.

*/
-- AlterEnum
ALTER TYPE "MembershipStatus" ADD VALUE 'TERMINATED';

-- AlterTable
ALTER TABLE "Department" ADD COLUMN     "isActive" BOOLEAN NOT NULL DEFAULT true;

-- AlterTable
ALTER TABLE "Invitation" ADD COLUMN     "departmentId" TEXT NOT NULL,
ADD COLUMN     "role" "MembershipRole" NOT NULL;

-- AddForeignKey
ALTER TABLE "Invitation" ADD CONSTRAINT "Invitation_departmentId_fkey" FOREIGN KEY ("departmentId") REFERENCES "Department"("id") ON DELETE CASCADE ON UPDATE CASCADE;

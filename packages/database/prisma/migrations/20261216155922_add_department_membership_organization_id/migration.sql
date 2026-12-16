ALTER TABLE "DepartmentMembership" DROP CONSTRAINT IF EXISTS "DepartmentMembership_departmentId_fkey";
ALTER TABLE "DepartmentMembership" DROP CONSTRAINT IF EXISTS "DepartmentMembership_membershipId_fkey";
ALTER TABLE "Invitation" DROP CONSTRAINT IF EXISTS "Invitation_departmentId_fkey";

DROP INDEX IF EXISTS "DepartmentMembership_departmentId_idx";

ALTER TABLE "DepartmentMembership" ADD COLUMN "organizationId" TEXT;

UPDATE "DepartmentMembership" AS dm
SET "organizationId" = m."organizationId"
FROM "Membership" AS m
WHERE m.id = dm."membershipId";

ALTER TABLE "DepartmentMembership" ALTER COLUMN "organizationId" SET NOT NULL;

CREATE INDEX "DepartmentMembership_departmentId_organizationId_idx" ON "DepartmentMembership"("departmentId", "organizationId");

ALTER TABLE "Invitation" ADD CONSTRAINT "Invitation_departmentId_organizationId_fkey" FOREIGN KEY ("departmentId", "organizationId") REFERENCES "Department"("id", "organizationId") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "DepartmentMembership" ADD CONSTRAINT "DepartmentMembership_membershipId_organizationId_fkey" FOREIGN KEY ("membershipId", "organizationId") REFERENCES "Membership"("id", "organizationId") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "DepartmentMembership" ADD CONSTRAINT "DepartmentMembership_departmentId_organizationId_fkey" FOREIGN KEY ("departmentId", "organizationId") REFERENCES "Department"("id", "organizationId") ON DELETE RESTRICT ON UPDATE CASCADE;
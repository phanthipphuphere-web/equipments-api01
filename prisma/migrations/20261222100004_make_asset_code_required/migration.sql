/*
  Warnings:

  - Made the column `assetCode` on table `equipments` required. This step will fail if there are existing NULL values in that column.

*/
-- AlterTable
ALTER TABLE `equipments` MODIFY `assetCode` VARCHAR(20) NOT NULL;

-- CreateTable
CREATE TABLE "bets"."prediction_accuracy" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,

    CONSTRAINT "prediction_accuracy_pk" PRIMARY KEY ("id"),
    CONSTRAINT "prediction_accuracy_unique" UNIQUE ("name")

);

-- AlterTable
ALTER TABLE "bets"."bets" ADD COLUMN "prediction_accuracy_id" INTEGER;

-- AddForeignKey
ALTER TABLE "bets"."bets" ADD CONSTRAINT "fk_bets_prediction_accuracy_id" FOREIGN KEY ("prediction_accuracy_id") REFERENCES "bets"."prediction_accuracy"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AlterTable
ALTER TABLE "bets"."standings" ADD COLUMN "correct_bets" INTEGER NOT NULL DEFAULT 0;
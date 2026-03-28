"use server";

import { Decimal } from "decimal.js";
import { and, desc, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { notFound, redirect } from "next/navigation";
import { carRoute, mobilityRoute } from "@/common/routes";
import { getCurrentUserId } from "@/common/utils/auth";
import { db } from "@/db/db";
import { transactions } from "@/db/schemas/finance";
import {
  cars,
  highwayTrips,
  inspections,
  interventions,
  refuelings,
} from "@/db/schemas/mobility";
import {
  createTransactionTx,
  getTransactionsByIdsMap,
} from "@/modules/finance/server-actions";
import type { CreateCarFormType } from "@/modules/mobility/schemas/create-car-form-schema";
import type { CreateHighwayTripFormType } from "@/modules/mobility/schemas/create-highway-trip-form-schema";
import type { CreateInspectionFormType } from "@/modules/mobility/schemas/create-inspection-form-schema";
import type { CreateInterventionFormType } from "@/modules/mobility/schemas/create-intervention-form-schema";
import type { CreateRefuelingFormType } from "@/modules/mobility/schemas/create-refueling-form-schema";

export async function createCar(car: CreateCarFormType) {
  const userId = await getCurrentUserId();
  await db.insert(cars).values({ ...car, userId });
  revalidatePath(mobilityRoute);
  redirect(mobilityRoute);
}

export async function getAllCars() {
  const userId = await getCurrentUserId();
  return await db.query.cars.findMany({
    where: eq(cars.userId, userId),
    orderBy: [desc(cars.year)],
  });
}

export async function getCarById(id: string) {
  const userId = await getCurrentUserId();
  const record = await db.query.cars.findFirst({
    where: and(eq(cars.userId, userId), eq(cars.id, id)),
  });
  if (!record) {
    notFound();
  }
  return record;
}

export async function createRefueling(params: {
  carId: string;
  refueling: CreateRefuelingFormType;
}) {
  const { carId, refueling } = params;
  await db.transaction(async (tx) => {
    const newTransactionId = await createTransactionTx(tx, {
      datetime: refueling.datetime,
      categoryId: refueling.categoryId,
      placeId: refueling.placeId,
      fromWalletId: refueling.walletId,
      toWalletId: null,
      amount: refueling.cost,
      description: refueling.description,
      tagId: refueling.tagId,
    });
    await tx.insert(refuelings).values({
      carId: refueling.carId,
      transactionId: newTransactionId,
      price: String(refueling.price),
      quantity: refueling.quantity
        ? String(refueling.quantity)
        : new Decimal(refueling.cost)
            .div(refueling.price)
            .toDecimalPlaces(2)
            .toString(),
      isFull: refueling.isFull,
      isNecessary: refueling.isNecessary,
      trip: refueling.trip ? String(refueling.trip) : null,
      odometer: String(refueling.odometer),
    });
  });
  revalidatePath(carRoute(carId));
  redirect(carRoute(carId));
}

export async function getAllRefuelings(carId: string) {
  const records = await db
    .select()
    .from(refuelings)
    .innerJoin(transactions, eq(refuelings.transactionId, transactions.id))
    .where(eq(refuelings.carId, carId))
    .orderBy(transactions.datetime);

  const transactionIds = records.map((it) => it.transactions.id);
  const txs = await getTransactionsByIdsMap(transactionIds);

  const result = records.map((record) => ({
    ...record.mobility_refuelings,
    transaction: txs.get(record.transactions.id)!,
  }));

  return result;
}

export async function createHighwayTrip(params: {
  carId: string;
  trip: CreateHighwayTripFormType;
}) {
  const { carId, trip } = params;
  await db.transaction(async (tx) => {
    const newTransactionId = await createTransactionTx(tx, {
      datetime: trip.datetime,
      categoryId: trip.categoryId,
      placeId: null,
      fromWalletId: trip.walletId,
      toWalletId: null,
      amount: trip.cost,
      description: trip.description,
      tagId: trip.tagId,
    });
    await tx.insert(highwayTrips).values({
      carId: trip.carId,
      transactionId: newTransactionId,
      startingToll: trip.startingToll,
      endingToll: trip.endingToll,
      distance: String(trip.distance),
      avgSpeed: String(trip.avgSpeed),
    });
  });
  revalidatePath(carRoute(carId));
  redirect(carRoute(carId));
}

export async function getAllHighwayTrips(carId: string) {
  const records = await db
    .select()
    .from(highwayTrips)
    .innerJoin(transactions, eq(highwayTrips.transactionId, transactions.id))
    .where(eq(highwayTrips.carId, carId))
    .orderBy(desc(transactions.datetime));

  const transactionIds = records.map((it) => it.transactions.id);
  const txs = await getTransactionsByIdsMap(transactionIds);

  return records.map((record) => ({
    ...record.mobility_highway_trips,
    transaction: txs.get(record.transactions.id)!,
  }));
}

export async function createIntervention(params: {
  carId: string;
  intervention: CreateInterventionFormType;
}) {
  const { carId, intervention } = params;
  await db.insert(interventions).values({
    carId: intervention.carId,
    datetime: intervention.datetime,
    odometer: String(intervention.odometer),
    notes: intervention.notes,
  });
  revalidatePath(carRoute(carId));
  redirect(carRoute(carId));
}

export async function getAllInterventions(carId: string) {
  return await db.query.interventions.findMany({
    with: {
      car: true,
    },
    where: eq(interventions.carId, carId),
    orderBy: [interventions.datetime],
  });
}

export async function createInspection(params: {
  carId: string;
  inspection: CreateInspectionFormType;
}) {
  const { carId, inspection } = params;
  await db.insert(inspections).values({
    datetime: inspection.datetime,
    carId: inspection.carId,
    odometer: String(inspection.odometer),
    isSuccessful: true,
  });
  revalidatePath(carRoute(carId));
  redirect(carRoute(carId));
}

export async function getAllInspections(carId: string) {
  return await db.query.inspections.findMany({
    with: {
      car: true,
    },
    where: eq(inspections.carId, carId),
    orderBy: [inspections.datetime],
  });
}

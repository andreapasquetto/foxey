"use server";

import { and, desc, eq, ilike } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { notFound, redirect } from "next/navigation";
import { z } from "zod";
import {
  type Paginate,
  paginateToLimitAndOffset,
  toPaginated,
} from "@/common/pagination";
import { placesRoute } from "@/common/routes";
import { getCurrentUserId } from "@/common/utils/auth";
import { type DBTransaction, db } from "@/db/db";
import { placeCategories, places } from "@/db/schemas/places";
import type { CreatePlaceFormType } from "@/modules/places/schemas/create-place-form-schema";
import type { UpdatePlaceFormType } from "@/modules/places/schemas/update-place-form-schema";

export async function getPaginatedPlaceCategories(params: {
  paginate: Paginate;
  query?: string;
}) {
  const userId = await getCurrentUserId();
  const { limit, offset } = paginateToLimitAndOffset(params.paginate);
  const total = (
    await db
      .select({ id: placeCategories.id })
      .from(placeCategories)
      .where(
        and(
          eq(placeCategories.userId, userId),
          params.query
            ? ilike(placeCategories.name, `%${params.query}%`)
            : undefined,
        ),
      )
  ).length;
  const records = await db.query.placeCategories.findMany({
    where: and(
      eq(placeCategories.userId, userId),
      params.query
        ? ilike(placeCategories.name, `%${params.query}%`)
        : undefined,
    ),
    limit,
    offset,
    orderBy: [placeCategories.name],
  });
  return toPaginated(records, total);
}

export async function getAllPlaceCategories(params: { query?: string } = {}) {
  const userId = await getCurrentUserId();
  return await db.query.placeCategories.findMany({
    where: and(
      eq(placeCategories.userId, userId),
      params.query
        ? ilike(placeCategories.name, `%${params.query}%`)
        : undefined,
    ),
    orderBy: [placeCategories.name],
  });
}

export async function getPaginatedPlaces(params: {
  paginate: Paginate;
  query?: string;
  categoryId?: string;
}) {
  const userId = await getCurrentUserId();
  const { limit, offset } = paginateToLimitAndOffset(params.paginate);

  const total = (
    await db
      .select({ id: places.id })
      .from(places)
      .where(
        and(
          eq(places.userId, userId),
          params.query ? ilike(places.name, `%${params.query}%`) : undefined,
          params.categoryId
            ? eq(places.categoryId, params.categoryId)
            : undefined,
        ),
      )
  ).length;

  const records = await db.query.places.findMany({
    with: {
      category: true,
    },
    limit,
    offset,
    where: and(
      eq(places.userId, userId),
      params.query ? ilike(places.name, `%${params.query}%`) : undefined,
      params.categoryId ? eq(places.categoryId, params.categoryId) : undefined,
    ),
    orderBy: [desc(places.isVisited), places.name],
  });

  return toPaginated(records, total);
}

export async function getAllPlaces(
  params: { query?: string; categoryId?: string } = {},
) {
  const userId = await getCurrentUserId();
  return await db.query.places.findMany({
    with: {
      category: true,
    },
    where: and(
      eq(places.userId, userId),
      params.query ? ilike(places.name, `%${params.query}%`) : undefined,
      params.categoryId ? eq(places.categoryId, params.categoryId) : undefined,
    ),
    orderBy: [places.name],
  });
}

export async function getPlaceById(id: string) {
  const userId = await getCurrentUserId();
  const record = await db.query.places.findFirst({
    with: {
      category: true,
    },
    where: and(eq(places.userId, userId), eq(places.id, id)),
  });
  if (!record) {
    notFound();
  }
  return record;
}

export async function createPlace(place: CreatePlaceFormType) {
  const userId = await getCurrentUserId();
  // TODO: pass coordinates
  await db.insert(places).values({
    userId,
    categoryId: place.categoryId,
    name: place.name,
    address: place.address,
    isVisited: place.isVisited,
  });
  revalidatePath(placesRoute);
  redirect(placesRoute);
}

export async function updatePlace(place: UpdatePlaceFormType) {
  await db
    .update(places)
    .set({
      categoryId: place.categoryId,
      name: place.name,
      address: place.address,
      isVisited: place.isVisited,
    })
    .where(eq(places.id, place.id));
  revalidatePath(placesRoute);
  redirect(placesRoute);
}

export async function updatePlaceIsVisitedTx(
  tx: DBTransaction,
  params: {
    placeId: string;
    isVisited: boolean;
  },
) {
  const { placeId, isVisited } = params;
  const place = await tx.query.places.findFirst({
    columns: {
      id: true,
    },
    where: eq(places.id, placeId),
  });
  if (!place) {
    notFound();
  }
  await tx.update(places).set({ isVisited }).where(eq(places.id, placeId));
}

export async function deletePlace(formData: FormData) {
  const id = z.uuid().parse(formData.get("id"));
  await db.delete(places).where(eq(places.id, id));
  revalidatePath(placesRoute);
}

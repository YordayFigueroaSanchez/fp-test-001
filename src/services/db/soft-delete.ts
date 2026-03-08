export function activeOnly<T extends { deletedAt?: Date | null }>(rows: T[]): T[] {
  return rows.filter((row) => !row.deletedAt);
}

export function isSoftDeleted(entity: { deletedAt?: Date | null }): boolean {
  return Boolean(entity.deletedAt);
}

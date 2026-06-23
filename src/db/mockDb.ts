/**
 * MockDB — an in-memory store that mimics Mongoose-style collection operations.
 * Supports: find, findById, findOne, create, findByIdAndUpdate, findByIdAndDelete,
 *           countDocuments, and simple query filtering.
 */

import { randomUUID } from 'crypto';

export type MongoDocument<T> = T & { _id: string; createdAt: Date; updatedAt: Date };

type FilterQuery<T> = Partial<{ [K in keyof T]: T[K] | { $regex?: RegExp | string; $options?: string } }>;

type UpdateQuery<T> = {
  $set?: Partial<T>;
};

type SortQuery<T> = Partial<Record<keyof T, 1 | -1>>;

interface FindOptions<T> {
  sort?: SortQuery<T>;
  skip?: number;
  limit?: number;
  select?: (keyof MongoDocument<T>)[];
}

function matchesFilter<T>(doc: MongoDocument<T>, filter: FilterQuery<T>): boolean {
  for (const [key, value] of Object.entries(filter)) {
    const docVal = (doc as Record<string, unknown>)[key];
    if (value !== null && typeof value === 'object' && !Array.isArray(value)) {
      const op = value as Record<string, unknown>;
      if ('$regex' in op) {
        const flags = typeof op['$options'] === 'string' ? op['$options'] : 'i';
        const regex = op['$regex'] instanceof RegExp ? op['$regex'] : new RegExp(String(op['$regex']), flags);
        if (!regex.test(String(docVal))) return false;
      }
    } else {
      if (docVal !== value) return false;
    }
  }
  return true;
}

export class MockCollection<T extends object> {
  private store: Map<string, MongoDocument<T>> = new Map();
  private collectionName: string;

  constructor(name: string, seedData?: Omit<MongoDocument<T>, 'createdAt' | 'updatedAt'>[]) {
    this.collectionName = name;
    // Seed initial data if provided
    if (seedData) {
      for (const item of seedData) {
        const now = new Date();
        const doc: MongoDocument<T> = { ...item as MongoDocument<T>, createdAt: now, updatedAt: now };
        this.store.set(doc._id, doc);
      }
    }
  }

  // Simulate async delay to feel like real DB
  private delay(): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, 5));
  }

  async find(filter: FilterQuery<T> = {}, options: FindOptions<T> = {}): Promise<MongoDocument<T>[]> {
    await this.delay();
    let results = Array.from(this.store.values()).filter((doc) => matchesFilter(doc, filter));

    if (options.sort) {
      const [sortKey, sortDir] = Object.entries(options.sort)[0] as [string, 1 | -1];
      results = results.sort((a, b) => {
        const av = (a as Record<string, unknown>)[sortKey];
        const bv = (b as Record<string, unknown>)[sortKey];
        if (av === bv) return 0;
        const cmp = av! < bv! ? -1 : 1;
        return sortDir === 1 ? cmp : -cmp;
      });
    }

    if (options.skip !== undefined) results = results.slice(options.skip);
    if (options.limit !== undefined) results = results.slice(0, options.limit);

    return results;
  }

  async findById(id: string): Promise<MongoDocument<T> | null> {
    await this.delay();
    return this.store.get(id) ?? null;
  }

  async findOne(filter: FilterQuery<T>): Promise<MongoDocument<T> | null> {
    await this.delay();
    return Array.from(this.store.values()).find((doc) => matchesFilter(doc, filter)) ?? null;
  }

  async create(data: Omit<T, '_id' | 'createdAt' | 'updatedAt'>): Promise<MongoDocument<T>> {
    await this.delay();
    const now = new Date();
    const doc: MongoDocument<T> = {
      ...(data as T),
      _id: randomUUID(),
      createdAt: now,
      updatedAt: now,
    };
    this.store.set(doc._id, doc);
    return doc;
  }

  async findByIdAndUpdate(
    id: string,
    update: UpdateQuery<T>,
    opts: { new?: boolean } = { new: true },
  ): Promise<MongoDocument<T> | null> {
    await this.delay();
    const existing = this.store.get(id);
    if (!existing) return null;
    const updated: MongoDocument<T> = {
      ...existing,
      ...(update.$set ?? {}),
      updatedAt: new Date(),
    };
    this.store.set(id, updated);
    return opts.new ? updated : existing;
  }

  async findByIdAndDelete(id: string): Promise<MongoDocument<T> | null> {
    await this.delay();
    const existing = this.store.get(id);
    if (!existing) return null;
    this.store.delete(id);
    return existing;
  }

  async countDocuments(filter: FilterQuery<T> = {}): Promise<number> {
    await this.delay();
    return Array.from(this.store.values()).filter((doc) => matchesFilter(doc, filter)).length;
  }

  // Utility for seeding / testing
  clear(): void {
    this.store.clear();
  }

  snapshot(): MongoDocument<T>[] {
    return Array.from(this.store.values());
  }

  get name(): string {
    return this.collectionName;
  }
}

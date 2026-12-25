import { jest } from '@jest/globals';

import { createPrisma8Adapter } from '../../src/prisma8/index.js';
import type {
  Prisma8Client,
  Prisma8Contract,
} from '../../src/prisma8/types.js';

const makeContract = (target: string): Prisma8Contract => ({
  target,
  domain: {
    namespaces: {
      public: {
        models: {
          User: {
            fields: {
              id: {
                nullable: false,
                type: { codecId: 'pg/uuid@1', kind: 'scalar' },
              },
              email: {
                nullable: false,
                type: { codecId: 'pg/text@1', kind: 'scalar' },
              },
            },
            storage: { table: 'User', namespaceId: 'public' },
          },
        },
      },
    },
  },
  storage: {
    namespaces: {
      public: {
        entries: {
          table: { User: { primaryKey: { columns: ['id'] } } },
        },
      },
    },
  },
});

const makeCollection = () => {
  const rows = [{ id: 'user-1', email: 'ada@example.com' }];
  const collection: Record<string, any> = {};
  const chain = jest.fn(() => collection);

  collection.where = chain;
  collection.orderBy = jest.fn(() => collection);
  collection.offset = chain;
  collection.limit = chain;
  collection.all = jest.fn(async () => rows);
  collection.aggregate = jest.fn(
    (selector: (aggregate: any) => { total: number }) => selector({ count: () => rows.length }),
  );

  return { collection, rows };
};

const listUser = async (target: string, client: Prisma8Client) => {
  const adapter = createPrisma8Adapter(makeContract(target));
  const database = new adapter.Database({ client });
  const [resource] = database.resources();
  const [record] = await resource.find({} as any, { limit: 10, offset: 0 });

  return { database, record, resource };
};

describe('Prisma 8 AdminJS adapter', () => {
  it('resolves PostgreSQL models through their namespace', async () => {
    const { collection, rows } = makeCollection();
    const { database, record, resource } = await listUser('postgres', {
      orm: { public: { User: collection } },
    });

    expect(database.resources()).toHaveLength(1);
    expect(resource.databaseType()).toBe('postgresql');
    expect(record.id()).toBe(rows[0].id);
    expect(collection.offset).toHaveBeenCalledWith(0);
    expect(collection.limit).toHaveBeenCalledWith(10);
  });

  it('resolves MySQL models directly from the ORM namespace', async () => {
    const { collection, rows } = makeCollection();
    const { database, record, resource } = await listUser('mysql', {
      orm: { User: collection },
    });

    expect(database.resources()).toHaveLength(1);
    expect(resource.databaseType()).toBe('mysql');
    expect(record.id()).toBe(rows[0].id);
  });

  it('rejects Prisma 8 providers outside the initial support scope', () => {
    expect(() => createPrisma8Adapter(makeContract('sqlite'))).toThrow(
      'Prisma 8 AdminJS adapter does not support "sqlite"',
    );
  });
});

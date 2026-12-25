import { Prisma8Resource } from './Resource.js';
import type { Prisma8Client, Prisma8Contract, Prisma8Model } from './types.js';
export interface Prisma8DatabaseInstance {
    resources(): Array<Prisma8Resource>;
}
export interface Prisma8DatabaseConstructor {
    new (args: {
        client: Prisma8Client;
    }): Prisma8DatabaseInstance;
    isAdapterFor(args: {
        client?: Prisma8Client;
    }): boolean;
}
export interface Prisma8ResourceConstructor {
    new (args: {
        client: Prisma8Client;
        model: Prisma8Model;
    }): Prisma8Resource;
    isAdapterFor(args: {
        model?: Prisma8Model;
        client?: Prisma8Client;
    }): boolean;
}
export interface Prisma8Adapter {
    Database: Prisma8DatabaseConstructor;
    Resource: Prisma8ResourceConstructor;
    getModelByName(name: string, namespace?: string): Prisma8Model;
}
export declare const createPrisma8Adapter: (contract: Prisma8Contract) => Prisma8Adapter;
export { Prisma8Database } from './Database.js';
export { Prisma8Resource } from './Resource.js';
export { getPrisma8ModelByName, getPrisma8Models, } from './utils/get-model-by-name.js';
export type { Prisma8Client, Prisma8Contract, Prisma8FieldDefinition, Prisma8Model, } from './types.js';

import { BaseDatabase } from 'adminjs';
import { Prisma8Resource } from './Resource.js';
import type { Prisma8Client, Prisma8Contract, Prisma8Model } from './types.js';
export declare class Prisma8Database extends BaseDatabase {
    protected client: Prisma8Client;
    protected contract: Prisma8Contract;
    protected models: Array<Prisma8Model>;
    constructor(args: {
        client: Prisma8Client;
        contract: Prisma8Contract;
        models: Array<Prisma8Model>;
    });
    resources(): Array<Prisma8Resource>;
    static isAdapterFor(args: {
        client?: Prisma8Client;
    }): boolean;
}

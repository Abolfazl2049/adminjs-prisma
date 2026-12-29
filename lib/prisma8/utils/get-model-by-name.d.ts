import type { Prisma8Contract, Prisma8Model } from '../types.js';
export declare const getPrisma8Models: (contract: Prisma8Contract) => Array<Prisma8Model>;
export declare const getPrisma8ModelByName: (contract: Prisma8Contract, name: string, namespace?: string) => Prisma8Model;

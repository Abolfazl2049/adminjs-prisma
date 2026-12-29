import { BaseRecord, BaseResource, Filter } from 'adminjs';
import { Prisma8Property } from './Property.js';
import type { Prisma8Client, Prisma8Contract, Prisma8Model } from './types.js';
type Sort = {
    sortBy?: string;
    direction?: 'asc' | 'desc';
};
export declare class Prisma8Resource extends BaseResource {
    protected client: Prisma8Client;
    protected contract: Prisma8Contract;
    protected model: Prisma8Model;
    protected manager: any;
    protected propertiesObject: Record<string, Prisma8Property>;
    protected idProperty: Prisma8Property;
    constructor(args: {
        client: Prisma8Client;
        contract: Prisma8Contract;
        model: Prisma8Model;
    });
    databaseName(): string;
    databaseType(): string;
    id(): string;
    properties(): Array<Prisma8Property>;
    property(path: string): Prisma8Property | null;
    build(params: Record<string, any>): BaseRecord;
    count(filter: Filter): Promise<number>;
    find(filter: Filter, params?: {
        limit?: number;
        offset?: number;
        sort?: Sort;
    }): Promise<Array<BaseRecord>>;
    findOne(id: string | number): Promise<BaseRecord | null>;
    findMany(ids: Array<string | number>): Promise<Array<BaseRecord>>;
    create(params: Record<string, any>): Promise<Record<string, any>>;
    update(pk: string | number, params?: Record<string, any>): Promise<Record<string, any>>;
    delete(id: string | number): Promise<void>;
    static isAdapterFor(args: {
        model?: Prisma8Model;
        client?: Prisma8Client;
    }): boolean;
    protected applyFilter(collection: any, filter?: Filter): any;
    protected prepareParams(params: Record<string, any>): Record<string, any>;
    protected prepareReturnValues(params: Record<string, any>): Record<string, any>;
}
export {};

import { BaseDatabase } from 'adminjs';
import { Prisma8Resource } from './Resource.js';
export class Prisma8Database extends BaseDatabase {
    client;
    contract;
    models;
    constructor(args) {
        super(args);
        this.client = args.client;
        this.contract = args.contract;
        this.models = args.models;
    }
    resources() {
        return this.models.map((model) => new Prisma8Resource({
            model,
            client: this.client,
            contract: this.contract,
        }));
    }
    static isAdapterFor(args) {
        return Boolean(args.client?.orm);
    }
}
//# sourceMappingURL=Database.js.map
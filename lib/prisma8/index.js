import { Prisma8Database } from './Database.js';
import { Prisma8Resource } from './Resource.js';
import { getPrisma8ModelByName, getPrisma8Models, } from './utils/get-model-by-name.js';
const SUPPORTED_TARGETS = ['postgres', 'mysql'];
export const createPrisma8Adapter = (contract) => {
    if (!SUPPORTED_TARGETS.includes(contract.target)) {
        throw new Error(`Prisma 8 AdminJS adapter does not support "${contract.target}"`);
    }
    const models = getPrisma8Models(contract);
    class BoundDatabase extends Prisma8Database {
        constructor(args) {
            super({ ...args, contract, models });
        }
    }
    class BoundResource extends Prisma8Resource {
        constructor(args) {
            super({ ...args, contract });
        }
    }
    return {
        Database: BoundDatabase,
        Resource: BoundResource,
        getModelByName: (name, namespace) => getPrisma8ModelByName(contract, name, namespace),
    };
};
export { Prisma8Database } from './Database.js';
export { Prisma8Resource } from './Resource.js';
export { getPrisma8ModelByName, getPrisma8Models, } from './utils/get-model-by-name.js';
//# sourceMappingURL=index.js.map
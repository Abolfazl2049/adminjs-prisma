export const getPrisma8Models = (contract) => Object.entries(contract.domain.namespaces).flatMap(([namespace, definition]) => Object.entries(definition.models).map(([name, model]) => {
    const table = model.storage?.table;
    const primaryKey = table
        ? (contract.storage?.namespaces?.[namespace]?.entries?.table?.[table]
            ?.primaryKey?.columns ?? [])
        : [];
    return {
        ...model,
        name,
        namespace,
        primaryKey,
    };
}));
export const getPrisma8ModelByName = (contract, name, namespace) => {
    const model = getPrisma8Models(contract).find((candidate) => candidate.name === name
        && (!namespace || candidate.namespace === namespace));
    if (!model) {
        throw new Error(`Prisma 8 model "${name}" was not found in the contract`);
    }
    return model;
};
//# sourceMappingURL=get-model-by-name.js.map
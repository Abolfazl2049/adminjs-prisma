/* eslint-disable @typescript-eslint/explicit-module-boundary-types */
/* eslint-disable class-methods-use-this */
/* eslint-disable no-param-reassign */
import { BaseRecord, BaseResource, flat } from 'adminjs';
import { orm } from '@prisma/orm-family-sql/orm-client';
import { Prisma8Property } from './Property.js';
const parseValue = (property, value) => {
    if (value === undefined || value === null)
        return value;
    if (property.type() === 'number' && typeof value === 'string') {
        const parsed = Number(value);
        return Number.isNaN(parsed) ? value : parsed;
    }
    if (property.type() === 'boolean' && typeof value === 'string') {
        const normalized = value.toLowerCase();
        if (normalized === 'true')
            return true;
        if (normalized === 'false')
            return false;
        return value;
    }
    if (property.type() === 'datetime' && typeof value === 'string') {
        const parsed = new Date(value);
        return Number.isNaN(parsed.getTime()) ? value : parsed;
    }
    if (property.type() === 'mixed' && typeof value === 'string') {
        try {
            return JSON.parse(value);
        }
        catch {
            return value;
        }
    }
    return value;
};
const resolveCollection = (client, model) => {
    const findCollection = (ormClient) => ormClient?.[model.namespace]?.[model.name] ?? ormClient?.[model.name];
    let collection = findCollection(client.orm);
    if (!collection && typeof client.runtime === 'function' && client.context) {
        collection = findCollection(orm({
            runtime: client.runtime(),
            context: client.context,
        }));
    }
    if (!collection) {
        throw new Error(`Prisma 8 client does not expose model "${model.name}"`);
    }
    return collection;
};
export class Prisma8Resource extends BaseResource {
    client;
    contract;
    model;
    manager;
    propertiesObject;
    idProperty;
    constructor(args) {
        super(args);
        this.client = args.client;
        this.contract = args.contract;
        this.model = args.model;
        this.manager = resolveCollection(this.client, this.model);
        this.propertiesObject = Object.entries(this.model.fields).reduce((properties, [name, field]) => {
            const kind = typeof field.type === 'string' ? field.kind : field.type.kind;
            if (!['scalar', 'enum'].includes(kind))
                return properties;
            properties[name] = new Prisma8Property(name, field, this.model, Object.keys(properties).length);
            return properties;
        }, {});
        const idProperties = this.properties().filter((property) => property.isId());
        if (idProperties.length !== 1) {
            throw new Error(`Prisma 8 model "${this.model.name}" must have one primary-key field for AdminJS`);
        }
        [this.idProperty] = idProperties;
    }
    databaseName() {
        return 'prisma';
    }
    databaseType() {
        return this.contract.target === 'postgres'
            ? 'postgresql'
            : this.contract.target;
    }
    id() {
        return this.model.name;
    }
    properties() {
        return Object.values(this.propertiesObject);
    }
    property(path) {
        return this.propertiesObject[path] ?? null;
    }
    build(params) {
        return new BaseRecord(flat.unflatten(params), this);
    }
    async count(filter) {
        const query = this.applyFilter(this.manager, filter);
        const result = await query.aggregate((aggregate) => ({
            total: aggregate.count(),
        }));
        return result.total;
    }
    async find(filter, params = {}) {
        const { limit = 10, offset = 0, sort = {} } = params;
        let query = this.applyFilter(this.manager, filter);
        const sortBy = sort.sortBy ?? this.idProperty.name();
        const direction = sort.direction ?? 'desc';
        if (this.property(sortBy)) {
            query = query.orderBy((fields) => fields[sortBy][direction]());
        }
        const results = await query.offset(offset).limit(limit).all();
        return results.map((result) => this.build(this.prepareReturnValues(result)));
    }
    async findOne(id) {
        const results = await this.manager
            .where({ [this.idProperty.name()]: parseValue(this.idProperty, id) })
            .limit(1)
            .all();
        return results[0] ? this.build(this.prepareReturnValues(results[0])) : null;
    }
    async findMany(ids) {
        if (!ids.length)
            return [];
        const idProperty = this.idProperty.name();
        const results = await this.manager
            .where((fields) => fields[idProperty].in(ids.map((id) => parseValue(this.idProperty, id))))
            .all();
        return results.map((result) => this.build(this.prepareReturnValues(result)));
    }
    async create(params) {
        const result = await this.manager.create(this.prepareParams(params));
        return this.prepareReturnValues(result);
    }
    async update(pk, params = {}) {
        const result = await this.manager
            .where({ [this.idProperty.name()]: parseValue(this.idProperty, pk) })
            .updateFirst(this.prepareParams(params));
        return result ? this.prepareReturnValues(result) : {};
    }
    async delete(id) {
        await this.manager
            .where({ [this.idProperty.name()]: parseValue(this.idProperty, id) })
            .deleteFirst();
    }
    static isAdapterFor(args) {
        return Boolean(args.model?.fields && args.client?.orm);
    }
    applyFilter(collection, filter) {
        const filters = filter?.filters ?? {};
        return Object.entries(filters).reduce((query, [name, item]) => {
            const property = this.property(name);
            if (!property)
                return query;
            const filterValue = item.value;
            if (filterValue === undefined ||
                filterValue === null ||
                filterValue === '')
                return query;
            if (['date', 'datetime'].includes(property.type()) &&
                typeof filterValue === 'object') {
                if (filterValue.from) {
                    query = query.where((fields) => fields[name].gte(parseValue(property, filterValue.from)));
                }
                if (filterValue.to) {
                    query = query.where((fields) => fields[name].lte(parseValue(property, filterValue.to)));
                }
                return query;
            }
            if (typeof filterValue !== 'string' ||
                property.isEnum() ||
                property.type() !== 'string') {
                return query.where({ [name]: parseValue(property, filterValue) });
            }
            const pattern = `%${filterValue}%`;
            const operation = this.contract.target === 'postgres' ? 'ilike' : 'like';
            return query.where((fields) => fields[name][operation](pattern));
        }, collection);
    }
    prepareParams(params) {
        return this.properties().reduce((prepared, property) => {
            const value = flat.get(params, property.name());
            if (value === undefined)
                return prepared;
            prepared[property.name()] =
                property.isArray() && Array.isArray(value)
                    ? value.map((item) => parseValue(property, item))
                    : parseValue(property, value);
            return prepared;
        }, {});
    }
    prepareReturnValues(params) {
        return this.properties().reduce((values, property) => {
            const value = flat.get(params, property.name());
            if (value !== undefined)
                values[property.name()] = value;
            return values;
        }, {});
    }
}
//# sourceMappingURL=Resource.js.map
/* eslint-disable class-methods-use-this */
import { BaseProperty } from 'adminjs';
const getPropertyType = (field) => {
    if (typeof field.type === 'string') {
        if (field.kind === 'enum')
            return 'string';
        if (/(int|float|double|decimal|numeric|real)/.test(field.type.toLowerCase()))
            return 'number';
        if (field.type.toLowerCase().includes('bool'))
            return 'boolean';
        if (/(date|datetime|timestamp)/.test(field.type.toLowerCase()))
            return 'datetime';
        return 'string';
    }
    if (field.type.kind === 'enum')
        return 'string';
    const codecId = String(field.type.codecId ?? '').toLowerCase();
    if (codecId.includes('bool'))
        return 'boolean';
    if (codecId.includes('json'))
        return 'mixed';
    if (codecId.includes('date'))
        return 'date';
    if (codecId.includes('timestamp') || codecId.includes('datetime'))
        return 'datetime';
    if (/(int|float|double|decimal|numeric|real)/.test(codecId))
        return 'number';
    return 'string';
};
export class Prisma8Property extends BaseProperty {
    column;
    model;
    propertyName;
    columnPosition;
    constructor(name, column, model, columnPosition = 0) {
        super({ path: name });
        this.propertyName = name;
        this.column = column;
        this.model = model;
        this.columnPosition = columnPosition;
    }
    isEditable() {
        return !this.isId();
    }
    isId() {
        return this.model.primaryKey.includes(this.name());
    }
    name() {
        return this.propertyName;
    }
    isRequired() {
        return !this.column.nullable;
    }
    isSortable() {
        return this.type() !== 'mixed';
    }
    reference() {
        return null;
    }
    referencedColumnName() {
        return null;
    }
    foreignColumnName() {
        return null;
    }
    availableValues() {
        return null;
    }
    position() {
        return this.columnPosition;
    }
    isEnum() {
        return (typeof this.column.type !== 'string' && this.column.type.kind === 'enum');
    }
    isArray() {
        return Boolean(this.column.many);
    }
    type() {
        return getPropertyType(this.column);
    }
}
//# sourceMappingURL=Property.js.map
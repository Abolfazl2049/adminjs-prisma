import { BaseProperty, PropertyType } from 'adminjs';
import type { Prisma8FieldDefinition, Prisma8Model } from './types.js';
export declare class Prisma8Property extends BaseProperty {
    column: Prisma8FieldDefinition;
    protected model: Prisma8Model;
    protected propertyName: string;
    protected columnPosition: number;
    constructor(name: string, column: Prisma8FieldDefinition, model: Prisma8Model, columnPosition?: number);
    isEditable(): boolean;
    isId(): boolean;
    name(): string;
    isRequired(): boolean;
    isSortable(): boolean;
    reference(): string | null;
    referencedColumnName(): string | null;
    foreignColumnName(): string | null;
    availableValues(): Array<string> | null;
    position(): number;
    isEnum(): boolean;
    isArray(): boolean;
    type(): PropertyType;
}

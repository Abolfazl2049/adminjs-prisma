export interface Prisma8FieldDefinition {
    nullable: boolean;
    type: {
        codecId?: string;
        kind: string;
        model?: string;
    };
    many?: {
        elementNullable?: boolean;
    };
    [key: string]: unknown;
}
export interface Prisma8ModelDefinition {
    fields: Record<string, Prisma8FieldDefinition>;
    storage?: {
        fields?: Record<string, {
            column: string;
        }>;
        namespaceId?: string;
        table?: string;
    };
    [key: string]: unknown;
}
export interface Prisma8Contract {
    target: string;
    domain: {
        namespaces: Record<string, {
            models: Record<string, Prisma8ModelDefinition>;
        }>;
    };
    storage?: {
        namespaces?: Record<string, {
            entries?: {
                table?: Record<string, {
                    primaryKey?: {
                        columns: string[];
                    };
                }>;
            };
        }>;
    };
}
export interface Prisma8Model extends Prisma8ModelDefinition {
    name: string;
    namespace: string;
    primaryKey: string[];
}
export interface Prisma8Client {
    orm: any;
    [key: string]: any;
}

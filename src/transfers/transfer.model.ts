import { DataTypes, Model, Optional } from 'sequelize';
import type { Sequelize } from 'sequelize';

export interface TransferAttributes {
    id: number;
    employeeId: number;
    fromDepartmentId: number;
    toDepartmentId: number;
    transferDate: Date;
    reason: string;
    createdAt: Date;
    updatedAt: Date;
}

export interface TransferCreationAttributes extends Optional<TransferAttributes, 'id' | 'createdAt' | 'updatedAt'> {}

export class Transfer extends Model<TransferAttributes, TransferCreationAttributes> implements TransferAttributes {
    public id!: number;
    public employeeId!: number;
    public fromDepartmentId!: number;
    public toDepartmentId!: number;
    public transferDate!: Date;
    public reason!: string;
    public readonly createdAt!: Date;
    public readonly updatedAt!: Date;
}

export default function (sequelize: Sequelize): typeof Transfer {
    Transfer.init(
        {
            id: {
                type: DataTypes.INTEGER,
                autoIncrement: true,
                primaryKey: true,
            },
            employeeId: {
                type: DataTypes.INTEGER,
                allowNull: false,
            },
            fromDepartmentId: {
                type: DataTypes.INTEGER,
                allowNull: false,
            },
            toDepartmentId: {
                type: DataTypes.INTEGER,
                allowNull: false,
            },
            transferDate: {
                type: DataTypes.DATE,
                allowNull: false,
                defaultValue: DataTypes.NOW,
            },
            reason: {
                type: DataTypes.STRING,
                allowNull: false,
            },
            createdAt: {
                type: DataTypes.DATE,
                allowNull: false,
                defaultValue: DataTypes.NOW,
            },
            updatedAt: {
                type: DataTypes.DATE,
                allowNull: false,
                defaultValue: DataTypes.NOW,
            },
        },
        {
            sequelize,
            modelName: 'Transfer',
            tableName: 'transfers',
            timestamps: true,
        }
    );

    return Transfer;
}

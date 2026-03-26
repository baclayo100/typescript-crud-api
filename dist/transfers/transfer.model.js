"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Transfer = void 0;
exports.default = default_1;
const sequelize_1 = require("sequelize");
class Transfer extends sequelize_1.Model {
}
exports.Transfer = Transfer;
function default_1(sequelize) {
    Transfer.init({
        id: {
            type: sequelize_1.DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true,
        },
        employeeId: {
            type: sequelize_1.DataTypes.INTEGER,
            allowNull: false,
        },
        fromDepartmentId: {
            type: sequelize_1.DataTypes.INTEGER,
            allowNull: false,
        },
        toDepartmentId: {
            type: sequelize_1.DataTypes.INTEGER,
            allowNull: false,
        },
        transferDate: {
            type: sequelize_1.DataTypes.DATE,
            allowNull: false,
            defaultValue: sequelize_1.DataTypes.NOW,
        },
        reason: {
            type: sequelize_1.DataTypes.STRING,
            allowNull: false,
        },
        createdAt: {
            type: sequelize_1.DataTypes.DATE,
            allowNull: false,
            defaultValue: sequelize_1.DataTypes.NOW,
        },
        updatedAt: {
            type: sequelize_1.DataTypes.DATE,
            allowNull: false,
            defaultValue: sequelize_1.DataTypes.NOW,
        },
    }, {
        sequelize,
        modelName: 'Transfer',
        tableName: 'transfers',
        timestamps: true,
    });
    return Transfer;
}

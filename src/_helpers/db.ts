import config from '../../config.json';
import mysql from 'mysql2/promise';
import { Sequelize } from 'sequelize';

export interface Database {
    User: any;
    Department: any;
    Employee: any;
    Transfer: any;
}

export const db: Database = {} as Database;

export async function initialize(): Promise<void> {
    const { host, port, user, password, database } = config.database;

    const connection = await mysql.createConnection({ host, port, user, password});
    await connection.query(`CREATE DATABASE IF NOT EXISTS \`${database}\`;`);
    await connection.end();

    const sequelize = new Sequelize(database, user, password, { dialect: 'mysql' });

    const { default: userModel } = await import('../users/user.model');
    db.User = userModel(sequelize);
    const { default: departmentModel } = await import('../departments/department.model');
    db.Department = departmentModel(sequelize);
    const { default: employeeModel } = await import('../employees/employee.model');
    db.Employee = employeeModel(sequelize);
    const { default: transferModel } = await import('../transfers/transfer.model');
    db.Transfer = transferModel(sequelize);

    // Associations
    db.Department.hasMany(db.Employee, { foreignKey: 'departmentId', as: 'employees' });
    db.Employee.belongsTo(db.Department, { foreignKey: 'departmentId', as: 'department' });

    db.Employee.hasMany(db.Transfer, { foreignKey: 'employeeId', as: 'transfers' });
    db.Transfer.belongsTo(db.Employee, { foreignKey: 'employeeId', as: 'employee' });

    db.Department.hasMany(db.Transfer, { foreignKey: 'fromDepartmentId', as: 'fromTransfers' });
    db.Department.hasMany(db.Transfer, { foreignKey: 'toDepartmentId', as: 'toTransfers' });
    db.Transfer.belongsTo(db.Department, { foreignKey: 'fromDepartmentId', as: 'fromDepartment' });
    db.Transfer.belongsTo(db.Department, { foreignKey: 'toDepartmentId', as: 'toDepartment' });

    await sequelize.sync({ alter: true });

    console.log('Database initialized and models synced');
}
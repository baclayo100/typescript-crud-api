"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.transferService = void 0;
const db_1 = require("../_helpers/db");
exports.transferService = {
    getAll,
    getById,
    create,
    update,
    delete: _delete,
};
async function getAll() {
    return await db_1.db.Transfer.findAll({
        include: [
            { model: db_1.db.Employee, as: 'employee' },
            { model: db_1.db.Department, as: 'fromDepartment' },
            { model: db_1.db.Department, as: 'toDepartment' },
        ],
    });
}
async function getById(id) {
    const transfer = await db_1.db.Transfer.findByPk(id, {
        include: [
            { model: db_1.db.Employee, as: 'employee' },
            { model: db_1.db.Department, as: 'fromDepartment' },
            { model: db_1.db.Department, as: 'toDepartment' },
        ],
    });
    if (!transfer) {
        throw new Error('Transfer not found');
    }
    return transfer;
}
async function create(params) {
    const employee = await db_1.db.Employee.findByPk(params.employeeId);
    if (!employee) {
        throw new Error('Employee not found');
    }
    const fromDepartment = await db_1.db.Department.findByPk(params.fromDepartmentId);
    if (!fromDepartment) {
        throw new Error('From department not found');
    }
    const toDepartment = await db_1.db.Department.findByPk(params.toDepartmentId);
    if (!toDepartment) {
        throw new Error('To department not found');
    }
    // Ensure the employee is currently in the from department
    if (employee.departmentId !== params.fromDepartmentId) {
        throw new Error('Employee department does not match fromDepartmentId');
    }
    await db_1.db.Transfer.create(params);
    await employee.update({ departmentId: params.toDepartmentId });
}
async function update(id, params) {
    const transfer = await getById(id);
    if (params.employeeId) {
        const employee = await db_1.db.Employee.findByPk(params.employeeId);
        if (!employee) {
            throw new Error('Employee not found');
        }
    }
    if (params.fromDepartmentId) {
        const fromDepartment = await db_1.db.Department.findByPk(params.fromDepartmentId);
        if (!fromDepartment) {
            throw new Error('From department not found');
        }
    }
    if (params.toDepartmentId) {
        const toDepartment = await db_1.db.Department.findByPk(params.toDepartmentId);
        if (!toDepartment) {
            throw new Error('To department not found');
        }
    }
    await transfer.update(params);
    // If the transfer destination changed, update employee department
    const shouldUpdateEmployeeDepartment = params.toDepartmentId !== undefined;
    if (shouldUpdateEmployeeDepartment) {
        const employee = await db_1.db.Employee.findByPk(transfer.employeeId);
        if (employee) {
            await employee.update({ departmentId: params.toDepartmentId });
        }
    }
}
async function _delete(id) {
    const transfer = await getById(id);
    await transfer.destroy();
}

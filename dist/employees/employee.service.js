"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.employeeService = void 0;
const db_1 = require("../_helpers/db");
exports.employeeService = {
    getAll,
    getById,
    create,
    update,
    delete: _delete,
};
async function getAll() {
    return await db_1.db.Employee.findAll({
        include: [
            { model: db_1.db.Department, as: 'department' },
            { model: db_1.db.Transfer, as: 'transfers' },
        ],
    });
}
async function getById(id) {
    const employee = await db_1.db.Employee.findByPk(id, {
        include: [
            { model: db_1.db.Department, as: 'department' },
            { model: db_1.db.Transfer, as: 'transfers' },
        ],
    });
    if (!employee) {
        throw new Error('Employee not found');
    }
    return employee;
}
async function create(params) {
    await db_1.db.Employee.create(params);
}
async function update(id, params) {
    const employee = await getById(id);
    await employee.update(params);
}
async function _delete(id) {
    const employee = await getById(id);
    await employee.destroy();
}

"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.departmentService = void 0;
const db_1 = require("../_helpers/db");
exports.departmentService = {
    getAll,
    getById,
    create,
    update,
    delete: _delete,
};
async function getAll() {
    return await db_1.db.Department.findAll({
        include: [
            { model: db_1.db.Employee, as: 'employees' },
            { model: db_1.db.Transfer, as: 'fromTransfers' },
            { model: db_1.db.Transfer, as: 'toTransfers' },
        ],
    });
}
async function getById(id) {
    const department = await db_1.db.Department.findByPk(id, {
        include: [
            { model: db_1.db.Employee, as: 'employees' },
            { model: db_1.db.Transfer, as: 'fromTransfers' },
            { model: db_1.db.Transfer, as: 'toTransfers' },
        ],
    });
    if (!department) {
        throw new Error('Department not found');
    }
    return department;
}
async function create(params) {
    await db_1.db.Department.create(params);
}
async function update(id, params) {
    const department = await getById(id);
    await department.update(params);
}
async function _delete(id) {
    const department = await getById(id);
    await department.destroy();
}

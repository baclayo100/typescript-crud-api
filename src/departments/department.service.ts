import { db } from '../_helpers/db';
import { Department, DepartmentCreationAttributes } from './department.model';

export const departmentService = {
    getAll,
    getById,
    create,
    update,
    delete: _delete,
};

async function getAll(): Promise<Department[]> {
    return await db.Department.findAll({
        include: [
            { model: db.Employee, as: 'employees' },
            { model: db.Transfer, as: 'fromTransfers' },
            { model: db.Transfer, as: 'toTransfers' },
        ],
    });
}

async function getById(id: number): Promise<Department> {
    const department = await db.Department.findByPk(id, {
        include: [
            { model: db.Employee, as: 'employees' },
            { model: db.Transfer, as: 'fromTransfers' },
            { model: db.Transfer, as: 'toTransfers' },
        ],
    });
    if (!department) {
        throw new Error('Department not found');
    }
    return department;
}

async function create(params: DepartmentCreationAttributes): Promise<void> {
    await db.Department.create(params);
}

async function update(id: number, params: Partial<DepartmentCreationAttributes>): Promise<void> {
    const department = await getById(id);
    await department.update(params);
}

async function _delete(id: number): Promise<void> {
    const department = await getById(id);
    await department.destroy();
}

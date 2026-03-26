import { db } from '../_helpers/db';
import { Transfer, TransferCreationAttributes } from './transfer.model';

export const transferService = {
    getAll,
    getById,
    create,
    update,
    delete: _delete,
};

async function getAll(): Promise<Transfer[]> {
    return await db.Transfer.findAll({
        include: [
            { model: db.Employee, as: 'employee' },
            { model: db.Department, as: 'fromDepartment' },
            { model: db.Department, as: 'toDepartment' },
        ],
    });
}

async function getById(id: number): Promise<Transfer> {
    const transfer = await db.Transfer.findByPk(id, {
        include: [
            { model: db.Employee, as: 'employee' },
            { model: db.Department, as: 'fromDepartment' },
            { model: db.Department, as: 'toDepartment' },
        ],
    });
    if (!transfer) {
        throw new Error('Transfer not found');
    }
    return transfer;
}

async function create(params: TransferCreationAttributes): Promise<void> {
    const employee = await db.Employee.findByPk(params.employeeId);
    if (!employee) {
        throw new Error('Employee not found');
    }

    const fromDepartment = await db.Department.findByPk(params.fromDepartmentId);
    if (!fromDepartment) {
        throw new Error('From department not found');
    }

    const toDepartment = await db.Department.findByPk(params.toDepartmentId);
    if (!toDepartment) {
        throw new Error('To department not found');
    }

    // Ensure the employee is currently in the from department
    if (employee.departmentId !== params.fromDepartmentId) {
        throw new Error('Employee department does not match fromDepartmentId');
    }

    await db.Transfer.create(params);
    await employee.update({ departmentId: params.toDepartmentId });
}

async function update(id: number, params: Partial<TransferCreationAttributes>): Promise<void> {
    const transfer = await getById(id);

    if (params.employeeId) {
        const employee = await db.Employee.findByPk(params.employeeId);
        if (!employee) {
            throw new Error('Employee not found');
        }
    }

    if (params.fromDepartmentId) {
        const fromDepartment = await db.Department.findByPk(params.fromDepartmentId);
        if (!fromDepartment) {
            throw new Error('From department not found');
        }
    }

    if (params.toDepartmentId) {
        const toDepartment = await db.Department.findByPk(params.toDepartmentId);
        if (!toDepartment) {
            throw new Error('To department not found');
        }
    }

    await transfer.update(params);

    // If the transfer destination changed, update employee department
    const shouldUpdateEmployeeDepartment = params.toDepartmentId !== undefined;
    if (shouldUpdateEmployeeDepartment) {
        const employee = await db.Employee.findByPk(transfer.employeeId);
        if (employee) {
            await employee.update({ departmentId: params.toDepartmentId! });
        }
    }
}

async function _delete(id: number): Promise<void> {
    const transfer = await getById(id);
    await transfer.destroy();
}

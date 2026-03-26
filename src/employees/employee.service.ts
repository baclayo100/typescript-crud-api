import { db } from '../_helpers/db';
import { Employee, EmployeeCreationAttributes } from './employee.model';

export const employeeService = {
    getAll,
    getById,
    create,
    update,
    delete: _delete,
};

async function getAll(): Promise<Employee[]> {
    return await db.Employee.findAll({
        include: [
            { model: db.Department, as: 'department' },
            { model: db.Transfer, as: 'transfers' },
        ],
    });
}

async function getById(id: number): Promise<Employee> {
    const employee = await db.Employee.findByPk(id, {
        include: [
            { model: db.Department, as: 'department' },
            { model: db.Transfer, as: 'transfers' },
        ],
    });
    if (!employee) {
        throw new Error('Employee not found');
    }
    return employee;
}

async function create(params: EmployeeCreationAttributes): Promise<void> {
    await db.Employee.create(params);
}

async function update(id: number, params: Partial<EmployeeCreationAttributes>): Promise<void> {
    const employee = await getById(id);
    await employee.update(params);
}

async function _delete(id: number): Promise<void> {
    const employee = await getById(id);
    await employee.destroy();
}

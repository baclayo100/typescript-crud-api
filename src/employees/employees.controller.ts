import type { Request, Response, NextFunction } from 'express';
import { Router } from 'express';
import Joi from 'joi';
import { validateRequest } from '../_middleware/validateRequest';
import { employeeService } from './employee.service';
import { transferService } from '../transfers/transfer.service';

const router = Router();

router.get('/', getAll);
router.get('/:id', getById);
router.post('/', createSchema, create);
router.post('/:id/transfer', transferSchema, transferEmployee);
router.put('/:id', updateSchema, update);
router.delete('/:id', _delete);

export default router;

function getAll(req: Request, res: Response, next: NextFunction): void {
    employeeService.getAll().then((employees) => res.json(employees)).catch(next);
}

function getById(req: Request, res: Response, next: NextFunction): void {
    employeeService.getById(Number(req.params.id)).then((employee) => res.json(employee)).catch(next);
}

function create(req: Request, res: Response, next: NextFunction): void {
    employeeService.create(req.body).then(() => res.status(201).json({ message: 'Employee created' })).catch(next);
}

function update(req: Request, res: Response, next: NextFunction): void {
    employeeService.update(Number(req.params.id), req.body).then(() => res.json({ message: 'Employee updated' })).catch(next);
}

function transferEmployee(req: Request, res: Response, next: NextFunction): void {
    const employeeId = Number(req.params.id);
    const { toDepartmentId, reason, transferDate } = req.body;

    employeeService.getById(employeeId)
        .then((employee) => {
            return transferService.create({
                employeeId: employee.id,
                fromDepartmentId: employee.departmentId,
                toDepartmentId,
                reason,
                transferDate: transferDate ? new Date(transferDate) : new Date(),
            } as any);
        })
        .then(() => res.status(201).json({ message: 'Employee transferred and employee department updated' }))
        .catch(next);
}

function _delete(req: Request, res: Response, next: NextFunction): void {
    employeeService.delete(Number(req.params.id)).then(() => res.json({ message: 'Employee deleted' })).catch(next);
}

function createSchema(req: Request, res: Response, next: NextFunction): void {
    const schema = Joi.object({
        firstName: Joi.string().required(),
        lastName: Joi.string().required(),
        email: Joi.string().email().required(),
        position: Joi.string().required(),
        departmentId: Joi.number().integer().required(),
    });
    validateRequest(req, next, schema);
}

function transferSchema(req: Request, res: Response, next: NextFunction): void {
    const schema = Joi.object({
        toDepartmentId: Joi.number().integer().required(),
        reason: Joi.string().required(),
        transferDate: Joi.date().optional(),
    });
    validateRequest(req, next, schema);
}

function updateSchema(req: Request, res: Response, next: NextFunction): void {
    const schema = Joi.object({
        firstName: Joi.string().empty(''),
        lastName: Joi.string().empty(''),
        email: Joi.string().email().empty(''),
        position: Joi.string().empty(''),
        departmentId: Joi.number().integer().empty(''),
    });
    validateRequest(req, next, schema);
}

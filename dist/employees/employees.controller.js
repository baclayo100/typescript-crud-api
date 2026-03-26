"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const joi_1 = __importDefault(require("joi"));
const validateRequest_1 = require("../_middleware/validateRequest");
const employee_service_1 = require("./employee.service");
const transfer_service_1 = require("../transfers/transfer.service");
const router = (0, express_1.Router)();
router.get('/', getAll);
router.get('/:id', getById);
router.post('/', createSchema, create);
router.post('/:id/transfer', transferSchema, transferEmployee);
router.put('/:id', updateSchema, update);
router.delete('/:id', _delete);
exports.default = router;
function getAll(req, res, next) {
    employee_service_1.employeeService.getAll().then((employees) => res.json(employees)).catch(next);
}
function getById(req, res, next) {
    employee_service_1.employeeService.getById(Number(req.params.id)).then((employee) => res.json(employee)).catch(next);
}
function create(req, res, next) {
    employee_service_1.employeeService.create(req.body).then(() => res.status(201).json({ message: 'Employee created' })).catch(next);
}
function update(req, res, next) {
    employee_service_1.employeeService.update(Number(req.params.id), req.body).then(() => res.json({ message: 'Employee updated' })).catch(next);
}
function transferEmployee(req, res, next) {
    const employeeId = Number(req.params.id);
    const { toDepartmentId, reason, transferDate } = req.body;
    employee_service_1.employeeService.getById(employeeId)
        .then((employee) => {
        return transfer_service_1.transferService.create({
            employeeId: employee.id,
            fromDepartmentId: employee.departmentId,
            toDepartmentId,
            reason,
            transferDate: transferDate ? new Date(transferDate) : new Date(),
        });
    })
        .then(() => res.status(201).json({ message: 'Employee transferred and employee department updated' }))
        .catch(next);
}
function _delete(req, res, next) {
    employee_service_1.employeeService.delete(Number(req.params.id)).then(() => res.json({ message: 'Employee deleted' })).catch(next);
}
function createSchema(req, res, next) {
    const schema = joi_1.default.object({
        firstName: joi_1.default.string().required(),
        lastName: joi_1.default.string().required(),
        email: joi_1.default.string().email().required(),
        position: joi_1.default.string().required(),
        departmentId: joi_1.default.number().integer().required(),
    });
    (0, validateRequest_1.validateRequest)(req, next, schema);
}
function transferSchema(req, res, next) {
    const schema = joi_1.default.object({
        toDepartmentId: joi_1.default.number().integer().required(),
        reason: joi_1.default.string().required(),
        transferDate: joi_1.default.date().optional(),
    });
    (0, validateRequest_1.validateRequest)(req, next, schema);
}
function updateSchema(req, res, next) {
    const schema = joi_1.default.object({
        firstName: joi_1.default.string().empty(''),
        lastName: joi_1.default.string().empty(''),
        email: joi_1.default.string().email().empty(''),
        position: joi_1.default.string().empty(''),
        departmentId: joi_1.default.number().integer().empty(''),
    });
    (0, validateRequest_1.validateRequest)(req, next, schema);
}

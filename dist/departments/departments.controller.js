"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const joi_1 = __importDefault(require("joi"));
const validateRequest_1 = require("../_middleware/validateRequest");
const department_service_1 = require("./department.service");
const router = (0, express_1.Router)();
router.get('/', getAll);
router.get('/:id', getById);
router.post('/', createSchema, create);
router.put('/:id', updateSchema, update);
router.delete('/:id', _delete);
exports.default = router;
function getAll(req, res, next) {
    department_service_1.departmentService.getAll().then((departments) => res.json(departments)).catch(next);
}
function getById(req, res, next) {
    department_service_1.departmentService.getById(Number(req.params.id)).then((department) => res.json(department)).catch(next);
}
function create(req, res, next) {
    department_service_1.departmentService.create(req.body).then(() => res.status(201).json({ message: 'Department created' })).catch(next);
}
function update(req, res, next) {
    department_service_1.departmentService.update(Number(req.params.id), req.body).then(() => res.json({ message: 'Department updated' })).catch(next);
}
function _delete(req, res, next) {
    department_service_1.departmentService.delete(Number(req.params.id)).then(() => res.json({ message: 'Department deleted' })).catch(next);
}
function createSchema(req, res, next) {
    const schema = joi_1.default.object({
        name: joi_1.default.string().required(),
        location: joi_1.default.string().required(),
    });
    (0, validateRequest_1.validateRequest)(req, next, schema);
}
function updateSchema(req, res, next) {
    const schema = joi_1.default.object({
        name: joi_1.default.string().empty(''),
        location: joi_1.default.string().empty(''),
    });
    (0, validateRequest_1.validateRequest)(req, next, schema);
}

# Backend Explanation for TypeScript CRUD API

This project uses Express + Sequelize + MySQL. The code is organized into:

- `server.ts` — app startup, route registration, DB initialization
- `_helpers/db.ts` — Sequelize setup, model initialization, associations, sync
- `users/`, `departments/`, `employees/`, `transfers/` each has:
  - `*.model.ts` (table definitions)
  - `*.service.ts` (business logic + DB queries)
  - `*.controller.ts` (HTTP routes + request validation)

## 1) How requests flow

1. Client sends HTTP request (e.g. POST /employees)
2. Router in controller handles route and validates input with Joi
3. Controller calls service function
4. Service uses Sequelize model methods (`findAll`, `findByPk`, `create`, `update`, `destroy`)
5. Sequelize executes SQL on MySQL and returns objects
6. Controller sends JSON response

## 2) Models and database tables

Each model file defines TypeScript interfaces and `Model.init(...)`:
- `department.model.ts`: `id`, `name`, `location`
- `employee.model.ts`: `id`, `firstName`, `lastName`, `email`, `position`, `departmentId`
- `transfer.model.ts`: `id`, `employeeId`, `fromDepartmentId`, `toDepartmentId`, `transferDate`, `reason`

All models use `timestamps: true` so Sequelize creates `createdAt` and `updatedAt` columns.

## 3) Sequelize associations (relationships)

In `_helpers/db.ts`, after creating models, associations are set:
- `Department.hasMany(Employee, { foreignKey: 'departmentId', as: 'employees' })`
- `Employee.belongsTo(Department, { foreignKey: 'departmentId', as: 'department' })`
- `Employee.hasMany(Transfer, { foreignKey: 'employeeId', as: 'transfers' })`
- `Transfer.belongsTo(Employee, { foreignKey: 'employeeId', as: 'employee' })`
- `Department.hasMany(Transfer, { foreignKey: 'fromDepartmentId', as: 'fromTransfers' })`
- `Department.hasMany(Transfer, { foreignKey: 'toDepartmentId', as: 'toTransfers' })`
- `Transfer.belongsTo(Department, { foreignKey: 'fromDepartmentId', as: 'fromDepartment' })`
- `Transfer.belongsTo(Department, { foreignKey: 'toDepartmentId', as: 'toDepartment' })`

This allows queries to include related data using `include`.

## 4) Key service logic

### Departments
- `getAll`, `getById` include related employees and transfers.
- `create/update/delete` basic CRUD.

### Employees
- `create` adds employee row with `departmentId`.
- `getAll/getById` include current department and transfers.
- `update/delete` update or remove employee.
- `POST /employees/:id/transfer` (controller) creates transfer and updates employee department.

### Transfers
- `create` now validates employee + departments, ensures current `fromDepartmentId` matches employee's department, inserts transfer row, updates employee's `departmentId`.
- `getAll/getById` include employee and department objects.

## 5) Example API usage (full related flow)

1. Create departments:
   - `POST /departments { "name":"IT", "location":"Building A" }`
   - `POST /departments { "name":"HR", "location":"Building B" }`

2. Create employee in dept 1:
   - `POST /employees { "firstName":"Maya", "lastName":"Lee", "email":"maya@example.com", "position":"Analyst", "departmentId":1 }`

3. Transfer employee from dept 1 to dept 2:
   - `POST /employees/1/transfer { "toDepartmentId":2, "reason":"Project" }`

4. Get employee details:
   - `GET /employees/1` (shows updated `departmentId` plus transfer history)

## 6) Learning points

- Controllers handle HTTP and validation.
- Services hold reusable business and DB logic.
- Models map TypeScript classes to SQL tables.
- Sequelize associations connect tables and let you query related rows.
- Use `sequelize.sync({ alter: true })` only in development (it updates DB schema automatically).

## 7) Which files to edit for learning

- Add new endpoints: edit controller (routes + validation) and service (logic).
- Add fields: update model and DB sync (via `sequelize.sync({ alter: true })`).
- Add relationship: add association in `_helpers/db.ts`, then include when querying.

---

If you want, I can also make a short “quick cheatsheet” file with command examples for every endpoint and expected JSON shapes.
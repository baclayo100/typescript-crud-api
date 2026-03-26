# Line-by-line Backend Explanation (Beginner)

This file explains your project line by line for the most important files. It includes flow, logic, and why each line is there.

## 1) `src/server.ts`

```ts
import express, { Application } from 'express';
import cors from 'cors';
import { errorHandler } from './_middleware/errorHandler';
import { initialize } from './_helpers/db';
import usersController from './users/users.controller';
import departmentsController from './departments/departments.controller';
import employeesController from './employees/employees.controller';
import transfersController from './transfers/transfers.controller';
```
- These lines import packages and modules.
- `express` is the web framework.
- `cors` handles browser cross-origin requests.
- `initialize` sets up the database.
- Controller imports register route handlers.

```ts
const app: Application = express();
```
- Creates an Express app object.

```ts
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors());
```
- Adds middleware:
  - Parse JSON body.
  - Parse URL-encoded form data.
  - Allow cross-origin requests.

```ts
app.use('/users', usersController);
app.use('/departments', departmentsController);
app.use('/employees', employeesController);
app.use('/transfers', transfersController);
```
- Mount controllers under route paths.
- Example: `GET /employees` is handled by `employeesController`.

```ts
app.use(errorHandler);
```
- Adds global error handling middleware.

```ts
const PORT = process.env.PORT || 4000;
```
- Sets port from environment or defaults to 4000.

```ts
initialize()
    .then(() => {
        app.listen(PORT, () => {
            console.log(`Server running on http://localhost:${PORT}`);
            console.log(`Test with: POST /users with { email, password, ...}`);
        });
    })
    .catch((err) => {
        console.error('Failed to initialize database:', err);
        process.exit(1);
    });
```
- Calls DB initialization first.
- If DB setup succeeds, start server.
- If DB fails, log error and exit.

---

## 2) `src/_helpers/db.ts`

```ts
import config from '../../config.json';
import mysql from 'mysql2/promise';
import { Sequelize } from 'sequelize';
```
- Imports config with DB credentials.
- `mysql2/promise` is used to create the database if missing.
- `Sequelize` is ORM for interacting with SQL.

```ts
export interface Database {
    User: any;
    Department: any;
    Employee: any;
    Transfer: any;
}

export const db: Database = {} as Database;
```
- Defines a global `db` object that will hold model classes.

```ts
export async function initialize(): Promise<void> {
    const { host, port, user, password, database } = config.database;

    const connection = await mysql.createConnection({ host, port, user, password});
    await connection.query(`CREATE DATABASE IF NOT EXISTS \`${database}\`;`);
    await connection.end();

    const sequelize = new Sequelize(database, user, password, { dialect: 'mysql' });
```
- Reads database settings from config.
- Connects to MySQL and ensures the database exists.
- Creates Sequelize instance connected to the database.

```ts
    const { default: userModel } = await import('../users/user.model');
    db.User = userModel(sequelize);
    const { default: departmentModel } = await import('../departments/department.model');
    db.Department = departmentModel(sequelize);
    const { default: employeeModel } = await import('../employees/employee.model');
    db.Employee = employeeModel(sequelize);
    const { default: transferModel } = await import('../transfers/transfer.model');
    db.Transfer = transferModel(sequelize);
```
- Dynamically imports model definitions and initializes them.
- Each model function returns a Sequelize class attached to the DB.

```ts
    // Associations
    db.Department.hasMany(db.Employee, { foreignKey: 'departmentId', as: 'employees' });
    db.Employee.belongsTo(db.Department, { foreignKey: 'departmentId', as: 'department' });

    db.Employee.hasMany(db.Transfer, { foreignKey: 'employeeId', as: 'transfers' });
    db.Transfer.belongsTo(db.Employee, { foreignKey: 'employeeId', as: 'employee' });

    db.Department.hasMany(db.Transfer, { foreignKey: 'fromDepartmentId', as: 'fromTransfers' });
    db.Department.hasMany(db.Transfer, { foreignKey: 'toDepartmentId', as: 'toTransfers' });
    db.Transfer.belongsTo(db.Department, { foreignKey: 'fromDepartmentId', as: 'fromDepartment' });
    db.Transfer.belongsTo(db.Department, { foreignKey: 'toDepartmentId', as: 'toDepartment' });
```
- These lines set up relationships between tables.
- `hasMany` means one row has many related rows.
- `belongsTo` means each row points to one parent.
- `as` names the relation for includes.

```ts
    await sequelize.sync({ alter: true });
    console.log('Database initialized and models synced');
}
```
- `sync({ alter: true })` creates/updates tables to match models.
- This is convenient for development.

---

## 3) `src/departments/department.model.ts`

```ts
import { DataTypes, Model, Optional } from 'sequelize';
import type { Sequelize } from 'sequelize';
```
- Imports Sequelize types for model definitions.

```ts
export interface DepartmentAttributes {
    id: number;
    name: string;
    location: string;
    createdAt: Date;
    updatedAt: Date;
}
```
- Defines TypeScript shape for department rows.

```ts
export interface DepartmentCreationAttributes extends Optional<DepartmentAttributes, 'id' | 'createdAt' | 'updatedAt'> {}
```
- For create operations, ID and timestamps are optional.

```ts
export class Department extends Model<DepartmentAttributes, DepartmentCreationAttributes> implements DepartmentAttributes {
    public id!: number;
    public name!: string;
    public location!: string;
    public readonly createdAt!: Date;
    public readonly updatedAt!: Date;
}
```
- Declares the model class fields to satisfy TypeScript.

```ts
export default function (sequelize: Sequelize): typeof Department {
    Department.init({ ... }, { sequelize, modelName: 'Department', tableName: 'departments', timestamps: true });
    return Department;
}
```
- `init` defines columns and options.
- `timestamps: true` means Sequelize auto-manages `createdAt` and `updatedAt`.

---

## 4) `src/employees/employees.controller.ts` (line-by-line logic)

```ts
import type { Request, Response, NextFunction } from 'express';
import { Router } from 'express';
import Joi from 'joi';
import { validateRequest } from '../_middleware/validateRequest';
import { employeeService } from './employee.service';
import { transferService } from '../transfers/transfer.service';
```
- Imports Express types, router, Joi, and service modules.

```ts
const router = Router();
```
- Creates a route group for `/employees`.

```ts
router.get('/', getAll);
router.get('/:id', getById);
router.post('/', createSchema, create);
router.post('/:id/transfer', transferSchema, transferEmployee);
router.put('/:id', updateSchema, update);
router.delete('/:id', _delete);
```
- Defines endpoints and attaches handlers.
- `createSchema` and `transferSchema` validate input before the main controller.

```ts
function getAll(req: Request, res: Response, next: NextFunction): void {
    employeeService.getAll().then((employees) => res.json(employees)).catch(next);
}
```
- Calls service and sends JSON. Errors pass to middleware.

```ts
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
```
- This special endpoint makes a transfer by reading employee's current department.
- It then calls transfer service to create the row and update employee.

Validation schema functions:
```ts
function createSchema(...) { ... }
function updateSchema(...) { ... }
function transferSchema(req, res, next) { ... }
```
- Each uses Joi to ensure required fields are present and types are correct.
- If validation fails, `validateRequest` sends error response.

---

## 5) `src/transfers/transfer.service.ts` (critical logic)

```ts
import { db } from '../_helpers/db';
import { Transfer, TransferCreationAttributes } from './transfer.model';
```
- Uses global `db` models and Transfer types.

`getAll` and `getById` include relationships:
```ts
return await db.Transfer.findAll({ include: [...] });
```
- This returns related employee and departments in nested JSON.

Create logic:
```ts
async function create(params: TransferCreationAttributes): Promise<void> {
    const employee = await db.Employee.findByPk(params.employeeId);
    if (!employee) throw new Error('Employee not found');
    const fromDepartment = await db.Department.findByPk(params.fromDepartmentId);
    if (!fromDepartment) throw new Error('From department not found');
    const toDepartment = await db.Department.findByPk(params.toDepartmentId);
    if (!toDepartment) throw new Error('To department not found');
    if (employee.departmentId !== params.fromDepartmentId) throw new Error('Employee department does not match fromDepartmentId');
    await db.Transfer.create(params);
    await employee.update({ departmentId: params.toDepartmentId });
}
```
- This ensures data integrity.
- It records transfer history and updates employee's current department.

Update logic updates transfer row and optionally updates the employee's department when destination changes.

---

## 6) Why this flow is good for beginners

- Separation of concerns:
  - Controllers: HTTP + validation
  - Services: business rules + DB operations
  - Models: table structure
  - DB helper: initialization + associations
- This makes code easier to read and change.
- You can learn by tracing one request through each layer.

---

## 7) Full request flow example (line-level understanding)

1. Client calls `POST /employees`.
2. Router maps to `create` in employees controller.
3. Joi validates body.
4. Controller calls `employeeService.create`.
5. Service calls `db.Employee.create(...)`.
6. Sequelize inserts row into `employees` table and returns object.
7. Controller sends `{ message: 'Employee created' }`.

For transfer:
1. Client calls `POST /employees/1/transfer`.
2. Controller loads employee, then calls `transferService.create`.
3. Service validates employee and departments.
4. Service inserts transfer row and updates employee department.
5. Controller sends success message.

---

## 8) Tips to keep learning

- Open one file at a time and read from top to bottom.
- Use the running server and make requests with curl or Postman.
- Log values in controller/service to understand real data.
- Add a small feature (e.g. `GET /departments/:id/employees`) to practice.

---

### Quick reference of key files
- `src/server.ts`
- `src/_helpers/db.ts`
- `src/departments/department.model.ts`
- `src/employees/employees.controller.ts`
- `src/employees/employee.service.ts`
- `src/transfers/transfer.service.ts`

Now you have a line-by-line guide in this file. Keep this open while you run the API and it’ll help you connect each request to DB actions.
